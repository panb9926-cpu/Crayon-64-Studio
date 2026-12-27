import React, {useEffect, useMemo, useRef, useState} from 'react';
import {FastForward, Pause, Play, Sparkles, X} from 'lucide-react';
import {
  isVideoGameStyleId,
  renderVideoGameScreensaverScene,
  VIDEO_GAME_SCREENSAVER_STYLES,
  VIDEO_GAME_STYLE_IDS,
  type VideoGameStyleId,
} from './screensaverVideoGameScenes';
import {
  isScrollingPatternStyleId,
  renderScrollingPatternScreensaverScene,
  SCROLLING_PATTERN_SCREENSAVER_STYLES,
  SCROLLING_PATTERN_STYLE_IDS,
  type ScrollingPatternStyleId,
} from './screensaverScrollingPatterns';
import {
  getSolidColorHex,
  isLightHexColor,
  isSolidColorStyleId,
  renderSolidColorScreensaverScene,
  SOLID_COLOR_SCREENSAVER_STYLES,
  SOLID_COLOR_STYLE_IDS,
  type SolidColorStyleId,
} from './screensaverSolidColorScenes';
import {
  EXTRA_BOUNCE_SCREENSAVER_STYLES,
  EXTRA_BOUNCE_STYLE_IDS,
  isExtraBounceStyleId,
  renderExtraBounceScreensaverScene,
  type ExtraBounceStyleId,
} from './screensaverExtraBounceScenes';
import {
  EXTRA_LIBRARY_SCREENSAVER_STYLES,
  EXTRA_LIBRARY_STYLE_IDS,
  isExtraLibraryStyleId,
  renderExtraLibraryScreensaverScene,
  type ExtraLibraryStyleId,
} from './screensaverExtraLibraryScenes';

export type ScreensaverStyleId =
  | 'cycle'
  | 'floating-crayons'
  | 'crayon-aurora'
  | 'fairy-sparkles'
  | 'kaleidoscope'
  | 'bouncing-palette'
  | 'starfield-warp'
  | 'cosmic-starfield'
  | 'blue-waves'
  | 'blue-stripes'
  | 'blue-chevron'
  | 'blue-hex-grid'
  | 'blue-polka-scroll'
  | 'rainbow-stripes'
  | 'rainbow-waves'
  | 'rainbow-chevron'
  | 'rainbow-checker'
  | 'rainbow-rings'
  | 'rainbow-diamonds'
  | 'rainbow-tunnel'
  | 'anime-sakura'
  | 'anime-speedlines'
  | 'anime-rain'
  | 'anime-fireflies'
  | 'anime-lanterns'
  | 'anime-torii'
  | 'anime-kaleido-magic'
  | 'anime-cyber-grid'
  | 'anime-clouds'
  | 'anime-shooting-stars'
  | 'bounce-dvd-logo'
  | 'bounce-rubber-balls'
  | 'bounce-crayon-box'
  | 'bounce-hearts'
  | 'bounce-stars'
  | 'bounce-diamonds'
  | 'bounce-slime'
  | 'bounce-beach-balls'
  | 'bounce-basketball'
  | 'bounce-music-notes'
  | 'bounce-butterflies'
  | 'bounce-pixel-blocks'
  | 'bounce-moons'
  | 'bounce-clouds'
  | 'bounce-origami'
  | 'bounce-candy'
  | 'bounce-dice'
  | 'bounce-lantern-orbs'
  | 'bounce-smiley'
  | 'bounce-hex-gems'
  | 'canvas-spotlight'
  | VideoGameStyleId
  | ScrollingPatternStyleId
  | SolidColorStyleId
  | ExtraBounceStyleId
  | ExtraLibraryStyleId
  | 'artwork-drift';

export type ScreensaverSpeed = 'gentle' | 'normal' | 'lively';
export type ScreensaverClickExitMode = 'single' | 'double' | 'off';
export type ScreensaverKeyExitMode = 'any' | 'esc' | 'off';
export type ScreensaverMarqueePosition = 'top' | 'center' | 'bottom';
export type ScreensaverMarqueeSpeed = 'slow' | 'normal' | 'fast';
export type ScreensaverMarqueeDirection = 'rtl' | 'ltr' | 'bounce-y';
export type ScreensaverMarqueeSize = 'sm' | 'md' | 'lg';
export type ScreensaverMarqueeStyle = 'banner' | 'classic' | 'glow' | 'rainbow';
export type ScreensaverMarqueeFont = 'serif' | 'pixel' | 'arcade' | 'handwritten';

export const MARQUEE_SPEED_OPTIONS = [
  {
    pct: 50,
    factorLabel: '0.5×',
    label: 'Crawl',
    legacySpeed: 'slow' as ScreensaverMarqueeSpeed,
    overlayDurationClass: '[animation-duration:36s]',
    bounceDurationClass: '[animation-duration:13s]',
    previewDurationClass: '[animation-duration:22s]',
    previewBounceDurationClass: '[animation-duration:5.5s]',
  },
  {
    pct: 70,
    factorLabel: '0.7×',
    label: 'Slow',
    legacySpeed: 'slow' as ScreensaverMarqueeSpeed,
    overlayDurationClass: '[animation-duration:26s]',
    bounceDurationClass: '[animation-duration:9.5s]',
    previewDurationClass: '[animation-duration:16s]',
    previewBounceDurationClass: '[animation-duration:4.2s]',
  },
  {
    pct: 100,
    factorLabel: '1.0×',
    label: 'Normal',
    legacySpeed: 'normal' as ScreensaverMarqueeSpeed,
    overlayDurationClass: '[animation-duration:18s]',
    bounceDurationClass: '[animation-duration:7s]',
    previewDurationClass: '[animation-duration:11s]',
    previewBounceDurationClass: '[animation-duration:3.2s]',
  },
  {
    pct: 135,
    factorLabel: '1.4×',
    label: 'Brisk',
    legacySpeed: 'normal' as ScreensaverMarqueeSpeed,
    overlayDurationClass: '[animation-duration:13s]',
    bounceDurationClass: '[animation-duration:5s]',
    previewDurationClass: '[animation-duration:8s]',
    previewBounceDurationClass: '[animation-duration:2.4s]',
  },
  {
    pct: 175,
    factorLabel: '1.8×',
    label: 'Fast',
    legacySpeed: 'fast' as ScreensaverMarqueeSpeed,
    overlayDurationClass: '[animation-duration:10s]',
    bounceDurationClass: '[animation-duration:3.8s]',
    previewDurationClass: '[animation-duration:6s]',
    previewBounceDurationClass: '[animation-duration:1.8s]',
  },
  {
    pct: 225,
    factorLabel: '2.3×',
    label: 'Zoom',
    legacySpeed: 'fast' as ScreensaverMarqueeSpeed,
    overlayDurationClass: '[animation-duration:7.5s]',
    bounceDurationClass: '[animation-duration:2.6s]',
    previewDurationClass: '[animation-duration:4.5s]',
    previewBounceDurationClass: '[animation-duration:1.3s]',
  },
] as const;

export function getMarqueeSpeedIndex(speedPct: number): number {
  let bestIdx = 2; // 100% default
  let bestDiff = Infinity;
  for (let i = 0; i < MARQUEE_SPEED_OPTIONS.length; i++) {
    const diff = Math.abs(MARQUEE_SPEED_OPTIONS[i].pct - speedPct);
    if (diff < bestDiff) {
      bestDiff = diff;
      bestIdx = i;
    }
  }
  return bestIdx;
}

export function getMarqueeSpeedMeta(
  speedPct?: number,
  legacySpeed: ScreensaverMarqueeSpeed = 'normal'
) {
  if (typeof speedPct === 'number' && Number.isFinite(speedPct)) {
    return MARQUEE_SPEED_OPTIONS[getMarqueeSpeedIndex(speedPct)];
  }
  const fallbackPct =
    legacySpeed === 'slow' ? 70 : legacySpeed === 'fast' ? 175 : 100;
  return MARQUEE_SPEED_OPTIONS[getMarqueeSpeedIndex(fallbackPct)];
}

export function getMarqueeFontClass(font: ScreensaverMarqueeFont): string {
  switch (font) {
    case 'pixel':
      return 'font-marquee-pixel';
    case 'arcade':
      return 'font-marquee-arcade';
    case 'handwritten':
      return 'font-marquee-handwritten';
    default:
      return 'font-marquee-serif';
  }
}

export const MARQUEE_FONT_SIZE_OPTIONS = [
  {px: 16, label: 'XS', textClass: 'text-sm sm:text-[16px]', previewClass: 'text-[10px]'},
  {px: 20, label: 'S', textClass: 'text-base sm:text-[20px]', previewClass: 'text-[11px]'},
  {px: 24, label: 'M-', textClass: 'text-lg sm:text-[24px]', previewClass: 'text-xs'},
  {px: 28, label: 'M', textClass: 'text-xl sm:text-[28px]', previewClass: 'text-[13px]'},
  {px: 34, label: 'M+', textClass: 'text-2xl sm:text-[34px]', previewClass: 'text-sm'},
  {px: 40, label: 'L', textClass: 'text-2xl sm:text-[40px]', previewClass: 'text-[15px]'},
  {px: 48, label: 'XL', textClass: 'text-3xl sm:text-[48px]', previewClass: 'text-base'},
  {px: 56, label: '2XL', textClass: 'text-3xl sm:text-[56px]', previewClass: 'text-lg'},
  {px: 64, label: '3XL', textClass: 'text-4xl sm:text-[64px]', previewClass: 'text-xl'},
  {px: 72, label: '4XL', textClass: 'text-4xl sm:text-[72px]', previewClass: 'text-2xl'},
] as const;

export function getMarqueeSizeIndex(fontSizePx: number): number {
  let bestIdx = 3; // 28px default
  let bestDiff = Infinity;
  for (let i = 0; i < MARQUEE_FONT_SIZE_OPTIONS.length; i++) {
    const diff = Math.abs(MARQUEE_FONT_SIZE_OPTIONS[i].px - fontSizePx);
    if (diff < bestDiff) {
      bestDiff = diff;
      bestIdx = i;
    }
  }
  return bestIdx;
}

export function getMarqueeSizeClasses(
  fontSizePx: number,
  font: ScreensaverMarqueeFont
): {overlayClass: string; previewClass: string} {
  const baseIdx = getMarqueeSizeIndex(fontSizePx);
  const offset =
    font === 'arcade'
      ? -2
      : font === 'pixel'
        ? -1
        : font === 'handwritten'
          ? 2
          : 0;
  const clamped = Math.max(
    0,
    Math.min(MARQUEE_FONT_SIZE_OPTIONS.length - 1, baseIdx + offset)
  );
  const opt = MARQUEE_FONT_SIZE_OPTIONS[clamped];
  return {overlayClass: opt.textClass, previewClass: opt.previewClass};
}

export type ScreensaverMarqueeColorMode = 'theme' | 'solid' | 'gradient';
export type ScreensaverMarqueeGradientId =
  | 'rainbow'
  | 'sunset'
  | 'ocean'
  | 'neon'
  | 'gold'
  | 'aurora'
  | 'berry'
  | 'pastel';

export const MARQUEE_GRADIENT_PRESETS: {
  id: ScreensaverMarqueeGradientId;
  label: string;
  textClass: string;
  swatch: string;
}[] = [
  {
    id: 'rainbow',
    label: 'Rainbow',
    textClass: 'screensaver-marquee-grad-rainbow',
    swatch:
      'linear-gradient(90deg, #ff6b6b 0%, #fde047 22%, #4ade80 46%, #38bdf8 70%, #c084fc 100%)',
  },
  {
    id: 'sunset',
    label: 'Sunset',
    textClass: 'screensaver-marquee-grad-sunset',
    swatch:
      'linear-gradient(90deg, #ff595e 0%, #ff924c 36%, #ffca3a 72%, #ffe66d 100%)',
  },
  {
    id: 'ocean',
    label: 'Ocean',
    textClass: 'screensaver-marquee-grad-ocean',
    swatch:
      'linear-gradient(90deg, #bae6fd 0%, #38bdf8 34%, #3b82f6 68%, #a855f7 100%)',
  },
  {
    id: 'neon',
    label: 'Cyber Neon',
    textClass: 'screensaver-marquee-grad-neon',
    swatch:
      'linear-gradient(90deg, #00f5d4 0%, #00bbf9 34%, #f15bb5 70%, #fee440 100%)',
  },
  {
    id: 'gold',
    label: 'Gold Foil',
    textClass: 'screensaver-marquee-grad-gold',
    swatch:
      'linear-gradient(90deg, #fffbeb 0%, #fde047 32%, #f59e0b 66%, #fef08a 100%)',
  },
  {
    id: 'aurora',
    label: 'Aurora',
    textClass: 'screensaver-marquee-grad-aurora',
    swatch:
      'linear-gradient(90deg, #a7f3d0 0%, #34d399 35%, #22d3ee 68%, #818cf8 100%)',
  },
  {
    id: 'berry',
    label: 'Berry',
    textClass: 'screensaver-marquee-grad-berry',
    swatch:
      'linear-gradient(90deg, #fecdd3 0%, #fb7185 34%, #ec4899 68%, #a855f7 100%)',
  },
  {
    id: 'pastel',
    label: 'Pastel',
    textClass: 'screensaver-marquee-grad-pastel',
    swatch:
      'linear-gradient(90deg, #ffadad 0%, #ffd6a5 22%, #fdffb6 44%, #caffbf 66%, #9bf6ff 84%, #bdb2ff 100%)',
  },
];

export const MARQUEE_SOLID_COLOR_PRESETS: {hex: string; label: string}[] = [
  {hex: '#FFFFFF', label: 'Crisp White'},
  {hex: '#FDE047', label: 'Buttercup Gold'},
  {hex: '#FF6B9D', label: 'Flamingo Pink'},
  {hex: '#38BDF8', label: 'Sky Cyan'},
  {hex: '#4ADE80', label: 'Mint Green'},
  {hex: '#C084FC', label: 'Lavender Glow'},
  {hex: '#FB7185', label: 'Coral Rose'},
  {hex: '#FB923C', label: 'Tangerine'},
];

export function getMarqueeColorAppearance(
  config: Pick<
    ScreensaverConfig,
    'marqueeColorMode' | 'marqueeCustomColor' | 'marqueeGradientPreset' | 'marqueeStyle'
  >,
  compactPreview = false
): {className: string; style?: React.CSSProperties} {
  const glowShadow = compactPreview
    ? 'drop-shadow-[0_0_8px_rgba(255,255,255,0.45)]'
    : 'drop-shadow-[0_0_20px_rgba(255,255,255,0.55)]';
  const baseShadow = compactPreview
    ? 'drop-shadow-[0_2px_6px_rgba(0,0,0,0.65)]'
    : 'drop-shadow-[0_4px_16px_rgba(0,0,0,0.8)]';

  if (config.marqueeColorMode === 'gradient') {
    const grad =
      MARQUEE_GRADIENT_PRESETS.find((g) => g.id === config.marqueeGradientPreset) ??
      MARQUEE_GRADIENT_PRESETS[0];
    return {
      className: `${grad.textClass} ${config.marqueeStyle === 'glow' ? glowShadow : baseShadow}`,
    };
  }

  if (config.marqueeColorMode === 'solid') {
    return {
      className: config.marqueeStyle === 'glow' ? glowShadow : baseShadow,
      style: {color: config.marqueeCustomColor},
    };
  }

  if (config.marqueeStyle === 'rainbow') {
    return {
      className: `screensaver-marquee-rainbow ${baseShadow}`,
    };
  }
  if (config.marqueeStyle === 'glow') {
    return {
      className: compactPreview
        ? 'text-amber-200 drop-shadow-[0_0_8px_rgba(253,224,71,0.75)]'
        : 'text-amber-200 drop-shadow-[0_0_20px_rgba(253,224,71,0.75)]',
    };
  }
  return {
    className: `text-white ${baseShadow}`,
  };
}

export interface ScreensaverConfig {
  enabled: boolean;
  idleSeconds: number;
  style: ScreensaverStyleId;
  speed: ScreensaverSpeed;
  showClock: boolean;
  showHint: boolean;
  exitOnMove: boolean;
  exitMoveThreshold: number;
  exitOnClick: ScreensaverClickExitMode;
  exitOnScroll: boolean;
  exitOnKey: ScreensaverKeyExitMode;
  exitGraceMs: number;
  exitFadeOut: boolean;
  marqueeEnabled: boolean;
  marqueeText: string;
  marqueePosition: ScreensaverMarqueePosition;
  marqueeSpeed: ScreensaverMarqueeSpeed;
  marqueeSpeedPct: number;
  marqueeDirection: ScreensaverMarqueeDirection;
  marqueeSize: ScreensaverMarqueeSize;
  marqueeFontSizePx: number;
  marqueeStyle: ScreensaverMarqueeStyle;
  marqueeFont: ScreensaverMarqueeFont;
  marqueeColorMode: ScreensaverMarqueeColorMode;
  marqueeCustomColor: string;
  marqueeGradientPreset: ScreensaverMarqueeGradientId;
  customSolidColor: string;
}

export const SCREENSAVER_STORAGE_KEY = 'crayon64_screensaver_v1';

export const SCREENSAVER_QUOTE_PRESETS = [
  'Every great masterpiece starts with a single crayon stroke.',
  'Creativity takes courage — keep coloring outside the lines.',
  'Dream in color, draw without limits.',
  'Small doodles grow into big ideas.',
  'Art washes away the dust of everyday life.',
  'Take a breath, step back, and let your imagination play.',
] as const;

export const DEFAULT_SCREENSAVER_CONFIG: ScreensaverConfig = {
  enabled: true,
  idleSeconds: 60,
  style: 'cycle',
  speed: 'normal',
  showClock: true,
  showHint: true,
  exitOnMove: true,
  exitMoveThreshold: 18,
  exitOnClick: 'single',
  exitOnScroll: true,
  exitOnKey: 'any',
  exitGraceMs: 320,
  exitFadeOut: true,
  marqueeEnabled: false,
  marqueeText: SCREENSAVER_QUOTE_PRESETS[0],
  marqueePosition: 'bottom',
  marqueeSpeed: 'normal',
  marqueeSpeedPct: 100,
  marqueeDirection: 'rtl',
  marqueeSize: 'md',
  marqueeFontSizePx: 28,
  marqueeStyle: 'banner',
  marqueeFont: 'serif',
  marqueeColorMode: 'theme',
  marqueeCustomColor: '#FFFFFF',
  marqueeGradientPreset: 'rainbow',
  customSolidColor: '#1F75FE',
};

export const SCREENSAVER_MOVE_SENSITIVITY_OPTIONS = [
  {px: 6, label: 'Sensitive (6px)'},
  {px: 18, label: 'Normal (18px)'},
  {px: 48, label: 'Firm (48px)'},
  {px: 100, label: 'Wide (100px)'},
] as const;

export const SCREENSAVER_EXIT_GRACE_OPTIONS = [
  {ms: 0, label: 'Instant'},
  {ms: 320, label: '0.3 sec'},
  {ms: 1000, label: '1 sec'},
  {ms: 2000, label: '2 sec'},
] as const;

export interface ScreensaverStyleMeta {
  id: ScreensaverStyleId;
  label: string;
  description: string;
  swatch: string;
}

