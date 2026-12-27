import React, {useEffect, useMemo, useState} from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpDown,
  Clock,
  Gauge,
  LogOut,
  MonitorPlay,
  Play,
  Search,
  Sparkles,
  Type,
  Wand2,
  X,
} from 'lucide-react';
import {
  DEFAULT_SCREENSAVER_CONFIG,
  MARQUEE_FONT_SIZE_OPTIONS,
  MARQUEE_GRADIENT_PRESETS,
  MARQUEE_SOLID_COLOR_PRESETS,
  MARQUEE_SPEED_OPTIONS,
  SCREENSAVER_EXIT_GRACE_OPTIONS,
  SCREENSAVER_MOVE_SENSITIVITY_OPTIONS,
  SCREENSAVER_QUOTE_PRESETS,
  SCREENSAVER_STYLES,
  SCREENSAVER_TIMEOUT_OPTIONS,
  ScreensaverClickExitMode,
  ScreensaverConfig,
  ScreensaverKeyExitMode,
  ScreensaverMarqueeColorMode,
  ScreensaverMarqueeDirection,
  ScreensaverMarqueeFont,
  ScreensaverMarqueePosition,
  ScreensaverMarqueeStyle,
  ScreensaverSpeed,
  getMarqueeColorAppearance,
  getMarqueeFontClass,
  getMarqueeSizeClasses,
  getMarqueeSizeIndex,
  getMarqueeSpeedIndex,
  getMarqueeSpeedMeta,
} from './IdleScreensaverOverlay';
import {
  SCROLLING_PATTERN_SCREENSAVER_STYLES,
  isScrollingPatternStyleId,
} from './screensaverScrollingPatterns';
import {
  SOLID_COLOR_SCREENSAVER_STYLES,
  isSolidColorStyleId,
} from './screensaverSolidColorScenes';
import {
  EXTRA_BOUNCE_SCREENSAVER_STYLES,
  isExtraBounceStyleId,
} from './screensaverExtraBounceScenes';
import {
  EXTRA_LIBRARY_SCREENSAVER_STYLES,
  isExtraLibraryStyleId,
} from './screensaverExtraLibraryScenes';
import {isVideoGameStyleId} from './screensaverVideoGameScenes';

type SceneCategoryFilter =
  | 'all'
  | 'ambient'
  | 'bounce'
  | 'library'
  | 'solid'
  | 'games'
  | 'patterns';

interface ScreensaverSettingsModalProps {
  open: boolean;
  config: ScreensaverConfig;
  onChangeConfig: (next: ScreensaverConfig) => void;
  onPreviewNow: () => void;
  onClose: () => void;
}

const SPEED_OPTIONS: {id: ScreensaverSpeed; label: string}[] = [
  {id: 'gentle', label: 'Gentle'},
  {id: 'normal', label: 'Normal'},
  {id: 'lively', label: 'Lively'},
];

interface ScreensaverThemePreset {
  id: string;
  label: string;
  description: string;
  swatch: string;
  patch: Pick<
    ScreensaverConfig,
    | 'style'
    | 'speed'
    | 'showClock'
    | 'marqueeEnabled'
    | 'marqueeText'
    | 'marqueeStyle'
    | 'marqueePosition'
    | 'marqueeSpeed'
    | 'marqueeSpeedPct'
    | 'marqueeDirection'
    | 'marqueeSize'
    | 'marqueeFontSizePx'
    | 'marqueeFont'
    | 'marqueeColorMode'
    | 'marqueeCustomColor'
    | 'marqueeGradientPreset'
  >;
}

