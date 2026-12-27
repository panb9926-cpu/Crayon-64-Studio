import React, {useEffect, useLayoutEffect, useRef, useState} from 'react';
import {Check, ChevronRight, Volume2, VolumeX} from 'lucide-react';
import {
  CRAYON_COLLECTIONS,
  CRAYON_SIZES,
  CrayonCollectionId,
  CrayonSizeId,
  CrayonTipMode,
  PAPER_STOCKS,
  PaperStockId,
} from '../data/crayons64';
import {MALL_BACKGROUNDS} from '../data/mallBackgrounds';
import {
  VIDEO_FPS_OPTIONS,
  type ExportFormat,
  type RecordVideoFormat,
  type VideoFpsOption,
} from '../utils/exportFormats';
import type {CanvasTransformAction} from '../utils/gradientConfig';
import {
  crayonAudio,
  getMenuSoundLabel,
  MENU_SOUND_OPTIONS,
  MENU_SOUND_PACKS,
  type MenuSoundConfig,
  type MenuSoundEffectId,
  type MenuSoundSlot,
} from '../utils/crayonAudio';
import {
  getReverbPresetMeta,
  REVERB_PRESETS,
  type ReverbConfig,
} from '../utils/reverbEffect';
import type {HelpVoiceGender} from '../utils/voiceHelp';
import {
  ANIM_FPS_OPTIONS,
  type AnimFpsOption,
} from './AnimationTimelineBar';
import {
  BACKGROUND_MUSIC_TRACKS,
  type BackgroundMusicTrackId,
} from './BackgroundMusicControl';
import {RECORD_VIDEO_FORMATS} from './RecordVideoControl';
import type {StencilToolState} from './StencilStudioPanel';
import {
  CURSOR_MODE_OPTIONS,
  type CursorSettingsConfig,
  getCursorModeLabel,
  getHandCursorTone,
  HAND_CURSOR_TONES,
  type HandCursorToneId,
} from './DrawingHandCursor';

export type StudioMenuId =
  | 'file'
  | 'edit'
  | 'paper'
  | 'background'
  | 'crayon'
  | 'stencils'
  | 'animate'
  | 'settings'
  | 'help';

const MENU_ORDER: {id: StudioMenuId; label: string; accessKey: string}[] = [
  {id: 'file', label: 'File', accessKey: 'f'},
  {id: 'edit', label: 'Edit', accessKey: 'e'},
  {id: 'paper', label: 'Paper', accessKey: 'p'},
  {id: 'background', label: 'Background', accessKey: 'b'},
  {id: 'crayon', label: 'Crayon', accessKey: 'c'},
  {id: 'stencils', label: 'Stencils', accessKey: 's'},
  {id: 'animate', label: 'Animate', accessKey: 'a'},
  {id: 'settings', label: 'Settings', accessKey: 'g'},
  {id: 'help', label: 'Help', accessKey: 'h'},
];

export type MenuHighlightStyleId =
  | 'ember'
  | 'classic'
  | 'royal'
  | 'gold'
  | 'rainbow'
  | 'outline';

const MENU_HIGHLIGHT_STORAGE_KEY = 'crayon64_menu_highlight_style_v1';

const MENU_HIGHLIGHT_OPTIONS: {
  id: MenuHighlightStyleId;
  label: string;
  swatchHex: string;
}[] = [
  {id: 'ember', label: 'Fireball Ember', swatchHex: '#EA580C'},
  {id: 'classic', label: 'Classic Green', swatchHex: '#007A33'},
  {id: 'royal', label: 'Cobalt Glow', swatchHex: '#2563EB'},
  {id: 'gold', label: 'Sunburst Gold', swatchHex: '#D97706'},
  {id: 'rainbow', label: 'Prism Rainbow', swatchHex: '#E11D48'},
  {id: 'outline', label: 'Soft Tint Outline', swatchHex: '#15803D'},
];

function loadMenuHighlightStyle(): MenuHighlightStyleId {
  try {
    const saved = window.localStorage.getItem(MENU_HIGHLIGHT_STORAGE_KEY);
    if (MENU_HIGHLIGHT_OPTIONS.some((o) => o.id === saved)) {
      return saved as MenuHighlightStyleId;
    }
  } catch {
    // Ignore storage errors
  }
  return 'ember';
}

export type MenuBarColorId =
  | 'default'
  | 'yellow'
  | 'emerald'
  | 'berry'
  | 'ocean'
  | 'lavender'
  | 'sunset'
  | 'midnight'
  | 'mint'
  | 'rose'
  | 'rainbow'
  | 'crayon'
  | 'custom';

const MENU_BAR_COLOR_STORAGE_KEY = 'crayon64_menu_bar_color_v1';
const MENU_BAR_CUSTOM_HEX_STORAGE_KEY = 'crayon64_menu_bar_custom_hex_v1';

const MENU_BAR_COLOR_OPTIONS: {
  id: MenuBarColorId;
  label: string;
  shortLabel: string;
  swatchHex: string;
  isDark?: boolean;
}[] = [
  {id: 'default', label: 'Studio Cream (Default)', shortLabel: 'Cream', swatchHex: '#EAE2D3'},
  {id: 'yellow', label: 'Crayon Box Yellow', shortLabel: 'Yellow', swatchHex: 'linear-gradient(135deg, #FCD116, #F5B800)'},
  {id: 'emerald', label: 'Crayon Green', shortLabel: 'Green', swatchHex: 'linear-gradient(135deg, #007A33, #059669)', isDark: true},
  {id: 'berry', label: 'Berry Burst', shortLabel: 'Berry', swatchHex: 'linear-gradient(135deg, #BE123C, #E11D48)', isDark: true},
  {id: 'ocean', label: 'Ocean Cobalt', shortLabel: 'Ocean', swatchHex: 'linear-gradient(135deg, #1D4ED8, #0284C7)', isDark: true},
  {id: 'sunset', label: 'Sunset Coral', shortLabel: 'Sunset', swatchHex: 'linear-gradient(135deg, #EA580C, #F59E0B)', isDark: true},
  {id: 'lavender', label: 'Soft Lavender', shortLabel: 'Lavender', swatchHex: 'linear-gradient(135deg, #EDE9FE, #DDD6FE)'},
  {id: 'mint', label: 'Mint Pastel', shortLabel: 'Mint', swatchHex: 'linear-gradient(135deg, #D1FAE5, #A7F3D0)'},
  {id: 'rose', label: 'Blush Rose', shortLabel: 'Rose', swatchHex: 'linear-gradient(135deg, #FFE4E6, #FECDD3)'},
  {id: 'midnight', label: 'Midnight Ink', shortLabel: 'Midnight', swatchHex: 'linear-gradient(135deg, #18181B, #27272A)', isDark: true},
  {id: 'rainbow', label: 'Prism Rainbow', shortLabel: 'Rainbow', swatchHex: 'linear-gradient(135deg, #E11D48, #EA580C, #059669, #0284C7, #7C3AED)', isDark: true},
  {id: 'crayon', label: 'Match Active Crayon', shortLabel: 'Crayon', swatchHex: 'conic-gradient(#EF4444, #F59E0B, #10B981, #3B82F6, #8B5CF6, #EF4444)'},
  {id: 'custom', label: 'Custom Color…', shortLabel: 'Custom', swatchHex: '#3B82F6'},
];

function loadMenuBarColor(): MenuBarColorId {
  try {
    const saved = window.localStorage.getItem(MENU_BAR_COLOR_STORAGE_KEY);
    if (MENU_BAR_COLOR_OPTIONS.some((o) => o.id === saved)) {
      return saved as MenuBarColorId;
    }
  } catch {
    // Ignore storage errors
  }
  return 'default';
}

function loadMenuBarCustomHex(): string {
  try {
    const saved = window.localStorage.getItem(MENU_BAR_CUSTOM_HEX_STORAGE_KEY);
    if (saved && /^#[0-9a-fA-F]{6}$/.test(saved)) {
      return saved.toUpperCase();
    }
  } catch {
    // Ignore storage errors
  }
  return '#2563EB';
}

