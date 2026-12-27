import {useEffect, useState} from 'react';
import {
  Download,
  FileImage,
  Film,
  HelpCircle,
  Lock,
  Monitor,
  RotateCcw,
  SlidersHorizontal,
  Unlock,
  Wand2,
  X,
} from 'lucide-react';
import {
  AviCodecId,
  buildExportBaseName,
  clampImagePixelDim,
  clampVideoPixelDim,
  DEFAULT_EXPORT_SETTINGS,
  ExportFormat,
  ExportImagePaperOption,
  ExportSettings,
  generateCreativeFileNamePrefix,
  IMAGE_RESOLUTION_PRESETS,
  IMAGE_SCALE_OPTIONS,
  isHevcWebCodecsSupported,
  MAX_CUSTOM_IMAGE_PX,
  MAX_CUSTOM_VIDEO_PX,
  MIN_CUSTOM_IMAGE_PX,
  MIN_CUSTOM_VIDEO_PX,
  MovCodecId,
  MP4_QUALITY_PRESETS,
  Mp4CodecId,
  Mp4QualityId,
  resolveExportImagePaperStock,
  resolveImageExportDimensions,
  resolveVideoExportDimensions,
  STANDARD_IMAGE_DIMENSIONS,
  VIDEO_FPS_OPTIONS,
  VIDEO_RESOLUTION_GROUPS,
  VIDEO_RESOLUTION_PRESETS,
  VideoFpsOption,
  VideoHoldOption,
  VideoPacingId,
  WmvCodecId,
} from '../utils/exportFormats';
import {
  PDF_BLEED_OPTIONS,
  PDF_MARGIN_OPTIONS,
  PDF_PAGE_PRESETS,
  resolvePdfTrimSizeInches,
} from '../utils/vectorPdfExport';
import {PAPER_STOCKS, PaperStock} from '../data/crayons64';
import {MALL_BACKGROUNDS} from '../data/mallBackgrounds';
import {formatAspectRatioLabel} from '../utils/gradientConfig';
import {CANVAS_HEIGHT, CANVAS_WIDTH} from './PaperCanvas';

interface FormatTabMeta {
  id: ExportFormat;
  label: string;
  ext: string;
  kind: 'image' | 'video';
  note: string;
}

const FORMAT_TABS: FormatTabMeta[] = [
  {
    id: 'png',
    label: 'PNG',
    ext: '.png',
    kind: 'image',
    note: 'Lossless raster with optional transparent paper.',
  },
  {
    id: 'jpg',
    label: 'JPEG',
    ext: '.jpg',
    kind: 'image',
    note: 'Compact raster photo with adjustable compression.',
  },
  {
    id: 'webp',
    label: 'WebP',
    ext: '.webp',
    kind: 'image',
    note: 'Modern web image with alpha & crisp compression.',
  },
  {
    id: 'bmp',
    label: 'BMP',
    ext: '.bmp',
    kind: 'image',
    note: 'Uncompressed 24-bit Windows bitmap.',
  },
  {
    id: 'pict',
    label: 'PICT',
    ext: '.pict',
    kind: 'image',
    note: 'Classic Macintosh QuickDraw PICT v2 (32-bit PackBits RLE).',
  },
  {
    id: 'tiff',
    label: 'TIFF',
    ext: '.tif',
    kind: 'image',
    note: 'Uncompressed 24-bit RGB Baseline TIFF for print & editors.',
  },
  {
    id: 'tga',
    label: 'TGA',
    ext: '.tga',
    kind: 'image',
    note: 'Uncompressed Truevision Targa (24-bit RGB or 32-bit alpha).',
  },
  {
    id: 'svg',
    label: 'SVG',
    ext: '.svg',
    kind: 'image',
    note: 'Self-contained SVG document wrapping your crisp PNG artwork.',
  },
  {
    id: 'pdf',
    label: 'PDF',
    ext: '.pdf',
    kind: 'image',
    note: 'Print-ready Vector PDF 1.4 with physical sizes, bleed & crop marks.',
  },
  {
    id: 'flipbook-pdf',
    label: 'Flip PDF',
    ext: '.pdf',
    kind: 'image',
    note: 'Multi-page Flipnote Frames PDF (1 frame/page or 6-up cut-and-staple sheet).',
  },
  {
    id: 'ico',
    label: 'ICO',
    ext: '.ico',
    kind: 'image',
    note: 'Multi-size Windows icon (16, 32, 48, 64 & 256 px PNG frames).',
  },
  {
    id: 'ppm',
    label: 'PPM',
    ext: '.ppm',
    kind: 'image',
    note: 'Netpbm binary P6 Portable Pixmap (24-bit RGB).',
  },
  {
    id: 'gif',
    label: 'GIF',
    ext: '.gif',
    kind: 'video',
    note: 'Looping animated flipbook GIF (256-color quantized).',
  },
  {
    id: 'apng',
    label: 'APNG',
    ext: '.apng',
    kind: 'video',
    note: 'Lossless 24-bit Animated PNG with zero color banding.',
  },
  {
    id: 'avi',
    label: 'AVI',
    ext: '.avi',
    kind: 'video',
    note: 'Video for Windows with Cinepak (cvid), MS Video 1 (CRAM), or DIB.',
  },
  {
    id: 'mov',
    label: 'MOV',
    ext: '.mov',
    kind: 'video',
    note: 'QuickTime movie with H.265/HEVC, Cinepak, Apple Animation (RLE), Photo-JPEG, PNG, or Uncompressed RGB.',
  },
  {
    id: 'mjpeg',
    label: 'MJPEG',
    ext: '.mjpg',
    kind: 'video',
    note: 'Motion JPEG elementary stream playable in VLC & FFmpeg.',
  },
  {
    id: 'webm',
    label: 'WebM',
    ext: '.webm',
    kind: 'video',
    note: 'Modern VP9/VP8 web video with audio.',
  },
  {
    id: 'mkv',
    label: 'MKV',
    ext: '.mkv',
    kind: 'video',
    note: 'Matroska container (VP9/VP8 + Opus audio).',
  },
  {
    id: 'wmv',
    label: 'WMV (Xbox 360)',
    ext: '.wmv',
    kind: 'video',
    note: 'Xbox 360 ready 16:9 ASF/WMV container (WMV7/WMV1 or WMV8/WMV2 + WMAv2 audio, seek index).',
  },
  {
    id: 'm4v',
    label: 'M4V',
    ext: '.m4v',
    kind: 'video',
    note: 'Apple M4V (H.264 / H.265 HEVC + AAC) ready for QuickTime & Apple TV.',
  },
  {
    id: 'mp4',
    label: 'MP4',
    ext: '.mp4',
    kind: 'video',
    note: 'Modern H.264 (avc1) or H.265/HEVC (hvc1) time-lapse video.',
  },
  {
    id: 'win-scr',
    label: 'Win64 .scr',
    ext: '_Windows_x64_Screensaver.zip',
    kind: 'video',
    note: 'Windows 64-bit screensaver (.scr) kit + HD MP4 time-lapse.',
  },
  {
    id: 'mac-saver',
    label: 'macOS .saver',
    ext: '_macOS_Screensaver.zip',
    kind: 'video',
    note: 'macOS screensaver (.saver) bundle + HD MP4 time-lapse.',
  },
];

interface ExportSettingsModalProps {
  open: boolean;
  activeFormat: ExportFormat;
  onChangeActiveFormat: (format: ExportFormat) => void;
  settings: ExportSettings;
  onChangeSettings: (next: ExportSettings) => void;
  onResetDefaults: () => void;
  onClose: () => void;
  onExportNow: (format: ExportFormat) => void;
  onOpenExportHelp?: (format: ExportFormat) => void;
  exportProgress: {pct: number; stage: string} | null;
  activeMallBgId?: string | null;
  onSelectMallBg?: (id: string | null) => void;
  canvasPaperStock?: PaperStock;
  canvasWidth?: number;
  canvasHeight?: number;
}

