export interface ScrollingPatternSceneMeta {
  id: ScrollingPatternStyleId;
  label: string;
  description: string;
  swatch: string;
}

interface PatternTheme {
  id: string;
  name: string;
  bg: string;
  colors: [string, string, string, string];
  accent: string;
  angleOffset: number;
  speedMul: number;
}

interface PatternMotifSpec {
  id: string;
  name: string;
  desc: string;
  kind:
    | 'stripes'
    | 'waves'
    | 'chevron'
    | 'polka'
    | 'checker'
    | 'diamond'
    | 'hex'
    | 'scallop'
    | 'plaid'
    | 'brick'
    | 'triangles'
    | 'stars'
    | 'lattice'
    | 'rings'
    | 'spiral'
    | 'confetti'
    | 'argyle'
    | 'circuit'
    | 'sunburst'
    | 'houndstooth'
    | 'crosshatch'
    | 'ogee'
    | 'bubbles'
    | 'arrows'
    | 'diamonds-nested'
    | 'ribbons'
    | 'sine-bars'
    | 'crosses'
    | 'petals'
    | 'tiles-3d'
    | 'zigzag-dots'
    | 'swirl-arcs'
    | 'prism-beams'
    | 'hearts'
    | 'raindrops'
    | 'lotus'
    | 'soundwave'
    | 'mosaic-tile'
    | 'dot-matrix'
    | 'spark-grid'
    | 'candy-cane';
}

const PATTERN_THEMES: readonly PatternTheme[] = [
  {
    id: 'sunset',
    name: 'Sunset Coral',
    bg: '#1F0E1E',
    colors: ['#FF4D6D', '#FF7B54', '#FFB26B', '#FFD56F'],
    accent: '#FFF1D0',
    angleOffset: 24,
    speedMul: 1.0,
  },
  {
    id: 'emerald',
    name: 'Emerald Mint',
    bg: '#061F18',
    colors: ['#059669', '#10B981', '#34D399', '#A7F3D0'],
    accent: '#ECFDF5',
    angleOffset: -28,
    speedMul: 0.94,
  },
  {
    id: 'berry',
    name: 'Berry Velvet',
    bg: '#1D0919',
    colors: ['#9D174D', '#DB2777', '#F472B6', '#FBCFE8'],
    accent: '#FFF1F2',
    angleOffset: 38,
    speedMul: 1.05,
  },
  {
    id: 'citrus',
    name: 'Citrus Spark',
    bg: '#1B190B',
    colors: ['#F59E0B', '#FACC15', '#A3E635', '#FB923C'],
    accent: '#FEF9C3',
    angleOffset: -18,
    speedMul: 1.12,
  },
  {
    id: 'lavender',
    name: 'Lavender Dusk',
    bg: '#140F2D',
    colors: ['#5B21B6', '#8B5CF6', '#C084FC', '#F0ABFC'],
    accent: '#F5F3FF',
    angleOffset: 32,
    speedMul: 0.92,
  },
  {
    id: 'imperial',
    name: 'Crimson & Gold',
    bg: '#1A080C',
    colors: ['#B91C1C', '#EF4444', '#F59E0B', '#FDE047'],
    accent: '#FEF3C7',
    angleOffset: -36,
    speedMul: 1.02,
  },
  {
    id: 'pastel',
    name: 'Pastel Candy',
    bg: '#231E33',
    colors: ['#FF99C8', '#FCF6BD', '#A9DEF9', '#D0F4DE'],
    accent: '#FFFFFF',
    angleOffset: 16,
    speedMul: 0.86,
  },
  {
    id: 'neon',
    name: 'Cyber Neon',
    bg: '#070914',
    colors: ['#00F5D4', '#00BBF9', '#F15BB5', '#FEE440'],
    accent: '#FFFFFF',
    angleOffset: -42,
    speedMul: 1.24,
  },
  {
    id: 'mocha',
    name: 'Warm Espresso',
    bg: '#1A110B',
    colors: ['#6F4E37', '#B07D52', '#DDA15E', '#F3DFC1'],
    accent: '#FFF8EC',
    angleOffset: 22,
    speedMul: 0.88,
  },
  {
    id: 'arctic',
    name: 'Arctic Frost',
    bg: '#081826',
    colors: ['#0284C7', '#38BDF8', '#BAE6FD', '#E0F2FE'],
    accent: '#FFFFFF',
    angleOffset: -22,
    speedMul: 0.96,
  },
  {
    id: 'tropical',
    name: 'Tropical Fiesta',
    bg: '#0A1E24',
    colors: ['#FF595E', '#FFCA3A', '#8AC926', '#1982C4'],
    accent: '#FFFDF0',
    angleOffset: 44,
    speedMul: 1.1,
  },
] as const;

const PATTERN_MOTIFS: readonly PatternMotifSpec[] = [
  {id: 'stripes', name: 'Diagonal Stripes', desc: 'Crisp glossy angled bands gliding steadily.', kind: 'stripes'},
  {id: 'waves', name: 'Rolling Waves', desc: 'Layered smooth sine-wave ribbons in motion.', kind: 'waves'},
  {id: 'chevron', name: 'Zigzag Chevrons', desc: 'Sharp rhythmic chevron bands marching continuously.', kind: 'chevron'},
  {id: 'polka', name: 'Polka Cascade', desc: 'Parallax scrolling dots with luminous halos.', kind: 'polka'},
  {id: 'checker', name: 'Gingham Checker', desc: 'Woven shifting checkerboard squares with sheen.', kind: 'checker'},
  {id: 'diamond', name: 'Harlequin Diamonds', desc: 'Faceted diamond tiles drifting smoothly.', kind: 'diamond'},
  {id: 'hex', name: 'Honeycomb Hex', desc: 'Interlocking geometric hexagon grid scrolling past.', kind: 'hex'},
  {id: 'scallop', name: 'Scallop Scales', desc: 'Classic overlapping fan scales gliding in unison.', kind: 'scallop'},
  {id: 'plaid', name: 'Tartan Plaid', desc: 'Crisscrossing woven ribbons with soft highlights.', kind: 'plaid'},
  {id: 'brick', name: 'Mosaic Bricks', desc: 'Staggered beveled tiles sliding in alternating rows.', kind: 'brick'},
  {id: 'triangles', name: 'Prism Triangles', desc: 'Tessellated pointed shards scrolling across the screen.', kind: 'triangles'},
  {id: 'stars', name: 'Starlight Tile', desc: 'Repeating twinkling star pattern drifting gently.', kind: 'stars'},
  {id: 'lattice', name: 'Trellis Lattice', desc: 'Woven geometric diamond trellis with glowing nodes.', kind: 'lattice'},
  {id: 'rings', name: 'Concentric Rings', desc: 'Scrolling ripple target rings gliding endlessly.', kind: 'rings'},
  {id: 'spiral', name: 'Pinwheel Swirls', desc: 'Scrolling spinning pinwheel tiles across a clean grid.', kind: 'spiral'},
  {id: 'confetti', name: 'Confetti Dash', desc: 'Playful geometric pills and sprinkles drifting down.', kind: 'confetti'},
  {id: 'argyle', name: 'Argyle Weave', desc: 'Classic overlapping argyle diamonds with crisp stitch lines.', kind: 'argyle'},
  {id: 'circuit', name: 'Circuit Traces', desc: 'Geometric pathways and glowing junction pads scrolling.', kind: 'circuit'},
] as const;

interface BuiltScrollingSpec {
  id: string;
  label: string;
  description: string;
  swatch: string;
  theme: PatternTheme;
  kind: PatternMotifSpec['kind'] | 'master-prism' | 'master-millennium';
}

const BUILT_SCROLLING_SPECS: BuiltScrollingSpec[] = [
  ...PATTERN_THEMES.flatMap((theme) =>
    PATTERN_MOTIFS.map((motif) => {
      const id = `scroll-${theme.id}-${motif.id}`;
      const label = `${theme.name} ${motif.name}`;
      const description = `${theme.name} edition — ${motif.desc.toLowerCase()}`;
      const swatch = `linear-gradient(${135 + theme.angleOffset}deg, ${theme.bg} 0%, ${theme.colors[0]} 28%, ${theme.colors[1]} 54%, ${theme.colors[2]} 78%, ${theme.colors[3]} 100%)`;
      return {
        id,
        label,
        description,
        swatch,
        theme,
        kind: motif.kind,
      };
    })
  ),
  {
    id: 'scroll-master-prism-weave',
    label: 'Grand Prism Weave',
    description: 'Signature spectrum cross-woven ribbons and starlight crests scrolling smoothly.',
    swatch:
      'linear-gradient(135deg, #EF4444 0%, #F59E0B 20%, #22C55E 42%, #06B6D4 65%, #6366F1 84%, #EC4899 100%)',
    theme: {
      id: 'master',
      name: 'Grand Prism',
      bg: '#090D1A',
      colors: ['#FF4D6D', '#FFD166', '#06D6A0', '#38BDF8'],
      accent: '#FFFFFF',
      angleOffset: 30,
      speedMul: 1.05,
    },
    kind: 'master-prism',
  },
];

