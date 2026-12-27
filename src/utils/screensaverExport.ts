export interface ZipFileEntry {
  path: string;
  data: Uint8Array;
  executable?: boolean;
  isDirectory?: boolean;
}

const textEncoder = new TextEncoder();

// Standard IEEE 802.3 CRC-32 lookup table
const CRC32_TABLE = (() => {
  const tbl = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    tbl[i] = c >>> 0;
  }
  return tbl;
})();

function computeCrc32(bytes: Uint8Array): number {
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    crc = CRC32_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function getDosDateTime(date = new Date()): {dosTime: number; dosDate: number} {
  const year = Math.max(1980, date.getFullYear());
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const hours = date.getHours();
  const mins = date.getMinutes();
  const secs = Math.floor(date.getSeconds() / 2);
  const dosTime = ((hours & 0x1f) << 11) | ((mins & 0x3f) << 5) | (secs & 0x1f);
  const dosDate =
    (((year - 1980) & 0x7f) << 9) | ((month & 0x0f) << 5) | (day & 0x1f);
  return {dosTime, dosDate};
}

/**
 * Pure TypeScript PKZIP archive builder (Store method 0) with UTF-8 filenames
 * and Unix external mode bits so macOS .command installers retain execute bits.
 */
export function buildZipArchive(entries: ZipFileEntry[]): Uint8Array {
  const {dosTime, dosDate} = getDosDateTime();
  const localParts: Uint8Array[] = [];
  const centralParts: Uint8Array[] = [];
  let offset = 0;

  for (const entry of entries) {
    const cleanPath = entry.path.replace(/^\/+/, '');
    const nameBytes = textEncoder.encode(cleanPath);
    const data = entry.isDirectory ? new Uint8Array(0) : entry.data;
    const crc = entry.isDirectory ? 0 : computeCrc32(data);
    const size = data.length;

    // Local File Header (30 bytes + filename)
    const lfh = new Uint8Array(30 + nameBytes.length);
    const lfhView = new DataView(lfh.buffer);
    lfhView.setUint32(0, 0x04034b50, true); // local file header sig
    lfhView.setUint16(4, 20, true); // version needed to extract (2.0)
    lfhView.setUint16(6, 0x0800, true); // UTF-8 filename flag
    lfhView.setUint16(8, 0, true); // compression: 0 (store)
    lfhView.setUint16(10, dosTime, true);
    lfhView.setUint16(12, dosDate, true);
    lfhView.setUint32(14, crc, true);
    lfhView.setUint32(18, size, true);
    lfhView.setUint32(22, size, true);
    lfhView.setUint16(26, nameBytes.length, true);
    lfhView.setUint16(28, 0, true); // extra field length
    lfh.set(nameBytes, 30);

    localParts.push(lfh);
    if (size > 0) {
      localParts.push(data);
    }

    // Central Directory File Header (46 bytes + filename)
    const cdfh = new Uint8Array(46 + nameBytes.length);
    const cdView = new DataView(cdfh.buffer);
    const unixMode = entry.isDirectory
      ? 0o040755
      : entry.executable
        ? 0o100755
        : 0o100644;
    const externalAttr =
      ((unixMode & 0xffff) << 16) | (entry.isDirectory ? 0x10 : 0x00);

    cdView.setUint32(0, 0x02014b50, true); // central directory sig
    cdView.setUint16(4, (3 << 8) | 20, true); // made by Unix (3), PKZIP 2.0
    cdView.setUint16(6, 20, true); // version needed
    cdView.setUint16(8, 0x0800, true); // UTF-8 flag
    cdView.setUint16(10, 0, true); // store
    cdView.setUint16(12, dosTime, true);
    cdView.setUint16(14, dosDate, true);
    cdView.setUint32(16, crc, true);
    cdView.setUint32(20, size, true);
    cdView.setUint32(24, size, true);
    cdView.setUint16(28, nameBytes.length, true);
    cdView.setUint16(30, 0, true); // extra len
    cdView.setUint16(32, 0, true); // comment len
    cdView.setUint16(34, 0, true); // disk number start
    cdView.setUint16(36, 0, true); // internal attrs
    cdView.setUint32(38, externalAttr >>> 0, true); // external attrs
    cdView.setUint32(42, offset >>> 0, true); // relative offset
    cdfh.set(nameBytes, 46);
    centralParts.push(cdfh);

    offset += lfh.length + size;
  }

  let cdSize = 0;
  for (const part of centralParts) cdSize += part.length;

  const eocd = new Uint8Array(22);
  const eocdView = new DataView(eocd.buffer);
  eocdView.setUint32(0, 0x06054b50, true);
  eocdView.setUint16(4, 0, true);
  eocdView.setUint16(6, 0, true);
  eocdView.setUint16(8, entries.length, true);
  eocdView.setUint16(10, entries.length, true);
  eocdView.setUint32(12, cdSize >>> 0, true);
  eocdView.setUint32(16, offset >>> 0, true);
  eocdView.setUint16(20, 0, true);

  const totalSize = offset + cdSize + eocd.length;
  const out = new Uint8Array(totalSize);
  let cursor = 0;
  for (const part of localParts) {
    out.set(part, cursor);
    cursor += part.length;
  }
  for (const part of centralParts) {
    out.set(part, cursor);
    cursor += part.length;
  }
  out.set(eocd, cursor);
  return out;
}

export interface ScreensaverBundleInput {
  baseName: string;
  mp4Bytes: Uint8Array;
  thumbnailPngBytes: Uint8Array;
  width: number;
  height: number;
  fps: number;
  includeAudio: boolean;
}

function sanitizeIdentifier(raw: string, fallback = 'Crayon64TimeLapse'): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]+/g, '_').replace(/^_+|_+$/g, '');
  return cleaned || fallback;
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function buildFullscreenPreviewHtml(
  title: string,
  videoRelativePath: string,
  mutedByDefault: boolean
): string {
  const safeTitle = escapeXml(title);
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>${safeTitle} — Screensaver Preview</title>
  <style>
    html, body {
      margin: 0;
      padding: 0;
      width: 100%;
      height: 100%;
      background: #090807;
      overflow: hidden;
      display: flex;
      align-items: center;
      justify-content: center;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
    }
    video {
      width: 100vw;
      height: 100vh;
      object-fit: contain;
      background: #090807;
    }
    .hint {
      position: fixed;
      bottom: 18px;
      left: 50%;
      transform: translateX(-50%);
      padding: 7px 14px;
      border-radius: 999px;
      background: rgba(24, 20, 16, 0.72);
      color: #f5f0e6;
      font-size: 12px;
      border: 1px solid rgba(255, 255, 255, 0.16);
      opacity: 0.85;
      transition: opacity 0.3s ease;
      cursor: pointer;
    }
    .hint:hover { opacity: 1; }
  </style>
</head>
<body>
  <video id="vid" src="${escapeXml(videoRelativePath)}" autoplay loop playsinline ${
    mutedByDefault ? 'muted' : ''
  }></video>
  <button class="hint" id="fsBtn" type="button">Click for Fullscreen · Double-click video to unmute/toggle</button>
  <script>
    const v = document.getElementById('vid');
    const btn = document.getElementById('fsBtn');
    btn.addEventListener('click', () => {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen?.();
      } else {
        document.exitFullscreen?.();
      }
    });
    v.addEventListener('dblclick', () => {
      v.muted = !v.muted;
    });
  </script>
