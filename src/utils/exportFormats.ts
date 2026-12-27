import {
  CrayonColor,
  CrayonCrumbLevel,
  CrayonGlitterFinish,
  CrayonTipMode,
  CrayonWaxFormula,
  createCustomPaperStock,
  PAPER_STOCKS,
  PaperStock,
  PaperStockId,
} from '../data/crayons64';
import {drawWaxCrayonSegment} from './crayonEngine';
import {
  drawWatercolorWashSegment,
  WatercolorWashMode,
} from './watercolorEngine';
import {ChalkRecordedSegmentSpec, drawChalkSegment} from './chalkEngine';
import {
  renderPaperBackground,
  renderPaperReliefOverlay,
} from './paperTexture';
import {
  drawWaxStamp,
  getStencilAlphaMask,
  StencilRecordedSegmentSpec,
} from './stencilWax';
import {
  drawStickerOrWaxStamp,
  StickerStampRecordSpec,
} from './stickerStampEngine';
import {
  applyWaxFillBucket,
  FillBucketRecordSpec,
} from './waxFillBucket';
import {
  drawWaxCrumb,
  settleWaxCrumbImmediately,
  spawnWaxCrumbsForSegment,
} from './waxCrumbs';
import {
  applyScratchboardCoat,
  scrapeWaxSegment,
  spawnScrapedWaxCrumbs,
  WaxScraperSegmentSpec,
} from './waxScraper';

import {
  ActiveStencilPlacement,
  StampStyle,
} from '../data/stencilShapes';
import {
  encodeMp4Video,
  isHevcWebCodecsSupported,
  type Mp4VideoCodec,
} from './mp4Encoder';
import {encodeWebmVideo} from './webmEncoder';
import {encodeAnimatedGif} from './gifEncoder';
import {crayonAudio} from './crayonAudio';
import {
  float32ToInt16BE,
  float32ToInt16LE,
  FrameAudioActivity,
  Mp4AudioTrackData,
  synthesizeCrayonAudioSamples,
  tryEncodeAacForMp4,
} from './exportAudio';

import {
  buildMacOsScreensaverZip,
  buildWindows64ScreensaverZip,
} from './screensaverExport';
import {encodeXbox360Wmv, WmvVideoCodec} from './wmvExporter';
import {
  convertWebmBlobToMatroskaBlob,
  encodeAnimatedPng,
  encodeMotionJpegStream,
  encodeMultiSizeIco,
  encodePictV2,
  encodePpmP6,
  encodeSvgDocument,
  encodeTga,
  encodeTiff24,
} from './extraExportFormats';
import {
  exportFlipbookPdf,
  exportVectorPdf,
  type PdfBleedInches,
  type PdfFlipbookLayout,
  type PdfMarginInches,
  type PdfOrientation,
  type PdfPagePresetId,
  type PdfRenderMode,
} from './vectorPdfExport';

export {exportFlipbookPdf, exportVectorPdf};

export type ExportFormat =
  | 'png'
  | 'jpg'
  | 'webp'
  | 'bmp'
  | 'pict'
  | 'tiff'
  | 'tga'
  | 'svg'
  | 'pdf'
  | 'ico'
  | 'ppm'
  | 'gif'
  | 'apng'
  | 'avi'
  | 'mov'
  | 'wmv'
  | 'webm'
  | 'mkv'
  | 'mjpeg'
  | 'm4v'
  | 'mp4'
  | 'win-scr'
  | 'mac-saver'
  | 'flipbook-sheet'
  | 'flipbook-pdf';

export type ImageScaleOption =
  | 0.25
  | 0.4
  | 0.5
  | 0.75
  | 1
  | 1.5
  | 2
  | 3
  | 4;
export type ImageResolutionMode = 'scale' | 'custom';
export type VideoResolutionCategory =
  | 'classic'
  | 'widescreen'
  | 'square'
  | 'vertical';

export type VideoResolutionId =
  | '320x224'
  | '480x336'
  | '640x448'
  | '960x672'
  | '1200x840'
  | '640x360'
  | '854x480'
  | '1280x720'
  | '1920x1080'
  | '2560x1440'
  | '3840x2160'
  | '720x720'
  | '1080x1080'
  | '720x1280'
  | '1080x1920';
export const VIDEO_FPS_OPTIONS = [
  4, 6, 8, 10, 12, 15, 24, 30, 48, 60,
] as const;
export type VideoFpsOption = (typeof VIDEO_FPS_OPTIONS)[number];
export type VideoPacingId = 'brisk' | 'standard' | 'detailed';
export type VideoHoldOption =
  | 0
  | 0.25
  | 0.5
  | 0.75
  | 1
  | 1.25
  | 1.75
  | 2.5
  | 3
  | 4
  | 5
  | 6
  | 8
  | 10
  | 15
  | 20
  | 30
  | 60;
export type Mp4QualityId = 'compact' | 'balanced' | 'high';
export type Mp4CodecId = Mp4VideoCodec;
export type WmvCodecId = WmvVideoCodec;
export {isHevcWebCodecsSupported};
export type AviCodecId = 'cinepak' | 'msvc' | 'dib';
export type MovCodecId = 'cinepak' | 'rle' | 'jpeg' | 'png' | 'raw' | 'hevc';
export type ExportImagePaperOption = 'canvas' | PaperStockId;

export const IMAGE_SCALE_OPTIONS: ImageScaleOption[] = [
  0.25,
  0.4,
  0.5,
  0.75,
  1,
  1.5,
  2,
  3,
  4,
];

export const IMAGE_RESOLUTION_PRESETS: Record<
  ImageScaleOption,
  {label: string; tag: string; width: number; height: number}
> = {
  0.25: {label: '0.25×', tag: 'Thumbnail', width: 360, height: 203},
  0.4: {label: '0.4×', tag: 'Retro Web', width: 576, height: 324},
  0.5: {label: '0.5×', tag: 'Compact', width: 720, height: 405},
  0.75: {label: '0.75×', tag: 'Medium Web', width: 1080, height: 608},
  1: {label: '1×', tag: 'Native Sheet', width: 1440, height: 810},
  1.5: {label: '1.5×', tag: 'Crisp HD', width: 2160, height: 1215},
  2: {label: '2×', tag: 'Retina 2×', width: 2880, height: 1620},
  3: {label: '3×', tag: 'Print Poster', width: 4320, height: 2430},
  4: {label: '4×', tag: 'Ultra 5K+', width: 5760, height: 3240},
};

export interface StandardImageResolutionPreset {
  id: string;
  label: string;
  width: number;
  height: number;
}

export const STANDARD_IMAGE_DIMENSIONS: StandardImageResolutionPreset[] = [
  {id: 'hd-720', label: 'HD 720p', width: 1280, height: 720},
  {id: 'square-1080', label: 'Square', width: 1080, height: 1080},
  {id: 'fhd-1080', label: 'Full HD', width: 1920, height: 1080},
  {id: 'qhd-1440', label: 'QHD 2K', width: 2560, height: 1440},
  {id: 'uhd-4k', label: '4K UHD', width: 3840, height: 2160},
];

export const MIN_CUSTOM_IMAGE_PX = 64;
export const MAX_CUSTOM_IMAGE_PX = 5760;

export type VideoResolutionMode = 'preset' | 'custom';
export const MIN_CUSTOM_VIDEO_PX = 160;
export const MAX_CUSTOM_VIDEO_PX = 3840;

export interface ExportSettings {
  fileNamePrefix: string;
  autoGenerateFileName: boolean;
  includeTimestamp: boolean;
  includeCrumbs: boolean;
  includeAudio: boolean;
  includeVideoBackground: boolean;
  imageScale: ImageScaleOption;
  imageResolutionMode: ImageResolutionMode;
  customImageWidth: number;
  customImageHeight: number;
  imageLockAspect: boolean;
  jpgQuality: number; // 0.6 .. 1.0
  webpQuality: number; // 0.6 .. 1.0
  webpTransparentPaper: boolean;
  pngTransparentPaper: boolean;
  imagePaperStockId: ExportImagePaperOption;
  imageCustomPaperHex: string;
  gifLoop: boolean;
  videoResolution: VideoResolutionId;
  videoResolutionMode: VideoResolutionMode;
  customVideoWidth: number;
  customVideoHeight: number;
  videoLockAspect: boolean;
  videoFps: VideoFpsOption;
  videoPacing: VideoPacingId;
  videoHoldSeconds: VideoHoldOption;
  mp4Quality: Mp4QualityId;
  mp4Codec: Mp4CodecId;
  aviCodec: AviCodecId;
  movCodec: MovCodecId;
  wmvCodec: WmvCodecId;
  pdfPagePreset?: PdfPagePresetId;
  pdfOrientation?: PdfOrientation;
  pdfRenderMode?: PdfRenderMode;
  pdfBleedInches?: PdfBleedInches;
  pdfMarginInches?: PdfMarginInches;
  pdfCropMarks?: boolean;
  pdfFlipbookLayout?: PdfFlipbookLayout;
}

export interface ExportAnimationFrame {
  waxImageData: ImageData;
  washImageData?: ImageData | null;
  crumbsImageData: ImageData;
  segments: RecordedSegment[];
  holdFrames?: number;
}

export interface VideoResolutionPresetMeta {
  label: string;
  width: number;
  height: number;
  tag: string;
  aspect: string;
  category: VideoResolutionCategory;
  note: string;
}

export const VIDEO_RESOLUTION_GROUPS: {
  id: VideoResolutionCategory;
  label: string;
  ids: VideoResolutionId[];
}[] = [
  {
    id: 'widescreen',
    label: 'HD & Widescreen (16:9)',
    ids: ['640x360', '854x480', '1280x720', '1920x1080', '2560x1440', '3840x2160'],
  },
  {
    id: 'classic',
    label: 'Classic Studio Paper (10:7)',
    ids: ['320x224', '480x336', '640x448', '960x672', '1200x840'],
  },
  {
    id: 'vertical',
    label: 'Vertical Shorts & Reels (9:16)',
    ids: ['720x1280', '1080x1920'],
  },
  {
    id: 'square',
    label: 'Square Social (1:1)',
    ids: ['720x720', '1080x1080'],
  },
];

export const VIDEO_RESOLUTION_PRESETS: Record<
  VideoResolutionId,
  VideoResolutionPresetMeta
> = {
  '320x224': {
    label: '320 × 224',
    width: 320,
    height: 224,
    tag: '68k Compact',
    aspect: '10:7',
    category: 'classic',
    note: 'Small · 68k Mac friendly',
  },
  '480x336': {
    label: '480 × 336',
    width: 480,
    height: 336,
    tag: 'Classic 10:7',
    aspect: '10:7',
    category: 'classic',
    note: 'Classic standard (10:7)',
  },
  '640x448': {
    label: '640 × 448',
    width: 640,
    height: 448,
    tag: 'Desktop',
    aspect: '10:7',
    category: 'classic',
    note: 'Sharp desktop playback',
  },
  '960x672': {
    label: '960 × 672',
    width: 960,
    height: 672,
    tag: 'Crisp 10:7',
    aspect: '10:7',
    category: 'classic',
    note: 'High-res 10:7 time-lapse',
  },
  '1200x840': {
    label: '1200 × 840',
    width: 1200,
    height: 840,
    tag: 'Native Sheet',
    aspect: '10:7',
    category: 'classic',
    note: 'Full native paper canvas',
  },
  '640x360': {
    label: '640 × 360',
    width: 640,
    height: 360,
    tag: '360p',
    aspect: '16:9',
    category: 'widescreen',
    note: 'Fast widescreen share',
  },
  '854x480': {
    label: '854 × 480',
    width: 854,
    height: 480,
    tag: '480p SD',
    aspect: '16:9',
    category: 'widescreen',
    note: 'Standard widescreen',
  },
  '1280x720': {
    label: '1280 × 720',
    width: 1280,
    height: 720,
    tag: '720p HD',
    aspect: '16:9',
    category: 'widescreen',
    note: 'HD widescreen · YouTube ready',
  },
  '1920x1080': {
    label: '1920 × 1080',
    width: 1920,
    height: 1080,
    tag: '1080p Full HD',
    aspect: '16:9',
    category: 'widescreen',
    note: 'Full HD · Best for YouTube',
  },
  '2560x1440': {
    label: '2560 × 1440',
    width: 2560,
    height: 1440,
    tag: '1440p 2K',
    aspect: '16:9',
    category: 'widescreen',
    note: 'Quad HD · Ultra sharp',
  },
  '3840x2160': {
    label: '3840 × 2160',
    width: 3840,
    height: 2160,
    tag: '4K UHD',
    aspect: '16:9',
    category: 'widescreen',
    note: '4K Ultra HD (large file)',
  },
  '720x720': {
    label: '720 × 720',
    width: 720,
    height: 720,
    tag: 'Square HD',
    aspect: '1:1',
    category: 'square',
    note: 'Compact square feed video',
  },
  '1080x1080': {
    label: '1080 × 1080',
    width: 1080,
    height: 1080,
    tag: 'Square 1080',
    aspect: '1:1',
    category: 'square',
    note: 'Crisp square social video',
  },
  '720x1280': {
    label: '720 × 1280',
    width: 720,
    height: 1280,
    tag: 'Shorts HD',
    aspect: '9:16',
    category: 'vertical',
    note: 'Vertical HD for Shorts/Reels',
  },
  '1080x1920': {
    label: '1080 × 1920',
    width: 1080,
    height: 1920,
    tag: 'Shorts 1080',
    aspect: '9:16',
    category: 'vertical',
    note: 'Full HD vertical video',
  },
};

export function resolveVideoBitrate(
  baseBitrate: number,
  width: number,
  height: number
): number {
  const refPixels = 640 * 448;
  const pixels = Math.max(1, width * height);
  const scale = Math.max(1, Math.sqrt(pixels / refPixels));
  return Math.min(24_000_000, Math.round(baseBitrate * scale));
}

export const MP4_QUALITY_PRESETS: Record<
  Mp4QualityId,
  {label: string; bitrate: number; note: string}
> = {
  compact: {label: 'Compact', bitrate: 1_000_000, note: '1.0 Mbps'},
  balanced: {label: 'Balanced', bitrate: 1_800_000, note: '1.8 Mbps'},
  high: {label: 'High', bitrate: 4_000_000, note: '4.0 Mbps'},
};

export const DEFAULT_EXPORT_SETTINGS: ExportSettings = {
  fileNamePrefix: 'crayon-64-drawing',
  autoGenerateFileName: true,
  includeTimestamp: true,
  includeCrumbs: true,
  includeAudio: true,
  includeVideoBackground: true,
  imageScale: 1,
  imageResolutionMode: 'scale',
  customImageWidth: 1920,
  customImageHeight: 1080,
  imageLockAspect: true,
  jpgQuality: 0.94,
  webpQuality: 0.92,
  webpTransparentPaper: false,
  pngTransparentPaper: false,
  imagePaperStockId: 'canvas',
  imageCustomPaperHex: '#F4C8CF',
  gifLoop: true,
  videoResolution: '1280x720',
  videoResolutionMode: 'preset',
  customVideoWidth: 1280,
  customVideoHeight: 720,
  videoLockAspect: true,
  videoFps: 12,
  videoPacing: 'standard',
  videoHoldSeconds: 1.25,
  mp4Quality: 'balanced',
  mp4Codec: 'h264',
  aviCodec: 'cinepak',
  movCodec: 'cinepak',
  wmvCodec: 'wmv1',
  pdfPagePreset: 'letter',
  pdfOrientation: 'auto',
  pdfRenderMode: 'hybrid',
  pdfBleedInches: 0.125,
  pdfMarginInches: 0.25,
  pdfCropMarks: true,
  pdfFlipbookLayout: 'one-per-page',
};

export function resolveExportImagePaperStock(
  settings: ExportSettings,
  canvasPaperStock: PaperStock
): PaperStock {
  const choice = settings.imagePaperStockId ?? 'canvas';
  if (choice === 'canvas') {
    return canvasPaperStock;
  }
  if (choice === 'custom') {
    return createCustomPaperStock(
      settings.imageCustomPaperHex || '#F4C8CF',
      'Custom Color Pad'
    );
  }
  return PAPER_STOCKS.find((p) => p.id === choice) ?? canvasPaperStock;
}

export function clampImagePixelDim(val: number): number {
  if (!Number.isFinite(val)) return MIN_CUSTOM_IMAGE_PX;
  return Math.max(
    MIN_CUSTOM_IMAGE_PX,
    Math.min(MAX_CUSTOM_IMAGE_PX, Math.round(val))
  );
}

export function resolveImageExportDimensions(
  sourceWidth: number,
  sourceHeight: number,
  settings: ExportSettings = DEFAULT_EXPORT_SETTINGS
): {width: number; height: number} {
  if (settings.imageResolutionMode === 'custom') {
    const w = clampImagePixelDim(settings.customImageWidth);
    const h = settings.imageLockAspect
      ? clampImagePixelDim((w * sourceHeight) / Math.max(1, sourceWidth))
      : clampImagePixelDim(settings.customImageHeight);
    return {width: w, height: h};
  }
  const scale = settings.imageScale || 1;
  return {
    width: Math.max(1, Math.round(sourceWidth * scale)),
    height: Math.max(1, Math.round(sourceHeight * scale)),
  };
}

/**
 * Clamps a custom video pixel dimension to encoder-safe bounds and snaps to an
 * even integer (required by H.264 / YUV420p video codecs).
 */
export function clampVideoPixelDim(val: number): number {
  if (!Number.isFinite(val)) return MIN_CUSTOM_VIDEO_PX;
  const clamped = Math.max(
    MIN_CUSTOM_VIDEO_PX,
    Math.min(MAX_CUSTOM_VIDEO_PX, Math.round(val))
  );
  const even = Math.round(clamped / 2) * 2;
  return Math.max(MIN_CUSTOM_VIDEO_PX, Math.min(MAX_CUSTOM_VIDEO_PX, even));
}

export function formatVideoAspectLabel(width: number, height: number): string {
  const w = Math.max(1, Math.round(width));
  const h = Math.max(1, Math.round(height));
  const ratio = w / h;
  const common: [number, string][] = [
    [16 / 9, '16:9'],
    [9 / 16, '9:16'],
    [10 / 7, '10:7'],
    [4 / 3, '4:3'],
    [3 / 4, '3:4'],
    [4 / 5, '4:5'],
    [5 / 4, '5:4'],
    [3 / 2, '3:2'],
    [2 / 3, '2:3'],
    [21 / 9, '21:9'],
    [1, '1:1'],
  ];
  for (const [target, label] of common) {
    if (Math.abs(ratio - target) < 0.025) return label;
  }
  const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
  const d = gcd(w, h);
  const rw = Math.round(w / d);
  const rh = Math.round(h / d);
  if (rw <= 32 && rh <= 32) return `${rw}:${rh}`;
  return `${ratio.toFixed(2)}:1`;
}

export function resolveVideoExportDimensions(
  settings: ExportSettings = DEFAULT_EXPORT_SETTINGS,
  sourceWidth = 1440,
  sourceHeight = 810
): {
  width: number;
  height: number;
  label: string;
  tag: string;
  aspect: string;
  isCustom: boolean;
} {
  if (settings.videoResolutionMode === 'custom') {
    const width = clampVideoPixelDim(settings.customVideoWidth);
    const height = settings.videoLockAspect
      ? clampVideoPixelDim((width * sourceHeight) / Math.max(1, sourceWidth))
      : clampVideoPixelDim(settings.customVideoHeight);
    const aspect = formatVideoAspectLabel(width, height);
    return {
      width,
      height,
      label: `${width} × ${height}`,
      tag: 'Custom',
      aspect,
      isCustom: true,
    };
  }
  const preset =
    VIDEO_RESOLUTION_PRESETS[settings.videoResolution] ??
    VIDEO_RESOLUTION_PRESETS['1280x720'];
  return {
    width: preset.width,
    height: preset.height,
    label: preset.label,
    tag: preset.tag,
    aspect: preset.aspect,
    isCustom: false,
  };
}