function extractPrimaryHex(value: string): string {
  const match = value.match(/#[0-9a-fA-F]{6}/);
  return match ? match[0].toUpperCase() : '#EAE2D3';
}

function isDarkHex(hex: string): boolean {
  const clean = extractPrimaryHex(hex).slice(1);
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return lum < 0.56;
}

const PRESSURE_OPTIONS = [
  {label: 'Ghost (1%)', short: '1%', val: 0.01},
  {label: 'Air (3%)', short: '3%', val: 0.03},
  {label: 'Feather (6%)', short: '6%', val: 0.06},
  {label: 'Whisper (12%)', short: '12%', val: 0.12},
  {label: 'Soft (25%)', short: '25%', val: 0.25},
  {label: 'Light (45%)', short: '45%', val: 0.45},
  {label: 'Medium (76%)', short: '76%', val: 0.76},
  {label: 'Firm (115%)', short: '115%', val: 1.15},
  {label: 'Heavy Burnish (165%)', short: '165%', val: 1.65},
  {label: 'Impasto Wax (230%)', short: '230%', val: 2.3},
  {label: 'Ultra Press (310%)', short: '310%', val: 3.1},
  {label: 'Max Power (400%)', short: '400%', val: 4.0},
  {label: 'Crush Press (520%)', short: '520%', val: 5.2},
  {label: 'Super Press (650%)', short: '650%', val: 6.5},
  {label: 'Titan Press (800%)', short: '800%', val: 8.0},
] as const;

function getDirectMenuItems(menuEl: HTMLElement | null): HTMLButtonElement[] {
  if (!menuEl) return [];
  return Array.from(
    menuEl.querySelectorAll<HTMLButtonElement>('[role="menuitem"]:not(:disabled)')
  ).filter((el) => el.closest('[role="menu"]') === menuEl);
}

export interface StudioMenuBarProps {
  canUndo: boolean;
  canRedo: boolean;
  hasStrokes: boolean;
  hasCrumbs: boolean;
  soundEnabled: boolean;
  soundVolumeGain: number;
  musicEnabled: boolean;
  musicVolume: number;
  musicTrackId: BackgroundMusicTrackId;
  paperStockId: PaperStockId;
  paperDeepRelief: boolean;
  darkMode: boolean;
  handCursorEnabled: boolean;
  handCursorTone: HandCursorToneId;
  cursorSettings: CursorSettingsConfig;
  quickPaperIds: PaperStockId[];
  tipMode: CrayonTipMode;
  crayonSizeId: CrayonSizeId;
  pressureLevel: number;
  selectedCrayonName: string;
  selectedCrayonHex: string;
  activeCollectionId?: CrayonCollectionId;
  onSelectCollection?: (id: CrayonCollectionId) => void;
  isActivePinned: boolean;
  stencilDrawerOpen: boolean;
  stencilState: StencilToolState;
  frameCount: number;
  activeFrameIndex: number;
  isPlayingAnimation: boolean;
  loopPlayback: boolean;
  onionSkinEnabled: boolean;
  animFps: AnimFpsOption;
  hasTracePhoto: boolean;
  tracePhotoVisible: boolean;
  exportBusy: boolean;
  isRecording: boolean;
  recordFormat: RecordVideoFormat;
  videoFps?: VideoFpsOption;
  rightSlot?: React.ReactNode;
  onNewSheet: () => void;
  onImportPhoto: () => void;
  onToggleTraceVisible: () => void;
  onRemoveTracePhoto: () => void;
  onStartRecording: () => void;
  onStopAndSaveRecording: () => void;
  onCancelRecording: () => void;
  onSelectRecordFormat: (format: RecordVideoFormat) => void;
  onSelectVideoFps?: (fps: VideoFpsOption) => void;
  onOpenSoundRecorder?: () => void;
  onExport: (format: ExportFormat) => void;
  onOpenExportSettings: () => void;
  onOpenExportHelp?: () => void;
  onOpenPublishYouTube: () => void;
  onOpenRokuPhotoStreams?: () => void;
  onOpenInstallApp: () => void;
  onPrintArtwork?: () => void;
  onUndo: () => void;
  onRedo: () => void;
  onBrushCrumbs: () => void;
  onTransformCanvas?: (action: CanvasTransformAction) => void;
  onSelectPaperStock: (id: PaperStockId) => void;
  onOpenPaperPad: () => void;
  onOpenMallBackgrounds: () => void;
  activeMallBgId: string | null;
  onSelectMallBg: (id: string | null) => void;
  hasMallBackground: boolean;
  onTogglePaperDeepRelief: () => void;
  onToggleDarkMode: () => void;
  onToggleHandCursor: () => void;
  onChangeHandCursorTone: (tone: HandCursorToneId) => void;
  onChangeCursorSettings: (next: CursorSettingsConfig) => void;
  onOpenCursorSettings: () => void;
  onOpenSettingsProfiles?: () => void;
  onOpenCanvasSettings?: () => void;
  onOpenThemes: () => void;
  isRedAccent?: boolean;
  onToggleRedAccent?: () => void;
  isGreenAccent?: boolean;
  onToggleGreenAccent?: () => void;
  isYellowAccent?: boolean;
  onToggleYellowAccent?: () => void;
  isBlueAccent?: boolean;
  onToggleBlueAccent?: () => void;
  subToolbarOpen?: boolean;
  onToggleSubToolbar?: () => void;
  kidsMode?: boolean;
  onToggleKidsMode?: () => void;
  screensaverEnabled?: boolean;
  onToggleScreensaverEnabled?: () => void;
  onPreviewScreensaver?: () => void;
  onOpenScreensaverSettings?: () => void;
  onSelectTipMode: (mode: CrayonTipMode) => void;
  onSelectCrayonSize: (sizeId: CrayonSizeId) => void;
  onSelectPressure: (level: number) => void;
  onSharpenCrayon: () => void;
  onResetCrayon: () => void;
  onResetCrayonSettings: () => void;
  onTogglePinActive: () => void;
  waxScraperEnabled?: boolean;
  onToggleWaxScraper?: () => void;
  onToggleSound: () => void;
  cartoonSfxEnabled?: boolean;
  onToggleCartoonSfx?: () => void;
  menuHoverSoundEnabled?: boolean;
  onToggleMenuHoverSound?: () => void;
  menuSelectSoundEnabled?: boolean;
  onToggleMenuSelectSound?: () => void;
  onOpenColoringPages?: () => void;
  onChangeSoundVolumeGain: (gain: number) => void;
  onTestSoundVolumeGain: () => void;
  reverbConfig?: ReverbConfig;
  onChangeReverbConfig?: (next: ReverbConfig) => void;
  onToggleMusic: () => void;
  onChangeMusicVolume: (volume: number) => void;
  onSelectMusicTrack: (trackId: BackgroundMusicTrackId) => void;
  onToggleStencilDrawer: () => void;
  onToggleStencilActive: () => void;
  onChangeStencilMode: (mode: 'stencil' | 'stamp') => void;
  onToggleStencilClip: () => void;
  onTraceStencilOutline: () => void;
  onFillStencil: () => void;
  onStampCenter: () => void;
  onTogglePlay: () => void;
  onToggleLoop: () => void;
  onToggleOnionSkin: () => void;
  onAddBlankFrame: () => void;
  onDuplicateFrame: () => void;
  onPrevFrame: () => void;
  onNextFrame: () => void;
  onChangeAnimFps: (fps: AnimFpsOption) => void;
  helpVoiceGender: HelpVoiceGender;
  isSpeakingHelp: boolean;
  isListeningVoice: boolean;
  onChangeHelpVoiceGender: (gender: HelpVoiceGender) => void;
  onSpeakHelpGuide: (gender: HelpVoiceGender) => void;
  onSpeakHelpShortcuts: () => void;
  onStopHelpSpeech: () => void;
  onToggleVoiceCommand: () => void;
  onOpenHelp: () => void;
  onOpenAbout: () => void;
}

interface MenuActionItemProps {
  label: string;
  shortcut?: string;
  checked?: boolean;
  disabled?: boolean;
  swatchHex?: string;
  onHover?: () => void;
  previewSound?: () => void;
  onClick: () => void;
}

const MenuActionItem: React.FC<MenuActionItemProps> = ({
  label,
  shortcut,
  checked,
  disabled,
  swatchHex,
  onHover,
  previewSound,
  onClick,
}) => (
  <button
    type="button"
    role="menuitem"
    tabIndex={-1}
    disabled={disabled}
    onMouseEnter={(e) => {
      if (!disabled) {
        e.currentTarget.focus({preventScroll: true});
        if (previewSound) {
          previewSound();
        } else {
          crayonAudio.playMenuHover();
        }
      }
      onHover?.();
    }}
    onFocus={() => {
      if (!disabled) {
        if (previewSound) {
          previewSound();
        } else {
          crayonAudio.playMenuHover();
        }
      }
    }}
    data-checked={checked ? 'true' : undefined}
    onClick={onClick}
    className="studio-menu-item w-full flex items-center justify-between gap-4 px-2.5 py-1.5 rounded-md text-left text-xs font-medium text-[#1F1B16] focus:outline-none disabled:opacity-40 disabled:pointer-events-none cursor-pointer group"
  >
    <span className="flex items-center gap-2 min-w-0">
      <span className="w-3.5 h-3.5 inline-flex items-center justify-center shrink-0">
        {swatchHex ? (
          <span
            className="studio-menu-swatch w-3 h-3 rounded-[3px] border border-black/30"
            style={{backgroundColor: swatchHex}}
          />
        ) : checked ? (
          <Check className="studio-menu-check w-3.5 h-3.5 text-[#007A33]" />
        ) : null}
      </span>
      <span className="truncate whitespace-nowrap">
        {swatchHex && checked ? `${label} (Active)` : label}
      </span>
    </span>
    {shortcut && (
      <span className="studio-menu-meta text-[10.5px] font-mono text-[#7A6D5B] shrink-0">
        {shortcut}
      </span>
    )}
  </button>
);

const MenuDivider: React.FC = () => (
  <div role="separator" className="my-1 border-t border-[#E5DCCB]" />
);

const MenuSectionLabel: React.FC<{label: string}> = ({label}) => (
  <div className="px-2.5 pt-1 pb-0.5 text-[10px] font-semibold text-[#7A6D5B]">
    {label}
  </div>
);

interface MenuSubmenuItemProps {
  id: string;
  label: string;
  activeValue?: string;
  checked?: boolean;
  swatchHex?: string;
  disabled?: boolean;
  openSubmenuId: string | null;
  onOpenSubmenu: (id: string, focusFirst?: boolean) => void;
  onToggleSubmenu: (id: string) => void;
  onCloseSubmenu: (returnFocus?: boolean) => void;
  children: React.ReactNode;
}

const MenuSubmenuItem: React.FC<MenuSubmenuItemProps> = ({
  id,
  label,
  activeValue,
  checked,
  swatchHex,
  disabled,
  openSubmenuId,
  onOpenSubmenu,
  onToggleSubmenu,
  onCloseSubmenu,
  children,
}) => {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const [flipLeft, setFlipLeft] = useState(false);
  const isOpen = openSubmenuId === id;

  useLayoutEffect(() => {
    if (!isOpen || !wrapRef.current) return;
    const rect = wrapRef.current.getBoundingClientRect();
    const estimatedSubWidth = 248;
    const overflowsRight = rect.right + estimatedSubWidth > window.innerWidth - 12;
    const fitsLeft = rect.left - estimatedSubWidth > 12;
    setFlipLeft(overflowsRight && fitsLeft);
  }, [isOpen]);

  return (
    <div
      ref={wrapRef}
      className="relative"
      onMouseEnter={() => {
        if (!disabled) onOpenSubmenu(id, false);
      }}
    >
      <button
        type="button"
        role="menuitem"
        tabIndex={-1}
        data-submenu-trigger={id}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        disabled={disabled}
        onMouseEnter={(e) => {
          if (!disabled) {
            e.currentTarget.focus({preventScroll: true});
            crayonAudio.playMenuHover();
          }
        }}
        onFocus={() => {
          if (!disabled) {
            crayonAudio.playMenuHover();
          }
        }}
        onClick={(e) => {
          e.stopPropagation();
          onToggleSubmenu(id);
        }}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight' || e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            e.stopPropagation();
            onOpenSubmenu(id, true);
          } else if (e.key === 'ArrowLeft' && isOpen) {
            e.preventDefault();
            e.stopPropagation();
            onCloseSubmenu(true);
          }
        }}
        data-menu-active={isOpen ? 'true' : undefined}
        data-checked={checked ? 'true' : undefined}
        className="studio-menu-item w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-md text-left text-xs font-medium text-[#1F1B16] cursor-pointer disabled:opacity-40 disabled:pointer-events-none focus:outline-none group"
      >
        <span className="flex items-center gap-2 min-w-0">
          <span className="w-3.5 h-3.5 inline-flex items-center justify-center shrink-0">
            {swatchHex ? (
              <span
                className="studio-menu-swatch w-3 h-3 rounded-[3px] border border-black/30"
                style={{background: swatchHex}}
              />
            ) : checked ? (
              <Check className="studio-menu-check w-3.5 h-3.5 text-[#007A33]" />
            ) : null}
          </span>
          <span className="truncate whitespace-nowrap">{label}</span>
        </span>

        <span className="flex items-center gap-1 shrink-0">
          {activeValue && (
            <span className="studio-menu-meta text-[10.5px] max-w-[82px] truncate text-[#7A6D5B]">
              {activeValue}
            </span>
          )}
          <ChevronRight
            className={`studio-menu-meta w-3.5 h-3.5 transition-transform text-[#7A6D5B] sm:rotate-0 ${
              isOpen ? 'rotate-90' : ''
            }`}
          />
        </span>
      </button>

      {isOpen && (
        <div
          className={`max-sm:mt-1 max-sm:mb-1 max-sm:ml-3 max-sm:pl-2 max-sm:border-l-2 max-sm:border-[#D4C9B4] sm:absolute sm:-top-1.5 sm:z-50 ${
            flipLeft ? 'sm:right-full sm:pr-1.5' : 'sm:left-full sm:pl-1.5'
          }`}
        >
          <div
            role="menu"
            data-submenu-popup={id}
            aria-label={`${label} Submenu`}
            className="sm:w-60 max-h-[68vh] overflow-y-auto rounded-xl bg-[#FCF9F2] border border-[#D4C9B4] sm:shadow-[0_18px_36px_-10px_rgba(30,22,10,0.28)] p-1.5"
          >
            {children}
          </div>
        </div>
      )}
    </div>
  );
};

type PendingFocusTarget =
  | {type: 'menu-first'; menuId: StudioMenuId}
  | {type: 'submenu-first'; submenuId: string}
  | {type: 'submenu-trigger'; submenuId: string}
  | {type: 'menubar-btn'; menuId: StudioMenuId}
  | null;