const SCREENSAVER_THEME_PRESETS: ScreensaverThemePreset[] = [
  {
    id: 'retro-arcade',
    label: 'Retro Arcade',
    description: 'Invaders, lively motion & glowing arcade marquee.',
    swatch:
      'linear-gradient(135deg, #090D16 0%, #FF2A85 45%, #05D9E8 80%, #FFD23F 100%)',
    patch: {
      style: 'game-space-invaders',
      speed: 'lively',
      showClock: true,
      marqueeEnabled: true,
      marqueeText: 'INSERT COIN • HIGH SCORE STUDIO • MOVE TO DRAW',
      marqueeStyle: 'glow',
      marqueePosition: 'bottom',
      marqueeSpeed: 'fast',
      marqueeSpeedPct: 175,
      marqueeDirection: 'rtl',
      marqueeSize: 'md',
      marqueeFontSizePx: 28,
      marqueeFont: 'arcade',
      marqueeColorMode: 'theme',
      marqueeCustomColor: '#FDE047',
      marqueeGradientPreset: 'neon',
    },
  },
  {
    id: 'starry-night',
    label: 'Starry Night',
    description: 'Deep nebula stars drifting gently with a calm quote.',
    swatch:
      'linear-gradient(135deg, #050816 0%, #1E293B 45%, #4F46E5 82%, #BAE6FD 100%)',
    patch: {
      style: 'cosmic-starfield',
      speed: 'gentle',
      showClock: true,
      marqueeEnabled: true,
      marqueeText: 'Dream in color, draw without limits.',
      marqueeStyle: 'classic',
      marqueePosition: 'bottom',
      marqueeSpeed: 'slow',
      marqueeSpeedPct: 70,
      marqueeDirection: 'rtl',
      marqueeSize: 'md',
      marqueeFontSizePx: 28,
      marqueeFont: 'handwritten',
      marqueeColorMode: 'gradient',
      marqueeCustomColor: '#BAE6FD',
      marqueeGradientPreset: 'ocean',
    },
  },
  {
    id: 'neon-glow',
    label: 'Neon Glow',
    description: 'Lively cyber neon chevrons & top rainbow ticker.',
    swatch:
      'linear-gradient(135deg, #070914 0%, #00F5D4 35%, #F15BB5 70%, #FEE440 100%)',
    patch: {
      style: 'scroll-neon-chevron',
      speed: 'lively',
      showClock: true,
      marqueeEnabled: true,
      marqueeText: 'NEON STUDIO NIGHTS • STAY BRIGHT & CREATE',
      marqueeStyle: 'rainbow',
      marqueePosition: 'top',
      marqueeSpeed: 'normal',
      marqueeSpeedPct: 135,
      marqueeDirection: 'ltr',
      marqueeSize: 'md',
      marqueeFontSizePx: 28,
      marqueeFont: 'arcade',
      marqueeColorMode: 'gradient',
      marqueeCustomColor: '#00F5D4',
      marqueeGradientPreset: 'neon',
    },
  },
  {
    id: 'crayon-rainbow',
    label: 'Crayon Rainbow',
    description: `Auto-cycles all ${SCREENSAVER_STYLES.length - 1} scenes with a playful studio banner.`,
    swatch:
      'linear-gradient(135deg, #EE204D 0%, #FFB800 32%, #00A859 64%, #1F75FE 100%)',
    patch: {
      style: 'cycle',
      speed: 'normal',
      showClock: true,
      marqueeEnabled: true,
      marqueeText: 'Every great masterpiece starts with a single crayon stroke.',
      marqueeStyle: 'banner',
      marqueePosition: 'bottom',
      marqueeSpeed: 'normal',
      marqueeSpeedPct: 100,
      marqueeDirection: 'rtl',
      marqueeSize: 'md',
      marqueeFontSizePx: 28,
      marqueeFont: 'serif',
      marqueeColorMode: 'theme',
      marqueeCustomColor: '#FFFFFF',
      marqueeGradientPreset: 'rainbow',
    },
  },
  {
    id: 'gallery-spotlight',
    label: 'Gallery Spotlight',
    description: 'Warm museum beam sweeping across your artwork.',
    swatch:
      'radial-gradient(circle at 42% 45%, #FFFBEB 0%, #FDE68A 24%, #3F372B 58%, #0B0907 100%)',
    patch: {
      style: 'canvas-spotlight',
      speed: 'gentle',
      showClock: true,
      marqueeEnabled: false,
      marqueeText: 'Art washes away the dust of everyday life.',
      marqueeStyle: 'classic',
      marqueePosition: 'bottom',
      marqueeSpeed: 'slow',
      marqueeSpeedPct: 70,
      marqueeDirection: 'rtl',
      marqueeSize: 'md',
      marqueeFontSizePx: 28,
      marqueeFont: 'serif',
      marqueeColorMode: 'gradient',
      marqueeCustomColor: '#FDE68A',
      marqueeGradientPreset: 'gold',
    },
  },
  {
    id: 'sakura-breeze',
    label: 'Sakura Breeze',
    description: 'Drifting cherry blossoms & soft twilight reflection.',
    swatch:
      'linear-gradient(135deg, #2D1936 0%, #F472B6 48%, #FBCFE8 82%, #FEF3C7 100%)',
    patch: {
      style: 'anime-sakura',
      speed: 'gentle',
      showClock: true,
      marqueeEnabled: true,
      marqueeText: 'Take a breath, step back, and let your imagination play.',
      marqueeStyle: 'glow',
      marqueePosition: 'bottom',
      marqueeSpeed: 'slow',
      marqueeSpeedPct: 70,
      marqueeDirection: 'bounce-y',
      marqueeSize: 'md',
      marqueeFontSizePx: 28,
      marqueeFont: 'handwritten',
      marqueeColorMode: 'gradient',
      marqueeCustomColor: '#FBCFE8',
      marqueeGradientPreset: 'berry',
    },
  },
  {
    id: 'cozy-campfire',
    label: 'Cozy Campfire',
    description: 'Pixel save-point hearth with gentle embers.',
    swatch:
      'linear-gradient(135deg, #130B08 0%, #9A3412 45%, #F97316 78%, #FDE047 100%)',
    patch: {
      style: 'game-campfire-save',
      speed: 'gentle',
      showClock: true,
      marqueeEnabled: true,
      marqueeText: 'PROGRESS SAVED • REST YOUR HANDS & RECHARGE',
      marqueeStyle: 'glow',
      marqueePosition: 'bottom',
      marqueeSpeed: 'slow',
      marqueeSpeedPct: 70,
      marqueeDirection: 'rtl',
      marqueeSize: 'sm',
      marqueeFontSizePx: 20,
      marqueeFont: 'pixel',
      marqueeColorMode: 'gradient',
      marqueeCustomColor: '#FDBA74',
      marqueeGradientPreset: 'sunset',
    },
  },
  {
    id: 'pure-minimal',
    label: 'Pure & Minimal',
    description: 'Clean artwork showcase with clock and ticker off.',
    swatch:
      'linear-gradient(135deg, #181410 0%, #5C5141 50%, #F5EFE3 100%)',
    patch: {
      style: 'artwork-drift',
      speed: 'gentle',
      showClock: false,
      marqueeEnabled: false,
      marqueeText: 'Small doodles grow into big ideas.',
      marqueeStyle: 'classic',
      marqueePosition: 'bottom',
      marqueeSpeed: 'slow',
      marqueeSpeedPct: 70,
      marqueeDirection: 'rtl',
      marqueeSize: 'md',
      marqueeFontSizePx: 28,
      marqueeFont: 'serif',
      marqueeColorMode: 'theme',
      marqueeCustomColor: '#FFFFFF',
      marqueeGradientPreset: 'rainbow',
    },
  },
];