</body>
</html>
`;
}

/**
 * Generates a complete Windows 64-bit (.scr) Screensaver installation package (.zip):
 *  - <baseName>_timelapse.mp4 (H.264 MP4 video + audio)
 *  - Crayon64Screensaver.cs (native WPF x64 screensaver supporting /s, /p, /c)
 *  - Install_Windows_64bit_Screensaver.bat (compiles genuine 64-bit PE32+ .scr using built-in Windows .NET x64 csc.exe and sets active Windows screensaver)
 *  - Preview_Screensaver.html
 *  - README_Windows_x64.txt
 */
export function buildWindows64ScreensaverZip(
  input: ScreensaverBundleInput
): Uint8Array {
  const safeName = sanitizeIdentifier(input.baseName, 'Crayon64_TimeLapse');
  const videoFile = `${safeName}_timelapse.mp4`;
  const scrFile = `${safeName}_x64.scr`;
  const defaultMuted = input.includeAudio ? 'false' : 'true';

  // Use CRLF line endings for Windows .bat & .txt ergonomics
  const csSource = `using System;
using System.IO;
using System.Runtime.InteropServices;
using System.Windows;
using System.Windows.Controls;
using System.Windows.Input;
using System.Windows.Interop;
using System.Windows.Media;
using Microsoft.Win32;