export const StudioMenuBar: React.FC<StudioMenuBarProps> = ({
  canUndo,
  canRedo,
  hasStrokes,
  hasCrumbs,
  soundEnabled,
  soundVolumeGain,
  musicEnabled,
  musicVolume,
  musicTrackId,
  paperStockId,
  paperDeepRelief,
  darkMode,
  handCursorEnabled,
  handCursorTone,
  cursorSettings,
  quickPaperIds,
  tipMode,
  crayonSizeId,
  pressureLevel,
  selectedCrayonName,
  selectedCrayonHex,
  isActivePinned,
  stencilDrawerOpen,
  stencilState,
  frameCount,
  activeFrameIndex,
  isPlayingAnimation,
  loopPlayback,
  onionSkinEnabled,
  animFps,
  hasTracePhoto,
  tracePhotoVisible,
  exportBusy,
  isRecording,
  recordFormat,
  videoFps = 12,
  rightSlot,
  onNewSheet,
  onImportPhoto,
  onToggleTraceVisible,
  onRemoveTracePhoto,
  onStartRecording,
  onStopAndSaveRecording,
  onCancelRecording,
  onSelectRecordFormat,
  onSelectVideoFps,
  onOpenSoundRecorder,
  onExport,
  onOpenExportSettings,
  onOpenExportHelp,
  onOpenPublishYouTube,
  onOpenRokuPhotoStreams,
  onOpenInstallApp,
  onPrintArtwork,
  onUndo,
  onRedo,
  onBrushCrumbs,
  onTransformCanvas,
  onSelectPaperStock,
  onOpenPaperPad,
  onOpenMallBackgrounds,
  activeMallBgId,
  onSelectMallBg,
  hasMallBackground,
  onTogglePaperDeepRelief,
  onToggleDarkMode,
  onToggleHandCursor,
  onChangeHandCursorTone,
  onChangeCursorSettings,
  onOpenCursorSettings,
  onOpenSettingsProfiles,
  onOpenCanvasSettings,
  onOpenThemes,
  isRedAccent = false,
  onToggleRedAccent,
  isGreenAccent = false,
  onToggleGreenAccent,
  isYellowAccent = false,
  onToggleYellowAccent,
  isBlueAccent = false,
  onToggleBlueAccent,
  subToolbarOpen = true,
  onToggleSubToolbar,
  kidsMode = false,
  onToggleKidsMode,
  screensaverEnabled = true,
  onToggleScreensaverEnabled,
  onPreviewScreensaver,
  onOpenScreensaverSettings,
  activeCollectionId,
  onSelectCollection,
  onSelectTipMode,
  onSelectCrayonSize,
  onSelectPressure,
  onSharpenCrayon,
  onResetCrayon,
  onResetCrayonSettings,
  onTogglePinActive,
  waxScraperEnabled = false,
  onToggleWaxScraper,
  onToggleSound,
  cartoonSfxEnabled = true,
  onToggleCartoonSfx,
  menuHoverSoundEnabled = true,
  onToggleMenuHoverSound,
  menuSelectSoundEnabled = true,
  onToggleMenuSelectSound,
  onOpenColoringPages,
  onChangeSoundVolumeGain,
  onTestSoundVolumeGain,
  reverbConfig,
  onChangeReverbConfig,
  onToggleMusic,
  onChangeMusicVolume,
  onSelectMusicTrack,
  onToggleStencilDrawer,
  onToggleStencilActive,
  onChangeStencilMode,
  onToggleStencilClip,
  onTraceStencilOutline,
  onFillStencil,
  onStampCenter,
  onTogglePlay,
  onToggleLoop,
  onToggleOnionSkin,
  onAddBlankFrame,
  onDuplicateFrame,
  onPrevFrame,
  onNextFrame,
  onChangeAnimFps,
  helpVoiceGender,
  isSpeakingHelp,
  isListeningVoice,
  onChangeHelpVoiceGender,
  onSpeakHelpGuide,
  onSpeakHelpShortcuts,
  onStopHelpSpeech,
  onToggleVoiceCommand,
  onOpenHelp,
  onOpenAbout,
}) => {
  const [openMenu, setOpenMenu] = useState<StudioMenuId | null>(null);
  const [openSubmenu, setOpenSubmenu] = useState<string | null>(null);
  const [focusedBarMenu, setFocusedBarMenu] = useState<StudioMenuId>('file');
  const [altHeld, setAltHeld] = useState(false);
  const [menuHighlightStyle, setMenuHighlightStyle] =
    useState<MenuHighlightStyleId>(() => loadMenuHighlightStyle());
  const [menuBarColor, setMenuBarColor] = useState<MenuBarColorId>(() =>
    loadMenuBarColor()
  );
  const [menuBarCustomHex, setMenuBarCustomHex] = useState<string>(() =>
    loadMenuBarCustomHex()
  );
  const [menuSoundConfig, setMenuSoundConfig] = useState<MenuSoundConfig>(() =>
    crayonAudio.getMenuSoundConfig()
  );
  const [customSoundNames, setCustomSoundNames] = useState<
    Partial<Record<MenuSoundSlot, string>>
  >(() => crayonAudio.getCustomMenuSoundNames());
  const [pendingUploadSlot, setPendingUploadSlot] =
    useState<MenuSoundSlot | null>(null);
  const barRef = useRef<HTMLDivElement | null>(null);
  const menuSoundInputRef = useRef<HTMLInputElement | null>(null);
  const submenuCloseTimerRef = useRef<number | null>(null);
  const pendingFocusRef = useRef<PendingFocusTarget>(null);

  useEffect(() => {
    void crayonAudio.hydrateCustomMenuSounds().then(() => {
      setCustomSoundNames(crayonAudio.getCustomMenuSoundNames());
      crayonAudio.preloadConfiguredMenuSounds();
    });
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(MENU_HIGHLIGHT_STORAGE_KEY, menuHighlightStyle);
    } catch {
      // Ignore storage errors
    }
  }, [menuHighlightStyle]);

  useEffect(() => {
    try {
      window.localStorage.setItem(MENU_BAR_COLOR_STORAGE_KEY, menuBarColor);
    } catch {
      // Ignore storage errors
    }
  }, [menuBarColor]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        MENU_BAR_CUSTOM_HEX_STORAGE_KEY,
        menuBarCustomHex
      );
    } catch {
      // Ignore storage errors
    }
  }, [menuBarCustomHex]);

  const updateMenuSoundConfig = (next: Partial<MenuSoundConfig>) => {
    const updated = crayonAudio.setMenuSoundConfig(next);
    setMenuSoundConfig(updated);
  };

  const applySoundPack = (packId: string) => {
    const updated = crayonAudio.applyMenuSoundPack(packId);
    if (updated) {
      setMenuSoundConfig(updated);
      crayonAudio.previewMenuSound('select', updated.select);
    }
  };

  const triggerCustomSoundUpload = (slot: MenuSoundSlot) => {
    setPendingUploadSlot(slot);
    if (menuSoundInputRef.current) {
      menuSoundInputRef.current.value = '';
      menuSoundInputRef.current.click();
    }
  };

  const handleCustomSoundFileChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    const slot = pendingUploadSlot;
    setPendingUploadSlot(null);
    if (!file || !slot) return;
    void crayonAudio
      .setCustomMenuSoundFile(slot, file)
      .then((name) => {
        setCustomSoundNames((prev) => ({...prev, [slot]: name}));
        setMenuSoundConfig(crayonAudio.getMenuSoundConfig());
      })
      .catch(() => {
        // Ignore unreadable audio file errors
      });
  };

  const removeCustomSound = (slot: MenuSoundSlot) => {
    void crayonAudio.clearCustomMenuSound(slot).then(() => {
      setCustomSoundNames(crayonAudio.getCustomMenuSoundNames());
      setMenuSoundConfig(crayonAudio.getMenuSoundConfig());
    });
  };

  const clearSubmenuTimer = () => {
    if (submenuCloseTimerRef.current !== null) {
      window.clearTimeout(submenuCloseTimerRef.current);
      submenuCloseTimerRef.current = null;
    }
  };

  const openSubmenuNow = (id: string, focusFirst = false) => {
    clearSubmenuTimer();
    if (openSubmenu !== id) {
      crayonAudio.playMenuOpen();
    }
    if (focusFirst) {
      pendingFocusRef.current = {type: 'submenu-first', submenuId: id};
    }
    setOpenSubmenu(id);
  };

  const closeSubmenuNow = (returnFocus = false) => {
    clearSubmenuTimer();
    if (openSubmenu) {
      crayonAudio.playMenuClose();
    }
    if (returnFocus && openSubmenu) {
      pendingFocusRef.current = {
        type: 'submenu-trigger',
        submenuId: openSubmenu,
      };
    }
    setOpenSubmenu(null);
  };

  const toggleSubmenu = (id: string) => {
    clearSubmenuTimer();
    setOpenSubmenu((curr) => {
      if (curr === id) {
        crayonAudio.playMenuClose();
        return null;
      }
      crayonAudio.playMenuOpen();
      return id;
    });
  };

  const scheduleCloseSubmenu = () => {
    clearSubmenuTimer();
    submenuCloseTimerRef.current = window.setTimeout(() => {
      setOpenSubmenu(null);
      submenuCloseTimerRef.current = null;
    }, 90);
  };

  const openTopMenu = (menuId: StudioMenuId, focusFirst = false) => {
    clearSubmenuTimer();
    crayonAudio.preloadConfiguredMenuSounds();
    if (openMenu !== menuId) {
      crayonAudio.playMenuOpen();
    }
    setOpenSubmenu(null);
    setFocusedBarMenu(menuId);
    if (focusFirst) {
      pendingFocusRef.current = {type: 'menu-first', menuId};
    }
    setOpenMenu(menuId);
  };

  const closeAllMenus = (returnFocusToBar = false, silent = false) => {
    clearSubmenuTimer();
    if (openMenu && !silent) {
      crayonAudio.playMenuClose();
    }
    if (returnFocusToBar && openMenu) {
      pendingFocusRef.current = {type: 'menubar-btn', menuId: openMenu};
    }
    setOpenSubmenu(null);
    setOpenMenu(null);
  };

  useEffect(() => {
    clearSubmenuTimer();
    setOpenSubmenu(null);
  }, [openMenu]);

  useEffect(() => {
    return () => clearSubmenuTimer();
  }, []);

  // Apply queued focus cleanly after React commits menu/submenu DOM
  useLayoutEffect(() => {
    const target = pendingFocusRef.current;
    if (!target) return;
    pendingFocusRef.current = null;

    const root = barRef.current;
    if (!root) return;

    if (target.type === 'menu-first') {
      const popup = root.querySelector<HTMLElement>(
        `[data-menu-popup="${target.menuId}"]`
      );
      const items = getDirectMenuItems(popup);
      items[0]?.focus();
    } else if (target.type === 'submenu-first') {
      const popup = root.querySelector<HTMLElement>(
        `[data-submenu-popup="${target.submenuId}"]`
      );
      const items = getDirectMenuItems(popup);
      items[0]?.focus();
    } else if (target.type === 'submenu-trigger') {
      const trigger = root.querySelector<HTMLButtonElement>(
        `[data-submenu-trigger="${target.submenuId}"]`
      );
      trigger?.focus();
    } else if (target.type === 'menubar-btn') {
      const btn = root.querySelector<HTMLButtonElement>(
        `[data-menubar-btn="${target.menuId}"]`
      );
      btn?.focus();
    }
  }, [openMenu, openSubmenu]);

  // Global keyboard shortcuts to enter / select from the Menu Bar:
  // F10 or Alt+M opens/focuses menu bar; Alt+F/E/P/B/C/S/A/H opens that menu directly
  useEffect(() => {
    const onGlobalKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Alt') {
        setAltHeld(true);
      }

      const activeTag = (document.activeElement as HTMLElement | null)?.tagName;
      const inTextInput = activeTag === 'INPUT' || activeTag === 'TEXTAREA';

      if (e.key === 'F10' && !e.ctrlKey && !e.metaKey && !e.shiftKey) {
        e.preventDefault();
        if (openMenu) {
          closeAllMenus(true);
        } else {
          openTopMenu('file', true);
        }
        return;
      }

      if (
        e.altKey &&
        !e.ctrlKey &&
        !e.metaKey &&
        !inTextInput &&
        e.key.length === 1
      ) {
        const lower = e.key.toLowerCase();
        if (lower === 'm') {
          e.preventDefault();
          if (openMenu) {
            closeAllMenus(true);
          } else {
            openTopMenu('file', true);
          }
          return;
        }
        const matched = MENU_ORDER.find((m) => m.accessKey === lower);
        if (matched) {
          e.preventDefault();
          openTopMenu(matched.id, true);
        }
      }
    };

    const onGlobalKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'Alt') {
        setAltHeld(false);
      }
    };
    const onBlur = () => setAltHeld(false);

    window.addEventListener('keydown', onGlobalKeyDown);
    window.addEventListener('keyup', onGlobalKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onGlobalKeyDown);
      window.removeEventListener('keyup', onGlobalKeyUp);
      window.removeEventListener('blur', onBlur);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openMenu]);

  // Outside click & keyboard navigation inside open dropdown / submenus
  useEffect(() => {
    if (!openMenu) return;

    const onPointerDown = (e: MouseEvent) => {
      if (barRef.current && !barRef.current.contains(e.target as Node)) {
        closeAllMenus(false);
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const root = barRef.current;
      if (!root) return;

      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        if (openSubmenu) {
          closeSubmenuNow(true);
        } else {
          closeAllMenus(true);
        }
        return;
      }

      if (e.key === 'Tab') {
        closeAllMenus(false);
        return;
      }

      const activeEl = document.activeElement as HTMLElement | null;
      const activeMenuPopup = activeEl?.closest(
        '[role="menu"]'
      ) as HTMLElement | null;
      const fallbackTopPopup = root.querySelector<HTMLElement>(
        `[data-menu-popup="${openMenu}"]`
      );
      const targetMenuEl = activeMenuPopup ?? fallbackTopPopup;
      const isInsideSubmenu = Boolean(
        activeMenuPopup?.hasAttribute('data-submenu-popup')
      );

      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        const items = getDirectMenuItems(targetMenuEl);
        if (items.length === 0) return;
        e.preventDefault();
        e.stopPropagation();
        const currIdx = activeEl
          ? items.indexOf(activeEl as HTMLButtonElement)
          : -1;
        const delta = e.key === 'ArrowDown' ? 1 : -1;
        const nextIdx =
          currIdx < 0
            ? delta > 0
              ? 0
              : items.length - 1
            : (currIdx + delta + items.length) % items.length;
        items[nextIdx]?.focus();
        return;
      }

      if (e.key === 'Home' || e.key === 'End') {
        const items = getDirectMenuItems(targetMenuEl);
        if (items.length === 0) return;
        e.preventDefault();
        e.stopPropagation();
        const targetItem =
          e.key === 'Home' ? items[0] : items[items.length - 1];
        targetItem?.focus();
        return;
      }

      if (e.key === 'ArrowRight') {
        // Note: MenuSubmenuItem's own button handler stops propagation on ArrowRight to open its submenu.
        // If we reach here, focus is either on a regular item or inside a submenu without nested children.
        e.preventDefault();
        e.stopPropagation();
        const idx = MENU_ORDER.findIndex((m) => m.id === openMenu);
        if (idx >= 0) {
          const nextMenu = MENU_ORDER[(idx + 1) % MENU_ORDER.length];
          openTopMenu(nextMenu.id, true);
        }
        return;
      }

      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        e.stopPropagation();
        if (isInsideSubmenu && openSubmenu) {
          closeSubmenuNow(true);
        } else {
          const idx = MENU_ORDER.findIndex((m) => m.id === openMenu);
          if (idx >= 0) {
            const prevMenu =
              MENU_ORDER[(idx - 1 + MENU_ORDER.length) % MENU_ORDER.length];
            openTopMenu(prevMenu.id, true);
          }
        }
        return;
      }

      // First-letter type-ahead selection within the currently focused menu/submenu
      if (
        e.key.length === 1 &&
        !e.ctrlKey &&
        !e.metaKey &&
        !e.altKey &&
        /^[a-z0-9]$/i.test(e.key)
      ) {
        const items = getDirectMenuItems(targetMenuEl);
        if (items.length === 0) return;
        const ch = e.key.toLowerCase();
        const currIdx = activeEl
          ? items.indexOf(activeEl as HTMLButtonElement)
          : -1;
        for (let offset = 1; offset <= items.length; offset++) {
          const candidate = items[(Math.max(currIdx, -1) + offset) % items.length];
          const text = candidate.textContent?.trim().toLowerCase() ?? '';
          if (text.startsWith(ch)) {
            e.preventDefault();
            e.stopPropagation();
            candidate.focus();
            break;
          }
        }
      }
    };

    window.addEventListener('mousedown', onPointerDown);
    window.addEventListener('keydown', onKeyDown, true);
    return () => {
      window.removeEventListener('mousedown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown, true);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openMenu, openSubmenu]);

  const runAction = (fn: () => void, silent = false) => {
    clearSubmenuTimer();
    if (!silent) {
      crayonAudio.playMenuSelect();
    }
    setOpenSubmenu(null);
    setOpenMenu(null);
    fn();
  };

  const submenuHandlers = {
    openSubmenuId: openSubmenu,
    onOpenSubmenu: openSubmenuNow,
    onToggleSubmenu: toggleSubmenu,
    onCloseSubmenu: closeSubmenuNow,
  };

  const activePaperStock = PAPER_STOCKS.find((s) => s.id === paperStockId);
  const activeMallScene = MALL_BACKGROUNDS.find((m) => m.id === activeMallBgId);
  const activeCollection = CRAYON_COLLECTIONS.find(
    (c) => c.id === activeCollectionId
  );
  const activeSize = CRAYON_SIZES.find((s) => s.id === crayonSizeId);
  const activePressure =
    PRESSURE_OPTIONS.find((p) =>
      p.val <= 0.12
        ? Math.abs(pressureLevel - p.val) < 0.015
        : Math.abs(pressureLevel - p.val) < 0.08
    ) ?? null;
  const activeTrack = BACKGROUND_MUSIC_TRACKS.find((t) => t.id === musicTrackId);

  const renderMenuContent = (menuId: StudioMenuId) => {
    switch (menuId) {
      case 'file':
        return (
          <>
            <MenuActionItem
              label="Fresh Sheet"
              disabled={!hasStrokes && !hasCrumbs}
              onHover={scheduleCloseSubmenu}
              onClick={() => runAction(onNewSheet)}
            />
            <MenuActionItem
              label="Import Photo..."
              onHover={scheduleCloseSubmenu}
              onClick={() => runAction(onImportPhoto)}
            />
            {onOpenColoringPages && (
              <MenuActionItem
                label="Coloring Pages..."
                onHover={scheduleCloseSubmenu}
                onClick={() => runAction(onOpenColoringPages)}
              />
            )}
            {hasTracePhoto && (
              <MenuSubmenuItem
                id="file-trace"
                label="Tracing Guide"
                activeValue={tracePhotoVisible ? 'Shown' : 'Hidden'}
                checked={tracePhotoVisible}
                {...submenuHandlers}
              >
                <MenuActionItem
                  label={
                    tracePhotoVisible
                      ? 'Hide Tracing Guide'
                      : 'Show Tracing Guide'
                  }
                  checked={tracePhotoVisible}
                  onClick={() => runAction(onToggleTraceVisible)}
                />
                <MenuActionItem
                  label="Remove Tracing Guide"
                  onClick={() => runAction(onRemoveTracePhoto)}
                />
              </MenuSubmenuItem>
            )}
            <MenuDivider />
            <MenuSubmenuItem
              id="file-record"
              label="Live Video Recording"
              activeValue={isRecording ? 'Rec' : `.${recordFormat} · ${videoFps}fps`}
              checked={isRecording}
              {...submenuHandlers}
            >
              {isRecording ? (
                <>
                  <MenuActionItem
                    label={`Stop & Save (.${recordFormat})`}
                    onClick={() => runAction(onStopAndSaveRecording)}
                  />
                  <MenuActionItem
                    label="Discard Recording"
                    onClick={() => runAction(onCancelRecording)}
                  />
                </>
              ) : (
                <MenuActionItem
                  label={`Start Recording (.${recordFormat} · ${videoFps} fps)`}
                  disabled={exportBusy}
                  onClick={() => runAction(onStartRecording)}
                />
              )}
              <MenuDivider />
              <MenuSectionLabel label="Recording Format" />
              {RECORD_VIDEO_FORMATS.map((fmt) => (
                <MenuActionItem
                  key={fmt.id}
                  label={`${fmt.label} (${fmt.ext})`}
                  checked={recordFormat === fmt.id}
                  onClick={() => runAction(() => onSelectRecordFormat(fmt.id))}
                />
              ))}
              {onSelectVideoFps && (
                <>
                  <MenuDivider />
                  <MenuSectionLabel label="Frame Rate (Export & Record)" />
                  {VIDEO_FPS_OPTIONS.map((fps) => (
                    <MenuActionItem
                      key={fps}
                      label={fps === 60 ? '60 fps (Ultra Smooth)' : `${fps} fps`}
                      checked={videoFps === fps}
                      onClick={() => runAction(() => onSelectVideoFps(fps))}
                    />
                  ))}
                </>
              )}
            </MenuSubmenuItem>
            {onOpenSoundRecorder && (
              <MenuActionItem
                label="Sound Recorder (MP3 / AIFF / WAV)..."
                onHover={scheduleCloseSubmenu}
                onClick={() => runAction(onOpenSoundRecorder)}
              />
            )}
            <MenuSubmenuItem
              id="file-export-image"
              label="Export Image"
              disabled={exportBusy}
              {...submenuHandlers}
            >
              <MenuActionItem
                label="PNG Image (.png)"
                disabled={exportBusy}
                onClick={() => runAction(() => onExport('png'))}
              />
              <MenuActionItem
                label="JPEG Image (.jpg)"
                disabled={exportBusy}
                onClick={() => runAction(() => onExport('jpg'))}
              />
              <MenuActionItem
                label="WebP Image (.webp)"
                disabled={exportBusy}
                onClick={() => runAction(() => onExport('webp'))}
              />
              <MenuActionItem
                label="Windows Bitmap (.bmp)"
                disabled={exportBusy}
                onClick={() => runAction(() => onExport('bmp'))}
              />
              <MenuActionItem
                label="Macintosh PICT (.pict)"
                disabled={exportBusy}
                onClick={() => runAction(() => onExport('pict'))}
              />
              <MenuActionItem
                label="TIFF Image (.tif)"
                disabled={exportBusy}
                onClick={() => runAction(() => onExport('tiff'))}
              />
              <MenuActionItem
                label="Truevision Targa (.tga)"
                disabled={exportBusy}
                onClick={() => runAction(() => onExport('tga'))}
              />
              <MenuActionItem
                label="SVG Vector Wrapper (.svg)"
                disabled={exportBusy}
                onClick={() => runAction(() => onExport('svg'))}
              />
              <MenuActionItem
                label="Windows Icon (.ico)"
                disabled={exportBusy}
                onClick={() => runAction(() => onExport('ico'))}
              />
              <MenuActionItem
                label="Netpbm Pixmap (.ppm)"
                disabled={exportBusy}
                onClick={() => runAction(() => onExport('ppm'))}
              />
            </MenuSubmenuItem>
            <MenuSubmenuItem
              id="file-export-video"
              label="Export Video & Flipbook"
              disabled={exportBusy}
              {...submenuHandlers}
            >
              <MenuActionItem
                label="MP4 Video (.mp4)"
                disabled={exportBusy}
                onClick={() => runAction(() => onExport('mp4'))}
              />
              <MenuActionItem
                label="Apple M4V Video (.m4v)"
                disabled={exportBusy}
                onClick={() => runAction(() => onExport('m4v'))}
              />
              <MenuActionItem
                label="WebM Video (.webm)"
                disabled={exportBusy}
                onClick={() => runAction(() => onExport('webm'))}
              />
              <MenuActionItem
                label="Matroska Video (.mkv)"
                disabled={exportBusy}
                onClick={() => runAction(() => onExport('mkv'))}
              />
              <MenuActionItem
                label="Xbox 360 WMV (.wmv)"
                disabled={exportBusy}
                onClick={() => runAction(() => onExport('wmv'))}
              />
              <MenuActionItem
                label="QuickTime Movie (.mov)"
                disabled={exportBusy}
                onClick={() => runAction(() => onExport('mov'))}
              />
              <MenuActionItem
                label="Video for Windows (.avi)"
                disabled={exportBusy}
                onClick={() => runAction(() => onExport('avi'))}
              />
              <MenuActionItem
                label="Motion JPEG Stream (.mjpg)"
                disabled={exportBusy}
                onClick={() => runAction(() => onExport('mjpeg'))}
              />
              <MenuDivider />
              <MenuActionItem
                label="Windows Screensaver 64-bit (.scr kit)"
                disabled={exportBusy}
                onClick={() => runAction(() => onExport('win-scr'))}
              />
              <MenuActionItem
                label="macOS Screensaver (.saver bundle)"
                disabled={exportBusy}
                onClick={() => runAction(() => onExport('mac-saver'))}
              />
              <MenuDivider />
              <MenuActionItem
                label="Animated PNG (.apng)"
                disabled={exportBusy}
                onClick={() => runAction(() => onExport('apng'))}
              />
              <MenuActionItem
                label="Flipbook GIF (.gif)"
                disabled={exportBusy}
                onClick={() => runAction(() => onExport('gif'))}
              />
              <MenuActionItem
                label="Printable Flipbook Sheet"
                disabled={exportBusy}
                onClick={() => runAction(() => onExport('flipbook-sheet'))}
              />
            </MenuSubmenuItem>
            <MenuDivider />
            {onPrintArtwork && (
              <MenuActionItem
                label="Print Artwork..."
                shortcut="Ctrl+P"
                disabled={exportBusy}
                onHover={scheduleCloseSubmenu}
                onClick={() => runAction(onPrintArtwork)}
              />
            )}
            <MenuActionItem
              label="Export Settings..."
              disabled={exportBusy}
              onHover={scheduleCloseSubmenu}
              onClick={() => runAction(onOpenExportSettings)}
            />
            {onOpenExportHelp && (
              <MenuActionItem
                label="Export Help & Instructions..."
                onHover={scheduleCloseSubmenu}
                onClick={() => runAction(onOpenExportHelp)}
              />
            )}
            <MenuActionItem
              label="Publish to YouTube..."
              disabled={exportBusy}
              onHover={scheduleCloseSubmenu}
              onClick={() => runAction(onOpenPublishYouTube)}
            />
            {onOpenRokuPhotoStreams && (
              <MenuActionItem
                label="Roku Photo Streams..."
                disabled={exportBusy}
                onHover={scheduleCloseSubmenu}
                onClick={() => runAction(onOpenRokuPhotoStreams)}
              />
            )}
            <MenuDivider />
            <MenuActionItem
              label="Get Mobile App (APK / IPA)..."
              onHover={scheduleCloseSubmenu}
              onClick={() => runAction(onOpenInstallApp)}
            />
          </>
        );

      case 'edit':
        return (
          <>
            <MenuActionItem
              label="Undo"
              shortcut="Ctrl+Z"
              disabled={!canUndo}
              onHover={scheduleCloseSubmenu}
              onClick={() => runAction(onUndo)}
            />
            <MenuActionItem
              label="Redo"
              shortcut="Ctrl+Shift+Z"
              disabled={!canRedo}
              onHover={scheduleCloseSubmenu}
              onClick={() => runAction(onRedo)}
            />
            <MenuDivider />
            <MenuActionItem
              label="Brush Off Wax Crumbs"
              disabled={!hasCrumbs}
              onHover={scheduleCloseSubmenu}
              onClick={() => runAction(onBrushCrumbs)}
            />
            {onTransformCanvas && (
              <MenuSubmenuItem
                id="edit-transform"
                label="Transform Sheet"
                {...submenuHandlers}
              >
                <MenuActionItem
                  label="Flip Horizontal"
                  onClick={() => runAction(() => onTransformCanvas('flip-h'))}
                />
                <MenuActionItem
                  label="Flip Vertical"
                  onClick={() => runAction(() => onTransformCanvas('flip-v'))}
                />
                <MenuDivider />
                <MenuActionItem
                  label="Rotate 90° Clockwise"
                  onClick={() => runAction(() => onTransformCanvas('rotate-90-cw'))}
                />
                <MenuActionItem
                  label="Rotate 90° Counter-Clockwise"
                  onClick={() => runAction(() => onTransformCanvas('rotate-90-ccw'))}
                />
                <MenuActionItem
                  label="Rotate 180°"
                  onClick={() => runAction(() => onTransformCanvas('rotate-180'))}
                />
              </MenuSubmenuItem>
            )}
            {onOpenCanvasSettings && (
              <MenuActionItem
                label="Canvas, Grid & Frame Settings..."
                onHover={scheduleCloseSubmenu}
                onClick={() => runAction(onOpenCanvasSettings)}
              />
            )}
            <MenuActionItem
              label="Clear Paper Sheet"
              disabled={!hasStrokes && !hasCrumbs}
              onHover={scheduleCloseSubmenu}
              onClick={() => runAction(onNewSheet)}
            />
          </>
        );

      case 'paper':
        return (
          <>
            <MenuSubmenuItem
              id="paper-stock"
              label="Paper Stock"
              activeValue={activePaperStock?.label ?? 'Custom'}
              swatchHex={activePaperStock?.baseHex}
              {...submenuHandlers}
            >
              <MenuSectionLabel label="Quick Paper Stocks" />
              {quickPaperIds.map((id) => {
                const stock = PAPER_STOCKS.find((s) => s.id === id);
                if (!stock) return null;
                return (
                  <MenuActionItem
                    key={stock.id}
                    label={stock.label}
                    swatchHex={stock.baseHex}
                    checked={paperStockId === stock.id}
                    onClick={() => runAction(() => onSelectPaperStock(stock.id))}
                  />
                );
              })}
              <MenuDivider />
              <MenuActionItem
                label="All 15 Papers & Custom Tint..."
                onClick={() => runAction(onOpenPaperPad)}
              />
            </MenuSubmenuItem>
            <MenuActionItem
              label="All 15 Papers & Custom Tint..."
              onHover={scheduleCloseSubmenu}
              onClick={() => runAction(onOpenPaperPad)}
            />
            <MenuActionItem
              label="Mall Background Images..."
              checked={hasMallBackground}
              onHover={scheduleCloseSubmenu}
              onClick={() => runAction(onOpenMallBackgrounds)}
            />
            <MenuDivider />
            <MenuActionItem
              label="3D Surface Relief & Bump Lighting"
              checked={paperDeepRelief}
              onHover={scheduleCloseSubmenu}
              onClick={() => runAction(onTogglePaperDeepRelief)}
            />
            <MenuDivider />
            <MenuSubmenuItem
              id="paper-appearance"
              label="Studio Appearance"
              activeValue={darkMode ? 'Dark' : 'Light'}
              {...submenuHandlers}
            >
              <MenuActionItem
                label="Studio Dark Mode"
                checked={darkMode}
                onClick={() => runAction(onToggleDarkMode)}
              />
              <MenuActionItem
                label="Custom Color Themes..."
                onClick={() => runAction(onOpenThemes)}
              />
            </MenuSubmenuItem>
          </>
        );

      case 'background':
        return (
          <>
            <MenuActionItem
              label="Classic Desk (None)"
              checked={activeMallBgId === null}
              onHover={scheduleCloseSubmenu}
              onClick={() => runAction(() => onSelectMallBg(null))}
            />
            <MenuSubmenuItem
              id="bg-mall-scenes"
              label="Mall Scenes"
              activeValue={activeMallScene?.title ?? 'Off'}
              checked={Boolean(activeMallScene)}
              {...submenuHandlers}
            >
              <MenuSectionLabel label="Mall Background Images" />
              {MALL_BACKGROUNDS.map((scene) => (
                <MenuActionItem
                  key={scene.id}
                  label={scene.title}
                  checked={activeMallBgId === scene.id}
                  onClick={() => runAction(() => onSelectMallBg(scene.id))}
                />
              ))}
            </MenuSubmenuItem>
            <MenuActionItem
              label="Mall Background Gallery & Blur..."
              onHover={scheduleCloseSubmenu}
              onClick={() => runAction(onOpenMallBackgrounds)}
            />
            <MenuDivider />
            <MenuSubmenuItem
              id="bg-appearance"
              label="Studio Appearance"
              activeValue={darkMode ? 'Dark' : 'Light'}
              {...submenuHandlers}
            >
              <MenuActionItem
                label="Studio Dark Mode"
                checked={darkMode}
                onClick={() => runAction(onToggleDarkMode)}
              />
              <MenuActionItem
                label="Custom Color Themes..."
                onClick={() => runAction(onOpenThemes)}
              />
            </MenuSubmenuItem>
          </>
        );

      case 'crayon':
        return (
          <>
            <div className="px-2.5 py-1.5 flex items-center gap-2 border-b border-[#EAE1D0] mb-1">
              <span
                className="w-3 h-3 rounded-full border border-black/25 shrink-0"
                style={{background: selectedCrayonHex}}
              />
              <span className="text-[11px] font-semibold text-[#3D352A] truncate">
                {selectedCrayonName}
              </span>
            </div>
            {onSelectCollection && (
              <MenuSubmenuItem
                id="crayon-box"
                label="Crayon Box"
                activeValue={activeCollection?.shortLabel}
                {...submenuHandlers}
              >
                <MenuSectionLabel label="Crayon Boxes" />
                {CRAYON_COLLECTIONS.map((col) => (
                  <MenuActionItem
                    key={col.id}
                    label={col.label}
                    checked={activeCollectionId === col.id}
                    onClick={() => runAction(() => onSelectCollection(col.id))}
                  />
                ))}
              </MenuSubmenuItem>
            )}
            <MenuSubmenuItem
              id="crayon-tip"
              label="Crayon Tip"
              activeValue={
                tipMode === 'sharp'
                  ? 'Sharp'
                  : tipMode === 'side'
                    ? 'Side'
                    : 'Classic'
              }
              {...submenuHandlers}
            >
              <MenuActionItem
                label="Sharp Point"
                shortcut="1"
                checked={tipMode === 'sharp'}
                onClick={() => runAction(() => onSelectTipMode('sharp'))}
              />
              <MenuActionItem
                label="Classic Tip"
                shortcut="2"
                checked={tipMode === 'classic'}
                onClick={() => runAction(() => onSelectTipMode('classic'))}
              />
              <MenuActionItem
                label="Side Shading"
                shortcut="3"
                checked={tipMode === 'side'}
                onClick={() => runAction(() => onSelectTipMode('side'))}
              />
            </MenuSubmenuItem>
            <MenuSubmenuItem
              id="crayon-size"
              label="Stick Size"
              activeValue={activeSize?.shortLabel}
              {...submenuHandlers}
            >
              {CRAYON_SIZES.map((sz) => (
                <MenuActionItem
                  key={sz.id}
                  label={`${sz.shortLabel} · ${sz.label} (${sz.scale}×)`}
                  checked={crayonSizeId === sz.id}
                  onClick={() => runAction(() => onSelectCrayonSize(sz.id))}
                />
              ))}
            </MenuSubmenuItem>
            <MenuSubmenuItem
              id="crayon-pressure"
              label="Hand Pressure"
              activeValue={
                activePressure?.short ?? `${Math.round(pressureLevel * 100)}%`
              }
              {...submenuHandlers}
            >
              {PRESSURE_OPTIONS.map((p) => (
                <MenuActionItem
                  key={p.label}
                  label={p.label}
                  checked={
                    p.val <= 0.12
                      ? Math.abs(pressureLevel - p.val) < 0.015
                      : Math.abs(pressureLevel - p.val) < 0.08
                  }
                  onClick={() => runAction(() => onSelectPressure(p.val))}
                />
              ))}
            </MenuSubmenuItem>
            <MenuDivider />
            <MenuActionItem
              label={
                isActivePinned
                  ? 'Unpin Crayon from Favorites'
                  : 'Pin Crayon to Favorites'
              }
              checked={isActivePinned}
              onHover={scheduleCloseSubmenu}
              onClick={() => runAction(onTogglePinActive)}
            />
            <MenuActionItem
              label="Sharpen Active Crayon"
              onHover={scheduleCloseSubmenu}
              onClick={() => runAction(onSharpenCrayon)}
            />
            <MenuActionItem
              label="Reset Tip & Paper Wrapper"
              onHover={scheduleCloseSubmenu}
              onClick={() => runAction(onResetCrayon)}
            />
            <MenuActionItem
              label="Reset Wax Formula Settings"
              onHover={scheduleCloseSubmenu}
              onClick={() => runAction(onResetCrayonSettings)}
            />
            {onToggleWaxScraper && (
              <>
                <MenuDivider />
                <MenuActionItem
                  label="Wax Scraper & Scratchboard"
                  shortcut="X"
                  checked={waxScraperEnabled}
                  onHover={scheduleCloseSubmenu}
                  onClick={() => runAction(onToggleWaxScraper)}
                />
              </>
            )}
            <MenuDivider />
            <MenuSubmenuItem
              id="crayon-audio"
              label="Sound & Background Music"
              activeValue={musicEnabled ? activeTrack?.title : 'Off'}
              checked={musicEnabled || soundEnabled}
              {...submenuHandlers}
            >
              <MenuActionItem
                label="Wax Sound Effects"
                checked={soundEnabled}
                onClick={() => runAction(onToggleSound)}
              />
              <MenuActionItem
                label="Background Music"
                checked={musicEnabled}
                onClick={() => runAction(onToggleMusic)}
              />
              <MenuDivider />
              <MenuSectionLabel label="Music Tracks" />
              {BACKGROUND_MUSIC_TRACKS.map((track) => (
                <MenuActionItem
                  key={track.id}
                  label={track.title}
                  checked={musicTrackId === track.id}
                  onClick={() => runAction(() => onSelectMusicTrack(track.id))}
                />
              ))}
            </MenuSubmenuItem>
          </>
        );

      case 'stencils':
        return (
          <>
            <MenuActionItem
              label={
                stencilDrawerOpen
                  ? 'Hide Stencils & Stamps Tray'
                  : 'Open Stencils & Stamps Tray'
              }
              checked={stencilDrawerOpen}
              onHover={scheduleCloseSubmenu}
              onClick={() => runAction(onToggleStencilDrawer)}
            />
            <MenuActionItem
              label={
                stencilState.active
                  ? 'Hide Canvas Overlay'
                  : 'Show Canvas Overlay'
              }
              checked={stencilState.active}
              onHover={scheduleCloseSubmenu}
              onClick={() => runAction(onToggleStencilActive)}
            />
            <MenuDivider />
            <MenuSubmenuItem
              id="stencils-mode"
              label="Overlay Mode"
              activeValue={stencilState.mode === 'stamp' ? 'Stamp' : 'Trace'}
              {...submenuHandlers}
            >
              <MenuActionItem
                label="Trace Stencil Cutout"
                checked={stencilState.mode === 'stencil'}
                onClick={() => runAction(() => onChangeStencilMode('stencil'))}
              />
              <MenuActionItem
                label="Wax Stamp Cursor"
                checked={stencilState.mode === 'stamp'}
                onClick={() => runAction(() => onChangeStencilMode('stamp'))}
              />
              <MenuDivider />
              <MenuActionItem
                label="Clip Strokes Inside Stencil"
                checked={stencilState.clipToStencil}
                onClick={() => runAction(onToggleStencilClip)}
              />
            </MenuSubmenuItem>
            <MenuDivider />
            <MenuActionItem
              label="Trace Stencil Outline"
              disabled={!stencilState.active || isPlayingAnimation}
              onHover={scheduleCloseSubmenu}
              onClick={() => runAction(onTraceStencilOutline)}
            />
            <MenuActionItem
              label="Fill Stencil Shape"
              disabled={!stencilState.active || isPlayingAnimation}
              onHover={scheduleCloseSubmenu}
              onClick={() => runAction(onFillStencil)}
            />
            <MenuActionItem
              label="Stamp Shape at Center"
              disabled={isPlayingAnimation}
              onHover={scheduleCloseSubmenu}
              onClick={() => runAction(onStampCenter)}
            />
          </>
        );

      case 'animate':
        return (
          <>
            <MenuActionItem
              label={isPlayingAnimation ? 'Pause Flipbook' : 'Play Flipbook'}
              shortcut="Space"
              disabled={frameCount < 2}
              onHover={scheduleCloseSubmenu}
              onClick={() => runAction(onTogglePlay)}
            />
            <MenuActionItem
              label="Loop Playback"
              checked={loopPlayback}
              onHover={scheduleCloseSubmenu}
              onClick={() => runAction(onToggleLoop)}
            />
            <MenuActionItem
              label="Onion Skinning"
              checked={onionSkinEnabled}
              onHover={scheduleCloseSubmenu}
              onClick={() => runAction(onToggleOnionSkin)}
            />
            <MenuDivider />
            <MenuSubmenuItem
              id="animate-cels"
              label="Frames & Cels"
              activeValue={`${activeFrameIndex + 1}/${frameCount}`}
              {...submenuHandlers}
            >
              <MenuActionItem
                label="Add Blank Cel"
                disabled={isPlayingAnimation}
                onClick={() => runAction(onAddBlankFrame)}
              />
              <MenuActionItem
                label="Duplicate Current Cel"
                disabled={isPlayingAnimation}
                onClick={() => runAction(onDuplicateFrame)}
              />
              <MenuDivider />
              <MenuActionItem
                label="Previous Cel"
                shortcut=","
                disabled={isPlayingAnimation || activeFrameIndex <= 0}
                onClick={() => runAction(onPrevFrame)}
              />
              <MenuActionItem
                label="Next Cel"
                shortcut="."
                disabled={isPlayingAnimation || activeFrameIndex >= frameCount - 1}
                onClick={() => runAction(onNextFrame)}
              />
            </MenuSubmenuItem>
            <MenuSubmenuItem
              id="animate-fps"
              label="Flipbook Speed"
              activeValue={`${animFps} fps`}
              {...submenuHandlers}
            >
              {ANIM_FPS_OPTIONS.map((fps) => (
                <MenuActionItem
                  key={fps}
                  label={`${fps} fps`}
                  checked={animFps === fps}
                  onClick={() => runAction(() => onChangeAnimFps(fps))}
                />
              ))}
            </MenuSubmenuItem>
          </>
        );

      case 'settings': {
        const gainPct = Math.round(soundVolumeGain * 100);
        const musicPct = Math.round(musicVolume * 100);
        const gainPresets = [
          {label: 'Muted (0%)', val: 0},
          {label: 'Quiet (50%)', val: 0.5},
          {label: 'Normal (100%)', val: 1.0},
          {label: 'Boosted (150%)', val: 1.5},
          {label: 'Loud (200%)', val: 2.0},
          {label: 'Extra Loud (300%)', val: 3.0},
          {label: 'Max Gain (400%)', val: 4.0},
        ];
        const musicPresets = [
          {label: 'Muted (0%)', val: 0},
          {label: 'Soft (40%)', val: 0.4},
          {label: 'Normal (100%)', val: 1.0},
          {label: 'Boosted (150%)', val: 1.5},
          {label: 'Loud (200%)', val: 2.0},
          {label: 'Max Gain (300%)', val: 3.0},
        ];
        return (
          <>
            {onOpenSettingsProfiles && (
              <>
                <div className="px-2.5 pt-1 pb-0.5 text-[10px] font-bold uppercase tracking-wider text-[#7A6C58]">
                  Settings Profiles
                </div>
                <MenuActionItem
                  label="Load & Save Settings..."
                  onHover={scheduleCloseSubmenu}
                  onClick={() => runAction(onOpenSettingsProfiles)}
                />
                <MenuDivider />
              </>
            )}
            <div className="px-2.5 pt-1 pb-0.5 text-[10px] font-bold uppercase tracking-wider text-[#7A6C58]">
              Audio & Tool Sounds
            </div>
            <MenuActionItem
              label={soundEnabled ? 'Tool Sounds: On' : 'Tool Sounds: Muted'}
              checked={soundEnabled}
              onHover={scheduleCloseSubmenu}
              onClick={() => runAction(onToggleSound)}
            />
            {onToggleCartoonSfx && (
              <MenuActionItem
                label={
                  cartoonSfxEnabled
                    ? 'Cartoon Sound Effects: On'
                    : 'Cartoon Sound Effects: Muted'
                }
                checked={cartoonSfxEnabled}
                onHover={scheduleCloseSubmenu}
                onClick={() => runAction(onToggleCartoonSfx)}
              />
            )}
            {onToggleMenuHoverSound && (
              <MenuActionItem
                label={
                  menuHoverSoundEnabled
                    ? 'Menu Hover Sound: On'
                    : 'Menu Hover Sound: Muted'
                }
                checked={menuHoverSoundEnabled}
                onHover={scheduleCloseSubmenu}
                onClick={() => runAction(onToggleMenuHoverSound)}
              />
            )}
            {onToggleMenuSelectSound && (
              <MenuActionItem
                label={
                  menuSelectSoundEnabled
                    ? 'Menu Select Sound: On'
                    : 'Menu Select Sound: Muted'
                }
                checked={menuSelectSoundEnabled}
                onHover={scheduleCloseSubmenu}
                onClick={() => runAction(onToggleMenuSelectSound, true)}
              />
            )}
            {(() => {
              const menuVolPct = Math.round(menuSoundConfig.volume * 100);
              const activePack = MENU_SOUND_PACKS.find(
                (p) =>
                  p.config.hover === menuSoundConfig.hover &&
                  p.config.select === menuSoundConfig.select &&
                  p.config.open === menuSoundConfig.open &&
                  p.config.close === menuSoundConfig.close
              );
              const slotRows: {slot: MenuSoundSlot; label: string}[] = [
                {slot: 'hover', label: 'Hover / Highlight Sound'},
                {slot: 'select', label: 'Select / Click Sound'},
                {slot: 'open', label: 'Menu Open Sound'},
                {slot: 'close', label: 'Menu Close Sound'},
              ];
              return (
                <>
                  <MenuSubmenuItem
                    id="settings-menu-sound-pack"
                    label="Menu Sound Pack"
                    activeValue={activePack?.label ?? 'Custom'}
                    {...submenuHandlers}
                  >
                    {MENU_SOUND_PACKS.map((pack) => (
                      <MenuActionItem
                        key={pack.id}
                        label={pack.label}
                        checked={activePack?.id === pack.id}
                        previewSound={() =>
                          crayonAudio.previewMenuSound(
                            'select',
                            pack.config.select
                          )
                        }
                        onClick={() =>
                          runAction(() => applySoundPack(pack.id), true)
                        }
                      />
                    ))}
                  </MenuSubmenuItem>
                  {slotRows.map(({slot, label}) => {
                    const currentId: MenuSoundEffectId = menuSoundConfig[slot];
                    const customName = customSoundNames[slot];
                    return (
                      <MenuSubmenuItem
                        key={slot}
                        id={`settings-menu-sound-${slot}`}
                        label={label}
                        activeValue={getMenuSoundLabel(currentId, customName)}
                        {...submenuHandlers}
                      >
                        {MENU_SOUND_OPTIONS.map((opt) => (
                          <MenuActionItem
                            key={opt.id}
                            label={opt.label}
                            checked={currentId === opt.id}
                            previewSound={() =>
                              crayonAudio.previewMenuSound(slot, opt.id)
                            }
                            onClick={() =>
                              runAction(() => {
                                updateMenuSoundConfig({[slot]: opt.id});
                                crayonAudio.previewMenuSound(slot, opt.id);
                              }, true)
                            }
                          />
                        ))}
                        <MenuDivider />
                        {customName && (
                          <MenuActionItem
                            label={`Use Custom: ${customName}`}
                            checked={currentId === 'custom'}
                            previewSound={() =>
                              crayonAudio.previewMenuSound(slot, 'custom')
                            }
                            onClick={() =>
                              runAction(() => {
                                updateMenuSoundConfig({[slot]: 'custom'});
                                crayonAudio.previewMenuSound(slot, 'custom');
                              }, true)
                            }
                          />
                        )}
                        <MenuActionItem
                          label="Import Custom Audio File..."
                          onClick={() =>
                            runAction(() => triggerCustomSoundUpload(slot), true)
                          }
                        />
                        {customName && (
                          <MenuActionItem
                            label="Remove Custom File"
                            onClick={() =>
                              runAction(() => removeCustomSound(slot), true)
                            }
                          />
                        )}
                      </MenuSubmenuItem>
                    );
                  })}
                  <div
                    onMouseEnter={scheduleCloseSubmenu}
                    onClick={(e) => e.stopPropagation()}
                    onMouseDown={(e) => e.stopPropagation()}
                    className="mx-1 my-1 px-2.5 py-2 rounded-lg bg-[#F2EADF] border border-[#DED2BE] space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-[#2E271E]">
                      <span>Menu Sound Volume</span>
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono tabular-nums text-[#007A33]">
                          {menuVolPct}%
                        </span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            crayonAudio.previewMenuSound('select');
                          }}
                          className="px-1.5 py-0.5 rounded bg-white border border-[#CFC1AB] text-[10px] font-semibold text-[#2E271E] hover:bg-[#EAE2D3] cursor-pointer"
                        >
                          Test
                        </button>
                      </div>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={150}
                      step={5}
                      value={menuVolPct}
                      aria-label="Menu sound volume percentage"
                      onChange={(e) => {
                        const pct = parseInt(e.target.value, 10);
                        updateMenuSoundConfig({volume: pct / 100});
                      }}
                      className="w-full accent-[#007A33] cursor-pointer"
                    />
                  </div>
                </>
              );
            })()}
            <MenuSubmenuItem
              id="settings-menu-highlight"
              label="Menu Highlight Style"
              activeValue={
                MENU_HIGHLIGHT_OPTIONS.find((o) => o.id === menuHighlightStyle)
                  ?.label.split(' ')[0] ?? 'Ember'
              }
              {...submenuHandlers}
            >
              {MENU_HIGHLIGHT_OPTIONS.map((opt) => (
                <MenuActionItem
                  key={opt.id}
                  label={opt.label}
                  checked={menuHighlightStyle === opt.id}
                  swatchHex={opt.swatchHex}
                  onClick={() =>
                    runAction(() => setMenuHighlightStyle(opt.id))
                  }
                />
              ))}
            </MenuSubmenuItem>
            <MenuSubmenuItem
              id="settings-menu-bar-color"
              label="Menu Bar Color"
              swatchHex={
                menuBarColor === 'custom'
                  ? menuBarCustomHex
                  : menuBarColor === 'crayon'
                    ? selectedCrayonHex
                    : MENU_BAR_COLOR_OPTIONS.find((o) => o.id === menuBarColor)
                        ?.swatchHex
              }
              activeValue={
                MENU_BAR_COLOR_OPTIONS.find((o) => o.id === menuBarColor)
                  ?.shortLabel ?? 'Cream'
              }
              {...submenuHandlers}
            >
              <MenuSectionLabel label="Bar Color Presets" />
              {MENU_BAR_COLOR_OPTIONS.map((opt) => (
                <MenuActionItem
                  key={opt.id}
                  label={opt.label}
                  checked={menuBarColor === opt.id}
                  swatchHex={
                    opt.id === 'custom'
                      ? menuBarCustomHex
                      : opt.id === 'crayon'
                        ? selectedCrayonHex
                        : opt.swatchHex
                  }
                  onClick={() => {
                    if (opt.id === 'custom') {
                      setMenuBarColor('custom');
                    } else {
                      runAction(() => setMenuBarColor(opt.id));
                    }
                  }}
                />
              ))}
              <MenuDivider />
              <div
                onClick={(e) => e.stopPropagation()}
                onMouseDown={(e) => e.stopPropagation()}
                className="px-2 py-1.5 flex items-center justify-between gap-2"
              >
                <label
                  htmlFor="menu-bar-custom-color-input"
                  className="text-[11px] font-semibold text-[#3D352A] cursor-pointer"
                >
                  Custom Bar Tint
                </label>
                <div className="flex items-center gap-1.5">
                  <span className="font-mono text-[10px] text-[#6B5F4E]">
                    {menuBarCustomHex}
                  </span>
                  <input
                    id="menu-bar-custom-color-input"
                    type="color"
                    value={menuBarCustomHex}
                    onChange={(e) => {
                      const nextHex = e.target.value.toUpperCase();
                      setMenuBarCustomHex(nextHex);
                      setMenuBarColor('custom');
                    }}
                    aria-label="Pick custom menu bar color"
                    className="w-6 h-5 rounded border border-black/25 bg-transparent cursor-pointer p-0"
                  />
                </div>
              </div>
            </MenuSubmenuItem>

            {/* Inline Tool Sound Volume Gain Slider (0% - 400%) */}
            <div
              onMouseEnter={scheduleCloseSubmenu}
              onClick={(e) => e.stopPropagation()}
              onMouseDown={(e) => e.stopPropagation()}
              className="mx-1 my-1 px-2.5 py-2 rounded-lg bg-[#F2EADF] border border-[#DED2BE] space-y-1.5"
            >
              <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-[#2E271E]">
                <span className="inline-flex items-center gap-1.5">
                  {soundEnabled && gainPct > 0 ? (
                    <Volume2 className="w-3.5 h-3.5 text-[#007A33]" />
                  ) : (
                    <VolumeX className="w-3.5 h-3.5 text-[#7A6C58]" />
                  )}
                  <span>Tool Gain</span>
                </span>
                <div className="flex items-center gap-1.5">
                  <span className="font-mono tabular-nums text-[#007A33]">
                    {gainPct}%
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onTestSoundVolumeGain();
                    }}
                    className="px-1.5 py-0.5 rounded bg-white border border-[#CFC1AB] text-[10px] font-semibold text-[#2E271E] hover:bg-[#EAE2D3] cursor-pointer"
                  >
                    Test
                  </button>
                </div>
              </div>
              <input
                type="range"
                min={0}
                max={400}
                step={5}
                value={gainPct}
                aria-label="Tool sounds volume gain percentage"
                onChange={(e) => {
                  const pct = parseInt(e.target.value, 10);
                  onChangeSoundVolumeGain(pct / 100);
                }}
                className="w-full accent-[#007A33] cursor-pointer"
              />
              <div className="flex justify-between text-[9.5px] font-medium text-[#7A6C58]">
                <span>0%</span>
                <span>100%</span>
                <span>250%</span>
                <span>400%</span>
              </div>
            </div>

            <MenuSubmenuItem
              id="settings-tool-gain"
              label="Tool Gain Presets"
              activeValue={`${gainPct}%`}
              {...submenuHandlers}
            >
              {gainPresets.map((preset) => (
                <MenuActionItem
                  key={preset.val}
                  label={preset.label}
                  checked={Math.abs(soundVolumeGain - preset.val) < 0.03}
                  onClick={() =>
                    runAction(() => {
                      onChangeSoundVolumeGain(preset.val);
                      onTestSoundVolumeGain();
                    })
                  }
                />
              ))}
            </MenuSubmenuItem>

            {reverbConfig && onChangeReverbConfig && (
              <>
                <MenuSubmenuItem
                  id="settings-reverb-preset"
                  label="Reverb Effect"
                  activeValue={
                    reverbConfig.preset === 'off'
                      ? 'Dry (Off)'
                      : `${getReverbPresetMeta(reverbConfig.preset).label} (${Math.round(reverbConfig.wetMix * 100)}%)`
                  }
                  {...submenuHandlers}
                >
                  {REVERB_PRESETS.map((preset) => (
                    <MenuActionItem
                      key={preset.id}
                      label={preset.label}
                      checked={reverbConfig.preset === preset.id}
                      onClick={() =>
                        runAction(() => {
                          const next: ReverbConfig = {
                            preset: preset.id,
                            wetMix:
                              preset.id === 'off' ? 0 : preset.defaultWet,
                            decaySec: preset.defaultDecaySec,
                          };
                          onChangeReverbConfig(next);
                          if (preset.id !== 'off') {
                            crayonAudio.setReverbConfig(next);
                            crayonAudio.playToolGainPreview();
                          }
                        })
                      }
                    />
                  ))}
                </MenuSubmenuItem>
                {reverbConfig.preset !== 'off' && (
                  <div
                    onMouseEnter={scheduleCloseSubmenu}
                    onClick={(e) => e.stopPropagation()}
                    onMouseDown={(e) => e.stopPropagation()}
                    className="mx-1 my-1 px-2.5 py-2 rounded-lg bg-[#F2EADF] border border-[#DED2BE] space-y-1.5"
                  >
                    <div className="flex items-center justify-between text-[11px] font-semibold text-[#2E271E]">
                      <span>Reverb Wet Mix</span>
                      <span className="font-mono tabular-nums text-[#007A33]">
                        {Math.round(reverbConfig.wetMix * 100)}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={5}
                      max={100}
                      step={5}
                      value={Math.round(reverbConfig.wetMix * 100)}
                      aria-label="Studio reverb wet mix percentage"
                      onChange={(e) =>
                        onChangeReverbConfig({
                          ...reverbConfig,
                          wetMix: parseInt(e.target.value, 10) / 100,
                        })
                      }
                      className="w-full accent-[#007A33] cursor-pointer"
                    />
                  </div>
                )}
              </>
            )}

            <MenuDivider />

            <MenuActionItem
              label={musicEnabled ? 'Background Music: On' : 'Background Music: Off'}
              checked={musicEnabled}
              onHover={scheduleCloseSubmenu}
              onClick={() => runAction(onToggleMusic)}
            />
            <div
              onMouseEnter={scheduleCloseSubmenu}
              onClick={(e) => e.stopPropagation()}
              onMouseDown={(e) => e.stopPropagation()}
              className="mx-1 my-1 px-2.5 py-2 rounded-lg bg-[#F2EADF] border border-[#DED2BE] space-y-1.5"
            >
              <div className="flex items-center justify-between text-[11px] font-semibold text-[#2E271E]">
                <span>Music Gain</span>
                <span className="font-mono tabular-nums text-[#007A33]">
                  {musicPct}%
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={300}
                step={5}
                value={musicPct}
                aria-label="Background music volume gain percentage"
                onChange={(e) =>
                  onChangeMusicVolume(parseInt(e.target.value, 10) / 100)
                }
                className="w-full accent-[#007A33] cursor-pointer"
              />
              <div className="flex justify-between text-[9.5px] font-medium text-[#7A6C58]">
                <span>0%</span>
                <span>100%</span>
                <span>200%</span>
                <span>300%</span>
              </div>
            </div>

            <MenuSubmenuItem
              id="settings-music-gain"
              label="Music Gain Presets"
              activeValue={`${musicPct}%`}
              {...submenuHandlers}
            >
              {musicPresets.map((preset) => (
                <MenuActionItem
                  key={preset.val}
                  label={preset.label}
                  checked={Math.abs(musicVolume - preset.val) < 0.03}
                  onClick={() => runAction(() => onChangeMusicVolume(preset.val))}
                />
              ))}
            </MenuSubmenuItem>

            <MenuDivider />
            <div className="px-2.5 pt-0.5 pb-0.5 text-[10px] font-bold uppercase tracking-wider text-[#7A6C58]">
              Cursor & Preferences
            </div>
            <MenuActionItem
              label="Cursor Settings..."
              onHover={scheduleCloseSubmenu}
              onClick={() => runAction(onOpenCursorSettings)}
            />
            <MenuSubmenuItem
              id="settings-cursor-mode"
              label="Cursor Style"
              activeValue={getCursorModeLabel(cursorSettings.mode).split(' ')[0]}
              {...submenuHandlers}
            >
              {CURSOR_MODE_OPTIONS.map((opt) => (
                <MenuActionItem
                  key={opt.id}
                  label={opt.label}
                  checked={cursorSettings.mode === opt.id}
                  onClick={() =>
                    runAction(() =>
                      onChangeCursorSettings({
                        ...cursorSettings,
                        mode: opt.id,
                      })
                    )
                  }
                />
              ))}
            </MenuSubmenuItem>
            <MenuSubmenuItem
              id="settings-hand-tone"
              label="Hand & Glove Tone"
              activeValue={getHandCursorTone(handCursorTone).label}
              disabled={!handCursorEnabled}
              {...submenuHandlers}
            >
              {HAND_CURSOR_TONES.map((tone) => (
                <MenuActionItem
                  key={tone.id}
                  label={tone.label}
                  checked={handCursorTone === tone.id}
                  swatchHex={tone.base}
                  onClick={() => runAction(() => onChangeHandCursorTone(tone.id))}
                />
              ))}
              <MenuDivider />
              <MenuActionItem
                label="Left-Handed Grip"
                checked={cursorSettings.handedness === 'left'}
                onClick={() =>
                  runAction(() =>
                    onChangeCursorSettings({
                      ...cursorSettings,
                      handedness:
                        cursorSettings.handedness === 'left' ? 'right' : 'left',
                    })
                  )
                }
              />
            </MenuSubmenuItem>
            <MenuActionItem
              label="Drawing Hand Overlay"
              checked={handCursorEnabled}
              onHover={scheduleCloseSubmenu}
              onClick={() => runAction(onToggleHandCursor)}
            />
            <MenuActionItem
              label="Show Crayon Size Ring"
              checked={cursorSettings.showSizeRing}
              disabled={cursorSettings.mode === 'system'}
              onHover={scheduleCloseSubmenu}
              onClick={() =>
                runAction(() =>
                  onChangeCursorSettings({
                    ...cursorSettings,
                    showSizeRing: !cursorSettings.showSizeRing,
                  })
                )
              }
            />
            <MenuDivider />
            <MenuActionItem
              label="Dark Mode"
              checked={darkMode}
              onHover={scheduleCloseSubmenu}
              onClick={() => runAction(onToggleDarkMode)}
            />
            {onToggleRedAccent && (
              <MenuActionItem
                label="Red Color Accent"
                checked={isRedAccent}
                swatchHex="#DC2626"
                onHover={scheduleCloseSubmenu}
                onClick={() => runAction(onToggleRedAccent)}
              />
            )}
            {onToggleGreenAccent && (
              <MenuActionItem
                label="Green Color Accent"
                checked={isGreenAccent}
                swatchHex="#15803D"
                onHover={scheduleCloseSubmenu}
                onClick={() => runAction(onToggleGreenAccent)}
              />
            )}
            {onToggleYellowAccent && (
              <MenuActionItem
                label="Yellow Color Accent"
                checked={isYellowAccent}
                swatchHex="#EAB308"
                onHover={scheduleCloseSubmenu}
                onClick={() => runAction(onToggleYellowAccent)}
              />
            )}
            {onToggleBlueAccent && (
              <MenuActionItem
                label="Blue Color Accent"
                checked={isBlueAccent}
                swatchHex="#2563EB"
                onHover={scheduleCloseSubmenu}
                onClick={() => runAction(onToggleBlueAccent)}
              />
            )}
            {onToggleSubToolbar && (
              <MenuActionItem
                label="Show Sub Toolbar"
                checked={subToolbarOpen}
                onHover={scheduleCloseSubmenu}
                onClick={() => runAction(onToggleSubToolbar)}
              />
            )}
            {onToggleKidsMode && (
              <MenuActionItem
                label="Kids Mode (Simple Studio)"
                checked={kidsMode}
                onHover={scheduleCloseSubmenu}
                onClick={() => runAction(onToggleKidsMode)}
              />
            )}
            <MenuActionItem
              label="Deep Paper Relief"
              checked={paperDeepRelief}
              onHover={scheduleCloseSubmenu}
              onClick={() => runAction(onTogglePaperDeepRelief)}
            />
            {onOpenCanvasSettings && (
              <MenuActionItem
                label="Canvas & Gradient Settings..."
                onHover={scheduleCloseSubmenu}
                onClick={() => runAction(onOpenCanvasSettings)}
              />
            )}
            <MenuActionItem
              label="Themes & Custom Colors..."
              onHover={scheduleCloseSubmenu}
              onClick={() => runAction(onOpenThemes)}
            />
            {(onToggleScreensaverEnabled ||
              onPreviewScreensaver ||
              onOpenScreensaverSettings) && (
              <MenuSubmenuItem
                id="settings-screensaver"
                label="Idle Screensaver"
                activeValue={screensaverEnabled ? 'On' : 'Off'}
                {...submenuHandlers}
              >
                {onToggleScreensaverEnabled && (
                  <MenuActionItem
                    label="Enable When Idle"
                    checked={screensaverEnabled}
                    onClick={() => runAction(onToggleScreensaverEnabled)}
                  />
                )}
                {onPreviewScreensaver && (
                  <MenuActionItem
                    label="Preview Screensaver Now"
                    onClick={() => runAction(onPreviewScreensaver)}
                  />
                )}
                {onOpenScreensaverSettings && (
                  <>
                    <MenuDivider />
                    <MenuActionItem
                      label="Screensaver Settings..."
                      onClick={() => runAction(onOpenScreensaverSettings)}
                    />
                  </>
                )}
              </MenuSubmenuItem>
            )}
            <MenuDivider />
            <MenuActionItem
              label="Export & Video Settings..."
              onHover={scheduleCloseSubmenu}
              onClick={() => runAction(onOpenExportSettings)}
            />
            <MenuActionItem
              label="Reset Crayon Settings"
              onHover={scheduleCloseSubmenu}
              onClick={() => runAction(onResetCrayonSettings)}
            />
            <MenuActionItem
              label="Install App..."
              onHover={scheduleCloseSubmenu}
              onClick={() => runAction(onOpenInstallApp)}
            />
          </>
        );
      }

      case 'help':
        return (
          <>
            <MenuActionItem
              label="Keyboard Shortcuts & Studio Guide..."
              shortcut="?"
              onHover={scheduleCloseSubmenu}
              onClick={() => runAction(onOpenHelp)}
            />
            {onOpenExportHelp && (
              <MenuActionItem
                label="Export Help & Instructions..."
                onHover={scheduleCloseSubmenu}
                onClick={() => runAction(onOpenExportHelp)}
              />
            )}
            <MenuDivider />
            <MenuSubmenuItem
              id="help-voice"
              label="Voice Assistant & Readout"
              activeValue={
                isListeningVoice
                  ? 'Listening'
                  : isSpeakingHelp
                    ? 'Speaking'
                    : helpVoiceGender === 'female'
                      ? 'Female'
                      : 'Male'
              }
              checked={isListeningVoice || isSpeakingHelp}
              {...submenuHandlers}
            >
              <MenuSectionLabel label="Narrator Voice" />
              <MenuActionItem
                label="Use Female Voice"
                checked={helpVoiceGender === 'female'}
                onClick={() =>
                  runAction(() => onChangeHelpVoiceGender('female'))
                }
              />
              <MenuActionItem
                label="Use Male Voice"
                checked={helpVoiceGender === 'male'}
                onClick={() => runAction(() => onChangeHelpVoiceGender('male'))}
              />
              <MenuDivider />
              <MenuActionItem
                label="Speak Help (Female Voice)"
                onClick={() => runAction(() => onSpeakHelpGuide('female'))}
              />
              <MenuActionItem
                label="Speak Help (Male Voice)"
                onClick={() => runAction(() => onSpeakHelpGuide('male'))}
              />
              <MenuActionItem
                label="Read Keyboard Shortcuts"
                onClick={() => runAction(onSpeakHelpShortcuts)}
              />
              <MenuDivider />
              <MenuActionItem
                label={
                  isListeningVoice
                    ? 'Stop Voice Listening'
                    : 'Listen for Voice Command...'
                }
                checked={isListeningVoice}
                onClick={() => runAction(onToggleVoiceCommand)}
              />
              <MenuActionItem
                label="Stop Voice Playback"
                disabled={!isSpeakingHelp}
                onClick={() => runAction(onStopHelpSpeech)}
              />
            </MenuSubmenuItem>
            <MenuDivider />
            <MenuActionItem
              label="About Crayon 64 Studio..."
              onHover={scheduleCloseSubmenu}
              onClick={() => runAction(onOpenAbout)}
            />
          </>
        );
    }
  };

  const barPreset = MENU_BAR_COLOR_OPTIONS.find((o) => o.id === menuBarColor);
  const dynamicBarBg =
    menuBarColor === 'crayon'
      ? selectedCrayonHex
      : menuBarColor === 'custom'
        ? menuBarCustomHex
        : null;
  const isBarDark = dynamicBarBg
    ? isDarkHex(dynamicBarBg)
    : Boolean(barPreset?.isDark);
  const barStyle = dynamicBarBg
    ? ({
        '--mb-custom-bg': dynamicBarBg,
        '--mb-custom-border': isBarDark
          ? 'rgba(0, 0, 0, 0.28)'
          : 'rgba(0, 0, 0, 0.16)',
        '--mb-custom-fg': isBarDark ? '#FFFFFF' : '#1F1B16',
        '--mb-custom-divider': isBarDark
          ? 'rgba(255, 255, 255, 0.34)'
          : 'rgba(31, 27, 22, 0.22)',
      } as React.CSSProperties)
    : undefined;

  return (
    <div
      ref={barRef}
      data-studio-menu-open={openMenu ? 'true' : undefined}
      data-menu-highlight={menuHighlightStyle}
      data-menu-bar-color={menuBarColor}
      data-menu-bar-contrast={isBarDark ? 'light' : 'dark'}
      style={barStyle}
      className="border-b border-[#D6CCB9] bg-[#EAE2D3]/95"
    >
      <input
        ref={menuSoundInputRef}
        type="file"
        accept="audio/*,.wav,.mp3,.ogg,.m4a,.aac,.flac"
        onChange={handleCustomSoundFileChange}
        className="hidden"
        aria-hidden="true"
        tabIndex={-1}
      />
      <div className="max-w-[1860px] mx-auto px-4 sm:px-6 py-1.5 flex flex-wrap items-center justify-between gap-3">
        {/* Left Zone: Wordmark + Desktop Studio Menu Items */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-3 min-w-0">
          <h1 className="studio-menubar-title font-display text-lg sm:text-xl font-bold tracking-tight text-[#1F1B16] whitespace-nowrap shrink-0">
            Crayon 64 Studio
          </h1>

          <span
            aria-hidden="true"
            className="studio-menubar-divider hidden sm:inline-block h-4 w-px bg-[#CEC2AC] shrink-0"
          />

          <nav
            role="menubar"
            aria-label="Studio Menu Bar"
            className="flex flex-wrap sm:flex-nowrap items-center gap-0.5"
          >
            {MENU_ORDER.map((menu, idx) => {
              const isOpen = openMenu === menu.id;
              const alignRight = menu.id === 'help' || menu.id === 'settings';
              const isBarFocusTarget =
                openMenu === menu.id ||
                (!openMenu && focusedBarMenu === menu.id);
              const accessIdx = menu.label
                .toLowerCase()
                .indexOf(menu.accessKey);
              return (
                <div key={menu.id} className="relative">
                  <button
                    type="button"
                    role="menuitem"
                    tabIndex={isBarFocusTarget ? 0 : -1}
                    data-menubar-btn={menu.id}
                    aria-haspopup="menu"
                    aria-expanded={isOpen}
                    title={`${menu.label} menu (Alt+${menu.accessKey.toUpperCase()})`}
                    onFocus={() => {
                      setFocusedBarMenu(menu.id);
                      crayonAudio.playMenuHover();
                    }}
                    onClick={() => {
                      if (openMenu === menu.id) {
                        closeAllMenus(false);
                      } else {
                        if (menuSoundConfig.open === 'none') {
                          crayonAudio.playMenuSelect();
                        }
                        openTopMenu(menu.id, false);
                      }
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'ArrowRight') {
                        e.preventDefault();
                        const next = MENU_ORDER[(idx + 1) % MENU_ORDER.length];
                        if (openMenu) {
                          openTopMenu(next.id, true);
                        } else {
                          setFocusedBarMenu(next.id);
                          barRef.current
                            ?.querySelector<HTMLButtonElement>(
                              `[data-menubar-btn="${next.id}"]`
                            )
                            ?.focus();
                        }
                      } else if (e.key === 'ArrowLeft') {
                        e.preventDefault();
                        const prev =
                          MENU_ORDER[
                            (idx - 1 + MENU_ORDER.length) % MENU_ORDER.length
                          ];
                        if (openMenu) {
                          openTopMenu(prev.id, true);
                        } else {
                          setFocusedBarMenu(prev.id);
                          barRef.current
                            ?.querySelector<HTMLButtonElement>(
                              `[data-menubar-btn="${prev.id}"]`
                            )
                            ?.focus();
                        }
                      } else if (e.key === 'Home') {
                        e.preventDefault();
                        const first = MENU_ORDER[0];
                        setFocusedBarMenu(first.id);
                        barRef.current
                          ?.querySelector<HTMLButtonElement>(
                            `[data-menubar-btn="${first.id}"]`
                          )
                          ?.focus();
                      } else if (e.key === 'End') {
                        e.preventDefault();
                        const last = MENU_ORDER[MENU_ORDER.length - 1];
                        setFocusedBarMenu(last.id);
                        barRef.current
                          ?.querySelector<HTMLButtonElement>(
                            `[data-menubar-btn="${last.id}"]`
                          )
                          ?.focus();
                      } else if (
                        e.key === 'ArrowDown' ||
                        e.key === 'Enter' ||
                        e.key === ' '
                      ) {
                        e.preventDefault();
                        openTopMenu(menu.id, true);
                      }
                    }}
                    onMouseEnter={() => {
                      crayonAudio.playMenuHover();
                      if (openMenu && openMenu !== menu.id) {
                        openTopMenu(menu.id, false);
                      }
                    }}
                    className="px-2.5 py-1 rounded-md text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0 text-[#2E271E] focus:outline-none"
                  >
                    {altHeld && accessIdx >= 0 ? (
                      <>
                        {menu.label.slice(0, accessIdx)}
                        <span className="underline underline-offset-2">
                          {menu.label[accessIdx]}
                        </span>
                        {menu.label.slice(accessIdx + 1)}
                      </>
                    ) : (
                      menu.label
                    )}
                  </button>

                  {isOpen && (
                    <div
                      role="menu"
                      data-menu-popup={menu.id}
                      aria-label={`${menu.label} Menu`}
                      className={`absolute top-full mt-1 w-64 max-w-[calc(100vw-2rem)] rounded-xl bg-[#FCF9F2] border border-[#D4C9B4] shadow-[0_18px_36px_-10px_rgba(30,22,10,0.28)] p-1.5 z-50 ${
                        alignRight ? 'right-0 sm:left-0 sm:right-auto' : 'left-0'
                      }`}
                    >
                      {renderMenuContent(menu.id)}
                    </div>
                  )}
                </div>
              );
            })}
          </nav>
        </div>

        {/* Right Zone: Audio Toggle & Primary Export Action */}
        {rightSlot && (
          <div className="flex items-center gap-1.5 shrink-0">{rightSlot}</div>
        )}
      </div>
    </div>
  );
};
