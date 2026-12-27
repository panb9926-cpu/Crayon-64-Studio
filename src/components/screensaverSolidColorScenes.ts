export type SolidColorStyleId =
  | 'solid-midnight-black'
  | 'solid-obsidian-slate'
  | 'solid-charcoal-chalk'
  | 'solid-warm-espresso'
  | 'solid-royal-navy'
  | 'solid-cobalt-blue'
  | 'solid-cerulean-sky'
  | 'solid-teal-abyss'
  | 'solid-deep-forest'
  | 'solid-emerald-green'
  | 'solid-sage-moss'
  | 'solid-burgundy-velvet'
  | 'solid-crimson-red'
  | 'solid-terracotta-clay'
  | 'solid-golden-ochre'
  | 'solid-plum-dusk'
  | 'solid-royal-violet'
  | 'solid-coral-rose'
  | 'solid-warm-cream'
  | 'solid-pure-snow'
  | 'solid-sky-canvas'
  | 'solid-mint-mist'
  | 'solid-peach-cloud'
  | 'solid-custom';

export interface SolidColorSceneMeta {
  id: SolidColorStyleId;
  label: string;
  description: string;
  hex: string;
  swatch: string;
}

const SOLID_COLOR_SPECS: readonly {
  id: Exclude<SolidColorStyleId, 'solid-custom'>;
  name: string;
  hex: string;
  description: string;
}[] = [
  {
    id: 'solid-midnight-black',
    name: 'Midnight Black',
    hex: '#090B10',
    description: 'Deep restful midnight black solid backdrop.',
  },
  {
    id: 'solid-obsidian-slate',
    name: 'Obsidian Slate',
    hex: '#1E293B',
    description: 'Cool dark slate solid color for calm ambient focus.',
  },
  {
    id: 'solid-charcoal-chalk',
    name: 'Charcoal Chalk',
    hex: '#27272A',
    description: 'Soft matte charcoal chalkboard tone.',
  },
  {
    id: 'solid-warm-espresso',
    name: 'Warm Espresso',
    hex: '#2B1D14',
    description: 'Cozy roasted espresso brown solid backdrop.',
  },
  {
    id: 'solid-royal-navy',
    name: 'Royal Navy',
    hex: '#0F244D',
    description: 'Classic deep maritime navy blue fill.',
  },
  {
    id: 'solid-cobalt-blue',
    name: 'Cobalt Blue',
    hex: '#1D4ED8',
    description: 'Rich electric studio cobalt blue screen.',
  },
  {
    id: 'solid-cerulean-sky',
    name: 'Cerulean Blue',
    hex: '#0284C7',
    description: 'Crisp clear afternoon cerulean solid fill.',
  },
  {
    id: 'solid-teal-abyss',
    name: 'Teal Abyss',
    hex: '#0F4C5C',
    description: 'Deep ocean teal backdrop with balanced warmth.',
  },
  {
    id: 'solid-deep-forest',
    name: 'Deep Forest',
    hex: '#0B2E1E',
    description: 'Quiet evergreen pine solid color backdrop.',
  },
  {
    id: 'solid-emerald-green',
    name: 'Studio Emerald',
    hex: '#047857',
    description: 'Vibrant classic green crayon box emerald.',
  },
  {
    id: 'solid-sage-moss',
    name: 'Sage Moss',
    hex: '#4D6B53',
    description: 'Muted botanical sage green solid background.',
  },
  {
    id: 'solid-burgundy-velvet',
    name: 'Burgundy Velvet',
    hex: '#4A1024',
    description: 'Plush wine burgundy solid screen.',
  },
  {
    id: 'solid-crimson-red',
    name: 'Scarlet Crayon',
    hex: '#B91C1C',
    description: 'Bold classic crimson red solid fill.',
  },
  {
    id: 'solid-terracotta-clay',
    name: 'Terracotta Clay',
    hex: '#B45309',
    description: 'Sunbaked amber terracotta solid backdrop.',
  },
  {
    id: 'solid-golden-ochre',
    name: 'Buttercup Gold',
    hex: '#D97706',
    description: 'Warm golden ochre crayon box yellow-gold.',
  },
  {
    id: 'solid-plum-dusk',
    name: 'Plum Dusk',
    hex: '#311547',
    description: 'Velvety twilight plum solid color backdrop.',
  },
  {
    id: 'solid-royal-violet',
    name: 'Royal Violet',
    hex: '#6D28D9',
    description: 'Luminous purple crayon violet backdrop.',
  },
  {
    id: 'solid-coral-rose',
    name: 'Coral Rose',
    hex: '#BE185D',
    description: 'Warm magenta rose solid color fill.',
  },
  {
    id: 'solid-warm-cream',
    name: 'Warm Studio Paper',
    hex: '#F7F1E3',
    description: 'Soft cream drawing paper solid light backdrop.',
  },
  {
    id: 'solid-pure-snow',
    name: 'Pure Snow',
    hex: '#FAF9F6',
    description: 'Clean bright alabaster white solid screen.',
  },
  {
    id: 'solid-sky-canvas',
    name: 'Pastel Sky',
    hex: '#BAE6FD',
    description: 'Airy pale sky-blue solid backdrop.',
  },
  {
    id: 'solid-mint-mist',
    name: 'Mint Mist',
    hex: '#D1FAE5',
    description: 'Fresh pale mint pastel solid backdrop.',
  },
  {
    id: 'solid-peach-cloud',
    name: 'Peach Cloud',
    hex: '#FED7AA',
    description: 'Warm pastel apricot peach solid backdrop.',
  },
];