export const SCREENSAVER_STYLES: ScreensaverStyleMeta[] = [
  {
    id: 'cycle',
    label: 'Auto Cycle',
    description: 'Smoothly rotates through every scene every 20 seconds.',
    swatch: 'linear-gradient(135deg, #EE204D 0%, #FFB800 28%, #00A859 54%, #1F75FE 78%, #9B5DE5 100%)',
  },
  {
    id: 'floating-crayons',
    label: 'Floating Crayons',
    description: 'Shaded wax crayons drifting across a twilight desk sky.',
    swatch: 'linear-gradient(135deg, #1E1B2E 0%, #EE204D 35%, #FCE883 68%, #1CAC78 100%)',
  },
  {
    id: 'crayon-aurora',
    label: 'Rainbow Ribbons',
    description: 'Layered flowing wax ribbons glowing with color.',
    swatch: 'linear-gradient(135deg, #0F172A 0%, #06B6D4 35%, #A855F7 68%, #F43F5E 100%)',
  },
  {
    id: 'fairy-sparkles',
    label: 'Fairy Dust',
    description: 'Twinkling golden and pastel pixie dust swirling upward.',
    swatch: 'linear-gradient(135deg, #0B192C 0%, #34D399 42%, #FDE047 75%, #F9A8D4 100%)',
  },
  {
    id: 'kaleidoscope',
    label: 'Spinning Mandala',
    description: 'Breathing symmetrical crayon blooms shifting smoothly.',
    swatch: 'linear-gradient(135deg, #2B1055 0%, #FF6B6B 40%, #FFD166 72%, #4ECDC4 100%)',
  },
  {
    id: 'bouncing-palette',
    label: 'Color Bubbles',
    description: 'Translucent glossy pigment bubbles with gentle ripples.',
    swatch: 'linear-gradient(135deg, #102542 0%, #38BDF8 38%, #F472B6 70%, #FACC15 100%)',
  },
  {
    id: 'starfield-warp',
    label: 'Classic Starfield',
    description: 'Warp-speed stars streaking outward through deep space.',
    swatch: 'radial-gradient(circle at 50% 50%, #1E293B 0%, #090D1A 52%, #020308 100%)',
  },
  {
    id: 'cosmic-starfield',
    label: 'Nebula Starfield',
    description: 'Parallax stars, glowing color nebulae, and shooting meteors.',
    swatch: 'linear-gradient(135deg, #050816 0%, #312E81 36%, #9D174D 70%, #0F766E 100%)',
  },
  {
    id: 'blue-waves',
    label: 'Blue Wave Scroll',
    description: 'Layered cobalt and aqua ocean waves rolling smoothly.',
    swatch: 'linear-gradient(180deg, #082F49 0%, #0369A1 42%, #38BDF8 78%, #0C4A6E 100%)',
  },
  {
    id: 'blue-stripes',
    label: 'Blueprint Stripes',
    description: 'Diagonal scrolling royal blue and cyan drafting stripes.',
    swatch: 'repeating-linear-gradient(135deg, #0F172A 0 10px, #1D4ED8 10px 20px, #38BDF8 20px 26px)',
  },
  {
    id: 'blue-chevron',
    label: 'Ocean Chevrons',
    description: 'Bold sapphire and sky-blue zigzag bands gliding upward.',
    swatch: 'linear-gradient(135deg, #172554 0%, #2563EB 45%, #06B6D4 100%)',
  },
  {
    id: 'blue-hex-grid',
    label: 'Sapphire Hex Drift',
    description: 'Scrolling geometric hexagon lattice with electric blue sheen.',
    swatch: 'radial-gradient(circle at 35% 35%, #38BDF8 0%, #1E40AF 48%, #09112B 100%)',
  },
  {
    id: 'blue-polka-scroll',
    label: 'Cerulean Dot Cascade',
    description: 'Parallax scrolling blue polka dots and shimmering rings.',
    swatch: 'radial-gradient(circle at 30% 30%, #7DD3FC 0%, #0284C7 45%, #0F172A 100%)',
  },
  {
    id: 'rainbow-stripes',
    label: 'Rainbow Barber Stripes',
    description: 'Diagonal glossy full-spectrum stripes gliding continuously.',
    swatch: 'repeating-linear-gradient(135deg, #EF4444 0 8px, #F97316 8px 16px, #FACC15 16px 24px, #22C55E 24px 32px, #3B82F6 32px 40px, #A855F7 40px 48px)',
  },
  {
    id: 'rainbow-waves',
    label: 'Rainbow Wave Scroll',
    description: 'Seven rolling rainbow sine waves with luminous crests.',
    swatch: 'linear-gradient(180deg, #EF4444 0%, #F59E0B 20%, #FDE047 38%, #22C55E 56%, #06B6D4 74%, #6366F1 90%, #A855F7 100%)',
  },
  {
    id: 'rainbow-chevron',
    label: 'Rainbow Chevrons',
    description: 'Vibrant spectrum zigzag bands marching smoothly upward.',
    swatch: 'linear-gradient(135deg, #FF4D6D 0%, #FFB703 25%, #06D6A0 50%, #118AB2 75%, #8338EC 100%)',
  },
  {
    id: 'rainbow-checker',
    label: 'Rainbow Quilt Grid',
    description: 'Scrolling woven gingham bands blending through every hue.',
    swatch: 'linear-gradient(45deg, #F43F5E 0%, #FACC15 34%, #10B981 66%, #3B82F6 100%)',
  },
  {
    id: 'rainbow-rings',
    label: 'Rainbow Ripple Rings',
    description: 'Concentric spectrum rings expanding outward in rhythm.',
    swatch: 'radial-gradient(circle at 50% 50%, #FDE047 0%, #FB7185 28%, #8B5CF6 56%, #0EA5E9 82%, #10B981 100%)',
  },
  {
    id: 'rainbow-diamonds',
    label: 'Rainbow Diamond Tile',
    description: 'Diagonal harlequin diamond mosaic shifting across the rainbow.',
    swatch: 'conic-gradient(#EF4444, #F59E0B, #EAB308, #22C55E, #06B6D4, #3B82F6, #A855F7, #EF4444)',
  },
  {
    id: 'rainbow-tunnel',
    label: 'Rainbow Spiral Scroll',
    description: 'Spinning candy-colored rainbow spiral vortex arms.',
    swatch: 'conic-gradient(from 45deg, #FF595E, #FFCA3A, #8AC926, #1982C4, #6A4C93, #FF595E)',
  },
  {
    id: 'anime-sakura',
    label: 'Sakura Blossom Drift',
    description: 'Cherry blossom petals tumbling across a warm sunset Fuji sky.',
    swatch: 'linear-gradient(180deg, #3B2854 0%, #D96B8C 48%, #F9B5AC 82%, #FCEADE 100%)',
  },
  {
    id: 'anime-speedlines',
    label: 'Manga Speed Lines',
    description: 'High-energy radial action focus lines with impact flash.',
    swatch: 'repeating-conic-gradient(from 0deg, #1E1B18 0deg 8deg, #FAF3E0 8deg 18deg, #DC2626 18deg 21deg)',
  },
  {
    id: 'anime-rain',
    label: 'Tokyo Neon Rain',
    description: 'Slanted twilight rainfall over glowing neon skyline reflections.',
    swatch: 'linear-gradient(180deg, #090D1F 0%, #1E1B4B 48%, #EC4899 82%, #06B6D4 100%)',
  },
  {
    id: 'anime-fireflies',
    label: 'Forest Fireflies',
    description: 'Golden-green fireflies drifting between moonlit cedar trees.',
    swatch: 'linear-gradient(180deg, #06141F 0%, #0E2F3A 55%, #A3E635 100%)',
  },
  {
    id: 'anime-lanterns',
    label: 'Sky Lantern Festival',
    description: 'Warm paper lanterns rising peacefully above twilight water.',
    swatch: 'linear-gradient(180deg, #0B132B 0%, #3A2250 48%, #F59E0B 82%, #FEF3C7 100%)',
  },
  {
    id: 'anime-torii',
    label: 'Crimson Torii Breeze',
    description: 'Moonlit shrine silhouette with drifting clouds and wind ribbons.',
    swatch: 'linear-gradient(180deg, #1B1838 0%, #4C2555 52%, #DC2626 84%, #1A0F1F 100%)',
  },
  {
    id: 'anime-kaleido-magic',
    label: 'Magic Girl Circle',
    description: 'Spinning celestial rune circle with pink and gold sparkles.',
    swatch: 'radial-gradient(circle at 50% 50%, #FFFBEB 0%, #FDE047 22%, #EC4899 56%, #3B0764 100%)',
  },
  {
    id: 'anime-cyber-grid',
    label: 'Mecha Cyber Grid',
    description: 'Retro anime synthwave sun and scrolling horizon grid.',
    swatch: 'linear-gradient(180deg, #0F0524 0%, #9D174D 42%, #F97316 58%, #06B6D4 100%)',
  },
  {
    id: 'anime-clouds',
    label: 'Ghibli Summer Clouds',
    description: 'Cel-shaded cumulus clouds drifting over sunny meadow hills.',
    swatch: 'linear-gradient(180deg, #0284C7 0%, #38BDF8 45%, #E0F2FE 72%, #4D7C0F 100%)',
  },
  {
    id: 'anime-shooting-stars',
    label: 'Starlight Wish Sky',
    description: 'Glowing twin-tail comet streaks across an indigo-rose twilight.',
    swatch: 'linear-gradient(160deg, #06091F 0%, #1E3A8A 45%, #EC4899 78%, #FDE68A 100%)',
  },
  {
    id: 'bounce-dvd-logo',
    label: 'Classic DVD Bounce',
    description: 'Color-shifting retro disc badge ricocheting off every corner.',
    swatch: 'linear-gradient(135deg, #09090B 0%, #3B82F6 45%, #EC4899 80%, #FACC15 100%)',
  },
  {
    id: 'bounce-rubber-balls',
    label: 'Neon Rubber Balls',
    description: 'Gravity-bouncing glossy balls with squash-and-stretch shadows.',
    swatch: 'radial-gradient(circle at 35% 35%, #67E8F9 0%, #2563EB 42%, #0F172A 100%)',
  },
  {
    id: 'bounce-crayon-box',
    label: 'Bouncing Crayon Box',
    description: 'Spinning wax crayons ricocheting playfully across the desk sky.',
    swatch: 'linear-gradient(135deg, #1E1B2E 0%, #EF4444 35%, #FACC15 65%, #22C55E 100%)',
  },
  {
    id: 'bounce-hearts',
    label: 'Popping Bounce Hearts',
    description: 'Plump rosy hearts rebounding with soft glowing ripple rings.',
    swatch: 'linear-gradient(135deg, #2D0A1E 0%, #EC4899 48%, #FB7185 82%, #FFE4E6 100%)',
  },
  {
    id: 'bounce-stars',
    label: 'Ricochet Gold Stars',
    description: 'Spinning comic stars bouncing with shimmering sparkle trails.',
    swatch: 'linear-gradient(135deg, #0B1026 0%, #4338CA 45%, #F59E0B 82%, #FEF08A 100%)',
  },
  {
    id: 'bounce-diamonds',
    label: 'Crystal Gem Bounce',
    description: 'Faceted prismatic gems flashing bright refractions on impact.',
    swatch: 'linear-gradient(135deg, #0F172A 0%, #06B6D4 40%, #A855F7 75%, #F0ABFC 100%)',
  },
  {
    id: 'bounce-slime',
    label: 'Squishy Slime Blobs',
    description: 'Translucent jelly blobs wobbling and squishing off every wall.',
    swatch: 'radial-gradient(circle at 35% 35%, #BEF264 0%, #10B981 48%, #064E3B 100%)',
  },
  {
    id: 'bounce-beach-balls',
    label: 'Sunny Beach Balls',
    description: 'Striped summer beach balls bouncing over a breezy coastal sky.',
    swatch: 'conic-gradient(#EF4444, #FACC15, #FFFFFF, #3B82F6, #22C55E, #EF4444)',
  },
  {
    id: 'bounce-basketball',
    label: 'Court Basketballs',
    description: 'Ribbed orange basketballs dribbling across a warm wood floor.',
    swatch: 'linear-gradient(180deg, #1E1B18 0%, #9A3412 45%, #EA580C 75%, #78350F 100%)',
  },
  {
    id: 'bounce-music-notes',
    label: 'Bouncing Music Notes',
    description: 'Glowing eighth notes pulsing with sound waves on each bounce.',
    swatch: 'linear-gradient(135deg, #120B2A 0%, #7C3AED 45%, #06B6D4 82%, #F472B6 100%)',
  },
  {
    id: 'bounce-butterflies',
    label: 'Bouncing Butterflies',
    description: 'Flapping pastel butterflies rebounding softly across dusk air.',
    swatch: 'linear-gradient(135deg, #1E293B 0%, #F472B6 38%, #FDE047 72%, #38BDF8 100%)',
  },
  {
    id: 'bounce-pixel-blocks',
    label: 'Retro Pixel Cubes',
    description: 'Chunky 8-bit beveled blocks bouncing like classic arcade gems.',
    swatch: 'linear-gradient(135deg, #0F172A 0%, #22C55E 35%, #3B82F6 68%, #F59E0B 100%)',
  },
  {
    id: 'bounce-moons',
    label: 'Crescent Moon Bounce',
    description: 'Golden crescent moons and tiny planets drifting off starlight edges.',
    swatch: 'radial-gradient(circle at 35% 35%, #FEF08A 0%, #6366F1 45%, #090D1F 100%)',
  },
  {
    id: 'bounce-clouds',
    label: 'Puffy Cloud Bounce',
    description: 'Soft cel-shaded pastel clouds rebounding across a sunlit sky.',
    swatch: 'linear-gradient(180deg, #0284C7 0%, #7DD3FC 55%, #FFFFFF 100%)',
  },
  {
    id: 'bounce-origami',
    label: 'Origami Paper Planes',
    description: 'Crisp folded paper gliders banking and bouncing with dotted trails.',
    swatch: 'linear-gradient(135deg, #172554 0%, #38BDF8 45%, #F8FAFC 78%, #FB7185 100%)',
  },
  {
    id: 'bounce-candy',
    label: 'Swirl Lollipop Bounce',
    description: 'Peppermint and rainbow swirl candies bouncing with glossy shine.',
    swatch: 'repeating-conic-gradient(#F43F5E 0deg 30deg, #FFFFFF 30deg 60deg)',
  },
  {
    id: 'bounce-dice',
    label: 'Lucky Dice Bounce',
    description: 'Tumbling ivory game dice rebounding sharply off all four walls.',
    swatch: 'linear-gradient(135deg, #064E3B 0%, #10B981 35%, #FEF3C7 75%, #F59E0B 100%)',
  },
  {
    id: 'bounce-lantern-orbs',
    label: 'Glowing Paper Orbs',
    description: 'Warm incandescent glass orbs bouncing with soft glowing halos.',
    swatch: 'radial-gradient(circle at 40% 40%, #FEF3C7 0%, #FB923C 45%, #1E1B4B 100%)',
  },
  {
    id: 'bounce-smiley',
    label: 'Sunny Smiley Bounce',
    description: 'Cheerful retro yellow smileys bouncing and winking off edges.',
    swatch: 'radial-gradient(circle at 35% 35%, #FEF08A 0%, #FACC15 55%, #B45309 100%)',
  },
  {
    id: 'bounce-hex-gems',
    label: 'Prismatic Hex Bounce',
    description: 'Bouncing neon hexagons connected by glowing constellation lines.',
    swatch: 'linear-gradient(135deg, #020617 0%, #0EA5E9 42%, #8B5CF6 75%, #2DD4BF 100%)',
  },
  {
    id: 'canvas-spotlight',
    label: 'Canvas Spotlight',
    description: 'Sweeping gallery spotlights illuminating your framed canvas in the dark.',
    swatch: 'radial-gradient(circle at 42% 45%, #FFFBEB 0%, #FDE68A 20%, #3F372B 52%, #0B0907 100%)',
  },
  ...VIDEO_GAME_SCREENSAVER_STYLES,
  ...SCROLLING_PATTERN_SCREENSAVER_STYLES,
  ...EXTRA_BOUNCE_SCREENSAVER_STYLES,
  ...EXTRA_LIBRARY_SCREENSAVER_STYLES,
  ...SOLID_COLOR_SCREENSAVER_STYLES,
  {
    id: 'artwork-drift',
    label: 'Artwork Showcase',
    description: 'Slowly pans and zooms your current drawing on a dark mat.',
    swatch: 'linear-gradient(135deg, #1F1B16 0%, #7C6A54 50%, #F5EFE3 100%)',
  },
];

export const SCREENSAVER_TIMEOUT_OPTIONS = [
  {seconds: 15, label: '15 sec'},
  {seconds: 30, label: '30 sec'},
  {seconds: 60, label: '1 min'},
  {seconds: 120, label: '2 min'},
  {seconds: 300, label: '5 min'},
  {seconds: 600, label: '10 min'},
] as const;

const CYCLE_ORDER: Exclude<ScreensaverStyleId, 'cycle'>[] = [
  'floating-crayons',
  'crayon-aurora',
  'fairy-sparkles',
  'kaleidoscope',
  'bouncing-palette',
  'starfield-warp',
  'cosmic-starfield',
  'blue-waves',
  'blue-stripes',
  'blue-chevron',
  'blue-hex-grid',
  'blue-polka-scroll',
  'rainbow-stripes',
  'rainbow-waves',
  'rainbow-chevron',
  'rainbow-checker',
  'rainbow-rings',
  'rainbow-diamonds',
  'rainbow-tunnel',
  'anime-sakura',
  'anime-speedlines',
  'anime-rain',
  'anime-fireflies',
  'anime-lanterns',
  'anime-torii',
  'anime-kaleido-magic',
  'anime-cyber-grid',
  'anime-clouds',
  'anime-shooting-stars',
  'bounce-dvd-logo',
  'bounce-rubber-balls',
  'bounce-crayon-box',
  'bounce-hearts',
  'bounce-stars',
  'bounce-diamonds',
  'bounce-slime',
  'bounce-beach-balls',
  'bounce-basketball',
  'bounce-music-notes',
  'bounce-butterflies',
  'bounce-pixel-blocks',
  'bounce-moons',
  'bounce-clouds',
  'bounce-origami',
  'bounce-candy',
  'bounce-dice',
  'bounce-lantern-orbs',
  'bounce-smiley',
  'bounce-hex-gems',
  'canvas-spotlight',
  ...VIDEO_GAME_STYLE_IDS,
  ...SCROLLING_PATTERN_STYLE_IDS,
  ...EXTRA_BOUNCE_STYLE_IDS,
  ...EXTRA_LIBRARY_STYLE_IDS,
  ...SOLID_COLOR_STYLE_IDS,
  'artwork-drift',
];

const CRAYON_PALETTE = [
  '#EE204D',
  '#FF6B35',
  '#FCE883',
  '#1CAC78',
  '#1F75FE',
  '#7442C8',
  '#FF4D94',
  '#00B4D8',
  '#C5E384',
  '#FFB800',
  '#FF5349',
  '#45CEA2',
  '#8F509D',
  '#FF9B54',
];

const SPEED_MULT: Record<ScreensaverSpeed, number> = {
  gentle: 0.55,
  normal: 1,
  lively: 1.65,
};

export function loadScreensaverConfig(): ScreensaverConfig {
  try {
    const raw = window.localStorage.getItem(SCREENSAVER_STORAGE_KEY);
    if (!raw) return DEFAULT_SCREENSAVER_CONFIG;
    const p = JSON.parse(raw) as Partial<ScreensaverConfig>;
    const validStyles: ScreensaverStyleId[] = [
      'cycle',
      'floating-crayons',
      'crayon-aurora',
      'fairy-sparkles',
      'kaleidoscope',
      'bouncing-palette',
      'starfield-warp',
      'cosmic-starfield',
      'blue-waves',
      'blue-stripes',
      'blue-chevron',
      'blue-hex-grid',
      'blue-polka-scroll',
      'rainbow-stripes',
      'rainbow-waves',
      'rainbow-chevron',
      'rainbow-checker',
      'rainbow-rings',
      'rainbow-diamonds',
      'rainbow-tunnel',
      'anime-sakura',
      'anime-speedlines',
      'anime-rain',
      'anime-fireflies',
      'anime-lanterns',
      'anime-torii',
      'anime-kaleido-magic',
      'anime-cyber-grid',
      'anime-clouds',
      'anime-shooting-stars',
      'bounce-dvd-logo',
      'bounce-rubber-balls',
      'bounce-crayon-box',
      'bounce-hearts',
      'bounce-stars',
      'bounce-diamonds',
      'bounce-slime',
      'bounce-beach-balls',
      'bounce-basketball',
      'bounce-music-notes',
      'bounce-butterflies',
      'bounce-pixel-blocks',
      'bounce-moons',
      'bounce-clouds',
      'bounce-origami',
      'bounce-candy',
      'bounce-dice',
      'bounce-lantern-orbs',
      'bounce-smiley',
      'bounce-hex-gems',
      'canvas-spotlight',
      ...VIDEO_GAME_STYLE_IDS,
      ...SCROLLING_PATTERN_STYLE_IDS,
      ...EXTRA_BOUNCE_STYLE_IDS,
      ...EXTRA_LIBRARY_STYLE_IDS,
      ...SOLID_COLOR_STYLE_IDS,
      'artwork-drift',
    ];
    return {
      enabled:
        typeof p.enabled === 'boolean'
          ? p.enabled
          : DEFAULT_SCREENSAVER_CONFIG.enabled,
      idleSeconds:
        typeof p.idleSeconds === 'number' && p.idleSeconds >= 10 && p.idleSeconds <= 3600
          ? Math.round(p.idleSeconds)
          : DEFAULT_SCREENSAVER_CONFIG.idleSeconds,
      style:
        p.style && validStyles.includes(p.style)
          ? p.style
          : DEFAULT_SCREENSAVER_CONFIG.style,
      speed:
        p.speed === 'gentle' || p.speed === 'lively' ? p.speed : 'normal',
      showClock:
        typeof p.showClock === 'boolean'
          ? p.showClock
          : DEFAULT_SCREENSAVER_CONFIG.showClock,
      showHint:
        typeof p.showHint === 'boolean'
          ? p.showHint
          : DEFAULT_SCREENSAVER_CONFIG.showHint,
      exitOnMove:
        typeof p.exitOnMove === 'boolean'
          ? p.exitOnMove
          : DEFAULT_SCREENSAVER_CONFIG.exitOnMove,
      exitMoveThreshold:
        typeof p.exitMoveThreshold === 'number' &&
        p.exitMoveThreshold >= 1 &&
        p.exitMoveThreshold <= 300
          ? Math.round(p.exitMoveThreshold)
          : DEFAULT_SCREENSAVER_CONFIG.exitMoveThreshold,
      exitOnClick:
        p.exitOnClick === 'single' ||
        p.exitOnClick === 'double' ||
        p.exitOnClick === 'off'
          ? p.exitOnClick
          : DEFAULT_SCREENSAVER_CONFIG.exitOnClick,
      exitOnScroll:
        typeof p.exitOnScroll === 'boolean'
          ? p.exitOnScroll
          : DEFAULT_SCREENSAVER_CONFIG.exitOnScroll,
      exitOnKey:
        p.exitOnKey === 'any' || p.exitOnKey === 'esc' || p.exitOnKey === 'off'
          ? p.exitOnKey
          : DEFAULT_SCREENSAVER_CONFIG.exitOnKey,
      exitGraceMs:
        typeof p.exitGraceMs === 'number' &&
        p.exitGraceMs >= 0 &&
        p.exitGraceMs <= 10000
          ? Math.round(p.exitGraceMs)
          : DEFAULT_SCREENSAVER_CONFIG.exitGraceMs,
      exitFadeOut:
        typeof p.exitFadeOut === 'boolean'
          ? p.exitFadeOut
          : DEFAULT_SCREENSAVER_CONFIG.exitFadeOut,
      marqueeEnabled:
        typeof p.marqueeEnabled === 'boolean'
          ? p.marqueeEnabled
          : DEFAULT_SCREENSAVER_CONFIG.marqueeEnabled,
      marqueeText:
        typeof p.marqueeText === 'string'
          ? p.marqueeText.slice(0, 240)
          : DEFAULT_SCREENSAVER_CONFIG.marqueeText,
      marqueePosition:
        p.marqueePosition === 'top' ||
        p.marqueePosition === 'center' ||
        p.marqueePosition === 'bottom'
          ? p.marqueePosition
          : DEFAULT_SCREENSAVER_CONFIG.marqueePosition,
      marqueeSpeed:
        p.marqueeSpeed === 'slow' ||
        p.marqueeSpeed === 'normal' ||
        p.marqueeSpeed === 'fast'
          ? p.marqueeSpeed
          : DEFAULT_SCREENSAVER_CONFIG.marqueeSpeed,
      marqueeSpeedPct:
        typeof p.marqueeSpeedPct === 'number' &&
        p.marqueeSpeedPct >= 50 &&
        p.marqueeSpeedPct <= 225
          ? MARQUEE_SPEED_OPTIONS[getMarqueeSpeedIndex(p.marqueeSpeedPct)].pct
          : p.marqueeSpeed === 'slow'
            ? 70
            : p.marqueeSpeed === 'fast'
              ? 175
              : DEFAULT_SCREENSAVER_CONFIG.marqueeSpeedPct,
      marqueeDirection:
        p.marqueeDirection === 'rtl' ||
        p.marqueeDirection === 'ltr' ||
        p.marqueeDirection === 'bounce-y'
          ? p.marqueeDirection
          : DEFAULT_SCREENSAVER_CONFIG.marqueeDirection,
      marqueeSize:
        p.marqueeSize === 'sm' ||
        p.marqueeSize === 'md' ||
        p.marqueeSize === 'lg'
          ? p.marqueeSize
          : DEFAULT_SCREENSAVER_CONFIG.marqueeSize,
      marqueeFontSizePx:
        typeof p.marqueeFontSizePx === 'number' &&
        p.marqueeFontSizePx >= 16 &&
        p.marqueeFontSizePx <= 72
          ? MARQUEE_FONT_SIZE_OPTIONS[getMarqueeSizeIndex(p.marqueeFontSizePx)].px
          : p.marqueeSize === 'sm'
            ? 20
            : p.marqueeSize === 'lg'
              ? 40
              : DEFAULT_SCREENSAVER_CONFIG.marqueeFontSizePx,
      marqueeStyle:
        p.marqueeStyle === 'banner' ||
        p.marqueeStyle === 'classic' ||
        p.marqueeStyle === 'glow' ||
        p.marqueeStyle === 'rainbow'
          ? p.marqueeStyle
          : DEFAULT_SCREENSAVER_CONFIG.marqueeStyle,
      marqueeFont:
        p.marqueeFont === 'serif' ||
        p.marqueeFont === 'pixel' ||
        p.marqueeFont === 'arcade' ||
        p.marqueeFont === 'handwritten'
          ? p.marqueeFont
          : DEFAULT_SCREENSAVER_CONFIG.marqueeFont,
      marqueeColorMode:
        p.marqueeColorMode === 'theme' ||
        p.marqueeColorMode === 'solid' ||
        p.marqueeColorMode === 'gradient'
          ? p.marqueeColorMode
          : DEFAULT_SCREENSAVER_CONFIG.marqueeColorMode,
      marqueeCustomColor:
        typeof p.marqueeCustomColor === 'string' &&
        /^#[0-9A-Fa-f]{6}$/.test(p.marqueeCustomColor)
          ? p.marqueeCustomColor.toUpperCase()
          : DEFAULT_SCREENSAVER_CONFIG.marqueeCustomColor,
      marqueeGradientPreset: MARQUEE_GRADIENT_PRESETS.some(
        (g) => g.id === p.marqueeGradientPreset
      )
        ? (p.marqueeGradientPreset as ScreensaverMarqueeGradientId)
        : DEFAULT_SCREENSAVER_CONFIG.marqueeGradientPreset,
      customSolidColor:
        typeof p.customSolidColor === 'string' &&
        /^#[0-9A-Fa-f]{6}$/.test(p.customSolidColor)
          ? p.customSolidColor.toUpperCase()
          : DEFAULT_SCREENSAVER_CONFIG.customSolidColor,
    };
  } catch {
    return DEFAULT_SCREENSAVER_CONFIG;
  }
}

