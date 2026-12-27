import type {
  CrayonCollectionId,
  CrayonColor,
  CrayonSettingsConfig,
  CrayonSizeId,
  CrayonTipMode,
  PaperStockId,
} from '../data/crayons64';
import {
  CRAYON_COLLECTIONS,
  CRAYON_SIZES,
  DEFAULT_CRAYON_SETTINGS,
  normalizeHex,
  PAPER_STOCKS,
} from '../data/crayons64';
import {
  CLASSIC_LIGHT_THEME_ID,
  type StudioTheme,
} from '../data/studioThemes';
import {
  DEFAULT_CURSOR_SETTINGS,
  HAND_CURSOR_TONES,
  type CursorSettingsConfig,
} from '../components/DrawingHandCursor';
import {
  BACKGROUND_MUSIC_TRACKS,
  DEFAULT_BGM_TRACK_ID,
  type BackgroundMusicTrackId,
} from '../components/BackgroundMusicControl';
import {
  DEFAULT_REVERB_CONFIG,
  normalizeReverbConfig,
  type ReverbConfig,
} from './reverbEffect';
import {
  DEFAULT_CANVAS_SETTINGS,
  clampCanvasDimension,
  type CanvasSettingsConfig,
  type GradientPreset,
} from './gradientConfig';
import {
  DEFAULT_EXPORT_SETTINGS,
  IMAGE_SCALE_OPTIONS,
  clampImagePixelDim,
  clampVideoPixelDim,
  type ExportSettings,
  type ImageScaleOption,
  type RecordVideoFormat,
} from './exportFormats';
import {getMallBackgroundById} from '../data/mallBackgrounds';
import {
  DEFAULT_SCREENSAVER_CONFIG,
  type ScreensaverConfig,
} from '../components/IdleScreensaverOverlay';
import {
  DEFAULT_WAX_SCRAPER_CONFIG,
  type WaxScraperConfig,
} from './waxScraper';
import {
  DEFAULT_WATERCOLOR_CONFIG,
  type WatercolorToolConfig,
} from './watercolorEngine';
import {
  DEFAULT_FILL_BUCKET_CONFIG,
  type FillBucketConfig,
} from './waxFillBucket';
import {
  DEFAULT_FUN_TOOLS_CONFIG,
  type FunToolsConfig,
} from './funTools';
import {
  DEFAULT_TEXT_TOOL_CONFIG,
  type TextToolConfig,
} from './textTool';
import type {HelpVoiceGender} from './voiceHelp';

export const SETTINGS_SCHEMA_VERSION = 1;
export const QUICK_SETTINGS_STORAGE_KEY = 'crayon64_quick_settings_snapshot_v1';

const MAX_FAVORITE_IDS = 64;
const MAX_CUSTOM_CRAYONS = 50;
const MAX_CUSTOM_THEMES = 20;
const MAX_CUSTOM_GRADIENTS = 20;

export interface StudioSettingsBundle {
  paper: {
    paperStockId: PaperStockId;
    customPaperHex: string;
    paperDeepRelief: boolean;
  };
  crayon: {
    tipMode: CrayonTipMode;
    crayonSizeId: CrayonSizeId;
    pressureLevel: number;
    activeCollectionId: CrayonCollectionId;
    crayonSettings: CrayonSettingsConfig;
    favoriteIds: string[];
    customCrayons: CrayonColor[];
  };
  appearance: {
    activeThemeId: string;
    customThemes: StudioTheme[];
    cursorSettings: CursorSettingsConfig;
    subToolbarOpen: boolean;
    kidsMode: boolean;
  };
  audio: {
    soundEnabled: boolean;
    cartoonSfxEnabled: boolean;
    menuHoverSoundEnabled: boolean;
    menuSelectSoundEnabled: boolean;
    soundVolumeGain: number;
    studioReverbConfig: ReverbConfig;
    bgmEnabled: boolean;
    bgmTrackId: BackgroundMusicTrackId;
    bgmVolume: number;
  };
  canvas: {
    canvasSettings: CanvasSettingsConfig;
    customGradients: GradientPreset[];
  };
  export: {
    exportSettings: ExportSettings;
    recordFormat: RecordVideoFormat;
  };
  backdrop: {
    mallBgId: string | null;
    mallBgBlur: number;
    mallBgDim: number;
  };
  screensaver: ScreensaverConfig;
  tools: {
    waxScraperConfig: WaxScraperConfig;
    watercolorConfig: WatercolorToolConfig;
    fillBucketConfig: FillBucketConfig;
    funToolsConfig: FunToolsConfig;
    textToolConfig: TextToolConfig;
  };
  misc: {
    helpVoiceGender: HelpVoiceGender;
  };
}