namespace Crayon64Screensaver
{
    public class App : Application
    {
        private const string RegPath = @"Software\\Crayon64StudioScreensaver";
        private static Point? _initialMousePos;

        [DllImport("user32.dll")]
        private static extern bool GetClientRect(IntPtr hWnd, out RECT lpRect);

        [StructLayout(LayoutKind.Sequential)]
        private struct RECT { public int Left, Top, Right, Bottom; }

        [STAThread]
        public static void Main(string[] args)
        {
            string mode = "/s";
            IntPtr previewHwnd = IntPtr.Zero;

            if (args.Length > 0)
            {
                string first = args[0].Trim().ToLowerInvariant();
                if (first.Length >= 2)
                {
                    if (first.StartsWith("/c") || first.StartsWith("-c")) mode = "/c";
                    else if (first.StartsWith("/p") || first.StartsWith("-p"))
                    {
                        mode = "/p";
                        if (first.Length > 3 && (first[2] == ':' || first[2] == '='))
                        {
                            long ptrVal;
                            if (long.TryParse(first.Substring(3), out ptrVal)) previewHwnd = new IntPtr(ptrVal);
                        }
                        else if (args.Length > 1)
                        {
                            long ptrVal;
                            if (long.TryParse(args[1], out ptrVal)) previewHwnd = new IntPtr(ptrVal);
                        }
                    }
                    else if (first.StartsWith("/s") || first.StartsWith("-s")) mode = "/s";
                }
            }

            var app = new App();
            app.ShutdownMode = ShutdownMode.OnExplicitShutdown;

            if (mode == "/c")
            {
                ShowConfigDialog();
                app.Shutdown();
                return;
            }

            if (mode == "/p" && previewHwnd != IntPtr.Zero)
            {
                ShowPreview(previewHwnd);
                app.Run();
                return;
            }

            ShowFullscreenScreensaver(app);
            app.Run();
        }

        private static string ResolveVideoPath()
        {
            string baseDir = AppDomain.CurrentDomain.BaseDirectory;
            string direct = Path.Combine(baseDir, "${videoFile}");
            if (File.Exists(direct)) return direct;

            string appData = Path.Combine(
                Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
                "Crayon64StudioScreensaver",
                "${videoFile}"
            );
            if (File.Exists(appData)) return appData;

            string[] mp4s = Directory.GetFiles(baseDir, "*.mp4");
            return mp4s.Length > 0 ? mp4s[0] : direct;
        }

        private static bool GetSettingBool(string name, bool fallback)
        {
            try
            {
                using (var key = Registry.CurrentUser.OpenSubKey(RegPath))
                {
                    if (key != null)
                    {
                        object val = key.GetValue(name);
                        if (val != null) return Convert.ToInt32(val) != 0;
                    }
                }
            }
            catch { }
            return fallback;
        }

        private static void SetSettingBool(string name, bool val)
        {
            try
            {
                using (var key = Registry.CurrentUser.CreateSubKey(RegPath))
                {
                    if (key != null) key.SetValue(name, val ? 1 : 0, RegistryValueKind.DWord);
                }
            }
            catch { }
        }

        private static MediaElement CreateVideoPlayer(bool muted)
        {
            string videoPath = ResolveVideoPath();
            var media = new MediaElement();
            media.LoadedBehavior = MediaState.Manual;
            media.UnloadedBehavior = MediaState.Close;
            media.Stretch = Stretch.Uniform;
            media.IsMuted = muted;
            media.Volume = muted ? 0.0 : 0.85;
            if (File.Exists(videoPath))
            {
                media.Source = new Uri(videoPath, UriKind.Absolute);
                media.MediaEnded += (s, e) =>
                {
                    media.Position = TimeSpan.Zero;
                    media.Play();
                };
                media.Loaded += (s, e) => media.Play();
            }
            return media;
        }

