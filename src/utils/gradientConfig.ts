export type GradientAxis = 'stroke' | 'horizontal' | 'vertical' | 'radial';

export type CanvasGuideMode =
  | 'none'
  | 'thirds'
  | 'grid'
  | 'dots'
  | 'isometric'
  | 'crosshair'
  | 'diagonal'
  | 'safe-margin';

export type CanvasFrameStyle =
  | 'none'
  | 'hairline'
  | 'crimson'
  | 'wood'
  | 'gallery-mat'
  | 'kraft-board'
  | 'pastel-frame'
  | 'midnight';

export type CanvasPaperCorners = 'sharp' | 'soft' | 'rounded';

export type CanvasAspectMask = 'full' | 'square' | 'portrait' | 'cinema';

export type CanvasTransformAction =
  | 'flip-h'
  | 'flip-v'
  | 'rotate-180'
  | 'rotate-90-cw'
  | 'rotate-90-ccw';

export type CanvasResizeMode = 'scale' | 'crop';

export interface CanvasResolutionPreset {
  id: string;
  label: string;
  width: number;
  height: number;
  category: 'widescreen' | 'standard' | 'square' | 'portrait';
}

export const DEFAULT_CANVAS_WIDTH = 1440;
export const DEFAULT_CANVAS_HEIGHT = 810;
export const MIN_CANVAS_DIM = 320;
export const MAX_CANVAS_DIM = 3840;

export const CANVAS_RESOLUTION_PRESETS: CanvasResolutionPreset[] = [
  {id: 'studio-1440', label: 'Studio 16:9', width: 1440, height: 810, category: 'widescreen'},
  {id: 'hd-720', label: 'HD 720p', width: 1280, height: 720, category: 'widescreen'},
  {id: 'fhd-1080', label: 'Full HD 1080p', width: 1920, height: 1080, category: 'widescreen'},
  {id: 'qhd-1440', label: '2K QHD', width: 2560, height: 1440, category: 'widescreen'},
  {id: 'cinema-wide', label: 'Ultrawide', width: 1920, height: 810, category: 'widescreen'},
  {id: 'classic-800', label: 'Classic 4:3', width: 800, height: 600, category: 'standard'},
  {id: 'xga-1024', label: 'Standard 4:3', width: 1024, height: 768, category: 'standard'},
  {id: 'print-1200', label: 'Print 4:3', width: 1200, height: 900, category: 'standard'},
  {id: 'sq-1080', label: 'Square 1:1', width: 1080, height: 1080, category: 'square'},
  {id: 'sq-1600', label: 'Hi-Res Square', width: 1600, height: 1600, category: 'square'},
  {id: 'ig-portrait', label: 'Portrait 4:5', width: 1080, height: 1350, category: 'portrait'},
  {id: 'vertical-916', label: 'Vertical 9:16', width: 1080, height: 1920, category: 'portrait'},
];

export function clampCanvasDimension(val: number): number {
  if (!Number.isFinite(val)) return DEFAULT_CANVAS_WIDTH;
  return Math.max(MIN_CANVAS_DIM, Math.min(MAX_CANVAS_DIM, Math.round(val)));
}

export function formatAspectRatioLabel(w: number, h: number): string {
  const safeW = Math.max(1, Math.round(w));
  const safeH = Math.max(1, Math.round(h));
  const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
  const d = gcd(safeW, safeH);
  const rw = safeW / d;
  const rh = safeH / d;
  if (rw <= 24 && rh <= 24) return `${rw}:${rh}`;
  const ratio = safeW / safeH;
  if (Math.abs(ratio - 16 / 9) < 0.03) return '16:9';
  if (Math.abs(ratio - 9 / 16) < 0.03) return '9:16';
  if (Math.abs(ratio - 4 / 3) < 0.03) return '4:3';
  if (Math.abs(ratio - 3 / 4) < 0.03) return '3:4';
  if (Math.abs(ratio - 4 / 5) < 0.03) return '4:5';
  if (Math.abs(ratio - 1) < 0.02) return '1:1';
  if (Math.abs(ratio - 2.35) < 0.08) return '2.35:1';
  return ratio >= 1 ? `${ratio.toFixed(2)}:1` : `1:${(1 / ratio).toFixed(2)}`;
}

export interface GradientPreset {
  id: string;
  name: string;
  stops: string[];
  isCustom?: boolean;
}

export const CUSTOM_GRADIENTS_STORAGE_KEY = 'crayon64_custom_gradients_v1';
export const MAX_CUSTOM_GRADIENT_STOPS = 6;
export const MIN_CUSTOM_GRADIENT_STOPS = 2;