export const ScreensaverSettingsModal: React.FC<ScreensaverSettingsModalProps> = ({
  open,
  config,
  onChangeConfig,
  onPreviewNow,
  onClose,
}) => {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const [sceneQuery, setSceneQuery] = useState('');
  const [sceneCategory, setSceneCategory] = useState<SceneCategoryFilter>('all');
  const [visibleSceneCount, setVisibleSceneCount] = useState(120);

  useEffect(() => {
    setVisibleSceneCount(120);
  }, [sceneQuery, sceneCategory]);

  const filteredStyles = useMemo(() => {
    const q = sceneQuery.trim().toLowerCase();
    return SCREENSAVER_STYLES.filter((st) => {
      if (
        sceneCategory === 'bounce' &&
        !isExtraBounceStyleId(st.id) &&
        !st.id.startsWith('bounce-')
      ) {
        return false;
      }
      if (sceneCategory === 'library' && !isExtraLibraryStyleId(st.id)) {
        return false;
      }
      if (sceneCategory === 'solid' && !isSolidColorStyleId(st.id)) {
        return false;
      }
      if (sceneCategory === 'games' && !isVideoGameStyleId(st.id)) {
        return false;
      }
      if (sceneCategory === 'patterns' && !isScrollingPatternStyleId(st.id)) {
        return false;
      }
      if (
        sceneCategory === 'ambient' &&
        (isExtraBounceStyleId(st.id) ||
          st.id.startsWith('bounce-') ||
          isExtraLibraryStyleId(st.id) ||
          isSolidColorStyleId(st.id) ||
          isVideoGameStyleId(st.id) ||
          isScrollingPatternStyleId(st.id))
      ) {
        return false;
      }
      if (!q) return true;
      return (
        st.label.toLowerCase().includes(q) ||
        st.description.toLowerCase().includes(q) ||
        st.id.toLowerCase().includes(q)
      );
    });
  }, [sceneCategory, sceneQuery]);

  const renderedStyles = useMemo(() => {
    if (filteredStyles.length <= visibleSceneCount) return filteredStyles;
    const head = filteredStyles.slice(0, visibleSceneCount);
    const activeMatch = filteredStyles.find((s) => s.id === config.style);
    if (activeMatch && !head.some((s) => s.id === activeMatch.id)) {
      return [activeMatch, ...head];
    }
    return head;
  }, [filteredStyles, visibleSceneCount, config.style]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Idle Screensaver Settings"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-[2px]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-xl max-h-[88vh] flex flex-col rounded-2xl bg-[#FCF9F2] border border-[#D4C9B4] shadow-[0_28px_64px_-16px_rgba(20,12,8,0.48)] text-[#1F1B16] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-5 py-3.5 border-b border-[#EAE1D0] bg-[#F5F0E6]">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-[#007A33] text-white flex items-center justify-center shadow-xs shrink-0">
              <MonitorPlay className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm font-bold leading-tight text-[#1F1B16]">
                Idle Screensaver Animations
              </h2>
              <p className="text-[11px] text-[#6B5F4E]">
                Plays softly when you step away from your drawing
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Screensaver Settings"
            className="p-1.5 rounded-lg text-[#5C5141] hover:bg-[#EAE2D3] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4 text-xs">
          {/* Enable + Preview */}
          <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-xl border border-[#E2D9C7] bg-white/80 p-3.5">
            <div>
              <div className="font-bold text-[#1F1B16]">Start automatically when idle</div>
              <div className="text-[11px] text-[#6B5F4E] mt-0.5">
                Pauses while drawing, recording, exporting, or playing flipbooks.
              </div>
            </div>
            <button
              type="button"
              aria-pressed={config.enabled}
              onClick={() => onChangeConfig({...config, enabled: !config.enabled})}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                config.enabled
                  ? 'bg-[#007A33] text-white border-[#005E27]'
                  : 'bg-white text-[#4A4033] border-[#CFC3AC] hover:bg-[#EFE8D8]'
              }`}
            >
              {config.enabled ? 'On' : 'Off'}
            </button>
          </div>

          {/* Quick Theme Presets */}
          <section className="rounded-xl border border-[#E2D9C7] bg-white/80 p-3.5 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="inline-flex items-center gap-1.5 font-bold text-[#1F1B16]">
                <Wand2 className="w-3.5 h-3.5 text-[#007A33]" />
                <span>Theme Presets</span>
              </div>
              <span className="text-[10.5px] text-[#6B5F4E]">
                One-click mood, speed &amp; marquee
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {SCREENSAVER_THEME_PRESETS.map((preset) => {
                const isActive =
                  config.style === preset.patch.style &&
                  config.speed === preset.patch.speed &&
                  config.showClock === preset.patch.showClock &&
                  config.marqueeEnabled === preset.patch.marqueeEnabled &&
                  (!preset.patch.marqueeEnabled ||
                    (config.marqueeText === preset.patch.marqueeText &&
                      config.marqueeStyle === preset.patch.marqueeStyle &&
                      config.marqueePosition === preset.patch.marqueePosition &&
                      config.marqueeFont === preset.patch.marqueeFont));
                return (
                  <button
                    key={preset.id}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() =>
                      onChangeConfig({
                        ...config,
                        ...preset.patch,
                      })
                    }
                    className={`flex items-center gap-2.5 p-2 rounded-xl border text-left transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-[#EAF7ED] border-[#007A33] ring-1 ring-[#007A33]/35'
                        : 'bg-[#FCF9F2] border-[#D4C9B4] hover:bg-[#EFE8D8]'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className="w-9 h-9 rounded-lg border border-black/15 shrink-0 shadow-2xs"
                      style={{backgroundImage: preset.swatch}}
                    />
                    <div className="min-w-0">
                      <div className="font-bold text-[11.5px] text-[#1F1B16] truncate">
                        {preset.label}
                      </div>
                      <div className="text-[10.5px] text-[#6B5F4E] leading-snug line-clamp-2">
                        {preset.description}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Animation Style Picker */}
          <section className="rounded-xl border border-[#E2D9C7] bg-white/80 p-3.5 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex items-center gap-1.5 font-bold text-[#1F1B16]">
                <Sparkles className="w-3.5 h-3.5 text-[#007A33]" />
                <span>
                  Animation Style ({SCREENSAVER_STYLES.length - 1} scenes)
                </span>
              </div>
              <div className="relative flex-1 min-w-[160px] max-w-[230px]">
                <Search className="w-3.5 h-3.5 text-[#7A6D5A] pointer-events-none absolute left-2 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={sceneQuery}
                  onChange={(e) => setSceneQuery(e.target.value)}
                  placeholder="Search scenes..."
                  aria-label="Search screensaver animations"
                  className="w-full rounded-lg border border-[#D4C9B4] bg-white pl-7 pr-6 py-1 text-[11px] text-[#1F1B16] placeholder:text-[#8E816D] focus:outline-none focus:ring-2 focus:ring-[#007A33]/35 focus:border-[#007A33]"
                />
                {sceneQuery && (
                  <button
                    type="button"
                    aria-label="Clear scene search"
                    onClick={() => setSceneQuery('')}
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 p-0.5 rounded text-[#7A6D5A] hover:text-[#1F1B16] cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
              </div>
            </div>

            {/* Scene Category Tabs */}
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  {id: 'all', label: `All (${SCREENSAVER_STYLES.length - 1})`},
                  {id: 'ambient', label: 'Ambient'},
                  {
                    id: 'bounce',
                    label: `Bounce (${EXTRA_BOUNCE_SCREENSAVER_STYLES.length + 20})`,
                  },
                  {
                    id: 'library',
                    label: `Library (${EXTRA_LIBRARY_SCREENSAVER_STYLES.length.toLocaleString()})`,
                  },
                  {
                    id: 'solid',
                    label: `Solid Colors (${SOLID_COLOR_SCREENSAVER_STYLES.length})`,
                  },
                  {id: 'games', label: 'Video Games'},
                  {
                    id: 'patterns',
                    label: `Patterns (${SCROLLING_PATTERN_SCREENSAVER_STYLES.length})`,
                  },
                ] as {id: SceneCategoryFilter; label: string}[]
              ).map((tab) => {
                const active = sceneCategory === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSceneCategory(tab.id)}
                    className={`px-2.5 py-1 rounded-lg border text-[10.5px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-[#007A33] text-white border-[#005E27]'
                        : 'bg-[#FCF9F2] text-[#4A4033] border-[#D4C9B4] hover:bg-[#EFE8D8]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* Custom Solid Color Picker Bar (shown in Solid Colors tab or when a solid scene is active) */}
            {(sceneCategory === 'solid' || isSolidColorStyleId(config.style)) && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#D4C9B4] bg-[#FCF9F2] px-2.5 py-2">
                <div className="min-w-0">
                  <div className="font-bold text-[11px] text-[#1F1B16]">
                    Custom Solid Backdrop Color
                  </div>
                  <div className="text-[10px] text-[#6B5F4E]">
                    Pick any solid color to fill the screen when idle
                  </div>
                </div>
                <label
                  htmlFor="screensaver-solid-color-input"
                  className="inline-flex items-center gap-2 px-2.5 py-1 rounded-lg border border-[#CFC3AC] bg-white hover:bg-[#EFE8D8] cursor-pointer text-[11px] font-semibold text-[#1F1B16] shrink-0"
                >
                  <input
                    id="screensaver-solid-color-input"
                    type="color"
                    value={config.customSolidColor}
                    onChange={(e) =>
                      onChangeConfig({
                        ...config,
                        style: 'solid-custom',
                        customSolidColor: e.target.value.toUpperCase(),
                      })
                    }
                    aria-label="Pick custom solid screensaver color"
                    className="w-5 h-5 rounded border border-black/15 cursor-pointer bg-transparent p-0"
                  />
                  <span className="font-mono text-[10.5px]">
                    {config.customSolidColor}
                  </span>
                </label>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[42vh] overflow-y-auto pr-1">
              {filteredStyles.length === 0 && (
                <div className="col-span-full py-6 text-center text-[11px] text-[#6B5F4E]">
                  No scenes match &ldquo;{sceneQuery}&rdquo;.
                </div>
              )}
              {renderedStyles.map((st) => {
                const selected = config.style === st.id;
                const displaySwatch =
                  st.id === 'solid-custom'
                    ? `linear-gradient(135deg, ${config.customSolidColor} 0%, ${config.customSolidColor} 100%)`
                    : st.swatch;
                return (
                  <button
                    key={st.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => onChangeConfig({...config, style: st.id})}
                    className={`flex items-center gap-2.5 p-2 rounded-xl border text-left transition-colors cursor-pointer ${
                      selected
                        ? 'bg-[#EAF7ED] border-[#007A33] ring-1 ring-[#007A33]/35'
                        : 'bg-[#FCF9F2] border-[#D4C9B4] hover:bg-[#EFE8D8]'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className="w-9 h-9 rounded-lg border border-black/15 shrink-0 shadow-2xs"
                      style={{backgroundImage: displaySwatch}}
                    />
                    <div className="min-w-0">
                      <div className="font-bold text-[11.5px] text-[#1F1B16] truncate">
                        {st.label}
                      </div>
                      <div className="text-[10.5px] text-[#6B5F4E] leading-snug line-clamp-2">
                        {st.description}
                      </div>
                    </div>
                  </button>
                );
              })}
              {filteredStyles.length > visibleSceneCount && (
                <div className="col-span-full flex flex-wrap items-center justify-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setVisibleSceneCount((n) => n + 120)}
                    className="px-3 py-1.5 rounded-lg border border-[#D4C9B4] bg-[#FCF9F2] hover:bg-[#EFE8D8] text-[11px] font-semibold text-[#1F1B16] cursor-pointer"
                  >
                    Show 120 more ({filteredStyles.length - visibleSceneCount}{' '}
                    remaining)
                  </button>
                  <button
                    type="button"
                    onClick={() => setVisibleSceneCount(filteredStyles.length)}
                    className="px-3 py-1.5 rounded-lg border border-[#007A33]/40 bg-[#EAF7ED] hover:bg-[#D8F0DE] text-[11px] font-semibold text-[#005E27] cursor-pointer"
                  >
                    Show all {filteredStyles.length}
                  </button>
                </div>
              )}
            </div>
          </section>

          {/* Timeout + Speed + Display Options */}
          <section className="rounded-xl border border-[#E2D9C7] bg-white/80 p-3.5 space-y-3">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1.5 font-bold text-[#1F1B16]">
                <Clock className="w-3.5 h-3.5 text-[#007A33]" />
                <span>Idle Wait Time</span>
              </div>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
                {SCREENSAVER_TIMEOUT_OPTIONS.map((opt) => {
                  const active = config.idleSeconds === opt.seconds;
                  return (
                    <button
                      key={opt.seconds}
                      type="button"
                      aria-pressed={active}
                      onClick={() =>
                        onChangeConfig({...config, idleSeconds: opt.seconds})
                      }
                      className={`px-2 py-1.5 rounded-lg border text-[11px] font-semibold cursor-pointer transition-colors whitespace-nowrap ${
                        active
                          ? 'bg-[#007A33] text-white border-[#005E27]'
                          : 'bg-white text-[#3D352A] border-[#D4C9B4] hover:bg-[#EFE8D8]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <div className="space-y-1">
                <span className="text-[11px] font-semibold text-[#4A4033]">
                  Motion Speed
                </span>
                <div className="inline-flex rounded-lg bg-[#EFE8D8] p-0.5 border border-[#DDD3BE] ml-2">
                  {SPEED_OPTIONS.map((sp) => (
                    <button
                      key={sp.id}
                      type="button"
                      aria-pressed={config.speed === sp.id}
                      onClick={() => onChangeConfig({...config, speed: sp.id})}
                      className={`px-2.5 py-1 rounded-md text-[11px] font-semibold cursor-pointer transition-colors whitespace-nowrap ${
                        config.speed === sp.id
                          ? 'bg-white text-[#007A33] shadow-2xs'
                          : 'text-[#5C5141] hover:text-[#1F1B16]'
                      }`}
                    >
                      {sp.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  aria-pressed={config.showClock}
                  onClick={() =>
                    onChangeConfig({...config, showClock: !config.showClock})
                  }
                  className={`px-2.5 py-1 rounded-md border text-[11px] font-semibold cursor-pointer transition-colors ${
                    config.showClock
                      ? 'bg-[#007A33]/10 border-[#007A33] text-[#005E27]'
                      : 'bg-white border-[#D4C9B4] text-[#5C5141]'
                  }`}
                >
                  Clock: {config.showClock ? 'On' : 'Off'}
                </button>
                <button
                  type="button"
                  aria-pressed={config.showHint}
                  onClick={() =>
                    onChangeConfig({...config, showHint: !config.showHint})
                  }
                  className={`px-2.5 py-1 rounded-md border text-[11px] font-semibold cursor-pointer transition-colors ${
                    config.showHint
                      ? 'bg-[#007A33]/10 border-[#007A33] text-[#005E27]'
                      : 'bg-white border-[#D4C9B4] text-[#5C5141]'
                  }`}
                >
                  Exit Hint: {config.showHint ? 'On' : 'Off'}
                </button>
              </div>
            </div>
          </section>

          {/* Exit Settings */}
          <section className="rounded-xl border border-[#E2D9C7] bg-white/80 p-3.5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="inline-flex items-center gap-1.5 font-bold text-[#1F1B16]">
                <LogOut className="w-3.5 h-3.5 text-[#007A33]" />
                <span>Exit Settings</span>
              </div>
              <span className="text-[10.5px] text-[#6B5F4E]">
                Close button always works
              </span>
            </div>

            {/* Quick Exit Triggers */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                aria-pressed={config.exitOnMove}
                onClick={() =>
                  onChangeConfig({...config, exitOnMove: !config.exitOnMove})
                }
                className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-semibold cursor-pointer transition-colors ${
                  config.exitOnMove
                    ? 'bg-[#007A33] text-white border-[#005E27]'
                    : 'bg-white text-[#4A4033] border-[#D4C9B4] hover:bg-[#EFE8D8]'
                }`}
              >
                Mouse Move: {config.exitOnMove ? 'On' : 'Off'}
              </button>
              <button
                type="button"
                aria-pressed={config.exitOnScroll}
                onClick={() =>
                  onChangeConfig({...config, exitOnScroll: !config.exitOnScroll})
                }
                className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-semibold cursor-pointer transition-colors ${
                  config.exitOnScroll
                    ? 'bg-[#007A33] text-white border-[#005E27]'
                    : 'bg-white text-[#4A4033] border-[#D4C9B4] hover:bg-[#EFE8D8]'
                }`}
              >
                Scroll Wheel: {config.exitOnScroll ? 'On' : 'Off'}
              </button>
              <button
                type="button"
                aria-pressed={config.exitFadeOut}
                onClick={() =>
                  onChangeConfig({...config, exitFadeOut: !config.exitFadeOut})
                }
                className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-semibold cursor-pointer transition-colors ${
                  config.exitFadeOut
                    ? 'bg-[#007A33]/10 border-[#007A33] text-[#005E27]'
                    : 'bg-white text-[#4A4033] border-[#D4C9B4] hover:bg-[#EFE8D8]'
                }`}
              >
                Fade-Out Exit: {config.exitFadeOut ? 'On' : 'Off'}
              </button>
            </div>

            {/* Mouse Move Sensitivity */}
            {config.exitOnMove && (
              <div className="space-y-1">
                <div className="text-[11px] font-semibold text-[#4A4033]">
                  Mouse Move Sensitivity
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                  {SCREENSAVER_MOVE_SENSITIVITY_OPTIONS.map((opt) => {
                    const active = config.exitMoveThreshold === opt.px;
                    return (
                      <button
                        key={opt.px}
                        type="button"
                        aria-pressed={active}
                        onClick={() =>
                          onChangeConfig({...config, exitMoveThreshold: opt.px})
                        }
                        className={`px-2 py-1.5 rounded-lg border text-[11px] font-semibold cursor-pointer transition-colors whitespace-nowrap ${
                          active
                            ? 'bg-[#007A33] text-white border-[#005E27]'
                            : 'bg-white text-[#3D352A] border-[#D4C9B4] hover:bg-[#EFE8D8]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Click & Keyboard Exit Modes */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-0.5">
              <div className="space-y-1">
                <span className="block text-[11px] font-semibold text-[#4A4033]">
                  Click / Tap to Exit
                </span>
                <div className="inline-flex w-full rounded-lg bg-[#EFE8D8] p-0.5 border border-[#DDD3BE]">
                  {(
                    [
                      {id: 'single', label: 'Single'},
                      {id: 'double', label: 'Double'},
                      {id: 'off', label: 'Off'},
                    ] as {id: ScreensaverClickExitMode; label: string}[]
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      aria-pressed={config.exitOnClick === opt.id}
                      onClick={() =>
                        onChangeConfig({...config, exitOnClick: opt.id})
                      }
                      className={`flex-1 px-2 py-1 rounded-md text-[11px] font-semibold cursor-pointer transition-colors whitespace-nowrap ${
                        config.exitOnClick === opt.id
                          ? 'bg-white text-[#007A33] shadow-2xs'
                          : 'text-[#5C5141] hover:text-[#1F1B16]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1">
                <span className="block text-[11px] font-semibold text-[#4A4033]">
                  Keyboard to Exit
                </span>
                <div className="inline-flex w-full rounded-lg bg-[#EFE8D8] p-0.5 border border-[#DDD3BE]">
                  {(
                    [
                      {id: 'any', label: 'Any Key'},
                      {id: 'esc', label: 'Esc Only'},
                      {id: 'off', label: 'Off'},
                    ] as {id: ScreensaverKeyExitMode; label: string}[]
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      aria-pressed={config.exitOnKey === opt.id}
                      onClick={() =>
                        onChangeConfig({...config, exitOnKey: opt.id})
                      }
                      className={`flex-1 px-2 py-1 rounded-md text-[11px] font-semibold cursor-pointer transition-colors whitespace-nowrap ${
                        config.exitOnKey === opt.id
                          ? 'bg-white text-[#007A33] shadow-2xs'
                          : 'text-[#5C5141] hover:text-[#1F1B16]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Grace Delay */}
            <div className="space-y-1 pt-0.5">
              <div className="text-[11px] font-semibold text-[#4A4033]">
                Startup Grace Delay
              </div>
              <div className="grid grid-cols-4 gap-1.5">
                {SCREENSAVER_EXIT_GRACE_OPTIONS.map((opt) => {
                  const active = config.exitGraceMs === opt.ms;
                  return (
                    <button
                      key={opt.ms}
                      type="button"
                      aria-pressed={active}
                      onClick={() =>
                        onChangeConfig({...config, exitGraceMs: opt.ms})
                      }
                      className={`px-2 py-1.5 rounded-lg border text-[11px] font-semibold cursor-pointer transition-colors whitespace-nowrap ${
                        active
                          ? 'bg-[#007A33] text-white border-[#005E27]'
                          : 'bg-white text-[#3D352A] border-[#D4C9B4] hover:bg-[#EFE8D8]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </section>

          {/* Scrolling Marquee Text & Inspirational Quotes */}
          <section className="rounded-xl border border-[#E2D9C7] bg-white/80 p-3.5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="inline-flex items-center gap-1.5 font-bold text-[#1F1B16]">
                <Type className="w-3.5 h-3.5 text-[#007A33]" />
                <span>Scrolling Marquee Text &amp; Quotes</span>
              </div>
              <button
                type="button"
                aria-pressed={config.marqueeEnabled}
                onClick={() =>
                  onChangeConfig({
                    ...config,
                    marqueeEnabled: !config.marqueeEnabled,
                  })
                }
                className={`px-3 py-1 rounded-lg text-[11px] font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                  config.marqueeEnabled
                    ? 'bg-[#007A33] text-white border-[#005E27]'
                    : 'bg-white text-[#4A4033] border-[#CFC3AC] hover:bg-[#EFE8D8]'
                }`}
              >
                {config.marqueeEnabled ? 'On' : 'Off'}
              </button>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-[11px]">
                <label
                  htmlFor="screensaver-marquee-input"
                  className="font-semibold text-[#4A4033]"
                >
                  Custom Message or Quote
                </label>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[10px] text-[#6B5F4E] tabular-nums">
                    {config.marqueeText.length}/240
                  </span>
                  {config.marqueeText.length > 0 && (
                    <button
                      type="button"
                      onClick={() => onChangeConfig({...config, marqueeText: ''})}
                      className="text-[10.5px] font-semibold text-[#6B5F4E] hover:text-[#1F1B16] cursor-pointer"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>
              <textarea
                id="screensaver-marquee-input"
                rows={2}
                maxLength={240}
                value={config.marqueeText}
                placeholder="Type an inspirational quote, greeting, or studio sign-off..."
                onChange={(e) =>
                  onChangeConfig({
                    ...config,
                    marqueeText: e.target.value,
                    marqueeEnabled:
                      e.target.value.trim().length > 0
                        ? true
                        : config.marqueeEnabled,
                  })
                }
                className="w-full rounded-lg border border-[#D4C9B4] bg-white px-2.5 py-2 text-xs text-[#1F1B16] focus:outline-none focus:ring-2 focus:ring-[#007A33]/35 focus:border-[#007A33] resize-none"
              />
            </div>

            {/* Live mini ticker preview */}
            {config.marqueeText.trim().length > 0 &&
              (() => {
                const colorAppearance = getMarqueeColorAppearance(config, true);
                const speedMeta = getMarqueeSpeedMeta(
                  config.marqueeSpeedPct,
                  config.marqueeSpeed
                );
                const isBounceY = config.marqueeDirection === 'bounce-y';
                const previewAnimClass = isBounceY
                  ? 'animate-screensaver-marquee-preview-bounce-y'
                  : config.marqueeDirection === 'ltr'
                    ? 'animate-screensaver-marquee-preview-ltr'
                    : 'animate-screensaver-marquee-preview-rtl';
                const previewDurationClass = isBounceY
                  ? speedMeta.previewBounceDurationClass
                  : speedMeta.previewDurationClass;
                return (
                  <div
                    className={`overflow-hidden rounded-lg bg-[#12101A] border border-black/15 px-2 ${
                      isBounceY
                        ? 'h-16 flex items-center justify-center'
                        : 'py-2'
                    }`}
                  >
                    <div
                      key={`${config.marqueeDirection}-${speedMeta.pct}`}
                      style={colorAppearance.style}
                      className={`${previewAnimClass} ${previewDurationClass} ${
                        isBounceY
                          ? 'text-center truncate max-w-full'
                          : 'inline-block whitespace-nowrap'
                      } ${getMarqueeFontClass(config.marqueeFont)} font-bold ${
                        getMarqueeSizeClasses(
                          config.marqueeFontSizePx,
                          config.marqueeFont
                        ).previewClass
                      } ${colorAppearance.className}`}
                    >
                      {config.marqueeText.replace(/\s+/g, ' ').trim()}
                    </div>
                  </div>
                );
              })()}

            {/* Quick Quote Presets */}
            <div className="space-y-1">
              <span className="block text-[11px] font-semibold text-[#4A4033]">
                Quick Inspirational Quotes
              </span>
              <div className="flex flex-wrap gap-1.5">
                {SCREENSAVER_QUOTE_PRESETS.map((quote) => {
                  const active = config.marqueeText.trim() === quote;
                  return (
                    <button
                      key={quote}
                      type="button"
                      onClick={() =>
                        onChangeConfig({
                          ...config,
                          marqueeText: quote,
                          marqueeEnabled: true,
                        })
                      }
                      className={`px-2 py-1 rounded-md border text-[10.5px] font-medium text-left transition-colors cursor-pointer max-w-full truncate ${
                        active
                          ? 'bg-[#EAF7ED] border-[#007A33] text-[#005E27]'
                          : 'bg-[#FCF9F2] border-[#D4C9B4] text-[#4A4033] hover:bg-[#EFE8D8]'
                      }`}
                    >
                      {quote}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Marquee Appearance Controls */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-0.5">
              {/* Scroll Direction */}
              <div className="space-y-1 sm:col-span-2">
                <span className="block text-[11px] font-semibold text-[#4A4033]">
                  Scroll Direction
                </span>
                <div className="grid grid-cols-3 gap-1.5 rounded-lg bg-[#EFE8D8] p-1 border border-[#DDD3BE]">
                  {(
                    [
                      {
                        id: 'rtl',
                        label: 'Right → Left',
                        icon: ArrowLeft,
                      },
                      {
                        id: 'ltr',
                        label: 'Left → Right',
                        icon: ArrowRight,
                      },
                      {
                        id: 'bounce-y',
                        label: 'Vertical Bounce',
                        icon: ArrowUpDown,
                      },
                    ] as {
                      id: ScreensaverMarqueeDirection;
                      label: string;
                      icon: React.ComponentType<{className?: string}>;
                    }[]
                  ).map((opt) => {
                    const Icon = opt.icon;
                    const active = config.marqueeDirection === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() =>
                          onChangeConfig({...config, marqueeDirection: opt.id})
                        }
                        className={`inline-flex items-center justify-center gap-1.5 px-2 py-1.5 rounded-md text-[10.5px] font-semibold cursor-pointer transition-colors whitespace-nowrap ${
                          active
                            ? 'bg-white text-[#007A33] shadow-2xs'
                            : 'text-[#5C5141] hover:text-[#1F1B16]'
                        }`}
                      >
                        <Icon className="w-3 h-3 shrink-0" />
                        <span>{opt.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-1 sm:col-span-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold text-[#4A4033]">
                    Vertical Position
                  </span>
                  {config.marqueeDirection === 'bounce-y' && (
                    <span className="text-[10px] text-[#6B5F4E]">
                      Vertical bounce floats across full height
                    </span>
                  )}
                </div>
                <div
                  className={`inline-flex w-full rounded-lg bg-[#EFE8D8] p-0.5 border border-[#DDD3BE] ${
                    config.marqueeDirection === 'bounce-y' ? 'opacity-50' : ''
                  }`}
                >
                  {(
                    [
                      {id: 'top', label: 'Top'},
                      {id: 'center', label: 'Center'},
                      {id: 'bottom', label: 'Bottom'},
                    ] as {id: ScreensaverMarqueePosition; label: string}[]
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={config.marqueeDirection === 'bounce-y'}
                      aria-pressed={config.marqueePosition === opt.id}
                      onClick={() =>
                        onChangeConfig({...config, marqueePosition: opt.id})
                      }
                      className={`flex-1 px-2 py-1 rounded-md text-[11px] font-semibold transition-colors ${
                        config.marqueeDirection === 'bounce-y'
                          ? 'cursor-not-allowed text-[#7A6D5A]'
                          : 'cursor-pointer'
                      } ${
                        config.marqueePosition === opt.id
                          ? 'bg-white text-[#007A33] shadow-2xs'
                          : 'text-[#5C5141] hover:text-[#1F1B16]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Granular Animation Speed Slider + Quick Step Buttons */}
              {(() => {
                const speedIdx = getMarqueeSpeedIndex(
                  getMarqueeSpeedMeta(
                    config.marqueeSpeedPct,
                    config.marqueeSpeed
                  ).pct
                );
                const currentSpeedMeta = MARQUEE_SPEED_OPTIONS[speedIdx];
                return (
                  <div className="space-y-1.5 sm:col-span-2">
                    <div className="flex items-center justify-between gap-2">
                      <label
                        htmlFor="screensaver-marquee-speed-slider"
                        className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#4A4033]"
                      >
                        <Gauge className="w-3.5 h-3.5 text-[#007A33]" />
                        <span>Animation Speed</span>
                      </label>
                      <span className="px-1.5 py-0.5 rounded bg-[#EFE8D8] border border-[#DDD3BE] font-mono text-[10.5px] font-bold text-[#005E27] tabular-nums">
                        {currentSpeedMeta.factorLabel} · {currentSpeedMeta.label}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        aria-label="Slower marquee animation"
                        disabled={speedIdx <= 0}
                        onClick={() => {
                          const nextOpt =
                            MARQUEE_SPEED_OPTIONS[Math.max(0, speedIdx - 1)];
                          onChangeConfig({
                            ...config,
                            marqueeSpeedPct: nextOpt.pct,
                            marqueeSpeed: nextOpt.legacySpeed,
                          });
                        }}
                        className="px-2 py-1 rounded-md border border-[#D4C9B4] bg-white hover:bg-[#EFE8D8] disabled:opacity-40 disabled:pointer-events-none text-[11px] font-bold text-[#3D352A] cursor-pointer"
                      >
                        Slower
                      </button>
                      <input
                        id="screensaver-marquee-speed-slider"
                        type="range"
                        min={0}
                        max={MARQUEE_SPEED_OPTIONS.length - 1}
                        step={1}
                        value={speedIdx}
                        onChange={(e) => {
                          const nextOpt =
                            MARQUEE_SPEED_OPTIONS[Number(e.target.value)];
                          onChangeConfig({
                            ...config,
                            marqueeSpeedPct: nextOpt.pct,
                            marqueeSpeed: nextOpt.legacySpeed,
                          });
                        }}
                        aria-label="Marquee animation speed"
                        className="flex-1 accent-[#007A33] cursor-pointer"
                      />
                      <button
                        type="button"
                        aria-label="Faster marquee animation"
                        disabled={speedIdx >= MARQUEE_SPEED_OPTIONS.length - 1}
                        onClick={() => {
                          const nextOpt =
                            MARQUEE_SPEED_OPTIONS[
                              Math.min(
                                MARQUEE_SPEED_OPTIONS.length - 1,
                                speedIdx + 1
                              )
                            ];
                          onChangeConfig({
                            ...config,
                            marqueeSpeedPct: nextOpt.pct,
                            marqueeSpeed: nextOpt.legacySpeed,
                          });
                        }}
                        className="px-2 py-1 rounded-md border border-[#D4C9B4] bg-white hover:bg-[#EFE8D8] disabled:opacity-40 disabled:pointer-events-none text-[11px] font-bold text-[#3D352A] cursor-pointer"
                      >
                        Faster
                      </button>
                    </div>
                    <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
                      {MARQUEE_SPEED_OPTIONS.map((opt) => {
                        const active = currentSpeedMeta.pct === opt.pct;
                        return (
                          <button
                            key={opt.pct}
                            type="button"
                            aria-pressed={active}
                            onClick={() =>
                              onChangeConfig({
                                ...config,
                                marqueeSpeedPct: opt.pct,
                                marqueeSpeed: opt.legacySpeed,
                              })
                            }
                            className={`px-1.5 py-1 rounded-md border text-[10.5px] font-semibold cursor-pointer transition-colors whitespace-nowrap ${
                              active
                                ? 'bg-[#007A33] text-white border-[#005E27]'
                                : 'bg-white text-[#3D352A] border-[#D4C9B4] hover:bg-[#EFE8D8]'
                            }`}
                          >
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })()}

              <div className="space-y-1 sm:col-span-2">
                <span className="block text-[11px] font-semibold text-[#4A4033]">
                  Text Style
                </span>
                <div className="inline-flex w-full rounded-lg bg-[#EFE8D8] p-0.5 border border-[#DDD3BE]">
                  {(
                    [
                      {id: 'banner', label: 'Banner'},
                      {id: 'classic', label: 'Plain'},
                      {id: 'glow', label: 'Glow'},
                      {id: 'rainbow', label: 'Rainbow'},
                    ] as {id: ScreensaverMarqueeStyle; label: string}[]
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      aria-pressed={config.marqueeStyle === opt.id}
                      onClick={() =>
                        onChangeConfig({
                          ...config,
                          marqueeStyle: opt.id,
                          ...(opt.id === 'rainbow' ? {marqueeColorMode: 'theme'} : {}),
                        })
                      }
                      className={`flex-1 px-1.5 py-1 rounded-md text-[10.5px] font-semibold cursor-pointer transition-colors whitespace-nowrap ${
                        config.marqueeStyle === opt.id
                          ? 'bg-white text-[#007A33] shadow-2xs'
                          : 'text-[#5C5141] hover:text-[#1F1B16]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Font Size Slider + Quick Size Steps */}
              <div className="space-y-1.5 sm:col-span-2">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="screensaver-marquee-size-slider"
                    className="text-[11px] font-semibold text-[#4A4033]"
                  >
                    Font Size
                  </label>
                  <span className="px-1.5 py-0.5 rounded bg-[#EFE8D8] border border-[#DDD3BE] font-mono text-[10.5px] font-bold text-[#005E27] tabular-nums">
                    {config.marqueeFontSizePx}px
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    aria-label="Decrease marquee font size"
                    disabled={getMarqueeSizeIndex(config.marqueeFontSizePx) <= 0}
                    onClick={() => {
                      const prevIdx = Math.max(
                        0,
                        getMarqueeSizeIndex(config.marqueeFontSizePx) - 1
                      );
                      const nextPx = MARQUEE_FONT_SIZE_OPTIONS[prevIdx].px;
                      onChangeConfig({
                        ...config,
                        marqueeFontSizePx: nextPx,
                        marqueeSize:
                          nextPx <= 20 ? 'sm' : nextPx >= 40 ? 'lg' : 'md',
                      });
                    }}
                    className="px-2 py-1 rounded-md border border-[#D4C9B4] bg-white hover:bg-[#EFE8D8] disabled:opacity-40 disabled:pointer-events-none text-[11px] font-bold text-[#3D352A] cursor-pointer"
                  >
                    A-
                  </button>
                  <input
                    id="screensaver-marquee-size-slider"
                    type="range"
                    min={0}
                    max={MARQUEE_FONT_SIZE_OPTIONS.length - 1}
                    step={1}
                    value={getMarqueeSizeIndex(config.marqueeFontSizePx)}
                    onChange={(e) => {
                      const idx = Number(e.target.value);
                      const nextPx = MARQUEE_FONT_SIZE_OPTIONS[idx].px;
                      onChangeConfig({
                        ...config,
                        marqueeFontSizePx: nextPx,
                        marqueeSize:
                          nextPx <= 20 ? 'sm' : nextPx >= 40 ? 'lg' : 'md',
                      });
                    }}
                    aria-label="Marquee quote font size"
                    className="flex-1 accent-[#007A33] cursor-pointer"
                  />
                  <button
                    type="button"
                    aria-label="Increase marquee font size"
                    disabled={
                      getMarqueeSizeIndex(config.marqueeFontSizePx) >=
                      MARQUEE_FONT_SIZE_OPTIONS.length - 1
                    }
                    onClick={() => {
                      const nextIdx = Math.min(
                        MARQUEE_FONT_SIZE_OPTIONS.length - 1,
                        getMarqueeSizeIndex(config.marqueeFontSizePx) + 1
                      );
                      const nextPx = MARQUEE_FONT_SIZE_OPTIONS[nextIdx].px;
                      onChangeConfig({
                        ...config,
                        marqueeFontSizePx: nextPx,
                        marqueeSize:
                          nextPx <= 20 ? 'sm' : nextPx >= 40 ? 'lg' : 'md',
                      });
                    }}
                    className="px-2 py-1 rounded-md border border-[#D4C9B4] bg-white hover:bg-[#EFE8D8] disabled:opacity-40 disabled:pointer-events-none text-[11px] font-bold text-[#3D352A] cursor-pointer"
                  >
                    A+
                  </button>
                </div>
                <div className="grid grid-cols-5 gap-1.5">
                  {[
                    {px: 20, label: 'Small'},
                    {px: 28, label: 'Medium'},
                    {px: 40, label: 'Large'},
                    {px: 56, label: 'XL'},
                    {px: 72, label: 'Jumbo'},
                  ].map((opt) => {
                    const active = config.marqueeFontSizePx === opt.px;
                    return (
                      <button
                        key={opt.px}
                        type="button"
                        aria-pressed={active}
                        onClick={() =>
                          onChangeConfig({
                            ...config,
                            marqueeFontSizePx: opt.px,
                            marqueeSize:
                              opt.px <= 20 ? 'sm' : opt.px >= 40 ? 'lg' : 'md',
                          })
                        }
                        className={`px-1.5 py-1 rounded-md border text-[10.5px] font-semibold cursor-pointer transition-colors whitespace-nowrap ${
                          active
                            ? 'bg-[#007A33] text-white border-[#005E27]'
                            : 'bg-white text-[#3D352A] border-[#D4C9B4] hover:bg-[#EFE8D8]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Marquee Font Style Selector */}
            <div className="space-y-1 pt-0.5">
              <span className="block text-[11px] font-semibold text-[#4A4033]">
                Font Style
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                {(
                  [
                    {id: 'serif', label: 'Studio Serif', sample: 'Aa'},
                    {id: 'pixel', label: 'Classic Pixelated', sample: 'Aa'},
                    {id: 'arcade', label: 'Retro Arcade', sample: 'AA'},
                    {id: 'handwritten', label: 'Handwritten', sample: 'Aa'},
                  ] as {id: ScreensaverMarqueeFont; label: string; sample: string}[]
                ).map((opt) => {
                  const active = config.marqueeFont === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() =>
                        onChangeConfig({...config, marqueeFont: opt.id})
                      }
                      className={`flex items-center justify-center gap-1.5 px-2 py-1.5 rounded-lg border text-[11px] font-semibold cursor-pointer transition-colors whitespace-nowrap ${
                        active
                          ? 'bg-[#007A33] text-white border-[#005E27]'
                          : 'bg-white text-[#3D352A] border-[#D4C9B4] hover:bg-[#EFE8D8]'
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`${getMarqueeFontClass(opt.id)} ${
                          opt.id === 'arcade'
                            ? 'text-[9px]'
                            : opt.id === 'handwritten'
                              ? 'text-sm leading-none'
                              : 'text-xs'
                        }`}
                      >
                        {opt.sample}
                      </span>
                      <span>{opt.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Marquee Text Color & Gradient Presets */}
            <div className="space-y-2 pt-0.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] font-semibold text-[#4A4033]">
                  Text Color &amp; Gradients
                </span>
                <div className="inline-flex rounded-lg bg-[#EFE8D8] p-0.5 border border-[#DDD3BE]">
                  {(
                    [
                      {id: 'theme', label: 'Auto'},
                      {id: 'solid', label: 'Custom Color'},
                      {id: 'gradient', label: 'Gradient'},
                    ] as {id: ScreensaverMarqueeColorMode; label: string}[]
                  ).map((mode) => (
                    <button
                      key={mode.id}
                      type="button"
                      aria-pressed={config.marqueeColorMode === mode.id}
                      onClick={() =>
                        onChangeConfig({
                          ...config,
                          marqueeColorMode: mode.id,
                        })
                      }
                      className={`px-2 py-0.5 rounded-md text-[10.5px] font-semibold cursor-pointer transition-colors whitespace-nowrap ${
                        config.marqueeColorMode === mode.id
                          ? 'bg-white text-[#007A33] shadow-2xs'
                          : 'text-[#5C5141] hover:text-[#1F1B16]'
                      }`}
                    >
                      {mode.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Solid Custom Color Picker + Quick Color Chips */}
              <div className="flex flex-wrap items-center gap-1.5 rounded-lg border border-[#E2D9C7] bg-[#FCF9F2] p-2">
                <label
                  htmlFor="screensaver-marquee-color-input"
                  className="inline-flex items-center gap-1.5 px-2 py-1 rounded-md border border-[#D4C9B4] bg-white hover:bg-[#EFE8D8] cursor-pointer text-[10.5px] font-semibold text-[#3D352A]"
                >
                  <input
                    id="screensaver-marquee-color-input"
                    type="color"
                    value={config.marqueeCustomColor}
                    onChange={(e) =>
                      onChangeConfig({
                        ...config,
                        marqueeColorMode: 'solid',
                        marqueeCustomColor: e.target.value.toUpperCase(),
                      })
                    }
                    aria-label="Pick custom marquee text color"
                    className="w-4 h-4 rounded border border-black/15 cursor-pointer bg-transparent p-0"
                  />
                  <span className="font-mono text-[10px]">
                    {config.marqueeCustomColor}
                  </span>
                </label>

                {MARQUEE_SOLID_COLOR_PRESETS.map((c) => {
                  const selected =
                    config.marqueeColorMode === 'solid' &&
                    config.marqueeCustomColor.toUpperCase() === c.hex.toUpperCase();
                  return (
                    <button
                      key={c.hex}
                      type="button"
                      title={c.label}
                      aria-label={`Use ${c.label} marquee text`}
                      aria-pressed={selected}
                      onClick={() =>
                        onChangeConfig({
                          ...config,
                          marqueeColorMode: 'solid',
                          marqueeCustomColor: c.hex,
                        })
                      }
                      style={{backgroundColor: c.hex}}
                      className={`w-6 h-6 rounded-md border transition-transform cursor-pointer ${
                        selected
                          ? 'border-[#007A33] ring-2 ring-[#007A33]/40 scale-110'
                          : 'border-black/20 hover:scale-105'
                      }`}
                    />
                  );
                })}
              </div>

              {/* Gradient Presets */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                {MARQUEE_GRADIENT_PRESETS.map((grad) => {
                  const active =
                    config.marqueeColorMode === 'gradient' &&
                    config.marqueeGradientPreset === grad.id;
                  return (
                    <button
                      key={grad.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() =>
                        onChangeConfig({
                          ...config,
                          marqueeColorMode: 'gradient',
                          marqueeGradientPreset: grad.id,
                        })
                      }
                      className={`flex items-center gap-1.5 px-2 py-1.5 rounded-lg border text-[10.5px] font-semibold cursor-pointer transition-colors whitespace-nowrap ${
                        active
                          ? 'bg-[#EAF7ED] border-[#007A33] text-[#005E27] ring-1 ring-[#007A33]/35'
                          : 'bg-white border-[#D4C9B4] text-[#3D352A] hover:bg-[#EFE8D8]'
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className="w-4 h-4 rounded border border-black/15 shrink-0"
                        style={{backgroundImage: grad.swatch}}
                      />
                      <span className="truncate">{grad.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </section>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between gap-2 px-5 py-3 border-t border-[#EAE1D0] bg-[#F5F0E6]">
          <button
            type="button"
            onClick={() => onChangeConfig(DEFAULT_SCREENSAVER_CONFIG)}
            className="px-3 py-1.5 rounded-lg text-xs font-semibold text-[#5C5141] hover:bg-[#EAE2D3] transition-colors cursor-pointer"
          >
            Reset Defaults
          </button>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onClose();
                onPreviewNow();
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-[#FFE66D] hover:bg-[#FFD43B] border border-[#D4A700] text-[#1F1B16] transition-colors cursor-pointer whitespace-nowrap"
            >
              <Play className="w-3.5 h-3.5" />
              <span>Preview Now</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-1.5 rounded-lg text-xs font-semibold bg-[#007A33] hover:bg-[#006329] text-white transition-colors cursor-pointer shadow-xs"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