export const SOLID_COLOR_SCREENSAVER_STYLES: SolidColorSceneMeta[] = [
  ...SOLID_COLOR_SPECS.map((spec) => ({
    id: spec.id,
    label: `Solid: ${spec.name}`,
    description: spec.description,
    hex: spec.hex,
    swatch: `linear-gradient(135deg, ${spec.hex} 0%, ${spec.hex} 100%)`,
  })),
  {
    id: 'solid-custom',
    label: 'Solid: Custom Color',
    description: 'Pick any custom solid color backdrop for your screen.',
    hex: '#1F75FE',
    swatch:
      'conic-gradient(#EE204D 0deg, #FFB800 90deg, #00A859 180deg, #1F75FE 270deg, #EE204D 360deg)',
  },
];

export const SOLID_COLOR_STYLE_IDS: SolidColorStyleId[] =
  SOLID_COLOR_SCREENSAVER_STYLES.map((s) => s.id);

const SOLID_COLOR_MAP = new Map<SolidColorStyleId, string>(
  SOLID_COLOR_SCREENSAVER_STYLES.map((s) => [s.id, s.hex])
);

export function isSolidColorStyleId(style: string): style is SolidColorStyleId {
  return SOLID_COLOR_MAP.has(style as SolidColorStyleId);
}

export function getSolidColorHex(
  style: SolidColorStyleId,
  customHex = '#1F75FE'
): string {
  if (style === 'solid-custom') {
    return /^#[0-9A-Fa-f]{6}$/.test(customHex) ? customHex : '#1F75FE';
  }
  return SOLID_COLOR_MAP.get(style) ?? '#090B10';
}

export function isLightHexColor(hex: string): boolean {
  const clean = /^#[0-9A-Fa-f]{6}$/.test(hex) ? hex : '#090B10';
  const r = parseInt(clean.slice(1, 3), 16);
  const g = parseInt(clean.slice(3, 5), 16);
  const b = parseInt(clean.slice(5, 7), 16);
  const luma = 0.299 * r + 0.587 * g + 0.114 * b;
  return luma >= 165;
}

export function renderSolidColorScreensaverScene(
  ctx: CanvasRenderingContext2D,
  style: SolidColorStyleId,
  customHex: string,
  width: number,
  height: number
): void {
  ctx.fillStyle = getSolidColorHex(style, customHex);
  ctx.fillRect(0, 0, width, height);
}
