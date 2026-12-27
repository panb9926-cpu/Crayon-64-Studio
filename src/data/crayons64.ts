import {
  RAW_BAKERY_ROWS,
  RAW_BOTANICAL_ROWS,
  RAW_COSMIC_ROWS,
  RAW_GEMSTONE_ROWS,
  RAW_OCEAN_ROWS,
  RAW_RETRO_ROWS,
} from './crayonsExtra400';
import {
  EXTRA_1000_COLLECTIONS_META,
  type Extra1000CollectionId,
} from './crayonsExtra1000';
import {
  EXTRA_1970_COLLECTIONS_META,
  type Extra1970CollectionId,
} from './crayonsExtra1970';
import {
  EXTRA_1000_MORE_COLLECTIONS_META,
  type Extra1000MoreCollectionId,
} from './crayonsExtra1000More';

export interface CrayonColor {
  id: string;
  name: string;
  hex: string;
  rgb: [number, number, number];
  row: number | 'custom'; // 0 = back tallest tier, increasing toward front tier
  isLight?: boolean;
  isCustom?: boolean;
  rainbowStops?: string[];
}

export type CrayonTipMode = 'sharp' | 'classic' | 'side';

export type CrayonSizeId =
  | '5xs'
  | '4xs'
  | '3xs'
  | '2xs'
  | 'xs'
  | 'sm'
  | 'md'
  | 'lg'
  | 'xl'
  | '2xl'
  | '3xl'
  | '4xl'
  | '5xl'
  | '6xl'
  | '7xl'
  | '8xl'
  | '9xl'
  | '10xl'
  | '11xl'
  | '12xl';

export interface CrayonSizeOption {
  id: CrayonSizeId;
  shortLabel: string;
  label: string;
  scale: number;
  dotPx: number;
}

export const CRAYON_SIZES: CrayonSizeOption[] = [
  {id: '5xs', shortLabel: '5XS', label: 'Pinpoint', scale: 0.08, dotPx: 1.5},
  {id: '4xs', shortLabel: '4XS', label: 'Needle', scale: 0.12, dotPx: 2},
  {id: '3xs', shortLabel: '3XS', label: 'Hairline', scale: 0.18, dotPx: 2.5},
  {id: '2xs', shortLabel: '2XS', label: 'Micro', scale: 0.3, dotPx: 3},
  {id: 'xs', shortLabel: 'XS', label: 'Extra Fine', scale: 0.5, dotPx: 4},
  {id: 'sm', shortLabel: 'S', label: 'Small', scale: 0.75, dotPx: 5},
  {id: 'md', shortLabel: 'M', label: 'Classic', scale: 1.0, dotPx: 6},
  {id: 'lg', shortLabel: 'L', label: 'Jumbo', scale: 1.45, dotPx: 7},
  {id: 'xl', shortLabel: 'XL', label: 'Giant', scale: 2.05, dotPx: 8},
  {id: '2xl', shortLabel: '2XL', label: 'Chunky', scale: 2.8, dotPx: 9},
  {id: '3xl', shortLabel: '3XL', label: 'Mural', scale: 3.8, dotPx: 10},
  {id: '4xl', shortLabel: '4XL', label: 'Poster', scale: 5.0, dotPx: 10.5},
  {id: '5xl', shortLabel: '5XL', label: 'Banner', scale: 6.4, dotPx: 11},
  {id: '6xl', shortLabel: '6XL', label: 'Super', scale: 8.0, dotPx: 11.5},
  {id: '7xl', shortLabel: '7XL', label: 'Wall', scale: 10.0, dotPx: 12},
  {id: '8xl', shortLabel: '8XL', label: 'Billboard', scale: 12.5, dotPx: 12.5},
  {id: '9xl', shortLabel: '9XL', label: 'Titan', scale: 15.5, dotPx: 13},
  {id: '10xl', shortLabel: '10XL', label: 'Colossus', scale: 19.0, dotPx: 13.5},
  {id: '11xl', shortLabel: '11XL', label: 'Mammoth', scale: 23.0, dotPx: 14},
  {id: '12xl', shortLabel: '12XL', label: 'Galaxy', scale: 28.0, dotPx: 14.5},
];

export type CrayonWaxFormula = 'classic' | 'soft' | 'dry' | 'glaze';
export type CrayonCrumbLevel = 'none' | 'natural' | 'extra';
export type CrayonGlitterFinish = 'none' | 'gold' | 'silver' | 'holo' | 'match';

export interface CrayonSettingsConfig {
  formula: CrayonWaxFormula;
  waxOpacity: number; // 0.35 .. 1.0
  grainContrast: number; // 0.4 .. 1.6
  glossiness: number; // 0.0 (matte) .. 1.0 (high gloss sheen)
  crumbLevel: CrayonCrumbLevel;
  tiltAngleDeg: number; // -60 .. 60
  keepTipSharp: boolean;
  glitterFinish: CrayonGlitterFinish;
  glitterDensity: number; // 0.2 .. 1.0
}

export const DEFAULT_CRAYON_SETTINGS: CrayonSettingsConfig = {
  formula: 'classic',
  waxOpacity: 1.0,
  grainContrast: 1.0,
  glossiness: 0.15,
  crumbLevel: 'natural',
  tiltAngleDeg: -36,
  keepTipSharp: false,
  glitterFinish: 'none',
  glitterDensity: 0.65,
};

export const WAX_FORMULAS: {
  id: CrayonWaxFormula;
  label: string;
  description: string;
}[] = [
  {
    id: 'classic',
    label: 'Classic',
    description: 'Balanced wax grip & crisp paper tooth',
  },
  {
    id: 'soft',
    label: 'Creamy',
    description: 'Rich butter-soft wax that fills paper valleys',
  },
  {
    id: 'dry',
    label: 'Sketch',
    description: 'Firm dry stick that catches high ridges cleanly',
  },
  {
    id: 'glaze',
    label: 'Glaze',
    description: 'Sheer waxy veil for layered color blending',
  },
];

export type WaxTexturePresetId =
  | 'classic-balanced'
  | 'smooth-gloss'
  | 'sheer-glaze'
  | 'heavy-impasto'
  | 'crumbly-wax'
  | 'dry-sketch';

export interface WaxGlossPreset {
  id: 'matte' | 'satin' | 'glossy' | 'mirror';
  label: string;
  glossiness: number;
  description: string;
}

export const WAX_GLOSS_PRESETS: WaxGlossPreset[] = [
  {
    id: 'matte',
    label: 'Matte',
    glossiness: 0.0,
    description: 'Chalky dry finish with zero surface sheen',
  },
  {
    id: 'satin',
    label: 'Satin',
    glossiness: 0.25,
    description: 'Gentle natural wax luster along thick strokes',
  },
  {
    id: 'glossy',
    label: 'Glossy',
    glossiness: 0.65,
    description: 'Polished oil-pastel highlight catch on ridges',
  },
  {
    id: 'mirror',
    label: 'High Gloss',
    glossiness: 0.95,
    description: 'Rich lacquered wax sheen reflecting studio light',
  },
];

export interface WaxTexturePreset {
  id: WaxTexturePresetId;
  label: string;
  shortSpec: string;
  description: string;
  formula: CrayonWaxFormula;
  waxOpacity: number;
  grainContrast: number;
  glossiness: number;
  crumbLevel: CrayonCrumbLevel;
}

export const WAX_TEXTURE_PRESETS: WaxTexturePreset[] = [
  {
    id: 'classic-balanced',
    label: 'Classic Wax',
    shortSpec: '1.0× · Satin',
    description: 'Balanced 64-box wax grip with gentle satin luster & natural crumbs',
    formula: 'classic',
    waxOpacity: 1.0,
    grainContrast: 1.0,
    glossiness: 0.15,
    crumbLevel: 'natural',
  },
  {
    id: 'smooth-gloss',
    label: 'Smooth Gloss',
    shortSpec: '0.5× · Gloss',
    description: 'Silky high-gloss glide with minimal paper grain & zero crumbs',
    formula: 'soft',
    waxOpacity: 0.95,
    grainContrast: 0.5,
    glossiness: 0.9,
    crumbLevel: 'none',
  },
  {
    id: 'sheer-glaze',
    label: 'Sheer Glaze',
    shortSpec: '0.7× · Sheen',
    description: 'Translucent waxy veil with soft sheen for layered shading',
    formula: 'glaze',
    waxOpacity: 0.55,
    grainContrast: 0.7,
    glossiness: 0.45,
    crumbLevel: 'none',
  },
  {
    id: 'heavy-impasto',
    label: 'Heavy Impasto',
    shortSpec: '1.3× · Wax',
    description: 'Thick creamy wax buildup with burnished ridges & rich crumbs',
    formula: 'soft',
    waxOpacity: 1.0,
    grainContrast: 1.3,
    glossiness: 0.35,
    crumbLevel: 'extra',
  },
  {
    id: 'crumbly-wax',
    label: 'Crumbly Wax',
    shortSpec: '1.6× · Matte',
    description: 'High-bite matte stick catching paper ridges with extra flakes',
    formula: 'dry',
    waxOpacity: 0.9,
    grainContrast: 1.6,
    glossiness: 0.05,
    crumbLevel: 'extra',
  },
  {
    id: 'dry-sketch',
    label: 'Dry Sketch',
    shortSpec: '1.4× · Dry',
    description: 'Crisp matte texture skimming high tooth ridges cleanly',
    formula: 'dry',
    waxOpacity: 0.75,
    grainContrast: 1.4,
    glossiness: 0.0,
    crumbLevel: 'natural',
  },
];

export function matchWaxTexturePreset(
  settings: CrayonSettingsConfig
): WaxTexturePreset | null {
  return (
    WAX_TEXTURE_PRESETS.find(
      (preset) =>
        preset.formula === settings.formula &&
        preset.crumbLevel === settings.crumbLevel &&
        Math.abs(preset.waxOpacity - settings.waxOpacity) < 0.025 &&
        Math.abs(preset.grainContrast - settings.grainContrast) < 0.05 &&
        Math.abs(preset.glossiness - (settings.glossiness ?? 0.15)) < 0.06
    ) ?? null
  );
}

export function applyWaxTexturePreset(
  settings: CrayonSettingsConfig,
  preset: WaxTexturePreset
): CrayonSettingsConfig {
  return {
    ...settings,
    formula: preset.formula,
    waxOpacity: preset.waxOpacity,
    grainContrast: preset.grainContrast,
    glossiness: preset.glossiness,
    crumbLevel: preset.crumbLevel,
  };
}

export type PaperStockId =
  | 'white'
  | 'cream'
  | 'kraft'
  | 'slate'
  | 'black'
  | 'blush'
  | 'scarlet'
  | 'tangerine'
  | 'sunshine'
  | 'sage'
  | 'forest'
  | 'sky'
  | 'cobalt'
  | 'lavender'
  | 'plum'
  | 'chalkboard-green'
  | 'custom';

export interface PaperStock {
  id: PaperStockId;
  label: string;
  baseHex: string;
  toothHighlight: [number, number, number];
  toothShadow: [number, number, number];
  isDark: boolean;
}