export const GRADIENT_PRESETS: GradientPreset[] = [
  {
    id: 'crimson-fade',
    name: 'Crimson Fade',
    stops: ['#7F1D1D', '#DC2626', '#FCA5A5'],
  },
  {
    id: 'sunset-glow',
    name: 'Sunset Glow',
    stops: ['#DC2626', '#F97316', '#FACC15'],
  },
  {
    id: 'golden-hour',
    name: 'Golden Hour',
    stops: ['#92400E', '#F59E0B', '#FEF08A'],
  },
  {
    id: 'ocean-breeze',
    name: 'Ocean Breeze',
    stops: ['#0F172A', '#0284C7', '#67E8F9'],
  },
  {
    id: 'forest-mist',
    name: 'Forest Mist',
    stops: ['#064E3B', '#16A34A', '#BEF264'],
  },
  {
    id: 'berry-twilight',
    name: 'Berry Twilight',
    stops: ['#4C1D95', '#BE185D', '#FB7185'],
  },
  {
    id: 'cotton-candy',
    name: 'Cotton Candy',
    stops: ['#EC4899', '#C084FC', '#38BDF8'],
  },
  {
    id: 'rainbow-prism',
    name: 'Rainbow Prism',
    stops: ['#DC2626', '#F59E0B', '#22C55E', '#06B6D4', '#3B82F6', '#A855F7'],
  },
  {
    id: 'midnight-neon',
    name: 'Midnight Neon',
    stops: ['#0F172A', '#EC4899', '#22D3EE'],
  },
  {
    id: 'holiday-berry',
    name: 'Holiday Berry',
    stops: ['#991B1B', '#DC2626', '#15803D', '#FBBF24'],
  },
];

export interface StrokeGradientConfig {
  enabled: boolean;
  presetId: string;
  stops: string[];
  axis: 'stroke' | 'x' | 'y';
  cyclePx: number;
}

export const DEFAULT_STROKE_GRADIENT: StrokeGradientConfig = {
  enabled: false,
  presetId: 'crimson-fade',
  stops: ['#7F1D1D', '#DC2626', '#FCA5A5'],
  axis: 'stroke',
  cyclePx: 260,
};

export interface PaperGradientConfig {
  enabled: boolean;
  presetId: string;
  stops: string[];
  type: 'linear' | 'radial';
  angleDeg: number; // 0 .. 360
  opacity: number; // 0.1 .. 1.0
}

export const DEFAULT_PAPER_GRADIENT: PaperGradientConfig = {
  enabled: false,
  presetId: 'sunset-glow',
  stops: ['#DC2626', '#F97316', '#FACC15'],
  type: 'linear',
  angleDeg: 135,
  opacity: 0.42,
};

export interface CanvasSettingsConfig {
  canvasWidth: number;
  canvasHeight: number;
  resizeMode: CanvasResizeMode;
  guideMode: CanvasGuideMode;
  guideSpacing: number; // 24 .. 120
  guideOpacity: number; // 0.08 .. 0.65
  guideColor: string;
  showCornerTape: boolean;
  frameStyle: CanvasFrameStyle;
  paperCorners: CanvasPaperCorners;
  aspectMask: CanvasAspectMask;
  edgeVignette: number; // 0 .. 1
  shadowStrength: number; // 0 .. 1
  zoomPercent: number; // 50 .. 200
  showInfoCaption: boolean;
  paperGradient: PaperGradientConfig;
  strokeGradient: StrokeGradientConfig;
}

export const CANVAS_SETTINGS_STORAGE_KEY = 'crayon64_canvas_settings_v1';

export const DEFAULT_CANVAS_SETTINGS: CanvasSettingsConfig = {
  canvasWidth: DEFAULT_CANVAS_WIDTH,
  canvasHeight: DEFAULT_CANVAS_HEIGHT,
  resizeMode: 'scale',
  guideMode: 'none',
  guideSpacing: 60,
  guideOpacity: 0.28,
  guideColor: '#DC2626',
  showCornerTape: true,
  frameStyle: 'none',
  paperCorners: 'sharp',
  aspectMask: 'full',
  edgeVignette: 0,
  shadowStrength: 0.72,
  zoomPercent: 100,
  showInfoCaption: true,
  paperGradient: DEFAULT_PAPER_GRADIENT,
  strokeGradient: DEFAULT_STROKE_GRADIENT,
};