        private static void ShowFullscreenScreensaver(App app)
        {
            bool muted = GetSettingBool("Muted", ${defaultMuted});
            var screens = System.Windows.Forms.Screen.AllScreens;
            for (int i = 0; i < screens.Length; i++)
            {
                var scr = screens[i];
                var win = new Window();
                win.WindowStyle = WindowStyle.None;
                win.ResizeMode = ResizeMode.NoResize;
                win.ShowInTaskbar = false;
                win.Topmost = true;
                win.Background = Brushes.Black;
                win.Cursor = Cursors.None;
                win.Left = scr.Bounds.Left;
                win.Top = scr.Bounds.Top;
                win.Width = scr.Bounds.Width;
                win.Height = scr.Bounds.Height;

                var root = new Grid { Background = Brushes.Black };
                root.Children.Add(CreateVideoPlayer(i == 0 ? muted : true));
                win.Content = root;

                win.MouseMove += (s, e) =>
                {
                    Point pos = win.PointToScreen(e.GetPosition(win));
                    if (_initialMousePos == null)
                    {
                        _initialMousePos = pos;
                        return;
                    }
                    double dx = pos.X - _initialMousePos.Value.X;
                    double dy = pos.Y - _initialMousePos.Value.Y;
                    if (dx * dx + dy * dy > 64) app.Shutdown();
                };
                win.MouseDown += (s, e) => app.Shutdown();
                win.KeyDown += (s, e) => app.Shutdown();
                win.Show();
            }
        }

        private static void ShowPreview(IntPtr parentHwnd)
        {
            RECT rc;
            GetClientRect(parentHwnd, out rc);
            int w = Math.Max(60, rc.Right - rc.Left);
            int h = Math.Max(45, rc.Bottom - rc.Top);

            var p = new HwndSourceParameters("Crayon64Preview");
            p.ParentWindow = parentHwnd;
            p.WindowStyle = 0x40000000 | 0x10000000; // WS_CHILD | WS_VISIBLE
            p.Width = w;
            p.Height = h;

            var src = new HwndSource(p);
            var root = new Grid { Background = Brushes.Black };
            root.Children.Add(CreateVideoPlayer(true));
            src.RootVisual = root;
        }

        private static void ShowConfigDialog()
        {
            bool muted = GetSettingBool("Muted", ${defaultMuted});
            var win = new Window
            {
                Title = "Crayon 64 Time-Lapse Screensaver (64-bit)",
                Width = 390,
                Height = 200,
                WindowStartupLocation = WindowStartupLocation.CenterScreen,
                ResizeMode = ResizeMode.NoResize,
                Background = new SolidColorBrush(Color.FromRgb(252, 249, 242))
            };

            var stack = new StackPanel { Margin = new Thickness(18) };
            stack.Children.Add(new TextBlock
            {
                Text = "Crayon 64 Studio Time-Lapse (64-bit)",
                FontSize = 15,
                FontWeight = FontWeights.Bold,
                Margin = new Thickness(0, 0, 0, 6)
            });
            stack.Children.Add(new TextBlock
            {
                Text = "Plays ${videoFile} (${input.width}x${input.height} @ ${input.fps} fps) in a continuous fullscreen loop.",
                TextWrapping = TextWrapping.Wrap,
                FontSize = 12,
                Margin = new Thickness(0, 0, 0, 12)
            });

            var muteBox = new CheckBox
            {
                Content = "Mute wax drawing sound during screensaver playback",
                IsChecked = muted,
                Margin = new Thickness(0, 0, 0, 16)
            };
            stack.Children.Add(muteBox);

            var saveBtn = new Button
            {
                Content = "Save & Close",
                Width = 110,
                Height = 28,
                HorizontalAlignment = HorizontalAlignment.Right
            };
            saveBtn.Click += (s, e) =>
            {
                SetSettingBool("Muted", muteBox.IsChecked == true);
                win.Close();
            };
            stack.Children.Add(saveBtn);
            win.Content = stack;
            win.ShowDialog();
        }
    }
}
`;

  const installBat = `@echo off
setlocal enabledelayedexpansion
cd /d "%~dp0"