export const PAPER_STOCKS: PaperStock[] = [
  {
    id: 'white',
    label: 'Heavy Tooth White',
    baseHex: '#FAF8F4',
    toothHighlight: [255, 255, 255],
    toothShadow: [226, 221, 212],
    isDark: false,
  },
  {
    id: 'cream',
    label: 'Warm Sketch Cream',
    baseHex: '#F4ECD8',
    toothHighlight: [252, 246, 232],
    toothShadow: [218, 206, 182],
    isDark: false,
  },
  {
    id: 'kraft',
    label: 'Kraft Paper',
    baseHex: '#D5B890',
    toothHighlight: [225, 198, 158],
    toothShadow: [176, 144, 102],
    isDark: false,
  },
  {
    id: 'blush',
    label: 'Pastel Pink Construction',
    baseHex: '#F4C8CF',
    toothHighlight: [251, 214, 220],
    toothShadow: [214, 162, 171],
    isDark: false,
  },
  {
    id: 'scarlet',
    label: 'Crimson Construction',
    baseHex: '#C84B4E',
    toothHighlight: [216, 94, 96],
    toothShadow: [162, 54, 57],
    isDark: true,
  },
  {
    id: 'tangerine',
    label: 'Pumpkin Construction',
    baseHex: '#E98D4D',
    toothHighlight: [244, 158, 96],
    toothShadow: [198, 110, 54],
    isDark: false,
  },
  {
    id: 'sunshine',
    label: 'Buttercup Construction',
    baseHex: '#F4DC7A',
    toothHighlight: [252, 232, 142],
    toothShadow: [216, 188, 86],
    isDark: false,
  },
  {
    id: 'sage',
    label: 'Meadow Green Construction',
    baseHex: '#9EC79B',
    toothHighlight: [176, 214, 172],
    toothShadow: [128, 170, 125],
    isDark: false,
  },
  {
    id: 'forest',
    label: 'Holiday Green Construction',
    baseHex: '#2F6E4A',
    toothHighlight: [62, 130, 91],
    toothShadow: [35, 86, 56],
    isDark: true,
  },
  {
    id: 'sky',
    label: 'Sky Blue Construction',
    baseHex: '#A8D1EC',
    toothHighlight: [186, 223, 246],
    toothShadow: [134, 178, 208],
    isDark: false,
  },
  {
    id: 'cobalt',
    label: 'Royal Blue Construction',
    baseHex: '#2E5894',
    toothHighlight: [62, 108, 170],
    toothShadow: [34, 68, 118],
    isDark: true,
  },
  {
    id: 'lavender',
    label: 'Lilac Construction',
    baseHex: '#CBB8E1',
    toothHighlight: [218, 202, 237],
    toothShadow: [168, 148, 194],
    isDark: false,
  },
  {
    id: 'plum',
    label: 'Deep Plum Construction',
    baseHex: '#513763',
    toothHighlight: [99, 71, 118],
    toothShadow: [60, 39, 75],
    isDark: true,
  },
  {
    id: 'slate',
    label: 'Slate Gray Construction',
    baseHex: '#7A8088',
    toothHighlight: [140, 146, 154],
    toothShadow: [96, 101, 108],
    isDark: true,
  },
  {
    id: 'black',
    label: 'Black Construction',
    baseHex: '#212124',
    toothHighlight: [46, 46, 52],
    toothShadow: [20, 20, 23],
    isDark: true,
  },
  {
    id: 'chalkboard-green',
    label: 'Green Chalkboard',
    baseHex: '#234232',
    toothHighlight: [48, 86, 65],
    toothShadow: [22, 46, 33],
    isDark: true,
  },
];

export function createCustomPaperStock(
  rawHex: string,
  label = 'Custom Color Paper'
): PaperStock {
  const safeHex = normalizeHex(rawHex) ?? '#E6D8C5';
  const [r, g, b] = hexToRgb(safeHex);
  const clamp = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
  const boost = (c: number) =>
    clamp(c + Math.min(24, Math.max(11, (255 - c) * 0.1)));
  const shadow = (c: number) => clamp(c * 0.8 - 5);
  return {
    id: 'custom',
    label: label.trim() || 'Custom Color Paper',
    baseHex: safeHex,
    toothHighlight: [boost(r), boost(g), boost(b)],
    toothShadow: [shadow(r), shadow(g), shadow(b)],
    isDark: !isLightRgb([r, g, b]),
  };
}

