import React, {useCallback, useEffect, useRef, useState} from 'react';
import {
  BookOpen,
  Building2,
  ChevronDown,
  Download,
  Droplets,
  Eye,
  EyeOff,
  FileImage,
  FilePlus2,
  Film,
  FlipHorizontal2,
  FlipVertical2,
  Grid3X3,
  HelpCircle,
  ImagePlus,
  Mic,
  MicOff,
  Monitor,
  Moon,
  MousePointer,
  PaintBucket,
  Palette,
  PanelTop,
  PartyPopper,
  PencilLine,
  PenTool,
  Printer,
  Redo2,
  RotateCw,
  Shapes,
  ShieldCheck,
  Smile,
  SlidersHorizontal,
  Smartphone,
  Sparkles,
  Sticker,
  Sun,
  SunMedium,
  Tv,
  Type,
  Undo2,
  Upload,
  Volume2,
  VolumeX,
  Wind,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {CrayonBox64} from './components/CrayonBox64';
import {KidsCrayonTray} from './components/KidsCrayonTray';
import {
  funBrushFromKidsTool,
  type KidsActiveTool,
  KidsModeBar,
} from './components/KidsModeBar';
import {
  AnimationTimelineBar,
  AnimFpsOption,
  TimelineFramePreview,
} from './components/AnimationTimelineBar';
import {ExportHelpModal, ExportHelpTabId} from './components/ExportHelpModal';
import {ExportSettingsModal} from './components/ExportSettingsModal';
import {FavoritePaletteBar} from './components/FavoritePaletteBar';
import {
  ImportPhotoConfirmPayload,
  ImportPhotoModal,
} from './components/ImportPhotoModal';
import {
  CANVAS_HEIGHT,
  CANVAS_WIDTH,
  CapturedCanvasFrame,
  PaperCanvas,
  PaperCanvasHandle,
  PlacedStickerUiState,
  TracePhotoOverlay,
} from './components/PaperCanvas';
import {
  StencilStudioPanel,
  StencilToolState,
} from './components/StencilStudioPanel';
import {WatercolorWashPanel} from './components/WatercolorWashPanel';
import {
  DEFAULT_WATERCOLOR_CONFIG,
  WatercolorToolConfig,
} from './utils/watercolorEngine';
import {ChalkToolPanel} from './components/ChalkToolPanel';
import {
  ChalkToolConfig,
  DEFAULT_CHALK_CONFIG,
} from './utils/chalkEngine';
import {
  disposeMidiSynthEngine,
  playMidiTrack,
  type MidiEngineKind,
  type MidiTrackPlayer,
} from './utils/midiSynthEngine';
import {
  deleteMidiFile,
  deleteSoundFontFile,
  formatMidiDisplayName,
  isValidMidiFileName,
  isValidSoundFontFileName,
  listMidiFiles,
  listSoundFontFiles,
  loadMidiFile,
  loadSoundFontFile,
  saveMidiFile,
  saveSoundFontFile,
  type StoredMidiMeta,
  type StoredSoundFontMeta,
} from './utils/midiStorage';
import {StickerStampPanel} from './components/StickerStampPanel';
import {FillBucketPanel} from './components/FillBucketPanel';
import {
  ShavingsCollectorTray,
  type ShavingsCollectorTrayHandle,
} from './components/ShavingsCollectorTray';
import {
  createSharpenerCurlBatch,
  KEEPSAKE_JAR_CAPACITY,
  type KeepsakeJarEntry,
  type KeepsakeJarState,
  sanitizeKeepsakeJarState,
  type TrayShavingInput,
} from './utils/shavingsTray';
import {
  DEFAULT_FILL_BUCKET_CONFIG,
  FillBucketConfig,
} from './utils/waxFillBucket';
import {
  DEFAULT_STICKER_STAMP_CONFIG,
  StickerStampItem,
  StickerStampToolConfig,
} from './data/stickerStampLibrary';
import {
  loadCustomStickers,
  saveCustomStickers,
} from './data/customStickers';
import {InstallAppModal} from './components/InstallAppModal';
import {StudioAboutModal} from './components/StudioAboutModal';
import {HelpSpeechTarget, StudioHelpModal} from './components/StudioHelpModal';
import {StudioMenuBar} from './components/StudioMenuBar';
import {ThemeManagerModal} from './components/ThemeManagerModal';
import {CursorSettingsModal} from './components/CursorSettingsModal';
import {CanvasSettingsModal} from './components/CanvasSettingsModal';
import {
  DEFAULT_SCREENSAVER_CONFIG,
  IdleScreensaverOverlay,
  loadScreensaverConfig,
  saveScreensaverConfig,
  type ScreensaverConfig,
} from './components/IdleScreensaverOverlay';
import {ScreensaverSettingsModal} from './components/ScreensaverSettingsModal';
import {SettingsProfilesModal} from './components/SettingsProfilesModal';
import {SoundRecorderModal} from './components/SoundRecorderModal';
import {loadAllSavedCustomFonts} from './utils/customFonts';
import {testConnection} from './utils/firebase';
import type {StudioSettingsBundle} from './utils/studioSettingsBundle';
import {
  CANVAS_SETTINGS_STORAGE_KEY,
  CanvasSettingsConfig,
  DEFAULT_CANVAS_SETTINGS,
  formatGradientCss,
  GradientPreset,
  loadSavedCanvasSettings,
  loadSavedCustomGradients,
  saveCustomGradients,
} from './utils/gradientConfig';
import {FunToolsPanel} from './components/FunToolsPanel';
import {
  DEFAULT_FUN_TOOLS_CONFIG,
  FunToolsConfig,
} from './utils/funTools';
import {WaxScraperPanel} from './components/WaxScraperPanel';
import {
  DEFAULT_WAX_SCRAPER_CONFIG,
  WaxScraperConfig,
} from './utils/waxScraper';
import {TextToolPanel} from './components/TextToolPanel';
import {ColoringPagesModal} from './components/ColoringPagesModal';
import {
  ColoringPageTemplate,
  ColoringPageToolConfig,
  DEFAULT_COLORING_PAGE_CONFIG,
} from './data/coloringPages';
import {
  DEFAULT_TEXT_TOOL_CONFIG,
  TextToolConfig,
} from './utils/textTool';
import {
  type CursorSettingsConfig,
  DEFAULT_CURSOR_SETTINGS,
  HAND_CURSOR_TONES,
  type HandCursorToneId,
} from './components/DrawingHandCursor';
import {MallBackgroundsModal} from './components/MallBackgroundsModal';
import {
  PublishYouTubeModal,
  RenderedVideoArtifact,
} from './components/PublishYouTubeModal';
import {RokuPhotoStreamsModal} from './components/RokuPhotoStreamsModal';
import {
  getMallBackgroundById,
  MALL_BG_BLUR_STORAGE_KEY,
  MALL_BG_DIM_STORAGE_KEY,
  MALL_BG_ID_STORAGE_KEY,
  MallBackgroundScene,
} from './data/mallBackgrounds';
import {
  ACTIVE_THEME_STORAGE_KEY,
  applyStudioThemeToDocument,
  CLASSIC_LIGHT_THEME_ID,
  CUSTOM_THEMES_STORAGE_KEY,
  DEFAULT_DARK_THEME_ID,
  isDarkColor,
  loadSavedCustomThemes,
  resolveActiveTheme,
  StudioTheme,
} from './data/studioThemes';
import {usePWAInstall} from './hooks/usePWAInstall';
import {
  ALL_64_CRAYONS,
  ALL_BUILT_IN_CRAYONS,
  CRAYON_SIZES,
  CrayonCollectionId,
  CrayonColor,
  CrayonSettingsConfig,
  CrayonSizeId,
  CrayonTipMode,
  createCustomCrayon,
  createCustomPaperStock,
  DEFAULT_CRAYON_SETTINGS,
  getCrayonSwatchBackground,
  normalizeHex,
  PAPER_STOCKS,
  PaperStockId,
} from './data/crayons64';
import {crayonAudio} from './utils/crayonAudio';
import {
  DEFAULT_REVERB_CONFIG,
  normalizeReverbConfig,
  type ReverbConfig,
} from './utils/reverbEffect';
import {musicGainController} from './utils/musicGainEngine';
import {
  buildExportBaseName,
  clampImagePixelDim,
  clampVideoPixelDim,
  DEFAULT_EXPORT_SETTINGS,
  ExportAnimationFrame,
  ExportFormat,
  exportRecordedVideoFrames,
  ExportSettings,
  IMAGE_SCALE_OPTIONS,
  ImageScaleOption,
  RecordVideoFormat,
  resolveImageExportDimensions,
  resolveVideoExportDimensions,
  VIDEO_FPS_OPTIONS,
  VIDEO_RESOLUTION_PRESETS,
  VideoBackgroundRenderConfig,
  type VideoFpsOption,
} from './utils/exportFormats';
import type {FrameAudioActivity} from './utils/exportAudio';
import {
  BACKGROUND_MUSIC_TRACKS,
  BackgroundMusicControl,
  type BackgroundMusicTrackId,
  DEFAULT_BGM_TRACK_ID,
  resolveBackgroundMusicTrackSrc,
} from './components/BackgroundMusicControl';
import {RecordVideoControl} from './components/RecordVideoControl';
import {renderPhotoToWaxImageData} from './utils/photoImport';
import {
  buildFullGuideSpeechText,
  buildShortcutsSpeechText,
  HELP_TIPS,
  HelpVoiceGender,
  parseHelpVoiceCommand,
  speakHelpText,
  startSingleVoiceCommandListener,
  stopHelpSpeech,
} from './utils/voiceHelp';

const CUSTOM_CRAYONS_STORAGE_KEY = 'crayon64_custom_colors_v1';
const FAVORITE_CRAYONS_STORAGE_KEY = 'crayon64_pinned_favorites_v1';
const EXPORT_SETTINGS_STORAGE_KEY = 'crayon64_export_settings_v1';
const RECORD_FORMAT_STORAGE_KEY = 'crayon64_record_format_v1';
const BGM_ENABLED_STORAGE_KEY = 'crayon64_bgm_enabled_v1';
const BGM_TRACK_STORAGE_KEY = 'crayon64_bgm_track_v2';
const BGM_VOLUME_STORAGE_KEY = 'crayon64_bgm_volume_v1';
const BGM_ACTIVE_MIDI_STORAGE_KEY = 'crayon64_active_midi_id_v1';
const BGM_ACTIVE_SF_STORAGE_KEY = 'crayon64_active_soundfont_id_v1';
const TOOL_SOUND_GAIN_STORAGE_KEY = 'crayon64_tool_sound_gain_v1';
const STUDIO_REVERB_STORAGE_KEY = 'crayon64_studio_reverb_v1';
const CUSTOM_PAPER_STORAGE_KEY = 'crayon64_custom_paper_v1';
const PAPER_RELIEF_STORAGE_KEY = 'crayon64_paper_relief_v1';
const CRAYON_SETTINGS_STORAGE_KEY = 'crayon64_crayon_settings_v1';
const HELP_VOICE_GENDER_STORAGE_KEY = 'crayon64_help_voice_gender_v1';
const DARK_MODE_STORAGE_KEY = 'crayon64_dark_mode_v1';
const HAND_CURSOR_ENABLED_STORAGE_KEY = 'crayon64_hand_cursor_v1';
const HAND_CURSOR_TONE_STORAGE_KEY = 'crayon64_hand_cursor_tone_v1';
const CURSOR_SETTINGS_STORAGE_KEY = 'crayon64_cursor_settings_v1';
const KEEPSAKE_JAR_STORAGE_KEY = 'crayon64_keepsake_jar_v1';
const KIDS_MODE_STORAGE_KEY = 'crayon64_kids_mode_v1';

const MAX_FAVORITE_CRAYONS = 16;
const DEFAULT_FAVORITE_IDS: string[] = [
  'crayon-0-6', // Red
  'crayon-2-9', // Orange
  'crayon-2-4', // Yellow
  'crayon-1-11', // Green
  'crayon-1-1', // Blue
  'crayon-0-0', // Black
];

function loadSavedFavoriteIds(): string[] {
  try {
    const raw = window.localStorage.getItem(FAVORITE_CRAYONS_STORAGE_KEY);
    if (raw === null) return DEFAULT_FAVORITE_IDS;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return DEFAULT_FAVORITE_IDS;
    return parsed
      .filter((id): id is string => typeof id === 'string')
      .slice(0, MAX_FAVORITE_CRAYONS);
  } catch {
    return DEFAULT_FAVORITE_IDS;
  }
}

const QUICK_PAPER_IDS: PaperStockId[] = [
  'white',
  'cream',
  'kraft',
  'sunshine',
  'sky',
  'chalkboard-green',
  'black',
];

function loadSavedExportSettings(): ExportSettings {
  try {
    const raw = window.localStorage.getItem(EXPORT_SETTINGS_STORAGE_KEY);
    if (!raw) return DEFAULT_EXPORT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<ExportSettings>;
    return {
      fileNamePrefix:
        typeof parsed.fileNamePrefix === 'string'
          ? parsed.fileNamePrefix
          : DEFAULT_EXPORT_SETTINGS.fileNamePrefix,
      autoGenerateFileName:
        typeof parsed.autoGenerateFileName === 'boolean'
          ? parsed.autoGenerateFileName
          : DEFAULT_EXPORT_SETTINGS.autoGenerateFileName,
      includeTimestamp:
        typeof parsed.includeTimestamp === 'boolean'
          ? parsed.includeTimestamp
          : DEFAULT_EXPORT_SETTINGS.includeTimestamp,
      includeCrumbs:
        typeof parsed.includeCrumbs === 'boolean'
          ? parsed.includeCrumbs
          : DEFAULT_EXPORT_SETTINGS.includeCrumbs,
      includeAudio:
        typeof parsed.includeAudio === 'boolean'
          ? parsed.includeAudio
          : DEFAULT_EXPORT_SETTINGS.includeAudio,
      includeVideoBackground:
        typeof parsed.includeVideoBackground === 'boolean'
          ? parsed.includeVideoBackground
          : DEFAULT_EXPORT_SETTINGS.includeVideoBackground,
      imageScale:
        typeof parsed.imageScale === 'number' &&
        IMAGE_SCALE_OPTIONS.includes(parsed.imageScale as ImageScaleOption)
          ? (parsed.imageScale as ImageScaleOption)
          : DEFAULT_EXPORT_SETTINGS.imageScale,
      imageResolutionMode:
        parsed.imageResolutionMode === 'custom' ||
        parsed.imageResolutionMode === 'scale'
          ? parsed.imageResolutionMode
          : DEFAULT_EXPORT_SETTINGS.imageResolutionMode,
      customImageWidth:
        typeof parsed.customImageWidth === 'number'
          ? clampImagePixelDim(parsed.customImageWidth)
          : DEFAULT_EXPORT_SETTINGS.customImageWidth,
      customImageHeight:
        typeof parsed.customImageHeight === 'number'
          ? clampImagePixelDim(parsed.customImageHeight)
          : DEFAULT_EXPORT_SETTINGS.customImageHeight,
      imageLockAspect:
        typeof parsed.imageLockAspect === 'boolean'
          ? parsed.imageLockAspect
          : DEFAULT_EXPORT_SETTINGS.imageLockAspect,
      jpgQuality:
        typeof parsed.jpgQuality === 'number' &&
        parsed.jpgQuality >= 0.5 &&
        parsed.jpgQuality <= 1
          ? parsed.jpgQuality
          : DEFAULT_EXPORT_SETTINGS.jpgQuality,
      webpQuality:
        typeof parsed.webpQuality === 'number' &&
        parsed.webpQuality >= 0.5 &&
        parsed.webpQuality <= 1
          ? parsed.webpQuality
          : DEFAULT_EXPORT_SETTINGS.webpQuality,
      webpTransparentPaper:
        typeof parsed.webpTransparentPaper === 'boolean'
          ? parsed.webpTransparentPaper
          : DEFAULT_EXPORT_SETTINGS.webpTransparentPaper,
      pngTransparentPaper:
        typeof parsed.pngTransparentPaper === 'boolean'
          ? parsed.pngTransparentPaper
          : DEFAULT_EXPORT_SETTINGS.pngTransparentPaper,
      imagePaperStockId:
        parsed.imagePaperStockId === 'canvas' ||
        parsed.imagePaperStockId === 'custom' ||
        PAPER_STOCKS.some((p) => p.id === parsed.imagePaperStockId)
          ? (parsed.imagePaperStockId as 'canvas' | PaperStockId)
          : DEFAULT_EXPORT_SETTINGS.imagePaperStockId,
      imageCustomPaperHex:
        typeof parsed.imageCustomPaperHex === 'string'
          ? normalizeHex(parsed.imageCustomPaperHex) ??
            DEFAULT_EXPORT_SETTINGS.imageCustomPaperHex
          : DEFAULT_EXPORT_SETTINGS.imageCustomPaperHex,
      gifLoop:
        typeof parsed.gifLoop === 'boolean'
          ? parsed.gifLoop
          : DEFAULT_EXPORT_SETTINGS.gifLoop,
      videoResolution:
        parsed.videoResolution &&
        parsed.videoResolution in VIDEO_RESOLUTION_PRESETS
          ? parsed.videoResolution
          : DEFAULT_EXPORT_SETTINGS.videoResolution,
      videoResolutionMode:
        parsed.videoResolutionMode === 'custom' ||
        parsed.videoResolutionMode === 'preset'
          ? parsed.videoResolutionMode
          : DEFAULT_EXPORT_SETTINGS.videoResolutionMode,
      customVideoWidth:
        typeof parsed.customVideoWidth === 'number'
          ? clampVideoPixelDim(parsed.customVideoWidth)
          : DEFAULT_EXPORT_SETTINGS.customVideoWidth,
      customVideoHeight:
        typeof parsed.customVideoHeight === 'number'
          ? clampVideoPixelDim(parsed.customVideoHeight)
          : DEFAULT_EXPORT_SETTINGS.customVideoHeight,
      videoLockAspect:
        typeof parsed.videoLockAspect === 'boolean'
          ? parsed.videoLockAspect
          : DEFAULT_EXPORT_SETTINGS.videoLockAspect,
      videoFps:
        typeof parsed.videoFps === 'number' &&
        (VIDEO_FPS_OPTIONS as readonly number[]).includes(parsed.videoFps)
          ? (parsed.videoFps as VideoFpsOption)
          : DEFAULT_EXPORT_SETTINGS.videoFps,
      videoPacing:
        parsed.videoPacing === 'brisk' ||
        parsed.videoPacing === 'standard' ||
        parsed.videoPacing === 'detailed'
          ? parsed.videoPacing
          : DEFAULT_EXPORT_SETTINGS.videoPacing,
      videoHoldSeconds:
        parsed.videoHoldSeconds === 0 ||
        parsed.videoHoldSeconds === 0.25 ||
        parsed.videoHoldSeconds === 0.5 ||
        parsed.videoHoldSeconds === 0.75 ||
        parsed.videoHoldSeconds === 1 ||
        parsed.videoHoldSeconds === 1.25 ||
        parsed.videoHoldSeconds === 1.75 ||
        parsed.videoHoldSeconds === 2.5 ||
        parsed.videoHoldSeconds === 3 ||
        parsed.videoHoldSeconds === 4 ||
        parsed.videoHoldSeconds === 5 ||
        parsed.videoHoldSeconds === 6 ||
        parsed.videoHoldSeconds === 8 ||
        parsed.videoHoldSeconds === 10 ||
        parsed.videoHoldSeconds === 15 ||
        parsed.videoHoldSeconds === 20 ||
        parsed.videoHoldSeconds === 30 ||
        parsed.videoHoldSeconds === 60
          ? parsed.videoHoldSeconds
          : DEFAULT_EXPORT_SETTINGS.videoHoldSeconds,
      mp4Quality:
        parsed.mp4Quality === 'compact' ||
        parsed.mp4Quality === 'balanced' ||
        parsed.mp4Quality === 'high'
          ? parsed.mp4Quality
          : DEFAULT_EXPORT_SETTINGS.mp4Quality,
      mp4Codec:
        parsed.mp4Codec === 'h264' || parsed.mp4Codec === 'hevc'
          ? parsed.mp4Codec
          : DEFAULT_EXPORT_SETTINGS.mp4Codec,
      aviCodec:
        parsed.aviCodec === 'cinepak' ||
        parsed.aviCodec === 'msvc' ||
        parsed.aviCodec === 'dib'
          ? parsed.aviCodec
          : DEFAULT_EXPORT_SETTINGS.aviCodec,
      movCodec:
        parsed.movCodec === 'cinepak' ||
        parsed.movCodec === 'rle' ||
        parsed.movCodec === 'jpeg' ||
        parsed.movCodec === 'png' ||
        parsed.movCodec === 'raw' ||
        parsed.movCodec === 'hevc'
          ? parsed.movCodec
          : DEFAULT_EXPORT_SETTINGS.movCodec,
      wmvCodec:
        parsed.wmvCodec === 'wmv1' || parsed.wmvCodec === 'wmv2'
          ? parsed.wmvCodec
          : DEFAULT_EXPORT_SETTINGS.wmvCodec,
    };
  } catch {
    return DEFAULT_EXPORT_SETTINGS;
  }
}

function loadSavedCrayonSettings(): CrayonSettingsConfig {
  try {
    const raw = window.localStorage.getItem(CRAYON_SETTINGS_STORAGE_KEY);
    if (!raw) return DEFAULT_CRAYON_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<CrayonSettingsConfig>;
    return {
      formula:
        parsed.formula === 'classic' ||
        parsed.formula === 'soft' ||
        parsed.formula === 'dry' ||
        parsed.formula === 'glaze'
          ? parsed.formula
          : DEFAULT_CRAYON_SETTINGS.formula,
      waxOpacity:
        typeof parsed.waxOpacity === 'number' &&
        parsed.waxOpacity >= 0.35 &&
        parsed.waxOpacity <= 1
          ? parsed.waxOpacity
          : DEFAULT_CRAYON_SETTINGS.waxOpacity,
      grainContrast:
        typeof parsed.grainContrast === 'number' &&
        parsed.grainContrast >= 0.4 &&
        parsed.grainContrast <= 1.6
          ? parsed.grainContrast
          : DEFAULT_CRAYON_SETTINGS.grainContrast,
      glossiness:
        typeof parsed.glossiness === 'number' &&
        parsed.glossiness >= 0 &&
        parsed.glossiness <= 1
          ? parsed.glossiness
          : DEFAULT_CRAYON_SETTINGS.glossiness,
      crumbLevel:
        parsed.crumbLevel === 'none' ||
        parsed.crumbLevel === 'natural' ||
        parsed.crumbLevel === 'extra'
          ? parsed.crumbLevel
          : DEFAULT_CRAYON_SETTINGS.crumbLevel,
      tiltAngleDeg:
        typeof parsed.tiltAngleDeg === 'number' &&
        parsed.tiltAngleDeg >= -60 &&
        parsed.tiltAngleDeg <= 60
          ? parsed.tiltAngleDeg
          : DEFAULT_CRAYON_SETTINGS.tiltAngleDeg,
      keepTipSharp:
        typeof parsed.keepTipSharp === 'boolean'
          ? parsed.keepTipSharp
          : DEFAULT_CRAYON_SETTINGS.keepTipSharp,
      glitterFinish:
        parsed.glitterFinish === 'none' ||
        parsed.glitterFinish === 'gold' ||
        parsed.glitterFinish === 'silver' ||
        parsed.glitterFinish === 'holo' ||
        parsed.glitterFinish === 'match'
          ? parsed.glitterFinish
          : DEFAULT_CRAYON_SETTINGS.glitterFinish,
      glitterDensity:
        typeof parsed.glitterDensity === 'number' &&
        parsed.glitterDensity >= 0.2 &&
        parsed.glitterDensity <= 1
          ? parsed.glitterDensity
          : DEFAULT_CRAYON_SETTINGS.glitterDensity,
    };
  } catch {
    return DEFAULT_CRAYON_SETTINGS;
  }
}

function loadSavedCustomCrayons(): CrayonColor[] {
  try {
    const raw = window.localStorage.getItem(CUSTOM_CRAYONS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (
          item
        ): item is {
          id?: string;
          name?: string;
          hex?: string;
          rainbowStops?: unknown;
        } => Boolean(item && typeof item.hex === 'string')
      )
      .map((item) => {
        const stops = Array.isArray(item.rainbowStops)
          ? item.rainbowStops.filter((s): s is string => typeof s === 'string')
          : undefined;
        return createCustomCrayon(
          typeof item.name === 'string' ? item.name : '',
          item.hex!,
          typeof item.id === 'string' ? item.id : undefined,
          stops
        );
      });
  } catch {
    return [];
  }
}

interface AnimationFrameRecord {
  id: string;
  holdFrames: number;
  captured: CapturedCanvasFrame | null;
  thumbnailUrl: string;
}

function cloneImageData(img: ImageData): ImageData {
  return new ImageData(
    new Uint8ClampedArray(img.data),
    img.width,
    img.height
  );
}

function createEmptyCanvasImageData(
  width = CANVAS_WIDTH,
  height = CANVAS_HEIGHT
): ImageData {
  return new ImageData(width, height);
}

function makeFrameId(): string {
  return `frame-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

const INITIAL_CRAYON =
  ALL_64_CRAYONS.find((c) => c.name === 'Red') ?? ALL_64_CRAYONS[6];

interface ExportOption {
  id: ExportFormat;
  label: string;
  extension: string;
  detail: string;
  kind: 'image' | 'video';
}

const EXPORT_OPTIONS: ExportOption[] = [
  {
    id: 'png',
    label: 'PNG Image',
    extension: '.png',
    detail: 'Lossless artwork',
    kind: 'image',
  },
  {
    id: 'jpg',
    label: 'JPEG Image',
    extension: '.jpg',
    detail: 'Compressed raster photo',
    kind: 'image',
  },
  {
    id: 'webp',
    label: 'WebP Image',
    extension: '.webp',
    detail: 'Modern web image & alpha',
    kind: 'image',
  },
  {
    id: 'bmp',
    label: 'Windows Bitmap',
    extension: '.bmp',
    detail: 'Uncompressed 24-bit DIB',
    kind: 'image',
  },
  {
    id: 'pict',
    label: 'Macintosh PICT',
    extension: '.pict',
    detail: 'QuickDraw PICT v2 (PackBits)',
    kind: 'image',
  },
  {
    id: 'tiff',
    label: 'TIFF Image',
    extension: '.tif',
    detail: 'Uncompressed 24-bit print RGB',
    kind: 'image',
  },
  {
    id: 'tga',
    label: 'Truevision Targa',
    extension: '.tga',
    detail: '24-bit RGB or 32-bit alpha',
    kind: 'image',
  },
  {
    id: 'svg',
    label: 'SVG Document',
    extension: '.svg',
    detail: 'Self-contained SVG artwork',
    kind: 'image',
  },
  {
    id: 'pdf',
    label: 'Vector PDF (Print)',
    extension: '.pdf',
    detail: 'Print-ready vector art print',
    kind: 'image',
  },
  {
    id: 'ico',
    label: 'Windows Icon',
    extension: '.ico',
    detail: 'Multi-size 16–256 px icon',
    kind: 'image',
  },
  {
    id: 'ppm',
    label: 'Netpbm Pixmap',
    extension: '.ppm',
    detail: 'Binary P6 24-bit RGB',
    kind: 'image',
  },
  {
    id: 'gif',
    label: 'Flipbook GIF',
    extension: '.gif',
    detail: 'Looping animated flipbook',
    kind: 'video',
  },
  {
    id: 'apng',
    label: 'Animated PNG',
    extension: '.apng',
    detail: 'Lossless 24-bit animation',
    kind: 'video',
  },
  {
    id: 'avi',
    label: 'Video for Windows',
    extension: '.avi',
    detail: 'Cinepak, MS Video 1, or DIB',
    kind: 'video',
  },
  {
    id: 'mov',
    label: 'QuickTime Movie',
    extension: '.mov',
    detail: 'Cinepak, Animation, Photo-JPEG, PNG, or Raw',
    kind: 'video',
  },
  {
    id: 'mjpeg',
    label: 'Motion JPEG',
    extension: '.mjpg',
    detail: 'Raw MJPEG frame stream',
    kind: 'video',
  },
  {
    id: 'webm',
    label: 'WebM Video',
    extension: '.webm',
    detail: 'VP9/VP8 web video + audio',
    kind: 'video',
  },
  {
    id: 'mkv',
    label: 'Matroska Video',
    extension: '.mkv',
    detail: 'MKV container + Opus audio',
    kind: 'video',
  },
  {
    id: 'wmv',
    label: 'Xbox 360 WMV',
    extension: '.wmv',
    detail: 'ASF/WMV 16:9 + PCM audio',
    kind: 'video',
  },
  {
    id: 'm4v',
    label: 'Apple M4V Video',
    extension: '.m4v',
    detail: 'H.264 + AAC for QuickTime',
    kind: 'video',
  },
  {
    id: 'mp4',
    label: 'MP4 Video',
    extension: '.mp4',
    detail: 'H.264 time-lapse video',
    kind: 'video',
  },
  {
    id: 'win-scr',
    label: 'Windows Screensaver (64-bit)',
    extension: '.scr kit',
    detail: 'Looping x64 .scr installer + MP4',
    kind: 'video',
  },
  {
    id: 'mac-saver',
    label: 'macOS Screensaver',
    extension: '.saver',
    detail: 'Native Mac .saver bundle + MP4',
    kind: 'video',
  },
  {
    id: 'flipbook-sheet',
    label: 'Printable Flipbook',
    extension: '.png',
    detail: 'Cut-and-staple numbered cel sheet',
    kind: 'image',
  },
  {
    id: 'flipbook-pdf',
    label: 'Flipnote Frames PDF',
    extension: '.pdf',
    detail: 'Multi-page frame booklet or sheet',
    kind: 'image',
  },
];

export default function App() {
  const canvasRef = useRef<PaperCanvasHandle | null>(null);
  const exportMenuRef = useRef<HTMLDivElement | null>(null);
  const paperMenuRef = useRef<HTMLDivElement | null>(null);

  const [selectedCrayon, setSelectedCrayon] =
    useState<CrayonColor>(INITIAL_CRAYON);
  const [customCrayons, setCustomCrayons] = useState<CrayonColor[]>(() =>
    loadSavedCustomCrayons()
  );
  const [favoriteIds, setFavoriteIds] = useState<string[]>(() =>
    loadSavedFavoriteIds()
  );
  const [tipMode, setTipMode] = useState<CrayonTipMode>('classic');
  const [crayonSizeId, setCrayonSizeId] = useState<CrayonSizeId>('md');
  const [activeCollectionId, setActiveCollectionId] =
    useState<CrayonCollectionId>('classic');
  const [crayonSettings, setCrayonSettings] = useState<CrayonSettingsConfig>(
    () => loadSavedCrayonSettings()
  );
  const [paperStockId, setPaperStockId] = useState<PaperStockId>('white');
  const [customPaperHex, setCustomPaperHex] = useState<string>(() => {
    try {
      const saved = window.localStorage.getItem(CUSTOM_PAPER_STORAGE_KEY);
      return saved && /^#[0-9A-F]{6}$/i.test(saved) ? saved : '#E6D8C5';
    } catch {
      return '#E6D8C5';
    }
  });
  const [paperMenuOpen, setPaperMenuOpen] = useState<boolean>(false);
  const [paperDeepRelief, setPaperDeepRelief] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem(PAPER_RELIEF_STORAGE_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [hoveredPaperLabel, setHoveredPaperLabel] = useState<string | null>(
    null
  );
  const [pressureLevel, setPressureLevel] = useState<number>(0.76);
  const [crayonWearMap, setCrayonWearMap] = useState<Record<string, number>>(
    {}
  );
  const [crayonPeelMap, setCrayonPeelMap] = useState<Record<string, number>>(
    {}
  );
  const [soundEnabled, setSoundEnabled] = useState<boolean>(false);
  const [cartoonSfxEnabled, setCartoonSfxEnabled] = useState<boolean>(() => {
    try {
      const saved = window.localStorage.getItem('crayon64_cartoon_sfx_v1');
      return saved === 'false' ? false : true;
    } catch {
      return true;
    }
  });
  const [menuHoverSoundEnabled, setMenuHoverSoundEnabled] = useState<boolean>(
    () => {
      try {
        const saved = window.localStorage.getItem('crayon64_menu_hover_sfx_v1');
        return saved === 'false' ? false : true;
      } catch {
        return true;
      }
    }
  );
  const [menuSelectSoundEnabled, setMenuSelectSoundEnabled] = useState<boolean>(
    () => {
      try {
        const saved = window.localStorage.getItem('crayon64_menu_select_sfx_v1');
        return saved === 'false' ? false : true;
      } catch {
        return true;
      }
    }
  );
  const [soundVolumeGain, setSoundVolumeGain] = useState<number>(() => {
    try {
      const saved = parseFloat(
        window.localStorage.getItem(TOOL_SOUND_GAIN_STORAGE_KEY) ?? ''
      );
      if (Number.isFinite(saved) && saved >= 0 && saved <= 4) {
        return saved;
      }
    } catch {
      // Ignore storage errors
    }
    return 1.0;
  });
  const [studioReverbConfig, setStudioReverbConfig] = useState<ReverbConfig>(
    () => {
      try {
        const raw = window.localStorage.getItem(STUDIO_REVERB_STORAGE_KEY);
        if (!raw) return {...DEFAULT_REVERB_CONFIG};
        return normalizeReverbConfig(JSON.parse(raw) as Partial<ReverbConfig>);
      } catch {
        return {...DEFAULT_REVERB_CONFIG};
      }
    }
  );
  const [customThemes, setCustomThemes] = useState<StudioTheme[]>(() =>
    loadSavedCustomThemes()
  );
  const [activeThemeId, setActiveThemeId] = useState<string>(() => {
    try {
      const saved = window.localStorage.getItem(ACTIVE_THEME_STORAGE_KEY);
      if (saved) return saved;
      if (window.localStorage.getItem(DARK_MODE_STORAGE_KEY) === 'true') {
        return DEFAULT_DARK_THEME_ID;
      }
    } catch {
      // Ignore storage errors
    }
    return CLASSIC_LIGHT_THEME_ID;
  });
  const [themesOpen, setThemesOpen] = useState<boolean>(false);
  const [settingsProfilesOpen, setSettingsProfilesOpen] =
    useState<boolean>(false);
  const activeTheme = resolveActiveTheme(activeThemeId, customThemes);
  const darkMode = isDarkColor(activeTheme.palette.surface);
  const [cursorSettingsOpen, setCursorSettingsOpen] = useState<boolean>(false);
  const [cursorSettings, setCursorSettings] = useState<CursorSettingsConfig>(
    () => {
      try {
        const raw = window.localStorage.getItem(CURSOR_SETTINGS_STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<CursorSettingsConfig>;
          return {
            mode:
              parsed.mode === 'hand' ||
              parsed.mode === 'tool-only' ||
              parsed.mode === 'crosshair' ||
              parsed.mode === 'dot' ||
              parsed.mode === 'system'
                ? parsed.mode
                : DEFAULT_CURSOR_SETTINGS.mode,
            handTone:
              parsed.handTone &&
              HAND_CURSOR_TONES.some((t) => t.id === parsed.handTone)
                ? parsed.handTone
                : DEFAULT_CURSOR_SETTINGS.handTone,
            handedness:
              parsed.handedness === 'left' || parsed.handedness === 'right'
                ? parsed.handedness
                : DEFAULT_CURSOR_SETTINGS.handedness,
            scale:
              typeof parsed.scale === 'number' &&
              parsed.scale >= 0.65 &&
              parsed.scale <= 1.5
                ? parsed.scale
                : DEFAULT_CURSOR_SETTINGS.scale,
            opacity:
              typeof parsed.opacity === 'number' &&
              parsed.opacity >= 0.3 &&
              parsed.opacity <= 1
                ? parsed.opacity
                : DEFAULT_CURSOR_SETTINGS.opacity,
            showTipDot:
              typeof parsed.showTipDot === 'boolean'
                ? parsed.showTipDot
                : DEFAULT_CURSOR_SETTINGS.showTipDot,
            showSizeRing:
              typeof parsed.showSizeRing === 'boolean'
                ? parsed.showSizeRing
                : DEFAULT_CURSOR_SETTINGS.showSizeRing,
            pressMotion:
              typeof parsed.pressMotion === 'boolean'
                ? parsed.pressMotion
                : DEFAULT_CURSOR_SETTINGS.pressMotion,
            followTilt:
              typeof parsed.followTilt === 'boolean'
                ? parsed.followTilt
                : DEFAULT_CURSOR_SETTINGS.followTilt,
          };
        }
        const legacyHand = window.localStorage.getItem(
          HAND_CURSOR_ENABLED_STORAGE_KEY
        );
        const legacyTone = window.localStorage.getItem(
          HAND_CURSOR_TONE_STORAGE_KEY
        );
        return {
          ...DEFAULT_CURSOR_SETTINGS,
          mode: legacyHand === 'false' ? 'tool-only' : 'hand',
          handTone:
            legacyTone && HAND_CURSOR_TONES.some((t) => t.id === legacyTone)
              ? (legacyTone as HandCursorToneId)
              : DEFAULT_CURSOR_SETTINGS.handTone,
        };
      } catch {
        return DEFAULT_CURSOR_SETTINGS;
      }
    }
  );
  const handCursorEnabled = cursorSettings.mode === 'hand';
  const handCursorTone = cursorSettings.handTone;
  const [bgmEnabled, setBgmEnabled] = useState<boolean>(() => {
    try {
      const saved = window.localStorage.getItem(BGM_ENABLED_STORAGE_KEY);
      return saved === 'false' ? false : true;
    } catch {
      return true;
    }
  });
  const [bgmTrackId, setBgmTrackId] = useState<BackgroundMusicTrackId>(() => {
    try {
      const saved = window.localStorage.getItem(BGM_TRACK_STORAGE_KEY);
      if (saved && BACKGROUND_MUSIC_TRACKS.some((t) => t.id === saved)) {
        return saved as BackgroundMusicTrackId;
      }
    } catch {
      // Ignore storage errors
    }
    return DEFAULT_BGM_TRACK_ID;
  });
  const [bgmVolume, setBgmVolume] = useState<number>(() => {
    try {
      const saved = parseFloat(
        window.localStorage.getItem(BGM_VOLUME_STORAGE_KEY) ?? ''
      );
      if (Number.isFinite(saved) && saved >= 0 && saved <= 3) {
        return saved;
      }
    } catch {
      // Ignore storage errors
    }
    return 0.38;
  });
  const [bgmIsPlaying, setBgmIsPlaying] = useState<boolean>(false);
  const [bgmWaitingForGesture, setBgmWaitingForGesture] =
    useState<boolean>(false);
  const bgmAudioRef = useRef<HTMLAudioElement | null>(null);
  const bgmLoadedTrackIdRef = useRef<BackgroundMusicTrackId | null>(null);
  const bgmTrackIdRef = useRef<BackgroundMusicTrackId>(bgmTrackId);
  const activeMidiPlayerRef = useRef<MidiTrackPlayer | null>(null);
  const [midiFiles, setMidiFiles] = useState<StoredMidiMeta[]>([]);
  const [activeMidiId, setActiveMidiId] = useState<string | null>(() => {
    try {
      return window.localStorage.getItem(BGM_ACTIVE_MIDI_STORAGE_KEY);
    } catch {
      return null;
    }
  });
  const [soundFontFiles, setSoundFontFiles] = useState<StoredSoundFontMeta[]>(
    []
  );
  const [activeSoundFontId, setActiveSoundFontId] = useState<string | null>(
    () => {
      try {
        return window.localStorage.getItem(BGM_ACTIVE_SF_STORAGE_KEY);
      } catch {
        return null;
      }
    }
  );
  const [midiEngine, setMidiEngine] = useState<MidiEngineKind>('builtin-synth');
  const [midiLoading, setMidiLoading] = useState<boolean>(false);
  const [midiStatusMsg, setMidiStatusMsg] = useState<string | null>(null);
  const [midiError, setMidiError] = useState<string | null>(null);
  const [midiVersion, setMidiVersion] = useState<number>(0);
  const [midiLibraryReady, setMidiLibraryReady] = useState<boolean>(false);
  const [canUndo, setCanUndo] = useState<boolean>(false);
  const [canRedo, setCanRedo] = useState<boolean>(false);
  const [hasStrokes, setHasStrokes] = useState<boolean>(false);
  const [hasCrumbs, setHasCrumbs] = useState<boolean>(false);
  const [hasWash, setHasWash] = useState<boolean>(false);
  const [watercolorDrawerOpen, setWatercolorDrawerOpen] =
    useState<boolean>(false);
  const [watercolorConfig, setWatercolorConfig] =
    useState<WatercolorToolConfig>(DEFAULT_WATERCOLOR_CONFIG);
  const [waxScraperDrawerOpen, setWaxScraperDrawerOpen] =
    useState<boolean>(false);
  const [waxScraperConfig, setWaxScraperConfig] =
    useState<WaxScraperConfig>(DEFAULT_WAX_SCRAPER_CONFIG);
  const [chalkDrawerOpen, setChalkDrawerOpen] = useState<boolean>(false);
  const [chalkConfig, setChalkConfig] =
    useState<ChalkToolConfig>(DEFAULT_CHALK_CONFIG);
  const [stickerDrawerOpen, setStickerDrawerOpen] = useState<boolean>(false);
  const [stickerStampConfig, setStickerStampConfig] =
    useState<StickerStampToolConfig>(DEFAULT_STICKER_STAMP_CONFIG);
  const [coloringPagesOpen, setColoringPagesOpen] = useState<boolean>(false);
  const [coloringPageConfig, setColoringPageConfig] =
    useState<ColoringPageToolConfig>(DEFAULT_COLORING_PAGE_CONFIG);
  const [customStickers, setCustomStickers] = useState<StickerStampItem[]>(() =>
    loadCustomStickers()
  );
  const [placedStickerUi, setPlacedStickerUi] = useState<PlacedStickerUiState>({
    count: 0,
    selectMode: false,
    selectedId: null,
    selectedName: null,
    selectedRotationDeg: 0,
    selectedMode: null,
  });
  const [fillBucketDrawerOpen, setFillBucketDrawerOpen] =
    useState<boolean>(false);
  const [fillBucketConfig, setFillBucketConfig] =
    useState<FillBucketConfig>(DEFAULT_FILL_BUCKET_CONFIG);
  const [canvasSettingsOpen, setCanvasSettingsOpen] = useState<boolean>(false);
  const [canvasSettings, setCanvasSettings] = useState<CanvasSettingsConfig>(
    () => loadSavedCanvasSettings()
  );
  useEffect(() => {
    try {
      window.localStorage.setItem(
        CANVAS_SETTINGS_STORAGE_KEY,
        JSON.stringify(canvasSettings)
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [canvasSettings]);
  const activeCanvasWidth = canvasSettings.canvasWidth;
  const activeCanvasHeight = canvasSettings.canvasHeight;
  useEffect(() => {
    setStencilState((prev) => {
      const maxX = Math.max(40, activeCanvasWidth - 40);
      const maxY = Math.max(40, activeCanvasHeight - 40);
      const cx = Math.max(40, Math.min(maxX, prev.placement.cx));
      const cy = Math.max(40, Math.min(maxY, prev.placement.cy));
      if (cx === prev.placement.cx && cy === prev.placement.cy) return prev;
      return {
        ...prev,
        placement: {...prev.placement, cx, cy},
      };
    });
  }, [activeCanvasWidth, activeCanvasHeight]);
  const [customGradients, setCustomGradients] = useState<GradientPreset[]>(() =>
    loadSavedCustomGradients()
  );
  useEffect(() => {
    saveCustomGradients(customGradients);
  }, [customGradients]);
  const handleSaveCustomGradient = useCallback((preset: GradientPreset) => {
    setCustomGradients((prev) => {
      const idx = prev.findIndex((g) => g.id === preset.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = {...preset, isCustom: true};
        return next;
      }
      return [{...preset, isCustom: true}, ...prev];
    });
    setFillBucketConfig((prev) =>
      prev.gradientPresetId === preset.id
        ? {...prev, gradientStops: preset.stops}
        : prev
    );
  }, []);
  const handleDeleteCustomGradient = useCallback((id: string) => {
    setCustomGradients((prev) => prev.filter((g) => g.id !== id));
  }, []);
  const [funToolsDrawerOpen, setFunToolsDrawerOpen] = useState<boolean>(false);
  const [funToolsConfig, setFunToolsConfig] = useState<FunToolsConfig>(
    DEFAULT_FUN_TOOLS_CONFIG
  );
  const [textToolDrawerOpen, setTextToolDrawerOpen] = useState<boolean>(false);
  const [textToolConfig, setTextToolConfig] = useState<TextToolConfig>(
    DEFAULT_TEXT_TOOL_CONFIG
  );
  const isRedAccent =
    activeTheme.id === 'crimson-red' || activeTheme.id === 'scarlet-dark';
  const handleToggleRedAccent = useCallback(() => {
    setActiveThemeId((prev) => {
      if (prev === 'crimson-red') return CLASSIC_LIGHT_THEME_ID;
      if (prev === 'scarlet-dark') return DEFAULT_DARK_THEME_ID;
      return darkMode ? 'scarlet-dark' : 'crimson-red';
    });
  }, [darkMode]);

  const isGreenAccent =
    activeTheme.id === 'forest-sage' || activeTheme.id === 'emerald-dark';
  const handleToggleGreenAccent = useCallback(() => {
    setActiveThemeId((prev) => {
      if (prev === 'forest-sage') return CLASSIC_LIGHT_THEME_ID;
      if (prev === 'emerald-dark') return DEFAULT_DARK_THEME_ID;
      return darkMode ? 'emerald-dark' : 'forest-sage';
    });
  }, [darkMode]);

  const isYellowAccent =
    activeTheme.id === 'sunny-yellow' || activeTheme.id === 'gold-dark';
  const handleToggleYellowAccent = useCallback(() => {
    setActiveThemeId((prev) => {
      if (prev === 'sunny-yellow') return CLASSIC_LIGHT_THEME_ID;
      if (prev === 'gold-dark') return DEFAULT_DARK_THEME_ID;
      return darkMode ? 'gold-dark' : 'sunny-yellow';
    });
  }, [darkMode]);

  const isBlueAccent =
    activeTheme.id === 'cobalt-blue' || activeTheme.id === 'ocean-slate';
  const handleToggleBlueAccent = useCallback(() => {
    setActiveThemeId((prev) => {
      if (prev === 'cobalt-blue') return CLASSIC_LIGHT_THEME_ID;
      if (prev === 'ocean-slate') return DEFAULT_DARK_THEME_ID;
      return darkMode ? 'ocean-slate' : 'cobalt-blue';
    });
  }, [darkMode]);

  const [subToolbarOpen, setSubToolbarOpen] = useState<boolean>(true);
  const [kidsMode, setKidsMode] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem(KIDS_MODE_STORAGE_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [kidsShowFullBox, setKidsShowFullBox] = useState<boolean>(false);
  useEffect(() => {
    try {
      window.localStorage.setItem(
        KIDS_MODE_STORAGE_KEY,
        kidsMode ? 'true' : 'false'
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [kidsMode]);

  const handleToggleKidsMode = useCallback(() => {
    setKidsMode((prev) => {
      const next = !prev;
      if (next) {
        crayonAudio.playCartoonBoing(1.08);
        setWatercolorConfig((w) => (w.enabled ? {...w, enabled: false} : w));
        setWaxScraperConfig((x) => (x.enabled ? {...x, enabled: false} : x));
        setTextToolConfig((t) => (t.enabled ? {...t, enabled: false} : t));
        setWatercolorDrawerOpen(false);
        setWaxScraperDrawerOpen(false);
        setStencilDrawerOpen(false);
        setFunToolsDrawerOpen(false);
        setTextToolDrawerOpen(false);
        setCanvasSettingsOpen(false);
        setFillBucketDrawerOpen(false);
        setKidsShowFullBox(false);
        setCrayonSizeId((curr) =>
          curr === '3xs' ||
          curr === '2xs' ||
          curr === 'xs' ||
          curr === 'sm' ||
          curr === 'md'
            ? 'xl'
            : curr
        );
      } else {
        crayonAudio.playCartoonPop(0.95);
        setKidsShowFullBox(false);
      }
      return next;
    });
  }, []);

  const kidsActiveTool: KidsActiveTool = fillBucketConfig.enabled
    ? 'fill'
    : stickerStampConfig.enabled
      ? 'stickers'
      : funToolsConfig.brushMode === 'stars' ||
          funToolsConfig.brushMode === 'bubbles' ||
          funToolsConfig.brushMode === 'hearts' ||
          funToolsConfig.brushMode === 'fairy-dust' ||
          funToolsConfig.brushMode === 'rainbow-ribbon' ||
          funToolsConfig.brushMode === 'flower-petals'
        ? funToolsConfig.brushMode
        : 'crayon';

  const handleSelectKidsTool = useCallback((tool: KidsActiveTool) => {
    crayonAudio.playCartoonPop(1.06);
    setWaxScraperConfig((x) => (x.enabled ? {...x, enabled: false} : x));
    setChalkConfig((c) => (c.enabled ? {...c, enabled: false} : c));
    if (tool === 'fill') {
      setFillBucketConfig((f) => ({...f, enabled: true}));
      setStickerStampConfig((s) => (s.enabled ? {...s, enabled: false} : s));
      setWatercolorConfig((w) => (w.enabled ? {...w, enabled: false} : w));
      setTextToolConfig((t) => (t.enabled ? {...t, enabled: false} : t));
      setFunToolsConfig((f) =>
        f.brushMode !== 'crayon' ? {...f, brushMode: 'crayon'} : f
      );
      setStickerDrawerOpen(false);
      return;
    }
    if (tool === 'stickers') {
      setStickerStampConfig((s) => ({...s, enabled: true}));
      setFillBucketConfig((f) => (f.enabled ? {...f, enabled: false} : f));
      setWatercolorConfig((w) => (w.enabled ? {...w, enabled: false} : w));
      setTextToolConfig((t) => (t.enabled ? {...t, enabled: false} : t));
      setFunToolsConfig((f) =>
        f.brushMode !== 'crayon' ? {...f, brushMode: 'crayon'} : f
      );
      setStickerDrawerOpen(true);
      return;
    }
    setFillBucketConfig((f) => (f.enabled ? {...f, enabled: false} : f));
    setStickerStampConfig((s) => (s.enabled ? {...s, enabled: false} : s));
    setWatercolorConfig((w) => (w.enabled ? {...w, enabled: false} : w));
    setTextToolConfig((t) => (t.enabled ? {...t, enabled: false} : t));
    setStickerDrawerOpen(false);
    setFunToolsConfig((f) => ({
      ...f,
      brushMode: funBrushFromKidsTool(tool),
    }));
  }, []);

  const [printArtworkUrl, setPrintArtworkUrl] = useState<string | null>(null);
  const pendingPrintRef = useRef<boolean>(false);

  const [exportOpen, setExportOpen] = useState<boolean>(false);
  const [exportHelpOpen, setExportHelpOpen] = useState<boolean>(false);
  const [exportHelpTab, setExportHelpTab] =
    useState<ExportHelpTabId>('quickstart');
  const [helpOpen, setHelpOpen] = useState<boolean>(false);
  const [aboutOpen, setAboutOpen] = useState<boolean>(false);
  const [installAppOpen, setInstallAppOpen] = useState<boolean>(false);
  const [mallBgModalOpen, setMallBgModalOpen] = useState<boolean>(false);
  const [youtubeModalOpen, setYoutubeModalOpen] = useState<boolean>(false);
  const [rokuModalOpen, setRokuModalOpen] = useState<boolean>(false);
  const [screensaverConfig, setScreensaverConfig] = useState<ScreensaverConfig>(
    () => loadScreensaverConfig()
  );
  const [screensaverSettingsOpen, setScreensaverSettingsOpen] =
    useState<boolean>(false);
  const [soundRecorderOpen, setSoundRecorderOpen] = useState<boolean>(false);
  const [screensaverActive, setScreensaverActive] = useState<boolean>(false);
  const [screensaverArtworkUrl, setScreensaverArtworkUrl] = useState<
    string | null
  >(null);
  const [screensaverLaunchedAt, setScreensaverLaunchedAt] = useState<number>(0);
  const lastActivityRef = useRef<number>(Date.now());
  const lastActivityStampRef = useRef<number>(0);

  useEffect(() => {
    saveScreensaverConfig(screensaverConfig);
  }, [screensaverConfig]);

  const launchScreensaver = useCallback(() => {
    let snapshot: string | null = null;
    if (hasStrokes || hasWash || hasCrumbs) {
      try {
        snapshot =
          canvasRef.current?.getPrintableDataUrl(exportSettingsRef.current) ??
          null;
      } catch {
        snapshot = null;
      }
    }
    setScreensaverArtworkUrl(snapshot);
    setScreensaverLaunchedAt(performance.now());
    setScreensaverActive(true);
  }, [hasCrumbs, hasStrokes, hasWash]);

  const dismissScreensaver = useCallback(() => {
    setScreensaverActive(false);
    lastActivityRef.current = Date.now();
  }, []);
  const [mallBgId, setMallBgId] = useState<string | null>(() => {
    try {
      const saved = window.localStorage.getItem(MALL_BG_ID_STORAGE_KEY);
      return getMallBackgroundById(saved)?.id ?? null;
    } catch {
      return null;
    }
  });
  const [mallBgBlur, setMallBgBlur] = useState<number>(() => {
    try {
      const saved = parseInt(
        window.localStorage.getItem(MALL_BG_BLUR_STORAGE_KEY) ?? '',
        10
      );
      return Number.isFinite(saved) && saved >= 0 && saved <= 14 ? saved : 2;
    } catch {
      return 2;
    }
  });
  const [mallBgDim, setMallBgDim] = useState<number>(() => {
    try {
      const saved = parseInt(
        window.localStorage.getItem(MALL_BG_DIM_STORAGE_KEY) ?? '',
        10
      );
      return Number.isFinite(saved) && saved >= 0 && saved <= 70 ? saved : 20;
    } catch {
      return 20;
    }
  });
  const activeMallBg = getMallBackgroundById(mallBgId);
  const videoBackgroundConfig = React.useMemo<VideoBackgroundRenderConfig>(
    () => ({
      deskBgHex: activeTheme.palette.deskBg,
      mallImageUrl: activeMallBg?.imageUrl ?? null,
      mallBlurPx: mallBgBlur,
      mallDimPct: mallBgDim,
    }),
    [activeTheme.palette.deskBg, activeMallBg?.imageUrl, mallBgBlur, mallBgDim]
  );
  const pwaInstall = usePWAInstall();
  const [helpVoiceGender, setHelpVoiceGender] = useState<HelpVoiceGender>(() => {
    try {
      return window.localStorage.getItem(HELP_VOICE_GENDER_STORAGE_KEY) ===
        'male'
        ? 'male'
        : 'female';
    } catch {
      return 'female';
    }
  });
  const [isSpeakingHelp, setIsSpeakingHelp] = useState<boolean>(false);
  const [activeSpeechTarget, setActiveSpeechTarget] =
    useState<HelpSpeechTarget>(null);
  const [isListeningVoice, setIsListeningVoice] = useState<boolean>(false);
  const [voiceStatus, setVoiceStatus] = useState<string | null>(null);
  const voiceListenStopRef = useRef<(() => void) | null>(null);
  const [exportSettingsOpen, setExportSettingsOpen] = useState<boolean>(false);
  const [exportSettingsFormat, setExportSettingsFormat] =
    useState<ExportFormat>('mp4');
  const [exportSettings, setExportSettings] = useState<ExportSettings>(() =>
    loadSavedExportSettings()
  );
  const [exportProgress, setExportProgress] = useState<{
    pct: number;
    stage: string;
  } | null>(null);

  const [recordFormat, setRecordFormat] = useState<RecordVideoFormat>(() => {
    try {
      const saved = window.localStorage.getItem(RECORD_FORMAT_STORAGE_KEY);
      if (
        saved === 'mp4' ||
        saved === 'm4v' ||
        saved === 'webm' ||
        saved === 'mkv' ||
        saved === 'wmv' ||
        saved === 'mov' ||
        saved === 'avi' ||
        saved === 'mjpeg' ||
        saved === 'apng' ||
        saved === 'gif'
      ) {
        return saved;
      }
    } catch {
      // Ignore storage errors
    }
    return 'mp4';
  });
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [recordedElapsedSec, setRecordedElapsedSec] = useState<number>(0);
  const recordFramesRef = useRef<ImageData[]>([]);
  const recordActivitiesRef = useRef<FrameAudioActivity[]>([]);
  const recordIntervalRef = useRef<number | null>(null);
  const recordRafRef = useRef<number | null>(null);
  const recordTimerRef = useRef<number | null>(null);
  const recordStartTimeRef = useRef<number>(0);
  const recordFormatRef = useRef<RecordVideoFormat>(recordFormat);
  recordFormatRef.current = recordFormat;
  const exportSettingsRef = useRef<ExportSettings>(exportSettings);
  exportSettingsRef.current = exportSettings;

  const photoInputRef = useRef<HTMLInputElement | null>(null);
  const [pendingImportPhoto, setPendingImportPhoto] = useState<{
    url: string;
    fileName: string;
  } | null>(null);
  const [tracePhoto, setTracePhoto] = useState<TracePhotoOverlay | null>(null);
  const [isDragOverSheet, setIsDragOverSheet] = useState<boolean>(false);

  const [stencilDrawerOpen, setStencilDrawerOpen] = useState<boolean>(false);
  const [stencilState, setStencilState] = useState<StencilToolState>({
    active: false,
    mode: 'stencil',
    placement: {
      shapeId: 'star-5',
      cx: Math.round(CANVAS_WIDTH / 2),
      cy: Math.round(CANVAS_HEIGHT / 2),
      radius: 132,
      rotationDeg: 0,
    },
    clipToStencil: true,
    stampStyle: 'fill',
  });

  const trayRef = useRef<ShavingsCollectorTrayHandle | null>(null);
  const [jarState, setJarState] = useState<KeepsakeJarState>(() => {
    try {
      const saved = window.localStorage.getItem(KEEPSAKE_JAR_STORAGE_KEY);
      if (saved) return sanitizeKeepsakeJarState(JSON.parse(saved));
    } catch {
      // Ignore storage errors
    }
    return {entries: [], totalSavedCount: 0};
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(
        KEEPSAKE_JAR_STORAGE_KEY,
        JSON.stringify(jarState)
      );
    } catch {
      // Ignore storage errors
    }
  }, [jarState]);

  const handleCrumbsCollected = useCallback((items: TrayShavingInput[]) => {
    if (items.length === 0) return;
    trayRef.current?.dropShavings(items, items.length >= 6);
  }, []);

  const handleAddToJar = useCallback((newEntries: KeepsakeJarEntry[]) => {
    if (newEntries.length === 0) return;
    setJarState((prev) => ({
      entries: [...prev.entries, ...newEntries].slice(-KEEPSAKE_JAR_CAPACITY),
      totalSavedCount: prev.totalSavedCount + newEntries.length,
    }));
  }, []);

  const handleEmptyJar = useCallback(() => {
    setJarState({entries: [], totalSavedCount: 0});
  }, []);

  const handleReorderJar = useCallback((entries: KeepsakeJarEntry[]) => {
    setJarState((prev) => ({
      ...prev,
      entries: entries.slice(-KEEPSAKE_JAR_CAPACITY),
    }));
  }, []);

  const [animFrames, setAnimFrames] = useState<AnimationFrameRecord[]>([
    {id: 'frame-1', holdFrames: 1, captured: null, thumbnailUrl: ''},
  ]);
  const [activeFrameIndex, setActiveFrameIndex] = useState<number>(0);
  const [isPlayingAnimation, setIsPlayingAnimation] = useState<boolean>(false);
  const [loopPlayback, setLoopPlayback] = useState<boolean>(true);
  const [animFps, setAnimFps] = useState<AnimFpsOption>(8);
  const [onionSkinEnabled, setOnionSkinEnabled] = useState<boolean>(true);

  const animFramesRef = useRef<AnimationFrameRecord[]>(animFrames);
  animFramesRef.current = animFrames;
  const activeFrameIndexRef = useRef<number>(activeFrameIndex);
  activeFrameIndexRef.current = activeFrameIndex;

  const customPaperStock = createCustomPaperStock(customPaperHex);
  const activePaperStock =
    paperStockId === 'custom'
      ? customPaperStock
      : PAPER_STOCKS.find((s) => s.id === paperStockId) ?? PAPER_STOCKS[0];
  const activeCrayonSize =
    CRAYON_SIZES.find((s) => s.id === crayonSizeId) ?? CRAYON_SIZES[6];

  useEffect(() => {
    try {
      window.localStorage.setItem(CUSTOM_PAPER_STORAGE_KEY, customPaperHex);
    } catch {
      // Ignore storage quota errors
    }
  }, [customPaperHex]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        PAPER_RELIEF_STORAGE_KEY,
        paperDeepRelief ? 'true' : 'false'
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [paperDeepRelief]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        CURSOR_SETTINGS_STORAGE_KEY,
        JSON.stringify(cursorSettings)
      );
      window.localStorage.setItem(
        HAND_CURSOR_ENABLED_STORAGE_KEY,
        cursorSettings.mode === 'hand' ? 'true' : 'false'
      );
      window.localStorage.setItem(
        HAND_CURSOR_TONE_STORAGE_KEY,
        cursorSettings.handTone
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [cursorSettings]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        EXPORT_SETTINGS_STORAGE_KEY,
        JSON.stringify(exportSettings)
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [exportSettings]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        CRAYON_SETTINGS_STORAGE_KEY,
        JSON.stringify(crayonSettings)
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [crayonSettings]);

  useEffect(() => {
    try {
      const compact = customCrayons.map((c) => ({
        id: c.id,
        name: c.name,
        hex: c.hex,
        ...(c.rainbowStops && c.rainbowStops.length >= 2
          ? {rainbowStops: c.rainbowStops}
          : {}),
      }));
      window.localStorage.setItem(
        CUSTOM_CRAYONS_STORAGE_KEY,
        JSON.stringify(compact)
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [customCrayons]);

  const handleHistoryChange = useCallback(
    (
      undoReady: boolean,
      redoReady: boolean,
      stroked: boolean,
      crumbsPresent: boolean,
      washPresent?: boolean
    ) => {
      setCanUndo(undoReady);
      setCanRedo(redoReady);
      setHasStrokes(stroked);
      setHasCrumbs(crumbsPresent);
      setHasWash(Boolean(washPresent));
    },
    []
  );

  const handleSaveCustomCrayon = useCallback(
    (
      name: string,
      hex: string,
      existingId?: string,
      rainbowStops?: string[]
    ) => {
      const next = createCustomCrayon(name, hex, existingId, rainbowStops);
      setCustomCrayons((prev) => {
        if (existingId) {
          return prev.map((c) => (c.id === existingId ? next : c));
        }
        return [...prev, next];
      });
      setSelectedCrayon(next);
    },
    []
  );

  useEffect(() => {
    try {
      window.localStorage.setItem(
        FAVORITE_CRAYONS_STORAGE_KEY,
        JSON.stringify(favoriteIds)
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [favoriteIds]);

  const favoriteCrayons = React.useMemo(() => {
    const byId = new Map<string, CrayonColor>();
    for (const c of ALL_BUILT_IN_CRAYONS) {
      byId.set(c.id, c);
    }
    for (const c of customCrayons) {
      byId.set(c.id, c);
    }
    const resolved: CrayonColor[] = [];
    for (const id of favoriteIds) {
      const found = byId.get(id);
      if (found) resolved.push(found);
    }
    return resolved;
  }, [favoriteIds, customCrayons]);

  const isActiveCrayonPinned = favoriteCrayons.some(
    (c) => c.id === selectedCrayon.id
  );

  const handleTogglePinCrayon = useCallback((crayonId: string) => {
    setFavoriteIds((prev) => {
      if (prev.includes(crayonId)) {
        return prev.filter((id) => id !== crayonId);
      }
      if (prev.length >= MAX_FAVORITE_CRAYONS) {
        return prev;
      }
      return [...prev, crayonId];
    });
  }, []);

  const handleDeleteCustomCrayon = useCallback(
    (id: string) => {
      setCustomCrayons((prev) => prev.filter((c) => c.id !== id));
      setFavoriteIds((prev) => prev.filter((fid) => fid !== id));
      setSelectedCrayon((curr) => (curr.id === id ? INITIAL_CRAYON : curr));
    },
    []
  );

  useEffect(() => {
    try {
      window.localStorage.setItem(
        HELP_VOICE_GENDER_STORAGE_KEY,
        helpVoiceGender
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [helpVoiceGender]);

  useEffect(() => {
    return () => {
      stopHelpSpeech();
      voiceListenStopRef.current?.();
    };
  }, []);

  const handleStopHelpSpeech = useCallback(() => {
    stopHelpSpeech();
    setIsSpeakingHelp(false);
    setActiveSpeechTarget(null);
  }, []);

  const handleSpeakHelpTarget = useCallback(
    (
      target: Exclude<HelpSpeechTarget, null>,
      overrideGender?: HelpVoiceGender
    ) => {
      const gender = overrideGender ?? helpVoiceGender;
      if (overrideGender) {
        setHelpVoiceGender(overrideGender);
      }
      let text = '';
      if (target === 'guide') {
        text = buildFullGuideSpeechText();
      } else if (target === 'shortcuts') {
        text = buildShortcutsSpeechText();
      } else {
        const tip = HELP_TIPS.find((t) => t.id === target);
        text = tip ? `${tip.title}. ${tip.body}` : buildFullGuideSpeechText();
      }

      setActiveSpeechTarget(target);
      setIsSpeakingHelp(true);
      setVoiceStatus(
        `Speaking ${target} with ${gender === 'female' ? 'Female' : 'Male'} voice.`
      );
      const ok = speakHelpText(text, gender, {
        onStart: () => {
          setIsSpeakingHelp(true);
          setActiveSpeechTarget(target);
        },
        onEnd: () => {
          setIsSpeakingHelp(false);
          setActiveSpeechTarget(null);
        },
      });
      if (!ok) {
        setIsSpeakingHelp(false);
        setActiveSpeechTarget(null);
        setVoiceStatus(
          'Text-to-speech is not available in this browser environment.'
        );
      }
    },
    [helpVoiceGender]
  );

  const handleChangeHelpVoiceGender = useCallback(
    (gender: HelpVoiceGender) => {
      setHelpVoiceGender(gender);
      const label = gender === 'female' ? 'Female' : 'Male';
      setVoiceStatus(`Help narrator switched to ${label} voice.`);
      speakHelpText(`Switched to ${label.toLowerCase()} help voice.`, gender, {
        onStart: () => {
          setIsSpeakingHelp(true);
          setActiveSpeechTarget(null);
        },
        onEnd: () => {
          setIsSpeakingHelp(false);
          setActiveSpeechTarget(null);
        },
      });
    },
    []
  );

  const handleToggleVoiceCommand = useCallback(() => {
    if (isListeningVoice) {
      voiceListenStopRef.current?.();
      voiceListenStopRef.current = null;
      setIsListeningVoice(false);
      setVoiceStatus('Voice command listening stopped.');
      return;
    }

    handleStopHelpSpeech();
    setIsListeningVoice(true);
    setVoiceStatus(
      'Listening... Say "Read guide", "Read shortcuts", "Female voice", "Male voice", or "Stop".'
    );

    const stopFn = startSingleVoiceCommandListener({
      onResult: (transcript) => {
        const parsed = parseHelpVoiceCommand(transcript);
        switch (parsed.type) {
          case 'open_help':
            setHelpOpen(true);
            setVoiceStatus(`Heard "${transcript}" — opened Studio Guide.`);
            break;
          case 'close_help':
            handleStopHelpSpeech();
            setHelpOpen(false);
            setAboutOpen(false);
            setVoiceStatus(`Heard "${transcript}" — closed help.`);
            break;
          case 'open_about':
            setHelpOpen(false);
            setAboutOpen(true);
            setVoiceStatus(`Heard "${transcript}" — opened About.`);
            speakHelpText(
              'Crayon 64 Studio. Draw exclusively with wax crayons from classic 64-crayon boxes on realistic textured paper.',
              helpVoiceGender
            );
            break;
          case 'set_gender':
            setHelpOpen(true);
            handleChangeHelpVoiceGender(parsed.gender);
            break;
          case 'speak_shortcuts':
            setHelpOpen(true);
            handleSpeakHelpTarget('shortcuts');
            break;
          case 'speak_tip':
            setHelpOpen(true);
            handleSpeakHelpTarget(parsed.tipId);
            break;
          case 'speak_guide':
            setHelpOpen(true);
            handleSpeakHelpTarget('guide');
            break;
          case 'stop_speech':
            handleStopHelpSpeech();
            setVoiceStatus(`Heard "${transcript}" — stopped playback.`);
            break;
          case 'unknown':
            setHelpOpen(true);
            setVoiceStatus(
              `Heard "${parsed.transcript}". Try "Read shortcuts", "Female voice", or "Male voice".`
            );
            break;
        }
      },
      onError: (msg) => {
        setHelpOpen(true);
        setVoiceStatus(msg);
      },
      onEnd: () => {
        voiceListenStopRef.current = null;
        setIsListeningVoice(false);
      },
    });
    voiceListenStopRef.current = stopFn;
  }, [
    handleChangeHelpVoiceGender,
    handleSpeakHelpTarget,
    handleStopHelpSpeech,
    helpVoiceGender,
    isListeningVoice,
  ]);

  const handleCrayonStrokeWear = useCallback(
    (crayonId: string, amount: number) => {
      setCrayonWearMap((prev) => ({
        ...prev,
        [crayonId]: Math.min(1, (prev[crayonId] ?? 0) + amount),
      }));
    },
    []
  );

  const handleSharpenActive = useCallback(() => {
    crayonAudio.playSharpenerClick();
    setCrayonWearMap((prev) => ({
      ...prev,
      [selectedCrayon.id]: 0,
    }));
    setTipMode('sharp');
    const curls = createSharpenerCurlBatch(selectedCrayon, 12);
    trayRef.current?.dropShavings(curls, true);
  }, [selectedCrayon]);

  const handlePeelActive = useCallback(
    (nextPeel: number) => {
      const clamped = Math.max(0, Math.min(0.85, nextPeel));
      setCrayonPeelMap((prev) => ({
        ...prev,
        [selectedCrayon.id]: Math.max(prev[selectedCrayon.id] ?? 0, clamped),
      }));
    },
    [selectedCrayon.id]
  );

  const handleResetActiveCrayon = useCallback(() => {
    crayonAudio.playSharpenerClick();
    setCrayonWearMap((prev) => ({
      ...prev,
      [selectedCrayon.id]: 0,
    }));
    setCrayonPeelMap((prev) => ({
      ...prev,
      [selectedCrayon.id]: 0,
    }));
    setTipMode('classic');
  }, [selectedCrayon.id]);

  const handleToggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    crayonAudio.setEnabled(next);
  };

  useEffect(() => {
    crayonAudio.setCartoonSfxEnabled(cartoonSfxEnabled);
    try {
      window.localStorage.setItem(
        'crayon64_cartoon_sfx_v1',
        cartoonSfxEnabled ? 'true' : 'false'
      );
    } catch {
      // Ignore storage errors
    }
  }, [cartoonSfxEnabled]);

  const handleToggleCartoonSfx = useCallback(() => {
    setCartoonSfxEnabled((prev) => {
      const next = !prev;
      crayonAudio.setCartoonSfxEnabled(next);
      if (next) crayonAudio.playCartoonPop(1.1);
      return next;
    });
  }, []);

  useEffect(() => {
    crayonAudio.setMenuHoverSoundEnabled(menuHoverSoundEnabled);
    try {
      window.localStorage.setItem(
        'crayon64_menu_hover_sfx_v1',
        menuHoverSoundEnabled ? 'true' : 'false'
      );
    } catch {
      // Ignore storage errors
    }
  }, [menuHoverSoundEnabled]);

  const handleToggleMenuHoverSound = useCallback(() => {
    setMenuHoverSoundEnabled((prev) => {
      const next = !prev;
      crayonAudio.setMenuHoverSoundEnabled(next);
      if (next) crayonAudio.playMenuHover();
      return next;
    });
  }, []);

  useEffect(() => {
    crayonAudio.setMenuSelectSoundEnabled(menuSelectSoundEnabled);
    try {
      window.localStorage.setItem(
        'crayon64_menu_select_sfx_v1',
        menuSelectSoundEnabled ? 'true' : 'false'
      );
    } catch {
      // Ignore storage errors
    }
  }, [menuSelectSoundEnabled]);

  const handleToggleMenuSelectSound = useCallback(() => {
    setMenuSelectSoundEnabled((prev) => {
      const next = !prev;
      crayonAudio.setMenuSelectSoundEnabled(next);
      if (next) crayonAudio.playMenuSelect();
      return next;
    });
  }, []);

  const handleSelectColoringTemplate = useCallback(
    async (template: ColoringPageTemplate, clearArtwork: boolean) => {
      await canvasRef.current?.loadColoringPageSvg(template.svgInner, clearArtwork);
      setColoringPageConfig((prev) => ({
        ...prev,
        activeId: template.id,
        activeTitle: template.title,
      }));
    },
    []
  );

  const handleSelectColoringPhotoLines = useCallback(
    (
      img: HTMLImageElement,
      title: string,
      sensitivity: number,
      clearArtwork: boolean
    ) => {
      canvasRef.current?.loadColoringPagePhoto(img, sensitivity, clearArtwork);
      setColoringPageConfig((prev) => ({
        ...prev,
        activeId: `photo-${Date.now()}`,
        activeTitle: title,
      }));
    },
    []
  );

  const handleClearColoringPage = useCallback(() => {
    canvasRef.current?.clearColoringPage();
    setColoringPageConfig((prev) => ({
      ...prev,
      activeId: null,
      activeTitle: null,
    }));
  }, []);

  useEffect(() => {
    crayonAudio.setVolumeGain(soundVolumeGain);
    try {
      window.localStorage.setItem(
        TOOL_SOUND_GAIN_STORAGE_KEY,
        String(soundVolumeGain)
      );
    } catch {
      // Ignore storage errors
    }
  }, [soundVolumeGain]);

  const handleChangeSoundVolumeGain = useCallback((gain: number) => {
    const clamped = Math.max(0, Math.min(4, gain));
    setSoundVolumeGain(clamped);
    if (clamped > 0) {
      setSoundEnabled(true);
      crayonAudio.setEnabled(true);
    }
  }, []);

  const handleTestSoundVolumeGain = useCallback(() => {
    crayonAudio.setVolumeGain(soundVolumeGain);
    crayonAudio.playToolGainPreview();
  }, [soundVolumeGain]);

  useEffect(() => {
    void testConnection();
    void loadAllSavedCustomFonts();
  }, []);

  useEffect(() => {
    crayonAudio.setReverbConfig(studioReverbConfig);
    try {
      window.localStorage.setItem(
        STUDIO_REVERB_STORAGE_KEY,
        JSON.stringify(studioReverbConfig)
      );
    } catch {
      // Ignore storage errors
    }
  }, [studioReverbConfig]);

  const getCurrentSettingsBundle = useCallback(
    (): StudioSettingsBundle => ({
      paper: {
        paperStockId,
        customPaperHex,
        paperDeepRelief,
      },
      crayon: {
        tipMode,
        crayonSizeId,
        pressureLevel,
        activeCollectionId,
        crayonSettings,
        favoriteIds,
        customCrayons,
      },
      appearance: {
        activeThemeId,
        customThemes,
        cursorSettings,
        subToolbarOpen,
        kidsMode,
      },
      audio: {
        soundEnabled,
        cartoonSfxEnabled,
        menuHoverSoundEnabled,
        menuSelectSoundEnabled,
        soundVolumeGain,
        studioReverbConfig,
        bgmEnabled,
        bgmTrackId,
        bgmVolume,
      },
      canvas: {
        canvasSettings,
        customGradients,
      },
      export: {
        exportSettings,
        recordFormat,
      },
      backdrop: {
        mallBgId,
        mallBgBlur,
        mallBgDim,
      },
      screensaver: screensaverConfig,
      tools: {
        waxScraperConfig,
        watercolorConfig,
        fillBucketConfig,
        funToolsConfig,
        textToolConfig,
      },
      misc: {
        helpVoiceGender,
      },
    }),
    [
      paperStockId,
      customPaperHex,
      paperDeepRelief,
      tipMode,
      crayonSizeId,
      pressureLevel,
      activeCollectionId,
      crayonSettings,
      favoriteIds,
      customCrayons,
      activeThemeId,
      customThemes,
      cursorSettings,
      subToolbarOpen,
      kidsMode,
      soundEnabled,
      cartoonSfxEnabled,
      menuHoverSoundEnabled,
      menuSelectSoundEnabled,
      soundVolumeGain,
      studioReverbConfig,
      bgmEnabled,
      bgmTrackId,
      bgmVolume,
      canvasSettings,
      customGradients,
      exportSettings,
      recordFormat,
      mallBgId,
      mallBgBlur,
      mallBgDim,
      screensaverConfig,
      waxScraperConfig,
      watercolorConfig,
      fillBucketConfig,
      funToolsConfig,
      textToolConfig,
      helpVoiceGender,
    ]
  );

  const applySettingsBundle = useCallback((bundle: StudioSettingsBundle) => {
    setPaperStockId(bundle.paper.paperStockId);
    setCustomPaperHex(bundle.paper.customPaperHex);
    setPaperDeepRelief(bundle.paper.paperDeepRelief);

    setTipMode(bundle.crayon.tipMode);
    setCrayonSizeId(bundle.crayon.crayonSizeId);
    setPressureLevel(bundle.crayon.pressureLevel);
    setActiveCollectionId(bundle.crayon.activeCollectionId);
    setCrayonSettings(bundle.crayon.crayonSettings);
    setFavoriteIds(bundle.crayon.favoriteIds);
    setCustomCrayons(bundle.crayon.customCrayons);

    setCustomThemes(bundle.appearance.customThemes);
    setActiveThemeId(bundle.appearance.activeThemeId);
    setCursorSettings(bundle.appearance.cursorSettings);
    setSubToolbarOpen(bundle.appearance.subToolbarOpen);
    setKidsMode(bundle.appearance.kidsMode);

    setSoundEnabled(bundle.audio.soundEnabled);
    setCartoonSfxEnabled(bundle.audio.cartoonSfxEnabled);
    setMenuHoverSoundEnabled(bundle.audio.menuHoverSoundEnabled);
    setMenuSelectSoundEnabled(bundle.audio.menuSelectSoundEnabled);
    setSoundVolumeGain(bundle.audio.soundVolumeGain);
    setStudioReverbConfig(bundle.audio.studioReverbConfig);
    setBgmEnabled(bundle.audio.bgmEnabled);
    setBgmTrackId(bundle.audio.bgmTrackId);
    setBgmVolume(bundle.audio.bgmVolume);

    setCanvasSettings(bundle.canvas.canvasSettings);
    setCustomGradients(bundle.canvas.customGradients);

    setExportSettings(bundle.export.exportSettings);
    exportSettingsRef.current = bundle.export.exportSettings;
    setRecordFormat(bundle.export.recordFormat);

    setMallBgId(bundle.backdrop.mallBgId);
    setMallBgBlur(bundle.backdrop.mallBgBlur);
    setMallBgDim(bundle.backdrop.mallBgDim);

    setScreensaverConfig(bundle.screensaver);

    setWaxScraperConfig(bundle.tools.waxScraperConfig);
    setWatercolorConfig(bundle.tools.watercolorConfig);
    setFillBucketConfig(bundle.tools.fillBucketConfig);
    setFunToolsConfig(bundle.tools.funToolsConfig);
    setTextToolConfig(bundle.tools.textToolConfig);

    setHelpVoiceGender(bundle.misc.helpVoiceGender);
  }, []);

  const handleResetAllSettingsToDefaults = useCallback(() => {
    setPaperStockId('white');
    setCustomPaperHex('#E6D8C5');
    setPaperDeepRelief(false);

    setTipMode('classic');
    setCrayonSizeId('md');
    setPressureLevel(0.76);
    setActiveCollectionId('classic');
    setCrayonSettings(DEFAULT_CRAYON_SETTINGS);
    setFavoriteIds(DEFAULT_FAVORITE_IDS);
    setCustomCrayons([]);

    setCustomThemes([]);
    setActiveThemeId(CLASSIC_LIGHT_THEME_ID);
    setCursorSettings(DEFAULT_CURSOR_SETTINGS);
    setSubToolbarOpen(true);
    setKidsMode(false);

    setSoundEnabled(false);
    setCartoonSfxEnabled(true);
    setMenuHoverSoundEnabled(true);
    setMenuSelectSoundEnabled(true);
    setSoundVolumeGain(1.0);
    setStudioReverbConfig({...DEFAULT_REVERB_CONFIG});
    setBgmEnabled(true);
    setBgmTrackId(DEFAULT_BGM_TRACK_ID);
    setBgmVolume(0.38);

    setCanvasSettings(DEFAULT_CANVAS_SETTINGS);
    setCustomGradients([]);

    setExportSettings(DEFAULT_EXPORT_SETTINGS);
    exportSettingsRef.current = DEFAULT_EXPORT_SETTINGS;
    setRecordFormat('mp4');

    setMallBgId(null);
    setMallBgBlur(2);
    setMallBgDim(20);

    setScreensaverConfig(DEFAULT_SCREENSAVER_CONFIG);

    setWaxScraperConfig(DEFAULT_WAX_SCRAPER_CONFIG);
    setChalkConfig(DEFAULT_CHALK_CONFIG);
    setWatercolorConfig(DEFAULT_WATERCOLOR_CONFIG);
    setFillBucketConfig(DEFAULT_FILL_BUCKET_CONFIG);
    setFunToolsConfig(DEFAULT_FUN_TOOLS_CONFIG);
    setTextToolConfig(DEFAULT_TEXT_TOOL_CONFIG);

    setHelpVoiceGender('female');
  }, []);

  useEffect(() => {
    applyStudioThemeToDocument(activeTheme);
    try {
      window.localStorage.setItem(ACTIVE_THEME_STORAGE_KEY, activeTheme.id);
      window.localStorage.setItem(
        DARK_MODE_STORAGE_KEY,
        isDarkColor(activeTheme.palette.surface) ? 'true' : 'false'
      );
    } catch {
      // Ignore storage errors
    }
  }, [activeTheme]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        CUSTOM_THEMES_STORAGE_KEY,
        JSON.stringify(customThemes)
      );
    } catch {
      // Ignore storage errors
    }
  }, [customThemes]);

  useEffect(() => {
    try {
      if (mallBgId) {
        window.localStorage.setItem(MALL_BG_ID_STORAGE_KEY, mallBgId);
      } else {
        window.localStorage.removeItem(MALL_BG_ID_STORAGE_KEY);
      }
    } catch {
      // Ignore storage errors
    }
  }, [mallBgId]);

  useEffect(() => {
    try {
      window.localStorage.setItem(MALL_BG_BLUR_STORAGE_KEY, String(mallBgBlur));
    } catch {
      // Ignore storage errors
    }
  }, [mallBgBlur]);

  useEffect(() => {
    try {
      window.localStorage.setItem(MALL_BG_DIM_STORAGE_KEY, String(mallBgDim));
    } catch {
      // Ignore storage errors
    }
  }, [mallBgDim]);

  const handleToggleDarkMode = useCallback(() => {
    setActiveThemeId((curr) => {
      const currTheme = resolveActiveTheme(curr, customThemes);
      return isDarkColor(currTheme.palette.surface)
        ? CLASSIC_LIGHT_THEME_ID
        : DEFAULT_DARK_THEME_ID;
    });
  }, [customThemes]);

  const handleSaveCustomTheme = useCallback((theme: StudioTheme) => {
    setCustomThemes((prev) => {
      const exists = prev.some((t) => t.id === theme.id);
      return exists
        ? prev.map((t) => (t.id === theme.id ? theme : t))
        : [...prev, theme];
    });
    setActiveThemeId(theme.id);
  }, []);

  const handleDeleteCustomTheme = useCallback((themeId: string) => {
    setCustomThemes((prev) => prev.filter((t) => t.id !== themeId));
    setActiveThemeId((curr) =>
      curr === themeId ? CLASSIC_LIGHT_THEME_ID : curr
    );
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        BGM_ENABLED_STORAGE_KEY,
        bgmEnabled ? 'true' : 'false'
      );
    } catch {
      // Ignore storage errors
    }
  }, [bgmEnabled]);

  useEffect(() => {
    try {
      window.localStorage.setItem(BGM_VOLUME_STORAGE_KEY, String(bgmVolume));
    } catch {
      // Ignore storage errors
    }
  }, [bgmVolume]);

  useEffect(() => {
    bgmTrackIdRef.current = bgmTrackId;
    try {
      window.localStorage.setItem(BGM_TRACK_STORAGE_KEY, bgmTrackId);
    } catch {
      // Ignore storage errors
    }
  }, [bgmTrackId]);

  useEffect(() => {
    try {
      if (activeMidiId) {
        window.localStorage.setItem(BGM_ACTIVE_MIDI_STORAGE_KEY, activeMidiId);
      } else {
        window.localStorage.removeItem(BGM_ACTIVE_MIDI_STORAGE_KEY);
      }
    } catch {
      // Ignore storage errors
    }
  }, [activeMidiId]);

  useEffect(() => {
    try {
      if (activeSoundFontId) {
        window.localStorage.setItem(
          BGM_ACTIVE_SF_STORAGE_KEY,
          activeSoundFontId
        );
      } else {
        window.localStorage.removeItem(BGM_ACTIVE_SF_STORAGE_KEY);
      }
    } catch {
      // Ignore storage errors
    }
  }, [activeSoundFontId]);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const [midis, sfs] = await Promise.all([
        listMidiFiles(),
        listSoundFontFiles(),
      ]);
      if (cancelled) return;
      setMidiFiles(midis);
      setSoundFontFiles(sfs);
      setActiveMidiId((prev) => {
        if (prev && midis.some((m) => m.id === prev)) return prev;
        return midis[0]?.id ?? null;
      });
      setActiveSoundFontId((prev) => {
        if (prev && sfs.some((s) => s.id === prev)) return prev;
        return null;
      });
      setMidiLibraryReady(true);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const initialSrc = resolveBackgroundMusicTrackSrc(bgmTrackId);
    const audio = new Audio();
    if (initialSrc) {
      audio.src = initialSrc;
      bgmLoadedTrackIdRef.current = bgmTrackId;
    } else {
      bgmLoadedTrackIdRef.current = null;
    }
    audio.loop = true;
    audio.preload = 'auto';
    bgmAudioRef.current = audio;

    const onPlay = () => {
      musicGainController.attachAndResume(audio);
      setBgmIsPlaying(true);
      setBgmWaitingForGesture(false);
    };
    const onPause = () => {
      if (bgmTrackIdRef.current !== 'midi-custom') {
        setBgmIsPlaying(false);
      }
    };
    audio.addEventListener('play', onPlay);
    audio.addEventListener('pause', onPause);

    return () => {
      audio.removeEventListener('play', onPlay);
      audio.removeEventListener('pause', onPause);
      if (activeMidiPlayerRef.current) {
        activeMidiPlayerRef.current.stop();
        activeMidiPlayerRef.current = null;
      }
      audio.pause();
      audio.src = '';
      disposeMidiSynthEngine();
      musicGainController.dispose();
      bgmAudioRef.current = null;
      bgmLoadedTrackIdRef.current = null;
    };
    // Initial track setup; track switches update audio.src smoothly below
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const audio = bgmAudioRef.current;
    const effectiveVolume = isListeningVoice
      ? 0
      : isSpeakingHelp
        ? Math.min(bgmVolume, bgmVolume * 0.22)
        : bgmVolume;
    musicGainController.applyGain(
      audio,
      Math.max(0, Math.min(3, effectiveVolume))
    );
  }, [bgmVolume, isListeningVoice, isSpeakingHelp, bgmTrackId]);

  useEffect(() => {
    const audio = bgmAudioRef.current;
    const isMidi = bgmTrackId === 'midi-custom';

    if (activeMidiPlayerRef.current) {
      activeMidiPlayerRef.current.stop();
      activeMidiPlayerRef.current = null;
    }

    if (!bgmEnabled || isListeningVoice) {
      if (audio) audio.pause();
      setMidiLoading(false);
      setBgmWaitingForGesture(false);
      setBgmIsPlaying(false);
      return;
    }

    let cancelled = false;
    let resumeOnGesture: (() => void) | null = null;

    const detachGesture = () => {
      if (!resumeOnGesture) return;
      window.removeEventListener('pointerdown', resumeOnGesture);
      window.removeEventListener('keydown', resumeOnGesture);
      resumeOnGesture = null;
    };

    if (isMidi) {
      if (audio) audio.pause();
      if (!midiLibraryReady) {
        setMidiLoading(true);
        return () => {
          cancelled = true;
        };
      }
      if (!activeMidiId) {
        setMidiLoading(false);
        setBgmIsPlaying(false);
        setBgmWaitingForGesture(false);
        setMidiError(null);
        setMidiStatusMsg('Upload a MIDI or .RMI file to start playing.');
        return () => {
          cancelled = true;
        };
      }

      setMidiError(null);
      setMidiLoading(true);

      const attachCtxGesture = (ctx: AudioContext) => {
        if (ctx.state !== 'suspended' || cancelled || resumeOnGesture) return;
        setBgmWaitingForGesture(true);
        resumeOnGesture = () => {
          detachGesture();
          void ctx
            .resume()
            .then(() => {
              if (!cancelled && ctx.state === 'running') {
                setBgmWaitingForGesture(false);
              }
            })
            .catch(() => {});
        };
        window.addEventListener('pointerdown', resumeOnGesture, {once: true});
        window.addEventListener('keydown', resumeOnGesture, {once: true});
      };

      void (async () => {
        try {
          const midiRecord = await loadMidiFile(activeMidiId);
          if (cancelled) return;
          if (!midiRecord) {
            setMidiLoading(false);
            setBgmIsPlaying(false);
            setMidiError('Selected MIDI file could not be loaded.');
            return;
          }

          let sfRecord = null;
          if (activeSoundFontId) {
            sfRecord = await loadSoundFontFile(activeSoundFontId);
            if (cancelled) return;
            if (!sfRecord) {
              setMidiStatusMsg(
                'Selected SoundFont missing — using built-in synth.'
              );
            }
          }

          const output = musicGainController.ensureMidiOutput();
          if (!output) {
            setMidiLoading(false);
            setBgmIsPlaying(false);
            setMidiError('Web Audio is unavailable in this browser.');
            return;
          }

          const effectiveVolume = isListeningVoice
            ? 0
            : isSpeakingHelp
              ? Math.min(bgmVolume, bgmVolume * 0.22)
              : bgmVolume;
          musicGainController.applyGain(
            bgmAudioRef.current,
            Math.max(0, Math.min(3, effectiveVolume))
          );

          const player = await playMidiTrack({
            midiBuffer: midiRecord.data,
            midiFileName: midiRecord.name,
            soundFontBuffer: sfRecord?.data ?? null,
            soundFontId: sfRecord?.id ?? null,
            audioContext: output.ctx,
            gainNode: output.gainNode,
            loop: true,
            isCancelled: () => cancelled,
            onEngineResolved: (engine) => {
              if (!cancelled) {
                setMidiEngine(engine);
              }
            },
            onWarning: (message) => {
              if (!cancelled) {
                setMidiError(message);
              }
            },
          });

          if (cancelled) {
            player.stop();
            return;
          }

          activeMidiPlayerRef.current = player;
          setMidiLoading(false);
          setBgmIsPlaying(true);
          if (output.ctx.state === 'suspended') {
            attachCtxGesture(output.ctx);
          } else {
            setBgmWaitingForGesture(false);
          }
        } catch (err) {
          if (cancelled) return;
          const msg =
            err instanceof Error
              ? err.message
              : 'Could not decode or play this MIDI file.';
          setMidiLoading(false);
          setBgmIsPlaying(false);
          setMidiError(msg);
        }
      })();

      return () => {
        cancelled = true;
        detachGesture();
        setMidiLoading(false);
        if (activeMidiPlayerRef.current) {
          activeMidiPlayerRef.current.stop();
          activeMidiPlayerRef.current = null;
        }
      };
    }

    setMidiLoading(false);
    if (!audio) return;
    const nextSrc = resolveBackgroundMusicTrackSrc(bgmTrackId);
    if (bgmLoadedTrackIdRef.current !== bgmTrackId) {
      audio.src = nextSrc;
      audio.currentTime = 0;
      audio.load();
      bgmLoadedTrackIdRef.current = bgmTrackId;
    }

    const tryPlay = () => {
      if (cancelled || !bgmAudioRef.current) return;
      const playPromise = bgmAudioRef.current.play();
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise
          .then(() => {
            if (!cancelled) setBgmWaitingForGesture(false);
          })
          .catch(() => {
            if (cancelled || resumeOnGesture) return;
            setBgmWaitingForGesture(true);
            resumeOnGesture = () => {
              detachGesture();
              tryPlay();
            };
            window.addEventListener('pointerdown', resumeOnGesture, {once: true});
            window.addEventListener('keydown', resumeOnGesture, {once: true});
          });
      }
    };

    tryPlay();

    return () => {
      cancelled = true;
      detachGesture();
    };
  }, [
    bgmEnabled,
    bgmTrackId,
    isListeningVoice,
    activeMidiId,
    activeSoundFontId,
    midiVersion,
    midiLibraryReady,
  ]);

  const handleUploadMidiFile = useCallback(async (file: File) => {
    if (!isValidMidiFileName(file.name)) {
      setMidiError('Please select a valid MIDI file (.mid, .midi, .rmi, .kar).');
      return;
    }
    setMidiError(null);
    setMidiLoading(true);
    try {
      musicGainController.ensureMidiOutput();
      const saved = await saveMidiFile(file);
      const meta: StoredMidiMeta = {
        id: saved.id,
        name: saved.name,
        size: saved.size,
        updatedAt: saved.updatedAt,
      };
      setMidiFiles((prev) => [meta, ...prev.filter((m) => m.id !== meta.id)]);
      setActiveMidiId(meta.id);
      setBgmTrackId('midi-custom');
      setBgmEnabled(true);
      setMidiVersion((v) => v + 1);
      setMidiStatusMsg(`Saved "${formatMidiDisplayName(saved.name)}"`);
      crayonAudio.playCartoonTaDa();
    } catch (err) {
      setMidiLoading(false);
      setMidiError(
        err instanceof Error ? err.message : 'Failed to save uploaded MIDI file.'
      );
    }
  }, []);

  const handleSelectMidiFile = useCallback((id: string) => {
    setMidiError(null);
    musicGainController.ensureMidiOutput();
    setActiveMidiId(id);
    setBgmTrackId('midi-custom');
    setBgmEnabled(true);
    setMidiVersion((v) => v + 1);
  }, []);

  const handleDeleteMidiFile = useCallback(
    async (id: string) => {
      await deleteMidiFile(id);
      setMidiFiles((prev) => {
        const next = prev.filter((m) => m.id !== id);
        if (activeMidiId === id) {
          setActiveMidiId(next[0]?.id ?? null);
          setMidiVersion((v) => v + 1);
        }
        return next;
      });
      setMidiStatusMsg('Removed MIDI file.');
    },
    [activeMidiId]
  );

  const handleUploadSoundFontFile = useCallback(
    async (file: File) => {
      if (!isValidSoundFontFileName(file.name)) {
        setMidiError(
          'Please select a valid SoundFont file (.sf2, .sf3, or .dls).'
        );
        return;
      }
      setMidiError(null);
      setMidiLoading(true);
      try {
        musicGainController.ensureMidiOutput();
        const saved = await saveSoundFontFile(file);
        const meta: StoredSoundFontMeta = {
          id: saved.id,
          name: saved.name,
          size: saved.size,
          updatedAt: saved.updatedAt,
        };
        setSoundFontFiles((prev) => [
          meta,
          ...prev.filter((s) => s.id !== meta.id),
        ]);
        setActiveSoundFontId(meta.id);
        setMidiStatusMsg(`SoundFont "${saved.name}" ready`);
        if (bgmTrackId === 'midi-custom' && bgmEnabled) {
          setMidiVersion((v) => v + 1);
        } else {
          setMidiLoading(false);
        }
      } catch (err) {
        setMidiLoading(false);
        setMidiError(
          err instanceof Error
            ? err.message
            : 'Failed to save uploaded SoundFont file.'
        );
      }
    },
    [bgmEnabled, bgmTrackId]
  );

  const handleSelectSoundFontFile = useCallback(
    (id: string | null) => {
      setMidiError(null);
      setActiveSoundFontId(id);
      if (id === null) {
        setMidiEngine('builtin-synth');
        setMidiStatusMsg('Using built-in GM synthesizer.');
      } else {
        musicGainController.ensureMidiOutput();
        const found = soundFontFiles.find((s) => s.id === id);
        setMidiStatusMsg(
          found ? `Using "${found.name}"` : 'Switched active SoundFont.'
        );
      }
      if (bgmTrackId === 'midi-custom' && bgmEnabled) {
        setMidiVersion((v) => v + 1);
      }
    },
    [bgmEnabled, bgmTrackId, soundFontFiles]
  );

  const handleDeleteSoundFontFile = useCallback(
    async (id: string) => {
      await deleteSoundFontFile(id);
      setSoundFontFiles((prev) => prev.filter((s) => s.id !== id));
      if (activeSoundFontId === id) {
        setActiveSoundFontId(null);
        setMidiEngine('builtin-synth');
        setMidiStatusMsg('SoundFont removed — using built-in synth.');
        if (bgmTrackId === 'midi-custom' && bgmEnabled) {
          setMidiVersion((v) => v + 1);
        }
      } else {
        setMidiStatusMsg('Removed SoundFont file.');
      }
    },
    [activeSoundFontId, bgmEnabled, bgmTrackId]
  );

  const handleToggleBgm = useCallback(() => {
    const next = !bgmEnabled;
    setBgmEnabled(next);
    const audio = bgmAudioRef.current;
    if (bgmTrackId === 'midi-custom') {
      if (audio) audio.pause();
      if (next) {
        musicGainController.ensureMidiOutput();
      } else {
        if (activeMidiPlayerRef.current) {
          activeMidiPlayerRef.current.stop();
          activeMidiPlayerRef.current = null;
        }
        setBgmWaitingForGesture(false);
        setBgmIsPlaying(false);
      }
      return;
    }
    if (!audio) return;
    if (next) {
      musicGainController.attachAndResume(audio);
      void audio.play().catch(() => {
        setBgmWaitingForGesture(true);
      });
    } else {
      audio.pause();
      setBgmWaitingForGesture(false);
    }
  }, [bgmEnabled, bgmTrackId]);

  const handleSelectBgmTrack = useCallback((nextTrackId: BackgroundMusicTrackId) => {
    setBgmTrackId(nextTrackId);
    setBgmEnabled(true);
    const audio = bgmAudioRef.current;
    if (nextTrackId === 'midi-custom') {
      if (audio) audio.pause();
      musicGainController.ensureMidiOutput();
      setMidiError(null);
      return;
    }
    if (!audio) return;
    if (activeMidiPlayerRef.current) {
      activeMidiPlayerRef.current.stop();
      activeMidiPlayerRef.current = null;
    }
    if (bgmLoadedTrackIdRef.current !== nextTrackId) {
      audio.src = resolveBackgroundMusicTrackSrc(nextTrackId);
      audio.currentTime = 0;
      audio.load();
      bgmLoadedTrackIdRef.current = nextTrackId;
    }
    musicGainController.attachAndResume(audio);
    void audio.play().catch(() => {
      setBgmWaitingForGesture(true);
    });
  }, []);

  const handleChangeBgmVolume = useCallback(
    (nextVol: number) => {
      const clamped = Math.max(0, Math.min(3, nextVol));
      if (clamped > 0) {
        if (bgmTrackId === 'midi-custom') {
          musicGainController.ensureMidiOutput();
        } else if (bgmAudioRef.current) {
          musicGainController.attachAndResume(bgmAudioRef.current);
        }
      }
      setBgmVolume(clamped);
      musicGainController.applyGain(bgmAudioRef.current, clamped);
      if (clamped > 0 && !bgmEnabled) {
        setBgmEnabled(true);
      }
    },
    [bgmEnabled, bgmTrackId]
  );

  const commitActiveCanvas = useCallback((): AnimationFrameRecord[] => {
    const currList = animFramesRef.current;
    const idx = activeFrameIndexRef.current;
    const captured = canvasRef.current?.captureFrameState() ?? null;
    if (!captured || idx < 0 || idx >= currList.length) {
      return currList;
    }
    const next = currList.map((f, i) =>
      i === idx
        ? {...f, captured, thumbnailUrl: captured.thumbnailUrl}
        : f
    );
    animFramesRef.current = next;
    setAnimFrames(next);
    return next;
  }, []);

  const handleFrameMutated = useCallback((thumbnailUrl: string) => {
    const idx = activeFrameIndexRef.current;
    setAnimFrames((prev) =>
      prev.map((f, i) => (i === idx ? {...f, thumbnailUrl} : f))
    );
  }, []);

  const handleSelectFrame = useCallback(
    (targetIdx: number) => {
      if (isPlayingAnimation) return;
      const committed = commitActiveCanvas();
      if (
        targetIdx < 0 ||
        targetIdx >= committed.length ||
        targetIdx === activeFrameIndexRef.current
      ) {
        return;
      }
      setActiveFrameIndex(targetIdx);
      activeFrameIndexRef.current = targetIdx;
      canvasRef.current?.loadFrameState(committed[targetIdx].captured);
      crayonAudio.playPageFlip();
    },
    [commitActiveCanvas, isPlayingAnimation]
  );

  const handleAddBlankFrame = useCallback(() => {
    if (isPlayingAnimation) return;
    const committed = commitActiveCanvas();
    const insertAt = activeFrameIndexRef.current + 1;
    const fresh: AnimationFrameRecord = {
      id: makeFrameId(),
      holdFrames: 1,
      captured: null,
      thumbnailUrl: '',
    };
    const next = [
      ...committed.slice(0, insertAt),
      fresh,
      ...committed.slice(insertAt),
    ];
    animFramesRef.current = next;
    setAnimFrames(next);
    setActiveFrameIndex(insertAt);
    activeFrameIndexRef.current = insertAt;
    canvasRef.current?.loadFrameState(null);
    crayonAudio.playPageFlip();
  }, [commitActiveCanvas, isPlayingAnimation]);

  const handleDuplicateFrame = useCallback(() => {
    if (isPlayingAnimation) return;
    const committed = commitActiveCanvas();
    const currIdx = activeFrameIndexRef.current;
    const src = committed[currIdx];
    const clonedCaptured: CapturedCanvasFrame | null = src.captured
      ? {
          waxImageData: cloneImageData(src.captured.waxImageData),
          washImageData: cloneImageData(src.captured.washImageData),
          crumbsImageData: cloneImageData(src.captured.crumbsImageData),
          segments: src.captured.segments.slice(),
          crumbsClearedBeforeSeg: src.captured.crumbsClearedBeforeSeg,
          hasCrumbs: src.captured.hasCrumbs,
          baseWaxImageData: src.captured.baseWaxImageData
            ? cloneImageData(src.captured.baseWaxImageData)
            : null,
          baseWashImageData: src.captured.baseWashImageData
            ? cloneImageData(src.captured.baseWashImageData)
            : null,
          rawWaxImageData: src.captured.rawWaxImageData
            ? cloneImageData(src.captured.rawWaxImageData)
            : null,
          placedStickers: src.captured.placedStickers
            ? src.captured.placedStickers.map((s) => ({
                ...s,
                placement: {...s.placement},
                crayonSettings: {...s.crayonSettings},
              }))
            : undefined,
          thumbnailUrl: src.captured.thumbnailUrl,
        }
      : null;

    const insertAt = currIdx + 1;
    const dup: AnimationFrameRecord = {
      id: makeFrameId(),
      holdFrames: src.holdFrames,
      captured: clonedCaptured,
      thumbnailUrl: src.thumbnailUrl,
    };
    const next = [
      ...committed.slice(0, insertAt),
      dup,
      ...committed.slice(insertAt),
    ];
    animFramesRef.current = next;
    setAnimFrames(next);
    setActiveFrameIndex(insertAt);
    activeFrameIndexRef.current = insertAt;
    canvasRef.current?.loadFrameState(clonedCaptured);
    crayonAudio.playPageFlip();
  }, [commitActiveCanvas, isPlayingAnimation]);

  const handleDeleteFrame = useCallback(
    (idx: number) => {
      if (isPlayingAnimation) return;
      const committed = commitActiveCanvas();
      if (committed.length <= 1) return;
      const remaining = committed.filter((_, i) => i !== idx);
      const nextIdx = Math.min(idx, remaining.length - 1);
      animFramesRef.current = remaining;
      setAnimFrames(remaining);
      setActiveFrameIndex(nextIdx);
      activeFrameIndexRef.current = nextIdx;
      canvasRef.current?.loadFrameState(remaining[nextIdx].captured);
      crayonAudio.playPageFlip();
    },
    [commitActiveCanvas, isPlayingAnimation]
  );

  const handleMoveFrame = useCallback(
    (idx: number, direction: -1 | 1) => {
      if (isPlayingAnimation) return;
      const target = idx + direction;
      const committed = commitActiveCanvas();
      if (target < 0 || target >= committed.length) return;
      const next = committed.slice();
      const [moved] = next.splice(idx, 1);
      next.splice(target, 0, moved);
      animFramesRef.current = next;
      setAnimFrames(next);
      setActiveFrameIndex(target);
      activeFrameIndexRef.current = target;
    },
    [commitActiveCanvas, isPlayingAnimation]
  );

  const handleCycleFrameHold = useCallback(
    (idx: number) => {
      if (isPlayingAnimation) return;
      setAnimFrames((prev) =>
        prev.map((f, i) =>
          i === idx ? {...f, holdFrames: (f.holdFrames % 3) + 1} : f
        )
      );
    },
    [isPlayingAnimation]
  );

  const handleTogglePlay = useCallback(() => {
    if (isPlayingAnimation) {
      setIsPlayingAnimation(false);
      return;
    }
    const committed = commitActiveCanvas();
    if (committed.length < 2) return;
    setIsPlayingAnimation(true);
  }, [commitActiveCanvas, isPlayingAnimation]);

  // Flipbook playback timer loop
  useEffect(() => {
    if (!isPlayingAnimation) return;
    const frames = animFramesRef.current;
    if (frames.length < 2) {
      setIsPlayingAnimation(false);
      return;
    }

    const timeline: number[] = [];
    frames.forEach((f, idx) => {
      const count = Math.max(1, f.holdFrames);
      for (let k = 0; k < count; k++) {
        timeline.push(idx);
      }
    });

    let stepIdx = Math.max(0, timeline.indexOf(activeFrameIndexRef.current));
    const stepMs = 1000 / Math.max(1, animFps);
    let rafId = 0;
    let lastTime = performance.now();
    let accumMs = 0;
    let lastFlipAudioAt = 0;

    const tick = (now: number) => {
      const dt = Math.max(0, Math.min(250, now - lastTime));
      lastTime = now;
      accumMs += dt;

      if (accumMs >= stepMs - 0.5) {
        const advance = Math.max(1, Math.floor((accumMs + 0.5) / stepMs));
        accumMs = Math.max(0, accumMs - advance * stepMs);
        stepIdx += advance;
        if (stepIdx >= timeline.length) {
          if (!loopPlayback) {
            setIsPlayingAnimation(false);
            return;
          }
          stepIdx = stepIdx % timeline.length;
        }
        const nextFrameIdx = timeline[stepIdx];
        if (nextFrameIdx !== activeFrameIndexRef.current) {
          activeFrameIndexRef.current = nextFrameIdx;
          setActiveFrameIndex(nextFrameIdx);
          canvasRef.current?.loadFrameState(
            animFramesRef.current[nextFrameIdx]?.captured ?? null
          );
          if (now - lastFlipAudioAt >= 55) {
            lastFlipAudioAt = now;
            crayonAudio.playPageFlip();
          }
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => window.cancelAnimationFrame(rafId);
  }, [isPlayingAnimation, animFps, loopPlayback]);

  const handleExport = async (format: ExportFormat) => {
    if (exportProgress) return;
    setIsPlayingAnimation(false);
    const committedFrames = commitActiveCanvas();

    let animationSequence: {frames: ExportAnimationFrame[]; fps: number} | null =
      null;
    if (
      (committedFrames.length > 1 &&
        (format === 'gif' ||
          format === 'apng' ||
          format === 'avi' ||
          format === 'mjpeg' ||
          format === 'wmv' ||
          format === 'mov' ||
          format === 'webm' ||
          format === 'mkv' ||
          format === 'm4v' ||
          format === 'mp4' ||
          format === 'win-scr' ||
          format === 'mac-saver')) ||
      format === 'flipbook-sheet' ||
      format === 'flipbook-pdf'
    ) {
      animationSequence = {
        fps: animFps,
        frames: committedFrames.map((f) => ({
          waxImageData:
            f.captured?.waxImageData ??
            createEmptyCanvasImageData(activeCanvasWidth, activeCanvasHeight),
          washImageData:
            f.captured?.washImageData ??
            createEmptyCanvasImageData(activeCanvasWidth, activeCanvasHeight),
          crumbsImageData:
            f.captured?.crumbsImageData ??
            createEmptyCanvasImageData(activeCanvasWidth, activeCanvasHeight),
          segments: f.captured?.segments ?? [],
          holdFrames: f.holdFrames,
        })),
      };
    }

    if (
      format === 'gif' ||
      format === 'apng' ||
      format === 'avi' ||
      format === 'mjpeg' ||
      format === 'wmv' ||
      format === 'mov' ||
      format === 'webm' ||
      format === 'mkv' ||
      format === 'm4v' ||
      format === 'mp4' ||
      format === 'win-scr' ||
      format === 'mac-saver' ||
      format === 'flipbook-sheet' ||
      format === 'flipbook-pdf'
    ) {
      setExportProgress({
        pct: 2,
        stage:
          format === 'flipbook-sheet'
            ? 'Preparing printable flipbook...'
            : format === 'flipbook-pdf'
              ? 'Preparing flipnote PDF booklet...'
              : format === 'wmv'
              ? 'Preparing Xbox 360 WMV export...'
              : format === 'mkv'
                ? 'Preparing Matroska MKV export...'
                : format === 'm4v'
                  ? 'Preparing Apple M4V export...'
                  : format === 'apng'
                    ? 'Preparing Animated PNG export...'
                    : format === 'mjpeg'
                      ? 'Preparing Motion JPEG export...'
                      : format === 'win-scr'
                        ? 'Preparing Windows 64-bit screensaver...'
                        : format === 'mac-saver'
                          ? 'Preparing macOS screensaver...'
                          : 'Preparing animation export...',
      });
    }
    try {
      await canvasRef.current?.exportDrawing(
        format,
        (pct, stage) => {
          setExportProgress({pct, stage});
        },
        exportSettings,
        animationSequence
      );
    } finally {
      setExportProgress(null);
      setExportOpen(false);
      setExportSettingsOpen(false);
    }
  };

  const openExportSettings = (format?: ExportFormat) => {
    if (format) setExportSettingsFormat(format);
    setExportOpen(false);
    setExportSettingsOpen(true);
  };

  const openExportHelp = (formatOrTab?: ExportFormat | ExportHelpTabId) => {
    let tab: ExportHelpTabId = 'quickstart';
    if (
      formatOrTab === 'quickstart' ||
      formatOrTab === 'images' ||
      formatOrTab === 'video' ||
      formatOrTab === 'audio_screensavers' ||
      formatOrTab === 'troubleshooting'
    ) {
      tab = formatOrTab;
    } else if (formatOrTab) {
      if (formatOrTab === 'win-scr' || formatOrTab === 'mac-saver') {
        tab = 'audio_screensavers';
      } else {
        const opt = EXPORT_OPTIONS.find((o) => o.id === formatOrTab);
        tab = opt?.kind === 'video' ? 'video' : 'images';
      }
    }
    setExportOpen(false);
    setExportHelpTab(tab);
    setExportHelpOpen(true);
  };

  const handlePrintArtwork = useCallback(() => {
    const dataUrl = canvasRef.current?.getPrintableDataUrl(exportSettingsRef.current);
    if (!dataUrl) return;
    pendingPrintRef.current = true;
    setPrintArtworkUrl(dataUrl);
  }, []);

  useEffect(() => {
    const onAfterPrint = () => {
      pendingPrintRef.current = false;
      setPrintArtworkUrl(null);
    };
    window.addEventListener('afterprint', onAfterPrint);
    return () => window.removeEventListener('afterprint', onAfterPrint);
  }, []);

  const handleRenderVideoForYouTube = useCallback(
    async (
      format: 'mp4' | 'webm',
      onStatus: (pct: number, stage: string) => void
    ): Promise<RenderedVideoArtifact | null> => {
      setIsPlayingAnimation(false);
      const committedFrames = commitActiveCanvas();
      const animationSequence =
        committedFrames.length > 1
          ? {
              fps: animFps,
              frames: committedFrames.map((f) => ({
                waxImageData:
                  f.captured?.waxImageData ??
                  createEmptyCanvasImageData(activeCanvasWidth, activeCanvasHeight),
                washImageData:
                  f.captured?.washImageData ??
                  createEmptyCanvasImageData(activeCanvasWidth, activeCanvasHeight),
                crumbsImageData:
                  f.captured?.crumbsImageData ??
                  createEmptyCanvasImageData(activeCanvasWidth, activeCanvasHeight),
                segments: f.captured?.segments ?? [],
                holdFrames: f.holdFrames,
              })),
            }
          : null;
      return (
        (await canvasRef.current?.renderVideoBlob(
          format,
          onStatus,
          exportSettingsRef.current,
          animationSequence
        )) ?? null
      );
    },
    [animFps, commitActiveCanvas]
  );

  useEffect(() => {
    try {
      window.localStorage.setItem(RECORD_FORMAT_STORAGE_KEY, recordFormat);
    } catch {
      // Ignore storage errors
    }
  }, [recordFormat]);

  const clearRecordingTimers = useCallback(() => {
    if (recordRafRef.current !== null) {
      window.cancelAnimationFrame(recordRafRef.current);
      recordRafRef.current = null;
    }
    if (recordIntervalRef.current !== null) {
      window.clearInterval(recordIntervalRef.current);
      recordIntervalRef.current = null;
    }
    if (recordTimerRef.current !== null) {
      window.clearInterval(recordTimerRef.current);
      recordTimerRef.current = null;
    }
  }, []);

  const handleCancelRecording = useCallback(() => {
    clearRecordingTimers();
    recordFramesRef.current = [];
    recordActivitiesRef.current = [];
    setIsRecording(false);
    setRecordedElapsedSec(0);
  }, [clearRecordingTimers]);

  const handleStopAndSaveRecording = useCallback(
    async (overrideFormat?: RecordVideoFormat) => {
      clearRecordingTimers();
      setIsRecording(false);
      setRecordedElapsedSec(0);

      const settingsSnap = exportSettingsRef.current;
      const res = resolveVideoExportDimensions(
        settingsSnap,
        activeCanvasWidth,
        activeCanvasHeight
      );
      const finalSnap = canvasRef.current?.captureCompositeSnapshot(
        res.width,
        res.height,
        settingsSnap.includeCrumbs,
        settingsSnap.includeVideoBackground
      );
      if (finalSnap) {
        recordFramesRef.current.push(finalSnap.imageData);
        recordActivitiesRef.current.push(finalSnap.activity);
      }

      const frames = recordFramesRef.current;
      const activities = recordActivitiesRef.current;
      recordFramesRef.current = [];
      recordActivitiesRef.current = [];
      if (frames.length === 0) return;

      const targetFormat = overrideFormat ?? recordFormatRef.current;
      setExportProgress({
        pct: 4,
        stage: `Saving recorded ${targetFormat.toUpperCase()}...`,
      });
      try {
        await exportRecordedVideoFrames(
          targetFormat,
          frames,
          activities,
          settingsSnap.videoFps,
          buildExportBaseName(settingsSnap, {
            kind: 'recording',
            paperLabel: activePaperStock.label,
            incrementCounter: true,
          }),
          settingsSnap,
          (pct, stage) => setExportProgress({pct, stage})
        );
      } finally {
        setExportProgress(null);
      }
    },
    [activeCanvasHeight, activeCanvasWidth, activePaperStock.label, clearRecordingTimers]
  );

  const handleStartRecording = useCallback(() => {
    if (isRecording || exportProgress) return;
    clearRecordingTimers();

    const settingsSnap = exportSettingsRef.current;
    const res = resolveVideoExportDimensions(
      settingsSnap,
      activeCanvasWidth,
      activeCanvasHeight
    );
    const fps = settingsSnap.videoFps || 12;

    recordFramesRef.current = [];
    recordActivitiesRef.current = [];

    const firstSnap = canvasRef.current?.captureCompositeSnapshot(
      res.width,
      res.height,
      settingsSnap.includeCrumbs,
      settingsSnap.includeVideoBackground
    );
    if (firstSnap) {
      recordFramesRef.current.push(firstSnap.imageData);
      recordActivitiesRef.current.push(firstSnap.activity);
    }

    recordStartTimeRef.current = Date.now();
    setRecordedElapsedSec(0);
    setIsRecording(true);

    recordTimerRef.current = window.setInterval(() => {
      setRecordedElapsedSec(
        Math.floor((Date.now() - recordStartTimeRef.current) / 1000)
      );
    }, 250);

    const captureFrame = () => {
      const snap = canvasRef.current?.captureCompositeSnapshot(
        res.width,
        res.height,
        exportSettingsRef.current.includeCrumbs,
        exportSettingsRef.current.includeVideoBackground
      );
      if (!snap) return;
      recordFramesRef.current.push(snap.imageData);
      recordActivitiesRef.current.push(snap.activity);
    };

    if (fps >= 48) {
      const frameIntervalMs = 1000 / fps;
      let nextFrameAt = performance.now() + frameIntervalMs;
      const tick = (now: number) => {
        if (now + 0.5 >= nextFrameAt) {
          captureFrame();
          nextFrameAt = Math.max(now + frameIntervalMs * 0.25, nextFrameAt + frameIntervalMs);
        }
        recordRafRef.current = window.requestAnimationFrame(tick);
      };
      recordRafRef.current = window.requestAnimationFrame(tick);
    } else {
      recordIntervalRef.current = window.setInterval(
        captureFrame,
        Math.max(16, Math.round(1000 / fps))
      );
    }
  }, [activeCanvasHeight, activeCanvasWidth, clearRecordingTimers, exportProgress, isRecording]);

  useEffect(() => {
    return () => {
      clearRecordingTimers();
    };
  }, [clearRecordingTimers]);

  const openPhotoForImport = useCallback((file: File) => {
    if (!file.type.startsWith('image/')) return;
    const url = URL.createObjectURL(file);
    setPendingImportPhoto((prev) => {
      if (prev && prev.url !== tracePhoto?.url) {
        URL.revokeObjectURL(prev.url);
      }
      return {url, fileName: file.name};
    });
  }, [tracePhoto?.url]);

  const handlePhotoFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (file) {
      openPhotoForImport(file);
    }
  };

  const revokeIfBlob = (url: string | null | undefined) => {
    if (url && url.startsWith('blob:')) {
      URL.revokeObjectURL(url);
    }
  };

  const handleConfirmPhotoImport = (payload: ImportPhotoConfirmPayload) => {
    if (!pendingImportPhoto) return;

    if (payload.mode === 'wax') {
      const waxImg = renderPhotoToWaxImageData(payload.imageElement, {
        targetWidth: activeCanvasWidth,
        targetHeight: activeCanvasHeight,
        fit: payload.fit,
        match64Palette: payload.match64Palette,
        waxIntensity: payload.waxIntensity,
        paperSkipWhite: payload.paperSkipWhite,
      });
      canvasRef.current?.importWaxPhoto(waxImg, payload.replaceExisting);
      if (pendingImportPhoto.url !== tracePhoto?.url) {
        revokeIfBlob(pendingImportPhoto.url);
      }
      setPendingImportPhoto(null);
    } else {
      const newUrl = pendingImportPhoto.url;
      setTracePhoto((prev) => {
        if (prev && prev.url !== newUrl) {
          revokeIfBlob(prev.url);
        }
        return {
          url: newUrl,
          opacity: payload.traceOpacity,
          fit: payload.fit,
          visible: true,
        };
      });
      setPendingImportPhoto(null);
    }
  };

  const handleCancelPhotoImport = () => {
    setPendingImportPhoto((prev) => {
      if (prev && prev.url !== tracePhoto?.url) {
        revokeIfBlob(prev.url);
      }
      return null;
    });
  };

  const handleRemoveTracePhoto = () => {
    setTracePhoto((prev) => {
      revokeIfBlob(prev?.url);
      return null;
    });
  };

  const handleUseMallAsTraceGuide = useCallback((scene: MallBackgroundScene) => {
    setTracePhoto((prev) => {
      if (prev && prev.url !== scene.imageUrl) {
        revokeIfBlob(prev.url);
      }
      return {
        url: scene.imageUrl,
        opacity: 0.45,
        fit: 'cover',
        visible: true,
      };
    });
    setMallBgModalOpen(false);
  }, []);

  const handleConvertMallToCrayonArt = useCallback(
    (scene: MallBackgroundScene) => {
      setMallBgModalOpen(false);
      setPendingImportPhoto({
        url: scene.imageUrl,
        fileName: `${scene.title}.jpg`,
      });
    },
    []
  );

  useEffect(() => {
    return () => {
      crayonAudio.dispose();
    };
  }, []);

  // Close export popover on outside click or Escape
  useEffect(() => {
    if (!exportOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (
        exportMenuRef.current &&
        !exportMenuRef.current.contains(e.target as Node)
      ) {
        if (!exportProgress) setExportOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !exportProgress) {
        setExportOpen(false);
      }
    };
    window.addEventListener('mousedown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('mousedown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [exportOpen, exportProgress]);

  // Close paper pad popover on outside click or Escape
  useEffect(() => {
    if (!paperMenuOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (
        paperMenuRef.current &&
        !paperMenuRef.current.contains(e.target as Node)
      ) {
        setPaperMenuOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setPaperMenuOpen(false);
      }
    };
    window.addEventListener('mousedown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('mousedown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [paperMenuOpen]);

  // Keyboard shortcuts: Ctrl/Cmd+Z, Ctrl/Cmd+Shift+Z, and 1/2/3 tip modes
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isInput =
        target?.tagName === 'INPUT' || target?.tagName === 'TEXTAREA';
      const inMenuBar =
        Boolean(target?.closest('[role="menu"], [role="menubar"]')) ||
        Boolean(document.querySelector('[data-studio-menu-open="true"]'));
      if (isInput || inMenuBar) return;

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) {
          canvasRef.current?.redo();
        } else {
          canvasRef.current?.undo();
        }
        return;
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        canvasRef.current?.redo();
        return;
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'p') {
        e.preventDefault();
        handlePrintArtwork();
        return;
      }
      if (e.key === '1') setTipMode('sharp');
      if (e.key === '2') setTipMode('classic');
      if (e.key === '3') setTipMode('side');
      if (
        !e.metaKey &&
        !e.ctrlKey &&
        !e.altKey &&
        e.key.toLowerCase() === 'w'
      ) {
        setWatercolorConfig((prev) => {
          const nextEnabled = !prev.enabled;
          if (nextEnabled) {
            setWatercolorDrawerOpen(true);
            setWaxScraperConfig((x) => (x.enabled ? {...x, enabled: false} : x));
            setChalkConfig((c) => (c.enabled ? {...c, enabled: false} : c));
            setStickerStampConfig((s) => (s.enabled ? {...s, enabled: false} : s));
            setFillBucketConfig((f) => (f.enabled ? {...f, enabled: false} : f));
          }
          return {...prev, enabled: nextEnabled};
        });
      }
      if (
        !e.metaKey &&
        !e.ctrlKey &&
        !e.altKey &&
        e.key.toLowerCase() === 'k'
      ) {
        setChalkConfig((prev) => {
          const nextEnabled = !prev.enabled;
          if (nextEnabled) {
            setChalkDrawerOpen(true);
            setWatercolorConfig((w) => (w.enabled ? {...w, enabled: false} : w));
            setWaxScraperConfig((x) => (x.enabled ? {...x, enabled: false} : x));
            setStickerStampConfig((s) => (s.enabled ? {...s, enabled: false} : s));
            setFillBucketConfig((f) => (f.enabled ? {...f, enabled: false} : f));
            setTextToolConfig((t) => (t.enabled ? {...t, enabled: false} : t));
            setFunToolsConfig((f) =>
              f.brushMode !== 'crayon' ? {...f, brushMode: 'crayon'} : f
            );
          }
          return {...prev, enabled: nextEnabled};
        });
      }
      if (
        !e.metaKey &&
        !e.ctrlKey &&
        !e.altKey &&
        e.key.toLowerCase() === 'x'
      ) {
        setWaxScraperConfig((prev) => {
          const nextEnabled = !prev.enabled;
          if (nextEnabled) {
            setWaxScraperDrawerOpen(true);
            setWatercolorConfig((w) => (w.enabled ? {...w, enabled: false} : w));
            setChalkConfig((c) => (c.enabled ? {...c, enabled: false} : c));
            setStickerStampConfig((s) => (s.enabled ? {...s, enabled: false} : s));
            setFillBucketConfig((f) => (f.enabled ? {...f, enabled: false} : f));
            setTextToolConfig((t) => (t.enabled ? {...t, enabled: false} : t));
            setFunToolsConfig((f) =>
              f.brushMode !== 'crayon' ? {...f, brushMode: 'crayon'} : f
            );
          }
          return {...prev, enabled: nextEnabled};
        });
      }
      if (
        !e.metaKey &&
        !e.ctrlKey &&
        !e.altKey &&
        e.key.toLowerCase() === 's'
      ) {
        setStickerStampConfig((prev) => {
          const nextEnabled = !prev.enabled;
          if (nextEnabled) {
            setStickerDrawerOpen(true);
            setWaxScraperConfig((x) => (x.enabled ? {...x, enabled: false} : x));
            setChalkConfig((c) => (c.enabled ? {...c, enabled: false} : c));
            setWatercolorConfig((w) => (w.enabled ? {...w, enabled: false} : w));
            setFillBucketConfig((f) => (f.enabled ? {...f, enabled: false} : f));
          }
          return {...prev, enabled: nextEnabled};
        });
      }
      if (
        !e.metaKey &&
        !e.ctrlKey &&
        !e.altKey &&
        e.key.toLowerCase() === 'f'
      ) {
        setFillBucketConfig((prev) => {
          const nextEnabled = !prev.enabled;
          if (nextEnabled) {
            setFillBucketDrawerOpen(true);
            setWaxScraperConfig((x) => (x.enabled ? {...x, enabled: false} : x));
            setChalkConfig((c) => (c.enabled ? {...c, enabled: false} : c));
            setWatercolorConfig((w) => (w.enabled ? {...w, enabled: false} : w));
            setStickerStampConfig((s) => (s.enabled ? {...s, enabled: false} : s));
          }
          return {...prev, enabled: nextEnabled};
        });
      }
      if (e.key === '[') {
        setCrayonSizeId((curr) => {
          const idx = CRAYON_SIZES.findIndex((s) => s.id === curr);
          return CRAYON_SIZES[Math.max(0, idx - 1)].id;
        });
      }
      if (e.key === ']') {
        setCrayonSizeId((curr) => {
          const idx = CRAYON_SIZES.findIndex((s) => s.id === curr);
          return CRAYON_SIZES[Math.min(CRAYON_SIZES.length - 1, idx + 1)].id;
        });
      }
      if (e.key === ',' && !isPlayingAnimation) {
        handleSelectFrame(activeFrameIndexRef.current - 1);
      }
      if (e.key === '.' && !isPlayingAnimation) {
        handleSelectFrame(activeFrameIndexRef.current + 1);
      }
      if (
        e.code === 'Space' &&
        target?.tagName !== 'BUTTON' &&
        target?.tagName !== 'SELECT' &&
        animFramesRef.current.length > 1
      ) {
        e.preventDefault();
        handleTogglePlay();
      }
      if (e.key === '?') {
        e.preventDefault();
        setHelpOpen((v) => !v);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handlePrintArtwork, handleSelectFrame, handleTogglePlay, isPlayingAnimation]);

  const pointerDownRef = useRef<boolean>(false);

  useEffect(() => {
    const stampActivity = () => {
      const now = Date.now();
      if (now - lastActivityStampRef.current < 250) return;
      lastActivityStampRef.current = now;
      lastActivityRef.current = now;
    };

    const onPointerDown = () => {
      pointerDownRef.current = true;
      lastActivityStampRef.current = Date.now();
      lastActivityRef.current = lastActivityStampRef.current;
    };
    const onPointerUp = () => {
      pointerDownRef.current = false;
      lastActivityStampRef.current = Date.now();
      lastActivityRef.current = lastActivityStampRef.current;
    };

    window.addEventListener('pointermove', stampActivity, {passive: true});
    window.addEventListener('pointerdown', onPointerDown, {passive: true});
    window.addEventListener('pointerup', onPointerUp, {passive: true});
    window.addEventListener('pointercancel', onPointerUp, {passive: true});
    window.addEventListener('keydown', stampActivity, {passive: true});
    window.addEventListener('wheel', stampActivity, {passive: true});
    window.addEventListener('touchstart', stampActivity, {passive: true});
    window.addEventListener('focus', stampActivity, {passive: true});

    return () => {
      window.removeEventListener('pointermove', stampActivity);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      window.removeEventListener('keydown', stampActivity);
      window.removeEventListener('wheel', stampActivity);
      window.removeEventListener('touchstart', stampActivity);
      window.removeEventListener('focus', stampActivity);
    };
  }, []);

  useEffect(() => {
    if (
      !screensaverConfig.enabled ||
      screensaverActive ||
      screensaverSettingsOpen ||
      soundRecorderOpen ||
      isPlayingAnimation ||
      isRecording ||
      Boolean(exportProgress)
    ) {
      return;
    }

    const idleMs = Math.max(10, screensaverConfig.idleSeconds) * 1000;
    lastActivityRef.current = Date.now();
    const timer = window.setInterval(() => {
      if (
        document.hidden ||
        pointerDownRef.current ||
        pendingPrintRef.current
      ) {
        lastActivityRef.current = Date.now();
        return;
      }
      if (Date.now() - lastActivityRef.current >= idleMs) {
        launchScreensaver();
      }
    }, 1000);

    return () => window.clearInterval(timer);
  }, [
    exportProgress,
    isPlayingAnimation,
    isRecording,
    launchScreensaver,
    screensaverActive,
    screensaverConfig.enabled,
    screensaverConfig.idleSeconds,
    screensaverSettingsOpen,
    soundRecorderOpen,
  ]);

  const showOnionSkin =
    onionSkinEnabled && !isPlayingAnimation && animFrames.length > 1;
  const onionSkinPrev =
    showOnionSkin && activeFrameIndex > 0
      ? animFrames[activeFrameIndex - 1]?.captured?.waxImageData ?? null
      : null;
  const onionSkinNext =
    showOnionSkin && activeFrameIndex < animFrames.length - 1
      ? animFrames[activeFrameIndex + 1]?.captured?.waxImageData ?? null
      : null;

  const timelinePreviews: TimelineFramePreview[] = animFrames.map((f) => ({
    id: f.id,
    thumbnailUrl: f.thumbnailUrl,
    holdFrames: f.holdFrames,
  }));

  return (
    <>
    <div
      className={`studio-no-print relative min-h-screen text-[#1F1B16] flex flex-col ${
        activeMallBg ? 'bg-[#1F1B16]' : 'studio-desk-bg'
      }`}
    >
      {activeMallBg && (
        <div
          aria-hidden="true"
          className="fixed inset-0 z-0 overflow-hidden pointer-events-none select-none"
        >
          <img
            src={activeMallBg.imageUrl}
            alt=""
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover scale-105"
            style={{
              filter: mallBgBlur > 0 ? `blur(${mallBgBlur}px)` : undefined,
            }}
          />
          <div
            className="absolute inset-0"
            style={{backgroundColor: `rgba(18, 14, 10, ${mallBgDim / 100})`}}
          />
        </div>
      )}
      {/* Studio Menu Bar + Quick Toolbar (or Kids Mode Bar) */}
      <header className="relative z-40 border-b border-[#D6CCB9] bg-[#F5F0E6]/92 backdrop-blur-xs">
        {kidsMode ? (
          <KidsModeBar
            activeTool={kidsActiveTool}
            onSelectTool={handleSelectKidsTool}
            onOpenColoringPages={() => setColoringPagesOpen(true)}
            hasColoringPage={Boolean(coloringPageConfig.activeId)}
            canUndo={canUndo}
            canRedo={canRedo}
            hasStrokes={hasStrokes}
            hasCrumbs={hasCrumbs}
            hasWash={hasWash}
            onUndo={() => canvasRef.current?.undo()}
            onRedo={() => canvasRef.current?.redo()}
            onBrushCrumbs={() => canvasRef.current?.brushCrumbs()}
            onNewPage={() => canvasRef.current?.clear()}
            onSavePicture={() => void handleExport('png')}
            onPrintArtwork={handlePrintArtwork}
            paperStockId={paperStockId}
            onSelectPaperStock={setPaperStockId}
            soundEnabled={soundEnabled}
            onToggleSound={handleToggleSound}
            onExitKidsMode={handleToggleKidsMode}
            exportBusy={Boolean(exportProgress)}
          />
        ) : (
        <>
        <StudioMenuBar
          canUndo={canUndo}
          canRedo={canRedo}
          hasStrokes={hasStrokes}
          hasCrumbs={hasCrumbs}
          soundEnabled={soundEnabled}
          soundVolumeGain={soundVolumeGain}
          musicEnabled={bgmEnabled}
          musicVolume={bgmVolume}
          musicTrackId={bgmTrackId}
          paperStockId={paperStockId}
          paperDeepRelief={paperDeepRelief}
          darkMode={darkMode}
          handCursorEnabled={handCursorEnabled}
          handCursorTone={handCursorTone}
          cursorSettings={cursorSettings}
          quickPaperIds={QUICK_PAPER_IDS}
          tipMode={tipMode}
          crayonSizeId={crayonSizeId}
          pressureLevel={pressureLevel}
          selectedCrayonName={selectedCrayon.name}
          selectedCrayonHex={getCrayonSwatchBackground(selectedCrayon)}
          isActivePinned={isActiveCrayonPinned}
          stencilDrawerOpen={stencilDrawerOpen}
          stencilState={stencilState}
          frameCount={animFrames.length}
          activeFrameIndex={activeFrameIndex}
          isPlayingAnimation={isPlayingAnimation}
          loopPlayback={loopPlayback}
          onionSkinEnabled={onionSkinEnabled}
          animFps={animFps}
          hasTracePhoto={Boolean(tracePhoto)}
          tracePhotoVisible={Boolean(tracePhoto?.visible)}
          exportBusy={Boolean(exportProgress)}
          isRecording={isRecording}
          recordFormat={recordFormat}
          onNewSheet={() => canvasRef.current?.clear()}
          onImportPhoto={() => photoInputRef.current?.click()}
          onToggleTraceVisible={() =>
            setTracePhoto((prev) =>
              prev ? {...prev, visible: !prev.visible} : prev
            )
          }
          onRemoveTracePhoto={handleRemoveTracePhoto}
          onStartRecording={handleStartRecording}
          onOpenSoundRecorder={() => setSoundRecorderOpen(true)}
          onStopAndSaveRecording={() => void handleStopAndSaveRecording()}
          onCancelRecording={handleCancelRecording}
          onSelectRecordFormat={setRecordFormat}
          videoFps={exportSettings.videoFps}
          onSelectVideoFps={(fps) =>
            setExportSettings((prev) => ({...prev, videoFps: fps}))
          }
          onExport={(fmt) => void handleExport(fmt)}
          onOpenExportSettings={() => openExportSettings()}
          onOpenExportHelp={() => openExportHelp('quickstart')}
          onOpenPublishYouTube={() => setYoutubeModalOpen(true)}
          onOpenRokuPhotoStreams={() => setRokuModalOpen(true)}
          onOpenInstallApp={() => setInstallAppOpen(true)}
          onPrintArtwork={handlePrintArtwork}
          onUndo={() => canvasRef.current?.undo()}
          onRedo={() => canvasRef.current?.redo()}
          onBrushCrumbs={() => canvasRef.current?.brushCrumbs()}
          onTransformCanvas={(action) => canvasRef.current?.transformCanvas(action)}
          onSelectPaperStock={setPaperStockId}
          onOpenPaperPad={() => setPaperMenuOpen(true)}
          onOpenMallBackgrounds={() => setMallBgModalOpen(true)}
          activeMallBgId={mallBgId}
          onSelectMallBg={setMallBgId}
          hasMallBackground={Boolean(activeMallBg)}
          onTogglePaperDeepRelief={() => setPaperDeepRelief((v) => !v)}
          onToggleDarkMode={handleToggleDarkMode}
          onToggleHandCursor={() =>
            setCursorSettings((prev) => ({
              ...prev,
              mode: prev.mode === 'hand' ? 'tool-only' : 'hand',
            }))
          }
          onChangeHandCursorTone={(tone) =>
            setCursorSettings((prev) => ({...prev, handTone: tone}))
          }
          onChangeCursorSettings={setCursorSettings}
          onOpenCursorSettings={() => setCursorSettingsOpen(true)}
          onOpenSettingsProfiles={() => setSettingsProfilesOpen(true)}
          onOpenCanvasSettings={() => setCanvasSettingsOpen(true)}
          onOpenThemes={() => setThemesOpen(true)}
          isRedAccent={isRedAccent}
          onToggleRedAccent={handleToggleRedAccent}
          isGreenAccent={isGreenAccent}
          onToggleGreenAccent={handleToggleGreenAccent}
          isYellowAccent={isYellowAccent}
          onToggleYellowAccent={handleToggleYellowAccent}
          isBlueAccent={isBlueAccent}
          onToggleBlueAccent={handleToggleBlueAccent}
          subToolbarOpen={subToolbarOpen}
          onToggleSubToolbar={() => setSubToolbarOpen((v) => !v)}
          kidsMode={kidsMode}
          onToggleKidsMode={handleToggleKidsMode}
          screensaverEnabled={screensaverConfig.enabled}
          onToggleScreensaverEnabled={() =>
            setScreensaverConfig((prev) => ({...prev, enabled: !prev.enabled}))
          }
          onPreviewScreensaver={launchScreensaver}
          onOpenScreensaverSettings={() => setScreensaverSettingsOpen(true)}
          activeCollectionId={activeCollectionId}
          onSelectCollection={setActiveCollectionId}
          onSelectTipMode={setTipMode}
          onSelectCrayonSize={setCrayonSizeId}
          onSelectPressure={setPressureLevel}
          onSharpenCrayon={handleSharpenActive}
          onResetCrayon={handleResetActiveCrayon}
          onResetCrayonSettings={() =>
            setCrayonSettings(DEFAULT_CRAYON_SETTINGS)
          }
          onTogglePinActive={() => handleTogglePinCrayon(selectedCrayon.id)}
          waxScraperEnabled={waxScraperConfig.enabled}
          onToggleWaxScraper={() => {
            setWaxScraperConfig((prev) => {
              const nextEnabled = !prev.enabled;
              if (nextEnabled) {
                setWaxScraperDrawerOpen(true);
                setWatercolorConfig((w) => (w.enabled ? {...w, enabled: false} : w));
                setStickerStampConfig((s) => (s.enabled ? {...s, enabled: false} : s));
                setFillBucketConfig((f) => (f.enabled ? {...f, enabled: false} : f));
                setTextToolConfig((t) => (t.enabled ? {...t, enabled: false} : t));
                setFunToolsConfig((f) =>
                  f.brushMode !== 'crayon' ? {...f, brushMode: 'crayon'} : f
                );
              }
              return {...prev, enabled: nextEnabled};
            });
          }}
          onToggleSound={handleToggleSound}
          cartoonSfxEnabled={cartoonSfxEnabled}
          onToggleCartoonSfx={handleToggleCartoonSfx}
          menuHoverSoundEnabled={menuHoverSoundEnabled}
          onToggleMenuHoverSound={handleToggleMenuHoverSound}
          menuSelectSoundEnabled={menuSelectSoundEnabled}
          onToggleMenuSelectSound={handleToggleMenuSelectSound}
          onOpenColoringPages={() => setColoringPagesOpen(true)}
          onChangeSoundVolumeGain={handleChangeSoundVolumeGain}
          onTestSoundVolumeGain={handleTestSoundVolumeGain}
          reverbConfig={studioReverbConfig}
          onChangeReverbConfig={setStudioReverbConfig}
          onToggleMusic={handleToggleBgm}
          onChangeMusicVolume={handleChangeBgmVolume}
          onSelectMusicTrack={handleSelectBgmTrack}
          onToggleStencilDrawer={() => {
            if (!stencilState.active && !stencilDrawerOpen) {
              setStencilState((prev) => ({...prev, active: true}));
              setStencilDrawerOpen(true);
            } else {
              setStencilDrawerOpen((v) => !v);
            }
          }}
          onToggleStencilActive={() =>
            setStencilState((prev) => ({...prev, active: !prev.active}))
          }
          onChangeStencilMode={(mode) =>
            setStencilState((prev) => ({...prev, active: true, mode}))
          }
          onToggleStencilClip={() =>
            setStencilState((prev) => ({
              ...prev,
              clipToStencil: !prev.clipToStencil,
            }))
          }
          onTraceStencilOutline={() =>
            canvasRef.current?.traceStencilOutline()
          }
          onFillStencil={() =>
            canvasRef.current?.stampWaxShape(
              stencilState.placement.cx,
              stencilState.placement.cy,
              'fill'
            )
          }
          onStampCenter={() =>
            canvasRef.current?.stampWaxShape(
              Math.round(activeCanvasWidth / 2),
              Math.round(activeCanvasHeight / 2)
            )
          }
          onTogglePlay={handleTogglePlay}
          onToggleLoop={() => setLoopPlayback((v) => !v)}
          onToggleOnionSkin={() => setOnionSkinEnabled((v) => !v)}
          onAddBlankFrame={handleAddBlankFrame}
          onDuplicateFrame={handleDuplicateFrame}
          onPrevFrame={() => handleSelectFrame(activeFrameIndexRef.current - 1)}
          onNextFrame={() => handleSelectFrame(activeFrameIndexRef.current + 1)}
          onChangeAnimFps={setAnimFps}
          helpVoiceGender={helpVoiceGender}
          isSpeakingHelp={isSpeakingHelp}
          isListeningVoice={isListeningVoice}
          onChangeHelpVoiceGender={handleChangeHelpVoiceGender}
          onSpeakHelpGuide={(gender) => {
            setHelpOpen(true);
            handleSpeakHelpTarget('guide', gender);
          }}
          onSpeakHelpShortcuts={() => {
            setHelpOpen(true);
            handleSpeakHelpTarget('shortcuts');
          }}
          onStopHelpSpeech={handleStopHelpSpeech}
          onToggleVoiceCommand={handleToggleVoiceCommand}
          onOpenHelp={() => setHelpOpen(true)}
          onOpenAbout={() => setAboutOpen(true)}
          rightSlot={
            <>
              <button
                type="button"
                onClick={handleToggleVoiceCommand}
                aria-pressed={isListeningVoice}
                title={
                  isListeningVoice
                    ? 'Stop help voice command listener'
                    : 'Speak a help voice command (Female / Male voice help)'
                }
                aria-label={
                  isListeningVoice
                    ? 'Stop help voice command listener'
                    : 'Speak a help voice command'
                }
                className={`p-1.5 rounded-lg transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#007A33] ${
                  isListeningVoice
                    ? 'bg-[#B91C1C] text-white'
                    : 'text-[#4A4033] hover:bg-[#DDD3BF]'
                }`}
              >
                {isListeningVoice ? (
                  <MicOff className="w-4 h-4" />
                ) : (
                  <Mic className="w-4 h-4" />
                )}
              </button>

              <BackgroundMusicControl
                enabled={bgmEnabled}
                trackId={bgmTrackId}
                volume={bgmVolume}
                isPlaying={bgmIsPlaying}
                waitingForGesture={bgmWaitingForGesture}
                onToggleEnabled={handleToggleBgm}
                onSelectTrack={handleSelectBgmTrack}
                onChangeVolume={handleChangeBgmVolume}
                midiFiles={midiFiles}
                activeMidiId={activeMidiId}
                soundFontFiles={soundFontFiles}
                activeSoundFontId={activeSoundFontId}
                midiEngine={midiEngine}
                midiLoading={midiLoading}
                midiStatusMsg={midiStatusMsg}
                midiError={midiError}
                onUploadMidiFile={handleUploadMidiFile}
                onSelectMidiFile={handleSelectMidiFile}
                onDeleteMidiFile={handleDeleteMidiFile}
                onUploadSoundFontFile={handleUploadSoundFontFile}
                onSelectSoundFontFile={handleSelectSoundFontFile}
                onDeleteSoundFontFile={handleDeleteSoundFontFile}
              />

              <button
                type="button"
                onClick={handleToggleSound}
                aria-pressed={soundEnabled}
                title={
                  soundEnabled
                    ? `Mute tool sounds (${Math.round(soundVolumeGain * 100)}% gain)`
                    : `Enable tool sounds (${Math.round(soundVolumeGain * 100)}% gain)`
                }
                aria-label={
                  soundEnabled ? 'Mute wax sound' : 'Enable wax sound'
                }
                className="p-1.5 rounded-lg text-[#4A4033] hover:bg-[#DDD3BF] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#007A33]"
              >
                {soundEnabled ? (
                  <Volume2 className="w-4 h-4 text-[#007A33]" />
                ) : (
                  <VolumeX className="w-4 h-4" />
                )}
              </button>

              <button
                type="button"
                onClick={handleToggleDarkMode}
                aria-pressed={darkMode}
                title={
                  darkMode
                    ? 'Switch to light studio mode'
                    : 'Switch to dark studio mode'
                }
                aria-label={
                  darkMode
                    ? 'Switch to light studio mode'
                    : 'Switch to dark studio mode'
                }
                className="p-1.5 rounded-lg text-[#4A4033] hover:bg-[#DDD3BF] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#007A33]"
              >
                {darkMode ? (
                  <Sun className="w-4 h-4 text-[#FCD116]" />
                ) : (
                  <Moon className="w-4 h-4" />
                )}
              </button>

              <button
                type="button"
                onClick={() => setThemesOpen(true)}
                title={`Color themes (Active: ${activeTheme.name})`}
                aria-label="Open custom color themes"
                className="p-1.5 rounded-lg text-[#4A4033] hover:bg-[#DDD3BF] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#007A33]"
              >
                <Palette className="w-4 h-4 text-[#007A33]" />
              </button>

              <button
                type="button"
                onClick={() => setCursorSettingsOpen(true)}
                title="Cursor settings (style, hand tone, size, opacity)"
                aria-label="Open cursor settings"
                className="p-1.5 rounded-lg text-[#4A4033] hover:bg-[#DDD3BF] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#007A33]"
              >
                <MousePointer className="w-4 h-4 text-[#007A33]" />
              </button>

              <button
                type="button"
                onClick={() => setInstallAppOpen(true)}
                title="Install app or get Android APK / iOS IPA guide"
                aria-label="Install app or get mobile app guide"
                className="p-1.5 rounded-lg text-[#4A4033] hover:bg-[#DDD3BF] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#007A33]"
              >
                <Smartphone className="w-4 h-4" />
              </button>

              {/* Multi-format Export Dropdown */}
              <div ref={exportMenuRef} className="relative">
                <button
                  type="button"
                  aria-haspopup="menu"
                  aria-expanded={exportOpen}
                  onClick={() => setExportOpen((v) => !v)}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold text-white bg-[#007A33] hover:bg-[#006329] shadow-xs transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F1B16]"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>
                    {exportProgress ? `Exporting ${exportProgress.pct}%` : 'Export'}
                  </span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform ${
                      exportOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {exportOpen && (
                  <div
                    role="menu"
                    aria-label="Export Formats"
                    className="absolute right-0 mt-2 w-76 rounded-xl bg-[#FCF9F2] border border-[#D4C9B4] shadow-[0_18px_36px_-10px_rgba(30,22,10,0.28)] p-1.5 z-50"
                  >
                    <div className="flex items-center justify-between gap-2 px-2.5 py-1.5 border-b border-[#EAE1D0] mb-1">
                      <div>
                        <p className="text-xs font-bold text-[#1F1B16]">
                          Export Artwork
                        </p>
                        <p className="text-[11px] text-[#6B5F4E]">
                          {(() => {
                            const dims = resolveImageExportDimensions(
                              activeCanvasWidth,
                              activeCanvasHeight,
                              exportSettings
                            );
                            return `${dims.width}×${dims.height} px`;
                          })()}{' '}
                          ·{' '}
                          {(() => {
                            const vDims = resolveVideoExportDimensions(
                              exportSettings,
                              activeCanvasWidth,
                              activeCanvasHeight
                            );
                            return `${vDims.width}×${vDims.height}`;
                          })()}{' '}
                          @ {exportSettings.videoFps} fps
                        </p>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => openExportHelp('quickstart')}
                          title="Open export help & instructions"
                          className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-semibold text-[#4A4033] bg-[#EFE8D8] hover:bg-[#E4DAC4] transition-colors cursor-pointer shrink-0"
                        >
                          <HelpCircle className="w-3 h-3" />
                          <span>Help</span>
                        </button>
                        <button
                          type="button"
                          disabled={Boolean(exportProgress)}
                          onClick={() => openExportSettings()}
                          title="Open export settings"
                          className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-semibold text-[#007A33] bg-[#007A33]/10 hover:bg-[#007A33]/18 disabled:opacity-40 transition-colors cursor-pointer shrink-0"
                        >
                          <SlidersHorizontal className="w-3 h-3" />
                          <span>Settings</span>
                        </button>
                      </div>
                    </div>

                    {exportProgress ? (
                      <div className="px-3 py-3">
                        <div className="flex items-center justify-between text-xs font-semibold text-[#1F1B16] mb-1.5">
                          <span className="truncate pr-2">{exportProgress.stage}</span>
                          <span className="font-mono tabular-nums shrink-0">
                            {exportProgress.pct}%
                          </span>
                        </div>
                        <div className="h-2 w-full rounded-full bg-[#E6DEC9] overflow-hidden">
                          <div
                            className="h-full bg-[#007A33] transition-all duration-150"
                            style={{width: `${exportProgress.pct}%`}}
                          />
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-col gap-0.5 max-h-[68vh] overflow-y-auto pr-0.5">
                        {EXPORT_OPTIONS.map((opt) => {
                          const isFlipbookActive =
                            animFrames.length > 1 && opt.kind === 'video';
                          const subtitle =
                            isFlipbookActive
                              ? `Flipbook cel sequence (${animFrames.length} frames · ${animFps} fps)`
                              : opt.id === 'flipbook-sheet'
                                ? `Printable sheet (${animFrames.length} ${animFrames.length === 1 ? 'card' : 'cards'})`
                                : opt.id === 'flipbook-pdf'
                                  ? `Flipnote PDF (${animFrames.length} ${animFrames.length === 1 ? 'frame' : 'frames'} · ${animFps} fps)`
                                  : opt.detail;
                          return (
                            <div
                              key={opt.id}
                              className="flex items-center gap-1 rounded-lg hover:bg-[#EFE8D8] transition-colors pr-1"
                            >
                              <button
                                type="button"
                                role="menuitem"
                                onClick={() => void handleExport(opt.id)}
                                className="flex-1 min-w-0 flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-[#007A33]"
                              >
                                <div className="flex items-center gap-2.5 min-w-0">
                                  {opt.kind === 'image' ? (
                                    <FileImage className="w-4 h-4 text-[#007A33] shrink-0" />
                                  ) : opt.id === 'win-scr' ||
                                    opt.id === 'mac-saver' ? (
                                    <Monitor className="w-4 h-4 text-[#007A33] shrink-0" />
                                  ) : (
                                    <Film className="w-4 h-4 text-[#007A33] shrink-0" />
                                  )}
                                  <div className="min-w-0">
                                    <div className="text-xs font-semibold text-[#1F1B16] truncate">
                                      {opt.label}
                                    </div>
                                    <div className="text-[11px] text-[#6B5F4E] truncate">
                                      {subtitle}
                                    </div>
                                  </div>
                                </div>
                                <span className="text-[11px] font-mono font-semibold text-[#4A4033] shrink-0">
                                  {opt.extension}
                                </span>
                              </button>
                              {opt.id !== 'flipbook-sheet' && (
                                <button
                                  type="button"
                                  onClick={() => openExportSettings(opt.id)}
                                  title={`Configure ${opt.label} settings`}
                                  aria-label={`Configure ${opt.label} settings`}
                                  className="p-1.5 rounded-md text-[#6B5F4E] hover:text-[#1F1B16] hover:bg-[#E4DAC4] transition-colors cursor-pointer shrink-0"
                                >
                                  <SlidersHorizontal className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                          );
                        })}
                        <div className="mt-1 pt-1 border-t border-[#EAE1D0]">
                          <button
                            type="button"
                            role="menuitem"
                            onClick={() => {
                              setExportOpen(false);
                              setYoutubeModalOpen(true);
                            }}
                            className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-left hover:bg-[#EFE8D8] transition-colors cursor-pointer"
                          >
                            <Upload className="w-4 h-4 text-[#CC0000] shrink-0" />
                            <div className="min-w-0">
                              <div className="text-xs font-semibold text-[#1F1B16] truncate">
                                Publish to YouTube...
                              </div>
                              <div className="text-[11px] text-[#6B5F4E] truncate">
                                Upload time-lapse or saved video
                              </div>
                            </div>
                          </button>
                          <button
                            type="button"
                            role="menuitem"
                            onClick={() => {
                              setExportOpen(false);
                              setRokuModalOpen(true);
                            }}
                            className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-left hover:bg-[#EFE8D8] transition-colors cursor-pointer"
                          >
                            <Tv className="w-4 h-4 text-[#662D91] shrink-0" />
                            <div className="min-w-0">
                              <div className="text-xs font-semibold text-[#1F1B16] truncate">
                                Roku Photo Streams...
                              </div>
                              <div className="text-[11px] text-[#6B5F4E] truncate">
                                16:9 4K/1080p ready for Roku TV
                              </div>
                            </div>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </>
          }
        />

        <div className="max-w-[1860px] mx-auto px-4 sm:px-6 py-2 flex flex-wrap items-center justify-between gap-4">
          {/* Paper Stock & Hand Pressure Controls */}
          <div className="flex flex-wrap items-center gap-4 sm:gap-5">
            {/* Paper Swatches & Construction Paper Pad Popover */}
            <div ref={paperMenuRef} className="relative flex items-center gap-2">
              <span className="text-xs font-semibold text-[#5C5141] whitespace-nowrap">
                Paper
              </span>
              <div
                role="radiogroup"
                aria-label="Quick Paper Swatches"
                className="flex items-center gap-1.5"
              >
                {QUICK_PAPER_IDS.map((id) => {
                  const stock = PAPER_STOCKS.find((s) => s.id === id);
                  if (!stock) return null;
                  const active = stock.id === paperStockId;
                  return (
                    <button
                      key={stock.id}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      title={stock.label}
                      aria-label={stock.label}
                      onClick={() => setPaperStockId(stock.id)}
                      className={`w-6 h-6 rounded-[4px] border transition-transform cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#007A33] ${
                        active
                          ? 'ring-2 ring-[#007A33] ring-offset-1 ring-offset-[#F5F0E6] scale-105 border-black/30'
                          : 'border-black/25 hover:scale-105'
                      }`}
                      style={{backgroundColor: stock.baseHex}}
                    />
                  );
                })}

                {!QUICK_PAPER_IDS.includes(paperStockId) && (
                  <button
                    type="button"
                    role="radio"
                    aria-checked={true}
                    title={activePaperStock.label}
                    aria-label={activePaperStock.label}
                    onClick={() => setPaperMenuOpen((v) => !v)}
                    className="w-6 h-6 rounded-[4px] border ring-2 ring-[#007A33] ring-offset-1 ring-offset-[#F5F0E6] scale-105 border-black/30 transition-transform cursor-pointer"
                    style={{backgroundColor: activePaperStock.baseHex}}
                  />
                )}

                <button
                  type="button"
                  aria-haspopup="dialog"
                  aria-expanded={paperMenuOpen}
                  onClick={() => setPaperMenuOpen((v) => !v)}
                  title="Browse all 15 construction papers & custom paper tint"
                  className="inline-flex items-center gap-1 h-6 px-2 rounded-[5px] border border-[#CEC2AC] bg-[#FCF9F2] hover:bg-[#EFE8D8] text-[11px] font-semibold text-[#3D352A] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Palette className="w-3 h-3 text-[#007A33]" />
                  <span>All Colors</span>
                </button>

                <button
                  type="button"
                  aria-pressed={paperDeepRelief}
                  onClick={() => setPaperDeepRelief((v) => !v)}
                  title="Toggle deeper 3D surface relief and raking bump lighting on textured paper"
                  className={`inline-flex items-center gap-1 h-6 px-2 rounded-[5px] border text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    paperDeepRelief
                      ? 'bg-[#007A33] text-white border-[#007A33] shadow-2xs'
                      : 'border-[#CEC2AC] bg-[#FCF9F2] hover:bg-[#EFE8D8] text-[#3D352A]'
                  }`}
                >
                  <SunMedium
                    className={`w-3 h-3 ${
                      paperDeepRelief ? 'text-white' : 'text-[#007A33]'
                    }`}
                  />
                  <span>3D Relief</span>
                </button>
              </div>

              {paperMenuOpen && (
                <div
                  role="dialog"
                  aria-label="Color Paper Pad"
                  className="absolute left-0 top-full mt-2 w-72 rounded-xl bg-[#FCF9F2] border border-[#D4C9B4] shadow-[0_18px_36px_-10px_rgba(30,22,10,0.28)] p-3 z-50"
                >
                  <div className="flex items-center justify-between gap-2 pb-2 mb-2.5 border-b border-[#EAE1D0]">
                    <span className="text-xs font-bold text-[#1F1B16]">
                      Color Paper Pad
                    </span>
                    <span className="text-[11px] font-medium text-[#007A33] truncate max-w-[155px]">
                      {hoveredPaperLabel ?? activePaperStock.label}
                    </span>
                  </div>

                  <div className="grid grid-cols-5 gap-2">
                    {PAPER_STOCKS.map((stock) => {
                      const active = stock.id === paperStockId;
                      return (
                        <button
                          key={stock.id}
                          type="button"
                          title={stock.label}
                          aria-label={stock.label}
                          onMouseEnter={() => setHoveredPaperLabel(stock.label)}
                          onMouseLeave={() => setHoveredPaperLabel(null)}
                          onClick={() => {
                            setPaperStockId(stock.id);
                            setPaperMenuOpen(false);
                          }}
                          className={`group relative h-8 rounded-md border transition-transform cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#007A33] ${
                            active
                              ? 'ring-2 ring-[#007A33] ring-offset-1 ring-offset-[#FCF9F2] scale-105 border-black/35'
                              : 'border-black/20 hover:scale-105'
                          }`}
                          style={{backgroundColor: stock.baseHex}}
                        />
                      );
                    })}
                  </div>

                  <div className="mt-3 pt-2.5 border-t border-[#EAE1D0] flex items-center justify-between gap-2">
                    <label className="flex items-center gap-2 text-xs font-semibold text-[#3D352A] cursor-pointer">
                      <input
                        type="color"
                        value={customPaperHex}
                        onChange={(e) => {
                          setCustomPaperHex(e.target.value.toUpperCase());
                          setPaperStockId('custom');
                        }}
                        aria-label="Pick custom color paper"
                        className="w-7 h-7 rounded-md border border-[#C9BDA6] bg-transparent p-0 cursor-pointer"
                      />
                      <span>Custom Tint</span>
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setPaperStockId('custom');
                        setPaperMenuOpen(false);
                      }}
                      className={`px-2 py-1 rounded-md text-[11px] font-mono font-semibold border transition-colors cursor-pointer ${
                        paperStockId === 'custom'
                          ? 'bg-[#007A33] text-white border-[#007A33]'
                          : 'bg-[#EFE8D8] text-[#3D352A] border-[#D4C9B4] hover:bg-[#E4DAC4]'
                      }`}
                    >
                      {customPaperHex}
                    </button>
                  </div>

                  <div className="mt-2.5 pt-2.5 border-t border-[#EAE1D0] flex items-center justify-between gap-2">
                    <div>
                      <span className="block text-xs font-semibold text-[#3D352A]">
                        3D Surface Relief
                      </span>
                      <span className="block text-[10px] text-[#6B5F4E]">
                        Deeper paper tooth & bump lighting
                      </span>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={paperDeepRelief}
                      onClick={() => setPaperDeepRelief((v) => !v)}
                      className={`px-2.5 py-1 rounded-md text-[11px] font-semibold border transition-colors cursor-pointer ${
                        paperDeepRelief
                          ? 'bg-[#007A33] text-white border-[#007A33]'
                          : 'bg-[#EFE8D8] text-[#3D352A] border-[#D4C9B4] hover:bg-[#E4DAC4]'
                      }`}
                    >
                      {paperDeepRelief ? 'On' : 'Off'}
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Extended Hand Pressure Controls (1% Ghost .. 800% Titan Press) */}
            <div className="flex items-center gap-2 whitespace-nowrap min-w-0">
              <span className="text-xs font-semibold text-[#5C5141] shrink-0">
                Pressure
              </span>
              <div
                role="group"
                aria-label="Hand pressure presets"
                className="hidden sm:flex items-center gap-0.5 p-0.5 rounded-md bg-[#EAE2D3] border border-[#D4C9B4] overflow-x-auto max-w-[360px] lg:max-w-[540px] xl:max-w-none"
              >
                {(
                  [
                    {label: 'Ghost', val: 0.01},
                    {label: 'Air', val: 0.03},
                    {label: 'Feather', val: 0.06},
                    {label: 'Whisper', val: 0.12},
                    {label: 'Soft', val: 0.25},
                    {label: 'Light', val: 0.45},
                    {label: 'Med', val: 0.76},
                    {label: 'Firm', val: 1.15},
                    {label: 'Heavy', val: 1.65},
                    {label: 'Impasto', val: 2.3},
                    {label: 'Ultra', val: 3.1},
                    {label: 'Max', val: 4.0},
                    {label: 'Crush', val: 5.2},
                    {label: 'Super', val: 6.5},
                    {label: 'Titan', val: 8.0},
                  ] as const
                ).map((preset) => {
                  const active =
                    preset.val <= 0.12
                      ? Math.abs(pressureLevel - preset.val) < 0.015
                      : Math.abs(pressureLevel - preset.val) < 0.08;
                  return (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => setPressureLevel(preset.val)}
                      title={`${preset.label} pressure (${Math.round(preset.val * 100)}%)`}
                      className={`px-1.5 py-0.5 rounded-[4px] text-[10px] font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        active
                          ? 'bg-[#FCF9F2] text-[#007A33] shadow-2xs ring-1 ring-black/10'
                          : 'text-[#5C5141] hover:text-[#1F1B16]'
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>
              <input
                type="range"
                min={0.01}
                max={8.0}
                step={0.01}
                value={pressureLevel}
                onChange={(e) => setPressureLevel(parseFloat(e.target.value))}
                aria-label="Crayon hand pressure"
                className="w-20 sm:w-28 accent-[#007A33] cursor-pointer shrink-0"
              />
              <span className="w-11 text-right text-[11px] font-mono font-semibold tabular-nums text-[#3D352A] shrink-0">
                {Math.round(pressureLevel * 100)}%
              </span>
            </div>
          </div>

          {/* Sheet Actions */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => canvasRef.current?.undo()}
              disabled={!canUndo}
              title="Undo (Ctrl+Z)"
              aria-label="Undo"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-[#332B21] hover:bg-[#E7DFCE] disabled:opacity-35 disabled:pointer-events-none transition-colors cursor-pointer whitespace-nowrap"
            >
              <Undo2 className="w-4 h-4" />
              <span className="hidden sm:inline">Undo</span>
            </button>

            <button
              type="button"
              onClick={() => canvasRef.current?.redo()}
              disabled={!canRedo}
              title="Redo (Ctrl+Shift+Z)"
              aria-label="Redo"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-[#332B21] hover:bg-[#E7DFCE] disabled:opacity-35 disabled:pointer-events-none transition-colors cursor-pointer whitespace-nowrap"
            >
              <Redo2 className="w-4 h-4" />
              <span className="hidden sm:inline">Redo</span>
            </button>

            <button
              type="button"
              onClick={() => canvasRef.current?.brushCrumbs()}
              disabled={!hasCrumbs}
              title="Brush loose wax crumbs off the paper"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-[#332B21] hover:bg-[#E7DFCE] disabled:opacity-35 disabled:pointer-events-none transition-colors cursor-pointer whitespace-nowrap"
            >
              <Wind className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Brush Crumbs</span>
            </button>

            <button
              type="button"
              onClick={handlePrintArtwork}
              disabled={Boolean(exportProgress)}
              title="Print current artwork (Ctrl+P)"
              aria-label="Print artwork"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-[#332B21] bg-[#EAE2D3] hover:bg-[#DFD5C2] disabled:opacity-40 disabled:pointer-events-none transition-colors cursor-pointer whitespace-nowrap"
            >
              <Printer className="w-3.5 h-3.5 text-[#007A33]" />
              <span className="hidden sm:inline">Print</span>
            </button>

            <RecordVideoControl
              isRecording={isRecording}
              elapsedSec={recordedElapsedSec}
              selectedFormat={recordFormat}
              videoFps={exportSettings.videoFps}
              exportProgress={exportProgress}
              onChangeFormat={setRecordFormat}
              onChangeVideoFps={(fps) =>
                setExportSettings((prev) => ({...prev, videoFps: fps}))
              }
              onStartRecording={handleStartRecording}
              onStopAndSave={() => void handleStopAndSaveRecording()}
              onCancelRecording={handleCancelRecording}
              onOpenVideoSettings={(fmt) => openExportSettings(fmt)}
            />

            <button
              type="button"
              onClick={() => setSoundRecorderOpen(true)}
              title="Open Sound Recorder (save MP3, AIFF, or WAV with sampling rate)"
              aria-label="Open Sound Recorder"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-[#332B21] bg-[#EAE2D3] hover:bg-[#DFD5C2] transition-colors cursor-pointer whitespace-nowrap"
            >
              <Mic className="w-3.5 h-3.5 text-[#007A33]" />
              <span className="hidden md:inline">Sound Rec</span>
            </button>

            <button
              type="button"
              onClick={() => canvasRef.current?.clear()}
              disabled={!hasStrokes && !hasCrumbs && !hasWash}
              title="Start a fresh paper sheet"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-[#332B21] bg-[#EAE2D3] hover:bg-[#DFD5C2] disabled:opacity-40 disabled:pointer-events-none transition-colors cursor-pointer whitespace-nowrap"
            >
              <FilePlus2 className="w-3.5 h-3.5" />
              <span>Fresh Sheet</span>
            </button>

            <button
              type="button"
              aria-expanded={subToolbarOpen}
              aria-controls="studio-sub-toolbar"
              onClick={() => setSubToolbarOpen((v) => !v)}
              title={
                subToolbarOpen
                  ? 'Hide Sub Toolbar'
                  : 'Show Sub Toolbar (Creative tools & color accents)'
              }
              className={`inline-flex items-center gap-1 px-2 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                subToolbarOpen
                  ? 'bg-[#007A33]/12 text-[#007A33] border border-[#007A33]/25'
                  : 'text-[#332B21] bg-[#EAE2D3] hover:bg-[#DFD5C2]'
              }`}
            >
              <PanelTop className="w-3.5 h-3.5" />
              <span className="hidden lg:inline">Tools Bar</span>
              <ChevronDown
                className={`w-3 h-3 transition-transform ${
                  subToolbarOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            <button
              type="button"
              aria-pressed={kidsMode}
              onClick={handleToggleKidsMode}
              title="Switch to Kid-Friendly Studio Mode with big crayons & easy buttons"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold text-[#1E1A14] bg-[#FFE66D] hover:bg-[#FFD43B] border border-[#D4A700] transition-colors cursor-pointer whitespace-nowrap shadow-2xs"
            >
              <Smile className="w-3.5 h-3.5 text-[#007A33]" />
              <span className="hidden md:inline">Kids Mode</span>
            </button>
          </div>
        </div>

        {/* Sub Toolbar: Creative Tools, Effects & Studio Color Accents */}
        {subToolbarOpen && (
          <div
            id="studio-sub-toolbar"
            role="toolbar"
            aria-label="Creative tools and accents sub toolbar"
            className="border-t border-[#DED4C0] bg-[#EFE8D8]/75"
          >
            <div className="max-w-[1860px] mx-auto px-4 sm:px-6 py-1.5 flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                <input
                  ref={photoInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoFileChange}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => photoInputRef.current?.click()}
                  title="Import a photo as crayon art or tracing guide"
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold text-[#332B21] bg-[#EAE2D3] hover:bg-[#DFD5C2] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <ImagePlus className="w-3.5 h-3.5 text-[#007A33]" />
                  <span className="hidden sm:inline">Import Photo</span>
                </button>

                <button
                  type="button"
                  aria-pressed={Boolean(activeMallBg)}
                  onClick={() => setMallBgModalOpen(true)}
                  title="Choose a shopping mall background image"
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    activeMallBg
                      ? 'bg-[#007A33] text-white shadow-2xs'
                      : 'text-[#332B21] bg-[#EAE2D3] hover:bg-[#DFD5C2]'
                  }`}
                >
                  <Building2
                    className={`w-3.5 h-3.5 ${
                      activeMallBg ? 'text-white' : 'text-[#007A33]'
                    }`}
                  />
                  <span>Background</span>
                </button>

                <button
                  type="button"
                  aria-pressed={stencilState.active || stencilDrawerOpen}
                  onClick={() => {
                    if (!stencilState.active && !stencilDrawerOpen) {
                      setStencilState((prev) => ({...prev, active: true}));
                      setStencilDrawerOpen(true);
                    } else {
                      setStencilDrawerOpen((v) => !v);
                    }
                  }}
                  title="Geometrical & holiday shape stencils and wax stamps"
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    stencilState.active || stencilDrawerOpen
                      ? 'bg-[#007A33] text-white shadow-2xs'
                      : 'text-[#332B21] bg-[#EAE2D3] hover:bg-[#DFD5C2]'
                  }`}
                >
                  <Shapes
                    className={`w-3.5 h-3.5 ${
                      stencilState.active || stencilDrawerOpen
                        ? 'text-white'
                        : 'text-[#007A33]'
                    }`}
                  />
                  <span className="hidden sm:inline">Stencils & Stamps</span>
                </button>

                <button
                  type="button"
                  aria-pressed={Boolean(coloringPageConfig.activeId) || coloringPagesOpen}
                  onClick={() => setColoringPagesOpen(true)}
                  title="Coloring Book Pages: pick crisp ink coloring sheets or convert any photo into a coloring page"
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    coloringPageConfig.activeId || coloringPagesOpen
                      ? 'bg-[#007A33] text-white shadow-2xs'
                      : 'text-[#332B21] bg-[#EAE2D3] hover:bg-[#DFD5C2]'
                  }`}
                >
                  <BookOpen
                    className={`w-3.5 h-3.5 ${
                      coloringPageConfig.activeId || coloringPagesOpen
                        ? 'text-white'
                        : 'text-[#007A33]'
                    }`}
                  />
                  <span className="hidden sm:inline">Coloring</span>
                </button>

                <button
                  type="button"
                  aria-pressed={stickerStampConfig.enabled || stickerDrawerOpen}
                  onClick={() => {
                    if (!stickerStampConfig.enabled && !stickerDrawerOpen) {
                      setStickerStampConfig((prev) => ({...prev, enabled: true}));
                      setWaxScraperConfig((prev) =>
                        prev.enabled ? {...prev, enabled: false} : prev
                      );
                      setChalkConfig((prev) =>
                        prev.enabled ? {...prev, enabled: false} : prev
                      );
                      setWatercolorConfig((prev) =>
                        prev.enabled ? {...prev, enabled: false} : prev
                      );
                      setFillBucketConfig((prev) =>
                        prev.enabled ? {...prev, enabled: false} : prev
                      );
                      setTextToolConfig((prev) =>
                        prev.enabled ? {...prev, enabled: false} : prev
                      );
                      setStickerDrawerOpen(true);
                    } else {
                      setStickerDrawerOpen((v) => !v);
                    }
                  }}
                  title="Sticker & pre-drawn wax stamp library: animals, stars, flowers, treats, sky, magic & custom (S)"
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    stickerStampConfig.enabled || stickerDrawerOpen
                      ? 'bg-[#C2410C] text-white shadow-2xs'
                      : 'text-[#332B21] bg-[#EAE2D3] hover:bg-[#DFD5C2]'
                  }`}
                >
                  <Sticker
                    className={`w-3.5 h-3.5 ${
                      stickerStampConfig.enabled || stickerDrawerOpen
                        ? 'text-white'
                        : 'text-[#C2410C]'
                    }`}
                  />
                  <span className="hidden sm:inline">Stickers</span>
                </button>

                <button
                  type="button"
                  aria-pressed={fillBucketConfig.enabled || fillBucketDrawerOpen}
                  onClick={() => {
                    if (!fillBucketConfig.enabled && !fillBucketDrawerOpen) {
                      setFillBucketConfig((prev) => ({...prev, enabled: true}));
                      setWaxScraperConfig((prev) =>
                        prev.enabled ? {...prev, enabled: false} : prev
                      );
                      setChalkConfig((prev) =>
                        prev.enabled ? {...prev, enabled: false} : prev
                      );
                      setWatercolorConfig((prev) =>
                        prev.enabled ? {...prev, enabled: false} : prev
                      );
                      setStickerStampConfig((prev) =>
                        prev.enabled ? {...prev, enabled: false} : prev
                      );
                      setTextToolConfig((prev) =>
                        prev.enabled ? {...prev, enabled: false} : prev
                      );
                      setFillBucketDrawerOpen(true);
                    } else {
                      setFillBucketDrawerOpen((v) => !v);
                    }
                  }}
                  title="Wax Fill Bucket tool: flood-fill enclosed shapes or empty paper (F)"
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    fillBucketConfig.enabled || fillBucketDrawerOpen
                      ? 'bg-[#0F766E] text-white shadow-2xs'
                      : 'text-[#332B21] bg-[#EAE2D3] hover:bg-[#DFD5C2]'
                  }`}
                >
                  <PaintBucket
                    className={`w-3.5 h-3.5 ${
                      fillBucketConfig.enabled || fillBucketDrawerOpen
                        ? 'text-white'
                        : 'text-[#0F766E]'
                    }`}
                  />
                  <span className="hidden sm:inline">Fill Bucket</span>
                </button>

                <button
                  type="button"
                  aria-pressed={watercolorConfig.enabled || watercolorDrawerOpen}
                  onClick={() => {
                    if (!watercolorConfig.enabled && !watercolorDrawerOpen) {
                      setWatercolorConfig((prev) => ({...prev, enabled: true}));
                      setWaxScraperConfig((prev) =>
                        prev.enabled ? {...prev, enabled: false} : prev
                      );
                      setChalkConfig((prev) =>
                        prev.enabled ? {...prev, enabled: false} : prev
                      );
                      setStickerStampConfig((prev) =>
                        prev.enabled ? {...prev, enabled: false} : prev
                      );
                      setFillBucketConfig((prev) =>
                        prev.enabled ? {...prev, enabled: false} : prev
                      );
                      setTextToolConfig((prev) =>
                        prev.enabled ? {...prev, enabled: false} : prev
                      );
                      setWatercolorDrawerOpen(true);
                    } else {
                      setWatercolorDrawerOpen((v) => !v);
                    }
                  }}
                  title="Watercolor Wash & wax resist blending tool (W)"
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    watercolorConfig.enabled || watercolorDrawerOpen
                      ? 'bg-[#0284C7] text-white shadow-2xs'
                      : 'text-[#332B21] bg-[#EAE2D3] hover:bg-[#DFD5C2]'
                  }`}
                >
                  <Droplets
                    className={`w-3.5 h-3.5 ${
                      watercolorConfig.enabled || watercolorDrawerOpen
                        ? 'text-white'
                        : 'text-[#0284C7]'
                    }`}
                  />
                  <span className="hidden sm:inline">Watercolor Wash</span>
                </button>

                <button
                  type="button"
                  aria-pressed={waxScraperConfig.enabled || waxScraperDrawerOpen}
                  onClick={() => {
                    if (!waxScraperConfig.enabled && !waxScraperDrawerOpen) {
                      setWaxScraperConfig((prev) => ({...prev, enabled: true}));
                      setChalkConfig((prev) =>
                        prev.enabled ? {...prev, enabled: false} : prev
                      );
                      setWatercolorConfig((prev) =>
                        prev.enabled ? {...prev, enabled: false} : prev
                      );
                      setStickerStampConfig((prev) =>
                        prev.enabled ? {...prev, enabled: false} : prev
                      );
                      setFillBucketConfig((prev) =>
                        prev.enabled ? {...prev, enabled: false} : prev
                      );
                      setTextToolConfig((prev) =>
                        prev.enabled ? {...prev, enabled: false} : prev
                      );
                      setFunToolsConfig((prev) =>
                        prev.brushMode !== 'crayon' ? {...prev, brushMode: 'crayon'} : prev
                      );
                      setWaxScraperDrawerOpen(true);
                    } else {
                      setWaxScraperDrawerOpen((v) => !v);
                    }
                  }}
                  title="Wax Scraper & Scratchboard: carve layered wax highlights, comb textures & rainbow etchings (X)"
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    waxScraperConfig.enabled || waxScraperDrawerOpen
                      ? 'bg-[#B45309] text-white shadow-2xs'
                      : 'text-[#332B21] bg-[#EAE2D3] hover:bg-[#DFD5C2]'
                  }`}
                >
                  <PenTool
                    className={`w-3.5 h-3.5 ${
                      waxScraperConfig.enabled || waxScraperDrawerOpen
                        ? 'text-white'
                        : 'text-[#B45309]'
                    }`}
                  />
                  <span className="hidden sm:inline">Scraper</span>
                </button>

                <button
                  type="button"
                  aria-pressed={chalkConfig.enabled || chalkDrawerOpen}
                  onClick={() => {
                    if (!chalkConfig.enabled && !chalkDrawerOpen) {
                      setChalkConfig((prev) => ({...prev, enabled: true}));
                      setWatercolorConfig((prev) =>
                        prev.enabled ? {...prev, enabled: false} : prev
                      );
                      setWaxScraperConfig((prev) =>
                        prev.enabled ? {...prev, enabled: false} : prev
                      );
                      setStickerStampConfig((prev) =>
                        prev.enabled ? {...prev, enabled: false} : prev
                      );
                      setFillBucketConfig((prev) =>
                        prev.enabled ? {...prev, enabled: false} : prev
                      );
                      setTextToolConfig((prev) =>
                        prev.enabled ? {...prev, enabled: false} : prev
                      );
                      setFunToolsConfig((prev) =>
                        prev.brushMode !== 'crayon' ? {...prev, brushMode: 'crayon'} : prev
                      );
                      setChalkDrawerOpen(true);
                    } else {
                      setChalkDrawerOpen((v) => !v);
                    }
                  }}
                  title="Chalk Tool: powdery stick, side block, soft pastel & felt eraser (K)"
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    chalkConfig.enabled || chalkDrawerOpen
                      ? 'bg-[#25543B] text-white shadow-2xs'
                      : 'text-[#332B21] bg-[#EAE2D3] hover:bg-[#DFD5C2]'
                  }`}
                >
                  <PencilLine
                    className={`w-3.5 h-3.5 ${
                      chalkConfig.enabled || chalkDrawerOpen
                        ? 'text-white'
                        : 'text-[#25543B]'
                    }`}
                  />
                  <span className="hidden sm:inline">Chalk</span>
                </button>

                <button
                  type="button"
                  aria-pressed={textToolConfig.enabled || textToolDrawerOpen}
                  onClick={() => {
                    if (!textToolConfig.enabled && !textToolDrawerOpen) {
                      setTextToolConfig((prev) => ({...prev, enabled: true}));
                      setWaxScraperConfig((prev) =>
                        prev.enabled ? {...prev, enabled: false} : prev
                      );
                      setChalkConfig((prev) =>
                        prev.enabled ? {...prev, enabled: false} : prev
                      );
                      setStickerStampConfig((prev) =>
                        prev.enabled ? {...prev, enabled: false} : prev
                      );
                      setFillBucketConfig((prev) =>
                        prev.enabled ? {...prev, enabled: false} : prev
                      );
                      setWatercolorConfig((prev) =>
                        prev.enabled ? {...prev, enabled: false} : prev
                      );
                      setFunToolsConfig((prev) =>
                        prev.brushMode !== 'crayon' ? {...prev, brushMode: 'crayon'} : prev
                      );
                      setTextToolDrawerOpen(true);
                    } else {
                      setTextToolDrawerOpen((v) => !v);
                    }
                  }}
                  title="Text Tool: stamp styled crayon, gradient, or hollow coloring letters onto the canvas"
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    textToolConfig.enabled || textToolDrawerOpen
                      ? 'bg-[#7C3AED] text-white shadow-2xs'
                      : 'text-[#332B21] bg-[#EAE2D3] hover:bg-[#DFD5C2]'
                  }`}
                >
                  <Type
                    className={`w-3.5 h-3.5 ${
                      textToolConfig.enabled || textToolDrawerOpen
                        ? 'text-white'
                        : 'text-[#7C3AED]'
                    }`}
                  />
                  <span className="hidden sm:inline">Text</span>
                </button>

                <button
                  type="button"
                  aria-pressed={canvasSettings.strokeGradient.enabled}
                  onClick={() =>
                    setCanvasSettings((prev) => ({
                      ...prev,
                      strokeGradient: {
                        ...prev.strokeGradient,
                        enabled: !prev.strokeGradient.enabled,
                      },
                    }))
                  }
                  title="Toggle gradient wax crayon strokes (configure presets in Canvas Settings)"
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    canvasSettings.strokeGradient.enabled
                      ? 'text-white shadow-2xs border border-black/15'
                      : 'text-[#332B21] bg-[#EAE2D3] hover:bg-[#DFD5C2]'
                  }`}
                  style={
                    canvasSettings.strokeGradient.enabled
                      ? {
                          backgroundImage: formatGradientCss(
                            canvasSettings.strokeGradient.stops,
                            90
                          ),
                        }
                      : undefined
                  }
                >
                  <Sparkles
                    className={`w-3.5 h-3.5 ${
                      canvasSettings.strokeGradient.enabled
                        ? 'text-white drop-shadow-xs'
                        : 'text-[#DC2626]'
                    }`}
                  />
                  <span className="hidden sm:inline">Gradient</span>
                </button>

                <button
                  type="button"
                  aria-pressed={
                    funToolsDrawerOpen ||
                    funToolsConfig.symmetryMode !== 'off' ||
                    funToolsConfig.brushMode !== 'crayon'
                  }
                  onClick={() => setFunToolsDrawerOpen((v) => !v)}
                  title="Fun Tools: Mirror & Kaleidoscope Symmetry, Rainbow Ribbon, Fireworks, Neon Glow, Flowers, Music Notes, Paw Prints, Butterflies & more"
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    funToolsDrawerOpen ||
                    funToolsConfig.symmetryMode !== 'off' ||
                    funToolsConfig.brushMode !== 'crayon'
                      ? 'bg-[#DB2777] text-white shadow-2xs'
                      : 'text-[#332B21] bg-[#EAE2D3] hover:bg-[#DFD5C2]'
                  }`}
                >
                  <PartyPopper
                    className={`w-3.5 h-3.5 ${
                      funToolsDrawerOpen ||
                      funToolsConfig.symmetryMode !== 'off' ||
                      funToolsConfig.brushMode !== 'crayon'
                        ? 'text-white'
                        : 'text-[#DB2777]'
                    }`}
                  />
                  <span className="hidden sm:inline">Fun Tools</span>
                </button>

                <button
                  type="button"
                  onClick={() => setCanvasSettingsOpen(true)}
                  title="Open Canvas & Gradient Settings (guides, paper gradient, frame, zoom)"
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold text-[#332B21] bg-[#EAE2D3] hover:bg-[#DFD5C2] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5 text-[#DC2626]" />
                  <span className="hidden sm:inline">Canvas</span>
                </button>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <span className="hidden md:inline text-[11px] font-semibold text-[#6B5F4E]">
                  Accents
                </span>
                <div
                  role="group"
                  aria-label="Studio color accents"
                  className="inline-flex items-center gap-0.5 p-0.5 rounded-lg bg-[#EAE2D3] border border-[#D4C9B4]/70"
                >
                  <button
                    type="button"
                    aria-pressed={isRedAccent}
                    aria-label="Red color accent"
                    onClick={handleToggleRedAccent}
                    title={
                      isRedAccent
                        ? 'Red color accent active — click to switch back'
                        : 'Switch studio to Crimson Red color accent'
                    }
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      isRedAccent
                        ? 'bg-[#DC2626] text-white shadow-2xs'
                        : 'text-[#332B21] hover:bg-[#DFD5C2]'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`w-2.5 h-2.5 rounded-full border ${
                        isRedAccent
                          ? 'bg-white border-white/60'
                          : 'bg-[#DC2626] border-[#991B1B]/40'
                      }`}
                    />
                    <span className="hidden lg:inline">Red</span>
                  </button>

                  <button
                    type="button"
                    aria-pressed={isGreenAccent}
                    aria-label="Green color accent"
                    onClick={handleToggleGreenAccent}
                    title={
                      isGreenAccent
                        ? 'Green color accent active — click to switch back'
                        : 'Switch studio to Emerald Green color accent'
                    }
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      isGreenAccent
                        ? 'bg-[#15803D] text-white shadow-2xs'
                        : 'text-[#332B21] hover:bg-[#DFD5C2]'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`w-2.5 h-2.5 rounded-full border ${
                        isGreenAccent
                          ? 'bg-white border-white/60'
                          : 'bg-[#15803D] border-[#14532D]/40'
                      }`}
                    />
                    <span className="hidden lg:inline">Green</span>
                  </button>

                  <button
                    type="button"
                    aria-pressed={isYellowAccent}
                    aria-label="Yellow color accent"
                    onClick={handleToggleYellowAccent}
                    title={
                      isYellowAccent
                        ? 'Yellow color accent active — click to switch back'
                        : 'Switch studio to Sunny Yellow color accent'
                    }
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      isYellowAccent
                        ? 'bg-[#EAB308] text-[#1F1B16] shadow-2xs'
                        : 'text-[#332B21] hover:bg-[#DFD5C2]'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`w-2.5 h-2.5 rounded-full border ${
                        isYellowAccent
                          ? 'bg-[#1F1B16] border-[#1F1B16]/40'
                          : 'bg-[#EAB308] border-[#A16207]/50'
                      }`}
                    />
                    <span className="hidden lg:inline">Yellow</span>
                  </button>

                  <button
                    type="button"
                    aria-pressed={isBlueAccent}
                    aria-label="Blue color accent"
                    onClick={handleToggleBlueAccent}
                    title={
                      isBlueAccent
                        ? 'Blue color accent active — click to switch back'
                        : 'Switch studio to Cobalt Blue color accent'
                    }
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      isBlueAccent
                        ? 'bg-[#2563EB] text-white shadow-2xs'
                        : 'text-[#332B21] hover:bg-[#DFD5C2]'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`w-2.5 h-2.5 rounded-full border ${
                        isBlueAccent
                          ? 'bg-white border-white/60'
                          : 'bg-[#2563EB] border-[#1E40AF]/40'
                      }`}
                    />
                    <span className="hidden lg:inline">Blue</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
        </>
        )}
      </header>

      {/* Main Studio Desk: Wide Textured Paper Canvas + Classic 64 Box */}
      <main className="relative z-10 flex-1 w-full max-w-[1860px] mx-auto px-4 sm:px-6 py-5 lg:py-6 flex flex-col lg:grid lg:grid-cols-[minmax(0,1fr)_390px] xl:grid-cols-[minmax(0,1fr)_415px] gap-6 items-center lg:items-start">
        {/* Left/Center: Textured Drawing Sheet (supports image drag-and-drop) */}
        <section
          aria-label="Textured Paper Drawing Canvas"
          onDragOver={(e) => {
            if (e.dataTransfer.types.includes('Files')) {
              e.preventDefault();
              setIsDragOverSheet(true);
            }
          }}
          onDragLeave={(e) => {
            if (e.currentTarget === e.target || !e.currentTarget.contains(e.relatedTarget as Node)) {
              setIsDragOverSheet(false);
            }
          }}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragOverSheet(false);
            const file = e.dataTransfer.files?.[0];
            if (file) openPhotoForImport(file);
          }}
          className={`relative w-full flex flex-col items-center rounded-xl transition-all ${
            isDragOverSheet ? 'ring-2 ring-[#007A33] ring-offset-4 ring-offset-[#E9DFCE]' : ''
          }`}
        >
          <StencilStudioPanel
            open={stencilDrawerOpen}
            state={stencilState}
            activeCrayonHex={selectedCrayon.hex}
            isPlayingAnimation={isPlayingAnimation}
            onToggleOpen={setStencilDrawerOpen}
            onChangeState={setStencilState}
            onTraceOutline={() => canvasRef.current?.traceStencilOutline()}
            onFillStencil={() =>
              canvasRef.current?.stampWaxShape(
                stencilState.placement.cx,
                stencilState.placement.cy,
                'fill'
              )
            }
            onStampCenter={() =>
              canvasRef.current?.stampWaxShape(
                Math.round(activeCanvasWidth / 2),
                Math.round(activeCanvasHeight / 2)
              )
            }
          />
          <WatercolorWashPanel
            open={watercolorDrawerOpen}
            config={watercolorConfig}
            activeCrayonHex={getCrayonSwatchBackground(selectedCrayon)}
            activeCrayonName={selectedCrayon.name}
            hasWash={hasWash}
            onChangeConfig={(next) => {
              if (next.enabled) {
                setWaxScraperConfig((x) => (x.enabled ? {...x, enabled: false} : x));
                setChalkConfig((c) => (c.enabled ? {...c, enabled: false} : c));
                setStickerStampConfig((s) => (s.enabled ? {...s, enabled: false} : s));
                setFillBucketConfig((f) => (f.enabled ? {...f, enabled: false} : f));
              }
              setWatercolorConfig(next);
            }}
            onClearWash={() => canvasRef.current?.clearWash()}
            onClose={() => setWatercolorDrawerOpen(false)}
          />
          <WaxScraperPanel
            open={waxScraperDrawerOpen}
            config={waxScraperConfig}
            activeCrayonName={selectedCrayon.name}
            activeCrayonHex={selectedCrayon.hex}
            onChangeConfig={(next) => {
              if (next.enabled) {
                setWatercolorConfig((w) => (w.enabled ? {...w, enabled: false} : w));
                setChalkConfig((c) => (c.enabled ? {...c, enabled: false} : c));
                setStickerStampConfig((s) => (s.enabled ? {...s, enabled: false} : s));
                setFillBucketConfig((f) => (f.enabled ? {...f, enabled: false} : f));
                setTextToolConfig((t) => (t.enabled ? {...t, enabled: false} : t));
                setFunToolsConfig((f) =>
                  f.brushMode !== 'crayon' ? {...f, brushMode: 'crayon'} : f
                );
              }
              setWaxScraperConfig(next);
            }}
            onCoatScratchboard={(withRainbow) => {
              canvasRef.current?.coatScratchboard(
                withRainbow ? '#181614' : selectedCrayon.hex,
                withRainbow
              );
              setWaxScraperConfig((prev) =>
                prev.enabled ? prev : {...prev, enabled: true}
              );
            }}
            onClose={() => setWaxScraperDrawerOpen(false)}
          />
          <ChalkToolPanel
            open={chalkDrawerOpen}
            config={chalkConfig}
            activeCrayonHex={getCrayonSwatchBackground(selectedCrayon)}
            activeCrayonName={selectedCrayon.name}
            isChalkboardActive={paperStockId === 'chalkboard-green'}
            onUseGreenChalkboard={() => setPaperStockId('chalkboard-green')}
            onChangeConfig={(next) => {
              if (next.enabled) {
                setWatercolorConfig((w) => (w.enabled ? {...w, enabled: false} : w));
                setWaxScraperConfig((x) => (x.enabled ? {...x, enabled: false} : x));
                setStickerStampConfig((s) => (s.enabled ? {...s, enabled: false} : s));
                setFillBucketConfig((f) => (f.enabled ? {...f, enabled: false} : f));
                setTextToolConfig((t) => (t.enabled ? {...t, enabled: false} : t));
                setFunToolsConfig((f) =>
                  f.brushMode !== 'crayon' ? {...f, brushMode: 'crayon'} : f
                );
              }
              setChalkConfig(next);
            }}
            onClose={() => setChalkDrawerOpen(false)}
          />
          <StickerStampPanel
            open={stickerDrawerOpen}
            config={stickerStampConfig}
            customStickers={customStickers}
            activeCrayonHex={getCrayonSwatchBackground(selectedCrayon)}
            activeCrayonName={selectedCrayon.name}
            activeCrayonSolidHex={selectedCrayon.hex}
            isPlayingAnimation={isPlayingAnimation}
            onChangeConfig={(updater) => {
              setStickerStampConfig((prev) => {
                const next = typeof updater === 'function' ? updater(prev) : updater;
                if (next.enabled) {
                  setWaxScraperConfig((x) => (x.enabled ? {...x, enabled: false} : x));
                  setChalkConfig((c) => (c.enabled ? {...c, enabled: false} : c));
                  setWatercolorConfig((w) => (w.enabled ? {...w, enabled: false} : w));
                  setFillBucketConfig((f) => (f.enabled ? {...f, enabled: false} : f));
                }
                return next;
              });
            }}
            onAddCustomSticker={(newItem) => {
              setCustomStickers((prev) => {
                const next = [newItem, ...prev];
                saveCustomStickers(next);
                return next;
              });
              setStickerStampConfig((prev) => ({
                ...prev,
                enabled: true,
                mode: 'sticker',
                itemId: newItem.id,
              }));
              setWaxScraperConfig((x) => (x.enabled ? {...x, enabled: false} : x));
              setChalkConfig((c) => (c.enabled ? {...c, enabled: false} : c));
              setWatercolorConfig((w) => (w.enabled ? {...w, enabled: false} : w));
              setFillBucketConfig((f) => (f.enabled ? {...f, enabled: false} : f));
            }}
            onDeleteCustomSticker={(id) => {
              setCustomStickers((prev) => {
                const next = prev.filter((item) => item.id !== id);
                saveCustomStickers(next);
                return next;
              });
              setStickerStampConfig((prev) =>
                prev.itemId === id ? {...prev, itemId: 'animal-cat'} : prev
              );
            }}
            onStampCenter={() => canvasRef.current?.stampStickerAtCenter()}
            placedStickerCount={placedStickerUi.count}
            stickerSelectMode={placedStickerUi.selectMode}
            selectedPlacedStickerName={placedStickerUi.selectedName}
            selectedPlacedStickerRotation={placedStickerUi.selectedRotationDeg}
            onToggleStickerSelectMode={() =>
              canvasRef.current?.setStickerSelectMode(!placedStickerUi.selectMode)
            }
            onRotateSelectedSticker={(deg, commitHistory) =>
              canvasRef.current?.rotateSelectedSticker(deg, commitHistory)
            }
            onCommitSelectedSticker={() => canvasRef.current?.commitSelectedSticker()}
            onDeleteSelectedSticker={() => canvasRef.current?.deleteSelectedSticker()}
            onClose={() => setStickerDrawerOpen(false)}
          />
          <FillBucketPanel
            open={fillBucketDrawerOpen}
            config={fillBucketConfig}
            activeCrayonHex={getCrayonSwatchBackground(selectedCrayon)}
            activeCrayonSolidHex={selectedCrayon.hex}
            activeCrayonName={selectedCrayon.name}
            customGradients={customGradients}
            onChangeConfig={(next) => {
              if (next.enabled) {
                setWaxScraperConfig((x) => (x.enabled ? {...x, enabled: false} : x));
                setChalkConfig((c) => (c.enabled ? {...c, enabled: false} : c));
                setWatercolorConfig((w) => (w.enabled ? {...w, enabled: false} : w));
                setStickerStampConfig((s) => (s.enabled ? {...s, enabled: false} : s));
              }
              setFillBucketConfig(next);
            }}
            onSaveCustomGradient={handleSaveCustomGradient}
            onDeleteCustomGradient={handleDeleteCustomGradient}
            onClose={() => setFillBucketDrawerOpen(false)}
          />
          <FunToolsPanel
            open={funToolsDrawerOpen}
            config={funToolsConfig}
            activeCrayonHex={selectedCrayon.hex}
            cartoonSfxEnabled={cartoonSfxEnabled}
            onToggleCartoonSfx={handleToggleCartoonSfx}
            reverbConfig={studioReverbConfig}
            onChangeReverbConfig={setStudioReverbConfig}
            onChangeConfig={(next) => {
              if (next.brushMode !== 'crayon') {
                setWaxScraperConfig((x) => (x.enabled ? {...x, enabled: false} : x));
                setChalkConfig((c) => (c.enabled ? {...c, enabled: false} : c));
                setWatercolorConfig((w) => (w.enabled ? {...w, enabled: false} : w));
                setStickerStampConfig((s) => (s.enabled ? {...s, enabled: false} : s));
                setFillBucketConfig((f) => (f.enabled ? {...f, enabled: false} : f));
                setTextToolConfig((t) => (t.enabled ? {...t, enabled: false} : t));
              }
              setFunToolsConfig(next);
            }}
            onConfettiBlast={() => canvasRef.current?.blastConfetti()}
            onGlitterBlast={() => canvasRef.current?.sprinkleGlitterBurst()}
            onFireworksBlast={() => canvasRef.current?.blastFireworks()}
            onBubbleBlast={() => canvasRef.current?.blastBubbles()}
            onFlowerBlast={() => canvasRef.current?.blastFlowers()}
            onStarBlast={() => canvasRef.current?.blastStars()}
            onClose={() => setFunToolsDrawerOpen(false)}
          />
          <TextToolPanel
            open={textToolDrawerOpen}
            config={textToolConfig}
            activeCrayonHex={selectedCrayon.hex}
            activeGradientStops={canvasSettings.strokeGradient.stops}
            onChangeConfig={(next) => {
              if (next.enabled) {
                setWaxScraperConfig((x) => (x.enabled ? {...x, enabled: false} : x));
                setChalkConfig((c) => (c.enabled ? {...c, enabled: false} : c));
                setStickerStampConfig((s) => (s.enabled ? {...s, enabled: false} : s));
                setFillBucketConfig((f) => (f.enabled ? {...f, enabled: false} : f));
                setWatercolorConfig((w) => (w.enabled ? {...w, enabled: false} : w));
                setFunToolsConfig((f) =>
                  f.brushMode !== 'crayon' ? {...f, brushMode: 'crayon'} : f
                );
              }
              setTextToolConfig(next);
            }}
            onStampCenter={() => canvasRef.current?.stampTextAtCenter()}
            onClose={() => setTextToolDrawerOpen(false)}
          />
          {!kidsMode && (
            <FavoritePaletteBar
              favorites={favoriteCrayons}
              selectedCrayon={selectedCrayon}
              maxFavorites={MAX_FAVORITE_CRAYONS}
              onSelectCrayon={setSelectedCrayon}
              onTogglePin={handleTogglePinCrayon}
              onClearFavorites={() => setFavoriteIds([])}
              onRestoreDefaultFavorites={() => setFavoriteIds(DEFAULT_FAVORITE_IDS)}
            />
          )}
          <PaperCanvas
            ref={canvasRef}
            canvasWidth={activeCanvasWidth}
            canvasHeight={activeCanvasHeight}
            resizeMode={canvasSettings.resizeMode}
            selectedCrayon={selectedCrayon}
            tipMode={tipMode}
            crayonSizeScale={activeCrayonSize.scale}
            crayonSettings={crayonSettings}
            paperStock={activePaperStock}
            paperDeepRelief={paperDeepRelief}
            videoBackground={videoBackgroundConfig}
            pressureLevel={pressureLevel}
            crayonWear={crayonWearMap[selectedCrayon.id] ?? 0}
            crayonPeel={crayonPeelMap[selectedCrayon.id] ?? 0}
            tracePhoto={tracePhoto}
            onionSkinPrev={onionSkinPrev}
            onionSkinNext={onionSkinNext}
            isPlayingAnimation={isPlayingAnimation}
            stencilState={stencilState}
            watercolorConfig={watercolorConfig}
            waxScraperConfig={waxScraperConfig}
            chalkConfig={chalkConfig}
            stickerStampConfig={stickerStampConfig}
            fillBucketConfig={fillBucketConfig}
            canvasSettings={canvasSettings}
            funToolsConfig={funToolsConfig}
            textToolConfig={textToolConfig}
            coloringPageConfig={coloringPageConfig}
            onChangeStencilPlacement={(nextPlacement) =>
              setStencilState((prev) => ({...prev, placement: nextPlacement}))
            }
            onCrayonStrokeWear={handleCrayonStrokeWear}
            onHistoryChange={handleHistoryChange}
            onFrameMutated={handleFrameMutated}
            onPlacedStickerStateChange={setPlacedStickerUi}
            onCrumbsCollected={handleCrumbsCollected}
            handCursorEnabled={handCursorEnabled}
            handCursorTone={handCursorTone}
            cursorSettings={cursorSettings}
          />
          {!kidsMode && (
            <>
              <ShavingsCollectorTray
                ref={trayRef}
                hasCanvasCrumbs={hasCrumbs}
                onBrushCanvasCrumbs={() => canvasRef.current?.brushCrumbs()}
                onSharpenActiveCrayon={handleSharpenActive}
                jarState={jarState}
                onAddToJar={handleAddToJar}
                onEmptyJar={handleEmptyJar}
                onReorderJar={handleReorderJar}
                activeCrayonName={selectedCrayon.name}
                activeCrayonHex={selectedCrayon.hex}
                activeMallBg={Boolean(activeMallBg)}
              />
              <AnimationTimelineBar
                frames={timelinePreviews}
                activeIndex={activeFrameIndex}
                isPlaying={isPlayingAnimation}
                loopPlayback={loopPlayback}
                animFps={animFps}
                onionSkinEnabled={onionSkinEnabled}
                paperHex={activePaperStock.baseHex}
                exportProgress={exportProgress}
                onSelectFrame={handleSelectFrame}
                onAddBlankFrame={handleAddBlankFrame}
                onDuplicateFrame={handleDuplicateFrame}
                onDeleteFrame={handleDeleteFrame}
                onMoveFrame={handleMoveFrame}
                onCycleFrameHold={handleCycleFrameHold}
                onTogglePlay={handleTogglePlay}
                onToggleLoop={() => setLoopPlayback((v) => !v)}
                onChangeAnimFps={setAnimFps}
                onToggleOnionSkin={() => setOnionSkinEnabled((v) => !v)}
                onExportFlipbook={(fmt) => void handleExport(fmt)}
                onOpenFlipbookSettings={(fmt) => openExportSettings(fmt)}
              />
            </>
          )}
          {!kidsMode && canvasSettings.showInfoCaption && (
          <div
            className={`mt-2.5 w-full max-w-[1440px] flex flex-wrap items-center justify-between gap-2 text-xs text-[#6B5F4E] ${
              activeMallBg
                ? 'px-3 py-1.5 rounded-lg bg-[#FCF9F2]/92 border border-[#D4C9B4] shadow-xs backdrop-blur-xs'
                : 'px-1'
            }`}
          >
            <div className="flex flex-wrap items-center gap-3">
              <span>
                Paper:{' '}
                <strong className="font-semibold text-[#3D352A]">
                  {activePaperStock.label}
                  {paperDeepRelief ? ' · 3D Relief' : ''}
                  {canvasSettings.paperGradient.enabled ? ' · Gradient' : ''}
                </strong>
              </span>
              <button
                type="button"
                onClick={() => setCanvasSettingsOpen(true)}
                title="Click to change canvas resolution"
                className="font-mono font-semibold text-[#3D352A] hover:text-[#DC2626] bg-[#EAE2D3]/80 hover:bg-[#DFD5C2] border border-[#D4C9B4] px-2 py-0.5 rounded-md tabular-nums transition-colors cursor-pointer whitespace-nowrap"
              >
                {activeCanvasWidth} × {activeCanvasHeight} px
              </button>

              {tracePhoto && (
                <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-lg bg-[#FCF9F2] border border-[#D4C9B4] text-[#2E271E]">
                  <button
                    type="button"
                    onClick={() =>
                      setTracePhoto((prev) =>
                        prev ? {...prev, visible: !prev.visible} : prev
                      )
                    }
                    title={
                      tracePhoto.visible
                        ? 'Hide tracing guide'
                        : 'Show tracing guide'
                    }
                    className="inline-flex items-center gap-1 font-semibold text-[#007A33] cursor-pointer"
                  >
                    {tracePhoto.visible ? (
                      <Eye className="w-3.5 h-3.5" />
                    ) : (
                      <EyeOff className="w-3.5 h-3.5 text-[#6B5F4E]" />
                    )}
                    <span>Trace</span>
                  </button>
                  <input
                    type="range"
                    min={0.15}
                    max={0.85}
                    step={0.05}
                    value={tracePhoto.opacity}
                    onChange={(e) => {
                      const val = parseFloat(e.target.value);
                      setTracePhoto((prev) =>
                        prev ? {...prev, opacity: val} : prev
                      );
                    }}
                    aria-label="Tracing guide opacity"
                    className="w-16 accent-[#007A33] cursor-pointer"
                  />
                  <button
                    type="button"
                    onClick={handleRemoveTracePhoto}
                    title="Remove tracing guide"
                    aria-label="Remove tracing guide"
                    className="text-[#6B5F4E] hover:text-[#1F1B16] cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              {coloringPageConfig.activeId && (
                <div className="inline-flex flex-wrap items-center gap-2 px-2.5 py-1 rounded-lg bg-[#FCF9F2] border border-[#C6DEC9] text-[#2E271E]">
                  <button
                    type="button"
                    onClick={() => setColoringPagesOpen(true)}
                    className="inline-flex items-center gap-1 font-semibold text-[#007A33] hover:underline cursor-pointer"
                    title="Switch coloring page"
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>{coloringPageConfig.activeTitle ?? 'Coloring Sheet'}</span>
                  </button>
                  <button
                    type="button"
                    aria-pressed={coloringPageConfig.stayInsideLines}
                    onClick={() =>
                      setColoringPageConfig((prev) => ({
                        ...prev,
                        stayInsideLines: !prev.stayInsideLines,
                      }))
                    }
                    className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[11px] font-semibold cursor-pointer ${
                      coloringPageConfig.stayInsideLines
                        ? 'bg-[#007A33] text-white'
                        : 'bg-[#EDE5D6] text-[#4A4033]'
                    }`}
                    title="Auto-lock strokes inside the coloring region where you start drawing"
                  >
                    <ShieldCheck className="w-3 h-3" />
                    <span>
                      {coloringPageConfig.stayInsideLines ? 'Stay Inside: ON' : 'Free Color'}
                    </span>
                  </button>
                  <input
                    type="range"
                    min={0.3}
                    max={1}
                    step={0.05}
                    value={coloringPageConfig.lineOpacity}
                    onChange={(e) => {
                      const val = parseFloat(e.target.value);
                      setColoringPageConfig((prev) => ({
                        ...prev,
                        lineOpacity: val,
                      }));
                    }}
                    aria-label="Coloring sheet ink opacity"
                    className="w-14 accent-[#007A33] cursor-pointer"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      void canvasRef.current?.downloadActiveColoringSheet(
                        coloringPageConfig.activeTitle ?? 'coloring-sheet'
                      )
                    }
                    title="Download blank printable coloring PNG"
                    aria-label="Download blank printable coloring PNG"
                    className="text-[#007A33] hover:text-[#005C26] cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={handleClearColoringPage}
                    title="Remove coloring page lines"
                    aria-label="Remove coloring page lines"
                    className="text-[#6B5F4E] hover:text-[#1F1B16] cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div
                role="group"
                aria-label="Quick canvas controls"
                className="inline-flex items-center gap-0.5 px-1 py-0.5 rounded-lg bg-[#EAE2D3]/90 border border-[#D4C9B4]"
              >
                <button
                  type="button"
                  onClick={() =>
                    setCanvasSettings((prev) => ({
                      ...prev,
                      zoomPercent: Math.max(50, prev.zoomPercent - 10),
                    }))
                  }
                  disabled={canvasSettings.zoomPercent <= 50}
                  title="Zoom out canvas"
                  aria-label="Zoom out canvas"
                  className="p-1 rounded text-[#3D352A] hover:bg-[#DFD5C2] disabled:opacity-35 cursor-pointer"
                >
                  <ZoomOut className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setCanvasSettings((prev) => ({
                      ...prev,
                      zoomPercent: 100,
                    }))
                  }
                  title="Reset canvas zoom to 100%"
                  className="px-1.5 py-0.5 rounded text-[11px] font-mono font-semibold tabular-nums text-[#2E271E] hover:bg-[#DFD5C2] cursor-pointer whitespace-nowrap"
                >
                  {canvasSettings.zoomPercent}%
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setCanvasSettings((prev) => ({
                      ...prev,
                      zoomPercent: Math.min(200, prev.zoomPercent + 10),
                    }))
                  }
                  disabled={canvasSettings.zoomPercent >= 200}
                  title="Zoom in canvas"
                  aria-label="Zoom in canvas"
                  className="p-1 rounded text-[#3D352A] hover:bg-[#DFD5C2] disabled:opacity-35 cursor-pointer"
                >
                  <ZoomIn className="w-3.5 h-3.5" />
                </button>
                <span aria-hidden="true" className="w-px h-3.5 bg-[#D4C9B4] mx-0.5" />
                <button
                  type="button"
                  aria-pressed={canvasSettings.guideMode !== 'none'}
                  onClick={() =>
                    setCanvasSettings((prev) => ({
                      ...prev,
                      guideMode: prev.guideMode === 'none' ? 'grid' : 'none',
                    }))
                  }
                  title={
                    canvasSettings.guideMode === 'none'
                      ? 'Show square composition grid'
                      : 'Hide composition guides'
                  }
                  aria-label="Toggle canvas grid"
                  className={`p-1 rounded cursor-pointer transition-colors ${
                    canvasSettings.guideMode !== 'none'
                      ? 'bg-[#007A33] text-white'
                      : 'text-[#3D352A] hover:bg-[#DFD5C2]'
                  }`}
                >
                  <Grid3X3 className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => canvasRef.current?.transformCanvas('flip-h')}
                  disabled={isPlayingAnimation}
                  title="Flip sheet horizontal"
                  aria-label="Flip sheet horizontal"
                  className="p-1 rounded text-[#3D352A] hover:bg-[#DFD5C2] disabled:opacity-35 cursor-pointer"
                >
                  <FlipHorizontal2 className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => canvasRef.current?.transformCanvas('flip-v')}
                  disabled={isPlayingAnimation}
                  title="Flip sheet vertical"
                  aria-label="Flip sheet vertical"
                  className="p-1 rounded text-[#3D352A] hover:bg-[#DFD5C2] disabled:opacity-35 cursor-pointer"
                >
                  <FlipVertical2 className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => canvasRef.current?.transformCanvas('rotate-90-cw')}
                  disabled={isPlayingAnimation}
                  title="Rotate artwork 90° clockwise"
                  aria-label="Rotate artwork 90 degrees clockwise"
                  className="p-1 rounded text-[#3D352A] hover:bg-[#DFD5C2] disabled:opacity-35 cursor-pointer"
                >
                  <RotateCw className="w-3.5 h-3.5" />
                </button>
              </div>
              <span className="hidden xl:inline">
                Press <kbd className="font-mono text-[11px]">1</kbd> Sharp ·{' '}
                <kbd className="font-mono text-[11px]">2</kbd> Classic ·{' '}
                <kbd className="font-mono text-[11px]">3</kbd> Side ·{' '}
                <kbd className="font-mono text-[11px]">[</kbd>{' '}
                <kbd className="font-mono text-[11px]">]</kbd> Size
              </span>
            </div>
          </div>
          )}
          {kidsMode && coloringPageConfig.activeId && (
            <div className="mt-3 w-full max-w-[1440px] flex flex-wrap items-center justify-center sm:justify-between gap-2.5 px-4 py-2.5 rounded-2xl bg-[#FFFDF7] border-2 border-[#C6DEC9] shadow-xs">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setColoringPagesOpen(true)}
                  className="inline-flex items-center gap-1.5 min-h-[42px] px-3.5 py-2 rounded-xl bg-[#EAF7ED] hover:bg-[#D5EEDD] border border-[#9CD0AA] text-sm font-extrabold text-[#007A33] cursor-pointer whitespace-nowrap"
                >
                  <BookOpen className="w-4 h-4 shrink-0" />
                  <span>{coloringPageConfig.activeTitle ?? 'Coloring Page'}</span>
                </button>
                <button
                  type="button"
                  aria-pressed={coloringPageConfig.stayInsideLines}
                  onClick={() =>
                    setColoringPageConfig((prev) => ({
                      ...prev,
                      stayInsideLines: !prev.stayInsideLines,
                    }))
                  }
                  className={`inline-flex items-center gap-1.5 min-h-[42px] px-3.5 py-2 rounded-xl border-2 text-sm font-extrabold cursor-pointer whitespace-nowrap transition-colors ${
                    coloringPageConfig.stayInsideLines
                      ? 'bg-[#007A33] border-[#005924] text-white'
                      : 'bg-[#F5EFE3] border-[#D4C9B4] text-[#3D352A] hover:bg-[#EAE2D3]'
                  }`}
                >
                  <ShieldCheck className="w-4 h-4 shrink-0" />
                  <span>
                    {coloringPageConfig.stayInsideLines
                      ? 'Stay Inside Lines: ON'
                      : 'Stay Inside Lines: OFF'}
                  </span>
                </button>
              </div>
              <button
                type="button"
                onClick={handleClearColoringPage}
                className="inline-flex items-center gap-1.5 min-h-[42px] px-3.5 py-2 rounded-xl bg-[#FEF2F2] hover:bg-[#FEE2E2] border border-[#FECACA] text-sm font-extrabold text-[#B91C1C] cursor-pointer whitespace-nowrap"
              >
                <X className="w-4 h-4 shrink-0" />
                <span>Remove Coloring Page</span>
              </button>
            </div>
          )}
        </section>

        {/* Right: Classic Box of 64 Crayons (or Kids Crayon Box when Kids Mode is on) */}
        <div className="w-full max-w-[440px] mx-auto lg:sticky lg:top-6 space-y-2.5">
          {kidsMode && !kidsShowFullBox ? (
            <KidsCrayonTray
              selectedCrayon={selectedCrayon}
              onSelectCrayon={setSelectedCrayon}
              tipMode={tipMode}
              onChangeTipMode={setTipMode}
              crayonSizeId={crayonSizeId}
              onChangeCrayonSize={setCrayonSizeId}
              onSharpenActive={handleSharpenActive}
              onConfettiBlast={() => canvasRef.current?.blastConfetti()}
              onGlitterBlast={() => canvasRef.current?.sprinkleGlitterBurst()}
              onSwitchToFullBox={() => setKidsShowFullBox(true)}
            />
          ) : (
            <>
              {kidsMode && (
                <button
                  type="button"
                  onClick={() => setKidsShowFullBox(false)}
                  className="w-full min-h-[42px] px-3 py-2 rounded-2xl bg-[#FFE66D] hover:bg-[#FFD43B] border-2 border-[#D4A700] text-xs font-extrabold text-[#1E1A14] cursor-pointer shadow-xs"
                >
                  Back to Simple 20-Crayon Kids Box
                </button>
              )}
              <CrayonBox64
                selectedCrayon={selectedCrayon}
                onSelectCrayon={setSelectedCrayon}
                activeCollectionId={activeCollectionId}
                onChangeCollection={setActiveCollectionId}
                tipMode={tipMode}
                onChangeTipMode={setTipMode}
                crayonSizeId={crayonSizeId}
                onChangeCrayonSize={setCrayonSizeId}
                crayonSettings={crayonSettings}
                onChangeCrayonSettings={setCrayonSettings}
                onResetCrayonSettings={() =>
                  setCrayonSettings(DEFAULT_CRAYON_SETTINGS)
                }
                crayonWearMap={crayonWearMap}
                crayonPeelMap={crayonPeelMap}
                onPeelActive={handlePeelActive}
                onSharpenActive={handleSharpenActive}
                onResetActiveCrayon={handleResetActiveCrayon}
                customCrayons={customCrayons}
                onSaveCustomCrayon={handleSaveCustomCrayon}
                onDeleteCustomCrayon={handleDeleteCustomCrayon}
                isActivePinned={isActiveCrayonPinned}
                onTogglePinActive={handleTogglePinCrayon}
              />
            </>
          )}
        </div>
      </main>

      <ImportPhotoModal
        open={Boolean(pendingImportPhoto)}
        photoUrl={pendingImportPhoto?.url ?? null}
        fileName={pendingImportPhoto?.fileName ?? ''}
        paperStock={activePaperStock}
        paperDeepRelief={paperDeepRelief}
        hasExistingStrokes={hasStrokes}
        onClose={handleCancelPhotoImport}
        onConfirm={handleConfirmPhotoImport}
      />

      <ColoringPagesModal
        open={coloringPagesOpen}
        config={coloringPageConfig}
        hasExistingArtwork={hasStrokes || hasWash}
        onChangeConfig={setColoringPageConfig}
        onSelectTemplate={(tpl, clearArtwork) =>
          void handleSelectColoringTemplate(tpl, clearArtwork)
        }
        onSelectPhotoLines={handleSelectColoringPhotoLines}
        onClearColoringPage={handleClearColoringPage}
        onClose={() => setColoringPagesOpen(false)}
      />

      <ExportSettingsModal
        open={exportSettingsOpen}
        activeFormat={exportSettingsFormat}
        onChangeActiveFormat={setExportSettingsFormat}
        settings={exportSettings}
        onChangeSettings={setExportSettings}
        onResetDefaults={() => setExportSettings(DEFAULT_EXPORT_SETTINGS)}
        onClose={() => setExportSettingsOpen(false)}
        onExportNow={(fmt) => void handleExport(fmt)}
        onOpenExportHelp={(fmt) => {
          setExportSettingsOpen(false);
          openExportHelp(fmt);
        }}
        exportProgress={exportProgress}
        activeMallBgId={mallBgId}
        onSelectMallBg={setMallBgId}
        canvasPaperStock={activePaperStock}
        canvasWidth={activeCanvasWidth}
        canvasHeight={activeCanvasHeight}
      />

      <ExportHelpModal
        open={exportHelpOpen}
        initialTab={exportHelpTab}
        onClose={() => setExportHelpOpen(false)}
        onOpenExportSettings={(fmt) => openExportSettings(fmt)}
        onOpenSoundRecorder={() => setSoundRecorderOpen(true)}
      />

      <StudioHelpModal
        open={helpOpen}
        voiceGender={helpVoiceGender}
        isSpeaking={isSpeakingHelp}
        activeSpeechTarget={activeSpeechTarget}
        isListening={isListeningVoice}
        voiceStatus={voiceStatus}
        onChangeVoiceGender={handleChangeHelpVoiceGender}
        onSpeakTarget={(target) => handleSpeakHelpTarget(target)}
        onStopSpeech={handleStopHelpSpeech}
        onToggleListen={handleToggleVoiceCommand}
        onOpenExportHelp={() => {
          handleStopHelpSpeech();
          setHelpOpen(false);
          openExportHelp('quickstart');
        }}
        onClose={() => {
          handleStopHelpSpeech();
          setHelpOpen(false);
        }}
      />
      <StudioAboutModal open={aboutOpen} onClose={() => setAboutOpen(false)} />
      <InstallAppModal
        open={installAppOpen}
        isInstallable={pwaInstall.isInstallable}
        isInstalled={pwaInstall.isInstalled}
        isIOS={pwaInstall.isIOS}
        isAndroid={pwaInstall.isAndroid}
        onInstall={pwaInstall.install}
        onClose={() => setInstallAppOpen(false)}
      />
      <ThemeManagerModal
        open={themesOpen}
        activeThemeId={activeTheme.id}
        customThemes={customThemes}
        onSelectTheme={setActiveThemeId}
        onSaveCustomTheme={handleSaveCustomTheme}
        onDeleteCustomTheme={handleDeleteCustomTheme}
        onClose={() => setThemesOpen(false)}
      />
      <CursorSettingsModal
        open={cursorSettingsOpen}
        settings={cursorSettings}
        selectedCrayon={selectedCrayon}
        tipMode={tipMode}
        tiltAngleDeg={crayonSettings.tiltAngleDeg}
        crayonWear={crayonWearMap[selectedCrayon.id] ?? 0}
        crayonPeel={crayonPeelMap[selectedCrayon.id] ?? 0}
        onChangeSettings={setCursorSettings}
        onResetDefaults={() => setCursorSettings(DEFAULT_CURSOR_SETTINGS)}
        onClose={() => setCursorSettingsOpen(false)}
      />
      <SettingsProfilesModal
        open={settingsProfilesOpen}
        onClose={() => setSettingsProfilesOpen(false)}
        getCurrentBundle={getCurrentSettingsBundle}
        onApplyBundle={applySettingsBundle}
        onResetAllDefaults={handleResetAllSettingsToDefaults}
      />
      <CanvasSettingsModal
        open={canvasSettingsOpen}
        settings={canvasSettings}
        paperDeepRelief={paperDeepRelief}
        customGradients={customGradients}
        activeCrayonHex={selectedCrayon.hex}
        onChangeSettings={setCanvasSettings}
        onTogglePaperDeepRelief={() => setPaperDeepRelief((v) => !v)}
        onTransformCanvas={(action) => canvasRef.current?.transformCanvas(action)}
        onSaveCustomGradient={handleSaveCustomGradient}
        onDeleteCustomGradient={handleDeleteCustomGradient}
        onClose={() => setCanvasSettingsOpen(false)}
      />
      <MallBackgroundsModal
        open={mallBgModalOpen}
        activeDeskBgId={mallBgId}
        backdropBlur={mallBgBlur}
        backdropDim={mallBgDim}
        onSelectDeskBg={setMallBgId}
        onChangeBackdropBlur={setMallBgBlur}
        onChangeBackdropDim={setMallBgDim}
        onUseAsTraceGuide={handleUseMallAsTraceGuide}
        onConvertToCrayonArt={handleConvertMallToCrayonArt}
        onClose={() => setMallBgModalOpen(false)}
      />
      <PublishYouTubeModal
        open={youtubeModalOpen}
        defaultTitle={buildExportBaseName(exportSettings, {
          kind: animFrames.length > 1 ? 'flipbook' : 'drawing',
          paperLabel: activePaperStock.label,
          incrementCounter: false,
        })}
        hasAnimationFrames={animFrames.length > 1}
        animationFrameCount={animFrames.length}
        videoResolution={exportSettings.videoResolution}
        customVideoResolution={
          exportSettings.videoResolutionMode === 'custom'
            ? resolveVideoExportDimensions(
                exportSettings,
                activeCanvasWidth,
                activeCanvasHeight
              )
            : null
        }
        onChangeVideoResolution={(videoResolution) => {
          setExportSettings((prev) => {
            const next = {
              ...prev,
              videoResolutionMode: 'preset' as const,
              videoResolution,
            };
            exportSettingsRef.current = next;
            return next;
          });
        }}
        onRenderVideo={handleRenderVideoForYouTube}
        onClose={() => setYoutubeModalOpen(false)}
      />
      <RokuPhotoStreamsModal
        open={rokuModalOpen}
        onClose={() => setRokuModalOpen(false)}
        getSourceDataUrl={() =>
          canvasRef.current?.getPrintableDataUrl(exportSettingsRef.current) ??
          null
        }
        paperHex={activePaperStock.baseHex}
        baseFileName={buildExportBaseName(exportSettings, {
          kind: 'drawing',
          paperLabel: activePaperStock.label,
          incrementCounter: false,
        })}
      />
      <SoundRecorderModal
        open={soundRecorderOpen}
        onClose={() => setSoundRecorderOpen(false)}
      />
      <ScreensaverSettingsModal
        open={screensaverSettingsOpen}
        config={screensaverConfig}
        onChangeConfig={setScreensaverConfig}
        onPreviewNow={() => {
          setScreensaverSettingsOpen(false);
          launchScreensaver();
        }}
        onClose={() => setScreensaverSettingsOpen(false)}
      />
      <IdleScreensaverOverlay
        active={screensaverActive}
        config={screensaverConfig}
        artworkUrl={screensaverArtworkUrl}
        hasArtwork={hasStrokes || hasWash || hasCrumbs}
        launchedAtMs={screensaverLaunchedAt}
        onDismiss={dismissScreensaver}
      />
    </div>
    {printArtworkUrl && (
      <div
        id="crayon64-print-sheet"
        className="hidden studio-print-only items-center justify-center w-full min-h-screen bg-white p-0"
      >
        <img
          src={printArtworkUrl}
          alt="Printable artwork"
          className="max-w-full max-h-[96vh] object-contain"
          onLoad={() => {
            if (pendingPrintRef.current) {
              pendingPrintRef.current = false;
              requestAnimationFrame(() => window.print());
            }
          }}
        />
      </div>
    )}
    </>
  );
}