export function sanitizeFileNamePrefix(raw: string): string {
  const cleaned = raw
    .trim()
    .toLowerCase()
    .replace(/[<>:"/\\|?*\x00-\x1f]+/g, '-')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
  return cleaned || 'crayon-64-drawing';
}

const EXPORT_COUNTER_STORAGE_KEY = 'crayon64_export_counter_v1';

const AUTO_NAME_ADJECTIVES = [
  'sunny',
  'cobalt',
  'velvet',
  'amber',
  'golden',
  'breezy',
  'scarlet',
  'misty',
  'rosy',
  'vivid',
  'quiet',
  'pastel',
  'bright',
  'silver',
  'warm',
  'crisp',
  'soft',
  'playful',
  'meadow',
  'autumn',
];

const AUTO_NAME_SUBJECTS = [
  'sky',
  'star',
  'cloud',
  'forest',
  'sunset',
  'garden',
  'comet',
  'river',
  'blossom',
  'lantern',
  'prism',
  'feather',
  'horizon',
  'mosaic',
  'aurora',
  'canyon',
  'petal',
  'spark',
  'breeze',
  'island',
];

const AUTO_NAME_MEDIUMS = [
  'sketch',
  'drawing',
  'study',
  'doodle',
  'art',
  'scene',
];

function pickRandom<T>(items: T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

export function generateCreativeFileNamePrefix(): string {
  return `${pickRandom(AUTO_NAME_ADJECTIVES)}-${pickRandom(
    AUTO_NAME_SUBJECTS
  )}-${pickRandom(AUTO_NAME_MEDIUMS)}`;
}

export function formatExportTimestamp(date: Date = new Date()): string {
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  const hh = String(date.getHours()).padStart(2, '0');
  const mi = String(date.getMinutes()).padStart(2, '0');
  const ss = String(date.getSeconds()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}_${hh}-${mi}-${ss}`;
}

export function peekNextExportCounter(): number {
  try {
    const raw = window.localStorage.getItem(EXPORT_COUNTER_STORAGE_KEY);
    const parsed = raw ? parseInt(raw, 10) : 0;
    return Number.isFinite(parsed) && parsed > 0 ? parsed + 1 : 1;
  } catch {
    return 1;
  }
}

export function consumeNextExportCounter(): number {
  const next = peekNextExportCounter();
  try {
    window.localStorage.setItem(EXPORT_COUNTER_STORAGE_KEY, String(next));
  } catch {
    // Ignore storage quota errors
  }
  return next;
}

export interface ExportFileNameOptions {
  kind?: 'drawing' | 'recording' | 'flipbook';
  paperLabel?: string;
  incrementCounter?: boolean;
  now?: Date;
}

export function buildExportBaseName(
  settings: ExportSettings,
  options: ExportFileNameOptions = {}
): string {
  const prefix = sanitizeFileNamePrefix(settings.fileNamePrefix);
  const kind = options.kind ?? 'drawing';
  const kindSlug =
    kind === 'recording'
      ? 'recording'
      : kind === 'flipbook'
        ? 'flipbook'
        : '';

  if (settings.autoGenerateFileName) {
    const now = options.now ?? new Date();
    const paperSlug =
      kind === 'drawing' && options.paperLabel
        ? sanitizeFileNamePrefix(options.paperLabel).slice(0, 18)
        : '';
    const seq = options.incrementCounter
      ? consumeNextExportCounter()
      : peekNextExportCounter();
    const seqStr = String(seq).padStart(3, '0');
    const parts = [prefix];
    if (kindSlug) parts.push(kindSlug);
    if (paperSlug && paperSlug !== 'crayon-64-drawing') parts.push(paperSlug);
    parts.push(formatExportTimestamp(now));
    parts.push(seqStr);
    return parts.join('-');
  }

  const base = kindSlug ? `${prefix}-${kindSlug}` : prefix;
  if (!settings.includeTimestamp) {
    return base;
  }
  return `${base}-${formatExportTimestamp(options.now ?? new Date())}`;
}

export interface RecordedSegment {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  crayon: CrayonColor;
  tipMode: CrayonTipMode;
  pressure: number;
  wear: number;
  peel?: number;
  speedFactor?: number;
  sizeScale?: number;
  formula?: CrayonWaxFormula;
  waxOpacity?: number;
  grainContrast?: number;
  glossiness?: number;
  tiltAngleDeg?: number;
  crumbLevel?: CrayonCrumbLevel;
  glitterFinish?: CrayonGlitterFinish;
  glitterDensity?: number;
  gradientStops?: string[];
  gradientAxis?: 'stroke' | 'x' | 'y';
  gradientCyclePx?: number;
  strokePhase?: number;
  stencilClip?: StencilRecordedSegmentSpec | null;
  stamp?: {
    placement: ActiveStencilPlacement;
    style: StampStyle;
  };
  stickerStamp?: StickerStampRecordSpec;
  fillBucket?: FillBucketRecordSpec;
  wash?: {
    mode: WatercolorWashMode;
    brushSize: number;
    wetness: number;
    opacity: number;
    resistStrength: number;
  };
  scraper?: WaxScraperSegmentSpec;
  chalk?: ChalkRecordedSegmentSpec;
  scratchboardCoat?: {
    coatHex: string;
    withRainbowUndercoat: boolean;
  };
}

export const VIDEO_WIDTH = 480;
export const VIDEO_HEIGHT = 336; // 10:7 aspect ratio, divisible by 16 for classic 68k Cinepak & 640x480 screens

function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 4000);
}

export function compositeToCanvas(
  paperCanvas: HTMLCanvasElement,
  waxCanvas: HTMLCanvasElement,
  crumbsCanvas?: HTMLCanvasElement | null,
  options?: {
    width?: number;
    height?: number;
    scale?: number;
    includePaper?: boolean;
    includeCrumbs?: boolean;
    reliefCanvas?: HTMLCanvasElement | null;
    washCanvas?: HTMLCanvasElement | null;
  }
): HTMLCanvasElement {
  const scale = options?.scale ?? 1;
  const includePaper = options?.includePaper ?? true;
  const includeCrumbs = options?.includeCrumbs ?? true;
  const reliefCanvas = options?.reliefCanvas ?? null;
  const washCanvas = options?.washCanvas ?? null;
  const outW = Math.max(
    1,
    Math.round(options?.width ?? paperCanvas.width * scale)
  );
  const outH = Math.max(
    1,
    Math.round(options?.height ?? paperCanvas.height * scale)
  );
  const out = document.createElement('canvas');
  out.width = outW;
  out.height = outH;
  const ctx = out.getContext('2d');
  if (ctx) {
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    const srcAspect = paperCanvas.width / Math.max(1, paperCanvas.height);
    const outAspect = outW / Math.max(1, outH);
    let drawW = outW;
    let drawH = outH;
    let drawX = 0;
    let drawY = 0;

    if (Math.abs(outAspect - srcAspect) > 0.004) {
      if (outAspect > srcAspect) {
        drawH = outH;
        drawW = Math.round(outH * srcAspect);
      } else {
        drawW = outW;
        drawH = Math.round(outW / srcAspect);
      }
      drawX = Math.round((outW - drawW) / 2);
      drawY = Math.round((outH - drawH) / 2);
    }

    if (includePaper) {
      // Fill entire target canvas with continuous textured paper backdrop
      if (drawX !== 0 || drawY !== 0) {
        const coverScale = Math.max(
          outW / Math.max(1, paperCanvas.width),
          outH / Math.max(1, paperCanvas.height)
        );
        const bgW = Math.round(paperCanvas.width * coverScale);
        const bgH = Math.round(paperCanvas.height * coverScale);
        const bgX = Math.round((outW - bgW) / 2);
        const bgY = Math.round((outH - bgH) / 2);
        ctx.drawImage(paperCanvas, bgX, bgY, bgW, bgH);
      } else {
        ctx.drawImage(paperCanvas, 0, 0, outW, outH);
      }
    }
    if (washCanvas) {
      ctx.drawImage(washCanvas, drawX, drawY, drawW, drawH);
    }
    ctx.drawImage(waxCanvas, drawX, drawY, drawW, drawH);
    if (includePaper && reliefCanvas) {
      ctx.save();
      ctx.globalCompositeOperation = 'soft-light';
      ctx.globalAlpha = 0.55;
      if (drawX !== 0 || drawY !== 0) {
        const coverScale = Math.max(
          outW / Math.max(1, paperCanvas.width),
          outH / Math.max(1, paperCanvas.height)
        );
        const bgW = Math.round(paperCanvas.width * coverScale);
        const bgH = Math.round(paperCanvas.height * coverScale);
        const bgX = Math.round((outW - bgW) / 2);
        const bgY = Math.round((outH - bgH) / 2);
        ctx.drawImage(reliefCanvas, bgX, bgY, bgW, bgH);
      } else {
        ctx.drawImage(reliefCanvas, 0, 0, outW, outH);
      }
      ctx.restore();
    }
    if (includeCrumbs && crumbsCanvas) {
      ctx.drawImage(crumbsCanvas, drawX, drawY, drawW, drawH);
    }
  }
  return out;
}

export async function exportPng(
  paperCanvas: HTMLCanvasElement,
  waxCanvas: HTMLCanvasElement,
  crumbsCanvas: HTMLCanvasElement | null,
  baseName: string,
  settings: ExportSettings = DEFAULT_EXPORT_SETTINGS,
  reliefCanvas?: HTMLCanvasElement | null,
  washCanvas?: HTMLCanvasElement | null
): Promise<void> {
  const dims = resolveImageExportDimensions(
    paperCanvas.width,
    paperCanvas.height,
    settings
  );
  const out = compositeToCanvas(paperCanvas, waxCanvas, crumbsCanvas, {
    width: dims.width,
    height: dims.height,
    includePaper: !settings.pngTransparentPaper,
    includeCrumbs: settings.includeCrumbs,
    reliefCanvas,
    washCanvas,
  });
  const blob = await new Promise<Blob | null>((resolve) =>
    out.toBlob(resolve, 'image/png')
  );
  if (blob) {
    triggerDownload(blob, `${baseName}.png`);
    crayonAudio.playExportComplete();
  }
}

export async function exportJpg(
  paperCanvas: HTMLCanvasElement,
  waxCanvas: HTMLCanvasElement,
  crumbsCanvas: HTMLCanvasElement | null,
  baseName: string,
  settings: ExportSettings = DEFAULT_EXPORT_SETTINGS,
  reliefCanvas?: HTMLCanvasElement | null,
  washCanvas?: HTMLCanvasElement | null
): Promise<void> {
  const dims = resolveImageExportDimensions(
    paperCanvas.width,
    paperCanvas.height,
    settings
  );
  const out = compositeToCanvas(paperCanvas, waxCanvas, crumbsCanvas, {
    width: dims.width,
    height: dims.height,
    includePaper: true,
    includeCrumbs: settings.includeCrumbs,
    reliefCanvas,
    washCanvas,
  });
  const quality = Math.min(1, Math.max(0.5, settings.jpgQuality));
  const blob = await new Promise<Blob | null>((resolve) =>
    out.toBlob(resolve, 'image/jpeg', quality)
  );
  if (blob) {
    triggerDownload(blob, `${baseName}.jpg`);
    crayonAudio.playExportComplete();
  }
}

export async function exportWebp(
  paperCanvas: HTMLCanvasElement,
  waxCanvas: HTMLCanvasElement,
  crumbsCanvas: HTMLCanvasElement | null,
  baseName: string,
  settings: ExportSettings = DEFAULT_EXPORT_SETTINGS,
  reliefCanvas?: HTMLCanvasElement | null,
  washCanvas?: HTMLCanvasElement | null
): Promise<void> {
  const dims = resolveImageExportDimensions(
    paperCanvas.width,
    paperCanvas.height,
    settings
  );
  const out = compositeToCanvas(paperCanvas, waxCanvas, crumbsCanvas, {
    width: dims.width,
    height: dims.height,
    includePaper: !settings.webpTransparentPaper,
    includeCrumbs: settings.includeCrumbs,
    reliefCanvas,
    washCanvas,
  });
  const quality = Math.min(1, Math.max(0.5, settings.webpQuality));
  const blob = await new Promise<Blob | null>((resolve) =>
    out.toBlob(resolve, 'image/webp', quality)
  );
  if (blob) {
    triggerDownload(blob, `${baseName}.webp`);
    crayonAudio.playExportComplete();
  }
}

/**
 * Encodes an ImageData frame as a 24-bit uncompressed Windows Bitmap (.bmp).
 */
export function encodeBmp24(imageData: ImageData): Uint8Array {
  const {width, height, data} = imageData;
  const rowStride = Math.ceil((width * 3) / 4) * 4;
  const pixelBytes = rowStride * height;
  const fileSize = 54 + pixelBytes;

  const buf = new ArrayBuffer(fileSize);
  const view = new DataView(buf);
  const bytes = new Uint8Array(buf);

  // BITMAPFILEHEADER (14 bytes)
  bytes[0] = 0x42; // 'B'
  bytes[1] = 0x4d; // 'M'
  view.setUint32(2, fileSize, true);
  view.setUint16(6, 0, true);
  view.setUint16(8, 0, true);
  view.setUint32(10, 54, true);

  // BITMAPINFOHEADER (40 bytes)
  view.setUint32(14, 40, true);
  view.setInt32(18, width, true);
  view.setInt32(22, height, true); // positive = bottom-up DIB
  view.setUint16(26, 1, true); // planes
  view.setUint16(28, 24, true); // bpp
  view.setUint32(30, 0, true); // BI_RGB
  view.setUint32(34, pixelBytes, true);
  view.setInt32(38, 2835, true); // 72 DPI
  view.setInt32(42, 2835, true);
  view.setUint32(46, 0, true);
  view.setUint32(50, 0, true);

  // Bottom-up BGR rows
  for (let y = 0; y < height; y++) {
    const srcRow = (height - 1 - y) * width * 4;
    const dstRow = 54 + y * rowStride;
    for (let x = 0; x < width; x++) {
      const s = srcRow + x * 4;
      const d = dstRow + x * 3;
      bytes[d] = data[s + 2]; // B
      bytes[d + 1] = data[s + 1]; // G
      bytes[d + 2] = data[s]; // R
    }
  }

  return bytes;
}

export function exportBmp(
  paperCanvas: HTMLCanvasElement,
  waxCanvas: HTMLCanvasElement,
  crumbsCanvas: HTMLCanvasElement | null,
  baseName: string,
  settings: ExportSettings = DEFAULT_EXPORT_SETTINGS,
  reliefCanvas?: HTMLCanvasElement | null,
  washCanvas?: HTMLCanvasElement | null
): void {
  const dims = resolveImageExportDimensions(
    paperCanvas.width,
    paperCanvas.height,
    settings
  );
  const out = compositeToCanvas(paperCanvas, waxCanvas, crumbsCanvas, {
    width: dims.width,
    height: dims.height,
    includePaper: true,
    includeCrumbs: settings.includeCrumbs,
    reliefCanvas,
    washCanvas,
  });
  const ctx = out.getContext('2d');
  if (!ctx) return;
  const img = ctx.getImageData(0, 0, out.width, out.height);
  const bmpBytes = encodeBmp24(img);
  triggerDownload(
    new Blob([bmpBytes.buffer as ArrayBuffer], {type: 'image/bmp'}),
    `${baseName}.bmp`
  );
  crayonAudio.playExportComplete();
}

export function exportPict(
  paperCanvas: HTMLCanvasElement,
  waxCanvas: HTMLCanvasElement,
  crumbsCanvas: HTMLCanvasElement | null,
  baseName: string,
  settings: ExportSettings = DEFAULT_EXPORT_SETTINGS,
  reliefCanvas?: HTMLCanvasElement | null,
  washCanvas?: HTMLCanvasElement | null
): void {
  const dims = resolveImageExportDimensions(
    paperCanvas.width,
    paperCanvas.height,
    settings
  );
  // Classic QuickDraw PixMap rowBytes (14-bit) limits 32-bit direct RGB width to 4095 px
  let targetW = dims.width;
  let targetH = dims.height;
  if (targetW > 4095) {
    const ratio = 4095 / targetW;
    targetW = 4095;
    targetH = Math.max(1, Math.round(targetH * ratio));
  }
  const out = compositeToCanvas(paperCanvas, waxCanvas, crumbsCanvas, {
    width: targetW,
    height: targetH,
    includePaper: true,
    includeCrumbs: settings.includeCrumbs,
    reliefCanvas,
    washCanvas,
  });
  const ctx = out.getContext('2d');
  if (!ctx) return;
  const img = ctx.getImageData(0, 0, out.width, out.height);
  const pictBytes = encodePictV2(img);
  triggerDownload(
    new Blob([pictBytes.buffer as ArrayBuffer], {type: 'image/x-pict'}),
    `${baseName}.pict`
  );
  crayonAudio.playExportComplete();
}

export function exportTiff(
  paperCanvas: HTMLCanvasElement,
  waxCanvas: HTMLCanvasElement,
  crumbsCanvas: HTMLCanvasElement | null,
  baseName: string,
  settings: ExportSettings = DEFAULT_EXPORT_SETTINGS,
  reliefCanvas?: HTMLCanvasElement | null,
  washCanvas?: HTMLCanvasElement | null
): void {
  const dims = resolveImageExportDimensions(
    paperCanvas.width,
    paperCanvas.height,
    settings
  );
  const out = compositeToCanvas(paperCanvas, waxCanvas, crumbsCanvas, {
    width: dims.width,
    height: dims.height,
    includePaper: true,
    includeCrumbs: settings.includeCrumbs,
    reliefCanvas,
    washCanvas,
  });
  const ctx = out.getContext('2d');
  if (!ctx) return;
  const img = ctx.getImageData(0, 0, out.width, out.height);
  const tiffBytes = encodeTiff24(img);
  triggerDownload(
    new Blob([tiffBytes.buffer as ArrayBuffer], {type: 'image/tiff'}),
    `${baseName}.tif`
  );
  crayonAudio.playExportComplete();
}

export function exportTga(
  paperCanvas: HTMLCanvasElement,
  waxCanvas: HTMLCanvasElement,
  crumbsCanvas: HTMLCanvasElement | null,
  baseName: string,
  settings: ExportSettings = DEFAULT_EXPORT_SETTINGS,
  reliefCanvas?: HTMLCanvasElement | null,
  washCanvas?: HTMLCanvasElement | null
): void {
  const dims = resolveImageExportDimensions(
    paperCanvas.width,
    paperCanvas.height,
    settings
  );
  const includeAlpha = Boolean(settings.pngTransparentPaper);
  const out = compositeToCanvas(paperCanvas, waxCanvas, crumbsCanvas, {
    width: dims.width,
    height: dims.height,
    includePaper: !includeAlpha,
    includeCrumbs: settings.includeCrumbs,
    reliefCanvas,
    washCanvas,
  });
  const ctx = out.getContext('2d');
  if (!ctx) return;
  const img = ctx.getImageData(0, 0, out.width, out.height);
  const tgaBytes = encodeTga(img, includeAlpha);
  triggerDownload(
    new Blob([tgaBytes.buffer as ArrayBuffer], {type: 'image/x-targa'}),
    `${baseName}.tga`
  );
  crayonAudio.playExportComplete();
}

export function exportPpm(
  paperCanvas: HTMLCanvasElement,
  waxCanvas: HTMLCanvasElement,
  crumbsCanvas: HTMLCanvasElement | null,
  baseName: string,
  settings: ExportSettings = DEFAULT_EXPORT_SETTINGS,
  reliefCanvas?: HTMLCanvasElement | null,
  washCanvas?: HTMLCanvasElement | null
): void {
  const dims = resolveImageExportDimensions(
    paperCanvas.width,
    paperCanvas.height,
    settings
  );
  const out = compositeToCanvas(paperCanvas, waxCanvas, crumbsCanvas, {
    width: dims.width,
    height: dims.height,
    includePaper: true,
    includeCrumbs: settings.includeCrumbs,
    reliefCanvas,
    washCanvas,
  });
  const ctx = out.getContext('2d');
  if (!ctx) return;
  const img = ctx.getImageData(0, 0, out.width, out.height);
  const ppmBytes = encodePpmP6(img);
  triggerDownload(
    new Blob([ppmBytes.buffer as ArrayBuffer], {type: 'image/x-portable-pixmap'}),
    `${baseName}.ppm`
  );
  crayonAudio.playExportComplete();
}

export function exportSvg(
  paperCanvas: HTMLCanvasElement,
  waxCanvas: HTMLCanvasElement,
  crumbsCanvas: HTMLCanvasElement | null,
  baseName: string,
  settings: ExportSettings = DEFAULT_EXPORT_SETTINGS,
  reliefCanvas?: HTMLCanvasElement | null,
  washCanvas?: HTMLCanvasElement | null
): void {
  const dims = resolveImageExportDimensions(
    paperCanvas.width,
    paperCanvas.height,
    settings
  );
  const out = compositeToCanvas(paperCanvas, waxCanvas, crumbsCanvas, {
    width: dims.width,
    height: dims.height,
    includePaper: !settings.pngTransparentPaper,
    includeCrumbs: settings.includeCrumbs,
    reliefCanvas,
    washCanvas,
  });
  const pngDataUrl = out.toDataURL('image/png');
  const svgBytes = encodeSvgDocument(pngDataUrl, out.width, out.height, baseName);
  triggerDownload(
    new Blob([svgBytes.buffer as ArrayBuffer], {type: 'image/svg+xml'}),
    `${baseName}.svg`
  );
  crayonAudio.playExportComplete();
}

export async function exportIco(
  paperCanvas: HTMLCanvasElement,
  waxCanvas: HTMLCanvasElement,
  crumbsCanvas: HTMLCanvasElement | null,
  baseName: string,
  settings: ExportSettings = DEFAULT_EXPORT_SETTINGS,
  reliefCanvas?: HTMLCanvasElement | null,
  washCanvas?: HTMLCanvasElement | null
): Promise<void> {
  const out = compositeToCanvas(paperCanvas, waxCanvas, crumbsCanvas, {
    width: paperCanvas.width,
    height: paperCanvas.height,
    includePaper: !settings.pngTransparentPaper,
    includeCrumbs: settings.includeCrumbs,
    reliefCanvas,
    washCanvas,
  });
  const icoBytes = await encodeMultiSizeIco(out);
  triggerDownload(
    new Blob([icoBytes.buffer as ArrayBuffer], {type: 'image/x-icon'}),
    `${baseName}.ico`
  );
  crayonAudio.playExportComplete();
}

/**
 * Encodes an array of RGB frames (plus optional mono Float32 PCM audio @ 22050 Hz)
 * into a standards-compliant Video for Windows (.avi) file with 'DIB ' video,
 * PCM 'auds' stream ('01wb'), and idx1 index.
 */
export function encodeVideoForWindowsAvi(
  frames: ImageData[],
  fps: number,
  pcmSamples22050?: Float32Array | null
): Uint8Array {
  const width = frames[0].width;
  const height = frames[0].height;
  const frameCount = frames.length;
  const rowStride = Math.ceil((width * 3) / 4) * 4;
  const frameByteSize = rowStride * height;
  const paddedFrameSize = frameByteSize + (frameByteSize & 1);
  const usPerFrame = Math.round(1_000_000 / fps);

  const audioRate = 22050;
  const hasAudio = Boolean(pcmSamples22050 && pcmSamples22050.length > 0);
  const pcmBytes = hasAudio
    ? float32ToInt16LE(pcmSamples22050!)
    : new Uint8Array(0);
  const totalPcmSamples = hasAudio ? pcmSamples22050!.length : 0;

  // Compute exact per-frame PCM slices (every slice has even byte count)
  const audioSlices: {startByte: number; byteLen: number}[] = [];
  let totalAudioChunkBytes = 0;
  if (hasAudio) {
    for (let f = 0; f < frameCount; f++) {
      const s0 = Math.floor((f * totalPcmSamples) / frameCount);
      const s1 = Math.floor(((f + 1) * totalPcmSamples) / frameCount);
      const byteLen = (s1 - s0) * 2;
      audioSlices.push({startByte: s0 * 2, byteLen});
      totalAudioChunkBytes += 8 + byteLen + (byteLen & 1);
    }
  }

  const videoStrlSize = 4 + 64 + 48; // 116 -> total LIST 124
  const audioStrlSize = 4 + 64 + 24; // 92 -> total LIST 100 (16-byte PCMWAVEFORMAT)
  const hdrlListSize =
    4 + 64 + (8 + videoStrlSize) + (hasAudio ? 8 + audioStrlSize : 0);
  const moviListSize =
    4 + frameCount * (8 + paddedFrameSize) + totalAudioChunkBytes;
  const idx1EntryCount = hasAudio ? frameCount * 2 : frameCount;
  const idx1DataSize = idx1EntryCount * 16;
  const totalFileSize =
    12 + (8 + hdrlListSize) + (8 + moviListSize) + (8 + idx1DataSize);

  const buf = new ArrayBuffer(totalFileSize);
  const view = new DataView(buf);
  const bytes = new Uint8Array(buf);
  let pos = 0;

  const writeFourCC = (cc: string) => {
    for (let i = 0; i < 4; i++) bytes[pos++] = cc.charCodeAt(i);
  };
  const writeU32 = (v: number) => {
    view.setUint32(pos, v >>> 0, true);
    pos += 4;
  };
  const writeI32 = (v: number) => {
    view.setInt32(pos, v | 0, true);
    pos += 4;
  };
  const writeU16 = (v: number) => {
    view.setUint16(pos, v & 0xffff, true);
    pos += 2;
  };

  // RIFF header
  writeFourCC('RIFF');
  writeU32(totalFileSize - 8);
  writeFourCC('AVI ');

  // LIST 'hdrl'
  writeFourCC('LIST');
  writeU32(hdrlListSize);
  writeFourCC('hdrl');

  // 'avih' MainAVIHeader (56 bytes payload)
  writeFourCC('avih');
  writeU32(56);
  writeU32(usPerFrame); // dwMicroSecPerFrame
  writeU32(frameByteSize * fps + (hasAudio ? audioRate * 2 : 0)); // dwMaxBytesPerSec
  writeU32(0); // dwPaddingGranularity
  writeU32(0x10); // AVIF_HASINDEX
  writeU32(frameCount); // dwTotalFrames
  writeU32(0); // dwInitialFrames
  writeU32(hasAudio ? 2 : 1); // dwStreams
  writeU32(frameByteSize); // dwSuggestedBufferSize
  writeU32(width);
  writeU32(height);
  writeU32(0);
  writeU32(0);
  writeU32(0);
  writeU32(0);

  // Stream 0: Video LIST 'strl'
  writeFourCC('LIST');
  writeU32(videoStrlSize);
  writeFourCC('strl');

  writeFourCC('strh');
  writeU32(56);
  writeFourCC('vids');
  writeFourCC('DIB ');
  writeU32(0);
  writeU16(0);
  writeU16(0);
  writeU32(0);
  writeU32(1); // dwScale
  writeU32(fps); // dwRate
  writeU32(0);
  writeU32(frameCount);
  writeU32(frameByteSize);
  writeU32(0xffffffff);
  writeU32(0);
  writeU16(0);
  writeU16(0);
  writeU16(width);
  writeU16(height);

  writeFourCC('strf');
  writeU32(40);
  writeU32(40);
  writeI32(width);
  writeI32(height);
  writeU16(1);
  writeU16(24);
  writeU32(0);
  writeU32(frameByteSize);
  writeI32(0);
  writeI32(0);
  writeU32(0);
  writeU32(0);

  // Stream 1: Audio LIST 'strl' (16-bit mono PCM 22050 Hz)
  if (hasAudio) {
    writeFourCC('LIST');
    writeU32(audioStrlSize);
    writeFourCC('strl');

    writeFourCC('strh');
    writeU32(56);
    writeFourCC('auds');
    writeU32(0); // fccHandler = 0 (uncompressed PCM)
    writeU32(0);
    writeU16(0);
    writeU16(0);
    writeU32(0);
    writeU32(2); // dwScale = nBlockAlign (2 bytes per sample)
    writeU32(audioRate * 2); // dwRate = nAvgBytesPerSec (44100)
    writeU32(0);
    writeU32(totalPcmSamples); // dwLength in samples
    writeU32(Math.ceil((audioRate * 2) / fps)); // dwSuggestedBufferSize
    writeU32(0xffffffff);
    writeU32(2); // dwSampleSize = 2
    writeU16(0);
    writeU16(0);
    writeU16(0);
    writeU16(0);

    // PCMWAVEFORMAT (16 bytes)
    writeFourCC('strf');
    writeU32(16);
    writeU16(1); // wFormatTag = WAVE_FORMAT_PCM
    writeU16(1); // nChannels = 1
    writeU32(audioRate); // nSamplesPerSec
    writeU32(audioRate * 2); // nAvgBytesPerSec
    writeU16(2); // nBlockAlign
    writeU16(16); // wBitsPerSample
  }

  // LIST 'movi'
  writeFourCC('LIST');
  writeU32(moviListSize);
  const moviListStart = pos; // points to 'movi'
  writeFourCC('movi');

  const idxEntries: {fourCC: string; offset: number; size: number}[] = [];
  for (let f = 0; f < frameCount; f++) {
    idxEntries.push({
      fourCC: '00db',
      offset: pos - moviListStart,
      size: frameByteSize,
    });
    writeFourCC('00db');
    writeU32(frameByteSize);

    const src = frames[f].data;
    for (let y = 0; y < height; y++) {
      const srcRow = (height - 1 - y) * width * 4;
      const dstRow = pos + y * rowStride;
      for (let x = 0; x < width; x++) {
        const s = srcRow + x * 4;
        const d = dstRow + x * 3;
        bytes[d] = src[s + 2];
        bytes[d + 1] = src[s + 1];
        bytes[d + 2] = src[s];
      }
    }
    pos += paddedFrameSize;

    if (hasAudio) {
      const slice = audioSlices[f];
      idxEntries.push({
        fourCC: '01wb',
        offset: pos - moviListStart,
        size: slice.byteLen,
      });
      writeFourCC('01wb');
      writeU32(slice.byteLen);
      bytes.set(
        pcmBytes.subarray(slice.startByte, slice.startByte + slice.byteLen),
        pos
      );
      pos += slice.byteLen + (slice.byteLen & 1);
    }
  }

  // 'idx1' index
  writeFourCC('idx1');
  writeU32(idx1DataSize);
  for (const entry of idxEntries) {
    writeFourCC(entry.fourCC);
    writeU32(0x10); // AVIIF_KEYFRAME
    writeU32(entry.offset);
    writeU32(entry.size);
  }

  return bytes;
}

/**
 * Encodes an array of RGB frames using the Cinepak ('cvid') video codec and packages them
 * (with optional mono Float32 PCM audio @ 22050 Hz) into a standards-compliant
 * Video for Windows (.avi) file with 'cvid' video stream ('00dc'), 'auds' PCM ('01wb'), and idx1 index.
 */
export async function encodeCinepakVideoForWindowsAvi(
  frames: ImageData[],
  fps: number,
  onProgress?: (pct: number) => void,
  pcmSamples22050?: Float32Array | null
): Promise<Uint8Array> {
  const width = (frames[0].width + 3) & ~3;
  const height = (frames[0].height + 3) & ~3;
  const frameCount = frames.length;
  const usPerFrame = Math.round(1_000_000 / fps);

  const encodedFrames: Uint8Array[] = [];
  let maxVideoFrameSize = 1;
  let totalVideoChunkBytes = 0;

  for (let i = 0; i < frameCount; i++) {
    const encoded = encodeCinepakFrame(frames[i]);
    encodedFrames.push(encoded);
    if (encoded.length > maxVideoFrameSize) {
      maxVideoFrameSize = encoded.length;
    }
    totalVideoChunkBytes += 8 + encoded.length + (encoded.length & 1);
    if (onProgress) {
      onProgress(Math.round(((i + 1) / frameCount) * 100));
    }
    if (i % 3 === 0) {
      await new Promise((r) => setTimeout(r, 0));
    }
  }

  const audioRate = 22050;
  const hasAudio = Boolean(pcmSamples22050 && pcmSamples22050.length > 0);
  const pcmBytes = hasAudio
    ? float32ToInt16LE(pcmSamples22050!)
    : new Uint8Array(0);
  const totalPcmSamples = hasAudio ? pcmSamples22050!.length : 0;

  const audioSlices: {startByte: number; byteLen: number}[] = [];
  let totalAudioChunkBytes = 0;
  if (hasAudio) {
    for (let f = 0; f < frameCount; f++) {
      const s0 = Math.floor((f * totalPcmSamples) / frameCount);
      const s1 = Math.floor(((f + 1) * totalPcmSamples) / frameCount);
      const byteLen = (s1 - s0) * 2;
      audioSlices.push({startByte: s0 * 2, byteLen});
      totalAudioChunkBytes += 8 + byteLen + (byteLen & 1);
    }
  }

  const videoStrlSize = 4 + 64 + 48; // 116 -> total LIST 124
  const audioStrlSize = 4 + 64 + 24; // 92 -> total LIST 100 (16-byte PCMWAVEFORMAT)
  const hdrlListSize =
    4 + 64 + (8 + videoStrlSize) + (hasAudio ? 8 + audioStrlSize : 0);
  const moviListSize = 4 + totalVideoChunkBytes + totalAudioChunkBytes;
  const idx1EntryCount = hasAudio ? frameCount * 2 : frameCount;
  const idx1DataSize = idx1EntryCount * 16;
  const totalFileSize =
    12 + (8 + hdrlListSize) + (8 + moviListSize) + (8 + idx1DataSize);

  const buf = new ArrayBuffer(totalFileSize);
  const view = new DataView(buf);
  const bytes = new Uint8Array(buf);
  let pos = 0;

  const writeFourCC = (cc: string) => {
    for (let i = 0; i < 4; i++) bytes[pos++] = cc.charCodeAt(i);
  };
  const writeU32 = (v: number) => {
    view.setUint32(pos, v >>> 0, true);
    pos += 4;
  };
  const writeI32 = (v: number) => {
    view.setInt32(pos, v | 0, true);
    pos += 4;
  };
  const writeU16 = (v: number) => {
    view.setUint16(pos, v & 0xffff, true);
    pos += 2;
  };

  // RIFF header
  writeFourCC('RIFF');
  writeU32(totalFileSize - 8);
  writeFourCC('AVI ');

  // LIST 'hdrl'
  writeFourCC('LIST');
  writeU32(hdrlListSize);
  writeFourCC('hdrl');

  // 'avih' MainAVIHeader (56 bytes payload)
  const avgVideoFrameBytes = Math.ceil(totalVideoChunkBytes / Math.max(1, frameCount));
  writeFourCC('avih');
  writeU32(56);
  writeU32(usPerFrame); // dwMicroSecPerFrame
  writeU32(avgVideoFrameBytes * fps + (hasAudio ? audioRate * 2 : 0)); // dwMaxBytesPerSec
  writeU32(0); // dwPaddingGranularity
  writeU32(0x10); // AVIF_HASINDEX
  writeU32(frameCount); // dwTotalFrames
  writeU32(0); // dwInitialFrames
  writeU32(hasAudio ? 2 : 1); // dwStreams
  writeU32(maxVideoFrameSize); // dwSuggestedBufferSize
  writeU32(width);
  writeU32(height);
  writeU32(0);
  writeU32(0);
  writeU32(0);
  writeU32(0);

  // Stream 0: Cinepak ('cvid') Video LIST 'strl'
  writeFourCC('LIST');
  writeU32(videoStrlSize);
  writeFourCC('strl');

  writeFourCC('strh');
  writeU32(56);
  writeFourCC('vids');
  writeFourCC('cvid');
  writeU32(0);
  writeU16(0);
  writeU16(0);
  writeU32(0);
  writeU32(1); // dwScale
  writeU32(fps); // dwRate
  writeU32(0);
  writeU32(frameCount);
  writeU32(maxVideoFrameSize);
  writeU32(10000); // dwQuality
  writeU32(0);
  writeU16(0);
  writeU16(0);
  writeU16(width);
  writeU16(height);

  // BITMAPINFOHEADER (40 bytes) with biCompression = 'cvid'
  writeFourCC('strf');
  writeU32(40);
  writeU32(40);
  writeI32(width);
  writeI32(height);
  writeU16(1);
  writeU16(24);
  writeFourCC('cvid');
  writeU32(width * height * 3); // biSizeImage
  writeI32(0);
  writeI32(0);
  writeU32(0);
  writeU32(0);

  // Stream 1: Audio LIST 'strl' (16-bit mono PCM 22050 Hz)
  if (hasAudio) {
    writeFourCC('LIST');
    writeU32(audioStrlSize);
    writeFourCC('strl');

    writeFourCC('strh');
    writeU32(56);
    writeFourCC('auds');
    writeU32(0); // fccHandler = 0 (uncompressed PCM)
    writeU32(0);
    writeU16(0);
    writeU16(0);
    writeU32(0);
    writeU32(2); // dwScale = nBlockAlign (2 bytes per sample)
    writeU32(audioRate * 2); // dwRate = nAvgBytesPerSec (44100)
    writeU32(0);
    writeU32(totalPcmSamples); // dwLength in samples
    writeU32(Math.ceil((audioRate * 2) / fps)); // dwSuggestedBufferSize
    writeU32(0xffffffff);
    writeU32(2); // dwSampleSize = 2
    writeU16(0);
    writeU16(0);
    writeU16(0);
    writeU16(0);

    // PCMWAVEFORMAT (16 bytes)
    writeFourCC('strf');
    writeU32(16);
    writeU16(1); // wFormatTag = WAVE_FORMAT_PCM
    writeU16(1); // nChannels = 1
    writeU32(audioRate); // nSamplesPerSec
    writeU32(audioRate * 2); // nAvgBytesPerSec
    writeU16(2); // nBlockAlign
    writeU16(16); // wBitsPerSample
  }

  // LIST 'movi'
  writeFourCC('LIST');
  writeU32(moviListSize);
  const moviListStart = pos; // points to 'movi'
  writeFourCC('movi');

  const idxEntries: {fourCC: string; offset: number; size: number}[] = [];
  for (let f = 0; f < frameCount; f++) {
    const frameBytes = encodedFrames[f];
    idxEntries.push({
      fourCC: '00dc',
      offset: pos - moviListStart,
      size: frameBytes.length,
    });
    writeFourCC('00dc');
    writeU32(frameBytes.length);
    bytes.set(frameBytes, pos);
    pos += frameBytes.length + (frameBytes.length & 1);

    if (hasAudio) {
      const slice = audioSlices[f];
      idxEntries.push({
        fourCC: '01wb',
        offset: pos - moviListStart,
        size: slice.byteLen,
      });
      writeFourCC('01wb');
      writeU32(slice.byteLen);
      bytes.set(
        pcmBytes.subarray(slice.startByte, slice.startByte + slice.byteLen),
        pos
      );
      pos += slice.byteLen + (slice.byteLen & 1);
    }
  }

  // 'idx1' index
  writeFourCC('idx1');
  writeU32(idx1DataSize);
  for (const entry of idxEntries) {
    writeFourCC(entry.fourCC);
    writeU32(0x10); // AVIIF_KEYFRAME
    writeU32(entry.offset);
    writeU32(entry.size);
  }

  return bytes;
}

// ---------------------------------------------------------------------------
// Microsoft Video 1 ('MSVC' / 'CRAM') 16-bit Encoder for AVI
// ---------------------------------------------------------------------------

function rgb888ToRgb555(r: number, g: number, b: number): number {
  const r5 = Math.min(31, (r + 4) >> 3);
  const g5 = Math.min(31, (g + 4) >> 3);
  const b5 = Math.min(31, (b + 4) >> 3);
  return (r5 << 10) | (g5 << 5) | b5;
}

function rgb555ToRgb888(c: number): [number, number, number] {
  const r5 = (c >> 10) & 31;
  const g5 = (c >> 5) & 31;
  const b5 = c & 31;
  return [
    (r5 << 3) | (r5 >> 2),
    (g5 << 3) | (g5 >> 2),
    (b5 << 3) | (b5 >> 2),
  ];
}

function pickTwoColorEndpoints(
  rs: Uint8Array,
  gs: Uint8Array,
  bs: Uint8Array,
  indices: number[],
  pinZeroIndex: number
): {c1: number; c0: number; maskBits: number; maxErr: number; avgSqErr: number} {
  // Find bounding spread to pick two seed points along dominant axis
  let rMin = 255, gMin = 255, bMin = 255;
  let rMax = 0, gMax = 0, bMax = 0;
  for (let i = 0; i < indices.length; i++) {
    const idx = indices[i];
    if (rs[idx] < rMin) rMin = rs[idx];
    if (rs[idx] > rMax) rMax = rs[idx];
    if (gs[idx] < gMin) gMin = gs[idx];
    if (gs[idx] > gMax) gMax = gs[idx];
    if (bs[idx] < bMin) bMin = bs[idx];
    if (bs[idx] > bMax) bMax = bs[idx];
  }

  const rSpan = rMax - rMin;
  const gSpan = gMax - gMin;
  const bSpan = bMax - bMin;

  // Project onto dominant color channel/diagonal to split into two clusters
  let sumR0 = 0, sumG0 = 0, sumB0 = 0, cnt0 = 0;
  let sumR1 = 0, sumG1 = 0, sumB1 = 0, cnt1 = 0;

  let seedLo = indices[0];
  let seedHi = indices[0];
  let loVal = Infinity;
  let hiVal = -Infinity;
  const wR = rSpan >= gSpan && rSpan >= bSpan ? 2 : 1;
  const wG = gSpan >= rSpan && gSpan >= bSpan ? 2 : 1;
  const wB = bSpan >= rSpan && bSpan >= gSpan ? 2 : 1;

  for (let i = 0; i < indices.length; i++) {
    const idx = indices[i];
    const v = rs[idx] * wR + gs[idx] * wG + bs[idx] * wB;
    if (v < loVal) {
      loVal = v;
      seedLo = idx;
    }
    if (v > hiVal) {
      hiVal = v;
      seedHi = idx;
    }
  }

  // Ensure the pinned corner belongs to the cluster mapped to bit = 0 (colors[1])
  const dPinLo =
    (rs[pinZeroIndex] - rs[seedLo]) ** 2 +
    (gs[pinZeroIndex] - gs[seedLo]) ** 2 +
    (bs[pinZeroIndex] - bs[seedLo]) ** 2;
  const dPinHi =
    (rs[pinZeroIndex] - rs[seedHi]) ** 2 +
    (gs[pinZeroIndex] - gs[seedHi]) ** 2 +
    (bs[pinZeroIndex] - bs[seedHi]) ** 2;

  const seed0 = dPinLo <= dPinHi ? seedLo : seedHi;
  const seed1 = dPinLo <= dPinHi ? seedHi : seedLo;

  for (let i = 0; i < indices.length; i++) {
    const idx = indices[i];
    if (idx === pinZeroIndex) {
      sumR0 += rs[idx];
      sumG0 += gs[idx];
      sumB0 += bs[idx];
      cnt0++;
      continue;
    }
    const d0 =
      (rs[idx] - rs[seed0]) ** 2 +
      (gs[idx] - rs[seed0]) ** 2 +
      (bs[idx] - bs[seed0]) ** 2;
    const d1 =
      (rs[idx] - rs[seed1]) ** 2 +
      (gs[idx] - rs[seed1]) ** 2 +
      (bs[idx] - bs[seed1]) ** 2;
    if (d0 <= d1) {
      sumR0 += rs[idx];
      sumG0 += gs[idx];
      sumB0 += bs[idx];
      cnt0++;
    } else {
      sumR1 += rs[idx];
      sumG1 += gs[idx];
      sumB1 += bs[idx];
      cnt1++;
    }
  }

  const cZero555 =
    cnt0 > 0
      ? rgb888ToRgb555(
          Math.round(sumR0 / cnt0),
          Math.round(sumG0 / cnt0),
          Math.round(sumB0 / cnt0)
        )
      : rgb888ToRgb555(rs[pinZeroIndex], gs[pinZeroIndex], bs[pinZeroIndex]);

  const cOne555 =
    cnt1 > 0
      ? rgb888ToRgb555(
          Math.round(sumR1 / cnt1),
          Math.round(sumG1 / cnt1),
          Math.round(sumB1 / cnt1)
        )
      : cZero555;

  const [zR, zG, zB] = rgb555ToRgb888(cZero555);
  const [oR, oG, oB] = rgb555ToRgb888(cOne555);

  let maskBits = 0;
  let maxErr = 0;
  let sqSum = 0;

  for (let i = 0; i < indices.length; i++) {
    const idx = indices[i];
    const d0 =
      (rs[idx] - zR) ** 2 + (gs[idx] - zG) ** 2 + (bs[idx] - zB) ** 2;
    const d1 =
      (rs[idx] - oR) ** 2 + (gs[idx] - oG) ** 2 + (bs[idx] - oB) ** 2;

    if (idx === pinZeroIndex || d0 <= d1) {
      // bit = 0 -> colors[pairBase + 1] = cZero555
      const err = Math.max(
        Math.abs(rs[idx] - zR),
        Math.abs(gs[idx] - zG),
        Math.abs(bs[idx] - zB)
      );
      if (err > maxErr) maxErr = err;
      sqSum += d0;
    } else {
      // bit = 1 -> colors[pairBase + 0] = cOne555
      maskBits |= 1 << i;
      const err = Math.max(
        Math.abs(rs[idx] - oR),
        Math.abs(gs[idx] - oG),
        Math.abs(bs[idx] - oB)
      );
      if (err > maxErr) maxErr = err;
      sqSum += d1;
    }
  }

  return {
    c1: cOne555 & 0x7fff, // bit = 1 -> colors[0]
    c0: cZero555 & 0x7fff, // bit = 0 -> colors[1]
    maskBits,
    maxErr,
    avgSqErr: sqSum / Math.max(1, indices.length),
  };
}

function encodeMsVideo1Frame(
  imageData: ImageData,
  prevPixels555: Uint16Array | null,
  isKeyframe: boolean
): {bytes: Uint8Array; reconstructed555: Uint16Array} {
  const {width: srcWidth, height: srcHeight, data} = imageData;
  const width = (srcWidth + 3) & ~3;
  const height = (srcHeight + 3) & ~3;
  const blocksX = width >> 2;
  const blocksY = height >> 2;
  const nextFrame555 = new Uint16Array(width * height);
  if (prevPixels555 && !isKeyframe) {
    nextFrame555.set(prevPixels555);
  }

  const out: number[] = [];
  const blockR = new Uint8Array(16);
  const blockG = new Uint8Array(16);
  const blockB = new Uint8Array(16);
  const block555 = new Uint16Array(16);

  const ALL_16 = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15];
  // Quadrant indices inside bottom-to-top 4x4 bit numbering:
  // bit = pixel_y * 4 + pixel_x, where pixel_y = 0 is block's bottom row (sy = py + 3)
  const Q0_BL = [0, 1, 4, 5];     // x=0..1, pixel_y=0..1 -> colors[0], colors[1]
  const Q1_BR = [2, 3, 6, 7];     // x=2..3, pixel_y=0..1 -> colors[2], colors[3]
  const Q2_TL = [8, 9, 12, 13];   // x=0..1, pixel_y=2..3 -> colors[4], colors[5]
  const Q3_TR = [10, 11, 14, 15]; // x=2..3, pixel_y=2..3 -> colors[6], colors[7] (bit 15 = idx 15)

  let skipRun = 0;
  const flushSkips = () => {
    while (skipRun > 0) {
      const chunk = Math.min(1023, skipRun);
      const code = 0x8400 + chunk;
      out.push(code & 0xff, (code >>> 8) & 0xff);
      skipRun -= chunk;
    }
  };

  // MSVideo-1 processes 4x4 blocks bottom-to-top, left-to-right
  for (let by = blocksY - 1; by >= 0; by--) {
    const topY = by * 4;
    for (let bx = 0; bx < blocksX; bx++) {
      const leftX = bx * 4;

      let sumR = 0;
      let sumG = 0;
      let sumB = 0;
      let skipMaxDiff = 0;
      let skipSqSum = 0;

      // Load 16 pixels in MSVideo-1's bottom-to-top block scan order
      for (let py = 0; py < 4; py++) {
        const sy = Math.min(srcHeight - 1, topY + (3 - py));
        const srcRow = sy * srcWidth;
        const dstRow = (topY + (3 - py)) * width;
        for (let px = 0; px < 4; px++) {
          const sx = Math.min(srcWidth - 1, leftX + px);
          const p = (srcRow + sx) * 4;
          const bitIdx = py * 4 + px;
          const r = data[p];
          const g = data[p + 1];
          const b = data[p + 2];
          blockR[bitIdx] = r;
          blockG[bitIdx] = g;
          blockB[bitIdx] = b;
          block555[bitIdx] = rgb888ToRgb555(r, g, b);
          sumR += r;
          sumG += g;
          sumB += b;

          if (prevPixels555 && !isKeyframe) {
            const [pr, pg, pb] = rgb555ToRgb888(prevPixels555[dstRow + leftX + px]);
            const dr = Math.abs(r - pr);
            const dg = Math.abs(g - pg);
            const db = Math.abs(b - pb);
            const md = Math.max(dr, dg, db);
            if (md > skipMaxDiff) skipMaxDiff = md;
            skipSqSum += dr * dr + dg * dg + db * db;
          }
        }
      }

      if (prevPixels555 && !isKeyframe && skipMaxDiff <= 6 && skipSqSum <= 220) {
        skipRun++;
        if (skipRun === 1023) flushSkips();
        continue;
      }

      flushSkips();

      const writeBlockPixels555 = (vals: Uint16Array) => {
        for (let py = 0; py < 4; py++) {
          const dstRow = (topY + (3 - py)) * width;
          for (let px = 0; px < 4; px++) {
            nextFrame555[dstRow + leftX + px] = vals[py * 4 + px];
          }
        }
      };

      // 1) Try 1-color solid fill
      const avg555 = rgb888ToRgb555(
        Math.round(sumR / 16),
        Math.round(sumG / 16),
        Math.round(sumB / 16)
      );
      const [ar, ag, ab] = rgb555ToRgb888(avg555);
      let solidMaxErr = 0;
      for (let i = 0; i < 16; i++) {
        const e = Math.max(
          Math.abs(blockR[i] - ar),
          Math.abs(blockG[i] - ag),
          Math.abs(blockB[i] - ab)
        );
        if (e > solidMaxErr) solidMaxErr = e;
      }

      if (solidMaxErr <= 7) {
        const rec = new Uint16Array(16).fill(avg555);
        writeBlockPixels555(rec);
        // Avoid 0x80..0x87 control range in high byte (use 2-color block if red <= 1)
        if (((avg555 >>> 8) & 0x78) !== 0) {
          const code = 0x8000 | avg555;
          out.push(code & 0xff, (code >>> 8) & 0xff);
        } else {
          out.push(0x01, 0x00);
          out.push(avg555 & 0xff, (avg555 >>> 8) & 0x7f);
          out.push(avg555 & 0xff, (avg555 >>> 8) & 0x7f);
        }
        continue;
      }

      // 2) Try 2-color block (pin pixel 15 to bit=0 so flags < 0x8000)
      const two = pickTwoColorEndpoints(blockR, blockG, blockB, ALL_16, 15);
      if (two.maxErr <= 16 || two.avgSqErr <= 140) {
        let flags2 = two.maskBits & 0x7fff;
        let c0 = two.c1;
        let c1 = two.c0;
        if (flags2 === 0) {
          c0 = c1;
          flags2 = 0x0001;
        }
        const rec = new Uint16Array(16);
        for (let i = 0; i < 16; i++) {
          rec[i] = (flags2 >>> i) & 1 ? c0 : c1;
        }
        writeBlockPixels555(rec);
        out.push(flags2 & 0xff, (flags2 >>> 8) & 0x7f);
        out.push(c0 & 0xff, (c0 >>> 8) & 0x7f); // !(c0 & 0x8000) -> 2-color
        out.push(c1 & 0xff, (c1 >>> 8) & 0x7f);
        continue;
      }

      // 3) 8-color block (four 2x2 quadrants; bit 15 of colors[0] set -> 8-color)
      const q0 = pickTwoColorEndpoints(blockR, blockG, blockB, Q0_BL, 0);
      const q1 = pickTwoColorEndpoints(blockR, blockG, blockB, Q1_BR, 2);
      const q2 = pickTwoColorEndpoints(blockR, blockG, blockB, Q2_TL, 8);
      const q3 = pickTwoColorEndpoints(blockR, blockG, blockB, Q3_TR, 15);

      let flags8 = 0;
      const setQuadrantBits = (indices: number[], localMask: number) => {
        for (let k = 0; k < indices.length; k++) {
          if ((localMask >>> k) & 1) {
            flags8 |= 1 << indices[k];
          }
        }
      };
      setQuadrantBits(Q0_BL, q0.maskBits);
      setQuadrantBits(Q1_BR, q1.maskBits);
      setQuadrantBits(Q2_TL, q2.maskBits);
      setQuadrantBits(Q3_TR, q3.maskBits);
      flags8 &= 0x7fff;

      const colors8 = [q0.c1, q0.c0, q1.c1, q1.c0, q2.c1, q2.c0, q3.c1, q3.c0];
      if (flags8 === 0) {
        colors8[0] = colors8[1];
        flags8 = 0x0001;
      }

      const rec = new Uint16Array(16);
      const fillQ = (indices: number[], colHi: number, colLo: number) => {
        for (const bitIdx of indices) {
          rec[bitIdx] = (flags8 >>> bitIdx) & 1 ? colHi : colLo;
        }
      };
      fillQ(Q0_BL, colors8[0], colors8[1]);
      fillQ(Q1_BR, colors8[2], colors8[3]);
      fillQ(Q2_TL, colors8[4], colors8[5]);
      fillQ(Q3_TR, colors8[6], colors8[7]);
      writeBlockPixels555(rec);

      out.push(flags8 & 0xff, (flags8 >>> 8) & 0x7f);
      const firstFlagged = 0x8000 | (colors8[0] & 0x7fff);
      out.push(firstFlagged & 0xff, (firstFlagged >>> 8) & 0xff);
      for (let c = 1; c < 8; c++) {
        out.push(colors8[c] & 0xff, (colors8[c] >>> 8) & 0x7f);
      }
    }
  }

  flushSkips();
  // Explicit end-of-frame marker expected by MS Video-1 decoders
  out.push(0x00, 0x00);

  return {
    bytes: new Uint8Array(out),
    reconstructed555: nextFrame555,
  };
}

/**
 * Encodes frames using Microsoft Video 1 ('MSVC' / 'CRAM' 16-bit RGB555) and packages them
 * (with optional mono Float32 PCM audio @ 22050 Hz) into a Video for Windows (.avi) file.
 */
export async function encodeMsVideo1VideoForWindowsAvi(
  frames: ImageData[],
  fps: number,
  onProgress?: (pct: number) => void,
  pcmSamples22050?: Float32Array | null
): Promise<Uint8Array> {
  const width = (frames[0].width + 3) & ~3;
  const height = (frames[0].height + 3) & ~3;
  const frameCount = frames.length;
  const usPerFrame = Math.round(1_000_000 / fps);
  const keyframeInterval = Math.max(8, Math.round(fps * 1.5));

  const encodedFrames: Uint8Array[] = [];
  const isKeyframeList: boolean[] = [];
  let prev555: Uint16Array | null = null;
  let maxVideoFrameSize = 1;
  let totalVideoChunkBytes = 0;

  for (let i = 0; i < frameCount; i++) {
    const isKf = i === 0 || i % keyframeInterval === 0;
    const {bytes, reconstructed555} = encodeMsVideo1Frame(
      frames[i],
      prev555,
      isKf
    );
    prev555 = reconstructed555;
    encodedFrames.push(bytes);
    isKeyframeList.push(isKf);
    if (bytes.length > maxVideoFrameSize) {
      maxVideoFrameSize = bytes.length;
    }
    totalVideoChunkBytes += 8 + bytes.length + (bytes.length & 1);
    if (onProgress) {
      onProgress(Math.round(((i + 1) / frameCount) * 100));
    }
    if (i % 3 === 0) {
      await new Promise((r) => setTimeout(r, 0));
    }
  }

  const audioRate = 22050;
  const hasAudio = Boolean(pcmSamples22050 && pcmSamples22050.length > 0);
  const pcmBytes = hasAudio
    ? float32ToInt16LE(pcmSamples22050!)
    : new Uint8Array(0);
  const totalPcmSamples = hasAudio ? pcmSamples22050!.length : 0;

  const audioSlices: {startByte: number; byteLen: number}[] = [];
  let totalAudioChunkBytes = 0;
  if (hasAudio) {
    for (let f = 0; f < frameCount; f++) {
      const s0 = Math.floor((f * totalPcmSamples) / frameCount);
      const s1 = Math.floor(((f + 1) * totalPcmSamples) / frameCount);
      const byteLen = (s1 - s0) * 2;
      audioSlices.push({startByte: s0 * 2, byteLen});
      totalAudioChunkBytes += 8 + byteLen + (byteLen & 1);
    }
  }

  const videoStrlSize = 4 + 64 + 48; // 116 -> total LIST 124
  const audioStrlSize = 4 + 64 + 24; // 92 -> total LIST 100
  const hdrlListSize =
    4 + 64 + (8 + videoStrlSize) + (hasAudio ? 8 + audioStrlSize : 0);
  const moviListSize = 4 + totalVideoChunkBytes + totalAudioChunkBytes;
  const idx1EntryCount = hasAudio ? frameCount * 2 : frameCount;
  const idx1DataSize = idx1EntryCount * 16;
  const totalFileSize =
    12 + (8 + hdrlListSize) + (8 + moviListSize) + (8 + idx1DataSize);

  const buf = new ArrayBuffer(totalFileSize);
  const view = new DataView(buf);
  const bytes = new Uint8Array(buf);
  let pos = 0;

  const writeFourCC = (cc: string) => {
    for (let i = 0; i < 4; i++) bytes[pos++] = cc.charCodeAt(i);
  };
  const writeU32 = (v: number) => {
    view.setUint32(pos, v >>> 0, true);
    pos += 4;
  };
  const writeI32 = (v: number) => {
    view.setInt32(pos, v | 0, true);
    pos += 4;
  };
  const writeU16 = (v: number) => {
    view.setUint16(pos, v & 0xffff, true);
    pos += 2;
  };

  // RIFF header
  writeFourCC('RIFF');
  writeU32(totalFileSize - 8);
  writeFourCC('AVI ');

  // LIST 'hdrl'
  writeFourCC('LIST');
  writeU32(hdrlListSize);
  writeFourCC('hdrl');

  // 'avih' MainAVIHeader (56 bytes payload)
  const avgVideoFrameBytes = Math.ceil(totalVideoChunkBytes / Math.max(1, frameCount));
  writeFourCC('avih');
  writeU32(56);
  writeU32(usPerFrame);
  writeU32(avgVideoFrameBytes * fps + (hasAudio ? audioRate * 2 : 0));
  writeU32(0);
  writeU32(0x10); // AVIF_HASINDEX
  writeU32(frameCount);
  writeU32(0);
  writeU32(hasAudio ? 2 : 1);
  writeU32(maxVideoFrameSize);
  writeU32(width);
  writeU32(height);
  writeU32(0);
  writeU32(0);
  writeU32(0);
  writeU32(0);

  // Stream 0: Microsoft Video 1 ('MSVC' / 'CRAM') LIST 'strl'
  writeFourCC('LIST');
  writeU32(videoStrlSize);
  writeFourCC('strl');

  writeFourCC('strh');
  writeU32(56);
  writeFourCC('vids');
  writeFourCC('MSVC');
  writeU32(0);
  writeU16(0);
  writeU16(0);
  writeU32(0);
  writeU32(1);
  writeU32(fps);
  writeU32(0);
  writeU32(frameCount);
  writeU32(maxVideoFrameSize);
  writeU32(10000);
  writeU32(0);
  writeU16(0);
  writeU16(0);
  writeU16(width);
  writeU16(height);

  // BITMAPINFOHEADER (40 bytes) with 16-bit RGB555 biCompression = 'CRAM'
  writeFourCC('strf');
  writeU32(40);
  writeU32(40);
  writeI32(width);
  writeI32(height);
  writeU16(1);
  writeU16(16);
  writeFourCC('CRAM');
  writeU32(maxVideoFrameSize);
  writeI32(0);
  writeI32(0);
  writeU32(0);
  writeU32(0);

  // Stream 1: Audio LIST 'strl' (16-bit mono PCM 22050 Hz)
  if (hasAudio) {
    writeFourCC('LIST');
    writeU32(audioStrlSize);
    writeFourCC('strl');

    writeFourCC('strh');
    writeU32(56);
    writeFourCC('auds');
    writeU32(0);
    writeU32(0);
    writeU16(0);
    writeU16(0);
    writeU32(0);
    writeU32(2);
    writeU32(audioRate * 2);
    writeU32(0);
    writeU32(totalPcmSamples);
    writeU32(Math.ceil((audioRate * 2) / fps));
    writeU32(0xffffffff);
    writeU32(2);
    writeU16(0);
    writeU16(0);
    writeU16(0);
    writeU16(0);

    writeFourCC('strf');
    writeU32(16);
    writeU16(1);
    writeU16(1);
    writeU32(audioRate);
    writeU32(audioRate * 2);
    writeU16(2);
    writeU16(16);
  }

  // LIST 'movi'
  writeFourCC('LIST');
  writeU32(moviListSize);
  const moviListStart = pos;
  writeFourCC('movi');

  const idxEntries: {fourCC: string; flags: number; offset: number; size: number}[] = [];
  for (let f = 0; f < frameCount; f++) {
    const frameBytes = encodedFrames[f];
    idxEntries.push({
      fourCC: '00dc',
      flags: isKeyframeList[f] ? 0x10 : 0x00,
      offset: pos - moviListStart,
      size: frameBytes.length,
    });
    writeFourCC('00dc');
    writeU32(frameBytes.length);
    bytes.set(frameBytes, pos);
    pos += frameBytes.length + (frameBytes.length & 1);

    if (hasAudio) {
      const slice = audioSlices[f];
      idxEntries.push({
        fourCC: '01wb',
        flags: 0x10,
        offset: pos - moviListStart,
        size: slice.byteLen,
      });
      writeFourCC('01wb');
      writeU32(slice.byteLen);
      bytes.set(
        pcmBytes.subarray(slice.startByte, slice.startByte + slice.byteLen),
        pos
      );
      pos += slice.byteLen + (slice.byteLen & 1);
    }
  }

  // 'idx1' index
  writeFourCC('idx1');
  writeU32(idx1DataSize);
  for (const entry of idxEntries) {
    writeFourCC(entry.fourCC);
    writeU32(entry.flags);
    writeU32(entry.offset);
    writeU32(entry.size);
  }

  return bytes;
}

// ---------------------------------------------------------------------------
// Cinepak ('cvid') Encoder + QuickTime (.mov) Container
// ---------------------------------------------------------------------------

function clampByte(v: number): number {
  return v < 0 ? 0 : v > 255 ? 255 : v | 0;
}

function clampSignedByte(v: number): number {
  return v < -128 ? -128 : v > 127 ? 127 : v | 0;
}

/**
 * Converts RGB to Cinepak's native integer YUV space (matching ffmpeg cinepak.c):
 * R = Y + 2*V, G = Y - U/2 - V, B = Y + 2*U
 */
function rgbToCinepakYuv(
  r: number,
  g: number,
  b: number
): [number, number, number] {
  const y = clampByte(Math.round((2 * r + 4 * g + b) / 7));
  const u = clampSignedByte(Math.round((b - y) / 2));
  const v = clampSignedByte(Math.round((r - y) / 2));
  return [y, u, v];
}

interface CodebookEntry {
  y0: number;
  y1: number;
  y2: number;
  y3: number;
  u: number;
  v: number;
}

/**
 * Builds up to 256 codebook vectors via deterministic reservoir + fast iterative refinement (k-means).
 */
function buildCodebook(
  samples: CodebookEntry[],
  maxEntries: number
): CodebookEntry[] {
  if (samples.length === 0) {
    return [{y0: 250, y1: 250, y2: 250, y3: 250, u: 0, v: 0}];
  }

  // Deduplicate / quantize slightly for fast initial seed spread
  const centroids: CodebookEntry[] = [];
  const step = Math.max(1, Math.floor(samples.length / maxEntries));
  const seen = new Set<string>();

  for (let i = 0; i < samples.length && centroids.length < maxEntries; i += step) {
    const s = samples[i];
    const key = `${s.y0 >> 3},${s.y1 >> 3},${s.y2 >> 3},${s.y3 >> 3},${s.u >> 3},${s.v >> 3}`;
    if (!seen.has(key)) {
      seen.add(key);
      centroids.push({...s});
    }
  }

  // Fill remaining slots if unique buckets < maxEntries and samples remain
  if (centroids.length < maxEntries) {
    for (let i = 0; i < samples.length && centroids.length < maxEntries; i += 3) {
      const s = samples[i];
      const key = `${s.y0 >> 1},${s.y1 >> 1},${s.y2 >> 1},${s.y3 >> 1},${s.u >> 1},${s.v >> 1}`;
      if (!seen.has(key)) {
        seen.add(key);
        centroids.push({...s});
      }
    }
  }

  if (centroids.length === 0) {
    centroids.push({...samples[0]});
  }

  const k = centroids.length;
  // 2 fast k-means refinement iterations on a subsample for crisp color accuracy
  const trainStride = Math.max(1, Math.floor(samples.length / 900));
  const sumY0 = new Float64Array(k);
  const sumY1 = new Float64Array(k);
  const sumY2 = new Float64Array(k);
  const sumY3 = new Float64Array(k);
  const sumU = new Float64Array(k);
  const sumV = new Float64Array(k);
  const counts = new Int32Array(k);

  for (let iter = 0; iter < 2; iter++) {
    sumY0.fill(0);
    sumY1.fill(0);
    sumY2.fill(0);
    sumY3.fill(0);
    sumU.fill(0);
    sumV.fill(0);
    counts.fill(0);

    for (let i = 0; i < samples.length; i += trainStride) {
      const s = samples[i];
      let bestIdx = 0;
      let bestDist = Infinity;
      for (let c = 0; c < k; c++) {
        const ce = centroids[c];
        const dy0 = s.y0 - ce.y0;
        const dy1 = s.y1 - ce.y1;
        const dy2 = s.y2 - ce.y2;
        const dy3 = s.y3 - ce.y3;
        const du = s.u - ce.u;
        const dv = s.v - ce.v;
        const d =
          dy0 * dy0 +
          dy1 * dy1 +
          dy2 * dy2 +
          dy3 * dy3 +
          (du * du + dv * dv) * 3;
        if (d < bestDist) {
          bestDist = d;
          bestIdx = c;
          if (d < 8) break;
        }
      }
      sumY0[bestIdx] += s.y0;
      sumY1[bestIdx] += s.y1;
      sumY2[bestIdx] += s.y2;
      sumY3[bestIdx] += s.y3;
      sumU[bestIdx] += s.u;
      sumV[bestIdx] += s.v;
      counts[bestIdx]++;
    }

    for (let c = 0; c < k; c++) {
      const cnt = counts[c];
      if (cnt > 0) {
        centroids[c].y0 = clampByte(Math.round(sumY0[c] / cnt));
        centroids[c].y1 = clampByte(Math.round(sumY1[c] / cnt));
        centroids[c].y2 = clampByte(Math.round(sumY2[c] / cnt));
        centroids[c].y3 = clampByte(Math.round(sumY3[c] / cnt));
        centroids[c].u = clampSignedByte(Math.round(sumU[c] / cnt));
        centroids[c].v = clampSignedByte(Math.round(sumV[c] / cnt));
      }
    }
  }

  return centroids;
}

function findNearestCodebookEntry(
  s: CodebookEntry,
  codebook: CodebookEntry[]
): {index: number; error: number} {
  let bestIdx = 0;
  let bestDist = Infinity;
  for (let c = 0; c < codebook.length; c++) {
    const ce = codebook[c];
    const dy0 = s.y0 - ce.y0;
    const dy1 = s.y1 - ce.y1;
    const dy2 = s.y2 - ce.y2;
    const dy3 = s.y3 - ce.y3;
    const du = s.u - ce.u;
    const dv = s.v - ce.v;
    const d =
      dy0 * dy0 +
      dy1 * dy1 +
      dy2 * dy2 +
      dy3 * dy3 +
      (du * du + dv * dv) * 3;
    if (d < bestDist) {
      bestDist = d;
      bestIdx = c;
      if (d <= 4) break;
    }
  }
  return {index: bestIdx, error: bestDist};
}

function encodeCinepakFrame(imageData: ImageData): Uint8Array {
  const {width: srcWidth, height: srcHeight, data} = imageData;
  const width = (srcWidth + 3) & ~3;
  const height = (srcHeight + 3) & ~3;

  // Convert full frame to Cinepak YUV planes once (clamping edge pixels when padded to multiple of 4)
  const totalPixels = width * height;
  const yPlane = new Uint8Array(totalPixels);
  const uPlane = new Int8Array(totalPixels);
  const vPlane = new Int8Array(totalPixels);

  for (let py = 0; py < height; py++) {
    const sy = py < srcHeight ? py : srcHeight - 1;
    const rowOff = py * width;
    const srcRowOff = sy * srcWidth;
    for (let px = 0; px < width; px++) {
      const sx = px < srcWidth ? px : srcWidth - 1;
      const p = (srcRowOff + sx) * 4;
      const [y, u, v] = rgbToCinepakYuv(data[p], data[p + 1], data[p + 2]);
      const dstIdx = rowOff + px;
      yPlane[dstIdx] = y;
      uPlane[dstIdx] = u;
      vPlane[dstIdx] = v;
    }
  }

  // Split into horizontal strips of 112px height (480x336 -> 3 strips).
  // Each strip has 120x28 = 3360 blocks (exact multiple of 32) and stays well under 64KB.
  const STRIP_MAX_H = 112;
  const stripChunks: Uint8Array[] = [];

  for (let stripY0 = 0; stripY0 < height; stripY0 += STRIP_MAX_H) {
    const stripY1 = Math.min(height, stripY0 + STRIP_MAX_H);
    const stripH = stripY1 - stripY0;
    const blocksX = width >> 2;
    const blocksY = stripH >> 2;
    const numBlocks = blocksX * blocksY;

    const v1Samples: CodebookEntry[] = new Array(numBlocks);
    const v4Samples: CodebookEntry[] = new Array(numBlocks * 4);
    const v4ErrorHigh = new Uint8Array(numBlocks);

    let bIdx = 0;
    for (let by = 0; by < blocksY; by++) {
      const py = stripY0 + by * 4;
      for (let bx = 0; bx < blocksX; bx++) {
        const px = bx * 4;

        // V1: 4x4 block downsampled into four 2x2 averages
        let y0 = 0, y1 = 0, y2 = 0, y3 = 0, uSum = 0, vSum = 0;
        let qIdx = 0;

        for (let qy = 0; qy < 2; qy++) {
          for (let qx = 0; qx < 2; qx++) {
            const subX = px + qx * 2;
            const subY = py + qy * 2;
            const i0 = subY * width + subX;
            const i1 = i0 + 1;
            const i2 = i0 + width;
            const i3 = i2 + 1;

            const qy0 = yPlane[i0];
            const qy1 = yPlane[i1];
            const qy2 = yPlane[i2];
            const qy3 = yPlane[i3];
            const qu = Math.round((uPlane[i0] + uPlane[i1] + uPlane[i2] + uPlane[i3]) / 4);
            const qv = Math.round((vPlane[i0] + vPlane[i1] + vPlane[i2] + vPlane[i3]) / 4);

            v4Samples[bIdx * 4 + qIdx] = {
              y0: qy0,
              y1: qy1,
              y2: qy2,
              y3: qy3,
              u: qu,
              v: qv,
            };

            const qAvgY = Math.round((qy0 + qy1 + qy2 + qy3) / 4);
            if (qIdx === 0) y0 = qAvgY;
            else if (qIdx === 1) y1 = qAvgY;
            else if (qIdx === 2) y2 = qAvgY;
            else y3 = qAvgY;

            uSum += qu;
            vSum += qv;
            qIdx++;
          }
        }

        v1Samples[bIdx] = {
          y0,
          y1,
          y2,
          y3,
          u: clampSignedByte(Math.round(uSum / 4)),
          v: clampSignedByte(Math.round(vSum / 4)),
        };

        // Measure intra-block detail variance to decide V1 vs V4
        const maxY = Math.max(y0, y1, y2, y3);
        const minY = Math.min(y0, y1, y2, y3);
        let subSpread = 0;
        for (let q = 0; q < 4; q++) {
          const vs = v4Samples[bIdx * 4 + q];
          subSpread = Math.max(
            subSpread,
            Math.abs(vs.y0 - vs.y1),
            Math.abs(vs.y0 - vs.y2),
            Math.abs(vs.y0 - vs.y3)
          );
        }
        if (maxY - minY > 14 || subSpread > 12) {
          v4ErrorHigh[bIdx] = 1;
        }
        bIdx++;
      }
    }

    // Build strip V4 & V1 codebooks (<= 256 entries each)
    const activeV4Samples: CodebookEntry[] = [];
    for (let i = 0; i < numBlocks; i++) {
      if (v4ErrorHigh[i]) {
        activeV4Samples.push(
          v4Samples[i * 4],
          v4Samples[i * 4 + 1],
          v4Samples[i * 4 + 2],
          v4Samples[i * 4 + 3]
        );
      }
    }
    const v4Codebook = buildCodebook(
      activeV4Samples.length > 0 ? activeV4Samples : [v1Samples[0]],
      256
    );
    const v1Codebook = buildCodebook(v1Samples, 256);

    // Encode 0x2000 (V4 codebook chunk)
    const v4ChunkSize = 4 + v4Codebook.length * 6;
    // Encode 0x2200 (V1 codebook chunk)
    const v1ChunkSize = 4 + v1Codebook.length * 6;

    // Encode 0x3000 (V1/V4 intra-coded blocks chunk)
    const dataPayloads: number[] = [];
    for (let start = 0; start < numBlocks; start += 32) {
      let mask = 0;
      const chunkBytes: number[] = [];
      const count = Math.min(32, numBlocks - start);
      for (let bit = 0; bit < count; bit++) {
        const bi = start + bit;
        if (v4ErrorHigh[bi]) {
          mask |= 1 << (31 - bit);
          for (let q = 0; q < 4; q++) {
            chunkBytes.push(
              findNearestCodebookEntry(v4Samples[bi * 4 + q], v4Codebook).index
            );
          }
        } else {
          chunkBytes.push(
            findNearestCodebookEntry(v1Samples[bi], v1Codebook).index
          );
        }
      }
      dataPayloads.push(
        (mask >>> 24) & 0xff,
        (mask >>> 16) & 0xff,
        (mask >>> 8) & 0xff,
        mask & 0xff,
        ...chunkBytes
      );
    }

    const vDataChunkSize = 4 + dataPayloads.length;
    const stripSize = 12 + v4ChunkSize + v1ChunkSize + vDataChunkSize;

    const strip = new Uint8Array(stripSize);
    const sv = new DataView(strip.buffer);

    // 12-byte Strip Header using relative coordinates (y0=0, y1=stripH)
    // compatible with classic Apple 68k QuickTime 'cvid' and FFmpeg
    strip[0] = 0x10; // Intra strip
    strip[1] = (stripSize >>> 16) & 0xff;
    strip[2] = (stripSize >>> 8) & 0xff;
    strip[3] = stripSize & 0xff;
    sv.setUint16(4, 0, false); // y0 = 0 (relative to previous strip)
    sv.setUint16(6, 0, false); // x0 = 0
    sv.setUint16(8, stripH, false); // strip height
    sv.setUint16(10, width, false); // x1 = frame width

    let p = 12;
    // Write 0x2000 V4 codebook
    sv.setUint16(p, 0x2000, false);
    sv.setUint16(p + 2, v4ChunkSize, false);
    p += 4;
    for (const e of v4Codebook) {
      strip[p++] = e.y0;
      strip[p++] = e.y1;
      strip[p++] = e.y2;
      strip[p++] = e.y3;
      strip[p++] = e.u & 0xff;
      strip[p++] = e.v & 0xff;
    }

    // Write 0x2200 V1 codebook
    sv.setUint16(p, 0x2200, false);
    sv.setUint16(p + 2, v1ChunkSize, false);
    p += 4;
    for (const e of v1Codebook) {
      strip[p++] = e.y0;
      strip[p++] = e.y1;
      strip[p++] = e.y2;
      strip[p++] = e.y3;
      strip[p++] = e.u & 0xff;
      strip[p++] = e.v & 0xff;
    }

    // Write 0x3000 vector indices
    sv.setUint16(p, 0x3000, false);
    sv.setUint16(p + 2, vDataChunkSize, false);
    p += 4;
    strip.set(dataPayloads, p);

    stripChunks.push(strip);
  }

  let stripsTotal = 0;
  for (const sc of stripChunks) stripsTotal += sc.length;
  const frameSize = 10 + stripsTotal;

  const frame = new Uint8Array(frameSize);
  const fv = new DataView(frame.buffer);
  frame[0] = 0x00; // Keyframe flags
  frame[1] = (frameSize >>> 16) & 0xff;
  frame[2] = (frameSize >>> 8) & 0xff;
  frame[3] = frameSize & 0xff;
  fv.setUint16(4, width, false);
  fv.setUint16(6, height, false);
  fv.setUint16(8, stripChunks.length, false);

  let offset = 10;
  for (const sc of stripChunks) {
    frame.set(sc, offset);
    offset += sc.length;
  }

  return frame;
}

class MovAtomWriter {
  private chunks: Uint8Array[] = [];
  private totalLength = 0;

  writeBytes(arr: Uint8Array): void {
    this.chunks.push(arr);
    this.totalLength += arr.length;
  }

  writeFourCC(cc: string): void {
    const b = new Uint8Array(4);
    for (let i = 0; i < 4; i++) b[i] = cc.charCodeAt(i);
    this.writeBytes(b);
  }

  writeU32(v: number): void {
    const b = new Uint8Array(4);
    new DataView(b.buffer).setUint32(0, v >>> 0, false);
    this.writeBytes(b);
  }

  writeU16(v: number): void {
    const b = new Uint8Array(2);
    new DataView(b.buffer).setUint16(0, v & 0xffff, false);
    this.writeBytes(b);
  }

  writeI16(v: number): void {
    const b = new Uint8Array(2);
    new DataView(b.buffer).setInt16(0, v, false);
    this.writeBytes(b);
  }

  writeZeros(count: number): void {
    this.writeBytes(new Uint8Array(count));
  }

  writePascalString(str: string, totalBytes: number): void {
    const b = new Uint8Array(totalBytes);
    const len = Math.min(str.length, totalBytes - 1);
    b[0] = len;
    for (let i = 0; i < len; i++) b[i + 1] = str.charCodeAt(i);
    this.writeBytes(b);
  }

  toUint8Array(): Uint8Array {
    const out = new Uint8Array(this.totalLength);
    let pos = 0;
    for (const c of this.chunks) {
      out.set(c, pos);
      pos += c.length;
    }
    return out;
  }

  static box(type: string, build: (w: MovAtomWriter) => void): Uint8Array {
    const body = new MovAtomWriter();
    build(body);
    const bodyBytes = body.toUint8Array();
    const wrapper = new MovAtomWriter();
    wrapper.writeU32(8 + bodyBytes.length);
    wrapper.writeFourCC(type);
    wrapper.writeBytes(bodyBytes);
    return wrapper.toUint8Array();
  }
}

function imageDataToRawRgb24(img: ImageData): Uint8Array {
  const {width, height, data} = img;
  const out = new Uint8Array(width * height * 3);
  let src = 0;
  let dst = 0;
  const total = width * height;
  for (let i = 0; i < total; i++) {
    out[dst++] = data[src++];
    out[dst++] = data[src++];
    out[dst++] = data[src++];
    src++;
  }
  return out;
}

/**
 * Encodes one 24-bit RGB frame in Apple QuickTime Animation ('rle ') format,
 * matching FFmpeg's qtrle_decode_24bpp / Apple QuickTime 24-bit RLE spec.
 */
function encodeQuickTimeAnimationFrame(
  rgb: Uint8Array,
  prevRgb: Uint8Array | null,
  width: number,
  height: number,
  isKeyframe: boolean
): Uint8Array {
  const rowStride = width * 3;
  let startLine = 0;
  let linesToChange = height;

  if (!isKeyframe && prevRgb) {
    let firstChanged = -1;
    let lastChanged = -1;
    for (let y = 0; y < height; y++) {
      const off = y * rowStride;
      let diff = false;
      for (let i = 0; i < rowStride; i++) {
        if (rgb[off + i] !== prevRgb[off + i]) {
          diff = true;
          break;
        }
      }
      if (diff) {
        if (firstChanged === -1) firstChanged = y;
        lastChanged = y;
      }
    }
    if (firstChanged === -1) {
      startLine = 0;
      linesToChange = 0;
    } else {
      startLine = firstChanged;
      linesToChange = lastChanged - firstChanged + 1;
    }
  }

  const out: number[] = [0, 0, 0, 0]; // Chunk size placeholder (filled at end)
  if (isKeyframe) {
    out.push(0x00, 0x00); // Full frame update from line 0
  } else {
    out.push(0x00, 0x08); // Partial line-range header
    out.push((startLine >>> 8) & 0xff, startLine & 0xff);
    out.push(0x00, 0x00);
    out.push((linesToChange >>> 8) & 0xff, linesToChange & 0xff);
    out.push(0x00, 0x00);
  }

  const pixEq = (a: Uint8Array, offA: number, b: Uint8Array, offB: number) =>
    a[offA] === b[offB] &&
    a[offA + 1] === b[offB + 1] &&
    a[offA + 2] === b[offB + 2];

  for (let y = startLine; y < startLine + linesToChange; y++) {
    const rowOff = y * rowStride;
    let x = 0;

    if (!isKeyframe && prevRgb) {
      // Check if entire line matches previous frame
      let anyDiff = false;
      for (let px = 0; px < width; px++) {
        const p = rowOff + px * 3;
        if (!pixEq(rgb, p, prevRgb, p)) {
          anyDiff = true;
          break;
        }
      }
      if (!anyDiff) {
        out.push(0x01, 0xff);
        continue;
      }

      let leadSkip = 0;
      while (leadSkip < 254 && x + leadSkip < width) {
        const p = rowOff + (x + leadSkip) * 3;
        if (!pixEq(rgb, p, prevRgb, p)) break;
        leadSkip++;
      }
      out.push((1 + leadSkip) & 0xff);
      x += leadSkip;
    } else {
      out.push(0x01); // skip_code = 1 -> start at x = 0
    }

    while (x < width) {
      // Skip middle unchanged runs on delta frames
      if (!isKeyframe && prevRgb) {
        const p0 = rowOff + x * 3;
        if (pixEq(rgb, p0, prevRgb, p0)) {
          // Check if rest of line is unchanged
          let tailSame = true;
          for (let tx = x + 1; tx < width; tx++) {
            const tp = rowOff + tx * 3;
            if (!pixEq(rgb, tp, prevRgb, tp)) {
              tailSame = false;
              break;
            }
          }
          if (tailSame) break;

          let skipLen = 1;
          while (skipLen < 254 && x + skipLen < width) {
            const sp = rowOff + (x + skipLen) * 3;
            if (!pixEq(rgb, sp, prevRgb, sp)) break;
            skipLen++;
          }
          if (skipLen >= 3) {
            out.push(0x00, (1 + skipLen) & 0xff);
            x += skipLen;
            continue;
          }
        }
      }

      // Measure repeated pixel run
      const curOff = rowOff + x * 3;
      let runLen = 1;
      while (runLen < 128 && x + runLen < width) {
        const np = rowOff + (x + runLen) * 3;
        if (!pixEq(rgb, curOff, rgb, np)) break;
        runLen++;
      }
      if (runLen >= 2) {
        out.push((-runLen) & 0xff, rgb[curOff], rgb[curOff + 1], rgb[curOff + 2]);
        x += runLen;
        continue;
      }

      // Collect literal run up to 127 pixels
      let litLen = 1;
      while (litLen < 127 && x + litLen < width) {
        const lp = rowOff + (x + litLen) * 3;
        // Stop literal if a repeat of >= 3 starts here
        if (
          x + litLen + 2 < width &&
          pixEq(rgb, lp, rgb, lp + 3) &&
          pixEq(rgb, lp, rgb, lp + 6)
        ) {
          break;
        }
        // Or if an unchanged delta skip run of >= 4 starts here
        if (
          !isKeyframe &&
          prevRgb &&
          x + litLen + 3 < width &&
          pixEq(rgb, lp, prevRgb, lp) &&
          pixEq(rgb, lp + 3, prevRgb, lp + 3) &&
          pixEq(rgb, lp + 6, prevRgb, lp + 6) &&
          pixEq(rgb, lp + 9, prevRgb, lp + 9)
        ) {
          break;
        }
        litLen++;
      }

      out.push(litLen & 0x7f);
      for (let k = 0; k < litLen; k++) {
        const kp = rowOff + (x + k) * 3;
        out.push(rgb[kp], rgb[kp + 1], rgb[kp + 2]);
      }
      x += litLen;
    }

    out.push(0xff); // End of line (rle_code = -1)
  }

  const bytes = new Uint8Array(out);
  new DataView(bytes.buffer).setUint32(0, bytes.length, false);
  return bytes;
}

const MOV_CODEC_DESCRIPTIONS: Record<
  MovCodecId,
  {fourCC: string; compressorName: string; depth: number}
> = {
  cinepak: {fourCC: 'cvid', compressorName: 'Cinepak', depth: 24},
  rle: {fourCC: 'rle ', compressorName: 'Animation', depth: 24},
  jpeg: {fourCC: 'jpeg', compressorName: 'Photo - JPEG', depth: 24},
  png: {fourCC: 'png ', compressorName: 'PNG', depth: 24},
  raw: {fourCC: 'raw ', compressorName: 'None', depth: 24},
  hevc: {fourCC: 'hvc1', compressorName: 'HEVC', depth: 24},
};

/**
 * Encodes frames into a QuickTime (.mov) movie using the selected codec
 * ('cvid' Cinepak, 'rle ' Apple Animation, 'jpeg' Photo-JPEG, 'png ' PNG, or 'raw ' Uncompressed RGB)
 * with optional 16-bit big-endian ('twos') PCM audio track.
 */
export async function encodeQuickTimeMov(
  frames: ImageData[],
  fps: number,
  codec: MovCodecId = 'cinepak',
  onProgress?: (pct: number) => void,
  pcmSamples22050?: Float32Array | null,
  jpegQuality = 0.92
): Promise<Uint8Array> {
  const width =
    codec === 'cinepak' ? (frames[0].width + 3) & ~3 : frames[0].width;
  const height =
    codec === 'cinepak' ? (frames[0].height + 3) & ~3 : frames[0].height;
  const timeScale = 600;
  const sampleDuration = Math.round(timeScale / fps);
  const totalDuration = sampleDuration * frames.length;
  const codecDesc =
    MOV_CODEC_DESCRIPTIONS[codec] ?? MOV_CODEC_DESCRIPTIONS.cinepak;

  const encodedFrames: Uint8Array[] = [];
  const syncSamples: number[] = [];

  if (codec === 'cinepak') {
    for (let i = 0; i < frames.length; i++) {
      encodedFrames.push(encodeCinepakFrame(frames[i]));
      syncSamples.push(i + 1);
      onProgress?.(Math.round(((i + 1) / frames.length) * 100));
      if (i % 3 === 0) await new Promise((r) => setTimeout(r, 0));
    }
  } else if (codec === 'rle') {
    const keyframeInterval = Math.max(8, Math.round(fps * 1.5));
    let prevRgb: Uint8Array | null = null;
    for (let i = 0; i < frames.length; i++) {
      const rgb = imageDataToRawRgb24(frames[i]);
      const isKf = i === 0 || i % keyframeInterval === 0;
      encodedFrames.push(
        encodeQuickTimeAnimationFrame(rgb, prevRgb, width, height, isKf)
      );
      if (isKf) syncSamples.push(i + 1);
      prevRgb = rgb;
      onProgress?.(Math.round(((i + 1) / frames.length) * 100));
      if (i % 4 === 0) await new Promise((r) => setTimeout(r, 0));
    }
  } else if (codec === 'raw') {
    for (let i = 0; i < frames.length; i++) {
      encodedFrames.push(imageDataToRawRgb24(frames[i]));
      syncSamples.push(i + 1);
      onProgress?.(Math.round(((i + 1) / frames.length) * 100));
      if (i % 4 === 0) await new Promise((r) => setTimeout(r, 0));
    }
  } else {
    // 'jpeg' (Photo-JPEG) or 'png' (Apple PNG) via canvas encoder
    const mime = codec === 'jpeg' ? 'image/jpeg' : 'image/png';
    const scratch = document.createElement('canvas');
    scratch.width = width;
    scratch.height = height;
    const sCtx = scratch.getContext('2d');
    for (let i = 0; i < frames.length; i++) {
      if (sCtx) {
        sCtx.putImageData(frames[i], 0, 0);
        const blob = await new Promise<Blob | null>((resolve) =>
          scratch.toBlob(
            resolve,
            mime,
            codec === 'jpeg' ? jpegQuality : undefined
          )
        );
        encodedFrames.push(
          blob ? new Uint8Array(await blob.arrayBuffer()) : new Uint8Array(0)
        );
      } else {
        encodedFrames.push(new Uint8Array(0));
      }
      syncSamples.push(i + 1);
      onProgress?.(Math.round(((i + 1) / frames.length) * 100));
      if (i % 3 === 0) await new Promise((r) => setTimeout(r, 0));
    }
  }

  const audioRate = 22050;
  const hasAudio = Boolean(pcmSamples22050 && pcmSamples22050.length > 0);
  const totalPcmSamples = hasAudio ? pcmSamples22050!.length : 0;
  const audioPcmBE = hasAudio
    ? float32ToInt16BE(pcmSamples22050!)
    : new Uint8Array(0);
  const audioDuration600 = hasAudio
    ? Math.max(totalDuration, Math.round((totalPcmSamples / audioRate) * timeScale))
    : totalDuration;
  const movieDuration = Math.max(totalDuration, audioDuration600);

  // Split audio cleanly into 1 chunk per video frame for smooth interleaved playback
  const audioChunks: {data: Uint8Array; sampleCount: number}[] = [];
  if (hasAudio) {
    for (let f = 0; f < encodedFrames.length; f++) {
      const s0 = Math.floor((f * totalPcmSamples) / encodedFrames.length);
      const s1 = Math.floor(((f + 1) * totalPcmSamples) / encodedFrames.length);
      const sampleCount = s1 - s0;
      if (sampleCount > 0) {
        audioChunks.push({
          data: audioPcmBE.subarray(s0 * 2, s1 * 2),
          sampleCount,
        });
      }
    }
  }

  const mdatBox = MovAtomWriter.box('mdat', (w) => {
    for (let i = 0; i < encodedFrames.length; i++) {
      w.writeBytes(encodedFrames[i]);
      if (hasAudio && i < audioChunks.length) {
        w.writeBytes(audioChunks[i].data);
      }
    }
  });

  const wideBox = new Uint8Array([
    0x00, 0x00, 0x00, 0x08,
    0x77, 0x69, 0x64, 0x65, // 'wide'
  ]);

  const identityMatrix = (w: MovAtomWriter) => {
    w.writeU32(0x00010000);
    w.writeU32(0);
    w.writeU32(0);
    w.writeU32(0);
    w.writeU32(0x00010000);
    w.writeU32(0);
    w.writeU32(0);
    w.writeU32(0);
    w.writeU32(0x40000000);
  };

  // Precompute stsc runs for audio chunks
  const audioStscEntries: {firstChunk: number; samplesPerChunk: number}[] = [];
  if (audioChunks.length > 0) {
    let prevCount = -1;
    for (let i = 0; i < audioChunks.length; i++) {
      const c = audioChunks[i].sampleCount;
      if (c !== prevCount) {
        audioStscEntries.push({firstChunk: i + 1, samplesPerChunk: c});
        prevCount = c;
      }
    }
  }

  const buildMoov = (videoOffsets: number[], audioOffsets: number[]) =>
    MovAtomWriter.box('moov', (moov) => {
      moov.writeBytes(
        MovAtomWriter.box('mvhd', (w) => {
          w.writeU32(0); // version + flags
          w.writeU32(0); // creation time
          w.writeU32(0); // modification time
          w.writeU32(timeScale);
          w.writeU32(movieDuration);
          w.writeU32(0x00010000); // preferred rate 1.0
          w.writeU16(0x0100); // preferred volume 1.0
          w.writeZeros(10);
          identityMatrix(w);
          w.writeZeros(24);
          w.writeU32(hasAudio && audioChunks.length > 0 ? 3 : 2); // next track ID
        })
      );

      // Track 1: Video ('cvid')
      moov.writeBytes(
        MovAtomWriter.box('trak', (trak) => {
          trak.writeBytes(
            MovAtomWriter.box('tkhd', (w) => {
              w.writeU32(0x0000000f); // enabled, in movie, in preview, in poster
              w.writeU32(0);
              w.writeU32(0);
              w.writeU32(1); // track ID
              w.writeU32(0);
              w.writeU32(totalDuration);
              w.writeZeros(8);
              w.writeU16(0);
              w.writeU16(0);
              w.writeU16(0);
              w.writeU16(0);
              identityMatrix(w);
              w.writeU32(width << 16);
              w.writeU32(height << 16);
            })
          );

          trak.writeBytes(
            MovAtomWriter.box('edts', (edts) => {
              edts.writeBytes(
                MovAtomWriter.box('elst', (w) => {
                  w.writeU32(0); // version + flags
                  w.writeU32(1); // 1 edit entry
                  w.writeU32(totalDuration); // segment duration
                  w.writeU32(0); // media time
                  w.writeU32(0x00010000); // media rate 1.0
                })
              );
            })
          );

          trak.writeBytes(
            MovAtomWriter.box('mdia', (mdia) => {
              mdia.writeBytes(
                MovAtomWriter.box('mdhd', (w) => {
                  w.writeU32(0);
                  w.writeU32(0);
                  w.writeU32(0);
                  w.writeU32(timeScale);
                  w.writeU32(totalDuration);
                  w.writeU16(0);
                  w.writeU16(0);
                })
              );

              // 4-byte aligned hdlr Pascal string for classic 68k QuickTime
              mdia.writeBytes(
                MovAtomWriter.box('hdlr', (w) => {
                  w.writeU32(0);
                  w.writeFourCC('mhlr');
                  w.writeFourCC('vide');
                  w.writeFourCC('appl');
                  w.writeU32(0);
                  w.writeU32(0);
                  w.writePascalString('Apple Video Media Handler', 28);
                })
              );

              mdia.writeBytes(
                MovAtomWriter.box('minf', (minf) => {
                  minf.writeBytes(
                    MovAtomWriter.box('vmhd', (w) => {
                      w.writeU32(0x00000001);
                      w.writeU16(0);
                      w.writeU16(0x8000);
                      w.writeU16(0x8000);
                      w.writeU16(0x8000);
                    })
                  );

                  minf.writeBytes(
                    MovAtomWriter.box('hdlr', (w) => {
                      w.writeU32(0);
                      w.writeFourCC('dhlr');
                      w.writeFourCC('alis');
                      w.writeFourCC('appl');
                      w.writeU32(0);
                      w.writeU32(0);
                      w.writePascalString('Apple Alias Data Handler', 28);
                    })
                  );

                  minf.writeBytes(
                    MovAtomWriter.box('dinf', (dinf) => {
                      dinf.writeBytes(
                        MovAtomWriter.box('dref', (w) => {
                          w.writeU32(0);
                          w.writeU32(1);
                          w.writeBytes(
                            MovAtomWriter.box('alis', (a) => {
                              a.writeU32(0x00000001);
                            })
                          );
                        })
                      );
                    })
                  );

                  minf.writeBytes(
                    MovAtomWriter.box('stbl', (stbl) => {
                      stbl.writeBytes(
                        MovAtomWriter.box('stsd', (w) => {
                          w.writeU32(0);
                          w.writeU32(1);
                          w.writeBytes(
                            MovAtomWriter.box(codecDesc.fourCC, (c) => {
                              c.writeZeros(6);
                              c.writeU16(1);
                              c.writeU16(0);
                              c.writeU16(0);
                              c.writeFourCC('appl');
                              c.writeU32(512);
                              c.writeU32(512);
                              c.writeU16(width);
                              c.writeU16(height);
                              c.writeU32(0x00480000);
                              c.writeU32(0x00480000);
                              c.writeU32(0);
                              c.writeU16(1);
                              c.writePascalString(codecDesc.compressorName, 32);
                              c.writeU16(codecDesc.depth);
                              c.writeI16(-1);
                            })
                          );
                        })
                      );

                      stbl.writeBytes(
                        MovAtomWriter.box('stts', (w) => {
                          w.writeU32(0);
                          w.writeU32(1);
                          w.writeU32(encodedFrames.length);
                          w.writeU32(sampleDuration);
                        })
                      );

                      stbl.writeBytes(
                        MovAtomWriter.box('stss', (w) => {
                          w.writeU32(0);
                          w.writeU32(syncSamples.length);
                          for (const sampleIdx of syncSamples) {
                            w.writeU32(sampleIdx);
                          }
                        })
                      );

                      stbl.writeBytes(
                        MovAtomWriter.box('stsc', (w) => {
                          w.writeU32(0);
                          w.writeU32(1);
                          w.writeU32(1);
                          w.writeU32(1);
                          w.writeU32(1);
                        })
                      );

                      stbl.writeBytes(
                        MovAtomWriter.box('stsz', (w) => {
                          w.writeU32(0);
                          w.writeU32(0);
                          w.writeU32(encodedFrames.length);
                          for (const ef of encodedFrames) w.writeU32(ef.length);
                        })
                      );

                      stbl.writeBytes(
                        MovAtomWriter.box('stco', (w) => {
                          w.writeU32(0);
                          w.writeU32(videoOffsets.length);
                          for (const off of videoOffsets) w.writeU32(off);
                        })
                      );
                    })
                  );
                })
              );
            })
          );
        })
      );

      // Track 2: Sound ('twos' 16-bit big-endian mono PCM 22050 Hz)
      if (hasAudio && audioChunks.length > 0) {
        moov.writeBytes(
          MovAtomWriter.box('trak', (trak) => {
            trak.writeBytes(
              MovAtomWriter.box('tkhd', (w) => {
                w.writeU32(0x0000000f);
                w.writeU32(0);
                w.writeU32(0);
                w.writeU32(2); // track ID = 2
                w.writeU32(0);
                w.writeU32(audioDuration600);
                w.writeZeros(8);
                w.writeU16(0);
                w.writeU16(0);
                w.writeU16(0x0100); // volume 1.0
                w.writeU16(0);
                identityMatrix(w);
                w.writeU32(0);
                w.writeU32(0);
              })
            );

            trak.writeBytes(
              MovAtomWriter.box('edts', (edts) => {
                edts.writeBytes(
                  MovAtomWriter.box('elst', (w) => {
                    w.writeU32(0);
                    w.writeU32(1);
                    w.writeU32(audioDuration600);
                    w.writeU32(0);
                    w.writeU32(0x00010000);
                  })
                );
              })
            );

            trak.writeBytes(
              MovAtomWriter.box('mdia', (mdia) => {
                mdia.writeBytes(
                  MovAtomWriter.box('mdhd', (w) => {
                    w.writeU32(0);
                    w.writeU32(0);
                    w.writeU32(0);
                    w.writeU32(audioRate);
                    w.writeU32(totalPcmSamples);
                    w.writeU16(0);
                    w.writeU16(0);
                  })
                );

                mdia.writeBytes(
                  MovAtomWriter.box('hdlr', (w) => {
                    w.writeU32(0);
                    w.writeFourCC('mhlr');
                    w.writeFourCC('soun');
                    w.writeFourCC('appl');
                    w.writeU32(0);
                    w.writeU32(0);
                    w.writePascalString('Apple Sound Media Handler', 28);
                  })
                );

                mdia.writeBytes(
                  MovAtomWriter.box('minf', (minf) => {
                    minf.writeBytes(
                      MovAtomWriter.box('smhd', (w) => {
                        w.writeU32(0);
                        w.writeU16(0);
                        w.writeU16(0);
                      })
                    );

                    minf.writeBytes(
                      MovAtomWriter.box('hdlr', (w) => {
                        w.writeU32(0);
                        w.writeFourCC('dhlr');
                        w.writeFourCC('alis');
                        w.writeFourCC('appl');
                        w.writeU32(0);
                        w.writeU32(0);
                        w.writePascalString('Apple Alias Data Handler', 28);
                      })
                    );

                    minf.writeBytes(
                      MovAtomWriter.box('dinf', (dinf) => {
                        dinf.writeBytes(
                          MovAtomWriter.box('dref', (w) => {
                            w.writeU32(0);
                            w.writeU32(1);
                            w.writeBytes(
                              MovAtomWriter.box('alis', (a) => {
                                a.writeU32(0x00000001);
                              })
                            );
                          })
                        );
                      })
                    );

                    minf.writeBytes(
                      MovAtomWriter.box('stbl', (stbl) => {
                        // SoundDescription v0 ('twos')
                        stbl.writeBytes(
                          MovAtomWriter.box('stsd', (w) => {
                            w.writeU32(0);
                            w.writeU32(1);
                            w.writeBytes(
                              MovAtomWriter.box('twos', (s) => {
                                s.writeZeros(6);
                                s.writeU16(1); // data ref index
                                s.writeU16(0); // version = 0
                                s.writeU16(0); // revision
                                s.writeU32(0); // vendor
                                s.writeU16(1); // channels = 1
                                s.writeU16(16); // sampleSize = 16 bits
                                s.writeI16(0); // compressionId = 0
                                s.writeU16(0); // packetSize = 0
                                s.writeU32((audioRate & 0xffff) << 16);
                              })
                            );
                          })
                        );

                        stbl.writeBytes(
                          MovAtomWriter.box('stts', (w) => {
                            w.writeU32(0);
                            w.writeU32(1);
                            w.writeU32(totalPcmSamples);
                            w.writeU32(1);
                          })
                        );

                        stbl.writeBytes(
                          MovAtomWriter.box('stsc', (w) => {
                            w.writeU32(0);
                            w.writeU32(audioStscEntries.length);
                            for (const e of audioStscEntries) {
                              w.writeU32(e.firstChunk);
                              w.writeU32(e.samplesPerChunk);
                              w.writeU32(1);
                            }
                          })
                        );

                        // Constant sampleSize = 2 bytes -> empty size table
                        stbl.writeBytes(
                          MovAtomWriter.box('stsz', (w) => {
                            w.writeU32(0);
                            w.writeU32(2); // 2 bytes per mono 16-bit PCM sample
                            w.writeU32(totalPcmSamples);
                          })
                        );

                        stbl.writeBytes(
                          MovAtomWriter.box('stco', (w) => {
                            w.writeU32(0);
                            w.writeU32(audioOffsets.length);
                            for (const off of audioOffsets) w.writeU32(off);
                          })
                        );
                      })
                    );
                  })
                );
              })
            );
          })
        );
      }
    });

  // Measure moov size first, then compute exact mdat offsets (moov -> wide -> mdat)
  const dummyVideoOffsets = new Array<number>(encodedFrames.length).fill(0);
  const dummyAudioOffsets = new Array<number>(audioChunks.length).fill(0);
  const moovSize = buildMoov(dummyVideoOffsets, dummyAudioOffsets).length;
  const mdatPayloadStart = moovSize + wideBox.length + 8;

  const videoOffsets: number[] = [];
  const audioOffsets: number[] = [];
  let cursor = mdatPayloadStart;
  for (let i = 0; i < encodedFrames.length; i++) {
    videoOffsets.push(cursor);
    cursor += encodedFrames[i].length;
    if (hasAudio && i < audioChunks.length) {
      audioOffsets.push(cursor);
      cursor += audioChunks[i].data.length;
    }
  }

  const moovBox = buildMoov(videoOffsets, audioOffsets);

  const out = new MovAtomWriter();
  out.writeBytes(moovBox);
  out.writeBytes(wideBox);
  out.writeBytes(mdatBox);
  return out.toUint8Array();
}

export async function encodeCinepakQuickTimeMov(
  frames: ImageData[],
  fps: number,
  onProgress?: (pct: number) => void,
  pcmSamples22050?: Float32Array | null
): Promise<Uint8Array> {
  return encodeQuickTimeMov(frames, fps, 'cinepak', onProgress, pcmSamples22050);
}

export interface VideoBackgroundRenderConfig {
  deskBgHex: string;
  mallImageUrl?: string | null;
  mallBlurPx?: number;
  mallDimPct?: number;
}

export function drawVideoBackdropToContext(
  ctx: CanvasRenderingContext2D,
  targetW: number,
  targetH: number,
  bg: VideoBackgroundRenderConfig,
  loadedImage?: HTMLImageElement | null
): void {
  ctx.save();
  ctx.fillStyle = bg.deskBgHex || '#E8E1D3';
  ctx.fillRect(0, 0, targetW, targetH);

  if (loadedImage && loadedImage.naturalWidth > 0 && loadedImage.naturalHeight > 0) {
    const imgW = loadedImage.naturalWidth;
    const imgH = loadedImage.naturalHeight;
    const scale = Math.max(targetW / imgW, targetH / imgH) * 1.05;
    const drawW = imgW * scale;
    const drawH = imgH * scale;
    const drawX = (targetW - drawW) * 0.5;
    const drawY = (targetH - drawH) * 0.5;

    const scaledBlur = Math.max(
      0,
      ((bg.mallBlurPx ?? 0) * targetW) / 1200
    );
    if (scaledBlur >= 0.25 && 'filter' in ctx) {
      ctx.filter = `blur(${scaledBlur.toFixed(2)}px)`;
    }
    ctx.drawImage(loadedImage, drawX, drawY, drawW, drawH);
    ctx.filter = 'none';

    const dimAlpha = Math.max(0, Math.min(0.8, (bg.mallDimPct ?? 20) / 100));
    if (dimAlpha > 0) {
      ctx.fillStyle = `rgba(18, 14, 10, ${dimAlpha})`;
      ctx.fillRect(0, 0, targetW, targetH);
    }
  } else {
    // Subtle studio desk radial shading around the sheet
    const glow = ctx.createRadialGradient(
      targetW * 0.25,
      targetH * 0.2,
      0,
      targetW * 0.5,
      targetH * 0.5,
      Math.max(targetW, targetH) * 0.8
    );
    glow.addColorStop(0, 'rgba(255, 252, 245, 0.22)');
    glow.addColorStop(0.6, 'rgba(0, 0, 0, 0)');
    glow.addColorStop(1, 'rgba(0, 0, 0, 0.16)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, targetW, targetH);
  }
  ctx.restore();
}

function loadBackdropImage(url: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = url;
  });
}

async function prepareVideoBackdropCanvas(
  targetW: number,
  targetH: number,
  bg: VideoBackgroundRenderConfig
): Promise<HTMLCanvasElement | null> {
  const canvas = document.createElement('canvas');
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  let loadedImg: HTMLImageElement | null = null;
  if (bg.mallImageUrl) {
    loadedImg = await loadBackdropImage(bg.mallImageUrl);
  }
  drawVideoBackdropToContext(ctx, targetW, targetH, bg, loadedImg);
  return canvas;
}

export function compositeFramedSheetOntoCanvas(
  compCtx: CanvasRenderingContext2D,
  targetW: number,
  targetH: number,
  paper: HTMLCanvasElement,
  wax: HTMLCanvasElement,
  relief: HTMLCanvasElement | null,
  crumbs: HTMLCanvasElement | null,
  extraCrumbs: HTMLCanvasElement | null,
  includeCrumbs: boolean,
  backdrop?: HTMLCanvasElement | null,
  wash?: HTMLCanvasElement | null
): void {
  if (!backdrop) {
    const srcAspect = paper.width / Math.max(1, paper.height);
    const dstAspect = targetW / Math.max(1, targetH);
    const aspectMismatch = Math.abs(srcAspect - dstAspect) > 0.02;

    if (!aspectMismatch) {
      compCtx.drawImage(paper, 0, 0, targetW, targetH);
      if (wash) compCtx.drawImage(wash, 0, 0, targetW, targetH);
      compCtx.drawImage(wax, 0, 0, targetW, targetH);
      if (relief) {
        compCtx.save();
        compCtx.globalCompositeOperation = 'soft-light';
        compCtx.globalAlpha = 0.55;
        compCtx.drawImage(relief, 0, 0, targetW, targetH);
        compCtx.restore();
      }
      if (includeCrumbs) {
        if (crumbs) compCtx.drawImage(crumbs, 0, 0, targetW, targetH);
        if (extraCrumbs) compCtx.drawImage(extraCrumbs, 0, 0, targetW, targetH);
      }
      return;
    }

    // Preserve the 10:7 paper aspect ratio without stretching on 16:9 / 1:1 / 9:16 exports
    compCtx.fillStyle = '#EAE2D3';
    compCtx.fillRect(0, 0, targetW, targetH);

    let fitW = targetW;
    let fitH = fitW / srcAspect;
    if (fitH > targetH) {
      fitH = targetH;
      fitW = fitH * srcAspect;
    }
    const fitX = (targetW - fitW) * 0.5;
    const fitY = (targetH - fitH) * 0.5;

    compCtx.drawImage(paper, fitX, fitY, fitW, fitH);
    if (wash) compCtx.drawImage(wash, fitX, fitY, fitW, fitH);
    compCtx.drawImage(wax, fitX, fitY, fitW, fitH);
    if (relief) {
      compCtx.save();
      compCtx.globalCompositeOperation = 'soft-light';
      compCtx.globalAlpha = 0.55;
      compCtx.drawImage(relief, fitX, fitY, fitW, fitH);
      compCtx.restore();
    }
    if (includeCrumbs) {
      if (crumbs) compCtx.drawImage(crumbs, fitX, fitY, fitW, fitH);
      if (extraCrumbs) compCtx.drawImage(extraCrumbs, fitX, fitY, fitW, fitH);
    }
    return;
  }

  compCtx.drawImage(backdrop, 0, 0, targetW, targetH);

  // Frame the paper sheet comfortably centered over the background (~84% size)
  const padRatio = 0.08;
  const maxW = targetW * (1 - padRatio * 2);
  const maxH = targetH * (1 - padRatio * 2);
  const aspect = paper.width / Math.max(1, paper.height);
  let sheetW = maxW;
  let sheetH = sheetW / aspect;
  if (sheetH > maxH) {
    sheetH = maxH;
    sheetW = sheetH * aspect;
  }
  const sheetX = (targetW - sheetW) * 0.5;
  const sheetY = (targetH - sheetH) * 0.5;
  const radius = Math.max(2, Math.round(targetW * 0.008));

  // Soft realistic drop shadow under the paper sheet
  compCtx.save();
  compCtx.shadowColor = 'rgba(15, 10, 5, 0.42)';
  compCtx.shadowBlur = Math.max(4, targetW * 0.024);
  compCtx.shadowOffsetX = 0;
  compCtx.shadowOffsetY = Math.max(2, targetW * 0.01);
  compCtx.fillStyle = '#000000';
  compCtx.beginPath();
  if (typeof compCtx.roundRect === 'function') {
    compCtx.roundRect(sheetX, sheetY, sheetW, sheetH, radius);
  } else {
    compCtx.rect(sheetX, sheetY, sheetW, sheetH);
  }
  compCtx.fill();
  compCtx.restore();

  // Clip to rounded paper sheet and composite paper + wax + relief + crumbs
  compCtx.save();
  compCtx.beginPath();
  if (typeof compCtx.roundRect === 'function') {
    compCtx.roundRect(sheetX, sheetY, sheetW, sheetH, radius);
  } else {
    compCtx.rect(sheetX, sheetY, sheetW, sheetH);
  }
  compCtx.clip();

  compCtx.drawImage(paper, sheetX, sheetY, sheetW, sheetH);
  if (wash) compCtx.drawImage(wash, sheetX, sheetY, sheetW, sheetH);
  compCtx.drawImage(wax, sheetX, sheetY, sheetW, sheetH);
  if (relief) {
    compCtx.save();
    compCtx.globalCompositeOperation = 'soft-light';
    compCtx.globalAlpha = 0.55;
    compCtx.drawImage(relief, sheetX, sheetY, sheetW, sheetH);
    compCtx.restore();
  }
  if (includeCrumbs) {
    if (crumbs) compCtx.drawImage(crumbs, sheetX, sheetY, sheetW, sheetH);
    if (extraCrumbs) {
      compCtx.drawImage(extraCrumbs, sheetX, sheetY, sheetW, sheetH);
    }
  }
  compCtx.restore();

  // Subtle crisp paper edge
  compCtx.save();
  compCtx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
  compCtx.lineWidth = Math.max(1, targetW * 0.0018);
  compCtx.beginPath();
  if (typeof compCtx.roundRect === 'function') {
    compCtx.roundRect(sheetX, sheetY, sheetW, sheetH, radius);
  } else {
    compCtx.rect(sheetX, sheetY, sheetW, sheetH);
  }
  compCtx.stroke();
  compCtx.restore();
}

export interface TimelapseRenderResult {
  frames: ImageData[];
  activities: FrameAudioActivity[];
}

/**
 * Replays recorded wax crayon strokes and deterministic wax crumbs onto offscreen
 * canvases to generate video frames and synchronized per-frame audio activity.
 */
export async function renderTimelapseFrames(
  paperStock: PaperStock,
  segments: RecordedSegment[],
  crumbsClearedBeforeSegment: number,
  sourceWidth: number,
  sourceHeight: number,
  onProgress?: (pct: number) => void,
  settings: ExportSettings = DEFAULT_EXPORT_SETTINGS,
  initialWaxImageData?: ImageData | null,
  paperDeepRelief = false,
  videoBackground?: VideoBackgroundRenderConfig | null,
  initialWashImageData?: ImageData | null
): Promise<TimelapseRenderResult> {
  const res = resolveVideoExportDimensions(settings, sourceWidth, sourceHeight);
  const targetW = res.width;
  const targetH = res.height;
  const fps = settings.videoFps;

  const backdropCanvas =
    settings.includeVideoBackground && videoBackground
      ? await prepareVideoBackdropCanvas(targetW, targetH, videoBackground)
      : null;

  const paper = document.createElement('canvas');
  paper.width = sourceWidth;
  paper.height = sourceHeight;
  renderPaperBackground(paper, paperStock, paperDeepRelief);

  let relief: HTMLCanvasElement | null = null;
  if (paperDeepRelief) {
    relief = document.createElement('canvas');
    relief.width = sourceWidth;
    relief.height = sourceHeight;
    renderPaperReliefOverlay(relief);
  }

  const wash = document.createElement('canvas');
  wash.width = sourceWidth;
  wash.height = sourceHeight;
  const washCtx = wash.getContext('2d', {willReadFrequently: true});
  if (washCtx && initialWashImageData) {
    washCtx.putImageData(initialWashImageData, 0, 0);
  }

  const wax = document.createElement('canvas');
  wax.width = sourceWidth;
  wax.height = sourceHeight;
  const waxCtx = wax.getContext('2d', {willReadFrequently: true});
  if (waxCtx && initialWaxImageData) {
    waxCtx.putImageData(initialWaxImageData, 0, 0);
  }

  const crumbs = document.createElement('canvas');
  crumbs.width = sourceWidth;
  crumbs.height = sourceHeight;
  const crumbsCtx = crumbs.getContext('2d');

  const composite = document.createElement('canvas');
  composite.width = targetW;
  composite.height = targetH;
  const compCtx = composite.getContext('2d', {willReadFrequently: true});

  if (!waxCtx || !washCtx || !crumbsCtx || !compCtx) return {frames: [], activities: []};
  compCtx.imageSmoothingEnabled = true;
  compCtx.imageSmoothingQuality = 'high';

  const snapComposite = () => {
    compositeFramedSheetOntoCanvas(
      compCtx,
      targetW,
      targetH,
      paper,
      wax,
      relief,
      crumbs,
      null,
      settings.includeCrumbs,
      backdropCanvas,
      wash
    );
    return compCtx.getImageData(0, 0, targetW, targetH);
  };

  const frames: ImageData[] = [];
  const activities: FrameAudioActivity[] = [];
  const silentActivity: FrameAudioActivity = {
    strokeDistance: 0,
    avgSpeed: 0,
    avgPressure: 0,
    isSide: false,
  };

  if (segments.length === 0) {
    const blank = snapComposite();
    const count = Math.max(8, fps);
    for (let i = 0; i < count; i++) {
      frames.push(blank);
      activities.push(
        i === 1 && initialWaxImageData
          ? {strokeDistance: 18, avgSpeed: 0.4, avgPressure: 0.6, isSide: false, isPageFlip: true}
          : silentActivity
      );
    }
    onProgress?.(100);
    return {frames, activities};
  }

  // Lead-in frames of blank textured paper
  const blankFrame = snapComposite();
  frames.push(blankFrame, blankFrame);
  activities.push(silentActivity, silentActivity);

  let minFrames = 12;
  let maxFrames = 36;
  let divisor = 8;
  if (settings.videoPacing === 'brisk') {
    minFrames = 8;
    maxFrames = 20;
    divisor = 14;
  } else if (settings.videoPacing === 'detailed') {
    minFrames = 24;
    maxFrames = 72;
    divisor = 4;
  }
  const fpsScale =
    fps <= 8
      ? Math.max(0.65, fps / 12)
      : fps <= 12
        ? 1
        : fps <= 24
          ? 1 + ((fps - 12) / 12) * 0.5
          : 1.5 + ((fps - 24) / 36) * 1.0;
  minFrames = Math.max(6, Math.round(minFrames * fpsScale));
  maxFrames = Math.max(minFrames, Math.round(maxFrames * fpsScale));

  const animFrameCount = Math.min(
    maxFrames,
    Math.max(minFrames, Math.ceil(segments.length / divisor))
  );
  const segsPerFrame = segments.length / animFrameCount;
  let segCursor = 0;

  for (let f = 1; f <= animFrameCount; f++) {
    const targetIdx =
      f === animFrameCount
        ? segments.length
        : Math.min(segments.length, Math.round(f * segsPerFrame));

    let frameDist = 0;
    let speedSum = 0;
    let pressureSum = 0;
    let sideCount = 0;
    let segCount = 0;

    while (segCursor < targetIdx) {
      const idx = segCursor++;
      const s = segments[idx];

      if (s.stamp) {
        frameDist += 28;
        speedSum += 0.3;
        pressureSum += s.pressure;
        segCount++;

        const stampCrumbs = drawWaxStamp(waxCtx, {
          placement: s.stamp.placement,
          crayon: s.crayon,
          style: s.stamp.style,
          tipMode: s.tipMode,
          sizeScale: s.sizeScale ?? 1,
          pressure: s.pressure,
          wear: s.wear,
          peel: s.peel ?? 0,
          crayonSettings: {
            formula: s.formula ?? 'classic',
            waxOpacity: s.waxOpacity ?? 1,
            grainContrast: s.grainContrast ?? 1,
            glossiness: s.glossiness ?? 0.15,
            crumbLevel: s.crumbLevel ?? 'natural',
            tiltAngleDeg: s.tiltAngleDeg ?? -36,
            keepTipSharp: false,
            glitterFinish: s.glitterFinish ?? 'none',
            glitterDensity: s.glitterDensity ?? 0.65,
          },
          deterministicSeed: idx + 1,
        });
        if (settings.includeCrumbs && idx >= crumbsClearedBeforeSegment) {
          for (const c of stampCrumbs) {
            settleWaxCrumbImmediately(c);
            drawWaxCrumb(crumbsCtx, c);
          }
        }
        continue;
      }

      if (s.stickerStamp) {
        frameDist += 32;
        speedSum += 0.3;
        pressureSum += s.pressure;
        segCount++;

        const stickerCrumbs = drawStickerOrWaxStamp(waxCtx, {
          placement: s.stickerStamp.placement,
          mode: s.stickerStamp.mode,
          crayon: s.crayon,
          pressure: s.pressure,
          crayonSettings: {
            formula: s.formula ?? 'classic',
            waxOpacity: s.waxOpacity ?? 1,
            grainContrast: s.grainContrast ?? 1,
            glossiness: s.glossiness ?? 0.15,
            crumbLevel: s.crumbLevel ?? 'natural',
            tiltAngleDeg: s.tiltAngleDeg ?? -36,
            keepTipSharp: false,
            glitterFinish: s.glitterFinish ?? 'none',
            glitterDensity: s.glitterDensity ?? 0.65,
          },
          dieCutBorder: s.stickerStamp.dieCutBorder,
          paperBlend: s.stickerStamp.paperBlend,
          waxStyle: s.stickerStamp.waxStyle,
          colorwayId: s.stickerStamp.colorwayId,
          customItem: s.stickerStamp.customItem,
          deterministicSeed: idx + 1,
        });
        if (settings.includeCrumbs && idx >= crumbsClearedBeforeSegment) {
          for (const c of stickerCrumbs) {
            settleWaxCrumbImmediately(c);
            drawWaxCrumb(crumbsCtx, c);
          }
        }
        continue;
      }

      if (s.fillBucket) {
        const fillMask = s.stencilClip
          ? getStencilAlphaMask(s.stencilClip, sourceWidth, sourceHeight)
          : null;
        const filled = applyWaxFillBucket(waxCtx, {
          x: s.fillBucket.x,
          y: s.fillBucket.y,
          tolerance: s.fillBucket.tolerance,
          expandPx: s.fillBucket.expandPx,
          waxTexture: s.fillBucket.waxTexture,
          crayon: s.crayon,
          pressure: s.pressure,
          crayonSettings: {
            formula: s.formula ?? 'classic',
            waxOpacity: s.waxOpacity ?? 1,
            grainContrast: s.grainContrast ?? 1,
            glossiness: s.glossiness ?? 0.15,
            crumbLevel: s.crumbLevel ?? 'natural',
            tiltAngleDeg: s.tiltAngleDeg ?? -36,
            keepTipSharp: false,
            glitterFinish: s.glitterFinish ?? 'none',
            glitterDensity: s.glitterDensity ?? 0.65,
          },
          stencilMask: fillMask,
          deterministicSeed: idx + 1,
          gradientStops: s.fillBucket.gradientStops,
          gradientDirection: s.fillBucket.gradientDirection,
        });
        if (filled) {
          frameDist += 28;
          speedSum += 0.25;
          pressureSum += s.pressure;
          segCount++;
        }
        continue;
      }

      if (s.scratchboardCoat) {
        applyScratchboardCoat(
          waxCtx,
          washCtx,
          s.scratchboardCoat.coatHex,
          s.scratchboardCoat.withRainbowUndercoat
        );
        continue;
      }

      const segDist = Math.hypot(s.x1 - s.x0, s.y1 - s.y0);
      frameDist += segDist;
      speedSum += s.speedFactor ?? 0.35;
      pressureSum += s.pressure;
      if (s.tipMode === 'side') sideCount++;
      segCount++;

      const mask = s.stencilClip
        ? getStencilAlphaMask(s.stencilClip, sourceWidth, sourceHeight)
        : null;

      if (s.scraper) {
        const res = scrapeWaxSegment(waxCtx, {
          x0: s.x0,
          y0: s.y0,
          x1: s.x1,
          y1: s.y1,
          mode: s.scraper.mode,
          bladeWidth: s.scraper.bladeWidth,
          scrapeStrength: s.scraper.scrapeStrength,
          edgeRoughness: s.scraper.edgeRoughness,
          combTeeth: s.scraper.combTeeth,
          pressure: s.pressure,
          stencilMask: mask,
        });
        if (
          settings.includeCrumbs &&
          idx >= crumbsClearedBeforeSegment &&
          res.samples.length > 0
        ) {
          const scrapedCrumbs = spawnScrapedWaxCrumbs(
            res.samples,
            s.x1 - s.x0,
            s.y1 - s.y0,
            s.scraper.mode,
            s.scraper.bladeWidth,
            idx + 1
          );
          for (const c of scrapedCrumbs) {
            settleWaxCrumbImmediately(c);
            drawWaxCrumb(crumbsCtx, c);
          }
        }
        continue;
      }

      if (s.wash) {
        drawWatercolorWashSegment(washCtx, waxCtx, {
          x0: s.x0,
          y0: s.y0,
          x1: s.x1,
          y1: s.y1,
          crayon: s.crayon,
          mode: s.wash.mode,
          brushSize: s.wash.brushSize,
          wetness: s.wash.wetness,
          opacity: s.wash.opacity,
          resistStrength: s.wash.resistStrength,
          pressure: s.pressure,
          strokePhase: s.strokePhase,
          stencilMask: mask,
        });
        continue;
      }

      if (s.chalk) {
        drawChalkSegment(waxCtx, {
          x0: s.x0,
          y0: s.y0,
          x1: s.x1,
          y1: s.y1,
          crayon: s.crayon,
          mode: s.chalk.mode,
          brushSize: s.chalk.brushSize,
          dustiness: s.chalk.dustiness,
          opacity: s.chalk.opacity,
          softness: s.chalk.softness,
          pressure: s.pressure,
          strokePhase: s.strokePhase,
          stencilMask: mask,
          gradientStops: s.gradientStops,
          gradientAxis: s.gradientAxis,
          gradientCyclePx: s.gradientCyclePx,
        });
        continue;
      }

      drawWaxCrayonSegment(waxCtx, {
        x0: s.x0,
        y0: s.y0,
        x1: s.x1,
        y1: s.y1,
        crayon: s.crayon,
        tipMode: s.tipMode,
        pressure: s.pressure,
        wear: s.wear,
        peel: s.peel,
        speedFactor: s.speedFactor,
        sizeScale: s.sizeScale,
        formula: s.formula,
        waxOpacity: s.waxOpacity,
        grainContrast: s.grainContrast,
        glossiness: s.glossiness,
        tiltAngleDeg: s.tiltAngleDeg,
        strokePhase: s.strokePhase,
        stencilMask: mask,
        glitterFinish: s.glitterFinish ?? 'none',
        glitterDensity: s.glitterDensity ?? 0.65,
        gradientStops: s.gradientStops,
        gradientAxis: s.gradientAxis,
        gradientCyclePx: s.gradientCyclePx,
      });

      if (settings.includeCrumbs && idx >= crumbsClearedBeforeSegment) {
        const spawned = spawnWaxCrumbsForSegment({
          x0: s.x0,
          y0: s.y0,
          x1: s.x1,
          y1: s.y1,
          crayon: s.crayon,
          tipMode: s.tipMode,
          pressure: s.pressure,
          speedFactor: s.speedFactor,
          sizeScale: s.sizeScale,
          deterministicSeed: idx + 1,
          crumbLevel: s.crumbLevel,
          formula: s.formula,
          strokePhase: s.strokePhase,
        });
        for (const c of spawned) {
          settleWaxCrumbImmediately(c);
          drawWaxCrumb(crumbsCtx, c);
        }
      }
    }

    const avgSpeed = segCount > 0 ? speedSum / segCount : 0;
    const avgPressure = segCount > 0 ? pressureSum / segCount : 0;
    activities.push({
      strokeDistance: frameDist,
      avgSpeed,
      avgPressure,
      isSide: segCount > 0 && sideCount >= segCount * 0.5,
      isEndTap: f === animFrameCount,
    });

    if (settings.includeAudio && frameDist > 1 && f % 2 === 1) {
      crayonAudio.exportStrokeSweep(avgSpeed, avgPressure);
    }

    frames.push(snapComposite());
    onProgress?.(Math.round((f / animFrameCount) * 100));
    if (f % 4 === 0) {
      await new Promise((r) => setTimeout(r, 0));
    }
  }

  // Hold completed artwork for configured duration
  const holdFrames = Math.round(settings.videoHoldSeconds * fps);
  const finalFrame = frames[frames.length - 1];
  for (let h = 0; h < holdFrames; h++) {
    frames.push(finalFrame);
    activities.push(silentActivity);
  }

  return {frames, activities};
}

/**
 * Renders multi-frame cel animation sequences onto textured paper for AVI, MOV, and MP4 export.
 */
export async function renderAnimationSequenceFrames(
  paperStock: PaperStock,
  animFrames: ExportAnimationFrame[],
  animFps: number,
  sourceWidth: number,
  sourceHeight: number,
  settings: ExportSettings = DEFAULT_EXPORT_SETTINGS,
  onProgress?: (pct: number) => void,
  paperDeepRelief = false,
  videoBackground?: VideoBackgroundRenderConfig | null
): Promise<TimelapseRenderResult> {
  const res = resolveVideoExportDimensions(settings, sourceWidth, sourceHeight);
  const targetW = res.width;
  const targetH = res.height;
  const exportFps = settings.videoFps;

  const backdropCanvas =
    settings.includeVideoBackground && videoBackground
      ? await prepareVideoBackdropCanvas(targetW, targetH, videoBackground)
      : null;

  const paper = document.createElement('canvas');
  paper.width = sourceWidth;
  paper.height = sourceHeight;
  renderPaperBackground(paper, paperStock, paperDeepRelief);

  let relief: HTMLCanvasElement | null = null;
  if (paperDeepRelief) {
    relief = document.createElement('canvas');
    relief.width = sourceWidth;
    relief.height = sourceHeight;
    renderPaperReliefOverlay(relief);
  }

  const wash = document.createElement('canvas');
  wash.width = sourceWidth;
  wash.height = sourceHeight;
  const washCtx = wash.getContext('2d');

  const wax = document.createElement('canvas');
  wax.width = sourceWidth;
  wax.height = sourceHeight;
  const waxCtx = wax.getContext('2d');

  const crumbs = document.createElement('canvas');
  crumbs.width = sourceWidth;
  crumbs.height = sourceHeight;
  const crumbsCtx = crumbs.getContext('2d');

  const composite = document.createElement('canvas');
  composite.width = targetW;
  composite.height = targetH;
  const compCtx = composite.getContext('2d', {willReadFrequently: true});

  if (!waxCtx || !washCtx || !crumbsCtx || !compCtx) return {frames: [], activities: []};
  compCtx.imageSmoothingEnabled = true;
  compCtx.imageSmoothingQuality = 'high';

  const frames: ImageData[] = [];
  const activities: FrameAudioActivity[] = [];
  const ratio = Math.max(1, Math.round(exportFps / Math.max(1, animFps)));

  for (let i = 0; i < animFrames.length; i++) {
    const cel = animFrames[i];
    if (cel.washImageData) {
      washCtx.putImageData(cel.washImageData, 0, 0);
    } else {
      washCtx.clearRect(0, 0, sourceWidth, sourceHeight);
    }
    waxCtx.putImageData(cel.waxImageData, 0, 0);
    crumbsCtx.putImageData(cel.crumbsImageData, 0, 0);

    compositeFramedSheetOntoCanvas(
      compCtx,
      targetW,
      targetH,
      paper,
      wax,
      relief,
      crumbs,
      null,
      settings.includeCrumbs,
      backdropCanvas,
      wash
    );

    const snapped = compCtx.getImageData(0, 0, targetW, targetH);
    const repeatCount = Math.max(1, (cel.holdFrames ?? 1) * ratio);

    let celDist = 0;
    let speedSum = 0;
    let pressureSum = 0;
    for (const s of cel.segments) {
      celDist += Math.hypot(s.x1 - s.x0, s.y1 - s.y0);
      speedSum += s.speedFactor ?? 0.35;
      pressureSum += s.pressure;
    }
    const segLen = cel.segments.length;

    if (settings.includeAudio) {
      crayonAudio.playPageFlip();
    }

    for (let r = 0; r < repeatCount; r++) {
      frames.push(snapped);
      activities.push({
        strokeDistance: r === 0 && segLen > 0 ? Math.min(90, celDist * 0.25) : 0,
        avgSpeed: segLen > 0 ? speedSum / segLen : 0.4,
        avgPressure: segLen > 0 ? pressureSum / segLen : 0.6,
        isSide: false,
        isPageFlip: r === 0,
      });
    }

    onProgress?.(Math.round(((i + 1) / animFrames.length) * 100));
    await new Promise((r) => setTimeout(r, 0));
  }

  // Optional final hold on the last flipbook cel
  if (settings.videoHoldSeconds > 0 && frames.length > 0) {
    const extraHoldFrames = Math.round(settings.videoHoldSeconds * exportFps);
    const lastFrame = frames[frames.length - 1];
    for (let h = 0; h < extraHoldFrames; h++) {
      frames.push(lastFrame);
      activities.push({
        strokeDistance: 0,
        avgSpeed: 0,
        avgPressure: 0,
        isSide: false,
      });
    }
  }

  return {frames, activities};
}

/**
 * Exports a printable flipbook card sheet (.png) laying out every cel with
 * staple margins, frame numbers, and dashed cut lines.
 */
export async function exportFlipbookSheetPng(
  paperStock: PaperStock,
  animFrames: ExportAnimationFrame[],
  animFps: number,
  sourceWidth: number,
  sourceHeight: number,
  baseName: string,
  settings: ExportSettings = DEFAULT_EXPORT_SETTINGS,
  onStatus?: (pct: number, stage: string) => void,
  paperDeepRelief = false
): Promise<void> {
  if (animFrames.length === 0) return;
  onStatus?.(15, 'Preparing printable flipbook cards...');

  const cols = animFrames.length === 1 ? 1 : animFrames.length <= 4 ? 2 : 3;
  const rows = Math.ceil(animFrames.length / cols);

  const spineW = 68;
  const artW = 360;
  const artH = Math.round((artW * sourceHeight) / sourceWidth);
  const cardW = spineW + artW;
  const cardH = artH;
  const gap = 28;
  const padX = 48;
  const headerH = 78;
  const padBottom = 44;

  const sheetW = padX * 2 + cols * cardW + Math.max(0, cols - 1) * gap;
  const sheetH = headerH + rows * cardH + Math.max(0, rows - 1) * gap + padBottom;

  const sheet = document.createElement('canvas');
  sheet.width = sheetW;
  sheet.height = sheetH;
  const sCtx = sheet.getContext('2d');
  if (!sCtx) return;

  sCtx.fillStyle = '#FAF8F4';
  sCtx.fillRect(0, 0, sheetW, sheetH);

  // Header
  sCtx.fillStyle = '#1F1B16';
  sCtx.font = 'bold 22px system-ui, -apple-system, sans-serif';
  sCtx.fillText('Crayon 64 Studio — Printable Flipbook', padX, 38);
  sCtx.fillStyle = '#6B5F4E';
  sCtx.font = '14px system-ui, -apple-system, sans-serif';
  sCtx.fillText(
    `${animFrames.length} ${animFrames.length === 1 ? 'page' : 'pages'} · ${animFps} fps · Cut dashed cards & staple along left spine`,
    padX,
    60
  );

  // Offscreen reusable layers
  const paper = document.createElement('canvas');
  paper.width = sourceWidth;
  paper.height = sourceHeight;
  renderPaperBackground(paper, paperStock, paperDeepRelief);

  let relief: HTMLCanvasElement | null = null;
  if (paperDeepRelief) {
    relief = document.createElement('canvas');
    relief.width = sourceWidth;
    relief.height = sourceHeight;
    renderPaperReliefOverlay(relief);
  }

  const wash = document.createElement('canvas');
  wash.width = sourceWidth;
  wash.height = sourceHeight;
  const washCtx = wash.getContext('2d');

  const wax = document.createElement('canvas');
  wax.width = sourceWidth;
  wax.height = sourceHeight;
  const waxCtx = wax.getContext('2d');

  const crumbs = document.createElement('canvas');
  crumbs.width = sourceWidth;
  crumbs.height = sourceHeight;
  const crumbsCtx = crumbs.getContext('2d');

  if (!waxCtx || !washCtx || !crumbsCtx) return;

  for (let i = 0; i < animFrames.length; i++) {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const x = padX + col * (cardW + gap);
    const y = headerH + row * (cardH + gap);

    const cel = animFrames[i];
    if (cel.washImageData) {
      washCtx.putImageData(cel.washImageData, 0, 0);
    } else {
      washCtx.clearRect(0, 0, sourceWidth, sourceHeight);
    }
    waxCtx.putImageData(cel.waxImageData, 0, 0);
    crumbsCtx.putImageData(cel.crumbsImageData, 0, 0);

    // Card background + staple spine
    sCtx.fillStyle = '#F0EAE0';
    sCtx.fillRect(x, y, spineW, cardH);

    // Staple binding dots + spine separator
    sCtx.fillStyle = '#8F826E';
    sCtx.beginPath();
    sCtx.arc(x + 22, y + cardH * 0.28, 3, 0, Math.PI * 2);
    sCtx.arc(x + 22, y + cardH * 0.72, 3, 0, Math.PI * 2);
    sCtx.fill();

    sCtx.strokeStyle = '#C9BFA9';
    sCtx.lineWidth = 1;
    sCtx.beginPath();
    sCtx.moveTo(x + spineW, y);
    sCtx.lineTo(x + spineW, y + cardH);
    sCtx.stroke();

    // Frame index & hold label inside spine
    sCtx.fillStyle = '#1F1B16';
    sCtx.font = 'bold 16px ui-monospace, monospace';
    sCtx.fillText(`#${String(i + 1).padStart(2, '0')}`, x + 14, y + cardH * 0.5 + 5);
    if ((cel.holdFrames ?? 1) > 1) {
      sCtx.fillStyle = '#007A33';
      sCtx.font = 'bold 12px ui-monospace, monospace';
      sCtx.fillText(`${cel.holdFrames}×`, x + 18, y + cardH * 0.5 + 24);
    }

    // Art region
    sCtx.save();
    sCtx.imageSmoothingEnabled = true;
    sCtx.imageSmoothingQuality = 'high';
    sCtx.drawImage(paper, x + spineW, y, artW, artH);
    sCtx.drawImage(wash, x + spineW, y, artW, artH);
    sCtx.drawImage(wax, x + spineW, y, artW, artH);
    if (relief) {
      sCtx.save();
      sCtx.globalCompositeOperation = 'soft-light';
      sCtx.globalAlpha = 0.55;
      sCtx.drawImage(relief, x + spineW, y, artW, artH);
      sCtx.restore();
    }
    if (settings.includeCrumbs) {
      sCtx.drawImage(crumbs, x + spineW, y, artW, artH);
    }
    sCtx.restore();

    // Dashed scissors cut outline
    sCtx.save();
    sCtx.strokeStyle = '#7E725E';
    sCtx.lineWidth = 1.25;
    sCtx.setLineDash([6, 4]);
    sCtx.strokeRect(x + 0.5, y + 0.5, cardW - 1, cardH - 1);
    sCtx.restore();

    onStatus?.(
      20 + Math.round(((i + 1) / animFrames.length) * 65),
      'Composing flipbook cards...'
    );
  }

  onStatus?.(92, 'Saving printable sheet (.png)...');
  const blob = await new Promise<Blob | null>((resolve) =>
    sheet.toBlob(resolve, 'image/png')
  );
  if (blob) {
    triggerDownload(blob, `${baseName}-flipbook-sheet.png`);
    crayonAudio.playExportComplete();
  }
  onStatus?.(100, 'Ready');
}

export type RecordVideoFormat =
  | 'mp4'
  | 'm4v'
  | 'webm'
  | 'mkv'
  | 'wmv'
  | 'mov'
  | 'avi'
  | 'mjpeg'
  | 'apng'
  | 'gif';
export type VideoExportOutputFormat =
  | RecordVideoFormat
  | 'win-scr'
  | 'mac-saver';

async function imageDataToPngBytes(img: ImageData): Promise<Uint8Array> {
  const c = document.createElement('canvas');
  c.width = img.width;
  c.height = img.height;
  const ctx = c.getContext('2d');
  if (!ctx) return new Uint8Array(0);
  ctx.putImageData(img, 0, 0);
  const blob = await new Promise<Blob | null>((resolve) =>
    c.toBlob(resolve, 'image/png')
  );
  if (!blob) return new Uint8Array(0);
  return new Uint8Array(await blob.arrayBuffer());
}

async function encodeAndDownloadVideoFrames(
  format: VideoExportOutputFormat,
  frames: ImageData[],
  activities: FrameAudioActivity[],
  fps: number,
  baseName: string,
  settings: ExportSettings,
  onStatus?: (pct: number, stage: string) => void,
  startPct = 50
): Promise<void> {
  if (frames.length === 0) return;
  const remainPct = Math.max(10, 100 - startPct);

  if (format === 'gif') {
    onStatus?.(startPct, 'Encoding animated GIF (.gif)...');
    const gifBytes = await encodeAnimatedGif(frames, fps, {
      loop: settings.gifLoop,
      onProgress: (pct) =>
        onStatus?.(
          startPct + Math.round((pct / 100) * remainPct),
          'Encoding animated GIF (.gif)...'
        ),
    });
    onStatus?.(100, 'Ready');
    triggerDownload(
      new Blob([gifBytes.buffer as ArrayBuffer], {type: 'image/gif'}),
      `${baseName}.gif`
    );
    crayonAudio.playExportComplete();
  } else if (format === 'apng') {
    onStatus?.(startPct, 'Encoding Animated PNG (.apng)...');
    const apngBytes = await encodeAnimatedPng(frames, fps, {
      loop: settings.gifLoop,
      onProgress: (pct) =>
        onStatus?.(
          startPct + Math.round((pct / 100) * remainPct),
          'Encoding Animated PNG (.apng)...'
        ),
    });
    onStatus?.(100, 'Ready');
    triggerDownload(
      new Blob([apngBytes.buffer as ArrayBuffer], {type: 'image/apng'}),
      `${baseName}.apng`
    );
    crayonAudio.playExportComplete();
  } else if (format === 'mjpeg') {
    onStatus?.(startPct, 'Encoding Motion JPEG stream (.mjpg)...');
    const mjpgQ =
      settings.mp4Quality === 'high'
        ? 0.96
        : settings.mp4Quality === 'compact'
          ? 0.78
          : 0.9;
    const mjpgBytes = await encodeMotionJpegStream(frames, {
      quality: mjpgQ,
      onProgress: (pct) =>
        onStatus?.(
          startPct + Math.round((pct / 100) * remainPct),
          'Encoding Motion JPEG stream (.mjpg)...'
        ),
    });
    onStatus?.(100, 'Ready');
    triggerDownload(
      new Blob([mjpgBytes.buffer as ArrayBuffer], {type: 'video/x-motion-jpeg'}),
      `${baseName}.mjpg`
    );
    crayonAudio.playExportComplete();
  } else if (format === 'avi') {
    const aviCodec = settings.aviCodec ?? 'cinepak';
    const pcm22050 = settings.includeAudio
      ? synthesizeCrayonAudioSamples(activities, fps, 22050)
      : null;
    let aviBytes: Uint8Array;
    if (aviCodec === 'cinepak') {
      onStatus?.(startPct, 'Encoding Cinepak AVI (.avi)...');
      aviBytes = await encodeCinepakVideoForWindowsAvi(
        frames,
        fps,
        (pct) =>
          onStatus?.(
            startPct + Math.round((pct / 100) * remainPct),
            'Encoding Cinepak AVI (.avi)...'
          ),
        pcm22050
      );
    } else if (aviCodec === 'msvc') {
      onStatus?.(startPct, 'Encoding MS Video 1 AVI (.avi)...');
      aviBytes = await encodeMsVideo1VideoForWindowsAvi(
        frames,
        fps,
        (pct) =>
          onStatus?.(
            startPct + Math.round((pct / 100) * remainPct),
            'Encoding MS Video 1 AVI (.avi)...'
          ),
        pcm22050
      );
    } else {
      onStatus?.(Math.min(90, startPct + 15), 'Packaging Video for Windows (.avi)...');
      await new Promise((r) => setTimeout(r, 10));
      aviBytes = encodeVideoForWindowsAvi(frames, fps, pcm22050);
    }
    onStatus?.(100, 'Ready');
    triggerDownload(
      new Blob([aviBytes.buffer as ArrayBuffer], {type: 'video/x-msvideo'}),
      `${baseName}.avi`
    );
    crayonAudio.playExportComplete();
  } else if (format === 'wmv') {
    const wmvCodec: WmvCodecId = settings.wmvCodec === 'wmv2' ? 'wmv2' : 'wmv1';
    const wmvLabel = wmvCodec === 'wmv2' ? 'WMV8/WMV2' : 'WMV7/WMV1';
    onStatus?.(startPct, `Encoding Xbox 360 WMV (${wmvLabel})...`);
    const pcm22050 = settings.includeAudio
      ? synthesizeCrayonAudioSamples(activities, fps, 22050)
      : null;
    const wmvQuality =
      settings.mp4Quality === 'high'
        ? 0.94
        : settings.mp4Quality === 'compact'
          ? 0.76
          : 0.87;
    const wmvBytes = await encodeXbox360Wmv(frames, fps, {
      title: `${baseName} (Xbox 360)`,
      quality: wmvQuality,
      codec: wmvCodec,
      pcmSamples: pcm22050,
      sampleRate: 22050,
      onProgress: (pct) =>
        onStatus?.(
          startPct + Math.round((pct / 100) * remainPct),
          `Encoding Xbox 360 WMV (${wmvLabel})...`
        ),
    });
    onStatus?.(100, 'Ready');
    triggerDownload(
      new Blob([wmvBytes.buffer as ArrayBuffer], {type: 'video/x-ms-wmv'}),
      `${baseName}.wmv`
    );
    crayonAudio.playExportComplete();
  } else if (format === 'mov') {
    const movCodec: MovCodecId = settings.movCodec ?? 'cinepak';
    if (movCodec === 'hevc') {
      let currentLabel = 'Encoding H.265/HEVC QuickTime (.mov)...';
      onStatus?.(startPct, currentLabel);
      let audioTrack: Mp4AudioTrackData | null = null;
      if (settings.includeAudio) {
        const pcm44100 = synthesizeCrayonAudioSamples(activities, fps, 44100);
        audioTrack = await tryEncodeAacForMp4(pcm44100, 44100);
      }
      const baseMovBitrate =
        MP4_QUALITY_PRESETS[settings.mp4Quality]?.bitrate ?? 1_800_000;
      const movBitrate = resolveVideoBitrate(
        baseMovBitrate,
        frames[0].width,
        frames[0].height
      );
      const movBytes = await encodeMp4Video(
        frames,
        fps,
        (pct) =>
          onStatus?.(
            startPct + Math.round((pct / 100) * remainPct),
            currentLabel
          ),
        {
          bitrate: movBitrate,
          audioTrack,
          brand: 'mov',
          codec: 'hevc',
          onCodecFallback: (actual) => {
            if (actual === 'h264') {
              currentLabel =
                'HEVC unavailable in browser — encoding H.264 QuickTime (.mov)...';
            }
          },
        }
      );
      onStatus?.(100, 'Ready');
      triggerDownload(
        new Blob([movBytes.buffer as ArrayBuffer], {type: 'video/quicktime'}),
        `${baseName}.mov`
      );
      crayonAudio.playExportComplete();
    } else {
      const codecLabel =
        movCodec === 'rle'
          ? 'Apple Animation QuickTime'
          : movCodec === 'jpeg'
            ? 'Photo-JPEG QuickTime'
            : movCodec === 'png'
              ? 'Apple PNG QuickTime'
              : movCodec === 'raw'
                ? 'Uncompressed QuickTime'
                : 'Cinepak QuickTime';
      onStatus?.(startPct, `Encoding ${codecLabel} (.mov)...`);
      const pcm22050 = settings.includeAudio
        ? synthesizeCrayonAudioSamples(activities, fps, 22050)
        : null;
      const jpegQ =
        settings.mp4Quality === 'high'
          ? 0.96
          : settings.mp4Quality === 'compact'
            ? 0.8
            : 0.91;
      const movBytes = await encodeQuickTimeMov(
        frames,
        fps,
        movCodec,
        (pct) =>
          onStatus?.(
            startPct + Math.round((pct / 100) * remainPct),
            `Encoding ${codecLabel} (.mov)...`
          ),
        pcm22050,
        jpegQ
      );
      onStatus?.(100, 'Ready');
      triggerDownload(
        new Blob([movBytes.buffer as ArrayBuffer], {type: 'video/quicktime'}),
        `${baseName}.mov`
      );
      crayonAudio.playExportComplete();
    }
  } else if (format === 'webm' || format === 'mkv') {
    const isMkv = format === 'mkv';
    const label = isMkv
      ? 'Encoding Matroska video (.mkv)...'
      : 'Encoding WebM video (.webm)...';
    onStatus?.(startPct, label);
    const pcm44100 = settings.includeAudio
      ? synthesizeCrayonAudioSamples(activities, fps, 44100)
      : null;
    const baseWebmBitrate =
      MP4_QUALITY_PRESETS[settings.mp4Quality]?.bitrate ?? 1_800_000;
    const webmBitrate = resolveVideoBitrate(
      baseWebmBitrate,
      frames[0].width,
      frames[0].height
    );
    const webmBlob = await encodeWebmVideo(
      frames,
      fps,
      (pct) =>
        onStatus?.(startPct + Math.round((pct / 100) * remainPct), label),
      {bitrate: webmBitrate, pcmSamples: pcm44100, sampleRate: 44100}
    );
    const finalBlob = isMkv
      ? await convertWebmBlobToMatroskaBlob(webmBlob)
      : webmBlob;
    onStatus?.(100, 'Ready');
    triggerDownload(finalBlob, `${baseName}.${isMkv ? 'mkv' : 'webm'}`);
    crayonAudio.playExportComplete();
  } else {
    const isWinScr = format === 'win-scr';
    const isMacSaver = format === 'mac-saver';
    const isM4v = format === 'm4v';
    const requestedCodec: Mp4CodecId = settings.mp4Codec ?? 'h264';
    const codecTag = requestedCodec === 'hevc' ? 'H.265/HEVC' : 'H.264';
    let stageLabel = isWinScr
      ? `Encoding Windows x64 screensaver video (${codecTag})...`
      : isMacSaver
        ? `Encoding macOS screensaver video (${codecTag})...`
        : isM4v
          ? `Encoding Apple M4V ${codecTag} video (.m4v)...`
          : `Encoding MP4 ${codecTag} video (.mp4)...`;
    onStatus?.(startPct, stageLabel);
    let audioTrack: Mp4AudioTrackData | null = null;
    if (settings.includeAudio) {
      const pcm44100 = synthesizeCrayonAudioSamples(activities, fps, 44100);
      audioTrack = await tryEncodeAacForMp4(pcm44100, 44100);
    }
    const baseMp4Bitrate =
      MP4_QUALITY_PRESETS[settings.mp4Quality]?.bitrate ?? 1_800_000;
    const mp4Bitrate = resolveVideoBitrate(
      baseMp4Bitrate,
      frames[0].width,
      frames[0].height
    );
    const mp4Span = isWinScr || isMacSaver ? Math.max(8, remainPct - 8) : remainPct;
    const mp4Bytes = await encodeMp4Video(
      frames,
      fps,
      (pct) =>
        onStatus?.(
          startPct + Math.round((pct / 100) * mp4Span),
          stageLabel
        ),
      {
        bitrate: mp4Bitrate,
        audioTrack,
        brand: isM4v ? 'm4v' : 'mp4',
        codec: requestedCodec,
        onCodecFallback: (actual) => {
          if (actual === 'h264') {
            stageLabel = isWinScr
              ? 'HEVC unavailable — encoding Windows screensaver (H.264)...'
              : isMacSaver
                ? 'HEVC unavailable — encoding macOS screensaver (H.264)...'
                : isM4v
                  ? 'HEVC unavailable — encoding Apple M4V (H.264)...'
                  : 'HEVC unavailable — encoding MP4 (H.264)...';
          }
        },
      }
    );

    if (isWinScr || isMacSaver) {
      onStatus?.(
        94,
        isWinScr
          ? 'Packaging Windows 64-bit (.scr) screensaver...'
          : 'Packaging macOS (.saver) screensaver bundle...'
      );
      const posterPng = await imageDataToPngBytes(frames[frames.length - 1]);
      const zipBytes = isWinScr
        ? buildWindows64ScreensaverZip({
            baseName,
            mp4Bytes,
            thumbnailPngBytes: posterPng,
            width: frames[0].width,
            height: frames[0].height,
            fps,
            includeAudio: settings.includeAudio,
          })
        : buildMacOsScreensaverZip({
            baseName,
            mp4Bytes,
            thumbnailPngBytes: posterPng,
            width: frames[0].width,
            height: frames[0].height,
            fps,
            includeAudio: settings.includeAudio,
          });
      onStatus?.(100, 'Ready');
      triggerDownload(
        new Blob([zipBytes.buffer as ArrayBuffer], {type: 'application/zip'}),
        isWinScr
          ? `${baseName}_Windows_x64_Screensaver.zip`
          : `${baseName}_macOS_Screensaver.zip`
      );
      crayonAudio.playExportComplete();
      return;
    }

    onStatus?.(100, 'Ready');
    triggerDownload(
      new Blob([mp4Bytes.buffer as ArrayBuffer], {
        type: isM4v ? 'video/x-m4v' : 'video/mp4',
      }),
      `${baseName}.${isM4v ? 'm4v' : 'mp4'}`
    );
    crayonAudio.playExportComplete();
  }
}

export async function exportRecordedVideoFrames(
  format: RecordVideoFormat,
  frames: ImageData[],
  activities: FrameAudioActivity[],
  fps: number,
  baseName: string,
  settings: ExportSettings = DEFAULT_EXPORT_SETTINGS,
  onStatus?: (pct: number, stage: string) => void
): Promise<void> {
  if (frames.length === 0) return;
  const finalFrames = frames.slice();
  const finalActivities = activities.slice();

  // Brief final hold on the finished recorded artwork
  const holdCount = Math.min(
    fps * 2,
    Math.max(0, Math.round(settings.videoHoldSeconds * fps))
  );
  const lastFrame = finalFrames[finalFrames.length - 1];
  for (let h = 0; h < holdCount; h++) {
    finalFrames.push(lastFrame);
    finalActivities.push({
      strokeDistance: 0,
      avgSpeed: 0,
      avgPressure: 0,
      isSide: false,
    });
  }

  await encodeAndDownloadVideoFrames(
    format,
    finalFrames,
    finalActivities,
    fps,
    baseName,
    settings,
    onStatus,
    8
  );
}

export async function exportVideoFile(
  format: VideoExportOutputFormat,
  paperStock: PaperStock,
  segments: RecordedSegment[],
  crumbsClearedBeforeSegment: number,
  sourceWidth: number,
  sourceHeight: number,
  baseName: string,
  onStatus?: (pct: number, stage: string) => void,
  settings: ExportSettings = DEFAULT_EXPORT_SETTINGS,
  initialWaxImageData?: ImageData | null,
  animationSequence?: {frames: ExportAnimationFrame[]; fps: number} | null,
  paperDeepRelief = false,
  videoBackground?: VideoBackgroundRenderConfig | null,
  initialWashImageData?: ImageData | null
): Promise<void> {
  const fps = settings.videoFps;
  const isCelAnimation = Boolean(
    animationSequence && animationSequence.frames.length > 1
  );

  // Fast path for Animated GIF & APNG cel flipbooks: avoid duplicating identical held frames
  if ((format === 'gif' || format === 'apng') && isCelAnimation) {
    const isApng = format === 'apng';
    onStatus?.(
      10,
      isApng
        ? 'Preparing flipbook APNG frames...'
        : 'Preparing flipbook GIF frames...'
    );
    const res = resolveVideoExportDimensions(settings, sourceWidth, sourceHeight);
    const targetW = res.width;
    const targetH = res.height;

    const backdropCanvas =
      settings.includeVideoBackground && videoBackground
        ? await prepareVideoBackdropCanvas(targetW, targetH, videoBackground)
        : null;

    const paper = document.createElement('canvas');
    paper.width = sourceWidth;
    paper.height = sourceHeight;
    renderPaperBackground(paper, paperStock, paperDeepRelief);

    let relief: HTMLCanvasElement | null = null;
    if (paperDeepRelief) {
      relief = document.createElement('canvas');
      relief.width = sourceWidth;
      relief.height = sourceHeight;
      renderPaperReliefOverlay(relief);
    }

    const wash = document.createElement('canvas');
    wash.width = sourceWidth;
    wash.height = sourceHeight;
    const washCtx = wash.getContext('2d');

    const wax = document.createElement('canvas');
    wax.width = sourceWidth;
    wax.height = sourceHeight;
    const waxCtx = wax.getContext('2d');

    const crumbs = document.createElement('canvas');
    crumbs.width = sourceWidth;
    crumbs.height = sourceHeight;
    const crumbsCtx = crumbs.getContext('2d');

    const composite = document.createElement('canvas');
    composite.width = targetW;
    composite.height = targetH;
    const compCtx = composite.getContext('2d', {willReadFrequently: true});

    if (!waxCtx || !washCtx || !crumbsCtx || !compCtx) return;
    compCtx.imageSmoothingEnabled = true;
    compCtx.imageSmoothingQuality = 'high';

    const gifFrames: ImageData[] = [];
    const frameDurationsMs: number[] = [];
    const baseMs = 1000 / Math.max(1, animationSequence!.fps);

    for (let i = 0; i < animationSequence!.frames.length; i++) {
      const cel = animationSequence!.frames[i];
      if (cel.washImageData) {
        washCtx.putImageData(cel.washImageData, 0, 0);
      } else {
        washCtx.clearRect(0, 0, sourceWidth, sourceHeight);
      }
      waxCtx.putImageData(cel.waxImageData, 0, 0);
      crumbsCtx.putImageData(cel.crumbsImageData, 0, 0);

      compositeFramedSheetOntoCanvas(
        compCtx,
        targetW,
        targetH,
        paper,
        wax,
        relief,
        crumbs,
        null,
        settings.includeCrumbs,
        backdropCanvas,
        wash
      );

      gifFrames.push(compCtx.getImageData(0, 0, targetW, targetH));
      frameDurationsMs.push(Math.round(baseMs * Math.max(1, cel.holdFrames ?? 1)));
      onStatus?.(
        10 + Math.round(((i + 1) / animationSequence!.frames.length) * 30),
        'Rendering flipbook cels...'
      );
    }

    if (settings.videoHoldSeconds > 0 && frameDurationsMs.length > 0) {
      frameDurationsMs[frameDurationsMs.length - 1] += Math.round(
        settings.videoHoldSeconds * 1000
      );
    }

    if (format === 'apng') {
      onStatus?.(45, 'Encoding animated flipbook (.apng)...');
      const apngBytes = await encodeAnimatedPng(gifFrames, animationSequence!.fps, {
        loop: settings.gifLoop,
        frameDurationsMs,
        onProgress: (pct) =>
          onStatus?.(
            45 + Math.round(pct * 0.55),
            'Encoding animated flipbook (.apng)...'
          ),
      });
      onStatus?.(100, 'Ready');
      triggerDownload(
        new Blob([apngBytes.buffer as ArrayBuffer], {type: 'image/apng'}),
        `${baseName}.apng`
      );
      crayonAudio.playExportComplete();
      return;
    }

    onStatus?.(45, 'Encoding animated flipbook (.gif)...');
    const gifBytes = await encodeAnimatedGif(gifFrames, animationSequence!.fps, {
      loop: settings.gifLoop,
      frameDurationsMs,
      onProgress: (pct) =>
        onStatus?.(45 + Math.round(pct * 0.55), 'Encoding animated flipbook (.gif)...'),
    });
    onStatus?.(100, 'Ready');
    triggerDownload(
      new Blob([gifBytes.buffer as ArrayBuffer], {type: 'image/gif'}),
      `${baseName}.gif`
    );
    crayonAudio.playExportComplete();
    return;
  }

  onStatus?.(
    5,
    isCelAnimation
      ? 'Rendering animation cels...'
      : 'Rendering crayon strokes...'
  );

  const rendered = isCelAnimation
    ? await renderAnimationSequenceFrames(
        paperStock,
        animationSequence!.frames,
        animationSequence!.fps,
        sourceWidth,
        sourceHeight,
        settings,
        (pct) =>
          onStatus?.(Math.round(pct * 0.45), 'Rendering animation cels...'),
        paperDeepRelief,
        videoBackground
      )
    : await renderTimelapseFrames(
        paperStock,
        segments,
        crumbsClearedBeforeSegment,
        sourceWidth,
        sourceHeight,
        (pct) =>
          onStatus?.(Math.round(pct * 0.45), 'Rendering crayon strokes...'),
        settings,
        initialWaxImageData,
        paperDeepRelief,
        videoBackground,
        initialWashImageData
      );

  const {frames, activities} = rendered;
  if (frames.length === 0) return;

  await encodeAndDownloadVideoFrames(
    format,
    frames,
    activities,
    fps,
    baseName,
    settings,
    onStatus,
    50
  );
}

export async function renderVideoBlob(
  format: 'mp4' | 'webm',
  paperStock: PaperStock,
  segments: RecordedSegment[],
  crumbsClearedBeforeSegment: number,
  sourceWidth: number,
  sourceHeight: number,
  onStatus?: (pct: number, stage: string) => void,
  settings: ExportSettings = DEFAULT_EXPORT_SETTINGS,
  initialWaxImageData?: ImageData | null,
  animationSequence?: {frames: ExportAnimationFrame[]; fps: number} | null,
  paperDeepRelief = false,
  videoBackground?: VideoBackgroundRenderConfig | null,
  initialWashImageData?: ImageData | null
): Promise<{blob: Blob; mimeType: string; extension: 'mp4' | 'webm'} | null> {
  const fps = settings.videoFps;
  const isCelAnimation = Boolean(
    animationSequence && animationSequence.frames.length > 1
  );

  onStatus?.(
    5,
    isCelAnimation
      ? 'Rendering animation cels...'
      : 'Rendering crayon strokes...'
  );

  const rendered = isCelAnimation
    ? await renderAnimationSequenceFrames(
        paperStock,
        animationSequence!.frames,
        animationSequence!.fps,
        sourceWidth,
        sourceHeight,
        settings,
        (pct) =>
          onStatus?.(Math.round(pct * 0.45), 'Rendering animation cels...'),
        paperDeepRelief,
        videoBackground
      )
    : await renderTimelapseFrames(
        paperStock,
        segments,
        crumbsClearedBeforeSegment,
        sourceWidth,
        sourceHeight,
        (pct) =>
          onStatus?.(Math.round(pct * 0.45), 'Rendering crayon strokes...'),
        settings,
        initialWaxImageData,
        paperDeepRelief,
        videoBackground,
        initialWashImageData
      );

  const {frames, activities} = rendered;
  if (frames.length === 0) return null;

  const startPct = 50;
  const remainPct = 50;
  const baseBitrate =
    MP4_QUALITY_PRESETS[settings.mp4Quality]?.bitrate ?? 1_800_000;
  const bitrate = resolveVideoBitrate(
    baseBitrate,
    frames[0].width,
    frames[0].height
  );

  if (format === 'webm') {
    onStatus?.(startPct, 'Encoding WebM video (.webm)...');
    const pcm44100 = settings.includeAudio
      ? synthesizeCrayonAudioSamples(activities, fps, 44100)
      : null;
    const webmBlob = await encodeWebmVideo(
      frames,
      fps,
      (pct) =>
        onStatus?.(
          startPct + Math.round((pct / 100) * remainPct),
          'Encoding WebM video (.webm)...'
        ),
      {bitrate, pcmSamples: pcm44100, sampleRate: 44100}
    );
    onStatus?.(100, 'Video ready to upload');
    return {
      blob: webmBlob,
      mimeType: webmBlob.type || 'video/webm',
      extension: 'webm',
    };
  }

  const requestedCodec: Mp4CodecId = settings.mp4Codec ?? 'h264';
  let mp4StageLabel =
    requestedCodec === 'hevc'
      ? 'Encoding MP4 H.265/HEVC video (.mp4)...'
      : 'Encoding MP4 video (.mp4)...';
  onStatus?.(startPct, mp4StageLabel);
  let audioTrack: Mp4AudioTrackData | null = null;
  if (settings.includeAudio) {
    const pcm44100 = synthesizeCrayonAudioSamples(activities, fps, 44100);
    audioTrack = await tryEncodeAacForMp4(pcm44100, 44100);
  }
  const mp4Bytes = await encodeMp4Video(
    frames,
    fps,
    (pct) =>
      onStatus?.(
        startPct + Math.round((pct / 100) * remainPct),
        mp4StageLabel
      ),
    {
      bitrate,
      audioTrack,
      codec: requestedCodec,
      onCodecFallback: (actual) => {
        if (actual === 'h264') {
          mp4StageLabel = 'HEVC unavailable — encoding MP4 (H.264)...';
        }
      },
    }
  );
  onStatus?.(100, 'Video ready to upload');
  return {
    blob: new Blob([mp4Bytes.buffer as ArrayBuffer], {type: 'video/mp4'}),
    mimeType: 'video/mp4',
    extension: 'mp4',
  };
}