function parseHexToRgb(hex: string): [number, number, number] {
  const clean = hex.trim().replace(/^#/, '');
  if (/^[0-9a-fA-F]{3}$/.test(clean)) {
    return [
      parseInt(clean[0] + clean[0], 16),
      parseInt(clean[1] + clean[1], 16),
      parseInt(clean[2] + clean[2], 16),
    ];
  }
  if (/^[0-9a-fA-F]{6}$/.test(clean)) {
    return [
      parseInt(clean.slice(0, 2), 16),
      parseInt(clean.slice(2, 4), 16),
      parseInt(clean.slice(4, 6), 16),
    ];
  }
  return [220, 38, 38];
}

/**
 * Smoothly samples a multi-stop hex gradient at normalized phase `t`
 * (wraps cyclically with gentle ping-pong mirroring for continuous strokes).
 */
export function sampleGradientRgb(
  stops: string[],
  t: number,
  pingPong = true
): [number, number, number] {
  if (!stops || stops.length === 0) return [220, 38, 38];
  if (stops.length === 1) return parseHexToRgb(stops[0]);

  let u: number;
  if (pingPong) {
    const mod = ((t % 2) + 2) % 2;
    u = mod <= 1 ? mod : 2 - mod;
  } else {
    u = Math.max(0, Math.min(1, t));
  }

  const scaled = u * (stops.length - 1);
  const idx = Math.min(stops.length - 2, Math.floor(scaled));
  const local = scaled - idx;
  const smooth = local * local * (3 - 2 * local);
  const a = parseHexToRgb(stops[idx]);
  const b = parseHexToRgb(stops[idx + 1]);
  return [
    Math.round(a[0] + (b[0] - a[0]) * smooth),
    Math.round(a[1] + (b[1] - a[1]) * smooth),
    Math.round(a[2] + (b[2] - a[2]) * smooth),
  ];
}

export function formatGradientCss(
  stops: string[],
  angleDeg = 135,
  type: 'linear' | 'radial' = 'linear'
): string {
  const safe = stops.length >= 2 ? stops : ['#DC2626', '#FACC15'];
  return type === 'radial'
    ? `radial-gradient(circle, ${safe.join(', ')})`
    : `linear-gradient(${angleDeg}deg, ${safe.join(', ')})`;
}

/**
 * Composites a smooth translucent paper gradient wash directly over an
 * already-rendered textured paper canvas while preserving underlying tooth grain.
 */
export function renderPaperGradientOverlay(
  canvas: HTMLCanvasElement,
  config: PaperGradientConfig | null | undefined
): void {
  if (!config || !config.enabled || config.stops.length < 2) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const w = canvas.width;
  const h = canvas.height;
  ctx.save();
  ctx.globalAlpha = Math.max(0.05, Math.min(1, config.opacity));
  ctx.globalCompositeOperation = 'multiply';

  let grad: CanvasGradient;
  if (config.type === 'radial') {
    const r = Math.hypot(w, h) * 0.56;
    grad = ctx.createRadialGradient(w * 0.5, h * 0.5, r * 0.04, w * 0.5, h * 0.5, r);
  } else {
    const rad = ((config.angleDeg - 90) * Math.PI) / 180;
    const cx = w * 0.5;
    const cy = h * 0.5;
    const halfSpan = Math.abs(Math.cos(rad)) * cx + Math.abs(Math.sin(rad)) * cy;
    grad = ctx.createLinearGradient(
      cx - Math.cos(rad) * halfSpan,
      cy - Math.sin(rad) * halfSpan,
      cx + Math.cos(rad) * halfSpan,
      cy + Math.sin(rad) * halfSpan
    );
  }

  config.stops.forEach((hex, idx) => {
    grad.addColorStop(
      config.stops.length === 1 ? 0 : idx / (config.stops.length - 1),
      hex
    );
  });

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Subtle light pass so vibrant stops keep warm brightness on dark/tinted sheets
  ctx.globalAlpha = Math.max(0.04, Math.min(0.45, config.opacity * 0.42));
  ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);
  ctx.restore();
}