// 20 new color themes x 35 total motifs (18 classic + 17 new) = 700 new scrolling patterns
const EXTRA_PATTERN_THEMES: readonly PatternTheme[] = [
  {id: 'sakura', name: 'Sakura Bloom', bg: '#200D18', colors: ['#F472B6', '#F9A8D4', '#FBCFE8', '#FCE7F3'], accent: '#FFF1F2', angleOffset: 20, speedMul: 0.9},
  {id: 'oceanic', name: 'Abyssal Reef', bg: '#041724', colors: ['#0E7490', '#06B6D4', '#22D3EE', '#67E8F9'], accent: '#ECFEFF', angleOffset: -24, speedMul: 0.95},
  {id: 'autumn', name: 'Autumn Maple', bg: '#1E1107', colors: ['#9A3412', '#EA580C', '#F59E0B', '#FCD34D'], accent: '#FFFBEB', angleOffset: 30, speedMul: 0.92},
  {id: 'aurora', name: 'Polar Aurora', bg: '#041A1C', colors: ['#14B8A6', '#2DD4BF', '#38BDF8', '#A78BFA'], accent: '#F0FDFA', angleOffset: -30, speedMul: 1.04},
  {id: 'synthwave', name: 'Synthwave 80s', bg: '#120722', colors: ['#FF2A85', '#B5179E', '#7209B7', '#4CC9F0'], accent: '#FFF0F6', angleOffset: 40, speedMul: 1.18},
  {id: 'matcha', name: 'Matcha Cream', bg: '#111A0E', colors: ['#4D7C0F', '#65A30D', '#A3E635', '#ECFCCB'], accent: '#F7FEE7', angleOffset: -14, speedMul: 0.87},
  {id: 'rosecopper', name: 'Rose Copper', bg: '#1D100F', colors: ['#9F5145', '#C87D6A', '#E5A996', '#F6D7CD'], accent: '#FFF5F2', angleOffset: 26, speedMul: 0.91},
  {id: 'nebula', name: 'Deep Nebula', bg: '#09061A', colors: ['#312E81', '#6366F1', '#A855F7', '#F472B6'], accent: '#EEF2FF', angleOffset: -34, speedMul: 1.08},
  {id: 'lemonade', name: 'Pink Lemonade', bg: '#22151B', colors: ['#FB7185', '#FDE047', '#FDBA74', '#FEF08A'], accent: '#FFFFFF', angleOffset: 18, speedMul: 1.02},
  {id: 'volcanic', name: 'Magma Ember', bg: '#160705', colors: ['#7F1D1D', '#DC2626', '#F97316', '#FACC15'], accent: '#FEF08A', angleOffset: -40, speedMul: 1.16},
  {id: 'cobalt', name: 'Cobalt Royal', bg: '#070F26', colors: ['#1D4ED8', '#2563EB', '#60A5FA', '#BFDBFE'], accent: '#EFF6FF', angleOffset: 34, speedMul: 0.98},
  {id: 'terracotta', name: 'Terracotta Sun', bg: '#1E120D', colors: ['#B45309', '#D97706', '#EA580C', '#FED7AA'], accent: '#FFF7ED', angleOffset: -20, speedMul: 0.9},
  {id: 'opal', name: 'Opal Shimmer', bg: '#101824', colors: ['#67E8F9', '#C4B5FD', '#F9A8D4', '#A7F3D0'], accent: '#FFFFFF', angleOffset: 28, speedMul: 0.94},
  {id: 'jade', name: 'Imperial Jade', bg: '#051A14', colors: ['#047857', '#059669', '#10B981', '#6EE7B7'], accent: '#ECFDF5', angleOffset: -26, speedMul: 0.93},
  {id: 'honey', name: 'Golden Honeycomb', bg: '#1C1404', colors: ['#B45309', '#F59E0B', '#FBBF24', '#FEF08A'], accent: '#FFFBEB', angleOffset: 15, speedMul: 0.89},
  {id: 'lilac', name: 'Lilac Cloud', bg: '#191124', colors: ['#7E22CE', '#A855F7', '#D8B4FE', '#F3E8FF'], accent: '#FAF5FF', angleOffset: -16, speedMul: 0.86},
  {id: 'midnight', name: 'Midnight Indigo', bg: '#07091C', colors: ['#1E3A8A', '#3730A3', '#6366F1', '#A5B4FC'], accent: '#E0E7FF', angleOffset: 36, speedMul: 0.96},
  {id: 'coralreef', name: 'Coral Lagoon', bg: '#071B1E', colors: ['#FB7185', '#F97316', '#2DD4BF', '#38BDF8'], accent: '#F0FDFA', angleOffset: -32, speedMul: 1.06},
  {id: 'vintage', name: 'Retro Sepia', bg: '#1A140E', colors: ['#78350F', '#A16207', '#CA8A04', '#E7D8B1'], accent: '#FEFCE8', angleOffset: 22, speedMul: 0.84},
  {id: 'glacier', name: 'Crystal Glacier', bg: '#06131D', colors: ['#0369A1', '#0EA5E9', '#7DD3FC', '#E0F2FE'], accent: '#F0F9FF', angleOffset: -38, speedMul: 0.99},
] as const;

const EXTRA_PATTERN_MOTIFS: readonly PatternMotifSpec[] = [
  {id: 'sunburst', name: 'Radiant Sunbursts', desc: 'Rotating sunburst pinwheel rosettes gliding endlessly.', kind: 'sunburst'},
  {id: 'houndstooth', name: 'Houndstooth Tile', desc: 'Classic bold woven houndstooth checks drifting smoothly.', kind: 'houndstooth'},
  {id: 'crosshatch', name: 'Diagonal Crosshatch', desc: 'Layered inked diagonal strokes scrolling in parallax.', kind: 'crosshatch'},
  {id: 'ogee', name: 'Moroccan Ogee', desc: 'Curved scalloped lantern arches gliding in unison.', kind: 'ogee'},
  {id: 'bubbles', name: 'Bubble Drift', desc: 'Floating glossy soap-bubble rings rising past smoothly.', kind: 'bubbles'},
  {id: 'arrows', name: 'Flowing Arrows', desc: 'Streaming directional chevron arrows racing across the screen.', kind: 'arrows'},
  {id: 'diamonds-nested', name: 'Nested Diamonds', desc: 'Concentric jewel-cut diamond frames marching steadily.', kind: 'diamonds-nested'},
  {id: 'ribbons', name: 'Braided Ribbons', desc: 'Undulating woven satin ribbons sliding across each other.', kind: 'ribbons'},
  {id: 'sine-bars', name: 'Equalizer Waves', desc: 'Rhythmic vertical pulse bars rippling across the canvas.', kind: 'sine-bars'},
  {id: 'crosses', name: 'Swiss Plus Grid', desc: 'Minimalist rotating plus icons drifting on a clean grid.', kind: 'crosses'},
  {id: 'petals', name: 'Blooming Petals', desc: 'Stylized geometric blossoms tumbling across the screen.', kind: 'petals'},
  {id: 'tiles-3d', name: 'Isometric Cubes', desc: 'Shaded 3D tumbling-block cubes scrolling effortlessly.', kind: 'tiles-3d'},
  {id: 'zigzag-dots', name: 'Beaded Zigzag', desc: 'Crisp zigzag rails studded with glowing marquee beads.', kind: 'zigzag-dots'},
  {id: 'swirl-arcs', name: 'Truchet Arcs', desc: 'Interlocking quarter-circle maze arcs flowing continuously.', kind: 'swirl-arcs'},
  {id: 'prism-beams', name: 'Prism Lightbeams', desc: 'Translucent angled light shafts sweeping across the dark.', kind: 'prism-beams'},
  {id: 'hearts', name: 'Sweetheart Scroll', desc: 'Crisp geometric heart tiles gently floating diagonally.', kind: 'hearts'},
  {id: 'raindrops', name: 'Neon Raindrops', desc: 'Slanted luminous teardrop streaks gliding downward.', kind: 'raindrops'},
] as const;

const ALL_MOTIFS_FOR_EXTRA: readonly PatternMotifSpec[] = [
  ...PATTERN_MOTIFS,
  ...EXTRA_PATTERN_MOTIFS,
];

const EXTRA_SCROLLING_SPECS: BuiltScrollingSpec[] = EXTRA_PATTERN_THEMES.flatMap(
  (theme) =>
    ALL_MOTIFS_FOR_EXTRA.map((motif) => {
      const id = `scroll-${theme.id}-${motif.id}`;
      const label = `${theme.name} ${motif.name}`;
      const description = `${theme.name} edition — ${motif.desc.toLowerCase()}`;
      const swatch = `linear-gradient(${135 + theme.angleOffset}deg, ${theme.bg} 0%, ${theme.colors[0]} 28%, ${theme.colors[1]} 54%, ${theme.colors[2]} 78%, ${theme.colors[3]} 100%)`;
      return {
        id,
        label,
        description,
        swatch,
        theme,
        kind: motif.kind,
      };
    })
);

BUILT_SCROLLING_SPECS.push(...EXTRA_SCROLLING_SPECS);