set "APPDIR=%LOCALAPPDATA%\\Crayon64StudioScreensaver"
set "VIDEO_SRC=%~dp0${videoFile}"
set "SCR_NAME=${scrFile}"
set "SCR_LOCAL=%~dp0%SCR_NAME%"
set "SCR_DEST=%APPDIR%\\%SCR_NAME%"
set "CSC64=%WINDIR%\\Microsoft.NET\\Framework64\\v4.0.30319\\csc.exe"
set "WPF=%WINDIR%\\Microsoft.NET\\Framework64\\v4.0.30319\\WPF"

echo.
echo ============================================================
echo   Crayon 64 Studio - Windows 64-bit Screensaver Installer
echo ============================================================
echo.

if not exist "%CSC64%" (
  echo [ERROR] Could not locate 64-bit .NET Framework compiler:
  echo         %CSC64%
  echo Please install .NET Framework 4.x or test using Preview_Screensaver.html.
  pause
  exit /b 1
)

if not exist "%APPDIR%" mkdir "%APPDIR%"
copy /y "%VIDEO_SRC%" "%APPDIR%\\${videoFile}" >nul

echo Compiling native 64-bit Windows Screensaver ^(%SCR_NAME%^)...
"%CSC64%" /nologo /platform:x64 /target:winexe /optimize+ ^
  /out:"%SCR_DEST%" ^
  /reference:"%WPF%\\PresentationCore.dll" ^
  /reference:"%WPF%\\PresentationFramework.dll" ^
  /reference:"%WPF%\\WindowsBase.dll" ^
  /reference:"System.Xaml.dll" ^
  /reference:"System.Windows.Forms.dll" ^
  /reference:"System.Drawing.dll" ^
  "%~dp0Crayon64Screensaver.cs"

if errorlevel 1 (
  echo.
  echo [ERROR] Compilation failed. Ensure Windows .NET Framework 4.x WPF assemblies are present.
  pause
  exit /b 1
)

copy /y "%SCR_DEST%" "%SCR_LOCAL%" >nul

echo Registering active Windows Screen Saver...
reg add "HKCU\\Control Panel\\Desktop" /v SCRNSAVE.EXE /t REG_SZ /d "%SCR_DEST%" /f >nul
reg add "HKCU\\Control Panel\\Desktop" /v ScreenSaveActive /t REG_SZ /d "1" /f >nul

echo.
echo Success! 64-bit Screensaver created at:
echo   - %SCR_LOCAL%
echo   - %SCR_DEST%
echo.
echo Opening Windows Screen Saver Settings ^(click Preview to test^)...
start "" control.exe desk.cpl,,@screensaver
timeout /t 2 >nul
endlocal
`;

  const readmeTxt = `Crayon 64 Studio - Windows 64-bit Screensaver Package
======================================================

Included Files:
  1. ${videoFile} (${input.width}x${input.height} @ ${input.fps} fps H.264 MP4)
  2. Install_Windows_64bit_Screensaver.bat (1-click native x64 .scr builder & installer)
  3. Crayon64Screensaver.cs (64-bit WPF source supporting /s, /p, /c)
  4. Preview_Screensaver.html (fullscreen instant browser preview)

How to Install & Activate (Windows 10 / 11 64-bit):
  1. Extract ALL files from this ZIP archive into a folder.
  2. Double-click "Install_Windows_64bit_Screensaver.bat".
     - It uses Windows' built-in 64-bit .NET compiler to build "${scrFile}" locally
       (so Windows SmartScreen never blocks a foreign executable), registers it as your
       active screensaver, and opens Windows Screen Saver Settings!
  3. Click "Preview" or adjust "Wait" minutes and click OK.