export function loadSavedCanvasSettings(): CanvasSettingsConfig {
  try {
    const raw = window.localStorage.getItem(CANVAS_SETTINGS_STORAGE_KEY);
    if (!raw) return DEFAULT_CANVAS_SETTINGS;
    const p = JSON.parse(raw) as Partial<CanvasSettingsConfig>;
    return {
      canvasWidth:
        typeof p.canvasWidth === 'number'
          ? clampCanvasDimension(p.canvasWidth)
          : DEFAULT_CANVAS_SETTINGS.canvasWidth,
      canvasHeight:
        typeof p.canvasHeight === 'number'
          ? clampCanvasDimension(p.canvasHeight)
          : DEFAULT_CANVAS_SETTINGS.canvasHeight,
      resizeMode: p.resizeMode === 'crop' ? 'crop' : 'scale',
      guideMode:
        p.guideMode === 'none' ||
        p.guideMode === 'thirds' ||
        p.guideMode === 'grid' ||
        p.guideMode === 'dots' ||
        p.guideMode === 'isometric' ||
        p.guideMode === 'crosshair' ||
        p.guideMode === 'diagonal' ||
        p.guideMode === 'safe-margin'
          ? p.guideMode
          : DEFAULT_CANVAS_SETTINGS.guideMode,
      guideSpacing:
        typeof p.guideSpacing === 'number'
          ? Math.max(24, Math.min(120, Math.round(p.guideSpacing)))
          : DEFAULT_CANVAS_SETTINGS.guideSpacing,
      guideOpacity:
        typeof p.guideOpacity === 'number'
          ? Math.max(0.08, Math.min(0.65, p.guideOpacity))
          : DEFAULT_CANVAS_SETTINGS.guideOpacity,
      guideColor:
        typeof p.guideColor === 'string' && /^#[0-9A-F]{6}$/i.test(p.guideColor)
          ? p.guideColor
          : DEFAULT_CANVAS_SETTINGS.guideColor,
      showCornerTape:
        typeof p.showCornerTape === 'boolean'
          ? p.showCornerTape
          : DEFAULT_CANVAS_SETTINGS.showCornerTape,
      frameStyle:
        p.frameStyle === 'none' ||
        p.frameStyle === 'hairline' ||
        p.frameStyle === 'crimson' ||
        p.frameStyle === 'wood' ||
        p.frameStyle === 'gallery-mat' ||
        p.frameStyle === 'kraft-board' ||
        p.frameStyle === 'pastel-frame' ||
        p.frameStyle === 'midnight'
          ? p.frameStyle
          : DEFAULT_CANVAS_SETTINGS.frameStyle,
      paperCorners:
        p.paperCorners === 'soft' || p.paperCorners === 'rounded'
          ? p.paperCorners
          : DEFAULT_CANVAS_SETTINGS.paperCorners,
      aspectMask:
        p.aspectMask === 'square' ||
        p.aspectMask === 'portrait' ||
        p.aspectMask === 'cinema'
          ? p.aspectMask
          : DEFAULT_CANVAS_SETTINGS.aspectMask,
      edgeVignette:
        typeof p.edgeVignette === 'number'
          ? Math.max(0, Math.min(1, p.edgeVignette))
          : DEFAULT_CANVAS_SETTINGS.edgeVignette,
      shadowStrength:
        typeof p.shadowStrength === 'number'
          ? Math.max(0, Math.min(1, p.shadowStrength))
          : DEFAULT_CANVAS_SETTINGS.shadowStrength,
      zoomPercent:
        typeof p.zoomPercent === 'number'
          ? Math.max(50, Math.min(200, Math.round(p.zoomPercent)))
          : DEFAULT_CANVAS_SETTINGS.zoomPercent,
      showInfoCaption:
        typeof p.showInfoCaption === 'boolean'
          ? p.showInfoCaption
          : DEFAULT_CANVAS_SETTINGS.showInfoCaption,
      paperGradient: {
        enabled: Boolean(p.paperGradient?.enabled),
        presetId:
          typeof p.paperGradient?.presetId === 'string'
            ? p.paperGradient.presetId
            : DEFAULT_PAPER_GRADIENT.presetId,
        stops:
          Array.isArray(p.paperGradient?.stops) && p.paperGradient.stops.length >= 2
            ? p.paperGradient.stops.filter((s) => typeof s === 'string')
            : DEFAULT_PAPER_GRADIENT.stops,
        type: p.paperGradient?.type === 'radial' ? 'radial' : 'linear',
        angleDeg:
          typeof p.paperGradient?.angleDeg === 'number'
            ? Math.max(0, Math.min(360, Math.round(p.paperGradient.angleDeg)))
            : DEFAULT_PAPER_GRADIENT.angleDeg,
        opacity:
          typeof p.paperGradient?.opacity === 'number'
            ? Math.max(0.1, Math.min(1, p.paperGradient.opacity))
            : DEFAULT_PAPER_GRADIENT.opacity,
      },
      strokeGradient: {
        enabled: Boolean(p.strokeGradient?.enabled),
        presetId:
          typeof p.strokeGradient?.presetId === 'string'
            ? p.strokeGradient.presetId
            : DEFAULT_STROKE_GRADIENT.presetId,
        stops:
          Array.isArray(p.strokeGradient?.stops) && p.strokeGradient.stops.length >= 2
            ? p.strokeGradient.stops.filter((s) => typeof s === 'string')
            : DEFAULT_STROKE_GRADIENT.stops,
        axis:
          p.strokeGradient?.axis === 'x' || p.strokeGradient?.axis === 'y'
            ? p.strokeGradient.axis
            : 'stroke',
        cyclePx:
          typeof p.strokeGradient?.cyclePx === 'number'
            ? Math.max(80, Math.min(900, Math.round(p.strokeGradient.cyclePx)))
            : DEFAULT_STROKE_GRADIENT.cyclePx,
      },
    };
  } catch {
    return DEFAULT_CANVAS_SETTINGS;
  }
}