export interface SavedSettingsProfile {
  id: string;
  ownerId: string;
  name: string;
  description: string;
  schemaVersion: number;
  settings: StudioSettingsBundle;
  createdAtMs: number;
  updatedAtMs: number;
}

export interface SettingsFileEnvelope {
  app: 'crayon-64-studio';
  kind: 'settings-profile';
  schemaVersion: number;
  profileName: string;
  exportedAt: string;
  settings: StudioSettingsBundle;
}

export interface QuickSnapshotEnvelope {
  savedAtMs: number;
  name: string;
  schemaVersion: number;
  settings: StudioSettingsBundle;
}

function isPlainObject(v: unknown): v is Record<string, unknown> {
  return Boolean(v) && typeof v === 'object' && !Array.isArray(v);
}

function clampNum(v: unknown, min: number, max: number, fallback: number): number {
  if (typeof v !== 'number' || !Number.isFinite(v)) return fallback;
  return Math.max(min, Math.min(max, v));
}

function safeHex(v: unknown, fallback: string): string {
  if (typeof v !== 'string') return fallback;
  const trimmed = v.trim();
  if (/^#[0-9A-Fa-f]{6}$/.test(trimmed)) return trimmed.toUpperCase();
  return fallback;
}

function safeStr(v: unknown, maxLen: number, fallback: string): string {
  if (typeof v !== 'string') return fallback;
  // Never store embedded binary/data URLs inside settings profiles
  if (v.startsWith('data:') || v.length > maxLen * 4) return fallback;
  return v.slice(0, maxLen);
}

/**
 * Recursively strips `undefined` and non-finite numeric values so objects
 * serialize cleanly to native Firestore maps and lists.
 */
export function stripUndefinedDeep<T>(value: T): T {
  if (value === null || typeof value !== 'object') {
    if (typeof value === 'number' && !Number.isFinite(value)) {
      return 0 as T;
    }
    return value;
  }
  if (Array.isArray(value)) {
    return value
      .filter((item) => item !== undefined)
      .map((item) => stripUndefinedDeep(item)) as T;
  }
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
    if (v === undefined) continue;
    out[k] = stripUndefinedDeep(v);
  }
  return out as T;
}