export function normalizeHex(input: string): string | null {
  const clean = input.trim().replace(/^#/, '');
  if (/^[0-9a-fA-F]{3}$/.test(clean)) {
    const expanded = clean
      .split('')
      .map((ch) => ch + ch)
      .join('');
    return `#${expanded.toUpperCase()}`;
  }
  if (/^[0-9a-fA-F]{6}$/.test(clean)) {
    return `#${clean.toUpperCase()}`;
  }
  return null;
}

export function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const num = parseInt(clean, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

export function isLightRgb([r, g, b]: [number, number, number]): boolean {
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.68;
}

export function getCrayonSwatchBackground(crayon: CrayonColor): string {
  if (crayon.rainbowStops && crayon.rainbowStops.length >= 2) {
    return `linear-gradient(135deg, ${crayon.rainbowStops.join(', ')})`;
  }
  return crayon.hex;
}

export function sampleRainbowRgbAtPhase(
  crayon: CrayonColor,
  phase: number
): [number, number, number] {
  const stops = crayon.rainbowStops;
  if (!stops || stops.length < 2) return crayon.rgb;
  const n = stops.length;
  const wrapped = ((phase % 1) + 1) % 1;
  const scaled = wrapped * n;
  const i0 = Math.floor(scaled) % n;
  const i1 = (i0 + 1) % n;
  const frac = scaled - Math.floor(scaled);
  const [r0, g0, b0] = hexToRgb(stops[i0]);
  const [r1, g1, b1] = hexToRgb(stops[i1]);
  return [
    Math.round(r0 + (r1 - r0) * frac),
    Math.round(g0 + (g1 - g0) * frac),
    Math.round(b0 + (b1 - b0) * frac),
  ];
}

export function rgbToHsl(
  r: number,
  g: number,
  b: number
): [number, number, number] {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;

  if (max === min) return [0, 0, Math.round(l * 100)];

  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = 0;
  if (max === rn) h = (gn - bn) / d + (gn < bn ? 6 : 0);
  else if (max === gn) h = (bn - rn) / d + 2;
  else h = (rn - gn) / d + 4;

  return [Math.round(h * 60), Math.round(s * 100), Math.round(l * 100)];
}

export function hslToHex(h: number, s: number, l: number): string {
  const hn = ((h % 360) + 360) % 360;
  const sn = Math.max(0, Math.min(100, s)) / 100;
  const ln = Math.max(0, Math.min(100, l)) / 100;

  const c = (1 - Math.abs(2 * ln - 1)) * sn;
  const x = c * (1 - Math.abs(((hn / 60) % 2) - 1));
  const m = ln - c / 2;

  let r = 0;
  let g = 0;
  let b = 0;
  if (hn < 60) [r, g, b] = [c, x, 0];
  else if (hn < 120) [r, g, b] = [x, c, 0];
  else if (hn < 180) [r, g, b] = [0, c, x];
  else if (hn < 240) [r, g, b] = [0, x, c];
  else if (hn < 300) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];

  const toHex = (v: number) =>
    Math.round((v + m) * 255)
      .toString(16)
      .padStart(2, '0')
      .toUpperCase();
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

function getHueBucketName(hex: string): string {
  const [r, g, b] = hexToRgb(hex);
  const [h, s, l] = rgbToHsl(r, g, b);
  if (s < 12) {
    if (l > 88) return 'Chalk';
    if (l > 65) return 'Silver';
    if (l > 35) return 'Smoke';
    return 'Obsidian';
  }
  if (h < 15 || h >= 345) return 'Ruby';
  if (h < 35) return 'Tangerine';
  if (h < 56) return 'Gold';
  if (h < 82) return 'Lime';
  if (h < 150) return 'Emerald';
  if (h < 185) return 'Lagoon';
  if (h < 220) return 'Azure';
  if (h < 258) return 'Cobalt';
  if (h < 292) return 'Grape';
  if (h < 325) return 'Orchid';
  return 'Rose';
}

export function suggestCustomCrayonName(
  hex: string,
  rainbowStops?: string[]
): string {
  if (rainbowStops && rainbowStops.length >= 2) {
    if (rainbowStops.length === 2) {
      const a = getHueBucketName(rainbowStops[0]);
      const b = getHueBucketName(rainbowStops[1]);
      return a === b ? `Dual ${a} Swirl` : `${a} & ${b} Swirl`;
    }
    if (rainbowStops.length === 3) {
      return `${getHueBucketName(rainbowStops[0])}-${getHueBucketName(rainbowStops[2])} Tri-Swirl`;
    }
    return `${rainbowStops.length}-Color Prism Swirl`;
  }

  const [r, g, b] = hexToRgb(hex);
  const [h, s, l] = rgbToHsl(r, g, b);

  if (s < 12) {
    if (l > 88) return 'Chalk Cloud';
    if (l > 65) return 'Pebble Mist';
    if (l > 35) return 'Graphite Fog';
    return 'Midnight Charcoal';
  }

  const tone = l > 74 ? 'Pastel' : l < 32 ? 'Deep' : s > 78 ? 'Electric' : 'Warm';
  let hueName = 'Berry';
  if (h < 15 || h >= 345) hueName = 'Ruby';
  else if (h < 35) hueName = 'Tangerine';
  else if (h < 56) hueName = 'Buttercup';
  else if (h < 82) hueName = 'Lime';
  else if (h < 150) hueName = 'Meadow';
  else if (h < 185) hueName = 'Lagoon';
  else if (h < 220) hueName = 'Azure';
  else if (h < 258) hueName = 'Cobalt';
  else if (h < 292) hueName = 'Grape';
  else if (h < 325) hueName = 'Orchid';
  else hueName = 'Rose';

  return `${tone} ${hueName}`;
}

export function createCustomCrayon(
  name: string,
  hexInput: string,
  existingId?: string,
  rainbowStops?: string[]
): CrayonColor {
  const cleanStops = rainbowStops
    ?.map((s) => normalizeHex(s))
    .filter((s): s is string => Boolean(s));
  const hasRainbow = Boolean(cleanStops && cleanStops.length >= 2);
  const hex =
    normalizeHex(hexInput) ?? (hasRainbow ? cleanStops![0] : '#E63946');
  const rgb = hexToRgb(hex);
  const trimmedName =
    name.trim() ||
    suggestCustomCrayonName(hex, hasRainbow ? cleanStops : undefined);
  return {
    id:
      existingId ??
      `custom-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    name: trimmedName,
    hex,
    rgb,
    row: 'custom',
    isLight: isLightRgb(rgb),
    isCustom: true,
    ...(hasRainbow ? {rainbowStops: cleanStops} : {}),
  };
}

interface RawCrayon {
  name: string;
  hex: string;
  rainbowStops?: string[];
}

// 4 rows x 16 crayons = 64 classic Crayola colors
// Ordered smoothly across the 4 tiered stadium trays just like the classic 64 box
export const CRAYONS_64_ROWS: CrayonColor[][] = (
  [
    // Row 0 (Back Tier, 16): Neutrals, Metallics, Deep Reds & Violets
    [
      {name: 'Black', hex: '#1C1C1E'},
      {name: 'Gray', hex: '#95918C'},
      {name: 'Timberwolf', hex: '#DBD7D2'},
      {name: 'White', hex: '#FFFFFF'},
      {name: 'Mahogany', hex: '#CD4A4C'},
      {name: 'Brick Red', hex: '#CB4154'},
      {name: 'Red', hex: '#EE204D'},
      {name: 'Scarlet', hex: '#FC2847'},
      {name: 'Violet Red', hex: '#F75394'},
      {name: 'Magenta', hex: '#F664AF'},
      {name: 'Red Violet', hex: '#C0448F'},
      {name: 'Plum', hex: '#8E4585'},
      {name: 'Violet (Purple)', hex: '#926EAE'},
      {name: 'Blue Violet', hex: '#7366BD'},
      {name: 'Indigo', hex: '#5D76CB'},
      {name: 'Midnight Blue', hex: '#1A4876'},
    ],
    // Row 1 (Tier 2, 16): Blues, Aquas & Greens
    [
      {name: 'Navy Blue', hex: '#1974D2'},
      {name: 'Blue', hex: '#1F75FE'},
      {name: 'Cerulean', hex: '#1DACD6'},
      {name: 'Pacific Blue', hex: '#1CA9C9'},
      {name: 'Cornflower', hex: '#9ACEEB'},
      {name: 'Sky Blue', hex: '#80DAEB'},
      {name: 'Turquoise Blue', hex: '#77DDE7'},
      {name: 'Robin\'s Egg Blue', hex: '#1FCECB'},
      {name: 'Blue Green', hex: '#0D98BA'},
      {name: 'Pine Green', hex: '#158078'},
      {name: 'Forest Green', hex: '#6DAE81'},
      {name: 'Green', hex: '#1CAC78'},
      {name: 'Sea Green', hex: '#9FE2BF'},
      {name: 'Asparagus', hex: '#87A96B'},
      {name: 'Olive Green', hex: '#BAB86C'},
      {name: 'Granny Smith Apple', hex: '#A8E4A0'},
    ],
    // Row 2 (Tier 3, 16): Yellow-Greens, Yellows, Oranges & Pinks
    [
      {name: 'Yellow Green', hex: '#C5E384'},
      {name: 'Spring Green', hex: '#ECEABE'},
      {name: 'Green Yellow', hex: '#F0E891'},
      {name: 'Canary', hex: '#FFFF99'},
      {name: 'Yellow', hex: '#FCE883'},
      {name: 'Dandelion', hex: '#FDDB6D'},
      {name: 'Goldenrod', hex: '#FCD975'},
      {name: 'Yellow Orange', hex: '#FFB653'},
      {name: 'Macaroni and Cheese', hex: '#FFBD88'},
      {name: 'Orange', hex: '#FF7538'},
      {name: 'Red Orange', hex: '#FF5349'},
      {name: 'Burnt Orange', hex: '#FF7F49'},
      {name: 'Bittersweet', hex: '#FD7C6E'},
      {name: 'Melon', hex: '#FDBCB4'},
      {name: 'Salmon', hex: '#FF9BAA'},
      {name: 'Carnation Pink', hex: '#FFAACC'},
    ],
    // Row 3 (Front Tier, 16): Soft Pastels, Earth Tones & Classic Metallics
    [
      {name: 'Tickle Me Pink', hex: '#FC89AC'},
      {name: 'Lavender', hex: '#FCB4D5'},
      {name: 'Orchid', hex: '#E6A8D7'},
      {name: 'Wisteria', hex: '#CDA4DE'},
      {name: 'Purple Mountains\' Majesty', hex: '#9D81BA'},
      {name: 'Periwinkle', hex: '#C5D0E6'},
      {name: 'Cadet Blue', hex: '#B0B7C6'},
      {name: 'Silver', hex: '#CDC5C2'},
      {name: 'Gold', hex: '#E7C697'},
      {name: 'Copper', hex: '#DD9475'},
      {name: 'Peach', hex: '#FFCFAB'},
      {name: 'Apricot', hex: '#FDD9B5'},
      {name: 'Tan', hex: '#FAA76C'},
      {name: 'Raw Sienna', hex: '#D68A59'},
      {name: 'Burnt Sienna', hex: '#EA7E5D'},
      {name: 'Brown', hex: '#B4674D'},
    ],
  ] as [RawCrayon[], RawCrayon[], RawCrayon[], RawCrayon[]]
).map((row, rowIdx) =>
  row.map((c, colIdx) => {
    const rgb = hexToRgb(c.hex);
    return {
      id: `crayon-${rowIdx}-${colIdx}`,
      name: c.name,
      hex: c.hex,
      rgb,
      row: rowIdx as 0 | 1 | 2 | 3,
      isLight: isLightRgb(rgb),
    };
  })
);

export const ALL_64_CRAYONS: CrayonColor[] = CRAYONS_64_ROWS.flat();

export type CrayonCollectionId =
  | 'classic'
  | 'bonus6'
  | 'brights'
  | 'fun'
  | 'holiday'
  | 'rainbow'
  | 'multicolor'
  | 'retro'
  | 'ocean'
  | 'botanical'
  | 'bakery'
  | 'cosmic'
  | 'gemstone'
  | 'skin'
  | 'dark'
  | 'earth'
  | Extra1000CollectionId
  | Extra1970CollectionId
  | Extra1000MoreCollectionId;

export interface CrayonCollection {
  id: CrayonCollectionId;
  shortLabel: string;
  label: string;
  dotBg?: string;
  rows: CrayonColor[][];
}

function buildCollectionRows(
  collectionId: CrayonCollectionId,
  rawRows: RawCrayon[][]
): CrayonColor[][] {
  return rawRows.map((row, rowIdx) =>
    row.map((c, colIdx) => {
      const rgb = hexToRgb(c.hex);
      return {
        id: `crayon-${collectionId}-${rowIdx}-${colIdx}`,
        name: c.name,
        hex: c.hex,
        rgb,
        row: rowIdx,
        isLight: isLightRgb(rgb),
        ...(c.rainbowStops ? {rainbowStops: c.rainbowStops} : {}),
      };
    })
  );
}

export const CRAYONS_BRIGHTS_ROWS: CrayonColor[][] = buildCollectionRows('brights', [
  // Row 0 (Back Tier, 16): Electric Neons & Fluorescents
  [
    {name: 'Atomic Cherry', hex: '#FF1744'},
    {name: 'Laser Red', hex: '#FF355E'},
    {name: 'Shocking Pink', hex: '#FF6EFF'},
    {name: 'Razzle Dazzle', hex: '#FF48B0'},
    {name: 'Neon Flamingo', hex: '#FF66A3'},
    {name: 'Electric Tangelo', hex: '#FF6D00'},
    {name: 'Solar Orange', hex: '#FF9100'},
    {name: 'Laser Lemon', hex: '#FFFF66'},
    {name: 'Electric Lime', hex: '#CCFF00'},
    {name: 'Acid Mint', hex: '#66FF99'},
    {name: 'Neon Lagoon', hex: '#00F5D4'},
    {name: 'Hyper Cyan', hex: '#00E5FF'},
    {name: 'Electric Cobalt', hex: '#2979FF'},
    {name: 'Ultraviolet', hex: '#7C4DFF'},
    {name: 'Cosmic Purple', hex: '#AA00FF'},
    {name: 'Magenta Pop', hex: '#E040FB'},
  ],
  // Row 1 (Tier 2, 16): Candy & Gelato Pastels
  [
    {name: 'Cotton Candy', hex: '#FFBCD9'},
    {name: 'Strawberry Milk', hex: '#FFD1DC'},
    {name: 'Blossom Blush', hex: '#F9C6D7'},
    {name: 'Peach Whip', hex: '#FFE0CC'},
    {name: 'Creamsicle', hex: '#FFD2A6'},
    {name: 'Lemon Chiffon', hex: '#FFF6B3'},
    {name: 'Buttercream', hex: '#FFF1D0'},
    {name: 'Key Lime Pie', hex: '#DDF3A6'},
    {name: 'Mint Sorbet', hex: '#C7F2D9'},
    {name: 'Seafoam Mist', hex: '#BCEEE0'},
    {name: 'Glacier Ice', hex: '#CBEAF8'},
    {name: 'Baby Periwinkle', hex: '#CEDBFF'},
    {name: 'Lilac Whip', hex: '#E3D1FF'},
    {name: 'Powder Rose', hex: '#F3D1EC'},
    {name: 'Champagne Pearl', hex: '#F7E7CE'},
    {name: 'Ivory Silk', hex: '#FDF6EA'},
  ],
  // Row 2 (Tier 3, 16): Botanical & Tropical Jewels
  [
    {name: 'Sangria Wine', hex: '#880E4F'},
    {name: 'Crimson Velvet', hex: '#B71C1C'},
    {name: 'Hibiscus Punch', hex: '#D81B60'},
    {name: 'Guava Coral', hex: '#F4511E'},
    {name: 'Mango Sorbet', hex: '#FB8C00'},
    {name: 'Marigold Bloom', hex: '#FFB300'},
    {name: 'Chartreuse Leaf', hex: '#AEEA00'},
    {name: 'Emerald Canopy', hex: '#00897B'},
    {name: 'Jade Vine', hex: '#26A69A'},
    {name: 'Peacock Teal', hex: '#00ACC1'},
    {name: 'Aegean Wave', hex: '#039BE5'},
    {name: 'Capri Blue', hex: '#1E88E5'},
    {name: 'Iris Bloom', hex: '#5E35B1'},
    {name: 'Orchid Berry', hex: '#8E24AA'},
    {name: 'Mulberry Jam', hex: '#AD1457'},
    {name: 'Dragonfruit', hex: '#EC407A'},
  ],
  // Row 3 (Front Tier, 16): Sky, Coastal & Citrus Midtones
  [
    {name: 'Watermelon Zest', hex: '#FF5E7E'},
    {name: 'Grapefruit Pink', hex: '#FF858D'},
    {name: 'Flamingo Coral', hex: '#FA8072'},
    {name: 'Tangerine Fizz', hex: '#FFA15C'},
    {name: 'Papaya Sun', hex: '#FFC16E'},
    {name: 'Honeydew Crisp', hex: '#D4EE9F'},
    {name: 'Pistachio Cream', hex: '#A9DF85'},
    {name: 'Clover Field', hex: '#6BCB77'},
    {name: 'Lagoon Mist', hex: '#64DFDF'},
    {name: 'Cerulean Surf', hex: '#48CAE4'},
    {name: 'Denim Wash', hex: '#6C8EAD'},
    {name: 'Heather Violet', hex: '#9D85C9'},
    {name: 'Dusty Mauve', hex: '#C08497'},
    {name: 'Rose Quartz', hex: '#E8A5B8'},
    {name: 'Berry Sherbet', hex: '#D96B98'},
    {name: 'Plum Fizz', hex: '#A663CC'},
  ],
]);

export const CRAYONS_EARTH_ROWS: CrayonColor[][] = buildCollectionRows('earth', [
  // Row 0 (Back Tier, 16): Metals, Gems & Shimmers
  [
    {name: 'Onyx Shimmer', hex: '#2B2D33'},
    {name: 'Gunmetal Steel', hex: '#4A5058'},
    {name: 'Graphite Sheen', hex: '#666B73'},
    {name: 'Titanium Gray', hex: '#8D939C'},
    {name: 'Brushed Pewter', hex: '#A8ADB5'},
    {name: 'Platinum Silver', hex: '#D8DCE0'},
    {name: 'Pearl White', hex: '#F4F3EF'},
    {name: 'Champagne Brass', hex: '#DFC78B'},
    {name: 'Rose Gold', hex: '#D9A195'},
    {name: 'Burnished Copper', hex: '#C87854'},
    {name: 'Antique Bronze', hex: '#8C6239'},
    {name: 'Emerald Foil', hex: '#2D7D63'},
    {name: 'Sapphire Shimmer', hex: '#2C5697'},
    {name: 'Amethyst Gleam', hex: '#6E4C8A'},
    {name: 'Ruby Foil', hex: '#9E2A3B'},
    {name: 'Garnet Spark', hex: '#752030'},
  ],
  // Row 1 (Tier 2, 16): Colors of the World — Fair to Golden
  [
    {name: 'Porcelain Cream', hex: '#FBE8DF'},
    {name: 'Alabaster Rose', hex: '#F6D8CE'},
    {name: 'Light Apricot', hex: '#F5D0B5'},
    {name: 'Ivory Sand', hex: '#EED1BA'},
    {name: 'Warm Bisque', hex: '#E8C0A2'},
    {name: 'Honey Beige', hex: '#DFB18B'},
    {name: 'Golden Ochre', hex: '#D9A066'},
    {name: 'Sunlit Amber', hex: '#CC8D52'},
    {name: 'Toasted Almond', hex: '#C6895F'},
    {name: 'Caramel Cream', hex: '#B97A4E'},
    {name: 'Gingerbread Spice', hex: '#A86942'},
    {name: 'Cinnamon Bark', hex: '#9B5B38'},
    {name: 'Hazelnut Tan', hex: '#B38562'},
    {name: 'Warm Terracotta', hex: '#C26A4A'},
    {name: 'Spiced Sienna', hex: '#B05337'},
    {name: 'Adobe Clay', hex: '#C97B63'},
  ],
  // Row 2 (Tier 3, 16): Colors of the World — Deep Earth & Espresso
  [
    {name: 'Deep Honey', hex: '#9D6238'},
    {name: 'Roasted Chestnut', hex: '#894D30'},
    {name: 'Toffee Brown', hex: '#7B4B2A'},
    {name: 'Cocoa Bean', hex: '#683E26'},
    {name: 'Dark Umber', hex: '#543321'},
    {name: 'Espresso Roast', hex: '#412619'},
    {name: 'Cacao Noir', hex: '#2F1B12'},
    {name: 'Deep Ebony', hex: '#231917'},
    {name: 'Volcanic Basalt', hex: '#3D3B38'},
    {name: 'Charcoal Ash', hex: '#5B5752'},
    {name: 'River Pebble', hex: '#7E7870'},
    {name: 'Driftwood Gray', hex: '#9B9286'},
    {name: 'Sandstone Taupe', hex: '#B8AC99'},
    {name: 'Warm Khaki', hex: '#C7B89B'},
    {name: 'Raw Linen', hex: '#DCD2BE'},
    {name: 'Wheat Harvest', hex: '#E4C98A'},
  ],
  // Row 3 (Front Tier, 16): Woodland, Spice & Mineral
  [
    {name: 'Olive Moss', hex: '#6E7A3D'},
    {name: 'Sage Leaf', hex: '#889B73'},
    {name: 'Eucalyptus', hex: '#6F9A8D'},
    {name: 'Forest Lichen', hex: '#4E7A5B'},
    {name: 'Cypress Pine', hex: '#2E5945'},
    {name: 'Deep Spruce', hex: '#1E3F35'},
    {name: 'Prussian Ink', hex: '#1D3557'},
    {name: 'Storm Indigo', hex: '#344E78'},
    {name: 'Midnight Slate', hex: '#475973'},
    {name: 'Mulberry Dusk', hex: '#6B425E'},
    {name: 'Fig Preserve', hex: '#7D3B52'},
    {name: 'Claret Earth', hex: '#8C3338'},
    {name: 'Paprika Rust', hex: '#B2432D'},
    {name: 'Brick Ochre', hex: '#B86432'},
    {name: 'Mustard Seed', hex: '#C99B32'},
    {name: 'Turmeric Gold', hex: '#D9A726'},
  ],
]);

export const CRAYONS_SKIN_ROWS: CrayonColor[][] = buildCollectionRows('skin', [
  // Row 0 (Back Tier, 16): Fair, Cool, Neutral & Warm Light Complexions
  [
    {name: 'Porcelain Mist', hex: '#FDF0EB'},
    {name: 'Alabaster Pearl', hex: '#FCE7DF'},
    {name: 'Rose Ivory', hex: '#FADBD2'},
    {name: 'Cool Vanilla', hex: '#F9E5D8'},
    {name: 'Warm Milk', hex: '#FAEBDD'},
    {name: 'Seashell Fair', hex: '#F7DCD0'},
    {name: 'Soft Cameo', hex: '#F3CFC4'},
    {name: 'Peach Silk', hex: '#F7D5BE'},
    {name: 'Neutral Fair', hex: '#F3D8C6'},
    {name: 'Linen Glow', hex: '#F4DFC8'},
    {name: 'Champagne Fair', hex: '#EFE0CE'},
    {name: 'Pale Honey', hex: '#F1D4B4'},
    {name: 'Light Sand', hex: '#EED0B7'},
    {name: 'Nectar Ivory', hex: '#F2C9B2'},
    {name: 'Petal Fair', hex: '#EEBFB4'},
    {name: 'Warm Cream', hex: '#EAC6AA'},
  ],
  // Row 1 (Tier 2, 16): Light-Medium, Golden, Olive & Sun-Kissed Midtones
  [
    {name: 'Soft Wheat', hex: '#E6C29F'},
    {name: 'Light Olive', hex: '#DEC198'},
    {name: 'Warm Beige', hex: '#E2BA97'},
    {name: 'Cashew Cream', hex: '#DFB695'},
    {name: 'Apricot Glow', hex: '#E6B38E'},
    {name: 'Rose Tan', hex: '#D9A794'},
    {name: 'Natural Buff', hex: '#D8AD86'},
    {name: 'Golden Dune', hex: '#D9AC7C'},
    {name: 'Sunlit Oat', hex: '#D1AA7F'},
    {name: 'Olive Ochre', hex: '#C6A374'},
    {name: 'Warm Almond', hex: '#CFA079'},
    {name: 'Peachy Amber', hex: '#D69975'},
    {name: 'Honey Tan', hex: '#C89265'},
    {name: 'Golden Olive', hex: '#BA9462'},
    {name: 'Warm Sandstone', hex: '#C48D69'},
    {name: 'Sunbaked Clay', hex: '#C5835F'},
  ],
  // Row 2 (Tier 3, 16): Medium-Deep, Caramel, Bronze & Rich Warm Tones
  [
    {name: 'Amber Suede', hex: '#BC8258'},
    {name: 'Toasted Pecan', hex: '#B47952'},
    {name: 'Warm Caramel', hex: '#AE7148'},
    {name: 'Spiced Honey', hex: '#B66F47'},
    {name: 'Terracotta Tan', hex: '#B56950'},
    {name: 'Cinnamon Glow', hex: '#A56343'},
    {name: 'Bronze Sienna', hex: '#9D5D3D'},
    {name: 'Deep Olive Bronze', hex: '#916B47'},
    {name: 'Toffee Tan', hex: '#945B3A'},
    {name: 'Copper Chestnut', hex: '#8F4E35'},
    {name: 'Roasted Walnut', hex: '#824E36'},
    {name: 'Nutmeg Earth', hex: '#7D4A31'},
    {name: 'Golden Mahogany', hex: '#79462B'},
    {name: 'Burnished Umber', hex: '#70412B'},
    {name: 'Rich Ochre', hex: '#89552E'},
    {name: 'Warm Cedar', hex: '#7B422C'},
  ],
  // Row 3 (Front Tier, 16): Deep Espresso, Ebony & Portrait Blush/Lip Accents
  [
    {name: 'Deep Mahogany', hex: '#633524'},
    {name: 'Cocoa Velvet', hex: '#583222'},
    {name: 'Dark Chocolate', hex: '#4C291C'},
    {name: 'Rich Umber', hex: '#46281E'},
    {name: 'Roasted Espresso', hex: '#3B2117'},
    {name: 'Deep Cacao', hex: '#311A13'},
    {name: 'Ebony Dusk', hex: '#281713'},
    {name: 'Obsidian Brown', hex: '#1F120F'},
    {name: 'Rosy Cheek', hex: '#F29CA3'},
    {name: 'Coral Flush', hex: '#EC7D72'},
    {name: 'Berry Lip', hex: '#B94E66'},
    {name: 'Mulberry Tint', hex: '#8E3E56'},
    {name: 'Soft Freckle', hex: '#A86E51'},
    {name: 'Shadow Contour', hex: '#7F5C4C'},
    {name: 'Cool Undertone', hex: '#B7938C'},
    {name: 'Warm Highlight', hex: '#FFF3E6'},
  ],
]);

export const CRAYONS_DARK_ROWS: CrayonColor[][] = buildCollectionRows('dark', [
  // Row 0 (Back Tier, 16): Blacks, Charcoals, Graphites & Deep Neutrals
  [
    {name: 'Pitch Black', hex: '#08080A'},
    {name: 'Void Obsidian', hex: '#0F0F13'},
    {name: 'Lampblack', hex: '#141418'},
    {name: 'Carbon Soot', hex: '#1B1B20'},
    {name: 'Onyx Core', hex: '#222126'},
    {name: 'Charcoal Ash', hex: '#2A292E'},
    {name: 'Iron Graphite', hex: '#323238'},
    {name: 'Basalt Stone', hex: '#3A3B42'},
    {name: 'Cast Iron', hex: '#42434A'},
    {name: 'Storm Slate', hex: '#4B4E57'},
    {name: 'Smoked Pewter', hex: '#54575F'},
    {name: 'Warm Graphite', hex: '#3E3936'},
    {name: 'Volcanic Ash', hex: '#312C29'},
    {name: 'Ink Charcoal', hex: '#232024'},
    {name: 'Gunmetal Night', hex: '#2C333B'},
    {name: 'Deep Cinder', hex: '#1F1A18'},
  ],
  // Row 1 (Upper-Mid Tier, 16): Deep Reds, Burgundies, Plums & Purples
  [
    {name: 'Oxblood Night', hex: '#2F0D12'},
    {name: 'Black Cherry', hex: '#3B0F1A'},
    {name: 'Dark Crimson', hex: '#4E1119'},
    {name: 'Deep Garnet', hex: '#5E1622'},
    {name: 'Aged Burgundy', hex: '#4A1923'},
    {name: 'Velvet Wine', hex: '#5B1E2E'},
    {name: 'Mulberry Shadow', hex: '#471C32'},
    {name: 'Blackberry Jam', hex: '#341326'},
    {name: 'Deep Aubergine', hex: '#2B112B'},
    {name: 'Midnight Plum', hex: '#3D1940'},
    {name: 'Bruised Violet', hex: '#4B2152'},
    {name: 'Dark Amethyst', hex: '#3E2257'},
    {name: 'Nocturne Purple', hex: '#2D1A42'},
    {name: 'Twilight Grape', hex: '#251536'},
    {name: 'Shadow Iris', hex: '#33244D'},
    {name: 'Raisin Dusk', hex: '#3A232D'},
  ],
  // Row 2 (Lower-Mid Tier, 16): Midnight Blues, Indigos, Teals & Deep Greens
  [
    {name: 'Abyssal Navy', hex: '#0A1024'},
    {name: 'Midnight Ink', hex: '#101833'},
    {name: 'Deep Indigo', hex: '#192045'},
    {name: 'Dark Sapphire', hex: '#13274D'},
    {name: 'Stormy Prussian', hex: '#143054'},
    {name: 'Ocean Trench', hex: '#0D2B3D'},
    {name: 'Deep Petrol', hex: '#0F3640'},
    {name: 'Shadow Teal', hex: '#104042'},
    {name: 'Dark Spruce', hex: '#123D36'},
    {name: 'Deep Pine', hex: '#0E3328'},
    {name: 'Black Forest', hex: '#112920'},
    {name: 'Night Moss', hex: '#1D3320'},
    {name: 'Dark Juniper', hex: '#223F2B'},
    {name: 'Evergreen Dusk', hex: '#183629'},
    {name: 'Midnight Cyan', hex: '#13323B'},
    {name: 'Slate Denim', hex: '#233142'},
  ],
  // Row 3 (Front Tier, 16): Espresso, Umbers, Dark Olives & Shadow Bronze
  [
    {name: 'Espresso Bean', hex: '#211511'},
    {name: 'Dark Roast', hex: '#2B1B15'},
    {name: 'Bitter Cocoa', hex: '#362119'},
    {name: 'Raw Umber', hex: '#3B281E'},
    {name: 'Burnt Umber', hex: '#472518'},
    {name: 'Deep Chestnut', hex: '#4D281D'},
    {name: 'Dark Walnut', hex: '#3D2A20'},
    {name: 'Smoked Mahogany', hex: '#381B15'},
    {name: 'Dark Rust', hex: '#592418'},
    {name: 'Deep Copper', hex: '#5E2E1C'},
    {name: 'Aged Bronze', hex: '#4D3821'},
    {name: 'Dark Ochre', hex: '#543F1C'},
    {name: 'Deep Olive', hex: '#2F3319'},
    {name: 'Swamp Moss', hex: '#28301B'},
    {name: 'Dark Khaki', hex: '#3B3A26'},
    {name: 'Peat Bark', hex: '#29221B'},
  ],
]);

export const CRAYONS_RAINBOW_ROWS: CrayonColor[][] = buildCollectionRows('rainbow', [
  // Row 0 (Back Tier, 16): Magic Multi-Color Rainbow Swirl Sticks
  [
    {
      name: 'Classic Rainbow Swirl',
      hex: '#FF3B30',
      rainbowStops: ['#FF3B30', '#FF9500', '#FFCC00', '#34C759', '#007AFF', '#AF52DE'],
    },
    {
      name: 'Pastel Rainbow',
      hex: '#FF9AA2',
      rainbowStops: ['#FF9AA2', '#FFB7B2', '#FFDAC1', '#E2F0CB', '#B5EAD7', '#C7CEEA'],
    },
    {
      name: 'Neon Prism',
      hex: '#FF2A85',
      rainbowStops: ['#FF2A85', '#FF7A00', '#F5FF00', '#00F57A', '#00E5FF', '#9D4EDD'],
    },
    {
      name: 'Sunset Horizon',
      hex: '#E63946',
      rainbowStops: ['#E63946', '#F77F00', '#FCBF49', '#F28482', '#9D4EDD'],
    },
    {
      name: 'Ocean Aurora',
      hex: '#64DFDF',
      rainbowStops: ['#80FFDB', '#64DFDF', '#48BFE3', '#5390D9', '#6930C3'],
    },
    {
      name: 'Berry Sorbet',
      hex: '#D81159',
      rainbowStops: ['#FF5D8F', '#D81159', '#8F2D56', '#7209B7', '#F72585'],
    },
    {
      name: 'Tropical Fiesta',
      hex: '#FF6B6B',
      rainbowStops: ['#FF6B6B', '#FFA62B', '#FFD166', '#06D6A0', '#118AB2'],
    },
    {
      name: 'Cotton Candy Swirl',
      hex: '#FF85C0',
      rainbowStops: ['#FF85C0', '#FFC6FF', '#BDB2FF', '#A0C4FF', '#9BF6FF'],
    },
    {
      name: 'Fire & Ember',
      hex: '#FF4500',
      rainbowStops: ['#FFE66D', '#FF9F1C', '#FF5400', '#E01E37', '#800F2F'],
    },
    {
      name: 'Northern Lights',
      hex: '#00F5D4',
      rainbowStops: ['#00F5D4', '#00BBF9', '#4361EE', '#7209B7', '#F15BB5'],
    },
    {
      name: 'Unicorn Prism',
      hex: '#FF70A6',
      rainbowStops: ['#FF70A6', '#FF9770', '#FFD670', '#E9FF70', '#70D6FF', '#C77DFF'],
    },
    {
      name: 'Sherbet Swirl',
      hex: '#FF758F',
      rainbowStops: ['#FF758F', '#FFB347', '#FFF275', '#90E0EF'],
    },
    {
      name: 'Cosmic Nebula',
      hex: '#F72585',
      rainbowStops: ['#F72585', '#7209B7', '#3A0CA3', '#4361EE', '#4CC9F0'],
    },
    {
      name: 'Spring Meadow',
      hex: '#FFD166',
      rainbowStops: ['#FFD166', '#B5E48C', '#52B788', '#48CAE4', '#A2D2FF'],
    },
    {
      name: 'Autumn Harvest',
      hex: '#9B2226',
      rainbowStops: ['#9B2226', '#CA6702', '#EE9B00', '#606C38', '#BB3E03'],
    },
    {
      name: 'Confetti Spectrum',
      hex: '#FF006E',
      rainbowStops: ['#FF006E', '#FB5607', '#FFBE0B', '#38B000', '#3A86FF', '#8338EC'],
    },
  ],
  // Row 1 (Tier 2, 16): Pure Spectrum Chromatics (0°..337° Hue Wheel)
  [
    {name: 'Spectrum Red', hex: '#FF1F3D'},
    {name: 'Spectrum Vermilion', hex: '#FF4D1A'},
    {name: 'Spectrum Orange', hex: '#FF7B00'},
    {name: 'Spectrum Amber', hex: '#FFAA00'},
    {name: 'Spectrum Gold', hex: '#FFD000'},
    {name: 'Spectrum Yellow', hex: '#F2EA00'},
    {name: 'Spectrum Chartreuse', hex: '#A4E600'},
    {name: 'Spectrum Lime', hex: '#4CD92B'},
    {name: 'Spectrum Emerald', hex: '#00C46B'},
    {name: 'Spectrum Mint', hex: '#00C9A7'},
    {name: 'Spectrum Cyan', hex: '#00B8E6'},
    {name: 'Spectrum Sky', hex: '#008CFF'},
    {name: 'Spectrum Cobalt', hex: '#265CFF'},
    {name: 'Spectrum Indigo', hex: '#5D3FD3'},
    {name: 'Spectrum Violet', hex: '#9B30FF'},
    {name: 'Spectrum Magenta', hex: '#E622B5'},
  ],
  // Row 2 (Tier 3, 16): Pastel Rainbow Tints
  [
    {name: 'Pastel Strawberry', hex: '#FFB3BA'},
    {name: 'Pastel Peach', hex: '#FFC9B3'},
    {name: 'Pastel Apricot', hex: '#FFDFBA'},
    {name: 'Pastel Buttercup', hex: '#FFF0BA'},
    {name: 'Pastel Lemon', hex: '#FFFFBA'},
    {name: 'Pastel Honeydew', hex: '#E4FFBA'},
    {name: 'Pastel Pistachio', hex: '#C7F9CC'},
    {name: 'Pastel Mint', hex: '#B8F2E6'},
    {name: 'Pastel Aqua', hex: '#BAE6FF'},
    {name: 'Pastel Sky', hex: '#BDE0FE'},
    {name: 'Pastel Periwinkle', hex: '#C7CEFF'},
    {name: 'Pastel Lavender', hex: '#DBC7FF'},
    {name: 'Pastel Lilac', hex: '#EDC7FF'},
    {name: 'Pastel Orchid', hex: '#FFC7F2'},
    {name: 'Pastel Rose', hex: '#FFC7DC'},
    {name: 'Rainbow Pearl', hex: '#FAF0FA'},
  ],
  // Row 3 (Front Tier, 16): Deep Jewel Prism Rainbow
  [
    {name: 'Jewel Ruby', hex: '#B80C2F'},
    {name: 'Jewel Coral', hex: '#C93B1E'},
    {name: 'Jewel Tangerine', hex: '#C95E0E'},
    {name: 'Jewel Saffron', hex: '#C98A00'},
    {name: 'Jewel Citrine', hex: '#B0A400'},
    {name: 'Jewel Fern', hex: '#5A9E16'},
    {name: 'Jewel Clover', hex: '#148F44'},
    {name: 'Jewel Jade', hex: '#0C8768'},
    {name: 'Jewel Peacock', hex: '#087F8C'},
    {name: 'Jewel Sapphire', hex: '#0B63A8'},
    {name: 'Jewel Royal Blue', hex: '#1D43B8'},
    {name: 'Jewel Indigo', hex: '#3D279E'},
    {name: 'Jewel Amethyst', hex: '#682199'},
    {name: 'Jewel Plum', hex: '#8F1985'},
    {name: 'Jewel Raspberry', hex: '#A8135D'},
    {name: 'Prism Obsidian', hex: '#2A1D3D'},
  ],
]);

export const CRAYONS_MULTICOLOR_ROWS: CrayonColor[][] = buildCollectionRows(
  'multicolor',
  [
    // Row 0 (Back Tier, 16): Dual-Tone & Split Wax Swirls
    [
      {
        name: 'Strawberry Lemonade',
        hex: '#FF4D6D',
        rainbowStops: ['#FF4D6D', '#FFE066'],
      },
      {
        name: 'Blue Raspberry Swirl',
        hex: '#00BBF9',
        rainbowStops: ['#00BBF9', '#F15BB5'],
      },
      {
        name: 'Mint Chocolate',
        hex: '#4ADEDE',
        rainbowStops: ['#52E5B7', '#4B2E20'],
      },
      {
        name: 'Peaches & Cream',
        hex: '#FF9E7D',
        rainbowStops: ['#FF7B54', '#FFF1D0'],
      },
      {
        name: 'Watermelon Swirl',
        hex: '#FF476F',
        rainbowStops: ['#FF476F', '#43AA8B'],
      },
      {
        name: 'Midnight & Gold',
        hex: '#1D3557',
        rainbowStops: ['#162447', '#F4C430'],
      },
      {
        name: 'Cherry Cola',
        hex: '#A4133C',
        rainbowStops: ['#D90429', '#3D1E16'],
      },
      {
        name: 'Matcha Latte',
        hex: '#74C69D',
        rainbowStops: ['#52B788', '#F8EDEB'],
      },
      {
        name: 'Mango Chili',
        hex: '#FFB703',
        rainbowStops: ['#FFB703', '#D62828'],
      },
      {
        name: 'Blueberry Cream',
        hex: '#4361EE',
        rainbowStops: ['#3A56D4', '#EAE4F2'],
      },
      {
        name: 'Rose Gold Marble',
        hex: '#E08E79',
        rainbowStops: ['#E8A598', '#F7D08A', '#C77D63'],
      },
      {
        name: 'Emerald & Jade',
        hex: '#007F5F',
        rainbowStops: ['#007F5F', '#80ED99'],
      },
      {
        name: 'Sun & Moon',
        hex: '#FFBE0B',
        rainbowStops: ['#FFBE0B', '#2B2D42', '#A8DADC'],
      },
      {
        name: 'Tuxedo Marble',
        hex: '#222226',
        rainbowStops: ['#1C1C1E', '#E5E5EA'],
      },
      {
        name: 'Ruby & Sapphire',
        hex: '#D90429',
        rainbowStops: ['#D90429', '#1D4ED8'],
      },
      {
        name: 'Citrus Twist',
        hex: '#FF8800',
        rainbowStops: ['#FF8800', '#AACC00'],
      },
    ],
    // Row 1 (Tier 2, 16): Nature, Sky & Scenic Multicolors
    [
      {
        name: 'Coral Reef',
        hex: '#FF6F61',
        rainbowStops: ['#FF6F61', '#FFD166', '#2EC4B6', '#0077B6'],
      },
      {
        name: 'Desert Canyon',
        hex: '#C8553D',
        rainbowStops: ['#9E2A2B', '#E07A5F', '#F2CC8F', '#81B29A'],
      },
      {
        name: 'Cherry Blossom',
        hex: '#FFAFCC',
        rainbowStops: ['#FFC8DD', '#FFAFCC', '#FFF0F5', '#BDE0FE'],
      },
      {
        name: 'Autumn Maple',
        hex: '#D00000',
        rainbowStops: ['#9D0208', '#DC2F02', '#F48C06', '#FFBA08'],
      },
      {
        name: 'Alpine Glacier',
        hex: '#90E0EF',
        rainbowStops: ['#03045E', '#0077B6', '#90E0EF', '#CAF0F8'],
      },
      {
        name: 'Redwood Forest',
        hex: '#386641',
        rainbowStops: ['#2D6A4F', '#52B788', '#8D5B4C', '#A7C957'],
      },
      {
        name: 'Volcanic Sunset',
        hex: '#E63946',
        rainbowStops: ['#370617', '#9D0208', '#F48C06', '#FFCC33'],
      },
      {
        name: 'Sunlit Meadow',
        hex: '#80B918',
        rainbowStops: ['#55A630', '#AACC00', '#FFFF3F', '#8ECAE6'],
      },
      {
        name: 'Tidepool Mist',
        hex: '#0096C7',
        rainbowStops: ['#023E8A', '#0096C7', '#48CAE4', '#94D2BD'],
      },
      {
        name: 'Lavender Field',
        hex: '#9D4EDD',
        rainbowStops: ['#5A189A', '#9D4EDD', '#E0AAFF', '#95D5B2'],
      },
      {
        name: 'Golden Hour',
        hex: '#FF9F1C',
        rainbowStops: ['#FF595E', '#FF9F1C', '#FFE66D', '#C77DFF'],
      },
      {
        name: 'Monsoon Sky',
        hex: '#4A6FA5',
        rainbowStops: ['#1B263B', '#415A77', '#778DA9', '#E0E1DD'],
      },
      {
        name: 'Wildflower Patch',
        hex: '#FF6B9D',
        rainbowStops: ['#FF5D8F', '#FFD166', '#06D6A0', '#7209B7'],
      },
      {
        name: 'Savannah Dusk',
        hex: '#E76F51',
        rainbowStops: ['#6D2E46', '#E76F51', '#F4A261', '#E9C46A'],
      },
      {
        name: 'Bioluminescent Bay',
        hex: '#00F5D4',
        rainbowStops: ['#03045E', '#0077B6', '#00F5D4', '#B5179E'],
      },
      {
        name: 'Arctic Aurora',
        hex: '#38B000',
        rainbowStops: ['#0B132B', '#1C2541', '#5BC0BE', '#70E000', '#C77DFF'],
      },
    ],
    // Row 2 (Tier 3, 16): Candy, Gelato & Soda Swirls
    [
      {
        name: 'Bubblegum Pop',
        hex: '#FF70A6',
        rainbowStops: ['#FF4D94', '#FF99C8', '#70D6FF'],
      },
      {
        name: 'Neapolitan Scoop',
        hex: '#F28482',
        rainbowStops: ['#FF99C8', '#FFF3E0', '#5C3A21'],
      },
      {
        name: 'Rainbow Sherbet',
        hex: '#FF8552',
        rainbowStops: ['#FF595E', '#FFCA3A', '#8AC926', '#FF99C8'],
      },
      {
        name: 'Gummy Bear Mix',
        hex: '#FF3366',
        rainbowStops: ['#FF3366', '#FF9933', '#CCFF00', '#33CCFF'],
      },
      {
        name: 'Sour Apple Punch',
        hex: '#80ED99',
        rainbowStops: ['#38B000', '#9EF01A', '#FF4D6D'],
      },
      {
        name: 'Birthday Cake',
        hex: '#FF99C8',
        rainbowStops: ['#FFF8F0', '#FF70A6', '#FFBE0B', '#3A86FF'],
      },
      {
        name: 'Piña Colada',
        hex: '#FFE66D',
        rainbowStops: ['#FFD166', '#FFFDF5', '#9EF01A'],
      },
      {
        name: 'Cotton Candy Fizz',
        hex: '#A0C4FF',
        rainbowStops: ['#FFAFCC', '#CDB4DB', '#A2D2FF'],
      },
      {
        name: 'Blue Hawaiian',
        hex: '#00B4D8',
        rainbowStops: ['#0077B6', '#00F5D4', '#FFE66D'],
      },
      {
        name: 'Caramel Apple',
        hex: '#D90429',
        rainbowStops: ['#C1121F', '#52B788', '#C68B59'],
      },
      {
        name: 'Fruit Punch',
        hex: '#FF2A6D',
        rainbowStops: ['#FF2A6D', '#FF7700', '#FFDD00', '#D90429'],
      },
      {
        name: 'Marshmallow Swirl',
        hex: '#F8EDEB',
        rainbowStops: ['#FEC5BB', '#FCD5CE', '#FAE1DD', '#D8E2DC'],
      },
      {
        name: 'Orange Creamsicle',
        hex: '#FF7F11',
        rainbowStops: ['#FF6D00', '#FFB703', '#FFF8E7'],
      },
      {
        name: 'Peach Melba',
        hex: '#FF9B71',
        rainbowStops: ['#FF5D8F', '#FF9B71', '#FFE5B4'],
      },
      {
        name: 'Grape Soda Pop',
        hex: '#7B2CBF',
        rainbowStops: ['#5A189A', '#9D4EDD', '#F72585'],
      },
      {
        name: 'Saltwater Taffy',
        hex: '#FF9AA2',
        rainbowStops: ['#FF9AA2', '#FFE066', '#80ED99', '#8ECAE6'],
      },
    ],
    // Row 3 (Front Tier, 16): Prism, Foil & Galaxy Swirls
    [
      {
        name: 'Prism Flare',
        hex: '#FF007F',
        rainbowStops: ['#FF007F', '#FF7F00', '#FFFF00', '#00FF87', '#00D4FF', '#8A2BE2'],
      },
      {
        name: 'Holo Foil',
        hex: '#C4FCEF',
        rainbowStops: ['#FFC6FF', '#BDB2FF', '#A0C4FF', '#9BF6FF', '#CAFFBF'],
      },
      {
        name: 'Galaxy Dust',
        hex: '#5E17EB',
        rainbowStops: ['#10002B', '#3C096C', '#9D4EDD', '#F72585', '#4CC9F0'],
      },
      {
        name: 'Cyberpunk Neon',
        hex: '#FF007F',
        rainbowStops: ['#FF007F', '#7928CA', '#00F5D4', '#FFEE00'],
      },
      {
        name: 'Retro Arcade',
        hex: '#3A86FF',
        rainbowStops: ['#FF006E', '#FFBE0B', '#3A86FF', '#8338EC'],
      },
      {
        name: '80s Synthwave',
        hex: '#F72585',
        rainbowStops: ['#240046', '#7209B7', '#F72585', '#FF9E00', '#00F5D4'],
      },
      {
        name: 'Stained Glass',
        hex: '#E63946',
        rainbowStops: ['#E63946', '#F4A261', '#2A9D8F', '#264653', '#8338EC'],
      },
      {
        name: 'Opal Shimmer',
        hex: '#A8DADC',
        rainbowStops: ['#FDE2E4', '#E2ECE9', '#BEE1E6', '#DFE7FD', '#CDDAFD'],
      },
      {
        name: 'Peacock Feather',
        hex: '#0077B6',
        rainbowStops: ['#004B23', '#008000', '#00B4D8', '#3F37C9', '#B5179E'],
      },
      {
        name: 'Oil Slick',
        hex: '#2B2D42',
        rainbowStops: ['#1B1B2F', '#6930C3', '#00BBF9', '#00F5D4', '#F15BB5'],
      },
      {
        name: 'Solar Flare',
        hex: '#FF5400',
        rainbowStops: ['#FFF75E', '#FFB703', '#FB5607', '#D90429'],
      },
      {
        name: 'Supernova',
        hex: '#FF006E',
        rainbowStops: ['#FFD60A', '#FF5400', '#FF006E', '#8338EC', '#3A86FF'],
      },
      {
        name: 'Dragon Scale',
        hex: '#006466',
        rainbowStops: ['#0B525B', '#1B3A4B', '#4D194D', '#2EC4B6', '#FFBF69'],
      },
      {
        name: 'Magic Tie-Dye',
        hex: '#FF48B0',
        rainbowStops: ['#FF48B0', '#FFBE0B', '#06D6A0', '#118AB2', '#9D4EDD'],
      },
      {
        name: 'Disco Ball',
        hex: '#D8DCE0',
        rainbowStops: ['#FFFFFF', '#A8DADC', '#E0AAFF', '#FFE66D', '#B8C0FF'],
      },
      {
        name: 'Midnight Carnival',
        hex: '#7209B7',
        rainbowStops: ['#10002B', '#F72585', '#FFBE0B', '#00F5D4'],
      },
    ],
  ]
);

export const CRAYONS_FUN_ROWS: CrayonColor[][] = buildCollectionRows('fun', [
  // Row 0: Candy Shop & Soda Pop
  [
    {name: 'Bubblegum Pop', hex: '#FF5DA2'},
    {name: 'Cotton Candy', hex: '#FFADD2'},
    {name: 'Strawberry Milk', hex: '#FFB7C5'},
    {name: 'Peach Fizz', hex: '#FFA77F'},
    {name: 'Lemon Drop', hex: '#FFE64D'},
    {name: 'Key Lime Pie', hex: '#C7F059'},
    {name: 'Blue Raspberry', hex: '#00B4FF'},
    {name: 'Grape Soda', hex: '#8A4FFF'},
    {name: 'Cherry Cola', hex: '#B81D4E'},
    {name: 'Soda Pop Orange', hex: '#FF701F'},
    {name: 'Marshmallow Fluff', hex: '#FFF5F8'},
    {name: 'Sour Apple', hex: '#5AE83E'},
    {name: 'Watermelon Chew', hex: '#FF477E'},
    {name: 'Orange Creamsicle', hex: '#FF9E44'},
    {name: 'Root Beer Float', hex: '#8F5838'},
    {name: 'Berry Sherbet', hex: '#D946EF'},
  ],
  // Row 1: Arcade, Slime & Electric Pop
  [
    {name: 'Laser Pink', hex: '#FF1493'},
    {name: 'Hyper Magenta', hex: '#F500D1'},
    {name: 'Electric Tangerine', hex: '#FF5F00'},
    {name: 'Toxic Slime', hex: '#8DFF00'},
    {name: 'Radioactive Lime', hex: '#39FF14'},
    {name: 'Arcade Teal', hex: '#00E5B4'},
    {name: 'Pixel Cyan', hex: '#00F0FF'},
    {name: 'Glitch Blue', hex: '#2979FF'},
    {name: 'Gamepad Purple', hex: '#6F2CFF'},
    {name: 'Ultra Violet Pop', hex: '#B100FF'},
    {name: 'Disco Gold', hex: '#FFD000'},
    {name: 'Glowstick Green', hex: '#A4FF65'},
    {name: 'Hot Coral', hex: '#FF4D6D'},
    {name: 'Zap Yellow', hex: '#FAFF00'},
    {name: 'Cyber Mint', hex: '#2EFFC6'},
    {name: 'Vapor Pink', hex: '#FF77E9'},
  ],
  // Row 2: Toybox, Ice Cream & Party
  [
    {name: 'Birthday Frosting', hex: '#FFE4F1'},
    {name: 'Sprinkle Pink', hex: '#FF7597'},
    {name: 'Vanilla Bean', hex: '#FFF3C9'},
    {name: 'Mint Chip', hex: '#8BE8C5'},
    {name: 'Pistachio Scoop', hex: '#B3DE81'},
    {name: 'Dragonfruit', hex: '#EE2B7B'},
    {name: 'Flamingo Float', hex: '#FF6B9D'},
    {name: 'Pool Party Blue', hex: '#38BDF8'},
    {name: 'Bouncy Ball Red', hex: '#FF2D3A'},
    {name: 'Rubber Duckie', hex: '#FFD92E'},
    {name: 'Mango Tango Pop', hex: '#FF8A00'},
    {name: 'Blueberry Scoop', hex: '#5A7DFF'},
    {name: 'Unicorn Lilac', hex: '#CFA4FF'},
    {name: 'Confetti Teal', hex: '#14D2C7'},
    {name: 'Balloon Sky', hex: '#7DD3FC'},
    {name: 'Party Hat Plum', hex: '#A855F7'},
  ],
  // Row 3: Playful Fun Swirl Blends
  [
    {
      name: 'Confetti Party',
      hex: '#FF5DA2',
      rainbowStops: ['#FF2D55', '#FFDE22', '#00D4FF', '#9B5DE5', '#2EE6A6'],
    },
    {
      name: 'Gummy Bear Mix',
      hex: '#FF8C00',
      rainbowStops: ['#FF2D3A', '#FF8C00', '#FFE600', '#3CD070', '#B620E0'],
    },
    {
      name: 'Tie-Dye Tee',
      hex: '#00C2FF',
      rainbowStops: ['#FF0099', '#FFE600', '#00E5A0', '#00A3FF', '#8A2BE2'],
    },
    {
      name: 'Rocket Popsicle',
      hex: '#E11D48',
      rainbowStops: ['#EF4444', '#FFFFFF', '#2563EB'],
    },
    {
      name: 'Galaxy Slime',
      hex: '#7C3AED',
      rainbowStops: ['#1E1B4B', '#7C3AED', '#EC4899', '#06B6D4'],
    },
    {
      name: 'Tropical Smoothie',
      hex: '#FB7185',
      rainbowStops: ['#FF5E62', '#FF9966', '#FFD200', '#2ED573'],
    },
    {
      name: 'Fairy Dust',
      hex: '#F0ABFC',
      rainbowStops: ['#FDE68A', '#FBCFE8', '#C4B5FD', '#99F6E4'],
    },
    {
      name: 'Arcade Neon',
      hex: '#00F5D4',
      rainbowStops: ['#FF1493', '#FAFF00', '#00F5D4', '#3B82F6'],
    },
    {
      name: 'Cupcake Swirl',
      hex: '#FF85B3',
      rainbowStops: ['#FFF5F8', '#FF85B3', '#7DD3FC', '#FDE047'],
    },
    {
      name: 'Fireworks Show',
      hex: '#FACC15',
      rainbowStops: ['#EF4444', '#FACC15', '#38BDF8', '#A855F7', '#FFFFFF'],
    },
    {
      name: 'Bubble Bath',
      hex: '#93C5FD',
      rainbowStops: ['#E0F2FE', '#F9A8D4', '#DDD6FE', '#A7F3D0'],
    },
    {
      name: 'Carnival Lights',
      hex: '#FF6B35',
      rainbowStops: ['#FF006E', '#FFBE0B', '#3A86FF', '#8338EC'],
    },
    {
      name: 'Rainbow Sherbet',
      hex: '#FFA07A',
      rainbowStops: ['#FF6B9D', '#FFA751', '#B7F059', '#67E8F9'],
    },
    {
      name: 'Sunset Skater',
      hex: '#F97316',
      rainbowStops: ['#F43F5E', '#FB923C', '#FDE047', '#C084FC'],
    },
    {
      name: 'Cosmic Candy',
      hex: '#E879F9',
      rainbowStops: ['#312E81', '#D946EF', '#FB7185', '#FDE047'],
    },
    {
      name: 'Disco Ball',
      hex: '#C4D4E0',
      rainbowStops: ['#F1F5F9', '#38BDF8', '#F472B6', '#FACC15', '#CBD5E1'],
    },
  ],
  // Row 4: Carnival, Arcade & Snack Bar (16)
  [
    {name: 'Caramel Popcorn', hex: '#E8A849'},
    {name: 'Blue Slushie', hex: '#1D9BF0'},
    {name: 'Punch Bowl Red', hex: '#E62E4D'},
    {name: 'Jolly Melon', hex: '#6EEB83'},
    {name: 'Fizzy Pineapple', hex: '#FFE135'},
    {name: 'Peanut Butter Cup', hex: '#A46434'},
    {name: 'Cookie Dough', hex: '#D8B48A'},
    {name: 'Gumball Blue', hex: '#3B82F6'},
    {name: 'Fizz Berry', hex: '#C026D3'},
    {name: 'Jellybean Green', hex: '#22C55E'},
    {name: 'Soda Fizz Mint', hex: '#5EEAD4'},
    {name: 'Pinwheel Coral', hex: '#FF6F61'},
    {name: 'Taffy Lavender', hex: '#D8B4FE'},
    {name: 'Cinnamon Bear', hex: '#D92B2B'},
    {name: 'Butterscotch Pop', hex: '#F59E0B'},
    {name: 'Frosted Donut', hex: '#F9A8D4'},
  ],
  // Row 5: Bonus Party & Arcade Swirls (8)
  [
    {
      name: 'Cotton Candy Swirl',
      hex: '#FF99C8',
      rainbowStops: ['#FF99C8', '#FCF6BD', '#A9DEF9', '#E4C1F9'],
    },
    {
      name: 'Sour Belt Mix',
      hex: '#22C55E',
      rainbowStops: ['#EF4444', '#FACC15', '#22C55E', '#3B82F6', '#EC4899'],
    },
    {
      name: 'Slushie Twist',
      hex: '#06B6D4',
      rainbowStops: ['#FF1493', '#00D4FF', '#6D28D9'],
    },
    {
      name: 'Pinata Burst',
      hex: '#F59E0B',
      rainbowStops: ['#FF2D55', '#FF9F1C', '#FDE047', '#10B981', '#8B5CF6'],
    },
    {
      name: 'Popcorn Movie',
      hex: '#FACC15',
      rainbowStops: ['#FFF8DC', '#FDE047', '#E8A849', '#DC2626'],
    },
    {
      name: 'Toy Brick Mix',
      hex: '#EF4444',
      rainbowStops: ['#EF4444', '#FACC15', '#2563EB', '#16A34A'],
    },
    {
      name: 'Roller Rink Neon',
      hex: '#EC4899',
      rainbowStops: ['#1E1B4B', '#EC4899', '#22D3EE', '#A3E635'],
    },
    {
      name: 'Sundaes & Sprinkles',
      hex: '#8F5838',
      rainbowStops: ['#FFF7ED', '#FF85B3', '#8F5838', '#38BDF8', '#FACC15'],
    },
  ],
]);

export const CRAYONS_HOLIDAY_ROWS: CrayonColor[][] = buildCollectionRows('holiday', [
  // Row 0: Christmas, Holly & Winter Pines
  [
    {name: 'Santa Suit Red', hex: '#C81D25'},
    {name: 'Holly Berry', hex: '#A81C2B'},
    {name: 'Cranberry Sauce', hex: '#8F1D3A'},
    {name: 'Peppermint Stripe', hex: '#E63946'},
    {name: 'Candy Cane Cream', hex: '#FFF7F2'},
    {name: 'Evergreen Wreath', hex: '#1B5E3A'},
    {name: 'Douglas Fir', hex: '#0F4C3A'},
    {name: 'Mistletoe Leaf', hex: '#4F774B'},
    {name: 'Tinsel Gold', hex: '#E6B422'},
    {name: 'Ornament Brass', hex: '#C8921E'},
    {name: 'Silver Bell', hex: '#C9D0D6'},
    {name: 'Snowman White', hex: '#F6F9FC'},
    {name: 'Gingerbread', hex: '#9E5B2E'},
    {name: 'Cinnamon Stick', hex: '#7A3E24'},
    {name: 'Hot Cocoa', hex: '#4E2E1E'},
    {name: 'Hearth Glow', hex: '#E86A17'},
  ],
  // Row 1: Hanukkah, New Year & Frost
  [
    {name: 'Dreidel Cobalt', hex: '#1B4B9E'},
    {name: 'Star of David', hex: '#2A6FCC'},
    {name: 'Menorah Gold', hex: '#E8BA3C'},
    {name: 'Candlelight Amber', hex: '#F5A623'},
    {name: 'Sapphire Night', hex: '#102542'},
    {name: 'Midnight Velvet', hex: '#241B4B'},
    {name: 'Champagne Fizz', hex: '#F2E0B6'},
    {name: 'Confetti Gold', hex: '#FFD166'},
    {name: 'Sparkling Pearl', hex: '#EBE7E0'},
    {name: 'Ice Crystal', hex: '#CFEAF5'},
    {name: 'Glacial Mint', hex: '#9BE0DB'},
    {name: 'Arctic Teal', hex: '#2A9D9E'},
    {name: 'Frosted Lavender', hex: '#C6B7E2'},
    {name: 'Winter Plum', hex: '#6A3B6E'},
    {name: 'Snowdrift Gray', hex: '#B4C1CC'},
    {name: 'Copper Candle', hex: '#B86538'},
  ],
  // Row 2: Harvest, Halloween, Valentine & Spring Holidays
  [
    {name: 'Jack-o-Lantern', hex: '#F26B1D'},
    {name: 'Spiced Cider', hex: '#C4531A'},
    {name: 'Autumn Maple', hex: '#B33F2A'},
    {name: 'Candy Corn Gold', hex: '#FFB703'},
    {name: 'Harvest Wheat', hex: '#DDB967'},
    {name: 'Witch Hat Violet', hex: '#5A2A82'},
    {name: 'Spooky Night', hex: '#23192D'},
    {name: 'Ghostly Mint', hex: '#B7EEDB'},
    {name: 'Valentine Blush', hex: '#F497B6'},
    {name: 'Rose Bouquet', hex: '#D93860'},
    {name: 'Cupid Crimson', hex: '#E01E48'},
    {name: 'Shamrock Green', hex: '#1E9E53'},
    {name: 'Leprechaun Clover', hex: '#43B85A'},
    {name: 'Easter Daffodil', hex: '#FFE169'},
    {name: 'Pastel Robin Egg', hex: '#8AD9E0'},
    {name: 'Spring Tulip', hex: '#FF8FA3'},
  ],
  // Row 3: Festive Swirl & Ribbon Blends
  [
    {
      name: 'Candy Cane Swirl',
      hex: '#D62828',
      rainbowStops: ['#D62828', '#FFF8F4', '#D62828', '#FFF8F4'],
    },
    {
      name: 'Christmas Lights',
      hex: '#C81D25',
      rainbowStops: ['#C81D25', '#1B7A3D', '#F4C430', '#1E66D0'],
    },
    {
      name: 'Holly & Ivy',
      hex: '#1B5E3A',
      rainbowStops: ['#0F4C3A', '#4F774B', '#C81D25', '#E6B422'],
    },
    {
      name: 'Hanukkah Ribbon',
      hex: '#1B4B9E',
      rainbowStops: ['#1B4B9E', '#F8FAFC', '#6FA8DC', '#E8BA3C'],
    },
    {
      name: 'New Year Toast',
      hex: '#E8BA3C',
      rainbowStops: ['#14142B', '#E8BA3C', '#F2E0B6', '#C9D0D6'],
    },
    {
      name: 'Gingerbread Icing',
      hex: '#9E5B2E',
      rainbowStops: ['#9E5B2E', '#FFF7F2', '#E63946', '#1B7A3D'],
    },
    {
      name: 'Winter Wonderland',
      hex: '#A8D8EE',
      rainbowStops: ['#FFFFFF', '#CFEAF5', '#87BFE0', '#C6B7E2'],
    },
    {
      name: 'Northern Aurora',
      hex: '#2EC4B6',
      rainbowStops: ['#102542', '#2EC4B6', '#5CE1A6', '#7B61FF'],
    },
    {
      name: 'Candy Corn Stack',
      hex: '#FF9F1C',
      rainbowStops: ['#FFFFFF', '#FF9F1C', '#FFD000'],
    },
    {
      name: 'Haunted Mansion',
      hex: '#5A2A82',
      rainbowStops: ['#23192D', '#5A2A82', '#F26B1D', '#80ED99'],
    },
    {
      name: 'Harvest Wreath',
      hex: '#B33F2A',
      rainbowStops: ['#B33F2A', '#E87A24', '#DDB967', '#4F774B'],
    },
    {
      name: 'Valentine Hearts',
      hex: '#E01E48',
      rainbowStops: ['#E01E48', '#F497B6', '#FFF0F5', '#C9184A'],
    },
    {
      name: 'Lucky Shamrock',
      hex: '#1E9E53',
      rainbowStops: ['#0F6B3A', '#1E9E53', '#7CE07C', '#FFD166'],
    },
    {
      name: 'Easter Basket',
      hex: '#A8E0D6',
      rainbowStops: ['#FFBFD3', '#FFE88A', '#A8E0D6', '#D4B8F5'],
    },
    {
      name: 'Fireworks Finale',
      hex: '#E63946',
      rainbowStops: ['#0D2149', '#E63946', '#FFFFFF', '#2A6FCC', '#FFD166'],
    },
    {
      name: 'Gift Wrap Ribbon',
      hex: '#C81D25',
      rainbowStops: ['#C81D25', '#E6B422', '#1B5E3A', '#FFF7F2'],
    },
  ],
]);

export const CRAYONS_RETRO_ROWS: CrayonColor[][] = buildCollectionRows(
  'retro',
  RAW_RETRO_ROWS
);

export const CRAYONS_OCEAN_ROWS: CrayonColor[][] = buildCollectionRows(
  'ocean',
  RAW_OCEAN_ROWS
);

export const CRAYONS_BOTANICAL_ROWS: CrayonColor[][] = buildCollectionRows(
  'botanical',
  RAW_BOTANICAL_ROWS
);

export const CRAYONS_BAKERY_ROWS: CrayonColor[][] = buildCollectionRows(
  'bakery',
  RAW_BAKERY_ROWS
);

export const CRAYONS_COSMIC_ROWS: CrayonColor[][] = buildCollectionRows(
  'cosmic',
  RAW_COSMIC_ROWS
);

export const CRAYONS_GEMSTONE_ROWS: CrayonColor[][] = buildCollectionRows(
  'gemstone',
  RAW_GEMSTONE_ROWS
);

export const CRAYONS_BONUS6_ROWS: CrayonColor[][] = buildCollectionRows('bonus6', [
  [
    {name: 'Dragonfruit Pulse', hex: '#D92B6B'},
    {name: 'Marigold Sunbeam', hex: '#F59E0B'},
    {name: 'Glacier Mint', hex: '#4FD1C5'},
    {name: 'Periwinkle Dusk', hex: '#6E7DF6'},
    {name: 'Matcha Cream', hex: '#9EC17D'},
    {name: 'Espresso Velvet', hex: '#4B2E26'},
  ],
]);

export const CRAYON_COLLECTIONS: CrayonCollection[] = [
  {
    id: 'classic',
    shortLabel: 'Classic',
    label: 'Classic 64 Box',
    rows: CRAYONS_64_ROWS,
  },
  {
    id: 'bonus6',
    shortLabel: 'Bonus 6',
    label: 'Studio Bonus 6',
    dotBg: 'linear-gradient(135deg, #D92B6B 0%, #F59E0B 35%, #4FD1C5 68%, #6E7DF6 100%)',
    rows: CRAYONS_BONUS6_ROWS,
  },
  {
    id: 'brights',
    shortLabel: 'Brights',
    label: 'Neons, Pastels & Jewels',
    rows: CRAYONS_BRIGHTS_ROWS,
  },
  {
    id: 'fun',
    shortLabel: 'Fun',
    label: 'Fun Candy, Slime & Party 88',
    rows: CRAYONS_FUN_ROWS,
  },
  {
    id: 'holiday',
    shortLabel: 'Holiday',
    label: 'Holiday & Seasonal Celebrations 64',
    rows: CRAYONS_HOLIDAY_ROWS,
  },
  {
    id: 'rainbow',
    shortLabel: 'Rainbow',
    label: 'Rainbow & Prism 64',
    rows: CRAYONS_RAINBOW_ROWS,
  },
  {
    id: 'multicolor',
    shortLabel: 'Swirl',
    label: 'Multicolor & Swirl 64',
    rows: CRAYONS_MULTICOLOR_ROWS,
  },
  {
    id: 'retro',
    shortLabel: 'Retro',
    label: 'Retro & Arcade 64',
    rows: CRAYONS_RETRO_ROWS,
  },
  {
    id: 'ocean',
    shortLabel: 'Ocean',
    label: 'Ocean & Coral Reef 64',
    rows: CRAYONS_OCEAN_ROWS,
  },
  {
    id: 'botanical',
    shortLabel: 'Garden',
    label: 'Botanical & Garden 64',
    rows: CRAYONS_BOTANICAL_ROWS,
  },
  {
    id: 'bakery',
    shortLabel: 'Bakery',
    label: 'Bakery & Cafe 64',
    rows: CRAYONS_BAKERY_ROWS,
  },
  {
    id: 'cosmic',
    shortLabel: 'Cosmic',
    label: 'Cosmic & Galaxy 64',
    rows: CRAYONS_COSMIC_ROWS,
  },
  {
    id: 'gemstone',
    shortLabel: 'Gems',
    label: 'Gemstones & Minerals 80',
    rows: CRAYONS_GEMSTONE_ROWS,
  },
  {
    id: 'skin',
    shortLabel: 'Skin',
    label: 'Portrait & Skin Tones 64',
    rows: CRAYONS_SKIN_ROWS,
  },
  {
    id: 'dark',
    shortLabel: 'Dark',
    label: 'Dark & Shadow Colors 64',
    rows: CRAYONS_DARK_ROWS,
  },
  {
    id: 'earth',
    shortLabel: 'Earth',
    label: 'World, Earth & Metallics',
    rows: CRAYONS_EARTH_ROWS,
  },
  ...EXTRA_1000_COLLECTIONS_META.map(
    (meta): CrayonCollection => ({
      id: meta.id,
      shortLabel: meta.shortLabel,
      label: meta.label,
      dotBg: meta.dotBg,
      rows: buildCollectionRows(meta.id, meta.rawRows),
    })
  ),
  ...EXTRA_1970_COLLECTIONS_META.map(
    (meta): CrayonCollection => ({
      id: meta.id,
      shortLabel: meta.shortLabel,
      label: meta.label,
      dotBg: meta.dotBg,
      rows: buildCollectionRows(meta.id, meta.rawRows),
    })
  ),
  ...EXTRA_1000_MORE_COLLECTIONS_META.map(
    (meta): CrayonCollection => ({
      id: meta.id,
      shortLabel: meta.shortLabel,
      label: meta.label,
      dotBg: meta.dotBg,
      rows: buildCollectionRows(meta.id, meta.rawRows),
    })
  ),
];

export const ALL_BUILT_IN_CRAYONS: CrayonColor[] = CRAYON_COLLECTIONS.flatMap(
  (c) => c.rows.flat()
);

