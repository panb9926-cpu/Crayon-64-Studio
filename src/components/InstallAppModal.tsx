import React, {useEffect, useState} from 'react';
import {
  Check,
  Copy,
  Download,
  FileCode2,
  Info,
  Share,
  Smartphone,
  X,
} from 'lucide-react';

export interface InstallAppModalProps {
  open: boolean;
  isInstallable: boolean;
  isInstalled: boolean;
  isIOS: boolean;
  isAndroid: boolean;
  onInstall: () => Promise<boolean>;
  onClose: () => void;
}

function downloadTextFile(filename: string, content: string, mime: string) {
  const blob = new Blob([content], {type: mime});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 4000);
}

export const InstallAppModal: React.FC<InstallAppModalProps> = ({
  open,
  isInstallable,
  isInstalled,
  isIOS,
  isAndroid,
  onInstall,
  onClose,
}) => {
  const [tab, setTab] = useState<'install' | 'native'>('install');
  const [copiedUrl, setCopiedUrl] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const appUrl =
    typeof window !== 'undefined' ? window.location.origin + '/' : '';

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(appUrl);
      setCopiedUrl(true);
      window.setTimeout(() => setCopiedUrl(false), 2000);
    } catch {
      // Ignore clipboard errors in restricted frames
    }
  };

  const handleDownloadCapacitorConfig = () => {
    const config = JSON.stringify(
      {
        appId: 'com.crayon64studio.app',
        appName: 'Crayon 64 Studio',
        webDir: 'dist',
        bundledWebRuntime: false,
        server: {
          androidScheme: 'https',
        },
        android: {
          backgroundColor: '#E8E1D3',
        },
        ios: {
          backgroundColor: '#E8E1D3',
          contentInset: 'automatic',
        },
      },
      null,
      2
    );
    downloadTextFile(
      'capacitor.config.json',
      config,
      'application/json;charset=utf-8'
    );
  };

  const handleDownloadBuildGuide = () => {
    const guide = `# Crayon 64 Studio — Android APK & iOS IPA Build Guide

Signed native \`.apk\` (Android) and \`.ipa\` (iOS) installers must be compiled with Android Studio, Xcode, or a cloud packaging service. Below are the two real ways to package this app.

## Option 1: Fastest (Install Right Now as a Home Screen App — No Build Tools)
- **Android (Chrome / Edge):** Open \`${appUrl}\`, tap the **Install App** button in the top bar or **Menu (⋮) → Install app**.
- **iPhone / iPad (Safari):** Open \`${appUrl}\`, tap **Share**, then **Add to Home Screen**.
- Crayon 64 Studio includes a Web App Manifest, PNG home screen icons, and offline caching service worker so it runs full-screen like a native app.

## Option 2: Package a Signed Android APK or iOS Package via PWABuilder
1. Publish your Crayon 64 Studio app to a public HTTPS URL.
2. Visit https://www.pwabuilder.com and enter your published URL (\`${appUrl}\`).
3. Download the **Android (.apk / .aab)** or **iOS** package generated from the included Web App Manifest.

## Option 3: Build Native APK / IPA Locally with Capacitor
1. Clone or export the project source code to your computer and run:
   \`\`\`bash
   npm install
   npm run build
   npm install @capacitor/core @capacitor/cli @capacitor/android @capacitor/ios
   \`\`\`
2. Place the downloaded \`capacitor.config.json\` in the project root.
3. Add native platforms and open Android Studio / Xcode:
   \`\`\`bash
   npx cap add android
   npx cap add ios
   npx cap sync
   npx cap open android   # Build APK: Build → Build Bundle(s) / APK(s) → Build APK(s)
   npx cap open ios       # On macOS + Xcode: Product → Archive → Distribute App (.ipa)
   \`\`\`
`;
    downloadTextFile(
      'Crayon64-Mobile-APK-IPA-Guide.md',
      guide,
      'text/markdown;charset=utf-8'
    );
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Get Crayon 64 Studio App"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-[2px]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-lg rounded-2xl bg-[#FCF9F2] border border-[#D4C9B4] shadow-[0_24px_48px_-12px_rgba(20,16,10,0.42)] overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-5 py-3.5 border-b border-[#EAE1D0] bg-[#F5F0E6]">
          <div className="flex items-center gap-2.5 min-w-0">
            <img
              src="/pwa-192x192.png"
              alt="Crayon 64 Studio icon"
              className="w-9 h-9 rounded-xl shadow-xs shrink-0"
            />
            <div className="min-w-0">
              <h2 className="font-display text-base font-bold text-[#1F1B16] truncate">
                Get Crayon 64 Studio App
              </h2>
              <p className="text-[11px] text-[#6B5F4E] truncate">
                Install on Android, iPhone, iPad &amp; Desktop
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close mobile app dialog"
            className="p-1.5 rounded-lg text-[#5C5141] hover:text-[#1F1B16] hover:bg-[#E7DFCE] transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tabs */}
        <div className="px-5 pt-3 flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setTab('install')}
            className={`flex-1 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              tab === 'install'
                ? 'bg-[#007A33] text-white shadow-2xs'
                : 'bg-[#EAE2D3] text-[#4A4033] hover:bg-[#DFD5C2]'
            }`}
          >
            Install App (Instant)
          </button>
          <button
            type="button"
            onClick={() => setTab('native')}
            className={`flex-1 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              tab === 'native'
                ? 'bg-[#007A33] text-white shadow-2xs'
                : 'bg-[#EAE2D3] text-[#4A4033] hover:bg-[#DFD5C2]'
            }`}
          >
            APK &amp; IPA Packaging
          </button>
        </div>

        {/* Body */}
        <div className="px-5 py-4 overflow-y-auto space-y-3.5 text-xs text-[#3D352A]">
          <div className="flex items-start gap-2.5 p-3 rounded-xl bg-[#EAE2D3] border border-[#D4C9B4]">
            <Info className="w-4 h-4 text-[#007A33] shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              Signed native <strong>.apk</strong> (Android) and{' '}
              <strong>.ipa</strong> (iOS) installer files can&apos;t be compiled
              directly inside a web browser. You can install the offline-capable
              app directly onto your phone right now, or use the packaging files
              to build an APK/IPA.
            </p>
          </div>

          {tab === 'install' ? (
            <div className="space-y-3">
              {isInstalled ? (
                <div className="flex items-center gap-2.5 p-3.5 rounded-xl bg-[#EBF4EE] border border-[#007A33]/35 text-[#005E27] font-semibold">
                  <Check className="w-4 h-4 shrink-0" />
                  <span>
                    Crayon 64 Studio is already installed on this device.
                  </span>
                </div>
              ) : isInstallable ? (
                <button
                  type="button"
                  onClick={() => void onInstall()}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white bg-[#007A33] hover:bg-[#006329] shadow-sm transition-colors cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>Install Crayon 64 Studio</span>
                </button>
              ) : null}

              <div className="rounded-xl border border-[#EAE1D0] bg-[#FAF6EC] p-3.5 space-y-2">
                <div className="flex items-center gap-2 font-bold text-[#1F1B16]">
                  <Smartphone className="w-4 h-4 text-[#007A33]" />
                  <span>
                    {isIOS
                      ? 'iPhone / iPad (Safari)'
                      : isAndroid
                        ? 'Android (Chrome / Edge)'
                        : 'Android & iOS Home Screen'}
                  </span>
                </div>
                <ol className="list-decimal list-inside space-y-1.5 text-[#4A4033] leading-relaxed">
                  <li>
                    <strong>Android:</strong> Open this app in Chrome or Edge,
                    tap the <strong>Menu (⋮)</strong> button, then tap{' '}
                    <strong>Install app</strong> or{' '}
                    <strong>Add to Home screen</strong>.
                  </li>
                  <li>
                    <strong>iPhone / iPad:</strong> Open in Safari, tap the{' '}
                    <span className="inline-flex items-center gap-0.5 font-semibold">
                      <Share className="w-3 h-3" /> Share
                    </span>{' '}
                    button, then tap <strong>Add to Home Screen</strong>.
                  </li>
                  <li>
                    Launches full-screen with its own home screen icon and works
                    offline.
                  </li>
                </ol>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="rounded-xl border border-[#EAE1D0] bg-[#FAF6EC] p-3.5 space-y-2">
                <h3 className="font-bold text-[#1F1B16]">
                  1. Android APK / iOS via PWABuilder
                </h3>
                <p className="text-[#4A4033] leading-relaxed">
                  Paste your published HTTPS app URL into{' '}
                  <strong>pwabuilder.com</strong> to generate an Android APK /
                  AAB or iOS package directly from this app&apos;s included Web
                  App Manifest and icons.
                </p>
                <div className="flex items-center gap-1.5 pt-1">
                  <input
                    type="text"
                    readOnly
                    value={appUrl}
                    aria-label="Crayon 64 Studio app URL"
                    className="flex-1 min-w-0 px-2.5 py-1.5 rounded-lg bg-white border border-[#D4C9B4] text-[11px] font-mono text-[#1F1B16]"
                  />
                  <button
                    type="button"
                    onClick={() => void handleCopyUrl()}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#EAE2D3] hover:bg-[#DFD5C2] text-[#2E271E] text-xs font-semibold transition-colors cursor-pointer shrink-0"
                  >
                    {copiedUrl ? (
                      <Check className="w-3.5 h-3.5 text-[#007A33]" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    <span>{copiedUrl ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
              </div>

              <div className="rounded-xl border border-[#EAE1D0] bg-[#FAF6EC] p-3.5 space-y-2.5">
                <h3 className="font-bold text-[#1F1B16]">
                  2. Native APK &amp; IPA Files via Capacitor
                </h3>
                <p className="text-[#4A4033] leading-relaxed">
                  Export the ready-to-use Capacitor config and step-by-step
                  Android Studio / Xcode build instructions to compile a signed{' '}
                  <strong>.apk</strong> or <strong>.ipa</strong> locally.
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={handleDownloadCapacitorConfig}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#007A33] hover:bg-[#006329] text-white text-xs font-semibold transition-colors cursor-pointer"
                  >
                    <FileCode2 className="w-3.5 h-3.5" />
                    <span>capacitor.config.json</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleDownloadBuildGuide}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#EAE2D3] hover:bg-[#DFD5C2] text-[#2E271E] text-xs font-semibold transition-colors cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>APK / IPA Build Guide (.md)</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3 border-t border-[#EAE1D0] bg-[#F5F0E6] flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg text-xs font-semibold text-white bg-[#007A33] hover:bg-[#006329] transition-colors cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