export function normalizeHexColor(raw: string, fallback = '#DC2626'): string {
  const cleaned = raw.trim().replace(/^#/, '');
  if (/^[0-9a-fA-F]{3}$/.test(cleaned)) {
    return `#${cleaned[0]}${cleaned[0]}${cleaned[1]}${cleaned[1]}${cleaned[2]}${cleaned[2]}`.toUpperCase();
  }
  if (/^[0-9a-fA-F]{6}$/.test(cleaned)) {
    return `#${cleaned}`.toUpperCase();
  }
  return fallback;
}

export function loadSavedCustomGradients(): GradientPreset[] {
  try {
    const raw = window.localStorage.getItem(CUSTOM_GRADIENTS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const valid: GradientPreset[] = [];
    for (const item of parsed) {
      if (
        !item ||
        typeof item !== 'object' ||
        typeof item.id !== 'string' ||
        typeof item.name !== 'string' ||
        !Array.isArray(item.stops)
      ) {
        continue;
      }
      const stops = item.stops
        .filter((s: unknown): s is string => typeof s === 'string')
        .map((s: string) => normalizeHexColor(s))
        .slice(0, MAX_CUSTOM_GRADIENT_STOPS);
      if (stops.length < MIN_CUSTOM_GRADIENT_STOPS) continue;
      valid.push({
        id: item.id,
        name: item.name.trim() || 'Custom Gradient',
        stops,
        isCustom: true,
      });
    }
    return valid;
  } catch {
    return [];
  }
}

export function saveCustomGradients(gradients: GradientPreset[]): void {
  try {
    window.localStorage.setItem(
      CUSTOM_GRADIENTS_STORAGE_KEY,
      JSON.stringify(gradients.map((g) => ({...g, isCustom: true})))
    );
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

export function findGradientName(
  presetId: string,
  customGradients: GradientPreset[]
): string {
  const builtIn = GRADIENT_PRESETS.find((p) => p.id === presetId);
  if (builtIn) return builtIn.name;
  const custom = customGradients.find((p) => p.id === presetId);
  if (custom) return custom.name;
  return 'Custom';
}

function hslToHex(h: number, s: number, l: number): string {
  const hue = ((h % 360) + 360) % 360;
  const sat = Math.max(0, Math.min(100, s)) / 100;
  const lit = Math.max(0, Math.min(100, l)) / 100;
  const c = (1 - Math.abs(2 * lit - 1)) * sat;
  const x = c * (1 - Math.abs(((hue / 60) % 2) - 1));
  const m = lit - c / 2;
  let r = 0;
  let g = 0;
  let b = 0;
  if (hue < 60) [r, g, b] = [c, x, 0];
  else if (hue < 120) [r, g, b] = [x, c, 0];
  else if (hue < 180) [r, g, b] = [0, c, x];
  else if (hue < 240) [r, g, b] = [0, x, c];
  else if (hue < 300) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];
  const toHex = (v: number) =>
    Math.round((v + m) * 255)
      .toString(16)
      .padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase();
}

export function generateRandomGradientStops(stopCount = 3): string[] {
  const count = Math.max(
    MIN_CUSTOM_GRADIENT_STOPS,
    Math.min(MAX_CUSTOM_GRADIENT_STOPS, stopCount)
  );
  const baseHue = Math.random() * 360;
  const step = 32 + Math.random() * 58;
  const stops: string[] = [];
  for (let i = 0; i < count; i++) {
    const t = count === 1 ? 0 : i / (count - 1);
    const sat = 68 + Math.random() * 24;
    const lit = 32 + t * 44 + (Math.random() - 0.5) * 8;
    stops.push(hslToHex(baseHue + i * step, sat, lit));
  }
  return stops;
}