function getFormatInstructionTip(format: ExportFormat): string {
  switch (format) {
    case 'png':
      return 'Supports up to 5760 px scaling, paper sheet swap, and Transparent Paper (strokes only) for compositing.';
    case 'jpg':
      return 'Best for compact sharing. Adjust JPEG Quality below (88%-96% gives crisp wax grain without large files).';
    case 'webp':
      return 'Great web balance: smaller than PNG while still supporting Transparent Paper and quality tuning.';
    case 'pict':
      return 'Classic Mac QuickDraw PICT v2. Width automatically caps at 4095 px for vintage Mac OS compatibility.';
    case 'tga':
      return 'Turn on Transparent Background below to write a 32-bit RGBA Targa texture for 3D or game tools.';
    case 'ico':
      return 'Packages 16, 32, 48, 64, and 256 px PNG icon sizes into one .ico file; enable Transparent Background for shaped icons.';
    case 'tiff':
      return 'Uncompressed 24-bit Baseline TIFF ideal for print shops and image editors.';
    case 'bmp':
      return 'Uncompressed 24-bit DIB bitmap for Windows Paint and legacy pixel tools.';
    case 'svg':
      return 'Wraps your crisp canvas render in a self-contained SVG document; respects Transparent Background.';
    case 'pdf':
      return 'Creates a print-ready PDF 1.4 with true vector stroke paths, physical page sizes (Letter, Tabloid, A4/A3/A2, 8×10–18×24″), bleed, margins, and crop marks for art prints.';
    case 'flipbook-pdf':
      return 'Exports all animation frames as a multi-page PDF booklet (1 frame per page) or printable 6-up cut-and-staple flipbook sheets with dashed trim guides and a left binding strip.';
    case 'ppm':
      return 'Binary P6 Netpbm portable pixmap (24-bit RGB) for command-line and scientific imaging tools.';
    case 'wmv':
      return 'For Xbox 360 playback: keep WMV7 (WMV1) and a 16:9 size (e.g. 1280x720), copy onto a FAT32 USB drive, and open My Xbox -> Video Library.';
    case 'mov':
      return 'Use H.265/HEVC or Photo-JPEG for macOS QuickTime Player X; use Cinepak, Animation (RLE), or PNG for VLC or classic QuickTime.';
    case 'mp4':
    case 'm4v':
      return 'Single-cel drawings export a stroke-by-stroke time-lapse; 2+ timeline cels export frame-by-frame animation. Choose H.264 for universal playback or HEVC for higher efficiency.';
    case 'avi':
      return 'Cinepak (cvid) gives compact retro AVI files; MS Video 1 uses 16-bit blocks; DIB saves lossless uncompressed frames.';
    case 'gif':
      return 'Loops a 256-color flipbook. For smaller files and fast encoding, 480x336 or 640x448 at 10-15 fps works best.';
    case 'apng':
      return 'Saves full 24-bit lossless animation without GIF color banding.';
    case 'webm':
    case 'mkv':
      return 'Encodes VP9/VP8 video with Opus wax audio for browsers (WebM) or VLC/media players (MKV).';
    case 'mjpeg':
      return 'Writes an elementary Motion JPEG frame stream (no audio) for VLC, FFmpeg, or hardware decoders.';
    case 'win-scr':
    case 'mac-saver':
      return 'Creates a ZIP kit with your HD MP4 and a 1-click installer script. Open Export Help for step-by-step installation instructions.';
    case 'flipbook-sheet':
      return 'Lays out numbered animation cels onto a printable cut-and-staple flipbook PNG sheet.';
  }
}

const PAD_SHORT_LABELS: Record<string, string> = {
  white: 'White',
  cream: 'Cream',
  kraft: 'Kraft',
  blush: 'Blush',
  scarlet: 'Crimson',
  tangerine: 'Pumpkin',
  sunshine: 'Buttercup',
  sage: 'Meadow',
  forest: 'Forest',
  sky: 'Sky Blue',
  cobalt: 'Cobalt',
  lavender: 'Lilac',
  plum: 'Plum',
  slate: 'Slate',
  black: 'Black',
};