`;

  const previewHtml = buildFullscreenPreviewHtml(
    `${input.baseName} (Windows 64-bit Screensaver)`,
    videoFile,
    !input.includeAudio
  );

  const toCrlf = (s: string) => s.replace(/\r?\n/g, '\r\n');

  return buildZipArchive([
    {path: videoFile, data: input.mp4Bytes},
    {path: `${safeName}_poster.png`, data: input.thumbnailPngBytes},
    {path: 'Crayon64Screensaver.cs', data: textEncoder.encode(toCrlf(csSource))},
    {
      path: 'Install_Windows_64bit_Screensaver.bat',
      data: textEncoder.encode(toCrlf(installBat)),
    },
    {path: 'Preview_Screensaver.html', data: textEncoder.encode(previewHtml)},
    {path: 'README_Windows_x64.txt', data: textEncoder.encode(toCrlf(readmeTxt))},
  ]);
}

/**
 * Generates a complete macOS Screensaver (.saver) bundle installation package (.zip):
 *  - <safeName>.saver/Contents/Info.plist
 *  - <safeName>.saver/Contents/Resources/timelapse.mp4
 *  - <safeName>.saver/Contents/Resources/thumbnail.png
 *  - <safeName>.saver/Contents/Resources/ScreenSaverMain.swift (AVPlayerLooper ScreenSaverView)
 *  - Install_macOS_Screensaver.command (executable script compiling Universal/native Mach-O .saver binary & installing to ~/Library/Screen Savers/)
 *  - Preview_Screensaver.html
 *  - README_macOS.txt
 */
export function buildMacOsScreensaverZip(
  input: ScreensaverBundleInput
): Uint8Array {
  const safeName = sanitizeIdentifier(input.baseName, 'Crayon64TimeLapse');
  const bundleDir = `${safeName}.saver`;
  const bundleId = `com.crayon64studio.screensaver.${safeName.toLowerCase()}`;
  const defaultMuted = input.includeAudio ? 'false' : 'true';

  const infoPlist = `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>CFBundleDevelopmentRegion</key>
  <string>en</string>
  <key>CFBundleExecutable</key>
  <string>${escapeXml(safeName)}</string>
  <key>CFBundleIdentifier</key>
  <string>${escapeXml(bundleId)}</string>
  <key>CFBundleInfoDictionaryVersion</key>
  <string>6.0</string>
  <key>CFBundleName</key>
  <string>${escapeXml(input.baseName)}</string>
  <key>CFBundlePackageType</key>
  <string>BNDL</string>
  <key>CFBundleShortVersionString</key>
  <string>1.0</string>
  <key>CFBundleVersion</key>
  <string>1</string>
  <key>LSMinimumSystemVersion</key>
  <string>11.0</string>
  <key>NSPrincipalClass</key>
  <string>${escapeXml(safeName)}.Crayon64TimeLapseView</string>
  <key>NSHumanReadableCopyright</key>
  <string>Created with Crayon 64 Studio</string>
</dict>
</plist>
`;

  const swiftSource = `import AVFoundation
import Cocoa
import QuartzCore
import ScreenSaver

@objc(Crayon64TimeLapseView)
final class Crayon64TimeLapseView: ScreenSaverView {
    private var player: AVQueuePlayer?
    private var looper: AVPlayerLooper?
    private var playerLayer: AVPlayerLayer?
    private var configWindow: NSWindow?
    private weak var muteCheckbox: NSButton?

    private static let defaultsSuite = "${bundleId}"
    private static let mutedKey = "MutedAudio"

    override init?(frame: NSRect, isPreview: Bool) {
        super.init(frame: frame, isPreview: isPreview)
        self.animationTimeInterval = 1.0 / 30.0
        self.wantsLayer = true
        self.layer?.backgroundColor = NSColor.black.cgColor
        setupVideoPlayer(isPreview: isPreview)
    }

    required init?(coder: NSCoder) {
        super.init(coder: coder)
        self.animationTimeInterval = 1.0 / 30.0
        self.wantsLayer = true
        self.layer?.backgroundColor = NSColor.black.cgColor
        setupVideoPlayer(isPreview: isPreview)
    }

    private func isAudioMuted() -> Bool {
        let defs = ScreenSaverDefaults(forModuleWithName: Self.defaultsSuite)
        if defs?.object(forKey: Self.mutedKey) == nil {
            return ${defaultMuted}
        }
        return defs?.bool(forKey: Self.mutedKey) ?? ${defaultMuted}
    }

    private func setupVideoPlayer(isPreview: Bool) {
        let bundle = Bundle(for: Self.self)
        guard let url = bundle.url(forResource: "timelapse", withExtension: "mp4") else {
            return
        }
        let item = AVPlayerItem(url: url)
        let qPlayer = AVQueuePlayer()
        qPlayer.isMuted = isPreview || isAudioMuted()
        let pLooper = AVPlayerLooper(player: qPlayer, templateItem: item)

        let pLayer = AVPlayerLayer(player: qPlayer)
        pLayer.frame = self.bounds
        pLayer.autoresizingMask = [.layerWidthSizable, .layerHeightSizable]
        pLayer.videoGravity = .resizeAspect
        pLayer.backgroundColor = NSColor.black.cgColor
        self.layer?.addSublayer(pLayer)

        self.player = qPlayer
        self.looper = pLooper
        self.playerLayer = pLayer
    }