function sanitizeCustomCrayons(raw: unknown): CrayonColor[] {
  if (!Array.isArray(raw)) return [];
  const result: CrayonColor[] = [];
  for (const item of raw.slice(0, MAX_CUSTOM_CRAYONS)) {
    if (!isPlainObject(item)) continue;
    const id = safeStr(item.id, 64, '');
    const name = safeStr(item.name, 48, '');
    const hex = safeHex(item.hex, '');
    if (!id || !name || !hex) continue;
    const norm = normalizeHex(hex);
    if (!norm) continue;
    const rgbRaw = item.rgb;
    const rgb: [number, number, number] =
      Array.isArray(rgbRaw) &&
      rgbRaw.length === 3 &&
      rgbRaw.every((n) => typeof n === 'number' && Number.isFinite(n))
        ? [
            Math.max(0, Math.min(255, Math.round(rgbRaw[0]))),
            Math.max(0, Math.min(255, Math.round(rgbRaw[1]))),
            Math.max(0, Math.min(255, Math.round(rgbRaw[2]))),
          ]
        : [
            parseInt(norm.slice(1, 3), 16),
            parseInt(norm.slice(3, 5), 16),
            parseInt(norm.slice(5, 7), 16),
          ];
    const crayon: CrayonColor = {
      id,
      name,
      hex: norm,
      rgb,
      row: 'custom',
      isCustom: true,
    };
    if (typeof item.isLight === 'boolean') crayon.isLight = item.isLight;
    if (Array.isArray(item.rainbowStops)) {
      const stops = item.rainbowStops
        .filter((s): s is string => typeof s === 'string' && /^#[0-9A-Fa-f]{6}$/.test(s))
        .slice(0, 8);
      if (stops.length >= 2) crayon.rainbowStops = stops;
    }
    result.push(crayon);
  }
  return result;
}

function sanitizeCustomThemes(raw: unknown): StudioTheme[] {
  if (!Array.isArray(raw)) return [];
  const result: StudioTheme[] = [];
  for (const item of raw.slice(0, MAX_CUSTOM_THEMES)) {
    if (!isPlainObject(item) || !isPlainObject(item.palette)) continue;
    const id = safeStr(item.id, 64, '');
    const name = safeStr(item.name, 48, '');
    if (!id || !name) continue;
    const deskBg = safeHex(item.palette.deskBg, '');
    const barBg = safeHex(item.palette.barBg, '');
    const surface = safeHex(item.palette.surface, '');
    const surfaceAlt = safeHex(item.palette.surfaceAlt, '');
    const border = safeHex(item.palette.border, '');
    const text = safeHex(item.palette.text, '');
    const accent = safeHex(item.palette.accent, '');
    if (!deskBg || !barBg || !surface || !surfaceAlt || !border || !text || !accent) {
      continue;
    }
    result.push({
      id,
      name,
      isBuiltIn: false,
      palette: {deskBg, barBg, surface, surfaceAlt, border, text, accent},
    });
  }
  return result;
}

function sanitizeCustomGradients(raw: unknown): GradientPreset[] {
  if (!Array.isArray(raw)) return [];
  const result: GradientPreset[] = [];
  for (const item of raw.slice(0, MAX_CUSTOM_GRADIENTS)) {
    if (!isPlainObject(item) || !Array.isArray(item.stops)) continue;
    const id = safeStr(item.id, 64, '');
    const name = safeStr(item.name, 48, '');
    const stops = item.stops
      .filter((s): s is string => typeof s === 'string' && /^#[0-9A-Fa-f]{6}$/.test(s))
      .slice(0, 8);
    if (!id || !name || stops.length < 2) continue;
    result.push({
      id,
      name,
      stops,
      isCustom: true,
    });
  }
  return result;
}

const VALID_RECORD_FORMATS = new Set<RecordVideoFormat>([
  'mp4',
  'm4v',
  'webm',
  'mkv',
  'wmv',
  'mov',
  'avi',
  'mjpeg',
  'apng',
  'gif',
]);

export function sanitizeStudioSettingsBundle(
  raw: unknown,
  fallback?: StudioSettingsBundle
): StudioSettingsBundle {
  const src = isPlainObject(raw) ? raw : {};
  const fbPaper = fallback?.paper ?? {
    paperStockId: 'white' as PaperStockId,
    customPaperHex: '#E6D8C5',
    paperDeepRelief: false,
  };
  const fbCrayon = fallback?.crayon ?? {
    tipMode: 'classic' as CrayonTipMode,
    crayonSizeId: 'md' as CrayonSizeId,
    pressureLevel: 0.76,
    activeCollectionId: 'classic' as CrayonCollectionId,
    crayonSettings: {...DEFAULT_CRAYON_SETTINGS},
    favoriteIds: [],
    customCrayons: [],
  };
  const fbAppearance = fallback?.appearance ?? {
    activeThemeId: CLASSIC_LIGHT_THEME_ID,
    customThemes: [],
    cursorSettings: {...DEFAULT_CURSOR_SETTINGS},
    subToolbarOpen: true,
    kidsMode: false,
  };
  const fbAudio = fallback?.audio ?? {
    soundEnabled: false,
    cartoonSfxEnabled: true,
    menuHoverSoundEnabled: true,
    menuSelectSoundEnabled: true,
    soundVolumeGain: 1.0,
    studioReverbConfig: {...DEFAULT_REVERB_CONFIG},
    bgmEnabled: true,
    bgmTrackId: DEFAULT_BGM_TRACK_ID,
    bgmVolume: 0.38,
  };
  const fbCanvas = fallback?.canvas ?? {
    canvasSettings: {...DEFAULT_CANVAS_SETTINGS},
    customGradients: [],
  };
  const fbExport = fallback?.export ?? {
    exportSettings: {...DEFAULT_EXPORT_SETTINGS},
    recordFormat: 'mp4' as RecordVideoFormat,
  };
  const fbBackdrop = fallback?.backdrop ?? {
    mallBgId: null,
    mallBgBlur: 2,
    mallBgDim: 20,
  };
  const fbScreensaver = fallback?.screensaver ?? {...DEFAULT_SCREENSAVER_CONFIG};
  const fbTools = fallback?.tools ?? {
    waxScraperConfig: {...DEFAULT_WAX_SCRAPER_CONFIG},
    watercolorConfig: {...DEFAULT_WATERCOLOR_CONFIG},
    fillBucketConfig: {...DEFAULT_FILL_BUCKET_CONFIG},
    funToolsConfig: {...DEFAULT_FUN_TOOLS_CONFIG},
    textToolConfig: {...DEFAULT_TEXT_TOOL_CONFIG},
  };
  const fbMisc = fallback?.misc ?? {
    helpVoiceGender: 'female' as HelpVoiceGender,
  };

  // Paper
  const p = isPlainObject(src.paper) ? src.paper : {};
  const rawStockId = p.paperStockId;
  const paperStockId: PaperStockId =
    rawStockId === 'custom' ||
    (typeof rawStockId === 'string' && PAPER_STOCKS.some((s) => s.id === rawStockId))
      ? (rawStockId as PaperStockId)
      : fbPaper.paperStockId;

  // Crayon
  const c = isPlainObject(src.crayon) ? src.crayon : {};
  const tipMode: CrayonTipMode =
    c.tipMode === 'sharp' || c.tipMode === 'classic' || c.tipMode === 'side'
      ? c.tipMode
      : fbCrayon.tipMode;
  const crayonSizeId: CrayonSizeId =
    typeof c.crayonSizeId === 'string' &&
    CRAYON_SIZES.some((s) => s.id === c.crayonSizeId)
      ? (c.crayonSizeId as CrayonSizeId)
      : fbCrayon.crayonSizeId;
  const activeCollectionId: CrayonCollectionId =
    typeof c.activeCollectionId === 'string' &&
    CRAYON_COLLECTIONS.some((col) => col.id === c.activeCollectionId)
      ? (c.activeCollectionId as CrayonCollectionId)
      : fbCrayon.activeCollectionId;
  const cs = isPlainObject(c.crayonSettings) ? c.crayonSettings : {};
  const crayonSettings: CrayonSettingsConfig = {
    formula:
      cs.formula === 'classic' ||
      cs.formula === 'soft' ||
      cs.formula === 'dry' ||
      cs.formula === 'glaze'
        ? cs.formula
        : fbCrayon.crayonSettings.formula,
    waxOpacity: clampNum(cs.waxOpacity, 0.35, 1.0, fbCrayon.crayonSettings.waxOpacity),
    grainContrast: clampNum(
      cs.grainContrast,
      0.4,
      1.6,
      fbCrayon.crayonSettings.grainContrast
    ),
    glossiness: clampNum(cs.glossiness, 0, 1, fbCrayon.crayonSettings.glossiness),
    crumbLevel:
      cs.crumbLevel === 'none' ||
      cs.crumbLevel === 'natural' ||
      cs.crumbLevel === 'extra'
        ? cs.crumbLevel
        : fbCrayon.crayonSettings.crumbLevel,
    tiltAngleDeg: clampNum(
      cs.tiltAngleDeg,
      -60,
      60,
      fbCrayon.crayonSettings.tiltAngleDeg
    ),
    keepTipSharp:
      typeof cs.keepTipSharp === 'boolean'
        ? cs.keepTipSharp
        : fbCrayon.crayonSettings.keepTipSharp,
    glitterFinish:
      cs.glitterFinish === 'none' ||
      cs.glitterFinish === 'gold' ||
      cs.glitterFinish === 'silver' ||
      cs.glitterFinish === 'holo' ||
      cs.glitterFinish === 'match'
        ? cs.glitterFinish
        : fbCrayon.crayonSettings.glitterFinish,
    glitterDensity: clampNum(
      cs.glitterDensity,
      0.2,
      1.0,
      fbCrayon.crayonSettings.glitterDensity
    ),
  };
  const favoriteIds = Array.isArray(c.favoriteIds)
    ? c.favoriteIds
        .filter((id): id is string => typeof id === 'string' && id.length <= 64)
        .slice(0, MAX_FAVORITE_IDS)
    : fbCrayon.favoriteIds;
  const customCrayons =
    'customCrayons' in c ? sanitizeCustomCrayons(c.customCrayons) : fbCrayon.customCrayons;

  // Appearance
  const a = isPlainObject(src.appearance) ? src.appearance : {};
  const cur = isPlainObject(a.cursorSettings) ? a.cursorSettings : {};
  const cursorSettings: CursorSettingsConfig = {
    mode:
      cur.mode === 'hand' ||
      cur.mode === 'tool-only' ||
      cur.mode === 'crosshair' ||
      cur.mode === 'dot' ||
      cur.mode === 'system'
        ? cur.mode
        : fbAppearance.cursorSettings.mode,
    handTone:
      typeof cur.handTone === 'string' &&
      HAND_CURSOR_TONES.some((t) => t.id === cur.handTone)
        ? (cur.handTone as CursorSettingsConfig['handTone'])
        : fbAppearance.cursorSettings.handTone,
    handedness:
      cur.handedness === 'left' || cur.handedness === 'right'
        ? cur.handedness
        : fbAppearance.cursorSettings.handedness,
    scale: clampNum(cur.scale, 0.65, 1.5, fbAppearance.cursorSettings.scale),
    opacity: clampNum(cur.opacity, 0.3, 1, fbAppearance.cursorSettings.opacity),
    showTipDot:
      typeof cur.showTipDot === 'boolean'
        ? cur.showTipDot
        : fbAppearance.cursorSettings.showTipDot,
    showSizeRing:
      typeof cur.showSizeRing === 'boolean'
        ? cur.showSizeRing
        : fbAppearance.cursorSettings.showSizeRing,
    pressMotion:
      typeof cur.pressMotion === 'boolean'
        ? cur.pressMotion
        : fbAppearance.cursorSettings.pressMotion,
    followTilt:
      typeof cur.followTilt === 'boolean'
        ? cur.followTilt
        : fbAppearance.cursorSettings.followTilt,
  };

  // Audio
  const au = isPlainObject(src.audio) ? src.audio : {};
  const bgmTrackId: BackgroundMusicTrackId =
    typeof au.bgmTrackId === 'string' &&
    BACKGROUND_MUSIC_TRACKS.some((t) => t.id === au.bgmTrackId)
      ? (au.bgmTrackId as BackgroundMusicTrackId)
      : fbAudio.bgmTrackId;
  const studioReverbConfig = isPlainObject(au.studioReverbConfig)
    ? normalizeReverbConfig(au.studioReverbConfig as Partial<ReverbConfig>)
    : fbAudio.studioReverbConfig;

  // Canvas
  const cv = isPlainObject(src.canvas) ? src.canvas : {};
  const rawCanvasSettings = isPlainObject(cv.canvasSettings)
    ? (cv.canvasSettings as Partial<CanvasSettingsConfig>)
    : {};
  const canvasSettings: CanvasSettingsConfig = {
    ...fbCanvas.canvasSettings,
    ...rawCanvasSettings,
    canvasWidth:
      typeof rawCanvasSettings.canvasWidth === 'number'
        ? clampCanvasDimension(rawCanvasSettings.canvasWidth)
        : fbCanvas.canvasSettings.canvasWidth,
    canvasHeight:
      typeof rawCanvasSettings.canvasHeight === 'number'
        ? clampCanvasDimension(rawCanvasSettings.canvasHeight)
        : fbCanvas.canvasSettings.canvasHeight,
    guideSpacing: clampNum(
      rawCanvasSettings.guideSpacing,
      16,
      200,
      fbCanvas.canvasSettings.guideSpacing
    ),
    guideOpacity: clampNum(
      rawCanvasSettings.guideOpacity,
      0.05,
      1,
      fbCanvas.canvasSettings.guideOpacity
    ),
    zoomPercent: clampNum(
      rawCanvasSettings.zoomPercent,
      50,
      200,
      fbCanvas.canvasSettings.zoomPercent
    ),
  };

  // Export
  const ex = isPlainObject(src.export) ? src.export : {};
  const rawEx = isPlainObject(ex.exportSettings)
    ? (ex.exportSettings as Partial<ExportSettings>)
    : {};
  const exportSettings: ExportSettings = {
    ...fbExport.exportSettings,
    ...rawEx,
    fileNamePrefix: safeStr(
      rawEx.fileNamePrefix,
      64,
      fbExport.exportSettings.fileNamePrefix
    ),
    imageScale:
      typeof rawEx.imageScale === 'number' &&
      IMAGE_SCALE_OPTIONS.includes(rawEx.imageScale as ImageScaleOption)
        ? (rawEx.imageScale as ImageScaleOption)
        : fbExport.exportSettings.imageScale,
    customImageWidth:
      typeof rawEx.customImageWidth === 'number'
        ? clampImagePixelDim(rawEx.customImageWidth)
        : fbExport.exportSettings.customImageWidth,
    customImageHeight:
      typeof rawEx.customImageHeight === 'number'
        ? clampImagePixelDim(rawEx.customImageHeight)
        : fbExport.exportSettings.customImageHeight,
    videoResolutionMode:
      rawEx.videoResolutionMode === 'custom' ||
      rawEx.videoResolutionMode === 'preset'
        ? rawEx.videoResolutionMode
        : fbExport.exportSettings.videoResolutionMode,
    customVideoWidth:
      typeof rawEx.customVideoWidth === 'number'
        ? clampVideoPixelDim(rawEx.customVideoWidth)
        : fbExport.exportSettings.customVideoWidth,
    customVideoHeight:
      typeof rawEx.customVideoHeight === 'number'
        ? clampVideoPixelDim(rawEx.customVideoHeight)
        : fbExport.exportSettings.customVideoHeight,
    videoLockAspect:
      typeof rawEx.videoLockAspect === 'boolean'
        ? rawEx.videoLockAspect
        : fbExport.exportSettings.videoLockAspect,
  };
  const recordFormat: RecordVideoFormat =
    typeof ex.recordFormat === 'string' &&
    VALID_RECORD_FORMATS.has(ex.recordFormat as RecordVideoFormat)
      ? (ex.recordFormat as RecordVideoFormat)
      : fbExport.recordFormat;

  // Backdrop
  const bd = isPlainObject(src.backdrop) ? src.backdrop : {};
  const mallBgId =
    bd.mallBgId === null
      ? null
      : typeof bd.mallBgId === 'string'
        ? (getMallBackgroundById(bd.mallBgId)?.id ?? null)
        : fbBackdrop.mallBgId;

  // Screensaver
  const ss = isPlainObject(src.screensaver)
    ? (src.screensaver as Partial<ScreensaverConfig>)
    : {};
  const screensaver: ScreensaverConfig = {
    ...fbScreensaver,
    ...ss,
    idleSeconds: clampNum(ss.idleSeconds, 15, 3600, fbScreensaver.idleSeconds),
    marqueeText: safeStr(ss.marqueeText, 120, fbScreensaver.marqueeText),
  };

  // Tools
  const tl = isPlainObject(src.tools) ? src.tools : {};
  const rawScraper = isPlainObject(tl.waxScraperConfig)
    ? (tl.waxScraperConfig as Partial<WaxScraperConfig>)
    : {};
  const rawWater = isPlainObject(tl.watercolorConfig)
    ? (tl.watercolorConfig as Partial<WatercolorToolConfig>)
    : {};
  const rawFill = isPlainObject(tl.fillBucketConfig)
    ? (tl.fillBucketConfig as Partial<FillBucketConfig>)
    : {};
  const rawFun = isPlainObject(tl.funToolsConfig)
    ? (tl.funToolsConfig as Partial<FunToolsConfig>)
    : {};
  const rawText = isPlainObject(tl.textToolConfig)
    ? (tl.textToolConfig as Partial<TextToolConfig>)
    : {};

  // Misc
  const mi = isPlainObject(src.misc) ? src.misc : {};
  const helpVoiceGender: HelpVoiceGender =
    mi.helpVoiceGender === 'male' || mi.helpVoiceGender === 'female'
      ? mi.helpVoiceGender
      : fbMisc.helpVoiceGender;

  const bundle: StudioSettingsBundle = {
    paper: {
      paperStockId,
      customPaperHex: safeHex(p.customPaperHex, fbPaper.customPaperHex),
      paperDeepRelief:
        typeof p.paperDeepRelief === 'boolean'
          ? p.paperDeepRelief
          : fbPaper.paperDeepRelief,
    },
    crayon: {
      tipMode,
      crayonSizeId,
      pressureLevel: clampNum(c.pressureLevel, 0.01, 8.0, fbCrayon.pressureLevel),
      activeCollectionId,
      crayonSettings,
      favoriteIds,
      customCrayons,
    },
    appearance: {
      activeThemeId: safeStr(a.activeThemeId, 64, fbAppearance.activeThemeId),
      customThemes:
        'customThemes' in a
          ? sanitizeCustomThemes(a.customThemes)
          : fbAppearance.customThemes,
      cursorSettings,
      subToolbarOpen:
        typeof a.subToolbarOpen === 'boolean'
          ? a.subToolbarOpen
          : fbAppearance.subToolbarOpen,
      kidsMode:
        typeof a.kidsMode === 'boolean' ? a.kidsMode : fbAppearance.kidsMode,
    },
    audio: {
      soundEnabled:
        typeof au.soundEnabled === 'boolean'
          ? au.soundEnabled
          : fbAudio.soundEnabled,
      cartoonSfxEnabled:
        typeof au.cartoonSfxEnabled === 'boolean'
          ? au.cartoonSfxEnabled
          : fbAudio.cartoonSfxEnabled,
      menuHoverSoundEnabled:
        typeof au.menuHoverSoundEnabled === 'boolean'
          ? au.menuHoverSoundEnabled
          : fbAudio.menuHoverSoundEnabled,
      menuSelectSoundEnabled:
        typeof au.menuSelectSoundEnabled === 'boolean'
          ? au.menuSelectSoundEnabled
          : fbAudio.menuSelectSoundEnabled,
      soundVolumeGain: clampNum(au.soundVolumeGain, 0, 4, fbAudio.soundVolumeGain),
      studioReverbConfig,
      bgmEnabled:
        typeof au.bgmEnabled === 'boolean' ? au.bgmEnabled : fbAudio.bgmEnabled,
      bgmTrackId,
      bgmVolume: clampNum(au.bgmVolume, 0, 3, fbAudio.bgmVolume),
    },
    canvas: {
      canvasSettings,
      customGradients:
        'customGradients' in cv
          ? sanitizeCustomGradients(cv.customGradients)
          : fbCanvas.customGradients,
    },
    export: {
      exportSettings,
      recordFormat,
    },
    backdrop: {
      mallBgId,
      mallBgBlur: clampNum(bd.mallBgBlur, 0, 14, fbBackdrop.mallBgBlur),
      mallBgDim: clampNum(bd.mallBgDim, 0, 70, fbBackdrop.mallBgDim),
    },
    screensaver,
    tools: {
      waxScraperConfig: {
        ...fbTools.waxScraperConfig,
        ...rawScraper,
        enabled: false, // Never abruptly hijack active tool on profile load
        bladeWidth: clampNum(
          rawScraper.bladeWidth,
          2,
          44,
          fbTools.waxScraperConfig.bladeWidth
        ),
        scrapeStrength: clampNum(
          rawScraper.scrapeStrength,
          0.25,
          1.0,
          fbTools.waxScraperConfig.scrapeStrength
        ),
        edgeRoughness: clampNum(
          rawScraper.edgeRoughness,
          0,
          1,
          fbTools.waxScraperConfig.edgeRoughness
        ),
        combTeeth: Math.round(
          clampNum(rawScraper.combTeeth, 3, 7, fbTools.waxScraperConfig.combTeeth)
        ),
      },
      watercolorConfig: {
        ...fbTools.watercolorConfig,
        ...rawWater,
        enabled: false,
        brushSize: clampNum(
          rawWater.brushSize,
          24,
          160,
          fbTools.watercolorConfig.brushSize
        ),
        wetness: clampNum(rawWater.wetness, 0.15, 1, fbTools.watercolorConfig.wetness),
        opacity: clampNum(rawWater.opacity, 0.15, 0.95, fbTools.watercolorConfig.opacity),
        resistStrength: clampNum(
          rawWater.resistStrength,
          0,
          1,
          fbTools.watercolorConfig.resistStrength
        ),
      },
      fillBucketConfig: {
        ...fbTools.fillBucketConfig,
        ...rawFill,
        enabled: false,
        tolerance: clampNum(
          rawFill.tolerance,
          10,
          120,
          fbTools.fillBucketConfig.tolerance
        ),
        expandPx: Math.round(
          clampNum(rawFill.expandPx, 0, 3, fbTools.fillBucketConfig.expandPx)
        ),
        gradientStops: Array.isArray(rawFill.gradientStops)
          ? rawFill.gradientStops
              .filter((s): s is string => typeof s === 'string' && /^#[0-9A-Fa-f]{6}$/.test(s))
              .slice(0, 8)
          : fbTools.fillBucketConfig.gradientStops,
      },
      funToolsConfig: {
        ...fbTools.funToolsConfig,
        ...rawFun,
        spreadPx: clampNum(rawFun.spreadPx, 12, 90, fbTools.funToolsConfig.spreadPx),
        itemScale: clampNum(rawFun.itemScale, 0.6, 2.4, fbTools.funToolsConfig.itemScale),
      },
      textToolConfig: {
        ...fbTools.textToolConfig,
        ...rawText,
        enabled: false,
        text: safeStr(rawText.text, 80, fbTools.textToolConfig.text),
        fontSize: clampNum(rawText.fontSize, 24, 180, fbTools.textToolConfig.fontSize),
        rotationDeg: clampNum(
          rawText.rotationDeg,
          -45,
          45,
          fbTools.textToolConfig.rotationDeg
        ),
        outlineColor: safeHex(
          rawText.outlineColor,
          fbTools.textToolConfig.outlineColor
        ),
      },
    },
    misc: {
      helpVoiceGender,
    },
  };

  return stripUndefinedDeep(bundle);
}

export function summarizeSettingsBundle(bundle: StudioSettingsBundle): string[] {
  const tags: string[] = [];
  const stockLabel =
    bundle.paper.paperStockId === 'custom'
      ? `Custom Paper (${bundle.paper.customPaperHex})`
      : PAPER_STOCKS.find((s) => s.id === bundle.paper.paperStockId)?.label ??
        bundle.paper.paperStockId;
  tags.push(stockLabel);
  tags.push(`${bundle.canvas.canvasSettings.canvasWidth}x${bundle.canvas.canvasSettings.canvasHeight}`);
  tags.push(`Size ${bundle.crayon.crayonSizeId.toUpperCase()}`);
  if (bundle.audio.studioReverbConfig.preset !== 'off') {
    tags.push(`Reverb: ${bundle.audio.studioReverbConfig.preset}`);
  }
  if (bundle.appearance.kidsMode) {
    tags.push('Kids Mode');
  }
  if (bundle.crayon.customCrayons.length > 0) {
    tags.push(`${bundle.crayon.customCrayons.length} custom colors`);
  }
  if (bundle.appearance.customThemes.length > 0) {
    tags.push(`${bundle.appearance.customThemes.length} custom themes`);
  }
  return tags;
}

export function downloadSettingsJsonFile(
  bundle: StudioSettingsBundle,
  profileName: string
): void {
  const safeName = profileName.trim() || 'Crayon 64 Settings';
  const envelope: SettingsFileEnvelope = {
    app: 'crayon-64-studio',
    kind: 'settings-profile',
    schemaVersion: SETTINGS_SCHEMA_VERSION,
    profileName: safeName,
    exportedAt: new Date().toISOString(),
    settings: sanitizeStudioSettingsBundle(bundle),
  };
  const blob = new Blob([JSON.stringify(envelope, null, 2)], {
    type: 'application/json',
  });
  const slug = safeName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 48);
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `${slug || 'crayon64-settings'}.json`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function parseSettingsJsonFile(
  file: File,
  fallback?: StudioSettingsBundle
): Promise<{name: string; settings: StudioSettingsBundle}> {
  if (file.size > 1_000_000) {
    throw new Error('This file is too large to be a Crayon 64 Studio settings file.');
  }
  const text = await file.text();
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error('That file is not valid JSON.');
  }
  if (!isPlainObject(parsed)) {
    throw new Error('Invalid settings file format.');
  }
  const hasEnvelope =
    parsed.kind === 'settings-profile' && isPlainObject(parsed.settings);
  const rawSettings = hasEnvelope ? parsed.settings : parsed;
  const fallbackName = file.name.replace(/\.json$/i, '').slice(0, 64) || 'Imported Settings';
  const name = hasEnvelope
    ? safeStr(parsed.profileName, 64, fallbackName)
    : fallbackName;
  return {
    name,
    settings: sanitizeStudioSettingsBundle(rawSettings, fallback),
  };
}

export function saveQuickLocalSnapshot(
  bundle: StudioSettingsBundle,
  name = 'Quick Local Snapshot'
): QuickSnapshotEnvelope {
  const envelope: QuickSnapshotEnvelope = {
    savedAtMs: Date.now(),
    name: safeStr(name, 64, 'Quick Local Snapshot'),
    schemaVersion: SETTINGS_SCHEMA_VERSION,
    settings: sanitizeStudioSettingsBundle(bundle),
  };
  window.localStorage.setItem(QUICK_SETTINGS_STORAGE_KEY, JSON.stringify(envelope));
  return envelope;
}

export function loadQuickLocalSnapshot(
  fallback?: StudioSettingsBundle
): QuickSnapshotEnvelope | null {
  try {
    const raw = window.localStorage.getItem(QUICK_SETTINGS_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<QuickSnapshotEnvelope>;
    if (!isPlainObject(parsed) || !isPlainObject(parsed.settings)) return null;
    return {
      savedAtMs: typeof parsed.savedAtMs === 'number' ? parsed.savedAtMs : Date.now(),
      name: safeStr(parsed.name, 64, 'Quick Local Snapshot'),
      schemaVersion:
        typeof parsed.schemaVersion === 'number'
          ? parsed.schemaVersion
          : SETTINGS_SCHEMA_VERSION,
      settings: sanitizeStudioSettingsBundle(parsed.settings, fallback),
    };
  } catch {
    return null;
  }
}

export function clearQuickLocalSnapshot(): void {
  try {
    window.localStorage.removeItem(QUICK_SETTINGS_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function getQuickLocalSnapshotMeta(): {
  savedAtMs: number;
  name: string;
} | null {
  const snap = loadQuickLocalSnapshot();
  return snap ? {savedAtMs: snap.savedAtMs, name: snap.name} : null;
}