export function ExportSettingsModal({
  open,
  activeFormat,
  onChangeActiveFormat,
  settings,
  onChangeSettings,
  onResetDefaults,
  onClose,
  onExportNow,
  onOpenExportHelp,
  exportProgress,
  activeMallBgId = null,
  onSelectMallBg,
  canvasPaperStock = PAPER_STOCKS[0],
  canvasWidth = CANVAS_WIDTH,
  canvasHeight = CANVAS_HEIGHT,
}: ExportSettingsModalProps) {
  const [hevcSupported, setHevcSupported] = useState<boolean | null>(null);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    void isHevcWebCodecsSupported().then((supported) => {
      if (!cancelled) {
        setHevcSupported(supported);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !exportProgress) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, exportProgress, onClose]);

  if (!open) return null;

  const formatMeta =
    FORMAT_TABS.find((t) => t.id === activeFormat) ?? FORMAT_TABS[0];
  const isImage = formatMeta.kind === 'image';
  const resolvedImagePaper = resolveExportImagePaperStock(
    settings,
    canvasPaperStock
  );
  const resMeta = resolveVideoExportDimensions(
    settings,
    canvasWidth,
    canvasHeight
  );
  const resolvedDims = resolveImageExportDimensions(
    canvasWidth,
    canvasHeight,
    settings
  );
  const scaledW = resolvedDims.width;
  const scaledH = resolvedDims.height;
  const megapixels = ((scaledW * scaledH) / 1_000_000).toFixed(2);
  const previewFileName = `${buildExportBaseName(settings, {
    kind: 'drawing',
    paperLabel: isImage ? resolvedImagePaper.label : canvasPaperStock.label,
    incrementCounter: false,
  })}${formatMeta.ext}`;

  const selectImagePaper = (paperChoice: ExportImagePaperOption) => {
    onChangeSettings({
      ...settings,
      imagePaperStockId: paperChoice,
      pngTransparentPaper:
        activeFormat === 'png' ? false : settings.pngTransparentPaper,
      webpTransparentPaper:
        activeFormat === 'webp' ? false : settings.webpTransparentPaper,
    });
  };

  const update = <K extends keyof ExportSettings>(
    key: K,
    value: ExportSettings[K]
  ) => {
    onChangeSettings({
      ...settings,
      [key]: value,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-[2px]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !exportProgress) {
          onClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="export-settings-title"
        className="w-full max-w-xl rounded-2xl bg-[#FCF9F2] border border-[#D4C9B4] shadow-[0_24px_48px_-12px_rgba(24,18,10,0.38)] overflow-hidden text-[#1F1B16]"
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-5 py-4 bg-[#F5F0E6] border-b border-[#E2D9C7]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#007A33]/12 text-[#007A33] flex items-center justify-center">
              <SlidersHorizontal className="w-4 h-4" />
            </div>
            <div>
              <h2
                id="export-settings-title"
                className="text-sm font-bold tracking-tight text-[#1F1B16]"
              >
                Export Settings
              </h2>
              <p className="text-xs text-[#6B5F4E]">
                Configure output size, quality, layers, and time-lapse pacing
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {onOpenExportHelp && (
              <button
                type="button"
                disabled={Boolean(exportProgress)}
                onClick={() => onOpenExportHelp(activeFormat)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-[#007A33] bg-[#007A33]/10 hover:bg-[#007A33]/18 disabled:opacity-40 transition-colors cursor-pointer whitespace-nowrap"
              >
                <HelpCircle className="w-3.5 h-3.5" />
                <span>Instructions</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              disabled={Boolean(exportProgress)}
              aria-label="Close export settings"
              className="p-1.5 rounded-lg text-[#5C5141] hover:bg-[#E7DFCE] disabled:opacity-40 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="px-5 py-4 space-y-5 max-h-[76vh] overflow-y-auto">
          {/* Format Tabs */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-[#4A4033]">
                Format
              </span>
              <span className="text-[11px] text-[#6B5F4E]">
                {formatMeta.note}
              </span>
            </div>
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-1 p-1 rounded-xl bg-[#EFE8D8] border border-[#DDD3BE]">
              {FORMAT_TABS.map((tab) => {
                const selected = tab.id === activeFormat;
                const isScreensaver =
                  tab.id === 'win-scr' || tab.id === 'mac-saver';
                return (
                  <button
                    key={tab.id}
                    type="button"
                    disabled={Boolean(exportProgress)}
                    onClick={() => onChangeActiveFormat(tab.id)}
                    className={`flex items-center justify-center gap-1 py-1.5 px-2 rounded-lg text-[11px] font-bold transition-all cursor-pointer whitespace-nowrap ${
                      selected
                        ? 'bg-[#FCF9F2] text-[#007A33] shadow-xs ring-1 ring-black/10'
                        : 'text-[#5C5141] hover:text-[#1F1B16]'
                    }`}
                  >
                    {tab.kind === 'image' ? (
                      <FileImage className="w-3.5 h-3.5 shrink-0" />
                    ) : isScreensaver ? (
                      <Monitor className="w-3.5 h-3.5 shrink-0" />
                    ) : (
                      <Film className="w-3.5 h-3.5 shrink-0" />
                    )}
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>
            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-xl bg-[#F5F0E6] border border-[#E2D9C7] text-[11px] text-[#3D352A] leading-relaxed">
              <p className="min-w-0 flex-1">
                <strong className="font-semibold text-[#1F1B16]">
                  {formatMeta.label} Tip:
                </strong>{' '}
                {getFormatInstructionTip(activeFormat)}
              </p>
              {onOpenExportHelp && (
                <button
                  type="button"
                  disabled={Boolean(exportProgress)}
                  onClick={() => onOpenExportHelp(activeFormat)}
                  className="text-[11px] font-semibold text-[#007A33] hover:underline cursor-pointer whitespace-nowrap shrink-0"
                >
                  Full Export Guide &rarr;
                </button>
              )}
            </div>
          </div>

          {/* File Naming & Layers */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1 border-t border-[#EAE1D0]">
            <div>
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <label
                  htmlFor="export-filename-prefix"
                  className="block text-xs font-semibold text-[#4A4033]"
                >
                  File Name
                </label>
                <button
                  type="button"
                  onClick={() =>
                    update('fileNamePrefix', generateCreativeFileNamePrefix())
                  }
                  title="Generate a fresh creative filename"
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold text-[#007A33] bg-[#007A33]/10 hover:bg-[#007A33]/18 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Wand2 className="w-3 h-3" />
                  <span>Generate</span>
                </button>
              </div>
              <input
                id="export-filename-prefix"
                type="text"
                maxLength={48}
                value={settings.fileNamePrefix}
                onChange={(e) => update('fileNamePrefix', e.target.value)}
                placeholder={DEFAULT_EXPORT_SETTINGS.fileNamePrefix}
                className="w-full px-3 py-1.5 rounded-lg bg-white border border-[#D4C9B4] text-xs font-medium text-[#1F1B16] focus:outline-none focus:ring-2 focus:ring-[#007A33]"
              />
              <p
                className="mt-1 text-[11px] font-mono text-[#6B5F4E] truncate"
                title={previewFileName}
              >
                {previewFileName}
              </p>
            </div>

            <div className="flex flex-col justify-center gap-2.5 sm:pt-4">
              <label className="flex items-center gap-2.5 text-xs font-medium text-[#2E271E] cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={settings.autoGenerateFileName}
                  onChange={(e) =>
                    onChangeSettings({
                      ...settings,
                      autoGenerateFileName: e.target.checked,
                      includeTimestamp: e.target.checked
                        ? true
                        : settings.includeTimestamp,
                    })
                  }
                  className="w-4 h-4 rounded accent-[#007A33] cursor-pointer"
                />
                <span>Auto-generate filename on export</span>
              </label>

              {!settings.autoGenerateFileName && (
                <label className="flex items-center gap-2.5 text-xs font-medium text-[#2E271E] cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={settings.includeTimestamp}
                    onChange={(e) =>
                      update('includeTimestamp', e.target.checked)
                    }
                    className="w-4 h-4 rounded accent-[#007A33] cursor-pointer"
                  />
                  <span>Append date &amp; time</span>
                </label>
              )}

              <label className="flex items-center gap-2.5 text-xs font-medium text-[#2E271E] cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={settings.includeCrumbs}
                  onChange={(e) => update('includeCrumbs', e.target.checked)}
                  className="w-4 h-4 rounded accent-[#007A33] cursor-pointer"
                />
                <span>Include loose wax crumbs</span>
              </label>

              {!isImage &&
                activeFormat !== 'gif' &&
                activeFormat !== 'apng' &&
                activeFormat !== 'mjpeg' && (
                <label className="flex items-center gap-2.5 text-xs font-medium text-[#2E271E] cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={settings.includeAudio}
                    onChange={(e) => update('includeAudio', e.target.checked)}
                    className="w-4 h-4 rounded accent-[#007A33] cursor-pointer"
                  />
                  <span>Include wax drawing sounds</span>
                </label>
              )}

              {!isImage && (
                <label className="flex items-center gap-2.5 text-xs font-medium text-[#2E271E] cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={settings.includeVideoBackground}
                    onChange={(e) =>
                      update('includeVideoBackground', e.target.checked)
                    }
                    className="w-4 h-4 rounded accent-[#007A33] cursor-pointer"
                  />
                  <span>Include studio / mall background</span>
                </label>
              )}

              {(activeFormat === 'gif' || activeFormat === 'apng') && (
                <label className="flex items-center gap-2.5 text-xs font-medium text-[#2E271E] cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={settings.gifLoop}
                    onChange={(e) => update('gifLoop', e.target.checked)}
                    className="w-4 h-4 rounded accent-[#007A33] cursor-pointer"
                  />
                  <span>Loop flipbook forever</span>
                </label>
              )}
            </div>
          </div>

          {/* Image-specific Settings */}
          {isImage ? (
            <div className="space-y-4 pt-3 border-t border-[#EAE1D0]">
              {activeFormat === 'pdf' || activeFormat === 'flipbook-pdf' ? (
                <div className="space-y-3">
                  {(() => {
                    const preset = settings.pdfPagePreset ?? 'letter';
                    const orient = settings.pdfOrientation ?? 'auto';
                    const mode = settings.pdfRenderMode ?? 'hybrid';
                    const bleed = settings.pdfBleedInches ?? 0.125;
                    const margin = settings.pdfMarginInches ?? 0.25;
                    const cropMarks = settings.pdfCropMarks ?? true;
                    const flipLayout = settings.pdfFlipbookLayout ?? 'one-per-page';
                    const trim = resolvePdfTrimSizeInches(
                      preset,
                      orient,
                      canvasWidth,
                      canvasHeight
                    );
                    return (
                      <>
                        {activeFormat === 'flipbook-pdf' && (
                          <div className="space-y-1">
                            <span className="block text-[11px] font-semibold text-[#4A4033]">
                              Flipnote PDF Layout
                            </span>
                            <div className="grid grid-cols-2 gap-1.5">
                              {(
                                [
                                  {
                                    id: 'one-per-page',
                                    title: '1 Frame / Page',
                                    sub: 'Multi-page booklet',
                                  },
                                  {
                                    id: 'contact-sheet',
                                    title: 'Cut & Staple Sheet',
                                    sub: '6 cards per page',
                                  },
                                ] as const
                              ).map((lay) => {
                                const active = flipLayout === lay.id;
                                return (
                                  <button
                                    key={lay.id}
                                    type="button"
                                    onClick={() =>
                                      update('pdfFlipbookLayout', lay.id)
                                    }
                                    className={`flex flex-col items-start px-2.5 py-1.5 rounded-lg border text-left transition-colors cursor-pointer ${
                                      active
                                        ? 'bg-[#007A33] border-[#005E27] text-white'
                                        : 'bg-[#F5F0E6] border-[#DDD3BE] text-[#2E271E] hover:bg-[#EAE1D0]'
                                    }`}
                                  >
                                    <span className="text-[11px] font-bold leading-tight">
                                      {lay.title}
                                    </span>
                                    <span
                                      className={`text-[9.5px] leading-tight ${
                                        active
                                          ? 'text-white/85'
                                          : 'text-[#6B5F4E]'
                                      }`}
                                    >
                                      {lay.sub}
                                    </span>
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        )}
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-[#4A4033]">
                            Art Print Page Size
                          </span>
                          <span className="text-[11px] font-mono text-[#007A33] font-semibold tabular-nums">
                            {trim.widthIn.toFixed(1)} × {trim.heightIn.toFixed(1)}″
                            {bleed > 0 ? ` (+${bleed}″ bleed)` : ''}
                          </span>
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                          {PDF_PAGE_PRESETS.map((p) => {
                            const active = preset === p.id;
                            return (
                              <button
                                key={p.id}
                                type="button"
                                onClick={() => update('pdfPagePreset', p.id)}
                                className={`flex flex-col items-start px-2.5 py-1.5 rounded-lg border text-left transition-colors cursor-pointer ${
                                  active
                                    ? 'bg-[#007A33] border-[#005E27] text-white'
                                    : 'bg-[#F5F0E6] border-[#DDD3BE] text-[#2E271E] hover:bg-[#EAE1D0]'
                                }`}
                              >
                                <span className="text-[11px] font-bold leading-tight">
                                  {p.label}
                                </span>
                                <span
                                  className={`text-[9.5px] leading-tight ${
                                    active ? 'text-white/85' : 'text-[#6B5F4E]'
                                  }`}
                                >
                                  {p.tag}
                                </span>
                              </button>
                            );
                          })}
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          <div className="space-y-1">
                            <span className="block text-[11px] font-semibold text-[#4A4033]">
                              Orientation
                            </span>
                            <div className="grid grid-cols-3 gap-1">
                              {(
                                [
                                  {id: 'auto', label: 'Auto'},
                                  {id: 'landscape', label: 'Land.'},
                                  {id: 'portrait', label: 'Port.'},
                                ] as const
                              ).map((o) => {
                                const active = orient === o.id;
                                return (
                                  <button
                                    key={o.id}
                                    type="button"
                                    onClick={() => update('pdfOrientation', o.id)}
                                    className={`py-1 px-1.5 rounded-lg border text-[10.5px] font-semibold transition-colors cursor-pointer ${
                                      active
                                        ? 'bg-[#007A33] border-[#005E27] text-white'
                                        : 'bg-[#F5F0E6] border-[#DDD3BE] text-[#2E271E] hover:bg-[#EAE1D0]'
                                    }`}
                                  >
                                    {o.label}
                                  </button>
                                );
                              })}
                            </div>
                          </div>

                          <div className="space-y-1">
                            <span className="block text-[11px] font-semibold text-[#4A4033]">
                              Print Bleed
                            </span>
                            <div className="grid grid-cols-3 gap-1">
                              {PDF_BLEED_OPTIONS.map((opt) => {
                                const active = bleed === opt.value;
                                return (
                                  <button
                                    key={opt.value}
                                    type="button"
                                    onClick={() =>
                                      update('pdfBleedInches', opt.value)
                                    }
                                    className={`py-1 px-1.5 rounded-lg border text-[10.5px] font-semibold transition-colors cursor-pointer ${
                                      active
                                        ? 'bg-[#007A33] border-[#005E27] text-white'
                                        : 'bg-[#F5F0E6] border-[#DDD3BE] text-[#2E271E] hover:bg-[#EAE1D0]'
                                    }`}
                                  >
                                    {opt.label}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        </div>

                        <div className="space-y-1">
                          <span className="block text-[11px] font-semibold text-[#4A4033]">
                            Vector Output Mode
                          </span>
                          <div className="grid grid-cols-3 gap-1.5">
                            {(
                              [
                                {
                                  id: 'hybrid',
                                  title: 'Hybrid',
                                  sub: 'Vector + 300 DPI',
                                },
                                {
                                  id: 'pure-vector',
                                  title: 'Pure Vector',
                                  sub: 'Zero pixels',
                                },
                                {
                                  id: 'print-raster',
                                  title: '300 DPI',
                                  sub: 'Full texture',
                                },
                              ] as const
                            ).map((m) => {
                              const active = mode === m.id;
                              return (
                                <button
                                  key={m.id}
                                  type="button"
                                  onClick={() => update('pdfRenderMode', m.id)}
                                  className={`flex flex-col items-start px-2.5 py-1.5 rounded-lg border text-left transition-colors cursor-pointer ${
                                    active
                                      ? 'bg-[#007A33] border-[#005E27] text-white'
                                      : 'bg-[#F5F0E6] border-[#DDD3BE] text-[#2E271E] hover:bg-[#EAE1D0]'
                                  }`}
                                >
                                  <span className="text-[11px] font-bold leading-tight">
                                    {m.title}
                                  </span>
                                  <span
                                    className={`text-[9.5px] leading-tight ${
                                      active ? 'text-white/85' : 'text-[#6B5F4E]'
                                    }`}
                                  >
                                    {m.sub}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        <div className="space-y-1">
                          <span className="block text-[11px] font-semibold text-[#4A4033]">
                            Page Margin / Mat Border
                          </span>
                          <div className="grid grid-cols-4 gap-1.5">
                            {PDF_MARGIN_OPTIONS.map((opt) => {
                              const active = margin === opt.value;
                              return (
                                <button
                                  key={opt.value}
                                  type="button"
                                  onClick={() =>
                                    update('pdfMarginInches', opt.value)
                                  }
                                  className={`py-1 px-1.5 rounded-lg border text-[10.5px] font-semibold transition-colors cursor-pointer ${
                                    active
                                      ? 'bg-[#007A33] border-[#005E27] text-white'
                                      : 'bg-[#F5F0E6] border-[#DDD3BE] text-[#2E271E] hover:bg-[#EAE1D0]'
                                  }`}
                                >
                                  {opt.label}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        <label className="flex items-start gap-2.5 p-2.5 rounded-xl bg-[#F5F0E6] border border-[#E2D9C7] cursor-pointer select-none">
                          <input
                            type="checkbox"
                            checked={cropMarks}
                            onChange={(e) =>
                              update('pdfCropMarks', e.target.checked)
                            }
                            className="w-4 h-4 mt-0.5 rounded accent-[#007A33] cursor-pointer"
                          />
                          <div>
                            <div className="text-xs font-semibold text-[#1F1B16]">
                              Include trim / crop marks &amp; print slug
                            </div>
                            <div className="text-[11px] text-[#6B5F4E]">
                              Adds hairline corner marks, center guides, and
                              size info outside the bleed area for print shops.
                            </div>
                          </div>
                        </label>
                      </>
                    );
                  })()}
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#4A4033]">
                      Image Resolution
                    </span>
                    <span className="text-[11px] font-mono text-[#6B5F4E] tabular-nums">
                      {scaledW} × {scaledH} px · {megapixels} MP
                    </span>
                  </div>

                {/* 9 Studio Scale Presets (0.25x .. 4x) */}
                <div className="grid grid-cols-3 gap-1.5">
                  {IMAGE_SCALE_OPTIONS.map((scale) => {
                    const preset = IMAGE_RESOLUTION_PRESETS[scale];
                    const active =
                      settings.imageResolutionMode === 'scale' &&
                      settings.imageScale === scale;
                    return (
                      <button
                        key={scale}
                        type="button"
                        onClick={() =>
                          onChangeSettings({
                            ...settings,
                            imageResolutionMode: 'scale',
                            imageScale: scale,
                          })
                        }
                        className={`px-2.5 py-1.5 rounded-xl border text-left transition-all cursor-pointer ${
                          active
                            ? 'bg-[#007A33]/10 border-[#007A33] text-[#005E27]'
                            : 'bg-white border-[#DDD3BE] text-[#4A4033] hover:bg-[#F5F0E6]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-xs font-bold">{preset.label}</span>
                          <span className="text-[10px] opacity-75 truncate">
                            {preset.tag}
                          </span>
                        </div>
                        <div className="text-[11px] font-mono opacity-85 tabular-nums">
                          {preset.width} × {preset.height}
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Standard Display / Social Aspect Presets */}
                <div>
                  <span className="block text-[11px] font-semibold text-[#5C5141] mb-1.5">
                    Display &amp; Social Sizes (paper extended edge-to-edge)
                  </span>
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5">
                    {STANDARD_IMAGE_DIMENSIONS.map((std) => {
                      const active =
                        settings.imageResolutionMode === 'custom' &&
                        !settings.imageLockAspect &&
                        settings.customImageWidth === std.width &&
                        settings.customImageHeight === std.height;
                      return (
                        <button
                          key={std.id}
                          type="button"
                          onClick={() =>
                            onChangeSettings({
                              ...settings,
                              imageResolutionMode: 'custom',
                              imageLockAspect: false,
                              customImageWidth: std.width,
                              customImageHeight: std.height,
                            })
                          }
                          className={`px-2 py-1.5 rounded-lg border text-left transition-all cursor-pointer ${
                            active
                              ? 'bg-[#007A33]/10 border-[#007A33] text-[#005E27]'
                              : 'bg-white border-[#DDD3BE] text-[#4A4033] hover:bg-[#F5F0E6]'
                          }`}
                        >
                          <div className="text-[11px] font-bold truncate">
                            {std.label}
                          </div>
                          <div className="text-[10px] font-mono opacity-80 tabular-nums">
                            {std.width}×{std.height}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Custom Width × Height Pixel Inputs */}
                <div className="p-2.5 rounded-xl bg-[#F5F0E6] border border-[#E2D9C7]">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <span className="text-[11px] font-semibold text-[#3D352A]">
                      Custom Dimensions ({MIN_CUSTOM_IMAGE_PX}–{MAX_CUSTOM_IMAGE_PX} px)
                    </span>
                    <button
                      type="button"
                      aria-pressed={settings.imageLockAspect}
                      onClick={() => {
                        const nextLock = !settings.imageLockAspect;
                        const w = clampImagePixelDim(settings.customImageWidth);
                        const nextH = nextLock
                          ? clampImagePixelDim(
                              (w * canvasHeight) / Math.max(1, canvasWidth)
                            )
                          : clampImagePixelDim(settings.customImageHeight);
                        onChangeSettings({
                          ...settings,
                          imageResolutionMode: 'custom',
                          imageLockAspect: nextLock,
                          customImageWidth: w,
                          customImageHeight: nextH,
                        });
                      }}
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[10.5px] font-semibold transition-colors cursor-pointer ${
                        settings.imageLockAspect
                          ? 'bg-[#007A33]/12 border-[#007A33]/40 text-[#005E27]'
                          : 'bg-white border-[#D4C9B4] text-[#5C5141]'
                      }`}
                    >
                      {settings.imageLockAspect ? (
                        <Lock className="w-3 h-3" />
                      ) : (
                        <Unlock className="w-3 h-3" />
                      )}
                      <span>
                        {settings.imageLockAspect
                          ? `${formatAspectRatioLabel(canvasWidth, canvasHeight)} Aspect Locked`
                          : 'Free Aspect'}
                      </span>
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <label className="flex items-center gap-1.5 bg-white border border-[#D4C9B4] rounded-lg px-2.5 py-1">
                      <span className="text-[11px] font-semibold text-[#6B5F4E]">
                        W
                      </span>
                      <input
                        type="number"
                        min={MIN_CUSTOM_IMAGE_PX}
                        max={MAX_CUSTOM_IMAGE_PX}
                        step={10}
                        value={
                          settings.imageResolutionMode === 'custom'
                            ? settings.customImageWidth
                            : scaledW
                        }
                        onChange={(e) => {
                          const raw = parseInt(e.target.value, 10);
                          if (Number.isNaN(raw)) return;
                          const nextW = Math.max(
                            1,
                            Math.min(MAX_CUSTOM_IMAGE_PX, raw)
                          );
                          const nextH = settings.imageLockAspect
                            ? clampImagePixelDim(
                                (nextW * canvasHeight) / Math.max(1, canvasWidth)
                              )
                            : settings.customImageHeight;
                          onChangeSettings({
                            ...settings,
                            imageResolutionMode: 'custom',
                            customImageWidth: nextW,
                            customImageHeight: nextH,
                          });
                        }}
                        onBlur={() => {
                          if (settings.imageResolutionMode !== 'custom') return;
                          const clampedW = clampImagePixelDim(
                            settings.customImageWidth
                          );
                          const clampedH = settings.imageLockAspect
                            ? clampImagePixelDim(
                                (clampedW * canvasHeight) / Math.max(1, canvasWidth)
                              )
                            : clampImagePixelDim(settings.customImageHeight);
                          onChangeSettings({
                            ...settings,
                            customImageWidth: clampedW,
                            customImageHeight: clampedH,
                          });
                        }}
                        aria-label="Custom image width in pixels"
                        className="w-full text-xs font-mono font-semibold text-[#1F1B16] bg-transparent focus:outline-none tabular-nums"
                      />
                      <span className="text-[10px] font-mono text-[#7A6D5B]">
                        px
                      </span>
                    </label>

                    <label className="flex items-center gap-1.5 bg-white border border-[#D4C9B4] rounded-lg px-2.5 py-1">
                      <span className="text-[11px] font-semibold text-[#6B5F4E]">
                        H
                      </span>
                      <input
                        type="number"
                        min={MIN_CUSTOM_IMAGE_PX}
                        max={MAX_CUSTOM_IMAGE_PX}
                        step={10}
                        value={
                          settings.imageResolutionMode === 'custom'
                            ? settings.imageLockAspect
                              ? clampImagePixelDim(
                                  (settings.customImageWidth * canvasHeight) /
                                    Math.max(1, canvasWidth)
                                )
                              : settings.customImageHeight
                            : scaledH
                        }
                        onChange={(e) => {
                          const raw = parseInt(e.target.value, 10);
                          if (Number.isNaN(raw)) return;
                          const nextH = Math.max(
                            1,
                            Math.min(MAX_CUSTOM_IMAGE_PX, raw)
                          );
                          const nextW = settings.imageLockAspect
                            ? clampImagePixelDim(
                                (nextH * canvasWidth) / Math.max(1, canvasHeight)
                              )
                            : settings.customImageWidth;
                          onChangeSettings({
                            ...settings,
                            imageResolutionMode: 'custom',
                            customImageWidth: nextW,
                            customImageHeight: nextH,
                          });
                        }}
                        onBlur={() => {
                          if (settings.imageResolutionMode !== 'custom') return;
                          const clampedH = clampImagePixelDim(
                            settings.customImageHeight
                          );
                          const clampedW = settings.imageLockAspect
                            ? clampImagePixelDim(
                                (clampedH * canvasWidth) / Math.max(1, canvasHeight)
                              )
                            : clampImagePixelDim(settings.customImageWidth);
                          onChangeSettings({
                            ...settings,
                            customImageWidth: clampedW,
                            customImageHeight: clampedH,
                          });
                        }}
                        aria-label="Custom image height in pixels"
                        className="w-full text-xs font-mono font-semibold text-[#1F1B16] bg-transparent focus:outline-none tabular-nums"
                      />
                      <span className="text-[10px] font-mono text-[#7A6D5B]">
                        px
                      </span>
                    </label>
                  </div>
                </div>
              </div>
              )}

              {/* Color Paper Pad Sheet Selector */}
              <div className="p-3 rounded-xl bg-[#F5F0E6] border border-[#E2D9C7] space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#1F1B16]">
                    Color Paper Pad
                  </span>
                  <span className="text-[11px] font-mono text-[#6B5F4E] tabular-nums truncate max-w-[260px]">
                    {((activeFormat === 'png' ||
                      activeFormat === 'pdf' ||
                      activeFormat === 'flipbook-pdf') &&
                      settings.pngTransparentPaper) ||
                    (activeFormat === 'webp' && settings.webpTransparentPaper)
                      ? 'Transparent background active'
                      : settings.imagePaperStockId === 'canvas'
                        ? `Match Canvas · ${canvasPaperStock.label}`
                        : `${resolvedImagePaper.label} · ${resolvedImagePaper.baseHex.toUpperCase()}`}
                  </span>
                </div>

                {/* Match Canvas & Custom Color Tint */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => selectImagePaper('canvas')}
                    className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg border text-left transition-all cursor-pointer ${
                      settings.imagePaperStockId === 'canvas' &&
                      !(
                        (activeFormat === 'png' &&
                          settings.pngTransparentPaper) ||
                        (activeFormat === 'webp' &&
                          settings.webpTransparentPaper)
                      )
                        ? 'bg-[#007A33]/10 border-[#007A33] text-[#005E27]'
                        : 'bg-white border-[#DDD3BE] text-[#4A4033] hover:bg-[#FAF6EE]'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className="w-4 h-4 rounded border border-black/20 shrink-0 shadow-2xs"
                      style={{backgroundColor: canvasPaperStock.baseHex}}
                    />
                    <span className="text-[11.5px] font-semibold truncate">
                      Match Canvas ({canvasPaperStock.label})
                    </span>
                  </button>

                  <label
                    className={`flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg border cursor-pointer transition-all ${
                      settings.imagePaperStockId === 'custom' &&
                      !(
                        (activeFormat === 'png' &&
                          settings.pngTransparentPaper) ||
                        (activeFormat === 'webp' &&
                          settings.webpTransparentPaper)
                      )
                        ? 'bg-[#007A33]/10 border-[#007A33] text-[#005E27]'
                        : 'bg-white border-[#DDD3BE] text-[#4A4033] hover:bg-[#FAF6EE]'
                    }`}
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <input
                        type="color"
                        value={settings.imageCustomPaperHex}
                        onChange={(e) =>
                          onChangeSettings({
                            ...settings,
                            imagePaperStockId: 'custom',
                            imageCustomPaperHex: e.target.value,
                            pngTransparentPaper:
                              activeFormat === 'png'
                                ? false
                                : settings.pngTransparentPaper,
                            webpTransparentPaper:
                              activeFormat === 'webp'
                                ? false
                                : settings.webpTransparentPaper,
                          })
                        }
                        aria-label="Choose custom color paper pad tint"
                        className="w-4 h-4 p-0 border-0 rounded bg-transparent cursor-pointer shrink-0"
                      />
                      <span className="text-[11.5px] font-semibold truncate">
                        Custom Color Pad
                      </span>
                    </span>
                    <span className="text-[10.5px] font-mono uppercase opacity-80 tabular-nums shrink-0">
                      {settings.imageCustomPaperHex}
                    </span>
                  </label>
                </div>

                {/* 15 Construction & Sketch Pad Sheets */}
                <div
                  role="radiogroup"
                  aria-label="Export color paper pad sheets"
                  className="grid grid-cols-3 sm:grid-cols-5 gap-1.5"
                >
                  {PAPER_STOCKS.map((stock) => {
                    const isTransparentOverride =
                      (activeFormat === 'png' && settings.pngTransparentPaper) ||
                      (activeFormat === 'webp' && settings.webpTransparentPaper);
                    const active =
                      !isTransparentOverride &&
                      settings.imagePaperStockId === stock.id;
                    return (
                      <button
                        key={stock.id}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        title={`${stock.label} (${stock.baseHex})`}
                        onClick={() => selectImagePaper(stock.id)}
                        className={`flex items-center gap-1.5 px-2 py-1.5 rounded-lg border text-left transition-all cursor-pointer ${
                          active
                            ? 'bg-[#007A33]/10 border-[#007A33] text-[#005E27] shadow-2xs'
                            : 'bg-white border-[#DDD3BE] text-[#4A4033] hover:bg-[#FAF6EE]'
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className="w-3.5 h-3.5 rounded-[3px] border border-black/20 shrink-0"
                          style={{
                            background: `linear-gradient(135deg, rgb(${stock.toothHighlight.join(',')}) 0%, ${stock.baseHex} 55%, rgb(${stock.toothShadow.join(',')}) 100%)`,
                          }}
                        />
                        <span className="text-[11px] font-semibold truncate whitespace-nowrap">
                          {PAD_SHORT_LABELS[stock.id] ?? stock.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {(activeFormat === 'png' ||
                activeFormat === 'tga' ||
                activeFormat === 'svg' ||
                activeFormat === 'pdf' ||
                activeFormat === 'flipbook-pdf' ||
                activeFormat === 'ico') && (
                <label className="flex items-start gap-2.5 p-3 rounded-xl bg-[#F5F0E6] border border-[#E2D9C7] cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={settings.pngTransparentPaper}
                    onChange={(e) =>
                      update('pngTransparentPaper', e.target.checked)
                    }
                    className="w-4 h-4 mt-0.5 rounded accent-[#007A33] cursor-pointer"
                  />
                  <div>
                    <div className="text-xs font-semibold text-[#1F1B16]">
                      Transparent background (strokes only)
                    </div>
                    <div className="text-[11px] text-[#6B5F4E]">
                      Exports textured wax crayon strokes on alpha without the
                      paper sheet.
                    </div>
                  </div>
                </label>
              )}

              {activeFormat === 'jpg' && (
                <div className="p-3 rounded-xl bg-[#F5F0E6] border border-[#E2D9C7]">
                  <div className="flex items-center justify-between mb-1.5">
                    <label
                      htmlFor="jpg-quality-slider"
                      className="text-xs font-semibold text-[#1F1B16]"
                    >
                      JPEG Quality
                    </label>
                    <span className="text-xs font-mono font-bold text-[#007A33] tabular-nums">
                      {Math.round(settings.jpgQuality * 100)}%
                    </span>
                  </div>
                  <input
                    id="jpg-quality-slider"
                    type="range"
                    min={0.6}
                    max={1}
                    step={0.02}
                    value={settings.jpgQuality}
                    onChange={(e) =>
                      update('jpgQuality', parseFloat(e.target.value))
                    }
                    className="w-full accent-[#007A33] cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-[#6B5F4E] mt-0.5">
                    <span>Smaller file (60%)</span>
                    <span>Maximum detail (100%)</span>
                  </div>
                </div>
              )}

              {activeFormat === 'webp' && (
                <div className="space-y-3">
                  <label className="flex items-start gap-2.5 p-3 rounded-xl bg-[#F5F0E6] border border-[#E2D9C7] cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={settings.webpTransparentPaper}
                      onChange={(e) =>
                        update('webpTransparentPaper', e.target.checked)
                      }
                      className="w-4 h-4 mt-0.5 rounded accent-[#007A33] cursor-pointer"
                    />
                    <div>
                      <div className="text-xs font-semibold text-[#1F1B16]">
                        Transparent background (strokes only)
                      </div>
                      <div className="text-[11px] text-[#6B5F4E]">
                        Exports wax crayon strokes on alpha without the paper
                        sheet.
                      </div>
                    </div>
                  </label>

                  <div className="p-3 rounded-xl bg-[#F5F0E6] border border-[#E2D9C7]">
                    <div className="flex items-center justify-between mb-1.5">
                      <label
                        htmlFor="webp-quality-slider"
                        className="text-xs font-semibold text-[#1F1B16]"
                      >
                        WebP Quality
                      </label>
                      <span className="text-xs font-mono font-bold text-[#007A33] tabular-nums">
                        {Math.round(settings.webpQuality * 100)}%
                      </span>
                    </div>
                    <input
                      id="webp-quality-slider"
                      type="range"
                      min={0.6}
                      max={1}
                      step={0.02}
                      value={settings.webpQuality}
                      onChange={(e) =>
                        update('webpQuality', parseFloat(e.target.value))
                      }
                      className="w-full accent-[#007A33] cursor-pointer"
                    />
                    <div className="flex justify-between text-[10px] text-[#6B5F4E] mt-0.5">
                      <span>Smaller file (60%)</span>
                      <span>Maximum detail (100%)</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ) : (
            /* Video-specific Settings */
            <div className="space-y-4 pt-3 border-t border-[#EAE1D0]">
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-1">
                  <span className="text-xs font-semibold text-[#4A4033]">
                    Video Resolution
                  </span>
                  <span className="text-[11px] font-mono text-[#6B5F4E]">
                    {resMeta.label} · {resMeta.tag} ({resMeta.aspect})
                  </span>
                </div>
                <div className="space-y-2.5">
                  {VIDEO_RESOLUTION_GROUPS.map((group) => (
                    <div key={group.id}>
                      <span className="block text-[10.5px] font-semibold uppercase tracking-wide text-[#6B5F4E] mb-1">
                        {group.label}
                      </span>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                        {group.ids.map((resId) => {
                          const preset = VIDEO_RESOLUTION_PRESETS[resId];
                          const active =
                            settings.videoResolutionMode !== 'custom' &&
                            settings.videoResolution === resId;
                          return (
                            <button
                              key={resId}
                              type="button"
                              onClick={() =>
                                onChangeSettings({
                                  ...settings,
                                  videoResolutionMode: 'preset',
                                  videoResolution: resId,
                                })
                              }
                              title={preset.note}
                              className={`px-2.5 py-1.5 rounded-xl border text-left transition-all cursor-pointer ${
                                active
                                  ? 'bg-[#007A33]/10 border-[#007A33] text-[#005E27]'
                                  : 'bg-white border-[#DDD3BE] text-[#4A4033] hover:bg-[#F5F0E6]'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-1">
                                <span className="text-[11.5px] font-bold font-mono tabular-nums whitespace-nowrap">
                                  {preset.width}×{preset.height}
                                </span>
                                <span className="text-[9.5px] opacity-70 font-mono">
                                  {preset.aspect}
                                </span>
                              </div>
                              <div className="text-[10px] opacity-80 truncate">
                                {preset.tag}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Custom Video Width × Height Pixel Inputs */}
                <div
                  className={`p-2.5 rounded-xl border transition-colors ${
                    settings.videoResolutionMode === 'custom'
                      ? 'bg-[#007A33]/8 border-[#007A33]/45'
                      : 'bg-[#F5F0E6] border-[#E2D9C7]'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <span className="text-[11px] font-semibold text-[#3D352A]">
                      Custom Video Resolution ({MIN_CUSTOM_VIDEO_PX}–{MAX_CUSTOM_VIDEO_PX} px, even)
                    </span>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          const w = clampVideoPixelDim(canvasWidth);
                          const h = clampVideoPixelDim(canvasHeight);
                          onChangeSettings({
                            ...settings,
                            videoResolutionMode: 'custom',
                            customVideoWidth: w,
                            customVideoHeight: h,
                          });
                        }}
                        className="px-2 py-0.5 rounded-md border border-[#D4C9B4] bg-white hover:bg-[#EFE8D8] text-[10.5px] font-semibold text-[#4A4033] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        Match Canvas
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const currW =
                            settings.videoResolutionMode === 'custom'
                              ? settings.customVideoWidth
                              : resMeta.width;
                          const currH =
                            settings.videoResolutionMode === 'custom'
                              ? settings.customVideoHeight
                              : resMeta.height;
                          onChangeSettings({
                            ...settings,
                            videoResolutionMode: 'custom',
                            videoLockAspect: false,
                            customVideoWidth: clampVideoPixelDim(currH),
                            customVideoHeight: clampVideoPixelDim(currW),
                          });
                        }}
                        className="px-2 py-0.5 rounded-md border border-[#D4C9B4] bg-white hover:bg-[#EFE8D8] text-[10.5px] font-semibold text-[#4A4033] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        Swap W↔H
                      </button>
                      <button
                        type="button"
                        aria-pressed={settings.videoLockAspect}
                        onClick={() => {
                          const nextLock = !settings.videoLockAspect;
                          const w = clampVideoPixelDim(
                            settings.videoResolutionMode === 'custom'
                              ? settings.customVideoWidth
                              : resMeta.width
                          );
                          const nextH = nextLock
                            ? clampVideoPixelDim(
                                (w * canvasHeight) / Math.max(1, canvasWidth)
                              )
                            : clampVideoPixelDim(
                                settings.videoResolutionMode === 'custom'
                                  ? settings.customVideoHeight
                                  : resMeta.height
                              );
                          onChangeSettings({
                            ...settings,
                            videoResolutionMode: 'custom',
                            videoLockAspect: nextLock,
                            customVideoWidth: w,
                            customVideoHeight: nextH,
                          });
                        }}
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[10.5px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          settings.videoLockAspect
                            ? 'bg-[#007A33]/12 border-[#007A33]/40 text-[#005E27]'
                            : 'bg-white border-[#D4C9B4] text-[#5C5141]'
                        }`}
                      >
                        {settings.videoLockAspect ? (
                          <Lock className="w-3 h-3" />
                        ) : (
                          <Unlock className="w-3 h-3" />
                        )}
                        <span>
                          {settings.videoLockAspect
                            ? `${formatAspectRatioLabel(canvasWidth, canvasHeight)} Locked`
                            : 'Free Aspect'}
                        </span>
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <label className="flex items-center gap-1.5 bg-white border border-[#D4C9B4] rounded-lg px-2.5 py-1">
                      <span className="text-[11px] font-semibold text-[#6B5F4E]">
                        W
                      </span>
                      <input
                        type="number"
                        min={MIN_CUSTOM_VIDEO_PX}
                        max={MAX_CUSTOM_VIDEO_PX}
                        step={2}
                        aria-label="Custom video width in pixels"
                        value={
                          settings.videoResolutionMode === 'custom'
                            ? settings.customVideoWidth
                            : resMeta.width
                        }
                        onChange={(e) => {
                          const raw = parseInt(e.target.value, 10);
                          if (Number.isNaN(raw)) return;
                          const nextW = Math.max(
                            1,
                            Math.min(MAX_CUSTOM_VIDEO_PX, raw)
                          );
                          const nextH = settings.videoLockAspect
                            ? clampVideoPixelDim(
                                (nextW * canvasHeight) / Math.max(1, canvasWidth)
                              )
                            : settings.videoResolutionMode === 'custom'
                              ? settings.customVideoHeight
                              : resMeta.height;
                          onChangeSettings({
                            ...settings,
                            videoResolutionMode: 'custom',
                            customVideoWidth: nextW,
                            customVideoHeight: nextH,
                          });
                        }}
                        onBlur={() => {
                          if (settings.videoResolutionMode !== 'custom') return;
                          const clampedW = clampVideoPixelDim(
                            settings.customVideoWidth
                          );
                          const clampedH = settings.videoLockAspect
                            ? clampVideoPixelDim(
                                (clampedW * canvasHeight) / Math.max(1, canvasWidth)
                              )
                            : clampVideoPixelDim(settings.customVideoHeight);
                          onChangeSettings({
                            ...settings,
                            customVideoWidth: clampedW,
                            customVideoHeight: clampedH,
                          });
                        }}
                        className="w-full min-w-0 bg-transparent text-xs font-mono font-bold text-[#1F1B16] tabular-nums focus:outline-none"
                      />
                      <span className="text-[10px] font-mono text-[#7D705D]">px</span>
                    </label>

                    <label className="flex items-center gap-1.5 bg-white border border-[#D4C9B4] rounded-lg px-2.5 py-1">
                      <span className="text-[11px] font-semibold text-[#6B5F4E]">
                        H
                      </span>
                      <input
                        type="number"
                        min={MIN_CUSTOM_VIDEO_PX}
                        max={MAX_CUSTOM_VIDEO_PX}
                        step={2}
                        aria-label="Custom video height in pixels"
                        value={
                          settings.videoResolutionMode === 'custom'
                            ? settings.customVideoHeight
                            : resMeta.height
                        }
                        onChange={(e) => {
                          const raw = parseInt(e.target.value, 10);
                          if (Number.isNaN(raw)) return;
                          const nextH = Math.max(
                            1,
                            Math.min(MAX_CUSTOM_VIDEO_PX, raw)
                          );
                          const nextW = settings.videoLockAspect
                            ? clampVideoPixelDim(
                                (nextH * canvasWidth) / Math.max(1, canvasHeight)
                              )
                            : settings.videoResolutionMode === 'custom'
                              ? settings.customVideoWidth
                              : resMeta.width;
                          onChangeSettings({
                            ...settings,
                            videoResolutionMode: 'custom',
                            customVideoWidth: nextW,
                            customVideoHeight: nextH,
                          });
                        }}
                        onBlur={() => {
                          if (settings.videoResolutionMode !== 'custom') return;
                          const clampedH = clampVideoPixelDim(
                            settings.customVideoHeight
                          );
                          const clampedW = settings.videoLockAspect
                            ? clampVideoPixelDim(
                                (clampedH * canvasWidth) / Math.max(1, canvasHeight)
                              )
                            : clampVideoPixelDim(settings.customVideoWidth);
                          onChangeSettings({
                            ...settings,
                            customVideoWidth: clampedW,
                            customVideoHeight: clampedH,
                          });
                        }}
                        className="w-full min-w-0 bg-transparent text-xs font-mono font-bold text-[#1F1B16] tabular-nums focus:outline-none"
                      />
                      <span className="text-[10px] font-mono text-[#7D705D]">px</span>
                    </label>
                  </div>
                </div>

                {resMeta.aspect !== formatAspectRatioLabel(canvasWidth, canvasHeight) && (
                  <p className="text-[10.5px] text-[#6B5F4E]">
                    {settings.includeVideoBackground
                      ? `Frames your ${formatAspectRatioLabel(canvasWidth, canvasHeight)} paper sheet centered over the active background in ${resMeta.aspect}.`
                      : `Preserves your ${formatAspectRatioLabel(canvasWidth, canvasHeight)} paper ratio cleanly inside ${resMeta.aspect} without stretching.`}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* FPS */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs font-semibold text-[#4A4033]">
                      Frame Rate
                    </span>
                    <span className="text-[10.5px] font-mono text-[#6B5F4E] tabular-nums">
                      {settings.videoFps <= 8
                        ? 'Stop-motion'
                        : settings.videoFps <= 15
                          ? 'Flipbook'
                          : settings.videoFps === 24
                            ? 'Cinema'
                            : settings.videoFps >= 60
                              ? 'Ultra Smooth'
                              : settings.videoFps >= 48
                                ? 'High Motion'
                                : 'Smooth'}
                    </span>
                  </div>
                  <div className="grid grid-cols-5 gap-1">
                    {VIDEO_FPS_OPTIONS.map((fps: VideoFpsOption) => {
                      const active = settings.videoFps === fps;
                      return (
                        <button
                          key={fps}
                          type="button"
                          onClick={() => update('videoFps', fps)}
                          className={`py-1.5 rounded-lg border text-[11.5px] font-semibold tabular-nums transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#007A33]/10 border-[#007A33] text-[#005E27]'
                              : 'bg-white border-[#DDD3BE] text-[#4A4033] hover:bg-[#F5F0E6]'
                          }`}
                        >
                          {fps} fps
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Time-lapse Pacing */}
                <div>
                  <span className="block text-xs font-semibold text-[#4A4033] mb-1.5">
                    Stroke Pacing
                  </span>
                  <div className="grid grid-cols-3 gap-1">
                    {(
                      [
                        {id: 'brisk', label: 'Brisk'},
                        {id: 'standard', label: 'Normal'},
                        {id: 'detailed', label: 'Slow'},
                      ] as {id: VideoPacingId; label: string}[]
                    ).map((opt) => {
                      const active = settings.videoPacing === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => update('videoPacing', opt.id)}
                          className={`py-1.5 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#007A33]/10 border-[#007A33] text-[#005E27]'
                              : 'bg-white border-[#DDD3BE] text-[#4A4033] hover:bg-[#F5F0E6]'
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Final Hold Duration (0s .. 60s) */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs font-semibold text-[#4A4033]">
                    Final Hold Duration
                  </span>
                  <span className="text-[11px] font-mono text-[#6B5F4E] tabular-nums">
                    {settings.videoHoldSeconds === 0
                      ? 'No pause'
                      : settings.videoHoldSeconds >= 60
                        ? `Hold finished frame for ${settings.videoHoldSeconds / 60}m`
                        : `Hold finished frame for ${settings.videoHoldSeconds}s`}
                  </span>
                </div>
                <div className="grid grid-cols-6 sm:grid-cols-9 gap-1.5">
                  {(
                    [
                      {val: 0, label: '0s'},
                      {val: 0.25, label: '0.25s'},
                      {val: 0.5, label: '0.5s'},
                      {val: 0.75, label: '0.75s'},
                      {val: 1, label: '1s'},
                      {val: 1.25, label: '1.25s'},
                      {val: 1.75, label: '1.75s'},
                      {val: 2.5, label: '2.5s'},
                      {val: 3, label: '3s'},
                      {val: 4, label: '4s'},
                      {val: 5, label: '5s'},
                      {val: 6, label: '6s'},
                      {val: 8, label: '8s'},
                      {val: 10, label: '10s'},
                      {val: 15, label: '15s'},
                      {val: 20, label: '20s'},
                      {val: 30, label: '30s'},
                      {val: 60, label: '1m'},
                    ] as {val: VideoHoldOption; label: string}[]
                  ).map((opt) => {
                    const active = settings.videoHoldSeconds === opt.val;
                    return (
                      <button
                        key={opt.val}
                        type="button"
                        onClick={() => update('videoHoldSeconds', opt.val)}
                        className={`py-1.5 px-1 rounded-lg border text-[11px] font-semibold tabular-nums transition-colors cursor-pointer whitespace-nowrap ${
                          active
                            ? 'bg-[#007A33]/10 border-[#007A33] text-[#005E27]'
                            : 'bg-white border-[#DDD3BE] text-[#4A4033] hover:bg-[#F5F0E6]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {settings.includeVideoBackground && onSelectMallBg && (
                <div className="p-3 rounded-xl bg-[#F5F0E6] border border-[#E2D9C7] space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor="export-video-bg-select"
                      className="text-xs font-semibold text-[#1F1B16]"
                    >
                      Video Background Scene
                    </label>
                    <span className="text-[11px] text-[#6B5F4E]">
                      Frames sheet over desk or mall
                    </span>
                  </div>
                  <select
                    id="export-video-bg-select"
                    value={activeMallBgId ?? ''}
                    onChange={(e) =>
                      onSelectMallBg(e.target.value ? e.target.value : null)
                    }
                    className="w-full px-3 py-2 rounded-lg bg-[#FCF9F2] border border-[#D4C9B4] text-xs font-medium text-[#1F1B16] focus:outline-none focus:ring-2 focus:ring-[#007A33]"
                  >
                    <option value="">Classic Studio Desk</option>
                    {MALL_BACKGROUNDS.map((scene) => (
                      <option key={scene.id} value={scene.id}>
                        {scene.title} — {scene.atmosphere}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {activeFormat === 'avi' && (
                <div className="p-3 rounded-xl bg-[#F5F0E6] border border-[#E2D9C7]">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs font-semibold text-[#1F1B16]">
                      AVI Video Codec
                    </span>
                    <span className="text-[11px] font-mono text-[#6B5F4E]">
                      {settings.aviCodec === 'cinepak'
                        ? "FourCC 'cvid'"
                        : settings.aviCodec === 'msvc'
                          ? "FourCC 'MSVC' / 'CRAM'"
                          : "FourCC 'DIB '"}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {(
                      [
                        {
                          id: 'cinepak' as AviCodecId,
                          label: 'Cinepak (cvid)',
                          desc: 'Vector-quantized compression · compact files',
                        },
                        {
                          id: 'msvc' as AviCodecId,
                          label: 'MS Video 1 (CRAM)',
                          desc: 'Classic Video for Windows 16-bit codec',
                        },
                        {
                          id: 'dib' as AviCodecId,
                          label: 'Uncompressed (DIB)',
                          desc: 'Lossless 24-bit frames · largest file size',
                        },
                      ] as const
                    ).map((codec) => {
                      const active = settings.aviCodec === codec.id;
                      return (
                        <button
                          key={codec.id}
                          type="button"
                          onClick={() => update('aviCodec', codec.id)}
                          className={`px-3 py-2 rounded-lg border text-left transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#FCF9F2] border-[#007A33] text-[#005E27]'
                              : 'bg-white/70 border-[#DDD3BE] text-[#4A4033] hover:bg-white'
                          }`}
                        >
                          <div className="text-xs font-bold">{codec.label}</div>
                          <div className="text-[10.5px] opacity-80">
                            {codec.desc}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {activeFormat === 'wmv' && (
                <div className="p-3 rounded-xl bg-[#F5F0E6] border border-[#E2D9C7]">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs font-semibold text-[#1F1B16]">
                      WMV Video Codec
                    </span>
                    <span className="text-[11px] font-mono text-[#6B5F4E]">
                      {settings.wmvCodec === 'wmv2'
                        ? "FourCC 'WMV2' + WMAv2"
                        : "FourCC 'WMV1' + WMAv2"}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {(
                      [
                        {
                          id: 'wmv1' as WmvCodecId,
                          label: 'WMV7 (WMV1)',
                          desc: 'Windows Media Video 7 · best Xbox 360 & legacy compatibility',
                        },
                        {
                          id: 'wmv2' as WmvCodecId,
                          label: 'WMV8 (WMV2)',
                          desc: 'Windows Media Video 8 · leaner headers for Windows & modern players',
                        },
                      ] as const
                    ).map((codec) => {
                      const active = (settings.wmvCodec ?? 'wmv1') === codec.id;
                      return (
                        <button
                          key={codec.id}
                          type="button"
                          onClick={() => update('wmvCodec', codec.id)}
                          className={`px-3 py-2 rounded-lg border text-left transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#FCF9F2] border-[#007A33] text-[#005E27]'
                              : 'bg-white/70 border-[#DDD3BE] text-[#4A4033] hover:bg-white'
                          }`}
                        >
                          <div className="text-xs font-bold">{codec.label}</div>
                          <div className="text-[10.5px] opacity-80">
                            {codec.desc}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {activeFormat === 'mov' && (
                <div className="p-3 rounded-xl bg-[#F5F0E6] border border-[#E2D9C7]">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs font-semibold text-[#1F1B16]">
                      QuickTime Video Codec
                    </span>
                    <span className="text-[11px] font-mono text-[#6B5F4E]">
                      {settings.movCodec === 'hevc'
                        ? "FourCC 'hvc1'"
                        : settings.movCodec === 'cinepak'
                          ? "FourCC 'cvid'"
                          : settings.movCodec === 'rle'
                            ? "FourCC 'rle '"
                            : settings.movCodec === 'jpeg'
                              ? "FourCC 'jpeg'"
                              : settings.movCodec === 'png'
                                ? "FourCC 'png '"
                                : "FourCC 'raw '"}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                    {(
                      [
                        {
                          id: 'hevc' as MovCodecId,
                          label: 'H.265 / HEVC (hvc1)',
                          desc: 'Modern high-efficiency 1080p/4K QuickTime + AAC audio',
                        },
                        {
                          id: 'cinepak' as MovCodecId,
                          label: 'Cinepak (cvid)',
                          desc: 'Classic retro Mac & QuickTime 1.5+ compatible',
                        },
                        {
                          id: 'rle' as MovCodecId,
                          label: 'Apple Animation (rle )',
                          desc: 'Lossless 24-bit RLE with frame delta skips',
                        },
                        {
                          id: 'jpeg' as MovCodecId,
                          label: 'Photo-JPEG (jpeg)',
                          desc: 'Fast universal QuickTime motion JPEG frames',
                        },
                        {
                          id: 'png' as MovCodecId,
                          label: 'Apple PNG (png )',
                          desc: 'Compact lossless PNG frames in MOV',
                        },
                        {
                          id: 'raw' as MovCodecId,
                          label: 'Uncompressed (raw )',
                          desc: 'Raw 24-bit RGB · highest bit depth, largest file',
                        },
                      ] as const
                    ).map((codec) => {
                      const active = settings.movCodec === codec.id;
                      return (
                        <button
                          key={codec.id}
                          type="button"
                          onClick={() => update('movCodec', codec.id)}
                          className={`px-3 py-2 rounded-lg border text-left transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#FCF9F2] border-[#007A33] text-[#005E27]'
                              : 'bg-white/70 border-[#DDD3BE] text-[#4A4033] hover:bg-white'
                          }`}
                        >
                          <div className="text-xs font-bold">{codec.label}</div>
                          <div className="text-[10.5px] opacity-80">
                            {codec.desc}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                  {settings.movCodec === 'hevc' && hevcSupported === false && (
                    <p className="mt-2 text-[10.5px] text-[#7D4B16] bg-[#FFF4E2] border border-[#E7C693] rounded-lg px-2.5 py-1.5">
                      This browser does not expose hardware/software WebCodecs H.265 encoding; export will automatically fall back to H.264.
                    </p>
                  )}
                </div>
              )}

              {(activeFormat === 'mp4' ||
                activeFormat === 'm4v' ||
                activeFormat === 'win-scr' ||
                activeFormat === 'mac-saver') && (
                <div className="p-3 rounded-xl bg-[#F5F0E6] border border-[#E2D9C7]">
                  <div className="flex items-center justify-between mb-1.5 gap-2">
                    <span className="text-xs font-semibold text-[#1F1B16]">
                      {activeFormat === 'm4v' ? 'M4V' : 'MP4'} Video Codec
                    </span>
                    <span className="text-[11px] font-mono text-[#6B5F4E]">
                      {settings.mp4Codec === 'hevc'
                        ? hevcSupported === false
                          ? "hvc1 (falls back to H.264)"
                          : hevcSupported === true
                            ? "FourCC 'hvc1' · Ready"
                            : "FourCC 'hvc1'"
                        : "FourCC 'avc1'"}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {(
                      [
                        {
                          id: 'h264' as Mp4CodecId,
                          label: 'H.264 / AVC (avc1)',
                          desc: 'Universal playback across browsers, phones, and consoles',
                        },
                        {
                          id: 'hevc' as Mp4CodecId,
                          label: 'H.265 / HEVC (hvc1)',
                          desc: 'Higher compression efficiency for crisp 1080p & 4K exports',
                        },
                      ] as const
                    ).map((codec) => {
                      const active = (settings.mp4Codec ?? 'h264') === codec.id;
                      return (
                        <button
                          key={codec.id}
                          type="button"
                          onClick={() => update('mp4Codec', codec.id)}
                          className={`px-3 py-2 rounded-lg border text-left transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#FCF9F2] border-[#007A33] text-[#005E27]'
                              : 'bg-white/70 border-[#DDD3BE] text-[#4A4033] hover:bg-white'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold">{codec.label}</span>
                            {codec.id === 'hevc' && hevcSupported !== null && (
                              <span
                                className={`text-[10px] font-semibold px-1.5 py-0.5 rounded ${
                                  hevcSupported
                                    ? 'bg-[#E3F5E9] text-[#0A6630]'
                                    : 'bg-[#FFF0D8] text-[#7D4B16]'
                                }`}
                              >
                                {hevcSupported ? 'Browser Ready' : 'Auto Fallback'}
                              </span>
                            )}
                          </div>
                          <div className="text-[10.5px] opacity-80 mt-0.5">
                            {codec.desc}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                  {settings.mp4Codec === 'hevc' && hevcSupported === false && (
                    <p className="mt-2 text-[10.5px] text-[#7D4B16] bg-[#FFF4E2] border border-[#E7C693] rounded-lg px-2.5 py-1.5">
                      WebCodecs H.265/HEVC encoding is unavailable in this browser; exporting will automatically fall back to H.264 so your file still plays everywhere.
                    </p>
                  )}
                </div>
              )}

              {(activeFormat === 'mp4' ||
                activeFormat === 'm4v' ||
                activeFormat === 'webm' ||
                activeFormat === 'mkv' ||
                activeFormat === 'mjpeg' ||
                activeFormat === 'win-scr' ||
                activeFormat === 'mac-saver') && (
                <div className="p-3 rounded-xl bg-[#F5F0E6] border border-[#E2D9C7]">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs font-semibold text-[#1F1B16]">
                      {activeFormat === 'webm'
                        ? 'WebM'
                        : activeFormat === 'mkv'
                          ? 'MKV'
                          : activeFormat === 'm4v'
                            ? 'M4V'
                            : activeFormat === 'mjpeg'
                              ? 'MJPEG'
                              : 'MP4'}{' '}
                      {activeFormat === 'mjpeg'
                        ? 'Frame Quality'
                        : 'Bitrate Quality'}
                    </span>
                    <span className="text-[11px] font-mono text-[#6B5F4E]">
                      {MP4_QUALITY_PRESETS[settings.mp4Quality].note}
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {(Object.keys(MP4_QUALITY_PRESETS) as Mp4QualityId[]).map(
                      (qId) => {
                        const preset = MP4_QUALITY_PRESETS[qId];
                        const active = settings.mp4Quality === qId;
                        return (
                          <button
                            key={qId}
                            type="button"
                            onClick={() => update('mp4Quality', qId)}
                            className={`px-2.5 py-1.5 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
                              active
                                ? 'bg-[#FCF9F2] border-[#007A33] text-[#005E27]'
                                : 'bg-white/70 border-[#DDD3BE] text-[#4A4033] hover:bg-white'
                            }`}
                          >
                            {preset.label}
                          </button>
                        );
                      }
                    )}
                  </div>
                </div>
              )}

              {(activeFormat === 'win-scr' || activeFormat === 'mac-saver') && (
                <div className="p-3 rounded-xl bg-[#EFE8D8] border border-[#D4C9B4] text-[11px] text-[#3D352A] leading-relaxed">
                  <strong className="font-semibold text-[#1F1B16]">
                    {activeFormat === 'win-scr'
                      ? 'Windows 64-bit Screensaver Package:'
                      : 'macOS Screensaver Package:'}
                  </strong>{' '}
                  {activeFormat === 'win-scr'
                    ? 'Downloads a ZIP containing your H.264 time-lapse MP4, a native 64-bit WPF screensaver source, and a 1-click installer (.bat) that compiles a genuine x64 .scr with Windows’ built-in .NET compiler and opens Screen Saver Settings.'
                    : 'Downloads a ZIP containing a ready-to-install .saver bundle with your time-lapse MP4 and an executable Install_macOS_Screensaver.command script that builds a native Apple Silicon + Intel binary and installs it into ~/Library/Screen Savers.'}
                </div>
              )}
            </div>
          )}

          {exportProgress && (
            <div className="p-3 rounded-xl bg-[#EFE8D8] border border-[#D4C9B4]">
              <div className="flex items-center justify-between text-xs font-semibold text-[#1F1B16] mb-1.5">
                <span className="truncate pr-2">{exportProgress.stage}</span>
                <span className="font-mono tabular-nums shrink-0">
                  {exportProgress.pct}%
                </span>
              </div>
              <div className="h-2 w-full rounded-full bg-[#DED4BE] overflow-hidden">
                <div
                  className="h-full bg-[#007A33] transition-all duration-150"
                  style={{width: `${exportProgress.pct}%`}}
                />
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-3.5 bg-[#F5F0E6] border-t border-[#E2D9C7]">
          <button
            type="button"
            disabled={Boolean(exportProgress)}
            onClick={onResetDefaults}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-[#5C5141] hover:bg-[#E7DFCE] disabled:opacity-40 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Defaults</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={Boolean(exportProgress)}
              onClick={onClose}
              className="px-3.5 py-1.5 rounded-lg text-xs font-semibold text-[#332B21] bg-[#EAE2D3] hover:bg-[#DFD5C2] disabled:opacity-40 transition-colors cursor-pointer"
            >
              Done
            </button>
            <button
              type="button"
              disabled={Boolean(exportProgress)}
              onClick={() => onExportNow(activeFormat)}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-semibold text-white bg-[#007A33] hover:bg-[#006329] disabled:opacity-50 shadow-xs transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>
                {exportProgress
                  ? `Exporting ${exportProgress.pct}%`
                  : `Export ${formatMeta.label}`}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