    override func layout() {
        super.layout()
        CATransaction.begin()
        CATransaction.setDisableActions(true)
        playerLayer?.frame = self.bounds
        CATransaction.commit()
    }

    override func startAnimation() {
        super.startAnimation()
        player?.isMuted = isPreview || isAudioMuted()
        player?.play()
    }

    override func stopAnimation() {
        player?.pause()
        super.stopAnimation()
    }

    override var hasConfigureSheet: Bool { true }

    override var configureSheet: NSWindow? {
        if let existing = configWindow {
            muteCheckbox?.state = isAudioMuted() ? .on : .off
            return existing
        }

        let win = NSWindow(
            contentRect: NSRect(x: 0, y: 0, width: 380, height: 155),
            styleMask: [.titled],
            backing: .buffered,
            defer: false
        )
        let content = NSView(frame: win.contentRect(forFrameRect: win.frame))

        let titleLabel = NSTextField(labelWithString: "Crayon 64 Time-Lapse Screensaver")
        titleLabel.font = NSFont.boldSystemFont(ofSize: 13)
        titleLabel.frame = NSRect(x: 20, y: 112, width: 340, height: 22)
        content.addSubview(titleLabel)

        let check = NSButton(
            checkboxWithTitle: "Mute wax drawing sound during screensaver",
            target: nil,
            action: nil
        )
        check.state = isAudioMuted() ? .on : .off
        check.frame = NSRect(x: 20, y: 74, width: 340, height: 24)
        content.addSubview(check)

        let okBtn = NSButton(title: "Save", target: self, action: #selector(saveConfig(_:)))
        okBtn.bezelStyle = .rounded
        okBtn.keyEquivalent = "\\r"
        okBtn.frame = NSRect(x: 276, y: 18, width: 84, height: 28)
        content.addSubview(okBtn)

        win.contentView = content
        self.configWindow = win
        self.muteCheckbox = check
        return win
    }

    @objc private func saveConfig(_ sender: Any?) {
        let defs = ScreenSaverDefaults(forModuleWithName: Self.defaultsSuite)
        defs?.set(muteCheckbox?.state == .on, forKey: Self.mutedKey)
        defs?.synchronize()
        player?.isMuted = isPreview || isAudioMuted()
        if let win = configWindow, let parent = win.sheetParent {
            parent.endSheet(win)
        } else {
            configWindow?.close()
        }
    }
}
`;

  const installCommand = `#!/bin/bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
BUNDLE_SRC="$SCRIPT_DIR/${bundleDir}"
BUNDLE_NAME="${bundleDir}"
EXEC_NAME="${safeName}"
SWIFT_SRC="$BUNDLE_SRC/Contents/Resources/ScreenSaverMain.swift"
DEST_DIR="$HOME/Library/Screen Savers"
DEST_BUNDLE="$DEST_DIR/$BUNDLE_NAME"

echo ""
echo "========================================================="
echo "  Crayon 64 Studio - macOS Screensaver Installer (.saver)"
echo "========================================================="
echo ""

if ! command -v swiftc >/dev/null 2>&1; then
  echo "Apple Command Line Tools (swiftc) are needed to compile the native .saver binary."
  echo "Triggering Xcode Command Line Tools installer..."
  xcode-select --install || true
  echo "Once installed, double-click Install_macOS_Screensaver.command again."
  exit 1
fi

mkdir -p "$BUNDLE_SRC/Contents/MacOS"
MACOS_MIN="11.0"
ARCH="$(uname -m)"

build_slice() {
  local slice_arch="$1"
  local out_bin="$2"
  swiftc \\
    -target "\${slice_arch}-apple-macos\${MACOS_MIN}" \\
    -emit-library \\
    -Xlinker -bundle \\
    -module-name "$EXEC_NAME" \\
    -framework ScreenSaver \\
    -framework AVFoundation \\
    -framework Cocoa \\
    -framework QuartzCore \\
    -O \\
    "$SWIFT_SRC" \\
    -o "$out_bin"
}

echo "Compiling native macOS ScreenSaverView binary..."
TMP_DIR="$(mktemp -d)"
trap 'rm -rf "$TMP_DIR"' EXIT

if build_slice arm64 "$TMP_DIR/bin_arm64" 2>/dev/null && build_slice x86_64 "$TMP_DIR/bin_x86_64" 2>/dev/null; then
  lipo -create "$TMP_DIR/bin_arm64" "$TMP_DIR/bin_x86_64" -output "$BUNDLE_SRC/Contents/MacOS/$EXEC_NAME"
  echo "Built Universal Binary (Apple Silicon arm64 + Intel x86_64)."
else
  build_slice "$ARCH" "$BUNDLE_SRC/Contents/MacOS/$EXEC_NAME"
  echo "Built native Binary ($ARCH)."
fi

chmod +x "$BUNDLE_SRC/Contents/MacOS/$EXEC_NAME"
xattr -cr "$BUNDLE_SRC" 2>/dev/null || true
codesign --force --deep --sign - "$BUNDLE_SRC" 2>/dev/null || true

mkdir -p "$DEST_DIR"
rm -rf "$DEST_BUNDLE"
cp -R "$BUNDLE_SRC" "$DEST_BUNDLE"
xattr -cr "$DEST_BUNDLE" 2>/dev/null || true
codesign --force --deep --sign - "$DEST_BUNDLE" 2>/dev/null || true

echo ""
echo "Installed to: $DEST_BUNDLE"
echo "Opening System Settings -> Screen Saver..."
open "x-apple.systempreferences:com.apple.ScreenSaver-Settings.extension" 2>/dev/null || \\
  open "/System/Library/PreferencePanes/DesktopScreenEffectsPref.prefPane" 2>/dev/null || true
`;

  const readmeTxt = `Crayon 64 Studio - macOS Screensaver Bundle (.saver)
====================================================

Included Files:
  1. ${bundleDir} (macOS Screen Saver bundle with ${input.width}x${input.height} @ ${input.fps} fps timelapse.mp4)
  2. Install_macOS_Screensaver.command (compiles & installs into ~/Library/Screen Savers)
  3. Preview_Screensaver.html (fullscreen instant browser preview)

How to Install on macOS (Apple Silicon & Intel):
  1. Extract ALL files from this ZIP archive in Finder.
  2. Double-click "Install_macOS_Screensaver.command" (or Right-click -> Open if prompted).
     - It compiles the native AVFoundation ScreenSaverView Mach-O binary inside "${bundleDir}",
       signs it locally, and installs it to ~/Library/Screen Savers/.
  3. System Settings -> Screen Saver opens automatically so you can select "${input.baseName}".
`;

  const previewHtml = buildFullscreenPreviewHtml(
    `${input.baseName} (macOS Screensaver)`,
    `${bundleDir}/Contents/Resources/timelapse.mp4`,
    !input.includeAudio
  );

  return buildZipArchive([
    {path: `${bundleDir}/`, data: new Uint8Array(0), isDirectory: true},
    {path: `${bundleDir}/Contents/`, data: new Uint8Array(0), isDirectory: true},
    {
      path: `${bundleDir}/Contents/MacOS/`,
      data: new Uint8Array(0),
      isDirectory: true,
    },
    {
      path: `${bundleDir}/Contents/Resources/`,
      data: new Uint8Array(0),
      isDirectory: true,
    },
    {
      path: `${bundleDir}/Contents/Info.plist`,
      data: textEncoder.encode(infoPlist),
    },
    {
      path: `${bundleDir}/Contents/Resources/timelapse.mp4`,
      data: input.mp4Bytes,
    },
    {
      path: `${bundleDir}/Contents/Resources/thumbnail.png`,
      data: input.thumbnailPngBytes,
    },
    {
      path: `${bundleDir}/Contents/Resources/ScreenSaverMain.swift`,
      data: textEncoder.encode(swiftSource),
    },
    {
      path: 'Install_macOS_Screensaver.command',
      data: textEncoder.encode(installCommand),
      executable: true,
    },
    {path: 'Preview_Screensaver.html', data: textEncoder.encode(previewHtml)},
    {path: 'README_macOS.txt', data: textEncoder.encode(readmeTxt)},
  ]);
}