export function saveScreensaverConfig(config: ScreensaverConfig): void {
  try {
    window.localStorage.setItem(SCREENSAVER_STORAGE_KEY, JSON.stringify(config));
  } catch {
    // Ignore storage quota errors
  }
}

interface FloatingCrayonEntity {
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  vAngle: number;
  scale: number;
  depth: number;
  color: string;
  trail: {x: number; y: number}[];
}

interface SparkleEntity {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  phase: number;
  color: string;
  kind: 'dot' | 'star' | 'bokeh';
}

interface BubbleEntity {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  color: string;
  phase: number;
}

interface RippleEntity {
  x: number;
  y: number;
  r: number;
  maxR: number;
  color: string;
  alpha: number;
}

interface WarpStarEntity {
  x: number;
  y: number;
  z: number;
  pz: number;
  color: string;
}

interface ParallaxStarEntity {
  x: number;
  y: number;
  layer: number; // 0 = far, 1 = mid, 2 = near
  size: number;
  phase: number;
  color: string;
  hero: boolean;
}

interface ShootingStarEntity {
  x: number;
  y: number;
  vx: number;
  vy: number;
  length: number;
  life: number;
  maxLife: number;
  color: string;
}

interface NebulaCloudEntity {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  color: string;
  alpha: number;
}

const STAR_TINTS = ['#FFFFFF', '#FFFFFF', '#E0F2FE', '#FEF3C7', '#DDD6FE', '#BAE6FD'];