// 10 new signature color themes x 10 motifs + 1 Grand Millennium edition = 101 new scrolling patterns (total: 1,000)
const MILLENNIUM_THEMES: readonly PatternTheme[] = [
  {id: 'peacock', name: 'Peacock Jewel', bg: '#041A21', colors: ['#0D9488', '#0284C7', '#10B981', '#FACC15'], accent: '#F0FDFA', angleOffset: 24, speedMul: 0.96},
  {id: 'sherbet', name: 'Rainbow Sherbet', bg: '#22101D', colors: ['#FF6B6B', '#FFD93D', '#6BCB77', '#4D96FF'], accent: '#FFFFFF', angleOffset: -20, speedMul: 1.05},
  {id: 'obsidian', name: 'Obsidian Gold', bg: '#0B0B0D', colors: ['#78350F', '#D97706', '#FBBF24', '#FDE68A'], accent: '#FFFBEB', angleOffset: 32, speedMul: 0.9},
  {id: 'sage', name: 'Velvet Sage', bg: '#111A14', colors: ['#3F6212', '#65A30D', '#84CC16', '#D9F99D'], accent: '#F7FEE7', angleOffset: -18, speedMul: 0.88},
  {id: 'magenta', name: 'Hyper Magenta', bg: '#1E061A', colors: ['#A21CAF', '#E879F9', '#F43F5E', '#FDE047'], accent: '#FFF1F2', angleOffset: 38, speedMul: 1.15},
  {id: 'champagne', name: 'Champagne Glow', bg: '#1A1510', colors: ['#B45309', '#D6B07A', '#F3DFC1', '#FFF8EC'], accent: '#FFFFFF', angleOffset: 14, speedMul: 0.85},
  {id: 'canyon', name: 'Red Canyon', bg: '#1F0C08', colors: ['#991B1B', '#DC2626', '#F97316', '#FDBA74'], accent: '#FFF7ED', angleOffset: -28, speedMul: 0.97},
  {id: 'periwinkle', name: 'Periwinkle Sky', bg: '#11152B', colors: ['#4338CA', '#6366F1', '#93C5FD', '#E0E7FF'], accent: '#FFFFFF', angleOffset: 22, speedMul: 0.92},
  {id: 'electric', name: 'Electric Volt', bg: '#090D12', colors: ['#00F5D4', '#A3E635', '#FACC15', '#38BDF8'], accent: '#FFFFFF', angleOffset: -36, speedMul: 1.22},
  {id: 'blossom', name: 'Peach Blossom', bg: '#211214', colors: ['#FB7185', '#FDA4AF', '#FDBA74', '#FFE4E6'], accent: '#FFF1F2', angleOffset: 18, speedMul: 0.91},
] as const;

const MILLENNIUM_MOTIFS: readonly PatternMotifSpec[] = [
  {id: 'lotus', name: 'Lotus Mandala', desc: 'Layered radial lotus blossoms drifting smoothly.', kind: 'lotus'},
  {id: 'soundwave', name: 'Acoustic Ribbons', desc: 'Multi-harmonic phase-shifted audio wave lines flowing.', kind: 'soundwave'},
  {id: 'mosaic-tile', name: 'Moroccan Zellige', desc: 'Rotating eight-point geometric star tiles scrolling.', kind: 'mosaic-tile'},
  {id: 'dot-matrix', name: 'LED Dot Matrix', desc: 'Pulsing scrolling marquee light dots in waves.', kind: 'dot-matrix'},
  {id: 'spark-grid', name: 'Sparkle Grid', desc: 'Alternating twinkling starburst crosshairs drifting.', kind: 'spark-grid'},
  {id: 'candy-cane', name: 'Candy Swirl Bands', desc: 'Curved double-helix diagonal ribbons gliding past.', kind: 'candy-cane'},
  {id: 'waves', name: 'Rolling Waves', desc: 'Layered smooth sine-wave ribbons in motion.', kind: 'waves'},
  {id: 'hex', name: 'Honeycomb Hex', desc: 'Interlocking geometric hexagon grid scrolling past.', kind: 'hex'},
  {id: 'prism-beams', name: 'Prism Lightbeams', desc: 'Translucent angled light shafts sweeping across the dark.', kind: 'prism-beams'},
  {id: 'sunburst', name: 'Radiant Sunbursts', desc: 'Rotating sunburst pinwheel rosettes gliding endlessly.', kind: 'sunburst'},
] as const;

const MILLENNIUM_SCROLLING_SPECS: BuiltScrollingSpec[] = [
  ...MILLENNIUM_THEMES.flatMap((theme) =>
    MILLENNIUM_MOTIFS.map((motif) => {
      const id = `scroll-${theme.id}-${motif.id}`;
      const label = `${theme.name} ${motif.name}`;
      const description = `${theme.name} edition — ${motif.desc.toLowerCase()}`;
      const swatch = `linear-gradient(${135 + theme.angleOffset}deg, ${theme.bg} 0%, ${theme.colors[0]} 28%, ${theme.colors[1]} 54%, ${theme.colors[2]} 78%, ${theme.colors[3]} 100%)`;
      return {
        id,
        label,
        description,
        swatch,
        theme,
        kind: motif.kind,
      };
    })
  ),
  {
    id: 'scroll-master-millennium-kaleido',
    label: 'Millennium Spectrum Kaleido',
    description: '1000th pattern edition — radiant rotating spectrum ribbons and starlight ripples.',
    swatch:
      'conic-gradient(from 45deg, #FF4D6D, #FFB26B, #FEE440, #06D6A0, #38BDF8, #8B5CF6, #F15BB5, #FF4D6D)',
    theme: {
      id: 'millennium',
      name: 'Millennium Spectrum',
      bg: '#070812',
      colors: ['#FF4D6D', '#FEE440', '#06D6A0', '#38BDF8'],
      accent: '#FFFFFF',
      angleOffset: 45,
      speedMul: 1.08,
    },
    kind: 'master-millennium',
  },
];

BUILT_SCROLLING_SPECS.push(...MILLENNIUM_SCROLLING_SPECS);

// Explicit readonly union derived from all 1,000 generated pattern IDs (199 classic + 700 extra + 101 millennium)
export type ScrollingPatternStyleId = `scroll-${string}`;

export const SCROLLING_PATTERN_STYLE_IDS = BUILT_SCROLLING_SPECS.map(
  (s) => s.id as ScrollingPatternStyleId
) as readonly ScrollingPatternStyleId[];

export const SCROLLING_PATTERN_SCREENSAVER_STYLES: ScrollingPatternSceneMeta[] =
  BUILT_SCROLLING_SPECS.map((s) => ({
    id: s.id as ScrollingPatternStyleId,
    label: s.label,
    description: s.description,
    swatch: s.swatch,
  }));

const SPEC_BY_ID = new Map<string, BuiltScrollingSpec>(
  BUILT_SCROLLING_SPECS.map((s) => [s.id, s])
);

export function isScrollingPatternStyleId(
  id: string
): id is ScrollingPatternStyleId {
  return SPEC_BY_ID.has(id);
}

function posMod(v: number, m: number): number {
  return ((v % m) + m) % m;
}

function drawFourPointStar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  outerR: number,
  innerR: number
) {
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
}