function drawCrayonStick(
  ctx: CanvasRenderingContext2D,
  color: string,
  length: number,
  thickness: number
) {
  const half = length / 2;
  const coneLen = length * 0.22;
  const r = thickness / 2;

  ctx.save();
  // Soft shadow
  ctx.shadowColor = 'rgba(0, 0, 0, 0.35)';
  ctx.shadowBlur = 16;
  ctx.shadowOffsetY = 8;

  // Pointy wax tip
  ctx.beginPath();
  ctx.moveTo(half - coneLen, -r * 0.96);
  ctx.lineTo(half, -r * 0.22);
  ctx.quadraticCurveTo(half + r * 0.28, 0, half, r * 0.22);
  ctx.lineTo(half - coneLen, r * 0.96);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();

  // Main barrel
  ctx.beginPath();
  ctx.roundRect(-half, -r, length - coneLen + 1, thickness, [r * 0.35, 2, 2, r * 0.35]);
  ctx.fillStyle = color;
  ctx.fill();

  ctx.shadowColor = 'transparent';

  // Cylindrical light sheen
  const sheen = ctx.createLinearGradient(0, -r, 0, r);
  sheen.addColorStop(0, 'rgba(255,255,255,0.42)');
  sheen.addColorStop(0.28, 'rgba(255,255,255,0.14)');
  sheen.addColorStop(0.65, 'rgba(0,0,0,0.08)');
  sheen.addColorStop(1, 'rgba(0,0,0,0.34)');
  ctx.fillStyle = sheen;
  ctx.beginPath();
  ctx.roundRect(-half, -r, length - coneLen + 1, thickness, [r * 0.35, 2, 2, r * 0.35]);
  ctx.fill();

  // Paper wrapper band
  const wrapX = -half + length * 0.08;
  const wrapW = length * 0.62;
  ctx.fillStyle = 'rgba(252, 249, 242, 0.9)';
  ctx.fillRect(wrapX, -r, wrapW, thickness);

  // Wrapper stripes
  ctx.fillStyle = '#1E1A14';
  ctx.fillRect(wrapX + wrapW * 0.1, -r, wrapW * 0.055, thickness);
  ctx.fillRect(wrapX + wrapW * 0.845, -r, wrapW * 0.055, thickness);

  // Oval brand patch
  ctx.beginPath();
  ctx.ellipse(wrapX + wrapW * 0.5, 0, wrapW * 0.24, r * 0.58, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#1E1A14';
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(wrapX + wrapW * 0.5, 0, wrapW * 0.18, r * 0.34, 0, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();

  ctx.restore();
}

function drawFourPointStar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  outerR: number
) {
  const innerR = outerR * 0.28;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const a = (i * Math.PI) / 4;
    const px = x + Math.cos(a) * r;
    const py = y + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
}

interface IdleScreensaverOverlayProps {
  active: boolean;
  config: ScreensaverConfig;
  artworkUrl: string | null;
  hasArtwork: boolean;
  launchedAtMs: number;
  onDismiss: () => void;
}

export const IdleScreensaverOverlay: React.FC<IdleScreensaverOverlayProps> = ({
  active,
  config,
  artworkUrl,
  hasArtwork,
  launchedAtMs,
  onDismiss,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const artworkImgRef = useRef<HTMLImageElement | null>(null);
  const wakeStartRef = useRef<{x: number; y: number} | null>(null);
  const exitTimerRef = useRef<number | null>(null);
  const [paused, setPaused] = useState(false);
  const [exiting, setExiting] = useState(false);
  const [manualCycleIndex, setManualCycleIndex] = useState(0);
  const [clockText, setClockText] = useState(() =>
    new Date().toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'})
  );
  const [dateText, setDateText] = useState(() =>
    new Date().toLocaleDateString([], {
      weekday: 'long',
      month: 'short',
      day: 'numeric',
    })
  );

  const requestExit = () => {
    if (exiting) return;
    if (!config.exitFadeOut) {
      onDismiss();
      return;
    }
    setExiting(true);
    if (exitTimerRef.current !== null) {
      window.clearTimeout(exitTimerRef.current);
    }
    exitTimerRef.current = window.setTimeout(() => {
      exitTimerRef.current = null;
      onDismiss();
    }, 240);
  };

  useEffect(() => {
    return () => {
      if (exitTimerRef.current !== null) {
        window.clearTimeout(exitTimerRef.current);
        exitTimerRef.current = null;
      }
    };
  }, []);

  const availableCycle = useMemo(() => {
    return hasArtwork && artworkUrl
      ? CYCLE_ORDER
      : CYCLE_ORDER.filter((s) => s !== 'artwork-drift');
  }, [hasArtwork, artworkUrl]);

  const activeStyle: Exclude<ScreensaverStyleId, 'cycle'> = useMemo(() => {
    if (config.style === 'cycle') {
      return availableCycle[manualCycleIndex % availableCycle.length];
    }
    if (config.style === 'artwork-drift' && (!hasArtwork || !artworkUrl)) {
      return 'crayon-aurora';
    }
    return config.style;
  }, [config.style, availableCycle, manualCycleIndex, hasArtwork, artworkUrl]);

  const activeMeta =
    SCREENSAVER_STYLES.find((s) => s.id === activeStyle) ?? SCREENSAVER_STYLES[1];

  useEffect(() => {
    if (!active) {
      setPaused(false);
      setExiting(false);
      if (exitTimerRef.current !== null) {
        window.clearTimeout(exitTimerRef.current);
        exitTimerRef.current = null;
      }
      wakeStartRef.current = null;
      return;
    }
    setManualCycleIndex(0);
    const updateClock = () => {
      const now = new Date();
      setClockText(
        now.toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'})
      );
      setDateText(
        now.toLocaleDateString([], {
          weekday: 'long',
          month: 'short',
          day: 'numeric',
        })
      );
    };
    updateClock();
    const timer = window.setInterval(updateClock, 15000);
    return () => window.clearInterval(timer);
  }, [active]);

  // Preload artwork image when entering showcase mode
  useEffect(() => {
    if (!active || !artworkUrl) {
      artworkImgRef.current = null;
      return;
    }
    const img = new Image();
    img.onload = () => {
      artworkImgRef.current = img;
    };
    img.src = artworkUrl;
  }, [active, artworkUrl]);

  // Auto-advance scene when style === 'cycle'
  useEffect(() => {
    if (!active || config.style !== 'cycle' || paused) return;
    const id = window.setInterval(() => {
      setManualCycleIndex((i) => (i + 1) % availableCycle.length);
    }, 20000);
    return () => window.clearInterval(id);
  }, [active, config.style, paused, availableCycle.length]);

  // Dismiss based on user-configured exit settings
  useEffect(() => {
    if (!active) return;
    const canDismiss = () =>
      performance.now() - launchedAtMs >= config.exitGraceMs;
    const onKeyDown = (e: KeyboardEvent) => {
      if (config.exitOnKey === 'off' || !canDismiss()) return;
      if (config.exitOnKey === 'esc' && e.key !== 'Escape') return;
      if (e.key === ' ') {
        e.preventDefault();
      }
      requestExit();
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!config.exitOnMove || !canDismiss()) return;
      const start = wakeStartRef.current;
      if (!start) {
        wakeStartRef.current = {x: e.clientX, y: e.clientY};
        return;
      }
      if (
        Math.hypot(e.clientX - start.x, e.clientY - start.y) >
        config.exitMoveThreshold
      ) {
        requestExit();
      }
    };
    const onWheel = () => {
      if (config.exitOnScroll && canDismiss()) requestExit();
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('wheel', onWheel, {passive: true});
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('wheel', onWheel);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    active,
    launchedAtMs,
    config.exitGraceMs,
    config.exitOnKey,
    config.exitOnMove,
    config.exitMoveThreshold,
    config.exitOnScroll,
    config.exitFadeOut,
    exiting,
    onDismiss,
  ]);

  // Main 60fps Canvas2D animation loop
  useEffect(() => {
    if (!active) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduceMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const speedFactor = SPEED_MULT[config.speed] * (reduceMotion ? 0.35 : 1);

    let width = window.innerWidth;
    let height = window.innerHeight;
    const dpr = Math.min(2, window.devicePixelRatio || 1);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    // Seed entities per scene
    const crayons: FloatingCrayonEntity[] = Array.from({length: 14}, (_, i) => {
      const depth = 0.55 + (i % 5) * 0.2;
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 42 * depth,
        vy: (Math.random() - 0.5) * 28 * depth,
        angle: Math.random() * Math.PI * 2,
        vAngle: (Math.random() - 0.5) * 0.45,
        scale: depth,
        depth,
        color: CRAYON_PALETTE[i % CRAYON_PALETTE.length],
        trail: [],
      };
    });

    const sparkles: SparkleEntity[] = Array.from({length: 96}, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 22,
      vy: -(16 + Math.random() * 44),
      size: i % 9 === 0 ? 12 + Math.random() * 14 : 2 + Math.random() * 5,
      phase: Math.random() * Math.PI * 2,
      color:
        i % 3 === 0
          ? '#FDE047'
          : i % 3 === 1
            ? '#6EE7B7'
            : CRAYON_PALETTE[i % CRAYON_PALETTE.length],
      kind: i % 9 === 0 ? 'star' : i % 6 === 0 ? 'bokeh' : 'dot',
    }));

    const bubbles: BubbleEntity[] = Array.from({length: 18}, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 58,
      vy: (Math.random() - 0.5) * 48,
      r: 28 + Math.random() * 58,
      color: CRAYON_PALETTE[i % CRAYON_PALETTE.length],
      phase: Math.random() * Math.PI * 2,
    }));
    const ripples: RippleEntity[] = [];

    const warpStars: WarpStarEntity[] = Array.from({length: 260}, () => {
      const z = Math.random() * 1000 + 20;
      return {
        x: (Math.random() - 0.5) * 1600,
        y: (Math.random() - 0.5) * 1200,
        z,
        pz: z,
        color: STAR_TINTS[Math.floor(Math.random() * STAR_TINTS.length)],
      };
    });

    const parallaxStars: ParallaxStarEntity[] = Array.from({length: 190}, (_, i) => {
      const layer = i < 105 ? 0 : i < 160 ? 1 : 2;
      const hero = layer === 2 && i % 6 === 0;
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        layer,
        size: layer === 0 ? 0.9 + Math.random() * 1.1 : layer === 1 ? 1.5 + Math.random() * 1.4 : hero ? 5 + Math.random() * 4 : 2.1 + Math.random() * 1.6,
        phase: Math.random() * Math.PI * 2,
        color: STAR_TINTS[i % STAR_TINTS.length],
        hero,
      };
    });

    const nebulae: NebulaCloudEntity[] = [
      {x: width * 0.22, y: height * 0.3, r: Math.max(width, height) * 0.34, vx: 11, vy: 5, color: '#4F46E5', alpha: 0.22},
      {x: width * 0.76, y: height * 0.64, r: Math.max(width, height) * 0.38, vx: -9, vy: -6, color: '#BE185D', alpha: 0.18},
      {x: width * 0.52, y: height * 0.24, r: Math.max(width, height) * 0.3, vx: 6, vy: 8, color: '#0D9488', alpha: 0.16},
      {x: width * 0.3, y: height * 0.78, r: Math.max(width, height) * 0.28, vx: 8, vy: -4, color: '#9333EA', alpha: 0.17},
      {x: width * 0.84, y: height * 0.22, r: Math.max(width, height) * 0.26, vx: -7, vy: 6, color: '#D97706', alpha: 0.11},
    ];

    const shootingStars: ShootingStarEntity[] = [];
    let nextMeteorIn = 1.6;

    // Anime scene particle pools
    const sakuraPetals = Array.from({length: 64}, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: 38 + Math.random() * 54,
      vy: 28 + Math.random() * 44,
      size: 6 + Math.random() * 10,
      rot: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 2.4,
      sway: Math.random() * Math.PI * 2,
      tint: Math.random() > 0.35 ? '#FBCFE8' : '#F472B6',
    }));

    const rainDrops = Array.from({length: 140}, () => ({
      x: Math.random() * (width + 200),
      y: Math.random() * height,
      len: 18 + Math.random() * 34,
      speed: 520 + Math.random() * 420,
      alpha: 0.25 + Math.random() * 0.45,
      color: Math.random() > 0.72 ? '#F472B6' : Math.random() > 0.5 ? '#67E8F9' : '#E0F2FE',
    }));

    const fireflies = Array.from({length: 48}, () => ({
      x: Math.random() * width,
      y: height * (0.25 + Math.random() * 0.68),
      vx: (Math.random() - 0.5) * 26,
      vy: (Math.random() - 0.5) * 22,
      r: 2.5 + Math.random() * 4.5,
      phase: Math.random() * Math.PI * 2,
      hue: Math.random() > 0.4 ? '#BEF264' : '#FDE047',
    }));

    const lanterns = Array.from({length: 34}, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * (height * 0.78),
      vy: 14 + Math.random() * 26,
      sway: Math.random() * Math.PI * 2,
      size: 10 + (i % 5) * 4.8,
      warm: i % 3 === 0 ? '#FDBA74' : i % 3 === 1 ? '#FDE047' : '#FB923C',
    }));

    const wishComets = Array.from({length: 3}, (_, i) => ({
      progress: i * 0.34,
      speed: 0.2 + i * 0.05,
      startX: 0.8 + i * 0.14,
      startY: 0.06 + i * 0.12,
    }));

    // Reusable bouncing scene particle pools
    const bounceBodies = Array.from({length: 14}, (_, i) => {
      const ang = (i / 14) * Math.PI * 2 + 0.37;
      const spd = 115 + (i % 5) * 32;
      return {
        x: Math.max(80, Math.min(width - 80, width * (0.14 + ((i * 0.29) % 0.72)))),
        y: Math.max(80, Math.min(height - 80, height * (0.16 + ((i * 0.41) % 0.68)))),
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        r: 22 + (i % 4) * 11,
        angle: Math.random() * Math.PI * 2,
        vAngle: (i % 2 === 0 ? 1 : -1) * (0.8 + (i % 4) * 0.45),
        color: CRAYON_PALETTE[i % CRAYON_PALETTE.length],
        secondary: CRAYON_PALETTE[(i + 5) % CRAYON_PALETTE.length],
        phase: Math.random() * Math.PI * 2,
        squash: 0,
        wink: 0,
        pips: (i % 6) + 1,
        trail: [] as {x: number; y: number}[],
      };
    });

    const gravityBalls = Array.from({length: 10}, (_, i) => ({
      x: width * (0.1 + ((i * 0.095) % 0.82)),
      y: height * (0.12 + (i % 4) * 0.12),
      vx: (i % 2 === 0 ? 1 : -1) * (95 + (i % 4) * 42),
      vy: -(60 + (i % 3) * 55),
      r: 24 + (i % 4) * 9,
      angle: Math.random() * Math.PI * 2,
      vAngle: (i % 2 === 0 ? 1 : -1) * 1.9,
      color: CRAYON_PALETTE[(i * 2) % CRAYON_PALETTE.length],
      squash: 0,
    }));

    const dvdBadge = {
      x: width * 0.28,
      y: height * 0.34,
      vx: 195,
      vy: 152,
      w: 176,
      h: 82,
      colorIdx: 0,
      cornerFlash: 0,
    };

    const bounceBursts: {x: number; y: number; r: number; color: string; alpha: number}[] = [];
    const spotlightMaskCanvas = document.createElement('canvas');

    let currentDt = 0.016;

    const stepBounceBody = (
      b: (typeof bounceBodies)[number],
      pad: number,
      onHit?: (x: number, y: number) => void
    ) => {
      if (paused) return;
      b.x += b.vx * currentDt * speedFactor;
      b.y += b.vy * currentDt * speedFactor;
      b.angle += b.vAngle * currentDt * speedFactor;
      b.squash = Math.max(0, b.squash - currentDt * 4.2);
      b.wink = Math.max(0, b.wink - currentDt * 1.8);
      if (b.x - pad < 0) {
        b.x = pad;
        b.vx = Math.abs(b.vx);
        b.squash = 1;
        b.wink = 1;
        onHit?.(b.x - pad * 0.5, b.y);
      } else if (b.x + pad > width) {
        b.x = width - pad;
        b.vx = -Math.abs(b.vx);
        b.squash = 1;
        b.wink = 1;
        onHit?.(b.x + pad * 0.5, b.y);
      }
      if (b.y - pad < 0) {
        b.y = pad;
        b.vy = Math.abs(b.vy);
        b.squash = 1;
        b.wink = 1;
        onHit?.(b.x, b.y - pad * 0.5);
      } else if (b.y + pad > height) {
        b.y = height - pad;
        b.vy = -Math.abs(b.vy);
        b.squash = 1;
        b.wink = 1;
        onHit?.(b.x, b.y + pad * 0.5);
      }
      b.trail.push({x: b.x, y: b.y});
      if (b.trail.length > 16) b.trail.shift();
    };

    const emitBounceBurst = (x: number, y: number, color: string) => {
      if (bounceBursts.length < 36) {
        bounceBursts.push({x, y, r: 8, color, alpha: 0.78});
      }
    };

    const drawBounceBursts = () => {
      for (let i = bounceBursts.length - 1; i >= 0; i--) {
        const ring = bounceBursts[i];
        if (!paused) {
          ring.r += 140 * currentDt * speedFactor;
          ring.alpha -= 1.55 * currentDt * speedFactor;
        }
        if (ring.alpha <= 0.02) {
          bounceBursts.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.strokeStyle = ring.color;
        ctx.globalAlpha = ring.alpha;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.arc(ring.x, ring.y, ring.r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    };

    const drawHeartPath = (s: number) => {
      ctx.beginPath();
      ctx.moveTo(0, s * 0.42);
      ctx.bezierCurveTo(-s * 1.1, -s * 0.12, -s * 0.9, -s * 0.98, 0, -s * 0.36);
      ctx.bezierCurveTo(s * 0.9, -s * 0.98, s * 1.1, -s * 0.12, 0, s * 0.42);
      ctx.closePath();
    };

    const drawStarPath = (outer: number, inner: number, points = 5) => {
      ctx.beginPath();
      for (let k = 0; k < points * 2; k++) {
        const rr = k % 2 === 0 ? outer : inner;
        const a = (k * Math.PI) / points - Math.PI / 2;
        if (k === 0) ctx.moveTo(Math.cos(a) * rr, Math.sin(a) * rr);
        else ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
      }
      ctx.closePath();
    };

    let rafId = 0;
    let lastTs = performance.now();
    let elapsed = 0;

    const renderFrame = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      currentDt = dt;
      lastTs = now;
      if (!paused) {
        elapsed += dt * speedFactor;
      }

      if (activeStyle === 'floating-crayons') {
        const bg = ctx.createRadialGradient(
          width * 0.5,
          height * 0.45,
          width * 0.08,
          width * 0.5,
          height * 0.5,
          Math.hypot(width, height) * 0.65
        );
        bg.addColorStop(0, '#2B2438');
        bg.addColorStop(0.58, '#191624');
        bg.addColorStop(1, '#0E0C14');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, width, height);

        for (const c of crayons) {
          if (!paused) {
            c.x += c.vx * dt * speedFactor;
            c.y += c.vy * dt * speedFactor;
            c.angle += c.vAngle * dt * speedFactor;
            const margin = 130;
            if (c.x < -margin) c.x = width + margin;
            if (c.x > width + margin) c.x = -margin;
            if (c.y < -margin) c.y = height + margin;
            if (c.y > height + margin) c.y = -margin;
            c.trail.push({x: c.x, y: c.y});
            if (c.trail.length > 22) c.trail.shift();
          }

          if (c.trail.length > 2) {
            ctx.save();
            ctx.beginPath();
            ctx.moveTo(c.trail[0].x, c.trail[0].y);
            for (let i = 1; i < c.trail.length; i++) {
              ctx.lineTo(c.trail[i].x, c.trail[i].y);
            }
            ctx.strokeStyle = c.color;
            ctx.globalAlpha = 0.14 * c.depth;
            ctx.lineWidth = 10 * c.scale;
            ctx.lineCap = 'round';
            ctx.stroke();
            ctx.restore();
          }

          ctx.save();
          ctx.translate(c.x, c.y);
          ctx.rotate(c.angle);
          ctx.scale(c.scale, c.scale);
          drawCrayonStick(ctx, c.color, 132, 22);
          ctx.restore();
        }
      } else if (activeStyle === 'crayon-aurora') {
        const bg = ctx.createLinearGradient(0, 0, 0, height);
        bg.addColorStop(0, '#0B1020');
        bg.addColorStop(0.5, '#131A30');
        bg.addColorStop(1, '#090D18');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, width, height);

        const bands = 7;
        for (let b = 0; b < bands; b++) {
          const color = CRAYON_PALETTE[(b * 2) % CRAYON_PALETTE.length];
          const baseY = height * (0.2 + b * 0.1);
          const amp = 46 + (b % 3) * 28;
          ctx.save();
          ctx.beginPath();
          ctx.moveTo(0, height);
          for (let x = 0; x <= width; x += 24) {
            const nx = x / width;
            const y =
              baseY +
              Math.sin(nx * Math.PI * 2.2 + elapsed * (0.55 + b * 0.08) + b) * amp +
              Math.cos(nx * Math.PI * 4.1 - elapsed * 0.35 + b * 1.4) * (amp * 0.35);
            ctx.lineTo(x, y);
          }
          ctx.lineTo(width, height);
          ctx.closePath();
          const grad = ctx.createLinearGradient(0, baseY - amp, width, baseY + amp * 2);
          grad.addColorStop(0, `${color}55`);
          grad.addColorStop(0.5, `${color}28`);
          grad.addColorStop(1, `${color}08`);
          ctx.fillStyle = grad;
          ctx.fill();

          // Luminous crest line
          ctx.beginPath();
          for (let x = 0; x <= width; x += 20) {
            const nx = x / width;
            const y =
              baseY +
              Math.sin(nx * Math.PI * 2.2 + elapsed * (0.55 + b * 0.08) + b) * amp +
              Math.cos(nx * Math.PI * 4.1 - elapsed * 0.35 + b * 1.4) * (amp * 0.35);
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.strokeStyle = color;
          ctx.globalAlpha = 0.68;
          ctx.lineWidth = 3.5;
          ctx.stroke();
          ctx.restore();
        }
      } else if (activeStyle === 'fairy-sparkles') {
        const bg = ctx.createRadialGradient(
          width * 0.5,
          height * 0.85,
          20,
          width * 0.5,
          height * 0.5,
          Math.hypot(width, height) * 0.68
        );
        bg.addColorStop(0, '#1B3A4B');
        bg.addColorStop(0.5, '#0D1F2D');
        bg.addColorStop(1, '#070E16');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, width, height);

        for (const s of sparkles) {
          if (!paused) {
            s.x += (s.vx + Math.sin(elapsed * 0.8 + s.phase) * 14) * dt * speedFactor;
            s.y += s.vy * dt * speedFactor;
            if (s.y < -30) {
              s.y = height + 24;
              s.x = Math.random() * width;
            }
            if (s.x < -30) s.x = width + 30;
            if (s.x > width + 30) s.x = -30;
          }

          const twinkle = 0.4 + 0.6 * Math.abs(Math.sin(elapsed * 2.2 + s.phase));
          ctx.save();
          ctx.globalAlpha = s.kind === 'bokeh' ? twinkle * 0.22 : twinkle * 0.92;
          ctx.fillStyle = s.color;
          if (s.kind === 'star') {
            ctx.shadowColor = s.color;
            ctx.shadowBlur = 18;
            drawFourPointStar(ctx, s.x, s.y, s.size * (0.75 + twinkle * 0.45));
          } else if (s.kind === 'bokeh') {
            ctx.beginPath();
            ctx.arc(s.x, s.y, s.size * 4.2, 0, Math.PI * 2);
            ctx.fill();
          } else {
            ctx.beginPath();
            ctx.arc(s.x, s.y, s.size * (0.7 + twinkle * 0.5), 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }
      } else if (activeStyle === 'kaleidoscope') {
        const bg = ctx.createRadialGradient(
          width * 0.5,
          height * 0.5,
          20,
          width * 0.5,
          height * 0.5,
          Math.hypot(width, height) * 0.6
        );
        bg.addColorStop(0, '#2A1845');
        bg.addColorStop(0.6, '#140E26');
        bg.addColorStop(1, '#090612');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, width, height);

        const cx = width / 2;
        const cy = height / 2;
        const baseR = Math.min(width, height) * 0.42;
        const rings = 4;
        const petals = 12;

        ctx.save();
        ctx.translate(cx, cy);
        for (let rIdx = rings - 1; rIdx >= 0; rIdx--) {
          const rot = elapsed * (0.18 + rIdx * 0.08) * (rIdx % 2 === 0 ? 1 : -1);
          const breathe = 0.88 + 0.12 * Math.sin(elapsed * 0.9 + rIdx * 1.1);
          const petalLen = baseR * (0.34 + rIdx * 0.22) * breathe;
          const petalW = petalLen * 0.34;
          const color = CRAYON_PALETTE[(rIdx * 3 + Math.floor(elapsed * 0.35)) % CRAYON_PALETTE.length];

          ctx.save();
          ctx.rotate(rot);
          for (let p = 0; p < petals; p++) {
            ctx.save();
            ctx.rotate((p * Math.PI * 2) / petals);
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.quadraticCurveTo(petalW, -petalLen * 0.52, 0, -petalLen);
            ctx.quadraticCurveTo(-petalW, -petalLen * 0.52, 0, 0);
            ctx.closePath();
            ctx.fillStyle = color;
            ctx.globalAlpha = 0.22 + (rings - rIdx) * 0.08;
            ctx.fill();
            ctx.globalAlpha = 0.72;
            ctx.lineWidth = 2;
            ctx.strokeStyle = color;
            ctx.stroke();
            ctx.restore();
          }
          ctx.restore();
        }
        // Center glowing medallion
        const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, baseR * 0.22);
        glow.addColorStop(0, '#FFF8D6');
        glow.addColorStop(0.55, '#FFB800CC');
        glow.addColorStop(1, 'rgba(255,184,0,0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(0, 0, baseR * 0.22, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else if (activeStyle === 'bouncing-palette') {
        const bg = ctx.createLinearGradient(0, 0, width, height);
        bg.addColorStop(0, '#0F1C2E');
        bg.addColorStop(1, '#1A132B');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, width, height);

        for (let i = 0; i < bubbles.length; i++) {
          const b = bubbles[i];
          if (!paused) {
            b.x += b.vx * dt * speedFactor;
            b.y += b.vy * dt * speedFactor;
            if (b.x - b.r < 0) {
              b.x = b.r;
              b.vx = Math.abs(b.vx);
              ripples.push({x: 0, y: b.y, r: 8, maxR: 110, color: b.color, alpha: 0.45});
            } else if (b.x + b.r > width) {
              b.x = width - b.r;
              b.vx = -Math.abs(b.vx);
              ripples.push({x: width, y: b.y, r: 8, maxR: 110, color: b.color, alpha: 0.45});
            }
            if (b.y - b.r < 0) {
              b.y = b.r;
              b.vy = Math.abs(b.vy);
              ripples.push({x: b.x, y: 0, r: 8, maxR: 110, color: b.color, alpha: 0.45});
            } else if (b.y + b.r > height) {
              b.y = height - b.r;
              b.vy = -Math.abs(b.vy);
              ripples.push({x: b.x, y: height, r: 8, maxR: 110, color: b.color, alpha: 0.45});
            }
          }

          ctx.save();
          const rad = b.r * (0.96 + 0.04 * Math.sin(elapsed * 1.8 + b.phase));
          const g = ctx.createRadialGradient(
            b.x - rad * 0.32,
            b.y - rad * 0.32,
            rad * 0.08,
            b.x,
            b.y,
            rad
          );
          g.addColorStop(0, 'rgba(255,255,255,0.68)');
          g.addColorStop(0.32, `${b.color}99`);
          g.addColorStop(1, `${b.color}22`);
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(b.x, b.y, rad, 0, Math.PI * 2);
          ctx.fill();
          ctx.lineWidth = 2;
          ctx.strokeStyle = `${b.color}AA`;
          ctx.stroke();

          // Glossy highlight dot
          ctx.fillStyle = 'rgba(255,255,255,0.75)';
          ctx.beginPath();
          ctx.ellipse(b.x - rad * 0.34, b.y - rad * 0.34, rad * 0.19, rad * 0.1, -0.65, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        for (let i = ripples.length - 1; i >= 0; i--) {
          const rp = ripples[i];
          if (!paused) {
            rp.r += 110 * dt * speedFactor;
            rp.alpha -= 0.55 * dt * speedFactor;
          }
          if (rp.alpha <= 0 || rp.r > rp.maxR) {
            ripples.splice(i, 1);
            continue;
          }
          ctx.save();
          ctx.globalAlpha = Math.max(0, rp.alpha);
          ctx.strokeStyle = rp.color;
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
      } else if (activeStyle === 'starfield-warp') {
        const bg = ctx.createRadialGradient(
          width * 0.5,
          height * 0.5,
          0,
          width * 0.5,
          height * 0.5,
          Math.hypot(width, height) * 0.62
        );
        bg.addColorStop(0, '#0D1326');
        bg.addColorStop(0.45, '#050812');
        bg.addColorStop(1, '#010205');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, width, height);

        const cx = width * 0.5 + Math.sin(elapsed * 0.28) * Math.min(80, width * 0.06);
        const cy = height * 0.5 + Math.cos(elapsed * 0.22) * Math.min(54, height * 0.05);
        const focal = Math.max(width, height) * 0.42;
        const maxZ = 1020;
        const warpSpeed = 340;

        for (const s of warpStars) {
          if (!paused) {
            s.pz = s.z;
            s.z -= warpSpeed * dt * speedFactor;
            if (s.z <= 8) {
              s.x = (Math.random() - 0.5) * 1600;
              s.y = (Math.random() - 0.5) * 1200;
              s.z = maxZ;
              s.pz = maxZ;
              s.color = STAR_TINTS[Math.floor(Math.random() * STAR_TINTS.length)];
            }
          }

          const sx = cx + (s.x / s.z) * focal;
          const sy = cy + (s.y / s.z) * focal;
          const px = cx + (s.x / s.pz) * focal;
          const py = cy + (s.y / s.pz) * focal;

          if (sx < -60 || sx > width + 60 || sy < -60 || sy > height + 60) {
            continue;
          }

          const depth = Math.max(0, Math.min(1, 1 - s.z / maxZ));
          const lineW = 0.6 + depth * 2.8;
          ctx.save();
          ctx.strokeStyle = s.color;
          ctx.fillStyle = s.color;
          ctx.globalAlpha = 0.18 + depth * 0.82;
          ctx.lineCap = 'round';
          ctx.lineWidth = lineW;
          ctx.beginPath();
          ctx.moveTo(px, py);
          ctx.lineTo(sx, sy);
          ctx.stroke();

          if (depth > 0.55) {
            ctx.beginPath();
            ctx.arc(sx, sy, lineW * 0.62, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }
      } else if (activeStyle === 'cosmic-starfield') {
        const bg = ctx.createLinearGradient(0, 0, width, height);
        bg.addColorStop(0, '#040612');
        bg.addColorStop(0.5, '#090B1F');
        bg.addColorStop(1, '#060312');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, width, height);

        // Soft drifting nebula clouds
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        for (const n of nebulae) {
          if (!paused) {
            n.x += n.vx * dt * speedFactor;
            n.y += n.vy * dt * speedFactor;
            if (n.x < -n.r * 0.5) n.x = width + n.r * 0.45;
            if (n.x > width + n.r * 0.5) n.x = -n.r * 0.45;
            if (n.y < -n.r * 0.5) n.y = height + n.r * 0.45;
            if (n.y > height + n.r * 0.5) n.y = -n.r * 0.45;
          }
          const g = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, n.r);
          g.addColorStop(0, `${n.color}${Math.round(n.alpha * 255).toString(16).padStart(2, '0')}`);
          g.addColorStop(0.55, `${n.color}${Math.round(n.alpha * 110).toString(16).padStart(2, '0')}`);
          g.addColorStop(1, `${n.color}00`);
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();

        // Three parallax depth layers of twinkling stars
        const layerSpeeds = [9, 24, 48];
        for (const s of parallaxStars) {
          if (!paused) {
            s.x -= layerSpeeds[s.layer] * dt * speedFactor;
            s.y += layerSpeeds[s.layer] * 0.14 * dt * speedFactor;
            if (s.x < -20) {
              s.x = width + 20;
              s.y = Math.random() * height;
            }
            if (s.y > height + 20) {
              s.y = -20;
              s.x = Math.random() * width;
            }
          }

          const twinkle = 0.45 + 0.55 * Math.abs(Math.sin(elapsed * (1.2 + s.layer * 0.55) + s.phase));
          ctx.save();
          ctx.fillStyle = s.color;
          ctx.globalAlpha = (s.layer === 0 ? 0.5 : s.layer === 1 ? 0.72 : 0.95) * twinkle;
          if (s.hero) {
            ctx.shadowColor = s.color;
            ctx.shadowBlur = 14;
            drawFourPointStar(ctx, s.x, s.y, s.size * (0.8 + twinkle * 0.35));
          } else {
            ctx.beginPath();
            ctx.arc(s.x, s.y, s.size * (0.85 + twinkle * 0.25), 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }

        // Occasional shooting stars / meteors
        if (!paused) {
          nextMeteorIn -= dt * speedFactor;
          if (nextMeteorIn <= 0 && shootingStars.length < 3) {
            nextMeteorIn = 1.4 + Math.random() * 2.8;
            const startX = width * (0.2 + Math.random() * 0.85);
            const startY = Math.random() * height * 0.42;
            const speed = 520 + Math.random() * 260;
            const angle = Math.PI * (0.72 + Math.random() * 0.14);
            shootingStars.push({
              x: startX,
              y: startY,
              vx: Math.cos(angle) * speed,
              vy: Math.sin(angle) * speed,
              length: 120 + Math.random() * 110,
              life: 0,
              maxLife: 0.75 + Math.random() * 0.55,
              color: CRAYON_PALETTE[Math.floor(Math.random() * 6)] === '#EE204D' ? '#FEF08A' : '#E0F2FE',
            });
          }
        }

        for (let i = shootingStars.length - 1; i >= 0; i--) {
          const m = shootingStars[i];
          if (!paused) {
            m.x += m.vx * dt * speedFactor;
            m.y += m.vy * dt * speedFactor;
            m.life += dt * speedFactor;
          }
          if (m.life >= m.maxLife || m.x < -200 || m.y > height + 200) {
            shootingStars.splice(i, 1);
            continue;
          }
          const progress = m.life / m.maxLife;
          const alpha = Math.sin(progress * Math.PI);
          const mag = Math.hypot(m.vx, m.vy) || 1;
          const tailX = m.x - (m.vx / mag) * m.length;
          const tailY = m.y - (m.vy / mag) * m.length;

          ctx.save();
          const mg = ctx.createLinearGradient(m.x, m.y, tailX, tailY);
          mg.addColorStop(0, '#FFFFFF');
          mg.addColorStop(0.28, m.color);
          mg.addColorStop(1, 'rgba(255,255,255,0)');
          ctx.globalAlpha = alpha * 0.95;
          ctx.strokeStyle = mg;
          ctx.lineWidth = 2.6;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(m.x, m.y);
          ctx.lineTo(tailX, tailY);
          ctx.stroke();

          ctx.fillStyle = '#FFFFFF';
          ctx.shadowColor = m.color;
          ctx.shadowBlur = 12;
          ctx.beginPath();
          ctx.arc(m.x, m.y, 2.4, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      } else if (activeStyle === 'blue-waves') {
        const bg = ctx.createLinearGradient(0, 0, 0, height);
        bg.addColorStop(0, '#04122B');
        bg.addColorStop(0.5, '#07224E');
        bg.addColorStop(1, '#020B1C');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, width, height);

        const waveColors = [
          '#1E3A8A',
          '#1D4ED8',
          '#0369A1',
          '#0284C7',
          '#0EA5E9',
          '#38BDF8',
          '#7DD3FC',
        ];
        const bandCount = waveColors.length;
        for (let b = 0; b < bandCount; b++) {
          const yBase = height * (0.14 + (b / bandCount) * 0.84);
          const amp = 26 + (b % 3) * 14;
          const freq = 0.0045 + (b % 2) * 0.0018;
          const scrollX = elapsed * (55 + b * 22) * (b % 2 === 0 ? 1 : -0.82);

          ctx.save();
          ctx.beginPath();
          ctx.moveTo(0, height);
          for (let x = 0; x <= width + 24; x += 20) {
            const y =
              yBase +
              Math.sin((x + scrollX) * freq + b * 0.9) * amp +
              Math.cos((x + scrollX * 0.65) * freq * 1.9 + b) * (amp * 0.34);
            ctx.lineTo(x, y);
          }
          ctx.lineTo(width, height);
          ctx.closePath();

          const grad = ctx.createLinearGradient(0, yBase - amp, 0, height);
          grad.addColorStop(0, `${waveColors[b]}D9`);
          grad.addColorStop(0.45, `${waveColors[b]}77`);
          grad.addColorStop(1, '#03132E');
          ctx.fillStyle = grad;
          ctx.fill();

          // Luminous foam crest
          ctx.beginPath();
          for (let x = 0; x <= width + 24; x += 20) {
            const y =
              yBase +
              Math.sin((x + scrollX) * freq + b * 0.9) * amp +
              Math.cos((x + scrollX * 0.65) * freq * 1.9 + b) * (amp * 0.34);
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.strokeStyle = b >= 4 ? '#E0F2FE' : '#7DD3FC';
          ctx.globalAlpha = 0.38 + (b / bandCount) * 0.35;
          ctx.lineWidth = 2.4;
          ctx.stroke();
          ctx.restore();
        }
      } else if (activeStyle === 'blue-stripes') {
        const bg = ctx.createLinearGradient(0, 0, width, height);
        bg.addColorStop(0, '#07142D');
        bg.addColorStop(1, '#0C2B5E');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, width, height);

        const stripeColors = ['#0F295C', '#1D4ED8', '#0284C7', '#1E40AF', '#38BDF8'];
        const stripeW = 54;
        const period = stripeW * stripeColors.length;
        const scroll = (elapsed * 92) % period;
        const diag = Math.hypot(width, height) * 1.4;

        ctx.save();
        ctx.translate(width / 2, height / 2);
        ctx.rotate(-Math.PI / 5);
        for (let x = -diag; x < diag; x += stripeW) {
          const idx =
            ((Math.floor((x + diag) / stripeW) % stripeColors.length) +
              stripeColors.length) %
            stripeColors.length;
          ctx.fillStyle = stripeColors[idx];
          ctx.globalAlpha = idx === 4 ? 0.28 : 0.72;
          ctx.fillRect(x + scroll - period, -diag, stripeW + 1, diag * 2);

          // Fine blueprint drafting highlight line
          ctx.fillStyle = '#BAE6FD';
          ctx.globalAlpha = 0.16;
          ctx.fillRect(x + scroll - period, -diag, 2, diag * 2);
        }
        ctx.restore();

        // Subtle scrolling blueprint grid overlay
        const gridStep = 64;
        const gxOff = (elapsed * 24) % gridStep;
        const gyOff = (elapsed * 16) % gridStep;
        ctx.save();
        ctx.strokeStyle = '#93C5FD';
        ctx.globalAlpha = 0.13;
        ctx.lineWidth = 1;
        for (let x = -gridStep + gxOff; x < width + gridStep; x += gridStep) {
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.lineTo(x, height);
          ctx.stroke();
        }
        for (let y = -gridStep + gyOff; y < height + gridStep; y += gridStep) {
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(width, y);
          ctx.stroke();
        }
        ctx.restore();
      } else if (activeStyle === 'blue-chevron') {
        const bg = ctx.createLinearGradient(0, 0, 0, height);
        bg.addColorStop(0, '#081736');
        bg.addColorStop(1, '#030B1D');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, width, height);

        const colors = ['#0F1F4A', '#1E40AF', '#0369A1', '#2563EB', '#06B6D4', '#1D4ED8'];
        const rowH = 44;
        const zigW = 128;
        const peak = 28;
        const period = rowH * colors.length;
        const scrollY = (elapsed * 68) % period;

        for (let y = -period - rowH; y < height + period; y += rowH) {
          const rowIndex = Math.round((y + period + rowH) / rowH);
          const color =
            colors[((rowIndex % colors.length) + colors.length) % colors.length];
          const drawY = y - scrollY;
          ctx.save();
          ctx.beginPath();
          ctx.moveTo(-zigW, drawY + rowH + peak);
          for (let x = -zigW; x <= width + zigW * 2; x += zigW / 2) {
            const isPeak = Math.round((x + zigW) / (zigW / 2)) % 2 === 0;
            ctx.lineTo(x, drawY + (isPeak ? 0 : peak));
          }
          ctx.lineTo(width + zigW * 2, drawY + rowH + peak);
          ctx.closePath();
          ctx.fillStyle = color;
          ctx.globalAlpha = 0.85;
          ctx.fill();

          ctx.beginPath();
          for (let x = -zigW; x <= width + zigW * 2; x += zigW / 2) {
            const isPeak = Math.round((x + zigW) / (zigW / 2)) % 2 === 0;
            const py = drawY + (isPeak ? 0 : peak);
            if (x === -zigW) ctx.moveTo(x, py);
            else ctx.lineTo(x, py);
          }
          ctx.strokeStyle = '#BAE6FD';
          ctx.globalAlpha = 0.25;
          ctx.lineWidth = 2;
          ctx.stroke();
          ctx.restore();
        }
      } else if (activeStyle === 'blue-hex-grid') {
        const bg = ctx.createRadialGradient(
          width * 0.5,
          height * 0.5,
          20,
          width * 0.5,
          height * 0.5,
          Math.hypot(width, height) * 0.65
        );
        bg.addColorStop(0, '#0E2E6B');
        bg.addColorStop(0.55, '#071739');
        bg.addColorStop(1, '#030816');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, width, height);

        const hexR = 42;
        const hexW = Math.sqrt(3) * hexR;
        const hexH = 2 * hexR;
        const rowStep = hexH * 0.75;
        const scrollX = (elapsed * 44) % hexW;
        const scrollY = (elapsed * 26) % (rowStep * 2);

        const rows = Math.ceil(height / rowStep) + 5;
        const cols = Math.ceil(width / hexW) + 5;
        for (let r = -2; r < rows; r++) {
          const offsetX = r % 2 === 0 ? 0 : hexW * 0.5;
          const cy = r * rowStep - scrollY;
          for (let c = -2; c < cols; c++) {
            const cx = c * hexW + offsetX + scrollX;
            const wave =
              0.5 +
              0.5 *
                Math.sin(
                  (cx / width) * Math.PI * 3 +
                    (cy / height) * Math.PI * 2 -
                    elapsed * 1.6
                );
            ctx.save();
            ctx.beginPath();
            for (let k = 0; k < 6; k++) {
              const a = (Math.PI / 3) * k - Math.PI / 6;
              const px = cx + Math.cos(a) * (hexR - 2);
              const py = cy + Math.sin(a) * (hexR - 2);
              if (k === 0) ctx.moveTo(px, py);
              else ctx.lineTo(px, py);
            }
            ctx.closePath();
            ctx.fillStyle = wave > 0.65 ? '#0EA5E9' : wave > 0.35 ? '#1D4ED8' : '#0F2557';
            ctx.globalAlpha = 0.22 + wave * 0.5;
            ctx.fill();
            ctx.strokeStyle = '#7DD3FC';
            ctx.globalAlpha = 0.22 + wave * 0.45;
            ctx.lineWidth = 1.6;
            ctx.stroke();
            ctx.restore();
          }
        }
      } else if (activeStyle === 'blue-polka-scroll') {
        const bg = ctx.createLinearGradient(0, 0, width, height);
        bg.addColorStop(0, '#051937');
        bg.addColorStop(0.5, '#004D7A');
        bg.addColorStop(1, '#082F49');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, width, height);

        const layers = [
          {spacing: 96, r: 10, vx: 22, vy: 18, color: '#1E40AF', alpha: 0.45},
          {spacing: 120, r: 18, vx: 42, vy: 30, color: '#0284C7', alpha: 0.55},
          {spacing: 156, r: 26, vx: 66, vy: 46, color: '#38BDF8', alpha: 0.48},
        ];

        for (let l = 0; l < layers.length; l++) {
          const lay = layers[l];
          const offX = (elapsed * lay.vx) % lay.spacing;
          const offY = (elapsed * lay.vy) % lay.spacing;
          const cols = Math.ceil(width / lay.spacing) + 3;
          const rows = Math.ceil(height / lay.spacing) + 3;

          for (let r = -1; r < rows; r++) {
            const stagger = r % 2 === 0 ? 0 : lay.spacing * 0.5;
            const cy = r * lay.spacing + offY - lay.spacing;
            for (let c = -1; c < cols; c++) {
              const cx = c * lay.spacing + stagger + offX - lay.spacing;
              const pulse =
                0.86 + 0.14 * Math.sin(elapsed * 2.1 + (c + r) * 0.65 + l);
              const rad = lay.r * pulse;

              ctx.save();
              ctx.globalAlpha = lay.alpha;
              ctx.fillStyle = lay.color;
              ctx.beginPath();
              ctx.arc(cx, cy, rad, 0, Math.PI * 2);
              ctx.fill();

              // Crisp concentric outer shimmer ring on mid & near layers
              if (l >= 1) {
                ctx.strokeStyle = '#E0F2FE';
                ctx.globalAlpha = lay.alpha * 0.55;
                ctx.lineWidth = 1.8;
                ctx.beginPath();
                ctx.arc(cx, cy, rad + 6, 0, Math.PI * 2);
                ctx.stroke();
              }

              // Gloss dot highlight
              ctx.fillStyle = '#FFFFFF';
              ctx.globalAlpha = lay.alpha * 0.52;
              ctx.beginPath();
              ctx.arc(cx - rad * 0.3, cy - rad * 0.3, rad * 0.24, 0, Math.PI * 2);
              ctx.fill();
              ctx.restore();
            }
          }
        }
      } else if (activeStyle === 'rainbow-stripes') {
        const stripeColors = [
          '#EF4444',
          '#F97316',
          '#FACC15',
          '#22C55E',
          '#06B6D4',
          '#3B82F6',
          '#6366F1',
          '#A855F7',
          '#EC4899',
        ];
        const stripeW = 48;
        const period = stripeW * stripeColors.length;
        const scroll = (elapsed * 110) % period;
        const diag = Math.hypot(width, height) * 1.45;

        ctx.fillStyle = '#0F172A';
        ctx.fillRect(0, 0, width, height);

        ctx.save();
        ctx.translate(width / 2, height / 2);
        ctx.rotate(-Math.PI / 5);
        for (let x = -diag; x < diag; x += stripeW) {
          const idx =
            ((Math.floor((x + diag) / stripeW) % stripeColors.length) +
              stripeColors.length) %
            stripeColors.length;
          ctx.fillStyle = stripeColors[idx];
          ctx.fillRect(x + scroll - period, -diag, stripeW + 1, diag * 2);

          // Glossy white edge sheen
          ctx.fillStyle = 'rgba(255,255,255,0.22)';
          ctx.fillRect(x + scroll - period, -diag, 6, diag * 2);
        }
        ctx.restore();

        // Subtle vignette for comfortable viewing
        const vig = ctx.createRadialGradient(
          width / 2,
          height / 2,
          Math.min(width, height) * 0.25,
          width / 2,
          height / 2,
          Math.hypot(width, height) * 0.65
        );
        vig.addColorStop(0, 'rgba(0,0,0,0)');
        vig.addColorStop(1, 'rgba(0,0,0,0.38)');
        ctx.fillStyle = vig;
        ctx.fillRect(0, 0, width, height);
      } else if (activeStyle === 'rainbow-waves') {
        const bg = ctx.createLinearGradient(0, 0, 0, height);
        bg.addColorStop(0, '#120826');
        bg.addColorStop(1, '#090D1C');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, width, height);

        const colors = [
          '#EF4444',
          '#F97316',
          '#FACC15',
          '#22C55E',
          '#06B6D4',
          '#3B82F6',
          '#9333EA',
        ];
        for (let b = 0; b < colors.length; b++) {
          const yBase = height * (0.1 + (b / colors.length) * 0.86);
          const amp = 28 + (b % 3) * 14;
          const freq = 0.0048 + (b % 2) * 0.0016;
          const scrollX = elapsed * (72 + b * 18) * (b % 2 === 0 ? 1 : -0.88);

          ctx.save();
          ctx.beginPath();
          ctx.moveTo(0, height);
          for (let x = 0; x <= width + 24; x += 20) {
            const y =
              yBase +
              Math.sin((x + scrollX) * freq + b * 0.9) * amp +
              Math.cos((x + scrollX * 0.7) * freq * 1.85 + b) * (amp * 0.35);
            ctx.lineTo(x, y);
          }
          ctx.lineTo(width, height);
          ctx.closePath();

          const grad = ctx.createLinearGradient(0, yBase - amp, 0, height);
          grad.addColorStop(0, `${colors[b]}EB`);
          grad.addColorStop(0.55, `${colors[b]}99`);
          grad.addColorStop(1, '#0B0B18');
          ctx.fillStyle = grad;
          ctx.fill();

          ctx.beginPath();
          for (let x = 0; x <= width + 24; x += 20) {
            const y =
              yBase +
              Math.sin((x + scrollX) * freq + b * 0.9) * amp +
              Math.cos((x + scrollX * 0.7) * freq * 1.85 + b) * (amp * 0.35);
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.strokeStyle = 'rgba(255,255,255,0.62)';
          ctx.lineWidth = 2.6;
          ctx.stroke();
          ctx.restore();
        }
      } else if (activeStyle === 'rainbow-chevron') {
        const colors = [
          '#FF3B6B',
          '#FF7A1A',
          '#FFD60A',
          '#22C55E',
          '#00B4D8',
          '#3B82F6',
          '#8B5CF6',
        ];
        ctx.fillStyle = '#0D0B18';
        ctx.fillRect(0, 0, width, height);

        const rowH = 44;
        const zigW = 128;
        const peak = 28;
        const period = rowH * colors.length;
        const scrollY = (elapsed * 78) % period;

        for (let y = -period - rowH; y < height + period; y += rowH) {
          const rowIndex = Math.round((y + period + rowH) / rowH);
          const color =
            colors[((rowIndex % colors.length) + colors.length) % colors.length];
          const drawY = y - scrollY;
          ctx.save();
          ctx.beginPath();
          ctx.moveTo(-zigW, drawY + rowH + peak);
          for (let x = -zigW; x <= width + zigW * 2; x += zigW / 2) {
            const isPeak = Math.round((x + zigW) / (zigW / 2)) % 2 === 0;
            ctx.lineTo(x, drawY + (isPeak ? 0 : peak));
          }
          ctx.lineTo(width + zigW * 2, drawY + rowH + peak);
          ctx.closePath();
          ctx.fillStyle = color;
          ctx.globalAlpha = 0.9;
          ctx.fill();

          ctx.beginPath();
          for (let x = -zigW; x <= width + zigW * 2; x += zigW / 2) {
            const isPeak = Math.round((x + zigW) / (zigW / 2)) % 2 === 0;
            const py = drawY + (isPeak ? 0 : peak);
            if (x === -zigW) ctx.moveTo(x, py);
            else ctx.lineTo(x, py);
          }
          ctx.strokeStyle = 'rgba(255,255,255,0.4)';
          ctx.lineWidth = 2;
          ctx.stroke();
          ctx.restore();
        }
      } else if (activeStyle === 'rainbow-checker') {
        const bg = ctx.createLinearGradient(0, 0, width, height);
        bg.addColorStop(0, '#140E21');
        bg.addColorStop(1, '#0B1324');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, width, height);

        const size = 64;
        const offX = (elapsed * 48) % size;
        const offY = (elapsed * 34) % size;
        const hueShift = elapsed * 42;

        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        for (let x = -size + offX; x < width + size; x += size) {
          const idx = Math.floor((x - offX) / size);
          const hue = (((idx * 28 + hueShift) % 360) + 360) % 360;
          ctx.fillStyle = `hsla(${hue}, 92%, 58%, 0.42)`;
          ctx.fillRect(x, 0, size * 0.56, height);
        }
        for (let y = -size + offY; y < height + size; y += size) {
          const idx = Math.floor((y - offY) / size);
          const hue = (((idx * 28 - hueShift * 0.7 + 140) % 360) + 360) % 360;
          ctx.fillStyle = `hsla(${hue}, 94%, 60%, 0.42)`;
          ctx.fillRect(0, y, width, size * 0.56);
        }
        ctx.restore();
      } else if (activeStyle === 'rainbow-rings') {
        const cx = width / 2 + Math.sin(elapsed * 0.42) * Math.min(72, width * 0.06);
        const cy = height / 2 + Math.cos(elapsed * 0.36) * Math.min(48, height * 0.05);
        const maxR = Math.hypot(width, height) * 0.72;
        const ringStep = 34;
        const scroll = (elapsed * 86) % ringStep;
        const hueBase = elapsed * 58;

        ctx.fillStyle = '#090914';
        ctx.fillRect(0, 0, width, height);

        const count = Math.ceil(maxR / ringStep) + 2;
        for (let i = count; i >= 0; i--) {
          const r = i * ringStep + scroll;
          if (r <= 1) continue;
          const hue = (((hueBase - i * 24) % 360) + 360) % 360;
          ctx.save();
          ctx.beginPath();
          ctx.arc(cx, cy, r, 0, Math.PI * 2);
          ctx.fillStyle = `hsl(${hue}, 88%, 54%)`;
          ctx.fill();
          ctx.strokeStyle = 'rgba(255,255,255,0.28)';
          ctx.lineWidth = 2;
          ctx.stroke();
          ctx.restore();
        }
      } else if (activeStyle === 'rainbow-diamonds') {
        ctx.fillStyle = '#0E0B1A';
        ctx.fillRect(0, 0, width, height);

        const dSize = 72;
        const half = dSize / 2;
        const offX = (elapsed * 52) % dSize;
        const offY = (elapsed * 32) % dSize;
        const hueShift = elapsed * 46;

        const cols = Math.ceil(width / dSize) + 4;
        const rows = Math.ceil(height / half) + 4;
        for (let r = -2; r < rows; r++) {
          const stagger = r % 2 === 0 ? 0 : half;
          const cy = r * half + offY - dSize;
          for (let c = -2; c < cols; c++) {
            const cx = c * dSize + stagger + offX - dSize;
            const hue =
              (((c * 24 + r * 18 + hueShift) % 360) + 360) % 360;
            const pulse = 0.88 + 0.12 * Math.sin(elapsed * 2 + c * 0.6 + r * 0.5);

            ctx.save();
            ctx.beginPath();
            ctx.moveTo(cx, cy - half * pulse);
            ctx.lineTo(cx + half * pulse, cy);
            ctx.lineTo(cx, cy + half * pulse);
            ctx.lineTo(cx - half * pulse, cy);
            ctx.closePath();
            ctx.fillStyle = `hsl(${hue}, 90%, 56%)`;
            ctx.globalAlpha = 0.86;
            ctx.fill();
            ctx.strokeStyle = 'rgba(255,255,255,0.34)';
            ctx.lineWidth = 1.6;
            ctx.stroke();
            ctx.restore();
          }
        }
      } else if (activeStyle === 'rainbow-tunnel') {
        ctx.fillStyle = '#080614';
        ctx.fillRect(0, 0, width, height);

        const cx = width / 2;
        const cy = height / 2;
        const maxR = Math.hypot(width, height) * 0.72;
        const arms = 14;
        const steps = 28;
        const baseSpin = elapsed * 0.9;

        ctx.save();
        ctx.translate(cx, cy);
        for (let a = 0; a < arms; a++) {
          const hue = (((a * (360 / arms) + elapsed * 50) % 360) + 360) % 360;
          const angle0 = (a * Math.PI * 2) / arms;
          const angle1 = ((a + 1) * Math.PI * 2) / arms;

          ctx.beginPath();
          for (let s = 0; s <= steps; s++) {
            const t = s / steps;
            const r = t * maxR;
            const twist = t * 4.2 + baseSpin;
            const px = Math.cos(angle0 + twist) * r;
            const py = Math.sin(angle0 + twist) * r;
            if (s === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          for (let s = steps; s >= 0; s--) {
            const t = s / steps;
            const r = t * maxR;
            const twist = t * 4.2 + baseSpin;
            ctx.lineTo(Math.cos(angle1 + twist) * r, Math.sin(angle1 + twist) * r);
          }
          ctx.closePath();
          const grad = ctx.createRadialGradient(0, 0, 8, 0, 0, maxR);
          grad.addColorStop(0, '#FFFFFF');
          grad.addColorStop(0.18, `hsl(${hue}, 96%, 64%)`);
          grad.addColorStop(0.75, `hsl(${hue}, 92%, 50%)`);
          grad.addColorStop(1, `hsl(${hue}, 82%, 22%)`);
          ctx.fillStyle = grad;
          ctx.fill();
        }
        ctx.restore();
      } else if (activeStyle === 'anime-sakura') {
        const sky = ctx.createLinearGradient(0, 0, 0, height);
        sky.addColorStop(0, '#2B1E4A');
        sky.addColorStop(0.38, '#9D4E7B');
        sky.addColorStop(0.72, '#F4A29C');
        sky.addColorStop(1, '#FCEADE');
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, width, height);

        // Glowing low setting sun
        const sunX = width * 0.56;
        const sunY = height * 0.62;
        const sunR = Math.min(width, height) * 0.15;
        const sunGlow = ctx.createRadialGradient(sunX, sunY, sunR * 0.3, sunX, sunY, sunR * 2.2);
        sunGlow.addColorStop(0, '#FFFBEB');
        sunGlow.addColorStop(0.4, 'rgba(254, 215, 170, 0.55)');
        sunGlow.addColorStop(1, 'rgba(254, 215, 170, 0)');
        ctx.fillStyle = sunGlow;
        ctx.beginPath();
        ctx.arc(sunX, sunY, sunR * 2.2, 0, Math.PI * 2);
        ctx.fill();

        // Distant Mount Fuji silhouette
        ctx.fillStyle = '#4A315A';
        ctx.beginPath();
        ctx.moveTo(0, height);
        ctx.lineTo(width * 0.18, height * 0.8);
        ctx.lineTo(width * 0.48, height * 0.56);
        ctx.lineTo(width * 0.58, height * 0.56);
        ctx.lineTo(width * 0.88, height * 0.82);
        ctx.lineTo(width, height * 0.78);
        ctx.lineTo(width, height);
        ctx.closePath();
        ctx.fill();

        // Snow cap
        ctx.fillStyle = '#FCE7F3';
        ctx.beginPath();
        ctx.moveTo(width * 0.48, height * 0.56);
        ctx.lineTo(width * 0.58, height * 0.56);
        ctx.lineTo(width * 0.635, height * 0.63);
        ctx.lineTo(width * 0.56, height * 0.61);
        ctx.lineTo(width * 0.53, height * 0.64);
        ctx.lineTo(width * 0.49, height * 0.61);
        ctx.lineTo(width * 0.425, height * 0.63);
        ctx.closePath();
        ctx.fill();

        // Foreground sakura hill silhouettes
        ctx.fillStyle = '#2B1B36';
        ctx.beginPath();
        ctx.moveTo(0, height);
        ctx.quadraticCurveTo(width * 0.25, height * 0.76, width * 0.55, height * 0.88);
        ctx.quadraticCurveTo(width * 0.8, height * 0.94, width, height * 0.82);
        ctx.lineTo(width, height);
        ctx.closePath();
        ctx.fill();

        // Tumbling cherry blossom petals
        for (const p of sakuraPetals) {
          if (!paused) {
            p.x += (p.vx + Math.sin(elapsed * 1.4 + p.sway) * 28) * dt * speedFactor;
            p.y += p.vy * dt * speedFactor;
            p.rot += p.vRot * dt * speedFactor;
            if (p.x > width + 30) p.x = -30;
            if (p.y > height + 30) {
              p.y = -24;
              p.x = Math.random() * width;
            }
          }
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.scale(1, 0.58 + 0.42 * Math.sin(elapsed * 2.5 + p.sway));
          ctx.fillStyle = p.tint;
          ctx.globalAlpha = 0.88;
          ctx.beginPath();
          ctx.moveTo(0, -p.size * 0.6);
          ctx.bezierCurveTo(p.size * 0.85, -p.size * 0.5, p.size * 0.65, p.size * 0.75, 0, p.size * 0.85);
          ctx.bezierCurveTo(-p.size * 0.65, p.size * 0.75, -p.size * 0.85, -p.size * 0.5, 0, -p.size * 0.6);
          ctx.fill();
          ctx.restore();
        }
      } else if (activeStyle === 'anime-speedlines') {
        ctx.fillStyle = '#FAF3E0';
        ctx.fillRect(0, 0, width, height);

        const cx = width * 0.5 + Math.sin(elapsed * 4.5) * 8;
        const cy = height * 0.5 + Math.cos(elapsed * 3.8) * 6;
        const maxR = Math.hypot(width, height) * 0.7;
        const lines = 78;
        const innerBase = Math.min(width, height) * 0.24;

        // Soft glowing manga aura behind center
        const aura = ctx.createRadialGradient(cx, cy, innerBase * 0.2, cx, cy, maxR * 0.6);
        aura.addColorStop(0, '#FFFFFF');
        aura.addColorStop(0.55, '#FEF3C7');
        aura.addColorStop(1, '#F59E0B33');
        ctx.fillStyle = aura;
        ctx.fillRect(0, 0, width, height);

        for (let i = 0; i < lines; i++) {
          const jitter = Math.floor(elapsed * 14);
          const seed = Math.sin((i + jitter * 1.3) * 12.9898) * 43758.5453;
          const frac = seed - Math.floor(seed);
          const angle = (i / lines) * Math.PI * 2 + (frac - 0.5) * 0.04;
          const thickness = 0.008 + frac * 0.022;
          const innerR = innerBase * (0.68 + frac * 0.72);
          ctx.save();
          ctx.beginPath();
          ctx.moveTo(cx + Math.cos(angle) * innerR, cy + Math.sin(angle) * innerR);
          ctx.lineTo(
            cx + Math.cos(angle - thickness) * maxR,
            cy + Math.sin(angle - thickness) * maxR
          );
          ctx.lineTo(
            cx + Math.cos(angle + thickness) * maxR,
            cy + Math.sin(angle + thickness) * maxR
          );
          ctx.closePath();
          ctx.fillStyle = i % 11 === 0 ? '#DC2626' : '#1E1B18';
          ctx.globalAlpha = i % 11 === 0 ? 0.75 : 0.85;
          ctx.fill();
          ctx.restore();
        }
      } else if (activeStyle === 'anime-rain') {
        const bg = ctx.createLinearGradient(0, 0, 0, height);
        bg.addColorStop(0, '#070B1E');
        bg.addColorStop(0.58, '#17163A');
        bg.addColorStop(1, '#0F0E24');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, width, height);

        // Tokyo skyline silhouette with neon windows
        const horizon = height * 0.78;
        const bCount = 16;
        const bW = width / bCount;
        for (let i = 0; i < bCount; i++) {
          const bh = 80 + ((i * 73) % 190);
          const bx = i * bW;
          ctx.fillStyle = '#0D0C1D';
          ctx.fillRect(bx, horizon - bh, bW + 1, bh + height * 0.25);

          // Glowing neon sign accents
          const neonColor = i % 3 === 0 ? '#EC4899' : i % 3 === 1 ? '#22D3EE' : '#FACC15';
          const flicker = 0.72 + 0.28 * Math.sin(elapsed * 3.1 + i * 2.1);
          ctx.save();
          ctx.globalAlpha = flicker * 0.72;
          ctx.fillStyle = neonColor;
          ctx.shadowColor = neonColor;
          ctx.shadowBlur = 14;
          ctx.fillRect(bx + bW * 0.16, horizon - bh + 18, bW * 0.22, Math.min(48, bh * 0.35));
          ctx.restore();

          // Tiny glowing apartment windows
          ctx.fillStyle = i % 2 === 0 ? 'rgba(253, 224, 71, 0.35)' : 'rgba(103, 232, 249, 0.28)';
          for (let wy = horizon - bh + 16; wy < horizon - 12; wy += 18) {
            for (let wx = bx + 10; wx < bx + bW - 14; wx += 16) {
              if (((Math.floor(wx) + Math.floor(wy)) % 5) === 0) continue;
              ctx.fillRect(wx, wy, 7, 9);
            }
          }
        }

        // Wet street reflection sheen
        const streetGrad = ctx.createLinearGradient(0, horizon, 0, height);
        streetGrad.addColorStop(0, 'rgba(236, 72, 153, 0.22)');
        streetGrad.addColorStop(0.5, 'rgba(6, 182, 212, 0.18)');
        streetGrad.addColorStop(1, 'rgba(9, 13, 31, 0.85)');
        ctx.fillStyle = streetGrad;
        ctx.fillRect(0, horizon, width, height - horizon);

        // Angled neon rain streaks
        for (const d of rainDrops) {
          if (!paused) {
            d.x -= d.speed * 0.22 * dt * speedFactor;
            d.y += d.speed * dt * speedFactor;
            if (d.y > height + 40 || d.x < -60) {
              d.y = -40 - Math.random() * 80;
              d.x = Math.random() * (width + 260);
            }
          }
          ctx.save();
          ctx.strokeStyle = d.color;
          ctx.globalAlpha = d.alpha;
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(d.x, d.y);
          ctx.lineTo(d.x + d.len * 0.22, d.y - d.len);
          ctx.stroke();
          ctx.restore();
        }
      } else if (activeStyle === 'anime-fireflies') {
        const bg = ctx.createLinearGradient(0, 0, 0, height);
        bg.addColorStop(0, '#040D1A');
        bg.addColorStop(0.55, '#0B2432');
        bg.addColorStop(1, '#05151C');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, width, height);

        // Soft moonbeams slanting through forest canopy
        ctx.save();
        for (let i = 0; i < 4; i++) {
          const rx = width * (0.18 + i * 0.22) + Math.sin(elapsed * 0.25 + i) * 20;
          const beam = ctx.createLinearGradient(rx, 0, rx - 120, height);
          beam.addColorStop(0, 'rgba(186, 230, 253, 0.14)');
          beam.addColorStop(1, 'rgba(186, 230, 253, 0)');
          ctx.fillStyle = beam;
          ctx.beginPath();
          ctx.moveTo(rx - 40, 0);
          ctx.lineTo(rx + 60, 0);
          ctx.lineTo(rx - 60, height);
          ctx.lineTo(rx - 200, height);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();

        // Cedar tree silhouettes
        const treeCount = 12;
        ctx.fillStyle = '#040D14';
        for (let i = 0; i < treeCount; i++) {
          const tx = (i / (treeCount - 1)) * width + Math.sin(i * 4.1) * 18;
          const tw = 22 + (i % 3) * 14;
          ctx.fillRect(tx - tw / 2, 0, tw, height);
        }

        // Drifting warm glowing fireflies
        for (const f of fireflies) {
          if (!paused) {
            f.x += (f.vx + Math.sin(elapsed * 0.9 + f.phase) * 16) * dt * speedFactor;
            f.y += (f.vy + Math.cos(elapsed * 0.7 + f.phase) * 12) * dt * speedFactor;
            if (f.x < -20) f.x = width + 20;
            if (f.x > width + 20) f.x = -20;
            if (f.y < height * 0.15) f.y = height * 0.92;
            if (f.y > height * 0.96) f.y = height * 0.2;
          }
          const glow = 0.28 + 0.72 * Math.pow(0.5 + 0.5 * Math.sin(elapsed * 2.1 + f.phase), 2);
          ctx.save();
          const fg = ctx.createRadialGradient(f.x, f.y, 0.5, f.x, f.y, f.r * 5.2);
          fg.addColorStop(0, '#FFFFFF');
          fg.addColorStop(0.28, f.hue);
          fg.addColorStop(1, 'rgba(190, 242, 100, 0)');
          ctx.globalAlpha = glow;
          ctx.fillStyle = fg;
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.r * 5.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      } else if (activeStyle === 'anime-lanterns') {
        const waterY = height * 0.78;
        const sky = ctx.createLinearGradient(0, 0, 0, waterY);
        sky.addColorStop(0, '#070E24');
        sky.addColorStop(0.55, '#2E1B47');
        sky.addColorStop(1, '#7C2D12');
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, width, waterY);

        const water = ctx.createLinearGradient(0, waterY, 0, height);
        water.addColorStop(0, '#451A03');
        water.addColorStop(0.4, '#1E1B38');
        water.addColorStop(1, '#090B1A');
        ctx.fillStyle = water;
        ctx.fillRect(0, waterY, width, height - waterY);

        for (const l of lanterns) {
          if (!paused) {
            l.y -= l.vy * dt * speedFactor;
            l.x += Math.sin(elapsed * 0.65 + l.sway) * 14 * dt * speedFactor;
            if (l.y < -40) {
              l.y = waterY - 8;
              l.x = Math.random() * width;
            }
          }
          const lw = l.size * 0.9;
          const lh = l.size * 1.25;
          ctx.save();
          const lg = ctx.createRadialGradient(l.x, l.y, 1, l.x, l.y, l.size * 2.8);
          lg.addColorStop(0, 'rgba(254, 243, 199, 0.72)');
          lg.addColorStop(0.4, `${l.warm}66`);
          lg.addColorStop(1, 'rgba(251, 146, 60, 0)');
          ctx.fillStyle = lg;
          ctx.beginPath();
          ctx.arc(l.x, l.y, l.size * 2.8, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = l.warm;
          ctx.beginPath();
          ctx.roundRect(l.x - lw / 2, l.y - lh / 2, lw, lh, 4);
          ctx.fill();
          ctx.fillStyle = '#FEF9C3';
          ctx.fillRect(l.x - lw * 0.25, l.y + lh * 0.14, lw * 0.5, lh * 0.22);
          ctx.restore();

          // Soft shimmering water reflection
          const ry = waterY + (waterY - l.y) * 0.22;
          if (ry > waterY && ry < height) {
            ctx.save();
            ctx.globalAlpha = 0.22;
            ctx.fillStyle = l.warm;
            ctx.fillRect(
              l.x - lw * 0.8 + Math.sin(elapsed * 2 + l.sway) * 6,
              ry,
              lw * 1.6,
              3.5
            );
            ctx.restore();
          }
        }
      } else if (activeStyle === 'anime-torii') {
        const bg = ctx.createLinearGradient(0, 0, 0, height);
        bg.addColorStop(0, '#14112E');
        bg.addColorStop(0.46, '#4C2555');
        bg.addColorStop(0.84, '#B94E5C');
        bg.addColorStop(1, '#2B1629');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, width, height);

        // Glowing crescent moon
        const mx = width * 0.24;
        const my = height * 0.24;
        ctx.save();
        ctx.fillStyle = '#FEF3C7';
        ctx.shadowColor = '#FDE68A';
        ctx.shadowBlur = 24;
        ctx.beginPath();
        ctx.arc(mx, my, 40, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.fillStyle = '#1E1538';
        ctx.beginPath();
        ctx.arc(mx + 14, my - 8, 36, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Drifting misty cloud bands
        ctx.save();
        for (let i = 0; i < 4; i++) {
          const cx = ((elapsed * (18 + i * 7) + i * 320) % (width + 420)) - 210;
          const cy = height * (0.38 + i * 0.12);
          ctx.fillStyle = 'rgba(255, 228, 230, 0.14)';
          ctx.beginPath();
          ctx.ellipse(cx, cy, 160 + i * 24, 22 + i * 4, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();

        // Distant hills
        ctx.fillStyle = '#24142D';
        ctx.beginPath();
        ctx.moveTo(0, height);
        ctx.quadraticCurveTo(width * 0.3, height * 0.68, width * 0.65, height * 0.78);
        ctx.quadraticCurveTo(width * 0.85, height * 0.82, width, height * 0.72);
        ctx.lineTo(width, height);
        ctx.closePath();
        ctx.fill();

        // Crimson Torii gate silhouette
        const gx = width * 0.54;
        const gy = height * 0.86;
        const gateH = Math.min(height * 0.54, 340);
        const gateW = gateH * 0.92;
        ctx.save();
        ctx.fillStyle = '#B91C1C';
        ctx.strokeStyle = '#7F1D1D';
        ctx.lineWidth = 3;
        // Pillars
        ctx.fillRect(gx - gateW * 0.34, gy - gateH * 0.82, gateW * 0.08, gateH * 0.85);
        ctx.fillRect(gx + gateW * 0.26, gy - gateH * 0.82, gateW * 0.08, gateH * 0.85);
        // Lower crossbar (nuki)
        ctx.fillRect(gx - gateW * 0.48, gy - gateH * 0.66, gateW * 0.96, gateH * 0.075);
        // Upper curved lintel (kasagi)
        ctx.beginPath();
        ctx.moveTo(gx - gateW * 0.58, gy - gateH * 0.92);
        ctx.quadraticCurveTo(gx, gy - gateH * 0.78, gx + gateW * 0.58, gy - gateH * 0.92);
        ctx.lineTo(gx + gateW * 0.54, gy - gateH * 0.81);
        ctx.quadraticCurveTo(gx, gy - gateH * 0.69, gx - gateW * 0.54, gy - gateH * 0.81);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#1E1122';
        ctx.fillRect(gx - gateW * 0.055, gy - gateH * 0.78, gateW * 0.11, gateH * 0.12);
        ctx.restore();

        // Fluttering breeze ribbons
        ctx.save();
        for (let r = 0; r < 5; r++) {
          const rx = ((elapsed * (110 + r * 20) + r * 260) % (width + 320)) - 160;
          const ry = height * (0.28 + r * 0.11);
          ctx.beginPath();
          for (let k = 0; k < 140; k += 10) {
            const py = ry + Math.sin(k * 0.05 + elapsed * 3 + r) * 14;
            if (k === 0) ctx.moveTo(rx - k, py);
            else ctx.lineTo(rx - k, py);
          }
          ctx.strokeStyle = 'rgba(255, 241, 242, 0.35)';
          ctx.lineWidth = 2;
          ctx.lineCap = 'round';
          ctx.stroke();
        }
        ctx.restore();
      } else if (activeStyle === 'anime-kaleido-magic') {
        const bg = ctx.createRadialGradient(
          width / 2,
          height / 2,
          10,
          width / 2,
          height / 2,
          Math.hypot(width, height) * 0.62
        );
        bg.addColorStop(0, '#581C87');
        bg.addColorStop(0.5, '#2E1065');
        bg.addColorStop(1, '#0F0720');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, width, height);

        const cx = width / 2;
        const cy = height / 2;
        const R = Math.min(width, height) * 0.36;

        ctx.save();
        ctx.translate(cx, cy);
        ctx.shadowColor = '#F472B6';
        ctx.shadowBlur = 18;

        // Outer rune circle rings
        ctx.strokeStyle = '#FDE047';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, 0, R, 0, Math.PI * 2);
        ctx.stroke();
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(0, 0, R * 0.88, 0, Math.PI * 2);
        ctx.stroke();

        // Rotating tick glyphs between rings
        ctx.save();
        ctx.rotate(elapsed * 0.32);
        for (let i = 0; i < 36; i++) {
          const a = (i * Math.PI * 2) / 36;
          ctx.strokeStyle = i % 3 === 0 ? '#FFFFFF' : '#F472B6';
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * R * 0.89, Math.sin(a) * R * 0.89);
          ctx.lineTo(Math.cos(a) * R * 0.99, Math.sin(a) * R * 0.99);
          ctx.stroke();
        }
        ctx.restore();

        // Counter-rotating hexagram star
        ctx.save();
        ctx.rotate(-elapsed * 0.48);
        for (let t = 0; t < 2; t++) {
          ctx.beginPath();
          for (let v = 0; v < 3; v++) {
            const a = (v * Math.PI * 2) / 3 + t * Math.PI;
            const px = Math.cos(a) * R * 0.85;
            const py = Math.sin(a) * R * 0.85;
            if (v === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.closePath();
          ctx.strokeStyle = t === 0 ? '#FDE047' : '#F9A8D4';
          ctx.lineWidth = 2.8;
          ctx.stroke();
        }
        ctx.restore();

        // Center pulsing star core
        const pulse = 0.86 + 0.14 * Math.sin(elapsed * 3.1);
        ctx.fillStyle = '#FFFBEB';
        ctx.shadowColor = '#FDE047';
        ctx.shadowBlur = 26;
        drawFourPointStar(ctx, 0, 0, R * 0.32 * pulse);
        ctx.restore();

        // Rising pink/gold fairy sparks
        for (let i = 0; i < 36; i++) {
          const s = sparkles[i];
          if (!paused) {
            s.y -= (24 + (i % 5) * 8) * dt * speedFactor;
            if (s.y < -20) {
              s.y = height + 20;
              s.x = Math.random() * width;
            }
          }
          ctx.save();
          ctx.fillStyle = i % 2 === 0 ? '#FDE047' : '#F9A8D4';
          ctx.globalAlpha = 0.45 + 0.55 * Math.abs(Math.sin(elapsed * 2.5 + s.phase));
          drawFourPointStar(ctx, s.x, s.y, 4 + (i % 4) * 2.5);
          ctx.restore();
        }
      } else if (activeStyle === 'anime-cyber-grid') {
        const horizon = height * 0.54;
        const sky = ctx.createLinearGradient(0, 0, 0, horizon);
        sky.addColorStop(0, '#09031C');
        sky.addColorStop(0.55, '#4A0D52');
        sky.addColorStop(1, '#EC4899');
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, width, horizon);

        // Segmented retro anime sun
        const sunR = Math.min(width, height) * 0.18;
        const sunX = width / 2;
        const sunY = horizon - sunR * 0.25;
        ctx.save();
        ctx.beginPath();
        ctx.arc(sunX, sunY, sunR, 0, Math.PI * 2);
        ctx.clip();
        const sunGrad = ctx.createLinearGradient(0, sunY - sunR, 0, sunY + sunR);
        sunGrad.addColorStop(0, '#FEF08A');
        sunGrad.addColorStop(0.5, '#FB923C');
        sunGrad.addColorStop(1, '#DB2777');
        ctx.fillStyle = sunGrad;
        ctx.fillRect(sunX - sunR, sunY - sunR, sunR * 2, sunR * 2);
        // Horizontal scan slices
        ctx.fillStyle = '#3B0764';
        for (let s = 0; s < 6; s++) {
          ctx.fillRect(sunX - sunR, sunY + s * (sunR * 0.16), sunR * 2, 2 + s * 2.1);
        }
        ctx.restore();

        // Ground plane + scrolling neon perspective grid
        const floor = ctx.createLinearGradient(0, horizon, 0, height);
        floor.addColorStop(0, '#1E1B4B');
        floor.addColorStop(1, '#090518');
        ctx.fillStyle = floor;
        ctx.fillRect(0, horizon, width, height - horizon);

        ctx.save();
        ctx.strokeStyle = '#22D3EE';
        ctx.shadowColor = '#06B6D4';
        ctx.shadowBlur = 8;
        ctx.lineWidth = 1.6;
        // Converging vertical rails
        for (let i = -10; i <= 10; i++) {
          ctx.beginPath();
          ctx.moveTo(width / 2 + i * 28, horizon);
          ctx.lineTo(width / 2 + i * (width * 0.18), height);
          ctx.stroke();
        }
        // Scrolling horizontal bars
        const rows = 12;
        const speedZ = (elapsed * 0.9) % 1;
        for (let r = 0; r < rows; r++) {
          const t = (r + speedZ) / rows;
          const y = horizon + Math.pow(t, 2.3) * (height - horizon);
          ctx.globalAlpha = 0.25 + t * 0.75;
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(width, y);
          ctx.stroke();
        }
        ctx.restore();
      } else if (activeStyle === 'anime-clouds') {
        const sky = ctx.createLinearGradient(0, 0, 0, height);
        sky.addColorStop(0, '#0284C7');
        sky.addColorStop(0.55, '#38BDF8');
        sky.addColorStop(0.84, '#E0F2FE');
        sky.addColorStop(1, '#BAE6FD');
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, width, height);

        // Cel-shaded drifting cumulus cloud banks
        for (let c = 0; c < 6; c++) {
          const cloudW = 240 + (c % 3) * 110;
          const cx = ((elapsed * (18 + (c % 3) * 10) + c * 290) % (width + cloudW * 2)) - cloudW;
          const cy = height * (0.24 + (c % 3) * 0.18);
          ctx.save();
          // Shadow base
          ctx.fillStyle = '#BAE6FD';
          ctx.beginPath();
          ctx.arc(cx - cloudW * 0.26, cy + 12, cloudW * 0.2, 0, Math.PI * 2);
          ctx.arc(cx, cy, cloudW * 0.28, 0, Math.PI * 2);
          ctx.arc(cx + cloudW * 0.26, cy + 14, cloudW * 0.21, 0, Math.PI * 2);
          ctx.fill();
          // Crisp bright cel highlight
          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath();
          ctx.arc(cx - cloudW * 0.26, cy + 2, cloudW * 0.19, 0, Math.PI * 2);
          ctx.arc(cx, cy - 12, cloudW * 0.27, 0, Math.PI * 2);
          ctx.arc(cx + cloudW * 0.25, cy + 4, cloudW * 0.19, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        // Sunlit meadow rolling hills
        ctx.fillStyle = '#65A30D';
        ctx.beginPath();
        ctx.moveTo(0, height);
        ctx.quadraticCurveTo(width * 0.28, height * 0.72, width * 0.62, height * 0.84);
        ctx.quadraticCurveTo(width * 0.86, height * 0.9, width, height * 0.78);
        ctx.lineTo(width, height);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = '#4D7C0F';
        ctx.beginPath();
        ctx.moveTo(0, height);
        ctx.quadraticCurveTo(width * 0.38, height * 0.86, width * 0.76, height * 0.92);
        ctx.lineTo(width, height * 0.88);
        ctx.lineTo(width, height);
        ctx.closePath();
        ctx.fill();
      } else if (activeStyle === 'anime-shooting-stars') {
        const sky = ctx.createLinearGradient(0, 0, 0, height);
        sky.addColorStop(0, '#04071A');
        sky.addColorStop(0.48, '#172554');
        sky.addColorStop(0.78, '#701A75');
        sky.addColorStop(0.92, '#F472B6');
        sky.addColorStop(1, '#FDE68A');
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, width, height);

        // Sparkling twilight stars
        for (let i = 0; i < 110; i++) {
          const s = parallaxStars[i];
          const tw = 0.4 + 0.6 * Math.abs(Math.sin(elapsed * 2 + s.phase));
          ctx.save();
          ctx.globalAlpha = tw;
          ctx.fillStyle = i % 7 === 0 ? '#FEF08A' : '#FFFFFF';
          ctx.beginPath();
          ctx.arc(s.x, s.y * 0.84, i % 9 === 0 ? 2.6 : 1.3, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        // Signature twin-tail glowing wish comets
        for (const wc of wishComets) {
          if (!paused) {
            wc.progress = (wc.progress + wc.speed * dt * speedFactor) % 1.45;
          }
          if (wc.progress > 1) continue;
          const p = wc.progress;
          const hx = width * (wc.startX - p * 0.95);
          const hy = height * (wc.startY + p * 0.52);
          const tx = hx + 220;
          const ty = hy - 120;

          ctx.save();
          const tail = ctx.createLinearGradient(hx, hy, tx, ty);
          tail.addColorStop(0, '#FFFFFF');
          tail.addColorStop(0.25, '#67E8F9');
          tail.addColorStop(0.55, '#F472B6');
          tail.addColorStop(1, 'rgba(255,255,255,0)');
          ctx.strokeStyle = tail;
          ctx.lineWidth = 4.5;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(hx, hy);
          ctx.lineTo(tx, ty);
          ctx.stroke();

          ctx.fillStyle = '#FFFFFF';
          ctx.shadowColor = '#67E8F9';
          ctx.shadowBlur = 18;
          ctx.beginPath();
          ctx.arc(hx, hy, 4.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        // Quiet ridge silhouette
        ctx.fillStyle = '#0B0916';
        ctx.beginPath();
        ctx.moveTo(0, height);
        ctx.lineTo(0, height * 0.88);
        ctx.quadraticCurveTo(width * 0.35, height * 0.82, width * 0.68, height * 0.9);
        ctx.lineTo(width, height * 0.84);
        ctx.lineTo(width, height);
        ctx.closePath();
        ctx.fill();
      } else if (activeStyle === 'bounce-dvd-logo') {
        ctx.fillStyle = '#07070D';
        ctx.fillRect(0, 0, width, height);

        if (!paused) {
          dvdBadge.x += dvdBadge.vx * dt * speedFactor;
          dvdBadge.y += dvdBadge.vy * dt * speedFactor;
          dvdBadge.cornerFlash = Math.max(0, dvdBadge.cornerFlash - dt * 1.4);
          let hitX = false;
          let hitY = false;
          if (dvdBadge.x < 0) {
            dvdBadge.x = 0;
            dvdBadge.vx = Math.abs(dvdBadge.vx);
            hitX = true;
          } else if (dvdBadge.x + dvdBadge.w > width) {
            dvdBadge.x = width - dvdBadge.w;
            dvdBadge.vx = -Math.abs(dvdBadge.vx);
            hitX = true;
          }
          if (dvdBadge.y < 0) {
            dvdBadge.y = 0;
            dvdBadge.vy = Math.abs(dvdBadge.vy);
            hitY = true;
          } else if (dvdBadge.y + dvdBadge.h > height) {
            dvdBadge.y = height - dvdBadge.h;
            dvdBadge.vy = -Math.abs(dvdBadge.vy);
            hitY = true;
          }
          if (hitX || hitY) {
            dvdBadge.colorIdx = (dvdBadge.colorIdx + 1) % CRAYON_PALETTE.length;
            emitBounceBurst(
              dvdBadge.x + dvdBadge.w / 2,
              dvdBadge.y + dvdBadge.h / 2,
              CRAYON_PALETTE[dvdBadge.colorIdx]
            );
            if (hitX && hitY) dvdBadge.cornerFlash = 1;
          }
        }

        if (dvdBadge.cornerFlash > 0.02) {
          ctx.fillStyle = `rgba(255,255,255,${dvdBadge.cornerFlash * 0.25})`;
          ctx.fillRect(0, 0, width, height);
        }
        drawBounceBursts();

        const col = CRAYON_PALETTE[dvdBadge.colorIdx];
        ctx.save();
        ctx.translate(dvdBadge.x + dvdBadge.w / 2, dvdBadge.y + dvdBadge.h / 2);
        ctx.shadowColor = col;
        ctx.shadowBlur = 26;
        ctx.fillStyle = col;
        ctx.font = 'italic 900 54px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('DVD', 0, -10);
        ctx.beginPath();
        ctx.ellipse(0, 24, 62, 11, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#07070D';
        ctx.beginPath();
        ctx.ellipse(0, 24, 22, 4, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else if (activeStyle === 'bounce-rubber-balls') {
        const bg = ctx.createLinearGradient(0, 0, 0, height);
        bg.addColorStop(0, '#070D21');
        bg.addColorStop(0.84, '#0E1B3D');
        bg.addColorStop(1, '#1A132F');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, width, height);
        const floorY = height * 0.88;
        ctx.fillStyle = 'rgba(255,255,255,0.06)';
        ctx.fillRect(0, floorY, width, height - floorY);

        for (const gb of gravityBalls) {
          if (!paused) {
            gb.vy += 880 * dt * speedFactor;
            gb.x += gb.vx * dt * speedFactor;
            gb.y += gb.vy * dt * speedFactor;
            gb.squash = Math.max(0, gb.squash - dt * 5);
            if (gb.x - gb.r < 0) {
              gb.x = gb.r;
              gb.vx = Math.abs(gb.vx);
            } else if (gb.x + gb.r > width) {
              gb.x = width - gb.r;
              gb.vx = -Math.abs(gb.vx);
            }
            if (gb.y + gb.r > floorY) {
              gb.y = floorY - gb.r;
              gb.vy = -Math.max(460, Math.abs(gb.vy) * 0.96);
              gb.squash = 1;
              emitBounceBurst(gb.x, floorY, gb.color);
            }
          }
          const hRatio = Math.max(0.25, 1 - (floorY - gb.y) / height);
          ctx.fillStyle = `rgba(0,0,0,${0.42 * hRatio})`;
          ctx.beginPath();
          ctx.ellipse(gb.x, floorY + 3, gb.r * (0.6 + hRatio * 0.5), 7, 0, 0, Math.PI * 2);
          ctx.fill();

          const sx = 1 + gb.squash * 0.24;
          const sy = 1 - gb.squash * 0.2;
          ctx.save();
          ctx.translate(gb.x, gb.y);
          ctx.scale(sx, sy);
          const g = ctx.createRadialGradient(-gb.r * 0.3, -gb.r * 0.32, 2, 0, 0, gb.r);
          g.addColorStop(0, '#FFFFFF');
          g.addColorStop(0.25, gb.color);
          g.addColorStop(1, '#0B1026');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(0, 0, gb.r, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        drawBounceBursts();
      } else if (activeStyle === 'bounce-crayon-box') {
        ctx.fillStyle = '#151221';
        ctx.fillRect(0, 0, width, height);
        for (const b of bounceBodies.slice(0, 12)) {
          stepBounceBody(b, 56, (hx, hy) => emitBounceBurst(hx, hy, b.color));
          ctx.save();
          ctx.translate(b.x, b.y);
          ctx.rotate(b.angle);
          const s = 0.78 + (b.squash * 0.14);
          ctx.scale(s, 1 / s);
          drawCrayonStick(ctx, b.color, 118, 20);
          ctx.restore();
        }
        drawBounceBursts();
      } else if (activeStyle === 'bounce-hearts') {
        const bg = ctx.createLinearGradient(0, 0, width, height);
        bg.addColorStop(0, '#2A081A');
        bg.addColorStop(1, '#120614');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, width, height);
        for (const b of bounceBodies) {
          stepBounceBody(b, b.r * 1.1, (hx, hy) => emitBounceBurst(hx, hy, '#FB7185'));
          const pulse = 1 + 0.08 * Math.sin(elapsed * 4 + b.phase) + b.squash * 0.22;
          ctx.save();
          ctx.translate(b.x, b.y + 4);
          ctx.scale(pulse, pulse);
          ctx.shadowColor = b.color;
          ctx.shadowBlur = 18;
          ctx.fillStyle = b.color;
          drawHeartPath(b.r * 1.1);
          ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,0.42)';
          ctx.beginPath();
          ctx.arc(-b.r * 0.34, -b.r * 0.24, b.r * 0.18, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        drawBounceBursts();
      } else if (activeStyle === 'bounce-stars') {
        const bg = ctx.createRadialGradient(width / 2, height / 2, 10, width / 2, height / 2, Math.hypot(width, height) * 0.65);
        bg.addColorStop(0, '#1E1B4B');
        bg.addColorStop(1, '#050816');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, width, height);
        for (const b of bounceBodies) {
          stepBounceBody(b, b.r, (hx, hy) => emitBounceBurst(hx, hy, '#FDE047'));
          if (b.trail.length > 2) {
            ctx.save();
            ctx.beginPath();
            ctx.moveTo(b.trail[0].x, b.trail[0].y);
            for (const pt of b.trail) ctx.lineTo(pt.x, pt.y);
            ctx.strokeStyle = '#FDE047';
            ctx.globalAlpha = 0.24;
            ctx.lineWidth = b.r * 0.45;
            ctx.lineCap = 'round';
            ctx.stroke();
            ctx.restore();
          }
          ctx.save();
          ctx.translate(b.x, b.y);
          ctx.rotate(b.angle);
          ctx.shadowColor = '#FACC15';
          ctx.shadowBlur = 18;
          ctx.fillStyle = '#FDE047';
          drawStarPath(b.r * 1.1, b.r * 0.48, 5);
          ctx.fill();
          ctx.restore();
        }
        drawBounceBursts();
      } else if (activeStyle === 'bounce-diamonds') {
        ctx.fillStyle = '#070B18';
        ctx.fillRect(0, 0, width, height);
        for (const b of bounceBodies) {
          stepBounceBody(b, b.r, (hx, hy) => emitBounceBurst(hx, hy, b.color));
          ctx.save();
          ctx.translate(b.x, b.y);
          ctx.rotate(b.angle * 0.6);
          ctx.shadowColor = b.color;
          ctx.shadowBlur = 20;
          ctx.beginPath();
          ctx.moveTo(0, -b.r * 1.15);
          ctx.lineTo(b.r * 0.85, 0);
          ctx.lineTo(0, b.r * 1.15);
          ctx.lineTo(-b.r * 0.85, 0);
          ctx.closePath();
          ctx.fillStyle = b.color;
          ctx.fill();
          ctx.strokeStyle = 'rgba(255,255,255,0.72)';
          ctx.lineWidth = 2;
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(0, -b.r * 1.15);
          ctx.lineTo(0, b.r * 1.15);
          ctx.moveTo(-b.r * 0.85, 0);
          ctx.lineTo(b.r * 0.85, 0);
          ctx.strokeStyle = 'rgba(255,255,255,0.35)';
          ctx.stroke();
          ctx.restore();
        }
        drawBounceBursts();
      } else if (activeStyle === 'bounce-slime') {
        const bg = ctx.createLinearGradient(0, 0, 0, height);
        bg.addColorStop(0, '#042F2E');
        bg.addColorStop(1, '#021210');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, width, height);
        for (const b of bounceBodies.slice(0, 11)) {
          stepBounceBody(b, b.r * 1.15, (hx, hy) => emitBounceBurst(hx, hy, '#4ADE80'));
          const sx = 1 + 0.14 * Math.sin(elapsed * 5 + b.phase) + b.squash * 0.25;
          const sy = 1 - 0.12 * Math.sin(elapsed * 5 + b.phase) - b.squash * 0.18;
          ctx.save();
          ctx.translate(b.x, b.y);
          ctx.scale(sx, sy);
          ctx.fillStyle = b.color;
          ctx.globalAlpha = 0.84;
          ctx.beginPath();
          ctx.arc(0, 0, b.r * 1.08, Math.PI, 0);
          ctx.quadraticCurveTo(b.r * 1.18, b.r * 0.82, 0, b.r * 0.72);
          ctx.quadraticCurveTo(-b.r * 1.18, b.r * 0.82, -b.r * 1.08, 0);
          ctx.fill();
          ctx.fillStyle = '#0B1026';
          ctx.beginPath();
          ctx.arc(-b.r * 0.34, -b.r * 0.05, b.r * 0.14, 0, Math.PI * 2);
          ctx.arc(b.r * 0.34, -b.r * 0.05, b.r * 0.14, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,0.5)';
          ctx.beginPath();
          ctx.ellipse(-b.r * 0.35, -b.r * 0.55, b.r * 0.24, b.r * 0.12, -0.45, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        drawBounceBursts();
      } else if (activeStyle === 'bounce-beach-balls') {
        const sky = ctx.createLinearGradient(0, 0, 0, height);
        sky.addColorStop(0, '#0284C7');
        sky.addColorStop(0.75, '#7DD3FC');
        sky.addColorStop(1, '#FDE68A');
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, width, height);
        const segColors = ['#EF4444', '#FFFFFF', '#3B82F6', '#FACC15', '#22C55E', '#FFFFFF'];
        for (const b of bounceBodies.slice(0, 10)) {
          stepBounceBody(b, b.r * 1.18);
          ctx.save();
          ctx.translate(b.x, b.y);
          ctx.rotate(b.angle);
          const rr = b.r * 1.16;
          for (let s = 0; s < 6; s++) {
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.arc(0, 0, rr, (s * Math.PI) / 3, ((s + 1) * Math.PI) / 3);
            ctx.closePath();
            ctx.fillStyle = segColors[s];
            ctx.fill();
          }
          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath();
          ctx.arc(0, 0, rr * 0.22, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = 'rgba(0,0,0,0.16)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(0, 0, rr, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
      } else if (activeStyle === 'bounce-basketball') {
        const bg = ctx.createLinearGradient(0, 0, 0, height);
        bg.addColorStop(0, '#1C1917');
        bg.addColorStop(0.84, '#292524');
        bg.addColorStop(0.84, '#B45309');
        bg.addColorStop(1, '#78350F');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, width, height);
        const floorY = height * 0.84;
        for (const gb of gravityBalls.slice(0, 7)) {
          if (!paused) {
            gb.vy += 940 * dt * speedFactor;
            gb.x += gb.vx * dt * speedFactor;
            gb.y += gb.vy * dt * speedFactor;
            gb.angle += gb.vAngle * dt * speedFactor;
            gb.squash = Math.max(0, gb.squash - dt * 5);
            if (gb.x - gb.r < 0) {
              gb.x = gb.r;
              gb.vx = Math.abs(gb.vx);
            } else if (gb.x + gb.r > width) {
              gb.x = width - gb.r;
              gb.vx = -Math.abs(gb.vx);
            }
            if (gb.y + gb.r > floorY) {
              gb.y = floorY - gb.r;
              gb.vy = -Math.max(520, Math.abs(gb.vy) * 0.94);
              gb.squash = 1;
            }
          }
          ctx.save();
          ctx.translate(gb.x, gb.y);
          ctx.scale(1 + gb.squash * 0.2, 1 - gb.squash * 0.16);
          ctx.rotate(gb.angle);
          const grad = ctx.createRadialGradient(-gb.r * 0.3, -gb.r * 0.3, 2, 0, 0, gb.r);
          grad.addColorStop(0, '#FB923C');
          grad.addColorStop(0.65, '#EA580C');
          grad.addColorStop(1, '#7C2D12');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(0, 0, gb.r, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#1C1917';
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.arc(0, 0, gb.r, 0, Math.PI * 2);
          ctx.moveTo(-gb.r, 0);
          ctx.lineTo(gb.r, 0);
          ctx.moveTo(0, -gb.r);
          ctx.lineTo(0, gb.r);
          ctx.stroke();
          ctx.restore();
        }
      } else if (activeStyle === 'bounce-music-notes') {
        const bg = ctx.createLinearGradient(0, 0, width, height);
        bg.addColorStop(0, '#0F0724');
        bg.addColorStop(1, '#1E1B4B');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, width, height);
        for (const b of bounceBodies) {
          stepBounceBody(b, b.r * 1.1, (hx, hy) => emitBounceBurst(hx, hy, b.color));
          ctx.save();
          ctx.translate(b.x, b.y);
          ctx.rotate(Math.sin(elapsed * 2 + b.phase) * 0.25);
          ctx.shadowColor = b.color;
          ctx.shadowBlur = 18;
          ctx.fillStyle = b.color;
          ctx.strokeStyle = b.color;
          ctx.lineWidth = 5;
          ctx.beginPath();
          ctx.ellipse(-b.r * 0.2, b.r * 0.35, b.r * 0.42, b.r * 0.28, -0.35, 0, Math.PI * 2);
          ctx.fill();
          ctx.beginPath();
          ctx.moveTo(b.r * 0.14, b.r * 0.28);
          ctx.lineTo(b.r * 0.14, -b.r * 0.72);
          ctx.quadraticCurveTo(b.r * 0.65, -b.r * 0.55, b.r * 0.58, -b.r * 0.12);
          ctx.stroke();
          ctx.restore();
        }
        drawBounceBursts();
      } else if (activeStyle === 'bounce-butterflies') {
        const bg = ctx.createLinearGradient(0, 0, 0, height);
        bg.addColorStop(0, '#1E293B');
        bg.addColorStop(0.55, '#4C1D95');
        bg.addColorStop(1, '#0F172A');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, width, height);
        for (const b of bounceBodies) {
          stepBounceBody(b, b.r);
          const flap = 0.35 + 0.65 * Math.abs(Math.sin(elapsed * 9 + b.phase));
          ctx.save();
          ctx.translate(b.x, b.y);
          ctx.rotate(Math.atan2(b.vy, b.vx) + Math.PI / 2);
          ctx.fillStyle = b.color;
          ctx.globalAlpha = 0.9;
          ctx.beginPath();
          ctx.ellipse(-b.r * 0.55 * flap, -b.r * 0.2, b.r * 0.65 * flap, b.r * 0.42, -0.3, 0, Math.PI * 2);
          ctx.ellipse(b.r * 0.55 * flap, -b.r * 0.2, b.r * 0.65 * flap, b.r * 0.42, 0.3, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = b.secondary;
          ctx.beginPath();
          ctx.ellipse(-b.r * 0.4 * flap, b.r * 0.35, b.r * 0.46 * flap, b.r * 0.32, 0.3, 0, Math.PI * 2);
          ctx.ellipse(b.r * 0.4 * flap, b.r * 0.35, b.r * 0.46 * flap, b.r * 0.32, -0.3, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      } else if (activeStyle === 'bounce-pixel-blocks') {
        ctx.fillStyle = '#090D16';
        ctx.fillRect(0, 0, width, height);
        for (const b of bounceBodies) {
          stepBounceBody(b, b.r, (hx, hy) => emitBounceBurst(hx, hy, b.color));
          const sz = b.r * 1.65;
          ctx.save();
          ctx.translate(b.x - sz / 2, b.y - sz / 2);
          ctx.fillStyle = b.color;
          ctx.fillRect(0, 0, sz, sz);
          ctx.fillStyle = 'rgba(255,255,255,0.34)';
          ctx.fillRect(0, 0, sz, sz * 0.16);
          ctx.fillRect(0, 0, sz * 0.16, sz);
          ctx.fillStyle = 'rgba(0,0,0,0.28)';
          ctx.fillRect(0, sz * 0.84, sz, sz * 0.16);
          ctx.fillRect(sz * 0.84, 0, sz * 0.16, sz);
          ctx.restore();
        }
        drawBounceBursts();
      } else if (activeStyle === 'bounce-moons') {
        const bg = ctx.createRadialGradient(width / 2, height / 2, 20, width / 2, height / 2, Math.hypot(width, height) * 0.65);
        bg.addColorStop(0, '#1E1B4B');
        bg.addColorStop(1, '#04060F');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, width, height);
        for (let i = 0; i < 65; i++) {
          const s = parallaxStars[i];
          ctx.fillStyle = 'rgba(255,255,255,0.55)';
          ctx.fillRect(s.x, s.y, 2, 2);
        }
        for (const b of bounceBodies.slice(0, 11)) {
          stepBounceBody(b, b.r);
          ctx.save();
          ctx.translate(b.x, b.y);
          ctx.rotate(b.angle * 0.5);
          ctx.shadowColor = '#FEF08A';
          ctx.shadowBlur = 18;
          ctx.fillStyle = '#FDE68A';
          ctx.beginPath();
          ctx.arc(0, 0, b.r, 0, Math.PI * 2);
          ctx.fill();
          ctx.globalCompositeOperation = 'source-over';
          ctx.shadowBlur = 0;
          ctx.fillStyle = '#121332';
          ctx.beginPath();
          ctx.arc(b.r * 0.36, -b.r * 0.18, b.r * 0.82, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      } else if (activeStyle === 'bounce-clouds') {
        const sky = ctx.createLinearGradient(0, 0, 0, height);
        sky.addColorStop(0, '#0284C7');
        sky.addColorStop(1, '#BAE6FD');
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, width, height);
        for (const b of bounceBodies.slice(0, 11)) {
          stepBounceBody(b, b.r * 1.4);
          ctx.save();
          ctx.translate(b.x, b.y);
          ctx.scale(1 + b.squash * 0.15, 1 - b.squash * 0.12);
          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath();
          ctx.arc(-b.r * 0.55, b.r * 0.1, b.r * 0.56, 0, Math.PI * 2);
          ctx.arc(0, -b.r * 0.25, b.r * 0.72, 0, Math.PI * 2);
          ctx.arc(b.r * 0.62, b.r * 0.1, b.r * 0.54, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      } else if (activeStyle === 'bounce-origami') {
        const bg = ctx.createLinearGradient(0, 0, width, height);
        bg.addColorStop(0, '#0F172A');
        bg.addColorStop(1, '#1E3A8A');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, width, height);
        for (const b of bounceBodies.slice(0, 12)) {
          stepBounceBody(b, b.r, (hx, hy) => emitBounceBurst(hx, hy, '#F8FAFC'));
          if (b.trail.length > 2) {
            ctx.save();
            ctx.setLineDash([6, 6]);
            ctx.beginPath();
            ctx.moveTo(b.trail[0].x, b.trail[0].y);
            for (const pt of b.trail) ctx.lineTo(pt.x, pt.y);
            ctx.strokeStyle = 'rgba(255,255,255,0.28)';
            ctx.lineWidth = 2;
            ctx.stroke();
            ctx.restore();
          }
          ctx.save();
          ctx.translate(b.x, b.y);
          ctx.rotate(Math.atan2(b.vy, b.vx));
          ctx.fillStyle = '#F8FAFC';
          ctx.beginPath();
          ctx.moveTo(b.r * 1.25, 0);
          ctx.lineTo(-b.r, -b.r * 0.72);
          ctx.lineTo(-b.r * 0.55, 0);
          ctx.lineTo(-b.r, b.r * 0.72);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = b.color;
          ctx.beginPath();
          ctx.moveTo(b.r * 1.25, 0);
          ctx.lineTo(-b.r * 0.55, 0);
          ctx.lineTo(-b.r, b.r * 0.72);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }
        drawBounceBursts();
      } else if (activeStyle === 'bounce-candy') {
        const bg = ctx.createLinearGradient(0, 0, width, height);
        bg.addColorStop(0, '#3B0764');
        bg.addColorStop(1, '#831843');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, width, height);
        for (const b of bounceBodies.slice(0, 12)) {
          stepBounceBody(b, b.r * 1.15);
          ctx.save();
          ctx.translate(b.x, b.y);
          ctx.rotate(b.angle);
          const rr = b.r * 1.1;
          for (let s = 0; s < 8; s++) {
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.arc(0, 0, rr, (s * Math.PI) / 4, ((s + 1) * Math.PI) / 4);
            ctx.closePath();
            ctx.fillStyle = s % 2 === 0 ? b.color : '#FFFFFF';
            ctx.fill();
          }
          ctx.fillStyle = 'rgba(255,255,255,0.45)';
          ctx.beginPath();
          ctx.arc(-rr * 0.25, -rr * 0.28, rr * 0.22, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      } else if (activeStyle === 'bounce-dice') {
        const bg = ctx.createRadialGradient(width / 2, height / 2, 20, width / 2, height / 2, Math.hypot(width, height) * 0.6);
        bg.addColorStop(0, '#065F46');
        bg.addColorStop(1, '#022C22');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, width, height);
        const pipCoords: Record<number, [number, number][]> = {
          1: [[0, 0]],
          2: [[-0.28, -0.28], [0.28, 0.28]],
          3: [[-0.28, -0.28], [0, 0], [0.28, 0.28]],
          4: [[-0.28, -0.28], [0.28, -0.28], [-0.28, 0.28], [0.28, 0.28]],
          5: [[-0.28, -0.28], [0.28, -0.28], [0, 0], [-0.28, 0.28], [0.28, 0.28]],
          6: [[-0.28, -0.3], [0.28, -0.3], [-0.28, 0], [0.28, 0], [-0.28, 0.3], [0.28, 0.3]],
        };
        for (const b of bounceBodies.slice(0, 10)) {
          stepBounceBody(b, b.r * 1.1, () => {
            b.pips = (b.pips % 6) + 1;
          });
          const sz = b.r * 1.85;
          ctx.save();
          ctx.translate(b.x, b.y);
          ctx.rotate(b.angle);
          ctx.fillStyle = '#FCF9F2';
          ctx.strokeStyle = '#D4C9B4';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.roundRect(-sz / 2, -sz / 2, sz, sz, sz * 0.2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = b.pips === 1 ? '#DC2626' : '#1F1B16';
          for (const [px, py] of pipCoords[b.pips]) {
            ctx.beginPath();
            ctx.arc(px * sz, py * sz, sz * 0.095, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }
      } else if (activeStyle === 'bounce-lantern-orbs') {
        const bg = ctx.createRadialGradient(width / 2, height / 2, 20, width / 2, height / 2, Math.hypot(width, height) * 0.65);
        bg.addColorStop(0, '#1E1B4B');
        bg.addColorStop(1, '#050510');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, width, height);
        for (const b of bounceBodies) {
          stepBounceBody(b, b.r, (hx, hy) => emitBounceBurst(hx, hy, '#FDE047'));
          const g = ctx.createRadialGradient(b.x, b.y, 2, b.x, b.y, b.r * 2.1);
          g.addColorStop(0, '#FFFBEB');
          g.addColorStop(0.28, '#FDBA74');
          g.addColorStop(0.65, 'rgba(249,115,22,0.22)');
          g.addColorStop(1, 'rgba(249,115,22,0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(b.x, b.y, b.r * 2.1, 0, Math.PI * 2);
          ctx.fill();
        }
        drawBounceBursts();
      } else if (activeStyle === 'bounce-smiley') {
        ctx.fillStyle = '#18181B';
        ctx.fillRect(0, 0, width, height);
        for (const b of bounceBodies.slice(0, 12)) {
          stepBounceBody(b, b.r * 1.1, (hx, hy) => emitBounceBurst(hx, hy, '#FACC15'));
          ctx.save();
          ctx.translate(b.x, b.y);
          ctx.scale(1 + b.squash * 0.18, 1 - b.squash * 0.15);
          ctx.rotate(Math.sin(elapsed + b.phase) * 0.18);
          ctx.fillStyle = '#FACC15';
          ctx.strokeStyle = '#92400E';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(0, 0, b.r * 1.05, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#1F1B16';
          ctx.beginPath();
          ctx.arc(-b.r * 0.34, -b.r * 0.22, b.r * 0.13, 0, Math.PI * 2);
          ctx.fill();
          if (b.wink > 0.2) {
            ctx.strokeStyle = '#1F1B16';
            ctx.lineWidth = 3.2;
            ctx.beginPath();
            ctx.moveTo(b.r * 0.18, -b.r * 0.22);
            ctx.lineTo(b.r * 0.48, -b.r * 0.22);
            ctx.stroke();
          } else {
            ctx.beginPath();
            ctx.arc(b.r * 0.34, -b.r * 0.22, b.r * 0.13, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.strokeStyle = '#1F1B16';
          ctx.lineWidth = 3.4;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.arc(0, b.r * 0.06, b.r * 0.56, 0.22 * Math.PI, 0.78 * Math.PI);
          ctx.stroke();
          ctx.restore();
        }
        drawBounceBursts();
      } else if (activeStyle === 'bounce-hex-gems') {
        ctx.fillStyle = '#020617';
        ctx.fillRect(0, 0, width, height);
        const list = bounceBodies;
        for (const b of list) {
          stepBounceBody(b, b.r, (hx, hy) => emitBounceBurst(hx, hy, '#38BDF8'));
        }
        for (let i = 0; i < list.length; i++) {
          for (let j = i + 1; j < list.length; j++) {
            const dist = Math.hypot(list[i].x - list[j].x, list[i].y - list[j].y);
            if (dist < 240) {
              ctx.save();
              ctx.strokeStyle = '#38BDF8';
              ctx.globalAlpha = (1 - dist / 240) * 0.45;
              ctx.lineWidth = 1.8;
              ctx.beginPath();
              ctx.moveTo(list[i].x, list[i].y);
              ctx.lineTo(list[j].x, list[j].y);
              ctx.stroke();
              ctx.restore();
            }
          }
        }
        for (const b of list) {
          ctx.save();
          ctx.translate(b.x, b.y);
          ctx.rotate(b.angle * 0.65);
          ctx.beginPath();
          for (let k = 0; k < 6; k++) {
            const a = (Math.PI / 3) * k;
            const px = Math.cos(a) * b.r;
            const py = Math.sin(a) * b.r;
            if (k === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.closePath();
          ctx.fillStyle = b.color;
          ctx.globalAlpha = 0.78;
          ctx.fill();
          ctx.strokeStyle = '#E0F2FE';
          ctx.globalAlpha = 0.9;
          ctx.lineWidth = 2.2;
          ctx.stroke();
          ctx.restore();
        }
        drawBounceBursts();
      } else if (activeStyle === 'canvas-spotlight') {
        // Dark museum/gallery wall background
        const wall = ctx.createRadialGradient(
          width * 0.5,
          height * 0.45,
          width * 0.05,
          width * 0.5,
          height * 0.5,
          Math.hypot(width, height) * 0.65
        );
        wall.addColorStop(0, '#221D18');
        wall.addColorStop(0.55, '#120F0D');
        wall.addColorStop(1, '#070605');
        ctx.fillStyle = wall;
        ctx.fillRect(0, 0, width, height);

        // Framed canvas geometry (fits user's artwork or crisp 10:7 studio canvas)
        const img = artworkImgRef.current;
        const aspect =
          img && img.naturalWidth > 0 && img.naturalHeight > 0
            ? img.naturalWidth / img.naturalHeight
            : 10 / 7;
        const maxW = width * 0.78;
        const maxH = height * 0.72;
        const drawW = maxW / maxH > aspect ? maxH * aspect : maxW;
        const drawH = maxW / maxH > aspect ? maxH : maxW / aspect;
        const dx = (width - drawW) / 2;
        const dy = (height - drawH) / 2 - height * 0.01;

        // Subtle picture frame & matte board
        ctx.save();
        ctx.shadowColor = 'rgba(0,0,0,0.82)';
        ctx.shadowBlur = 52;
        ctx.shadowOffsetY = 22;
        ctx.fillStyle = '#2B2219';
        ctx.fillRect(dx - 24, dy - 24, drawW + 48, drawH + 48);
        ctx.shadowColor = 'transparent';
        ctx.strokeStyle = '#6E5A44';
        ctx.lineWidth = 2;
        ctx.strokeRect(dx - 24, dy - 24, drawW + 48, drawH + 48);
        ctx.fillStyle = '#F7F2E7';
        ctx.fillRect(dx - 10, dy - 10, drawW + 20, drawH + 20);

        // Render canvas artwork (or vibrant gallery sample if sheet is blank)
        if (img && img.naturalWidth > 0) {
          ctx.drawImage(img, dx, dy, drawW, drawH);
        } else {
          ctx.save();
          ctx.beginPath();
          ctx.rect(dx, dy, drawW, drawH);
          ctx.clip();
          const paperGrad = ctx.createLinearGradient(dx, dy, dx, dy + drawH);
          paperGrad.addColorStop(0, '#FCF8EE');
          paperGrad.addColorStop(1, '#EFE5D1');
          ctx.fillStyle = paperGrad;
          ctx.fillRect(dx, dy, drawW, drawH);

          // Procedural crayon gallery composition when canvas is empty
          const motifs = [
            {x: 0.22, y: 0.34, r: 0.16, col: '#EE204D'},
            {x: 0.48, y: 0.52, r: 0.21, col: '#FFB800'},
            {x: 0.74, y: 0.32, r: 0.17, col: '#1F75FE'},
            {x: 0.65, y: 0.72, r: 0.14, col: '#1CAC78'},
            {x: 0.28, y: 0.74, r: 0.15, col: '#7442C8'},
          ];
          for (let i = 0; i < motifs.length; i++) {
            const m = motifs[i];
            ctx.fillStyle = m.col;
            ctx.globalAlpha = 0.72;
            ctx.beginPath();
            ctx.arc(
              dx + drawW * m.x,
              dy + drawH * m.y,
              Math.min(drawW, drawH) * m.r,
              0,
              Math.PI * 2
            );
            ctx.fill();
          }
          // Expressive crayon arc sweeps
          ctx.globalAlpha = 0.55;
          ctx.lineCap = 'round';
          for (let s = 0; s < 5; s++) {
            ctx.strokeStyle = CRAYON_PALETTE[(s * 3) % CRAYON_PALETTE.length];
            ctx.lineWidth = Math.max(8, drawW * 0.028);
            ctx.beginPath();
            ctx.moveTo(dx + drawW * 0.08, dy + drawH * (0.2 + s * 0.15));
            ctx.quadraticCurveTo(
              dx + drawW * 0.5,
              dy + drawH * (0.08 + ((s * 0.27) % 0.8)),
              dx + drawW * 0.92,
              dy + drawH * (0.78 - s * 0.13)
            );
            ctx.stroke();
          }
          ctx.restore();
        }
        ctx.restore();

        // Compute sweeping theatrical spotlight coordinates
        const spot1X = dx + drawW * (0.5 + 0.36 * Math.sin(elapsed * 0.52));
        const spot1Y = dy + drawH * (0.5 + 0.3 * Math.cos(elapsed * 0.39));
        const spot1R = Math.max(150, Math.min(drawW, drawH) * 0.44);

        const spot2X = dx + drawW * (0.5 + 0.34 * Math.cos(elapsed * 0.37 + 1.8));
        const spot2Y = dy + drawH * (0.5 + 0.28 * Math.sin(elapsed * 0.48 + 0.9));
        const spot2R = Math.max(120, Math.min(drawW, drawH) * 0.33);

        // Soft dark gallery vignette with dual carved-out theatrical spotlights
        ctx.save();
        const maskW = Math.max(1, Math.floor(width * 0.5));
        const maskH = Math.max(1, Math.floor(height * 0.5));
        if (spotlightMaskCanvas.width !== maskW || spotlightMaskCanvas.height !== maskH) {
          spotlightMaskCanvas.width = maskW;
          spotlightMaskCanvas.height = maskH;
        }
        const mCtx = spotlightMaskCanvas.getContext('2d');
        if (mCtx) {
          mCtx.setTransform(1, 0, 0, 1, 0, 0);
          mCtx.globalCompositeOperation = 'source-over';
          mCtx.clearRect(0, 0, maskW, maskH);
          mCtx.scale(0.5, 0.5);
          mCtx.fillStyle = 'rgba(6, 5, 4, 0.86)';
          mCtx.fillRect(0, 0, width, height);
          mCtx.globalCompositeOperation = 'destination-out';

          const carveSpot = (sx: number, sy: number, sr: number, strength: number) => {
            const cg = mCtx.createRadialGradient(sx, sy, sr * 0.14, sx, sy, sr);
            cg.addColorStop(0, `rgba(0,0,0,${strength})`);
            cg.addColorStop(0.55, `rgba(0,0,0,${strength * 0.82})`);
            cg.addColorStop(0.84, `rgba(0,0,0,${strength * 0.28})`);
            cg.addColorStop(1, 'rgba(0,0,0,0)');
            mCtx.fillStyle = cg;
            mCtx.beginPath();
            mCtx.arc(sx, sy, sr, 0, Math.PI * 2);
            mCtx.fill();
          };
          carveSpot(spot1X, spot1Y, spot1R, 1);
          carveSpot(spot2X, spot2Y, spot2R, 0.9);
          ctx.drawImage(spotlightMaskCanvas, 0, 0, width, height);
        }
        ctx.restore();

        // Warm gallery bulb halo inside each spotlight disc
        const addWarmHalo = (sx: number, sy: number, sr: number, alpha: number) => {
          ctx.save();
          ctx.globalCompositeOperation = 'screen';
          const hg = ctx.createRadialGradient(sx, sy, 0, sx, sy, sr * 0.95);
          hg.addColorStop(0, `rgba(255, 246, 214, ${alpha})`);
          hg.addColorStop(0.42, `rgba(253, 224, 155, ${alpha * 0.45})`);
          hg.addColorStop(1, 'rgba(253, 224, 155, 0)');
          ctx.fillStyle = hg;
          ctx.beginPath();
          ctx.arc(sx, sy, sr * 0.95, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        };
        addWarmHalo(spot1X, spot1Y, spot1R, 0.24);
        addWarmHalo(spot2X, spot2Y, spot2R, 0.16);

        // Overhead volumetric light cone beams angling down from top rigging
        const drawBeam = (topX: number, sx: number, sy: number, sr: number, alpha: number) => {
          ctx.save();
          const bgBeam = ctx.createLinearGradient(topX, 0, sx, sy + sr * 0.35);
          bgBeam.addColorStop(0, `rgba(255, 245, 214, ${alpha})`);
          bgBeam.addColorStop(0.65, `rgba(255, 232, 178, ${alpha * 0.32})`);
          bgBeam.addColorStop(1, 'rgba(255, 232, 178, 0)');
          ctx.fillStyle = bgBeam;
          ctx.beginPath();
          ctx.moveTo(topX - 18, 0);
          ctx.lineTo(topX + 18, 0);
          ctx.lineTo(sx + sr * 0.78, sy + sr * 0.2);
          ctx.lineTo(sx - sr * 0.78, sy + sr * 0.2);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        };
        drawBeam(width * 0.32, spot1X, spot1Y, spot1R, 0.16);
        drawBeam(width * 0.68, spot2X, spot2Y, spot2R, 0.12);

        // Dust motes gleaming brightest when drifting through a spotlight cone
        for (let i = 0; i < 42; i++) {
          const s = sparkles[i];
          if (!paused) {
            s.x += (s.vx * 0.35 + Math.sin(elapsed * 0.5 + s.phase) * 7) * dt * speedFactor;
            s.y += s.vy * 0.2 * dt * speedFactor;
            if (s.y < -16) {
              s.y = height + 16;
              s.x = Math.random() * width;
            }
            if (s.x < -16) s.x = width + 16;
            if (s.x > width + 16) s.x = -16;
          }
          const d1 = Math.hypot(s.x - spot1X, s.y - spot1Y);
          const d2 = Math.hypot(s.x - spot2X, s.y - spot2Y);
          const lit =
            Math.max(0, 1 - d1 / (spot1R * 1.15)) +
            Math.max(0, 1 - d2 / (spot2R * 1.15));
          if (lit < 0.08) continue;
          ctx.save();
          ctx.globalAlpha = Math.min(0.85, lit * (0.45 + 0.35 * Math.sin(elapsed * 2.5 + s.phase)));
          ctx.fillStyle = '#FEF3C7';
          ctx.beginPath();
          ctx.arc(s.x, s.y, Math.min(3.4, 1.2 + s.size * 0.16), 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      } else if (isVideoGameStyleId(activeStyle)) {
        renderVideoGameScreensaverScene(ctx, activeStyle, width, height, elapsed);
      } else if (isScrollingPatternStyleId(activeStyle)) {
        renderScrollingPatternScreensaverScene(ctx, activeStyle, width, height, elapsed);
      } else if (isExtraBounceStyleId(activeStyle)) {
        renderExtraBounceScreensaverScene(ctx, activeStyle, width, height, elapsed);
      } else if (isExtraLibraryStyleId(activeStyle)) {
        renderExtraLibraryScreensaverScene(ctx, activeStyle, width, height, elapsed);
      } else if (isSolidColorStyleId(activeStyle)) {
        renderSolidColorScreensaverScene(
          ctx,
          activeStyle,
          config.customSolidColor,
          width,
          height
        );
      } else if (activeStyle === 'artwork-drift') {
        ctx.fillStyle = '#181410';
        ctx.fillRect(0, 0, width, height);

        const img = artworkImgRef.current;
        if (img && img.naturalWidth > 0) {
          const zoom = 0.88 + 0.16 * (0.5 + 0.5 * Math.sin(elapsed * 0.28));
          const panX = Math.sin(elapsed * 0.22) * width * 0.04;
          const panY = Math.cos(elapsed * 0.19) * height * 0.035;
          const fitScale = Math.min(
            (width * 0.84) / img.naturalWidth,
            (height * 0.82) / img.naturalHeight
          );
          const drawW = img.naturalWidth * fitScale * zoom;
          const drawH = img.naturalHeight * fitScale * zoom;
          const dx = (width - drawW) / 2 + panX;
          const dy = (height - drawH) / 2 + panY;

          ctx.save();
          ctx.shadowColor = 'rgba(0,0,0,0.65)';
          ctx.shadowBlur = 44;
          ctx.shadowOffsetY = 18;
          ctx.fillStyle = '#FCF9F2';
          ctx.fillRect(dx - 16, dy - 16, drawW + 32, drawH + 32);
          ctx.shadowColor = 'transparent';
          ctx.drawImage(img, dx, dy, drawW, drawH);
          ctx.restore();
        }

        // Subtle warm floating dust motes
        for (let i = 0; i < 32; i++) {
          const s = sparkles[i];
          if (!paused) {
            s.x += (s.vx * 0.5 + Math.sin(elapsed * 0.4 + s.phase) * 8) * dt * speedFactor;
            s.y += s.vy * 0.32 * dt * speedFactor;
            if (s.y < -20) {
              s.y = height + 20;
              s.x = Math.random() * width;
            }
          }
          ctx.save();
          ctx.globalAlpha = 0.25 + 0.3 * Math.abs(Math.sin(elapsed * 1.4 + s.phase));
          ctx.fillStyle = '#FDE68A';
          ctx.beginPath();
          ctx.arc(s.x, s.y, Math.min(4.5, s.size * 0.7), 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      rafId = window.requestAnimationFrame(renderFrame);
    };

    rafId = window.requestAnimationFrame(renderFrame);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [active, activeStyle, config.speed, config.customSolidColor, paused]);

  if (!active) return null;

  const isLightBackdrop =
    isSolidColorStyleId(activeStyle) &&
    isLightHexColor(getSolidColorHex(activeStyle, config.customSolidColor));

  const hintParts: string[] = [];
  if (config.exitOnMove) hintParts.push('move mouse');
  if (config.exitOnClick === 'single') hintParts.push('click');
  else if (config.exitOnClick === 'double') hintParts.push('double-click');
  if (config.exitOnScroll) hintParts.push('scroll');
  if (config.exitOnKey === 'any') hintParts.push('press any key');
  else if (config.exitOnKey === 'esc') hintParts.push('press Esc');

  const exitHintText =
    hintParts.length === 0
      ? 'Use Close button to return'
      : hintParts.length === 1
        ? `${hintParts[0].charAt(0).toUpperCase()}${hintParts[0].slice(1)} to return`
        : `${hintParts[0].charAt(0).toUpperCase()}${hintParts[0].slice(1)}, ${hintParts
            .slice(1, -1)
            .join(', ')}${hintParts.length > 2 ? ', ' : ''}or ${hintParts[hintParts.length - 1]} to return`;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Idle Screensaver"
      className={`fixed inset-0 z-[100] bg-[#0B0E17] select-none overflow-hidden transition-opacity duration-200 ${
        exiting ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
      onClick={() => {
        if (
          config.exitOnClick === 'single' &&
          performance.now() - launchedAtMs >= config.exitGraceMs
        ) {
          requestExit();
        }
      }}
      onDoubleClick={() => {
        if (
          config.exitOnClick === 'double' &&
          performance.now() - launchedAtMs >= config.exitGraceMs
        ) {
          requestExit();
        }
      }}
    >
      <canvas ref={canvasRef} className="block w-full h-full" />

      {/* Custom Scrolling Marquee Text / Inspirational Quote */}
      {(() => {
        const trimmedMarquee = config.marqueeText.replace(/\s+/g, ' ').trim();
        const showMarquee = config.marqueeEnabled && trimmedMarquee.length > 0;
        if (!showMarquee) return null;

        const speedMeta = getMarqueeSpeedMeta(
          config.marqueeSpeedPct,
          config.marqueeSpeed
        );
        const fontClass = getMarqueeFontClass(config.marqueeFont);
        const {overlayClass: sizeClass} = getMarqueeSizeClasses(
          config.marqueeFontSizePx,
          config.marqueeFont
        );
        const colorAppearance = getMarqueeColorAppearance(config, false);
        const adaptedMarqueeClassName =
          isLightBackdrop &&
          config.marqueeColorMode === 'theme' &&
          config.marqueeStyle === 'classic'
            ? 'text-[#1F1B16] drop-shadow-[0_2px_10px_rgba(255,255,255,0.45)]'
            : colorAppearance.className;
        const pauseClass = paused ? '[animation-play-state:paused]' : '';

        if (config.marqueeDirection === 'bounce-y') {
          const bouncePlaqueClass =
            config.marqueeStyle === 'banner'
              ? 'px-6 py-3 rounded-2xl bg-black/52 border border-white/15 backdrop-blur-md shadow-xl'
              : 'px-4 py-2';
          return (
            <div
              aria-live="polite"
              className="pointer-events-none fixed inset-0 z-10 flex items-center justify-center px-6 overflow-hidden"
            >
              <div
                key={`bounce-y-${speedMeta.pct}`}
                className={`animate-screensaver-marquee-bounce-y max-w-[90vw] text-center ${bouncePlaqueClass} ${speedMeta.bounceDurationClass} ${pauseClass}`}
              >
                <div
                  style={colorAppearance.style}
                  className={`${fontClass} font-bold ${sizeClass} ${adaptedMarqueeClassName} leading-snug break-words`}
                >
                  {trimmedMarquee}
                </div>
              </div>
            </div>
          );
        }

        const posClass =
          config.marqueePosition === 'top'
            ? 'top-5'
            : config.marqueePosition === 'center'
              ? 'top-1/2 -translate-y-1/2'
              : 'bottom-24';
        const stripClass =
          config.marqueeStyle === 'banner'
            ? 'bg-black/48 border-y border-white/15 backdrop-blur-md py-2.5 shadow-xl'
            : 'py-2';
        const animClass =
          config.marqueeDirection === 'ltr'
            ? 'animate-screensaver-marquee-ltr'
            : 'animate-screensaver-marquee';

        return (
          <div
            aria-live="polite"
            className={`pointer-events-none fixed inset-x-0 z-10 overflow-hidden ${posClass} ${stripClass}`}
          >
            <div
              key={`${config.marqueeDirection}-${speedMeta.pct}`}
              style={colorAppearance.style}
              className={`${animClass} inline-block whitespace-nowrap ${fontClass} font-bold ${sizeClass} ${adaptedMarqueeClassName} ${speedMeta.overlayDurationClass} ${pauseClass}`}
            >
              {trimmedMarquee}
            </div>
          </div>
        );
      })()}

      {/* Subtle Ambient Clock */}
      {config.showClock && (
        <div
          className={`pointer-events-none fixed left-8 ${
            isLightBackdrop
              ? 'text-[#1F1B16]/90 drop-shadow-[0_2px_10px_rgba(255,255,255,0.45)]'
              : 'text-white/90 drop-shadow-[0_6px_22px_rgba(0,0,0,0.65)]'
          } ${
            config.marqueeEnabled &&
            config.marqueeText.trim().length > 0 &&
            config.marqueeDirection !== 'bounce-y' &&
            config.marqueePosition === 'top'
              ? config.marqueeFontSizePx >= 48
                ? 'top-32'
                : 'top-24'
              : 'top-8'
          }`}
        >
          <div className="font-display text-5xl sm:text-6xl font-bold tracking-tight tabular-nums">
            {clockText}
          </div>
          <div
            className={`text-sm sm:text-base font-medium mt-1 ${
              isLightBackdrop ? 'text-[#4A4033]/85' : 'text-white/75'
            }`}
          >
            {dateText}
          </div>
        </div>
      )}

      {/* Minimal Bottom HUD */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="fixed bottom-6 inset-x-0 flex justify-center px-4 pointer-events-none"
      >
        <div className="pointer-events-auto flex flex-wrap items-center gap-2 sm:gap-3 px-4 py-2 rounded-2xl bg-black/45 border border-white/15 text-white backdrop-blur-md shadow-xl">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-white/90 pr-2 border-r border-white/15">
            <Sparkles className="w-3.5 h-3.5 text-[#FDE047]" />
            <span className="whitespace-nowrap">{activeMeta.label}</span>
          </div>

          <button
            type="button"
            onClick={() => setManualCycleIndex((i) => (i + 1) % availableCycle.length)}
            title="Next animation scene"
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold cursor-pointer transition-colors whitespace-nowrap"
          >
            <FastForward className="w-3.5 h-3.5" />
            <span>Next</span>
          </button>

          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            title={paused ? 'Resume animation' : 'Pause animation'}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold cursor-pointer transition-colors whitespace-nowrap"
          >
            {paused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
            <span>{paused ? 'Resume' : 'Pause'}</span>
          </button>

          {config.showHint && (
            <span className="hidden sm:inline text-[11px] text-white/70 pl-1">
              {exitHintText}
            </span>
          )}

          <button
            type="button"
            onClick={requestExit}
            aria-label="Exit screensaver"
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/15 hover:bg-white/28 text-xs font-semibold cursor-pointer transition-colors whitespace-nowrap"
          >
            <X className="w-3.5 h-3.5" />
            <span>Close</span>
          </button>
        </div>
      </div>
    </div>
  );
};