export function renderScrollingPatternScreensaverScene(
  ctx: CanvasRenderingContext2D,
  style: ScrollingPatternStyleId,
  width: number,
  height: number,
  t: number
): void {
  const spec = SPEC_BY_ID.get(style);
  if (!spec) return;

  const {theme, kind} = spec;
  const minDim = Math.min(width, height);
  const speedT = t * theme.speedMul;
  const [c0, c1, c2, c3] = theme.colors;
  const palette = [c0, c1, c2, c3];

  ctx.fillStyle = theme.bg;
  ctx.fillRect(0, 0, width, height);

  switch (kind) {
    case 'stripes': {
      const diag = Math.hypot(width, height);
      const bandW = Math.max(28, minDim * 0.068);
      const period = bandW * 4;
      const offset = posMod(speedT * 72, period);
      const angle = ((theme.angleOffset + 35) * Math.PI) / 180;

      ctx.save();
      ctx.translate(width * 0.5, height * 0.5);
      ctx.rotate(angle);
      for (let x = -diag; x < diag + period; x += bandW) {
        const idx = Math.floor((x + diag) / bandW) % 4;
        const drawX = x + offset - period;
        ctx.fillStyle = palette[posMod(idx, 4)];
        ctx.fillRect(drawX, -diag, bandW + 1, diag * 2);

        // Subtle glossy sheen edge
        ctx.fillStyle = 'rgba(255,255,255,0.16)';
        ctx.fillRect(drawX, -diag, bandW * 0.18, diag * 2);
      }
      ctx.restore();
      break;
    }

    case 'waves': {
      const rows = 8;
      const rowH = height / (rows - 1.5);
      const amp = Math.max(14, minDim * 0.04);
      const freq = (Math.PI * 2) / Math.max(160, width * 0.34);

      for (let r = -1; r <= rows + 1; r++) {
        const baseY = r * rowH + posMod(speedT * 28, rowH) - rowH;
        const color = palette[posMod(r, 4)];
        const phase = speedT * (1.8 + (r % 3) * 0.45) + r * 0.9;

        ctx.beginPath();
        ctx.moveTo(0, height + 40);
        for (let x = 0; x <= width + 24; x += 18) {
          const y =
            baseY +
            Math.sin(x * freq + phase) * amp +
            Math.cos(x * freq * 0.5 - phase * 0.6) * (amp * 0.35);
          ctx.lineTo(x, y);
        }
        ctx.lineTo(width + 24, height + 40);
        ctx.closePath();
        ctx.fillStyle = color;
        ctx.fill();

        ctx.strokeStyle = theme.accent;
        ctx.globalAlpha = 0.38;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        for (let x = 0; x <= width + 24; x += 18) {
          const y =
            baseY +
            Math.sin(x * freq + phase) * amp +
            Math.cos(x * freq * 0.5 - phase * 0.6) * (amp * 0.35);
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
        ctx.globalAlpha = 1;
      }
      break;
    }

    case 'chevron': {
      const bandH = Math.max(32, minDim * 0.075);
      const toothW = Math.max(46, minDim * 0.11);
      const toothH = toothW * 0.52;
      const scrollY = posMod(speedT * 58, bandH * 4);
      const scrollX = posMod(speedT * 22, toothW);
      const count = Math.ceil((height + toothH * 2) / bandH) + 6;

      for (let i = -3; i < count; i++) {
        const y0 = i * bandH + scrollY - bandH * 2;
        ctx.fillStyle = palette[posMod(i, 4)];
        ctx.beginPath();
        for (let x = -toothW * 2; x <= width + toothW * 2; x += toothW * 0.5) {
          const step = Math.round(x / (toothW * 0.5));
          const px = x + scrollX;
          const py = y0 + (Math.abs(step) % 2 === 0 ? 0 : toothH);
          if (x === -toothW * 2) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.lineTo(width + toothW * 3, y0 + bandH + toothH + 8);
        ctx.lineTo(-toothW * 3, y0 + bandH + toothH + 8);
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = 'rgba(255,255,255,0.2)';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
      break;
    }

    case 'polka': {
      const step = Math.max(54, minDim * 0.12);
      const ox = posMod(speedT * 46, step * 2);
      const oy = posMod(speedT * 32, step * 2);
      const cols = Math.ceil(width / step) + 4;
      const rows = Math.ceil(height / step) + 4;

      for (let r = -2; r < rows; r++) {
        for (let c = -2; c < cols; c++) {
          const stagger = posMod(r, 2) === 0 ? 0 : step * 0.5;
          const px = c * step + stagger + ox - step * 2;
          const py = r * step + oy - step * 2;
          const color = palette[posMod(r + c * 2, 4)];
          const pulse = 0.85 + 0.15 * Math.sin(speedT * 2.5 + r * 0.8 + c * 0.6);
          const rad = step * 0.28 * pulse;

          ctx.fillStyle = color;
          ctx.beginPath();
          ctx.arc(px, py, rad, 0, Math.PI * 2);
          ctx.fill();

          ctx.strokeStyle = theme.accent;
          ctx.globalAlpha = 0.35;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(px, py, rad + 4, 0, Math.PI * 2);
          ctx.stroke();
          ctx.globalAlpha = 1;
        }
      }
      break;
    }

    case 'checker': {
      const cell = Math.max(40, minDim * 0.095);
      const ox = posMod(speedT * 44, cell * 4);
      const oy = posMod(speedT * 28, cell * 4);
      const cols = Math.ceil(width / cell) + 6;
      const rows = Math.ceil(height / cell) + 6;

      for (let r = -4; r < rows; r++) {
        for (let c = -4; c < cols; c++) {
          const x = c * cell + ox;
          const y = r * cell + oy;
          const color = palette[posMod(r + c, 4)];
          ctx.fillStyle = color;
          ctx.fillRect(x, y, cell + 0.8, cell + 0.8);

          if ((r + c) % 2 === 0) {
            ctx.fillStyle = 'rgba(255,255,255,0.16)';
            ctx.fillRect(x + 3, y + 3, cell - 6, cell * 0.22);
          } else {
            ctx.fillStyle = 'rgba(0,0,0,0.14)';
            ctx.fillRect(x, y, cell, cell);
          }
        }
      }
      break;
    }

    case 'diamond': {
      const w = Math.max(48, minDim * 0.11);
      const h = w * 1.35;
      const ox = posMod(speedT * 42, w * 2);
      const oy = posMod(speedT * 36, h * 2);
      const cols = Math.ceil(width / w) + 4;
      const rows = Math.ceil(height / (h * 0.5)) + 5;

      for (let r = -3; r < rows; r++) {
        for (let c = -2; c < cols; c++) {
          const cx = c * w + (posMod(r, 2) === 0 ? 0 : w * 0.5) + ox - w * 2;
          const cy = r * (h * 0.5) + oy - h * 2;
          const color = palette[posMod(r + c, 4)];
          ctx.fillStyle = color;
          ctx.beginPath();
          ctx.moveTo(cx, cy - h * 0.48);
          ctx.lineTo(cx + w * 0.48, cy);
          ctx.lineTo(cx, cy + h * 0.48);
          ctx.lineTo(cx - w * 0.48, cy);
          ctx.closePath();
          ctx.fill();

          ctx.strokeStyle = theme.accent;
          ctx.globalAlpha = 0.25;
          ctx.lineWidth = 1.5;
          ctx.stroke();
          ctx.globalAlpha = 1;
        }
      }
      break;
    }

    case 'hex': {
      const r = Math.max(26, minDim * 0.062);
      const dx = r * 1.732;
      const dy = r * 1.5;
      const ox = posMod(speedT * 40, dx * 2);
      const oy = posMod(speedT * 26, dy * 2);
      const cols = Math.ceil(width / dx) + 5;
      const rows = Math.ceil(height / dy) + 5;

      for (let row = -3; row < rows; row++) {
        for (let col = -3; col < cols; col++) {
          const cx = col * dx + (posMod(row, 2) === 0 ? 0 : dx * 0.5) + ox - dx * 2;
          const cy = row * dy + oy - dy * 2;
          const fill = palette[posMod(row * 2 + col, 4)];

          ctx.beginPath();
          for (let k = 0; k < 6; k++) {
            const a = (Math.PI / 3) * k - Math.PI / 6;
            const px = cx + Math.cos(a) * (r * 0.92);
            const py = cy + Math.sin(a) * (r * 0.92);
            if (k === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.closePath();
          ctx.fillStyle = fill;
          ctx.globalAlpha = 0.72;
          ctx.fill();
          ctx.globalAlpha = 1;
          ctx.strokeStyle = theme.accent;
          ctx.lineWidth = 2;
          ctx.stroke();
        }
      }
      break;
    }

    case 'scallop': {
      const rad = Math.max(32, minDim * 0.075);
      const rowStep = rad * 0.65;
      const ox = posMod(speedT * 36, rad * 2);
      const oy = posMod(speedT * 28, rowStep * 4);
      const cols = Math.ceil(width / rad) + 5;
      const rows = Math.ceil(height / rowStep) + 6;

      for (let r = -4; r < rows; r++) {
        for (let c = -3; c < cols; c++) {
          const cx = c * rad + (posMod(r, 2) === 0 ? 0 : rad * 0.5) + ox - rad * 2;
          const cy = r * rowStep + oy - rowStep * 4;
          const color = palette[posMod(r + c, 4)];
          ctx.fillStyle = color;
          ctx.beginPath();
          ctx.arc(cx, cy, rad * 0.54, Math.PI, 0, false);
          ctx.closePath();
          ctx.fill();

          ctx.strokeStyle = theme.accent;
          ctx.globalAlpha = 0.45;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(cx, cy, rad * 0.36, Math.PI, 0, false);
          ctx.stroke();
          ctx.globalAlpha = 1;
        }
      }
      break;
    }

    case 'plaid': {
      const band = Math.max(38, minDim * 0.09);
      const ox = posMod(speedT * 48, band * 4);
      const oy = posMod(speedT * 32, band * 4);

      ctx.save();
      for (let x = -band * 4; x < width + band * 4; x += band) {
        const idx = posMod(Math.round(x / band), 4);
        ctx.fillStyle = palette[idx];
        ctx.globalAlpha = 0.52;
        ctx.fillRect(x + ox - band * 4, 0, band * 0.68, height);
      }
      for (let y = -band * 4; y < height + band * 4; y += band) {
        const idx = posMod(Math.round(y / band) + 2, 4);
        ctx.fillStyle = palette[idx];
        ctx.globalAlpha = 0.52;
        ctx.fillRect(0, y + oy - band * 4, width, band * 0.68);
      }
      // Crisp weave accent lines
      ctx.globalAlpha = 0.35;
      ctx.strokeStyle = theme.accent;
      ctx.lineWidth = 1.5;
      for (let x = -band * 4; x < width + band * 4; x += band) {
        const dx = x + ox - band * 4;
        ctx.beginPath();
        ctx.moveTo(dx, 0);
        ctx.lineTo(dx, height);
        ctx.stroke();
      }
      ctx.restore();
      break;
    }

    case 'brick': {
      const bw = Math.max(66, minDim * 0.14);
      const bh = Math.max(28, minDim * 0.062);
      const ox = posMod(speedT * 52, bw * 4);
      const oy = posMod(speedT * 18, bh * 4);
      const rows = Math.ceil(height / bh) + 5;
      const cols = Math.ceil(width / bw) + 6;

      for (let r = -4; r < rows; r++) {
        const dir = r % 2 === 0 ? 1 : -1;
        for (let c = -4; c < cols; c++) {
          const bx = posMod(c * bw + dir * ox + (r % 2 === 0 ? 0 : bw * 0.5), cols * bw) - bw * 2;
          const by = r * bh + oy - bh * 2;
          const color = palette[posMod(r + c * 3, 4)];
          ctx.fillStyle = color;
          ctx.fillRect(bx + 2, by + 2, bw - 4, bh - 4);
          ctx.fillStyle = 'rgba(255,255,255,0.22)';
          ctx.fillRect(bx + 3, by + 3, bw - 6, 4);
        }
      }
      break;
    }

    case 'triangles': {
      const size = Math.max(44, minDim * 0.1);
      const th = size * 0.866;
      const ox = posMod(speedT * 46, size * 2);
      const oy = posMod(speedT * 30, th * 2);
      const cols = Math.ceil(width / (size * 0.5)) + 6;
      const rows = Math.ceil(height / th) + 5;

      for (let r = -3; r < rows; r++) {
        for (let c = -4; c < cols; c++) {
          const x = c * (size * 0.5) + ox - size * 2;
          const y = r * th + oy - th * 2;
          const up = posMod(r + c, 2) === 0;
          ctx.fillStyle = palette[posMod(r * 2 + c, 4)];
          ctx.beginPath();
          if (up) {
            ctx.moveTo(x, y + th);
            ctx.lineTo(x + size * 0.5, y);
            ctx.lineTo(x + size, y + th);
          } else {
            ctx.moveTo(x, y);
            ctx.lineTo(x + size, y);
            ctx.lineTo(x + size * 0.5, y + th);
          }
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = 'rgba(255,255,255,0.16)';
          ctx.lineWidth = 1.2;
          ctx.stroke();
        }
      }
      break;
    }

    case 'stars': {
      const step = Math.max(58, minDim * 0.13);
      const ox = posMod(speedT * 40, step * 2);
      const oy = posMod(speedT * 28, step * 2);
      const cols = Math.ceil(width / step) + 4;
      const rows = Math.ceil(height / step) + 4;

      for (let r = -2; r < rows; r++) {
        for (let c = -2; c < cols; c++) {
          const px = c * step + (posMod(r, 2) === 0 ? 0 : step * 0.5) + ox - step * 2;
          const py = r * step + oy - step * 2;
          const color = palette[posMod(r + c, 4)];
          const twinkle = 0.72 + 0.28 * Math.sin(speedT * 3 + r * 1.1 + c * 0.9);
          const outer = step * 0.34 * twinkle;

          ctx.save();
          ctx.translate(px, py);
          ctx.rotate(speedT * 0.4 + (r + c) * 0.3);
          ctx.fillStyle = color;
          drawFourPointStar(ctx, 0, 0, outer, outer * 0.36);
          ctx.fill();

          ctx.fillStyle = theme.accent;
          ctx.beginPath();
          ctx.arc(0, 0, outer * 0.18, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }
      break;
    }

    case 'lattice': {
      const step = Math.max(46, minDim * 0.105);
      const ox = posMod(speedT * 44, step);
      const oy = posMod(speedT * 44, step);

      ctx.lineWidth = Math.max(4, step * 0.14);
      for (let i = -height - step; i < width + height + step; i += step) {
        const idx = posMod(Math.round(i / step), 4);
        ctx.strokeStyle = palette[idx];
        ctx.beginPath();
        ctx.moveTo(i + ox - step, -step);
        ctx.lineTo(i + ox - step - height - step * 2, height + step);
        ctx.stroke();

        ctx.strokeStyle = palette[posMod(idx + 2, 4)];
        ctx.beginPath();
        ctx.moveTo(i - oy - step, -step);
        ctx.lineTo(i - oy - step + height + step * 2, height + step);
        ctx.stroke();
      }
      break;
    }

    case 'rings': {
      const step = Math.max(64, minDim * 0.14);
      const ox = posMod(speedT * 36, step * 2);
      const oy = posMod(speedT * 24, step * 2);
      const cols = Math.ceil(width / step) + 4;
      const rows = Math.ceil(height / step) + 4;

      for (let r = -2; r < rows; r++) {
        for (let c = -2; c < cols; c++) {
          const px = c * step + ox - step * 2;
          const py = r * step + oy - step * 2;
          const cA = palette[posMod(r + c, 4)];
          const cB = palette[posMod(r + c + 1, 4)];
          const pulse = 0.9 + 0.1 * Math.sin(speedT * 2.2 + r + c);
          const R = step * 0.44 * pulse;

          ctx.strokeStyle = cA;
          ctx.lineWidth = Math.max(4, step * 0.11);
          ctx.beginPath();
          ctx.arc(px, py, R, 0, Math.PI * 2);
          ctx.stroke();

          ctx.strokeStyle = cB;
          ctx.lineWidth = Math.max(3, step * 0.08);
          ctx.beginPath();
          ctx.arc(px, py, R * 0.56, 0, Math.PI * 2);
          ctx.stroke();

          ctx.fillStyle = theme.accent;
          ctx.beginPath();
          ctx.arc(px, py, R * 0.18, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      break;
    }

    case 'spiral': {
      const step = Math.max(62, minDim * 0.14);
      const ox = posMod(speedT * 34, step * 2);
      const oy = posMod(speedT * 26, step * 2);
      const cols = Math.ceil(width / step) + 4;
      const rows = Math.ceil(height / step) + 4;

      for (let r = -2; r < rows; r++) {
        for (let c = -2; c < cols; c++) {
          const px = c * step + ox - step * 2;
          const py = r * step + oy - step * 2;
          const spin = speedT * 1.4 * ((r + c) % 2 === 0 ? 1 : -1);
          ctx.save();
          ctx.translate(px, py);
          ctx.rotate(spin);
          for (let b = 0; b < 4; b++) {
            ctx.rotate(Math.PI * 0.5);
            ctx.fillStyle = palette[b];
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.arc(0, 0, step * 0.36, 0, Math.PI * 0.35);
            ctx.closePath();
            ctx.fill();
          }
          ctx.restore();
        }
      }
      break;
    }

    case 'confetti': {
      const count = 88;
      for (let i = 0; i < count; i++) {
        const lane = ((i * 173.3) % 1000) / 1000;
        const baseY = ((i * 319.7) % 1000) / 1000;
        const speed = 0.08 + (i % 5) * 0.032;
        const x = posMod(lane * width + Math.sin(speedT * 1.4 + i) * 24, width + 40) - 20;
        const y = posMod(baseY * height + speedT * height * speed, height + 40) - 20;
        const color = palette[i % 4];

        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(speedT * 1.6 + i * 0.8);
        ctx.fillStyle = color;
        if (i % 3 === 0) {
          ctx.fillRect(-10, -4, 20, 8);
        } else if (i % 3 === 1) {
          ctx.beginPath();
          ctx.arc(0, 0, 6.5, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.moveTo(0, -8);
          ctx.lineTo(8, 7);
          ctx.lineTo(-8, 7);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      }
      break;
    }

    case 'argyle': {
      const w = Math.max(54, minDim * 0.12);
      const h = w * 1.35;
      const ox = posMod(speedT * 38, w * 2);
      const oy = posMod(speedT * 30, h * 2);
      const cols = Math.ceil(width / w) + 4;
      const rows = Math.ceil(height / h) + 4;

      for (let r = -2; r < rows; r++) {
        for (let c = -2; c < cols; c++) {
          const cx = c * w + ox - w * 2;
          const cy = r * h + oy - h * 2;
          ctx.fillStyle = palette[posMod(r + c, 4)];
          ctx.beginPath();
          ctx.moveTo(cx, cy - h * 0.5);
          ctx.lineTo(cx + w * 0.5, cy);
          ctx.lineTo(cx, cy + h * 0.5);
          ctx.lineTo(cx - w * 0.5, cy);
          ctx.closePath();
          ctx.fill();

          ctx.strokeStyle = theme.accent;
          ctx.globalAlpha = 0.45;
          ctx.setLineDash([5, 4]);
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(cx - w * 0.5, cy - h * 0.5);
          ctx.lineTo(cx + w * 0.5, cy + h * 0.5);
          ctx.moveTo(cx + w * 0.5, cy - h * 0.5);
          ctx.lineTo(cx - w * 0.5, cy + h * 0.5);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.globalAlpha = 1;
        }
      }
      break;
    }

    case 'circuit': {
      const cell = Math.max(52, minDim * 0.115);
      const ox = posMod(speedT * 42, cell * 4);
      const oy = posMod(speedT * 24, cell * 4);
      const cols = Math.ceil(width / cell) + 5;
      const rows = Math.ceil(height / cell) + 5;

      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      for (let r = -4; r < rows; r++) {
        for (let c = -4; c < cols; c++) {
          const x = c * cell + ox;
          const y = r * cell + oy;
          const col = palette[posMod(r * 3 + c, 4)];
          ctx.strokeStyle = col;
          ctx.lineWidth = 2.6;
          ctx.beginPath();
          ctx.moveTo(x, y + cell * 0.5);
          if ((r + c) % 2 === 0) {
            ctx.lineTo(x + cell * 0.45, y + cell * 0.5);
            ctx.lineTo(x + cell * 0.7, y + cell * 0.25);
            ctx.lineTo(x + cell, y + cell * 0.25);
          } else {
            ctx.lineTo(x + cell * 0.35, y + cell * 0.5);
            ctx.lineTo(x + cell * 0.65, y + cell * 0.8);
            ctx.lineTo(x + cell, y + cell * 0.8);
          }
          ctx.stroke();

          ctx.fillStyle = theme.accent;
          ctx.beginPath();
          ctx.arc(x + cell * 0.4, y + cell * 0.5, 4, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      break;
    }

    case 'master-prism': {
      const cols = 12;
      const colW = width / cols;
      const scrollY = posMod(speedT * 78, 160);
      const ribbonCols = ['#EF4444', '#F97316', '#FACC15', '#22C55E', '#06B6D4', '#3B82F6', '#8B5CF6', '#EC4899'];

      for (let i = 0; i < cols; i++) {
        const x = i * colW;
        const cA = ribbonCols[i % ribbonCols.length];
        ctx.fillStyle = cA;
        ctx.globalAlpha = 0.28;
        ctx.fillRect(x, 0, colW + 1, height);
      }
      ctx.globalAlpha = 1;

      const step = Math.max(58, minDim * 0.12);
      const ox = posMod(speedT * 60, step * 2);
      for (let y = -step * 2; y < height + step * 2; y += step) {
        for (let x = -step * 2; x < width + step * 2; x += step) {
          const px = x + ox;
          const py = y + scrollY * 0.6;
          const cIdx = Math.abs(Math.round((x + y) / step)) % ribbonCols.length;
          ctx.fillStyle = ribbonCols[cIdx];
          drawFourPointStar(ctx, px, py, step * 0.24, step * 0.09);
          ctx.fill();
        }
      }
      break;
    }

    case 'sunburst': {
      const cell = Math.max(82, minDim * 0.16);
      const ox = posMod(speedT * 36, cell);
      const oy = posMod(speedT * 24, cell);
      const rays = 10;
      for (let r = -1; r <= Math.ceil(height / cell) + 1; r++) {
        for (let c = -1; c <= Math.ceil(width / cell) + 1; c++) {
          const cx = c * cell + ox + (r % 2 === 0 ? 0 : cell * 0.5);
          const cy = r * cell + oy;
          const rot = speedT * 0.55 + (r + c) * 0.4;
          const rad = cell * 0.36;
          for (let i = 0; i < rays; i++) {
            const a0 = rot + (i * Math.PI * 2) / rays;
            const a1 = a0 + Math.PI / rays;
            ctx.fillStyle = palette[posMod(i + r + c, 4)];
            ctx.beginPath();
            ctx.moveTo(cx, cy);
            ctx.arc(cx, cy, rad, a0, a1);
            ctx.closePath();
            ctx.fill();
          }
          ctx.fillStyle = theme.accent;
          ctx.beginPath();
          ctx.arc(cx, cy, rad * 0.22, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      break;
    }

    case 'houndstooth': {
      const cell = Math.max(44, minDim * 0.082);
      const half = cell * 0.5;
      const ox = posMod(speedT * 42, cell * 2);
      const oy = posMod(speedT * 28, cell * 2);
      for (let r = -2; r <= Math.ceil(height / cell) + 2; r++) {
        for (let c = -2; c <= Math.ceil(width / cell) + 2; c++) {
          const x = c * cell + ox;
          const y = r * cell + oy;
          ctx.fillStyle = palette[posMod(r + c, 4)];
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x + half, y);
          ctx.lineTo(x + half, y + half);
          ctx.lineTo(x + cell, y + half);
          ctx.lineTo(x + half, y + cell);
          ctx.lineTo(x + half, y + half);
          ctx.lineTo(x, y + half);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = palette[posMod(r + c + 2, 4)];
          ctx.fillRect(x, y, half * 0.45, half * 0.45);
        }
      }
      break;
    }

    case 'crosshatch': {
      const step = Math.max(26, minDim * 0.048);
      const diag = Math.hypot(width, height);
      const o1 = posMod(speedT * 46, step * 4);
      const o2 = posMod(-speedT * 34, step * 4);
      ctx.lineWidth = Math.max(3, step * 0.2);
      ctx.save();
      ctx.translate(width * 0.5, height * 0.5);
      ctx.rotate(Math.PI * 0.25);
      for (let x = -diag; x < diag; x += step) {
        ctx.strokeStyle = palette[posMod(Math.round(x / step), 4)];
        ctx.globalAlpha = 0.55;
        ctx.beginPath();
        ctx.moveTo(x + o1 - step * 2, -diag);
        ctx.lineTo(x + o1 - step * 2, diag);
        ctx.stroke();
      }
      ctx.rotate(-Math.PI * 0.5);
      for (let x = -diag; x < diag; x += step) {
        ctx.strokeStyle = palette[posMod(Math.round(x / step) + 2, 4)];
        ctx.globalAlpha = 0.48;
        ctx.beginPath();
        ctx.moveTo(x + o2 - step * 2, -diag);
        ctx.lineTo(x + o2 - step * 2, diag);
        ctx.stroke();
      }
      ctx.restore();
      ctx.globalAlpha = 1;
      break;
    }

    case 'ogee': {
      const cellW = Math.max(68, minDim * 0.12);
      const cellH = cellW * 1.15;
      const ox = posMod(speedT * 34, cellW);
      const oy = posMod(speedT * 40, cellH);
      ctx.lineWidth = 3.2;
      for (let r = -2; r <= Math.ceil(height / cellH) + 2; r++) {
        for (let c = -2; c <= Math.ceil(width / cellW) + 2; c++) {
          const x = c * cellW + ox + (posMod(r, 2) === 1 ? cellW * 0.5 : 0);
          const y = r * cellH + oy;
          ctx.fillStyle = palette[posMod(r * 2 + c, 4)];
          ctx.globalAlpha = 0.34;
          ctx.beginPath();
          ctx.moveTo(x, y - cellH * 0.48);
          ctx.bezierCurveTo(x + cellW * 0.52, y - cellH * 0.22, x + cellW * 0.52, y + cellH * 0.22, x, y + cellH * 0.48);
          ctx.bezierCurveTo(x - cellW * 0.52, y + cellH * 0.22, x - cellW * 0.52, y - cellH * 0.22, x, y - cellH * 0.48);
          ctx.closePath();
          ctx.fill();
          ctx.globalAlpha = 0.92;
          ctx.strokeStyle = palette[posMod(r + c + 1, 4)];
          ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;
      break;
    }

    case 'bubbles': {
      const cell = Math.max(72, minDim * 0.13);
      const oy = posMod(-speedT * 52, cell);
      for (let r = -1; r <= Math.ceil(height / cell) + 2; r++) {
        for (let c = -1; c <= Math.ceil(width / cell) + 1; c++) {
          const sway = Math.sin(speedT * 1.6 + r * 0.9 + c * 1.3) * cell * 0.22;
          const bx = c * cell + cell * 0.5 + sway + (posMod(r, 2) === 1 ? cell * 0.3 : 0);
          const by = r * cell + oy;
          const rad = cell * (0.2 + 0.12 * Math.sin(r * 3.1 + c * 2.4 + 1.5));
          const col = palette[posMod(r * 3 + c, 4)];
          ctx.strokeStyle = col;
          ctx.lineWidth = 2.6;
          ctx.globalAlpha = 0.78;
          ctx.beginPath();
          ctx.arc(bx, by, rad, 0, Math.PI * 2);
          ctx.stroke();
          ctx.fillStyle = col;
          ctx.globalAlpha = 0.2;
          ctx.fill();
          ctx.fillStyle = theme.accent;
          ctx.globalAlpha = 0.85;
          ctx.beginPath();
          ctx.arc(bx - rad * 0.34, by - rad * 0.34, Math.max(2, rad * 0.18), 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
      break;
    }

    case 'arrows': {
      const cell = Math.max(60, minDim * 0.105);
      const ox = posMod(speedT * 88, cell * 2);
      const oy = posMod(speedT * 20, cell);
      for (let r = -1; r <= Math.ceil(height / cell) + 1; r++) {
        const dir = r % 2 === 0 ? 1 : -1;
        const rowShift = dir === 1 ? ox : -ox;
        for (let c = -2; c <= Math.ceil(width / cell) + 2; c++) {
          const cx = c * cell + rowShift + cell * 0.5;
          const cy = r * cell + oy + cell * 0.5;
          const hw = cell * 0.28 * dir;
          const hh = cell * 0.24;
          ctx.fillStyle = palette[posMod(r + c, 4)];
          ctx.beginPath();
          ctx.moveTo(cx - hw, cy - hh);
          ctx.lineTo(cx, cy - hh);
          ctx.lineTo(cx + hw, cy);
          ctx.lineTo(cx, cy + hh);
          ctx.lineTo(cx - hw, cy + hh);
          ctx.lineTo(cx, cy);
          ctx.closePath();
          ctx.fill();
        }
      }
      break;
    }

    case 'diamonds-nested': {
      const cell = Math.max(82, minDim * 0.155);
      const ox = posMod(speedT * 38, cell);
      const oy = posMod(speedT * 38, cell);
      ctx.lineWidth = 2.8;
      for (let r = -1; r <= Math.ceil(height / cell) + 1; r++) {
        for (let c = -1; c <= Math.ceil(width / cell) + 1; c++) {
          const cx = c * cell + ox;
          const cy = r * cell + oy;
          for (let ring = 3; ring >= 1; ring--) {
            const rad = (cell * 0.44 * ring) / 3;
            ctx.strokeStyle = palette[posMod(r + c + ring, 4)];
            ctx.beginPath();
            ctx.moveTo(cx, cy - rad);
            ctx.lineTo(cx + rad, cy);
            ctx.lineTo(cx, cy + rad);
            ctx.lineTo(cx - rad, cy);
            ctx.closePath();
            ctx.stroke();
          }
        }
      }
      break;
    }

    case 'ribbons': {
      const count = 8;
      const spacing = height / (count - 1);
      const amp = Math.max(18, minDim * 0.045);
      ctx.lineCap = 'round';
      for (let i = -1; i <= count + 1; i++) {
        const baseY = i * spacing;
        const phase = speedT * 2.1 + i * 0.85;
        ctx.strokeStyle = palette[posMod(i, 4)];
        ctx.lineWidth = Math.max(12, spacing * 0.34);
        ctx.globalAlpha = 0.72;
        ctx.beginPath();
        for (let x = -20; x <= width + 20; x += 18) {
          const y = baseY + Math.sin(x * 0.012 + phase) * amp;
          if (x === -20) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
        ctx.strokeStyle = theme.accent;
        ctx.lineWidth = 2;
        ctx.globalAlpha = 0.4;
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      break;
    }

    case 'sine-bars': {
      const barW = Math.max(16, minDim * 0.032);
      const gap = 6;
      const step = barW + gap;
      const ox = posMod(speedT * 46, step);
      const count = Math.ceil(width / step) + 2;
      for (let i = -1; i < count; i++) {
        const x = i * step + ox;
        const wave = 0.5 + 0.5 * Math.sin(i * 0.42 + speedT * 3.1);
        const wave2 = 0.5 + 0.5 * Math.cos(i * 0.25 - speedT * 2.2);
        const h = height * (0.18 + 0.62 * (wave * 0.65 + wave2 * 0.35));
        const y = (height - h) * 0.5;
        ctx.fillStyle = palette[posMod(i, 4)];
        ctx.beginPath();
        ctx.roundRect(x, y, barW, h, barW * 0.45);
        ctx.fill();
        ctx.fillStyle = theme.accent;
        ctx.globalAlpha = 0.5;
        ctx.fillRect(x + 2, y + 6, Math.max(2, barW - 4), 4);
        ctx.globalAlpha = 1;
      }
      break;
    }

    case 'crosses': {
      const cell = Math.max(62, minDim * 0.11);
      const ox = posMod(speedT * 44, cell);
      const oy = posMod(speedT * 32, cell);
      for (let r = -1; r <= Math.ceil(height / cell) + 1; r++) {
        for (let c = -1; c <= Math.ceil(width / cell) + 1; c++) {
          const cx = c * cell + ox;
          const cy = r * cell + oy;
          const arm = cell * 0.24;
          const thick = Math.max(6, arm * 0.42);
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(speedT * 0.8 + (r + c) * 0.35);
          ctx.fillStyle = palette[posMod(r * 2 + c, 4)];
          ctx.fillRect(-arm, -thick * 0.5, arm * 2, thick);
          ctx.fillRect(-thick * 0.5, -arm, thick, arm * 2);
          ctx.restore();
        }
      }
      break;
    }

    case 'petals': {
      const cell = Math.max(78, minDim * 0.145);
      const ox = posMod(speedT * 30, cell);
      const oy = posMod(speedT * 40, cell);
      for (let r = -1; r <= Math.ceil(height / cell) + 1; r++) {
        for (let c = -1; c <= Math.ceil(width / cell) + 1; c++) {
          const cx = c * cell + ox + (posMod(r, 2) === 1 ? cell * 0.5 : 0);
          const cy = r * cell + oy;
          const rot = speedT * 0.55 + r * 0.5 - c * 0.4;
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(rot);
          ctx.fillStyle = palette[posMod(r + c, 4)];
          ctx.globalAlpha = 0.85;
          for (let p = 0; p < 6; p++) {
            ctx.rotate(Math.PI / 3);
            ctx.beginPath();
            ctx.ellipse(0, -cell * 0.17, cell * 0.08, cell * 0.15, 0, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.fillStyle = theme.accent;
          ctx.globalAlpha = 1;
          ctx.beginPath();
          ctx.arc(0, 0, cell * 0.075, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }
      break;
    }

    case 'tiles-3d': {
      const rHex = Math.max(38, minDim * 0.075);
      const dx = rHex * Math.sqrt(3);
      const dy = rHex * 1.5;
      const ox = posMod(speedT * 40, dx);
      const oy = posMod(speedT * 30, dy * 2);
      for (let row = -2; row <= Math.ceil(height / dy) + 2; row++) {
        for (let col = -2; col <= Math.ceil(width / dx) + 2; col++) {
          const cx = col * dx + (posMod(row, 2) === 1 ? dx * 0.5 : 0) + ox;
          const cy = row * dy + oy;
          const hw = dx * 0.5;
          const hh = rHex * 0.5;
          // Top face
          ctx.fillStyle = palette[posMod(row + col, 4)];
          ctx.beginPath();
          ctx.moveTo(cx, cy - rHex);
          ctx.lineTo(cx + hw, cy - hh);
          ctx.lineTo(cx, cy);
          ctx.lineTo(cx - hw, cy - hh);
          ctx.closePath();
          ctx.fill();
          // Left face
          ctx.fillStyle = palette[posMod(row + col + 1, 4)];
          ctx.beginPath();
          ctx.moveTo(cx - hw, cy - hh);
          ctx.lineTo(cx, cy);
          ctx.lineTo(cx, cy + rHex);
          ctx.lineTo(cx - hw, cy + hh);
          ctx.closePath();
          ctx.fill();
          // Right face
          ctx.fillStyle = palette[posMod(row + col + 2, 4)];
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.lineTo(cx + hw, cy - hh);
          ctx.lineTo(cx + hw, cy + hh);
          ctx.lineTo(cx, cy + rHex);
          ctx.closePath();
          ctx.fill();
        }
      }
      break;
    }

    case 'zigzag-dots': {
      const segW = Math.max(44, minDim * 0.08);
      const rowH = Math.max(66, minDim * 0.125);
      const amp = rowH * 0.24;
      const ox = posMod(speedT * 58, segW * 2);
      const oy = posMod(speedT * 22, rowH);
      for (let r = -1; r <= Math.ceil(height / rowH) + 1; r++) {
        const yBase = r * rowH + oy;
        ctx.strokeStyle = palette[posMod(r, 4)];
        ctx.lineWidth = 4;
        ctx.beginPath();
        let stepIdx = 0;
        for (let x = -segW * 4; x <= width + segW * 4; x += segW) {
          const px = x + ox;
          const py = yBase + (stepIdx % 2 === 0 ? -amp : amp);
          if (stepIdx === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
          stepIdx++;
        }
        ctx.stroke();
        stepIdx = 0;
        for (let x = -segW * 4; x <= width + segW * 4; x += segW) {
          const px = x + ox;
          const py = yBase + (stepIdx % 2 === 0 ? -amp : amp);
          ctx.fillStyle = stepIdx % 2 === 0 ? theme.accent : palette[posMod(r + 2, 4)];
          ctx.beginPath();
          ctx.arc(px, py, Math.max(4, segW * 0.12), 0, Math.PI * 2);
          ctx.fill();
          stepIdx++;
        }
      }
      break;
    }

    case 'swirl-arcs': {
      const cell = Math.max(64, minDim * 0.115);
      const ox = posMod(speedT * 36, cell * 2);
      const oy = posMod(speedT * 36, cell * 2);
      ctx.lineWidth = Math.max(5, cell * 0.12);
      ctx.lineCap = 'round';
      for (let r = -2; r <= Math.ceil(height / cell) + 2; r++) {
        for (let c = -2; c <= Math.ceil(width / cell) + 2; c++) {
          const x = c * cell + ox;
          const y = r * cell + oy;
          const flip = ((Math.abs(r * 7 + c * 13)) & 1) === 0;
          ctx.strokeStyle = palette[posMod(r + c, 4)];
          if (flip) {
            ctx.beginPath();
            ctx.arc(x, y, cell * 0.5, 0, Math.PI * 0.5);
            ctx.stroke();
            ctx.strokeStyle = palette[posMod(r + c + 2, 4)];
            ctx.beginPath();
            ctx.arc(x + cell, y + cell, cell * 0.5, Math.PI, Math.PI * 1.5);
            ctx.stroke();
          } else {
            ctx.beginPath();
            ctx.arc(x + cell, y, cell * 0.5, Math.PI * 0.5, Math.PI);
            ctx.stroke();
            ctx.strokeStyle = palette[posMod(r + c + 2, 4)];
            ctx.beginPath();
            ctx.arc(x, y + cell, cell * 0.5, Math.PI * 1.5, Math.PI * 2);
            ctx.stroke();
          }
        }
      }
      break;
    }

    case 'prism-beams': {
      const diag = Math.hypot(width, height);
      const count = 9;
      ctx.save();
      ctx.translate(width * 0.5, height * 0.5);
      for (let i = 0; i < count; i++) {
        const ang = (i * Math.PI * 2) / count + speedT * 0.16;
        const beamW = Math.max(38, minDim * (0.07 + 0.03 * Math.sin(speedT * 1.4 + i)));
        ctx.save();
        ctx.rotate(ang);
        ctx.fillStyle = palette[posMod(i, 4)];
        ctx.globalAlpha = 0.28 + 0.12 * Math.sin(speedT * 1.8 + i * 1.1);
        ctx.fillRect(-beamW * 0.5, -diag, beamW, diag * 2);
        ctx.fillStyle = theme.accent;
        ctx.globalAlpha = 0.18;
        ctx.fillRect(-beamW * 0.12, -diag, beamW * 0.24, diag * 2);
        ctx.restore();
      }
      ctx.restore();
      ctx.globalAlpha = 1;
      break;
    }

    case 'hearts': {
      const cell = Math.max(66, minDim * 0.12);
      const ox = posMod(speedT * 36, cell);
      const oy = posMod(-speedT * 42, cell);
      for (let r = -1; r <= Math.ceil(height / cell) + 1; r++) {
        for (let c = -1; c <= Math.ceil(width / cell) + 1; c++) {
          const cx = c * cell + ox + (posMod(r, 2) === 1 ? cell * 0.5 : 0);
          const cy = r * cell + oy;
          const s = cell * 0.22;
          ctx.fillStyle = palette[posMod(r * 2 + c, 4)];
          ctx.beginPath();
          ctx.moveTo(cx, cy + s * 0.9);
          ctx.bezierCurveTo(cx - s * 1.35, cy + s * 0.1, cx - s * 1.35, cy - s * 0.95, cx, cy - s * 0.28);
          ctx.bezierCurveTo(cx + s * 1.35, cy - s * 0.95, cx + s * 1.35, cy + s * 0.1, cx, cy + s * 0.9);
          ctx.closePath();
          ctx.fill();
        }
      }
      break;
    }

    case 'raindrops': {
      const cols = Math.max(10, Math.floor(width / 70));
      const colW = width / cols;
      for (let i = 0; i < cols; i++) {
        for (let j = 0; j < 4; j++) {
          const speed = 110 + (i % 5) * 28 + j * 14;
          const len = 34 + ((i + j) % 4) * 16;
          const x = i * colW + ((j * 29 + i * 17) % Math.max(16, colW - 8));
          const y = posMod(speedT * speed + j * (height / 3.2) + i * 73, height + len * 2) - len;
          ctx.strokeStyle = palette[posMod(i + j, 4)];
          ctx.lineWidth = 4;
          ctx.lineCap = 'round';
          ctx.globalAlpha = 0.78;
          ctx.beginPath();
          ctx.moveTo(x - len * 0.18, y - len);
          ctx.lineTo(x, y);
          ctx.stroke();
          ctx.fillStyle = theme.accent;
          ctx.globalAlpha = 0.9;
          ctx.beginPath();
          ctx.arc(x, y, 3, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
      break;
    }

    case 'lotus': {
      const cell = Math.max(92, minDim * 0.17);
      const ox = posMod(speedT * 30, cell);
      const oy = posMod(speedT * 24, cell);
      for (let r = -1; r <= Math.ceil(height / cell) + 1; r++) {
        for (let c = -1; c <= Math.ceil(width / cell) + 1; c++) {
          const cx = c * cell + ox + (posMod(r, 2) === 1 ? cell * 0.5 : 0);
          const cy = r * cell + oy;
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(speedT * 0.42 + (r + c) * 0.35);
          for (let layer = 0; layer < 2; layer++) {
            const pCount = layer === 0 ? 8 : 6;
            const pLen = layer === 0 ? cell * 0.24 : cell * 0.14;
            ctx.fillStyle = palette[posMod(r + c + layer * 2, 4)];
            ctx.globalAlpha = layer === 0 ? 0.68 : 0.92;
            for (let p = 0; p < pCount; p++) {
              ctx.rotate((Math.PI * 2) / pCount);
              ctx.beginPath();
              ctx.moveTo(0, 0);
              ctx.quadraticCurveTo(pLen * 0.42, -pLen * 0.62, 0, -pLen);
              ctx.quadraticCurveTo(-pLen * 0.42, -pLen * 0.62, 0, 0);
              ctx.fill();
            }
          }
          ctx.fillStyle = theme.accent;
          ctx.globalAlpha = 1;
          ctx.beginPath();
          ctx.arc(0, 0, cell * 0.055, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }
      ctx.globalAlpha = 1;
      break;
    }

    case 'soundwave': {
      const lines = 12;
      const midY = height * 0.5;
      const maxAmp = Math.max(38, minDim * 0.24);
      ctx.lineCap = 'round';
      for (let i = 0; i < lines; i++) {
        const frac = i / (lines - 1);
        const yOff = (frac - 0.5) * height * 0.52;
        const freq = 0.008 + (i % 4) * 0.003;
        const phase = speedT * (1.8 + i * 0.12) + i * 0.6;
        ctx.strokeStyle = palette[posMod(i, 4)];
        ctx.lineWidth = 3.2;
        ctx.globalAlpha = 0.68;
        ctx.beginPath();
        for (let x = 0; x <= width + 18; x += 16) {
          const env = 0.35 + 0.65 * Math.sin((x / width) * Math.PI);
          const y =
            midY +
            yOff +
            Math.sin(x * freq + phase) * maxAmp * env * 0.45 +
            Math.cos(x * freq * 1.9 - phase * 0.7) * maxAmp * env * 0.18;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      break;
    }

    case 'mosaic-tile': {
      const cell = Math.max(76, minDim * 0.14);
      const ox = posMod(speedT * 34, cell);
      const oy = posMod(speedT * 34, cell);
      for (let r = -1; r <= Math.ceil(height / cell) + 1; r++) {
        for (let c = -1; c <= Math.ceil(width / cell) + 1; c++) {
          const cx = c * cell + ox;
          const cy = r * cell + oy;
          const sz = cell * 0.34;
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(speedT * 0.25);
          ctx.fillStyle = palette[posMod(r + c, 4)];
          ctx.fillRect(-sz, -sz, sz * 2, sz * 2);
          ctx.rotate(Math.PI * 0.25);
          ctx.fillStyle = palette[posMod(r + c + 2, 4)];
          ctx.fillRect(-sz, -sz, sz * 2, sz * 2);
          ctx.fillStyle = theme.accent;
          ctx.beginPath();
          ctx.arc(0, 0, sz * 0.28, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }
      break;
    }

    case 'dot-matrix': {
      const step = Math.max(28, minDim * 0.05);
      const ox = posMod(speedT * 48, step);
      const oy = posMod(speedT * 18, step);
      for (let r = -1; r <= Math.ceil(height / step) + 1; r++) {
        for (let c = -1; c <= Math.ceil(width / step) + 1; c++) {
          const px = c * step + ox;
          const py = r * step + oy;
          const pulse = 0.5 + 0.5 * Math.sin(c * 0.55 - speedT * 3.2 + Math.cos(r * 0.45) * 2.2);
          const rad = step * (0.14 + pulse * 0.26);
          ctx.fillStyle = palette[posMod(Math.floor(pulse * 4) + r, 4)];
          ctx.globalAlpha = 0.32 + pulse * 0.68;
          ctx.beginPath();
          ctx.arc(px, py, rad, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
      break;
    }

    case 'spark-grid': {
      const cell = Math.max(66, minDim * 0.12);
      const ox = posMod(speedT * 38, cell);
      const oy = posMod(-speedT * 28, cell);
      for (let r = -1; r <= Math.ceil(height / cell) + 1; r++) {
        for (let c = -1; c <= Math.ceil(width / cell) + 1; c++) {
          const cx = c * cell + ox + (posMod(r, 2) === 1 ? cell * 0.5 : 0);
          const cy = r * cell + oy;
          const twinkle = 0.55 + 0.45 * Math.sin(speedT * 3.6 + r * 1.9 + c * 2.7);
          const outer = cell * 0.28 * twinkle;
          ctx.fillStyle = palette[posMod(r * 3 + c, 4)];
          drawFourPointStar(ctx, cx, cy, outer, outer * 0.24);
          ctx.fill();
          ctx.fillStyle = theme.accent;
          ctx.beginPath();
          ctx.arc(cx, cy, Math.max(2, outer * 0.16), 0, Math.PI * 2);
          ctx.fill();
        }
      }
      break;
    }

    case 'candy-cane': {
      const diag = Math.hypot(width, height);
      const bandW = Math.max(30, minDim * 0.056);
      const offset = posMod(speedT * 68, bandW * 4);
      ctx.save();
      ctx.translate(width * 0.5, height * 0.5);
      ctx.rotate(((theme.angleOffset + 28) * Math.PI) / 180);
      for (let x = -diag; x < diag + bandW * 4; x += bandW) {
        const idx = posMod(Math.floor((x + diag) / bandW), 4);
        ctx.strokeStyle = palette[idx];
        ctx.lineWidth = bandW * 0.62;
        ctx.beginPath();
        for (let y = -diag; y <= diag; y += 36) {
          const wx = x + offset - bandW * 2 + Math.sin(y * 0.015 + speedT * 2.2) * bandW * 0.48;
          if (y === -diag) ctx.moveTo(wx, y);
          else ctx.lineTo(wx, y);
        }
        ctx.stroke();
      }
      ctx.restore();
      break;
    }

    case 'master-millennium': {
      const specCols = ['#FF4D6D', '#FF9F1C', '#FEE440', '#06D6A0', '#00BBF9', '#6366F1', '#A855F7', '#F15BB5'];
      const diag = Math.hypot(width, height);
      ctx.save();
      ctx.translate(width * 0.5, height * 0.5);
      for (let i = 0; i < 16; i++) {
        const ang = (i * Math.PI * 2) / 16 + speedT * 0.22;
        ctx.save();
        ctx.rotate(ang);
        ctx.fillStyle = specCols[i % specCols.length];
        ctx.globalAlpha = 0.22;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, diag, -0.14, 0.14);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      ctx.globalAlpha = 1;
      for (let ring = 1; ring <= 6; ring++) {
        const rad = posMod(ring * (minDim * 0.16) + speedT * 52, minDim * 0.96);
        ctx.strokeStyle = specCols[ring % specCols.length];
        ctx.lineWidth = 3;
        ctx.globalAlpha = Math.max(0.12, 1 - rad / (minDim * 0.98));
        ctx.beginPath();
        ctx.arc(0, 0, rad, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      for (let i = 0; i < 24; i++) {
        const ang = (i * Math.PI * 2) / 24 - speedT * 0.35;
        const rad = minDim * (0.12 + 0.38 * (0.5 + 0.5 * Math.sin(speedT * 1.4 + i)));
        ctx.fillStyle = specCols[i % specCols.length];
        drawFourPointStar(ctx, Math.cos(ang) * rad, Math.sin(ang) * rad, 16, 5);
        ctx.fill();
      }
      ctx.restore();
      break;
    }
  }

  // Subtle edge vignette for screensaver comfort
  const vig = ctx.createRadialGradient(
    width * 0.5,
    height * 0.5,
    minDim * 0.2,
    width * 0.5,
    height * 0.5,
    Math.hypot(width, height) * 0.62
  );
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(0,0,0,0.34)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, width, height);
}
