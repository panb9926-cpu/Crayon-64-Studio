export type ExtraLibraryStyleId = `lib-${string}`;

export interface ExtraLibrarySceneMeta {
  id: ExtraLibraryStyleId;
  label: string;
  description: string;
  swatch: string;
}

type LibraryEngineId =
  | 'aurora-ribbons'
  | 'liquid-waves'
  | 'spiral-galaxy'
  | 'kaleido-petals'
  | 'warp-tunnel'
  | 'prism-rain'
  | 'lantern-drift'
  | 'firefly-meadow'
  | 'hex-pulse'
  | 'radar-sweep'
  | 'plasma-orbs'
  | 'ribbon-lissajous'
  | 'confetti-breeze'
  | 'starburst-rays'
  | 'sine-matrix'
  | 'crystal-shards'
  | 'bubble-rise'
  | 'pendulum-wave'
  | 'orbit-atoms'
  | 'chevron-flow'
  | 'diamond-weave'
  | 'sound-bars'
  | 'paper-planes'
  | 'ember-swirl'
  | 'horizon-grid';

interface LibraryEngineSpec {
  id: LibraryEngineId;
  label: string;
  tagline: string;
}

interface BaseThemeSpec {
  id: string;
  name: string;
  bg0: string;
  bg1: string;
  colors: [string, string, string];
}

interface MoodSpec {
  id: string;
  prefix: string;
  tag: string;
  satShift: number;
  lightShift: number;
  bgShift: number;
}

interface LibrarySceneSpec {
  engine: LibraryEngineId;
  bg0: string;
  bg1: string;
  c0: string;
  c1: string;
  c2: string;
  seed: number;
}

// 25 distinct procedural Canvas 2D animation engines
const LIBRARY_ENGINES: readonly LibraryEngineSpec[] = [
  {id: 'aurora-ribbons', label: 'Aurora Ribbons', tagline: 'flowing silk northern lights'},
  {id: 'liquid-waves', label: 'Liquid Waves', tagline: 'layered ocean tide crests'},
  {id: 'spiral-galaxy', label: 'Spiral Galaxy', tagline: 'rotating star arms and core'},
  {id: 'kaleido-petals', label: 'Kaleido Petals', tagline: 'blooming symmetrical mandala'},
  {id: 'warp-tunnel', label: 'Warp Tunnel', tagline: 'zooming perspective polygons'},
  {id: 'prism-rain', label: 'Prism Rain', tagline: 'drifting diagonal light streaks'},
  {id: 'lantern-drift', label: 'Lantern Drift', tagline: 'rising glowing sky lanterns'},
  {id: 'firefly-meadow', label: 'Firefly Meadow', tagline: 'pulsing bioluminescent sparks'},
  {id: 'hex-pulse', label: 'Hex Pulse', tagline: 'breathing honeycomb wave grid'},
  {id: 'radar-sweep', label: 'Radar Sweep', tagline: 'luminous sonar ring echoes'},
  {id: 'plasma-orbs', label: 'Plasma Orbs', tagline: 'blending soft light clouds'},
  {id: 'ribbon-lissajous', label: 'Lissajous Ribbon', tagline: 'weaving harmonic neon loop'},
  {id: 'confetti-breeze', label: 'Confetti Breeze', tagline: 'tumbling geometric ribbons'},
  {id: 'starburst-rays', label: 'Starburst Rays', tagline: 'spinning sunburst halo beams'},
  {id: 'sine-matrix', label: 'Sine Matrix', tagline: 'rippling glowing dot lattice'},
  {id: 'crystal-shards', label: 'Crystal Shards', tagline: 'floating faceted prism shards'},
  {id: 'bubble-rise', label: 'Bubble Rise', tagline: 'iridescent wobbling bubbles'},
  {id: 'pendulum-wave', label: 'Pendulum Wave', tagline: 'harmonic swinging bead wave'},
  {id: 'orbit-atoms', label: 'Orbit Atoms', tagline: 'tilted orbital spark paths'},
  {id: 'chevron-flow', label: 'Chevron Flow', tagline: 'gliding diagonal arrow strips'},
  {id: 'diamond-weave', label: 'Diamond Weave', tagline: 'shimmering diamond trellis'},
  {id: 'sound-bars', label: 'Sound Bars', tagline: 'undulating equalizer skyline'},
  {id: 'paper-planes', label: 'Paper Planes', tagline: 'gliding origami light trails'},
  {id: 'ember-swirl', label: 'Ember Swirl', tagline: 'spiraling vortex spark lift'},
  {id: 'horizon-grid', label: 'Horizon Grid', tagline: 'retro synth perspective road'},
];

// 53 curated base themes × 3 tonal moods = 159 palettes
// 159 palettes × 25 engines = 3,975 unique screensaver animations
const BASE_THEMES: readonly BaseThemeSpec[] = [
  {id: 'sakura-blossom', name: 'Sakura', bg0: '#21101C', bg1: '#3D1E32', colors: ['#F9A8D4', '#FBCFE8', '#F472B6']},
  {id: 'cobalt-nova', name: 'Cobalt Nova', bg0: '#070F24', bg1: '#122452', colors: ['#60A5FA', '#38BDF8', '#A5F3FC']},
  {id: 'emerald-grove', name: 'Emerald Grove', bg0: '#051A12', bg1: '#0C3B28', colors: ['#34D399', '#10B981', '#A7F3D0']},
  {id: 'solar-amber', name: 'Solar Amber', bg0: '#1D0F03', bg1: '#422208', colors: ['#FB923C', '#FACC15', '#FEF08A']},
  {id: 'velvet-orchid', name: 'Velvet Orchid', bg0: '#160824', bg1: '#32124D', colors: ['#C084FC', '#E879F9', '#F5D0FE']},
  {id: 'crimson-spark', name: 'Crimson Spark', bg0: '#1F070C', bg1: '#450F1A', colors: ['#FB7185', '#F43F5E', '#FECDD3']},
  {id: 'arctic-fjord', name: 'Arctic Fjord', bg0: '#071726', bg1: '#12324F', colors: ['#7DD3FC', '#67E8F9', '#E0F2FE']},
  {id: 'matcha-mist', name: 'Matcha Mist', bg0: '#111A10', bg1: '#233620', colors: ['#A3E635', '#86EFAC', '#ECFCCB']},
  {id: 'marigold-glow', name: 'Marigold Glow', bg0: '#1E1504', bg1: '#422F0A', colors: ['#FBBF24', '#FDE047', '#FEF9C3']},
  {id: 'lagoon-drift', name: 'Lagoon Drift', bg0: '#041B20', bg1: '#0B3A42', colors: ['#2DD4BF', '#22D3EE', '#CCFBF1']},
  {id: 'mulberry-wine', name: 'Mulberry Wine', bg0: '#1A0716', bg1: '#3B0F32', colors: ['#D946EF', '#F472B6', '#FBCFE8']},
  {id: 'tangerine-pop', name: 'Tangerine Pop', bg0: '#1F0B04', bg1: '#471908', colors: ['#F97316', '#FDBA74', '#FDE68A']},
  {id: 'slate-horizon', name: 'Slate Horizon', bg0: '#0C121D', bg1: '#1E293B', colors: ['#94A3B8', '#CBD5E1', '#7DD3FC']},
  {id: 'citrus-fizz', name: 'Citrus Fizz', bg0: '#161C06', bg1: '#303D0D', colors: ['#BEF264', '#FDE047', '#4ADE80']},
  {id: 'periwinkle-sky', name: 'Periwinkle', bg0: '#0C0E28', bg1: '#1E2258', colors: ['#818CF8', '#A5B4FC', '#C4B5FD']},
  {id: 'peach-sorbet', name: 'Peach Sorbet', bg0: '#24120C', bg1: '#4A2418', colors: ['#FDBA74', '#FDA4AF', '#FFEDD5']},
  {id: 'mint-gelato', name: 'Mint Gelato', bg0: '#061F1A', bg1: '#0E3F35', colors: ['#6EE7B7', '#5EEAD4', '#D1FAE5']},
  {id: 'copper-lantern', name: 'Copper Lantern', bg0: '#1C0D08', bg1: '#3F1C10', colors: ['#EA580C', '#F59E0B', '#FED7AA']},
  {id: 'royal-amethyst', name: 'Amethyst', bg0: '#120726', bg1: '#281054', colors: ['#A855F7', '#818CF8', '#E9D5FF']},
  {id: 'glacier-teal', name: 'Glacier Teal', bg0: '#041C21', bg1: '#0B3F4A', colors: ['#06B6D4', '#38BDF8', '#A5F3FC']},
  {id: 'coral-sunset', name: 'Coral Sunset', bg0: '#210B14', bg1: '#47182B', colors: ['#FB7185', '#F97316', '#FDE047']},
  {id: 'meadow-clover', name: 'Meadow Clover', bg0: '#081D0F', bg1: '#123D21', colors: ['#4ADE80', '#34D399', '#D9F99D']},
  {id: 'honey-comb', name: 'Honeycomb', bg0: '#1D1403', bg1: '#3F2B08', colors: ['#F59E0B', '#FCD34D', '#FFFBEB']},
  {id: 'cyber-magenta', name: 'Cyber Magenta', bg0: '#18051F', bg1: '#370B46', colors: ['#EC4899', '#A855F7', '#22D3EE']},
  {id: 'azure-ripple', name: 'Azure Ripple', bg0: '#061326', bg1: '#0E2A52', colors: ['#3B82F6', '#38BDF8', '#BAE6FD']},
  {id: 'rosewood-silk', name: 'Rosewood Silk', bg0: '#210B10', bg1: '#441720', colors: ['#F43F5E', '#FDA4AF', '#FDBA74']},
  {id: 'jade-bamboo', name: 'Jade Bamboo', bg0: '#061B14', bg1: '#0E3B2D', colors: ['#10B981', '#5EEAD4', '#CCFBF1']},
  {id: 'aurora-berry', name: 'Aurora Berry', bg0: '#140822', bg1: '#2C124B', colors: ['#E879F9', '#38BDF8', '#4ADE80']},
  {id: 'saffron-spice', name: 'Saffron Spice', bg0: '#1E0E04', bg1: '#431F08', colors: ['#F59E0B', '#FB7185', '#FDE68A']},
  {id: 'indigo-cosmos', name: 'Indigo Cosmos', bg0: '#070820', bg1: '#141748', colors: ['#6366F1', '#8B5CF6', '#22D3EE']},
  {id: 'pistachio-pop', name: 'Pistachio Pop', bg0: '#101C10', bg1: '#213B21', colors: ['#86EFAC', '#BEF264', '#FEF9C3']},
  {id: 'flamingo-fizz', name: 'Flamingo Fizz', bg0: '#240A19', bg1: '#4D1635', colors: ['#FF4D94', '#F9A8D4', '#FDE68A']},
  {id: 'cerulean-breeze', name: 'Cerulean Breeze', bg0: '#041827', bg1: '#0A3554', colors: ['#0EA5E9', '#7DD3FC', '#E0F2FE']},
  {id: 'plum-nebula', name: 'Plum Nebula', bg0: '#150821', bg1: '#2F1147', colors: ['#D8B4FE', '#F472B6', '#818CF8']},
  {id: 'bronze-dusk', name: 'Bronze Dusk', bg0: '#181009', bg1: '#352214', colors: ['#D97706', '#FBBF24', '#F5E6D3']},
  {id: 'seafoam-pearl', name: 'Seafoam Pearl', bg0: '#071D1E', bg1: '#103D40', colors: ['#5EEAD4', '#BAE6FD', '#F0FDFA']},
  {id: 'ruby-velvet', name: 'Ruby Velvet', bg0: '#21060D', bg1: '#470D1D', colors: ['#E11D48', '#FB7185', '#FCD34D']},
  {id: 'moss-fern', name: 'Moss Fern', bg0: '#0E190E', bg1: '#1E361E', colors: ['#22C55E', '#A3E635', '#DCFCE7']},
  {id: 'lavender-cloud', name: 'Lavender Cloud', bg0: '#141026', bg1: '#2A2150', colors: ['#A78BFA', '#C4B5FD', '#F5D0FE']},
  {id: 'papaya-sunrise', name: 'Papaya Sunrise', bg0: '#211008', bg1: '#472210', colors: ['#FB923C', '#FDA4AF', '#FEF08A']},
  {id: 'midnight-teal', name: 'Midnight Teal', bg0: '#05161B', bg1: '#0C313C', colors: ['#14B8A6', '#22D3EE', '#99F6E4']},
  {id: 'candy-apple', name: 'Candy Apple', bg0: '#21070A', bg1: '#480F16', colors: ['#EF4444', '#F97316', '#FECACA']},
  {id: 'blueberry-jam', name: 'Blueberry Jam', bg0: '#0B0B26', bg1: '#181952', colors: ['#60A5FA', '#818CF8', '#E879F9']},
  {id: 'lemon-drop', name: 'Lemon Drop', bg0: '#1B1904', bg1: '#3C370A', colors: ['#FACC15', '#FEF08A', '#86EFAC']},
  {id: 'terracotta-sky', name: 'Terracotta Sky', bg0: '#1E0E0B', bg1: '#411F18', colors: ['#EA580C', '#FDBA74', '#FDA4AF']},
  {id: 'opal-prism', name: 'Opal Prism', bg0: '#0C1420', bg1: '#1B2D45', colors: ['#67E8F9', '#F9A8D4', '#C4B5FD']},
  {id: 'forest-pine', name: 'Forest Pine', bg0: '#061910', bg1: '#0D3622', colors: ['#059669', '#34D399', '#BBF7D0']},
  {id: 'bubblegum-pop', name: 'Bubblegum Pop', bg0: '#210B20', bg1: '#461744', colors: ['#F472B6', '#38BDF8', '#FDE047']},
  {id: 'amber-lantern', name: 'Amber Lantern', bg0: '#1C1104', bg1: '#3E2509', colors: ['#F59E0B', '#FB923C', '#FEF3C7']},
  {id: 'steel-blue', name: 'Steel Blue', bg0: '#0A1520', bg1: '#172E45', colors: ['#38BDF8', '#93C5FD', '#E2E8F0']},
  {id: 'wisteria-mist', name: 'Wisteria Mist', bg0: '#170E24', bg1: '#311E4D', colors: ['#C084FC', '#F9A8D4', '#A5B4FC']},
  {id: 'spiced-cherry', name: 'Spiced Cherry', bg0: '#1E0710', bg1: '#400F22', colors: ['#BE123C', '#F43F5E', '#FDBA74']},
  {id: 'rainbow-prism', name: 'Rainbow Prism', bg0: '#0A0D1C', bg1: '#1A2042', colors: ['#FF4D94', '#FACC15', '#22D3EE']},
];

const MOODS: readonly MoodSpec[] = [
  {id: 'vivid', prefix: '', tag: 'vivid', satShift: 0, lightShift: 0, bgShift: 0},
  {id: 'pastel', prefix: 'Soft ', tag: 'pastel', satShift: -18, lightShift: 15, bgShift: 10},
  {id: 'deep', prefix: 'Deep ', tag: 'deep dusk', satShift: 8, lightShift: -10, bgShift: -4},
];

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function hexToHsl(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  if (max === min) return [0, 0, l * 100];
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = 0;
  if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
  else if (max === g) h = (b - r) / d + 2;
  else h = (r - g) / d + 4;
  return [h * 60, s * 100, l * 100];
}

function hslToHex(h: number, s: number, l: number): string {
  const hn = ((h % 360) + 360) % 360;
  const sn = clamp(s, 0, 100) / 100;
  const ln = clamp(l, 0, 100) / 100;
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
  const toHex = (n: number) =>
    Math.round((n + m) * 255)
      .toString(16)
      .padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

function shiftHex(hex: string, satShift: number, lightShift: number): string {
  const [h, s, l] = hexToHsl(hex);
  return hslToHex(h, clamp(s + satShift, 8, 98), clamp(l + lightShift, 4, 94));
}

function hashSeed(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0) % 100000;
}

export const EXTRA_LIBRARY_SCREENSAVER_STYLES: ExtraLibrarySceneMeta[] = [];
const LIBRARY_SPEC_MAP = new Map<string, LibrarySceneSpec>();

for (const engine of LIBRARY_ENGINES) {
  for (const mood of MOODS) {
    for (const theme of BASE_THEMES) {
      const id: ExtraLibraryStyleId = `lib-${engine.id}-${mood.id}-${theme.id}`;
      const bg0 = shiftHex(theme.bg0, mood.satShift * 0.4, mood.bgShift);
      const bg1 = shiftHex(theme.bg1, mood.satShift * 0.4, mood.bgShift + 2);
      const c0 = shiftHex(theme.colors[0], mood.satShift, mood.lightShift);
      const c1 = shiftHex(theme.colors[1], mood.satShift, mood.lightShift);
      const c2 = shiftHex(theme.colors[2], mood.satShift, mood.lightShift);
      const paletteLabel = `${mood.prefix}${theme.name}`;
      const label = `${paletteLabel} ${engine.label}`;
      const description = `${paletteLabel} (${mood.tag}) — ${engine.tagline}.`;
      const swatch = `linear-gradient(135deg, ${bg0} 0%, ${c0} 42%, ${c1} 72%, ${c2} 100%)`;

      EXTRA_LIBRARY_SCREENSAVER_STYLES.push({id, label, description, swatch});
      LIBRARY_SPEC_MAP.set(id, {
        engine: engine.id,
        bg0,
        bg1,
        c0,
        c1,
        c2,
        seed: hashSeed(id),
      });
    }
  }
}

export const EXTRA_LIBRARY_STYLE_IDS: ExtraLibraryStyleId[] =
  EXTRA_LIBRARY_SCREENSAVER_STYLES.map((s) => s.id);

export function isExtraLibraryStyleId(
  style: string
): style is ExtraLibraryStyleId {
  return LIBRARY_SPEC_MAP.has(style);
}

function drawBackground(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  bg0: string,
  bg1: string
): void {
  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, bg0);
  grad.addColorStop(1, bg1);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);
}

function drawGlow(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  color: string,
  alpha: number
): void {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function renderExtraLibraryScreensaverScene(
  ctx: CanvasRenderingContext2D,
  styleId: ExtraLibraryStyleId,
  w: number,
  h: number,
  elapsed: number
): void {
  const spec = LIBRARY_SPEC_MAP.get(styleId);
  if (!spec) return;
  const {engine, bg0, bg1, c0, c1, c2, seed} = spec;
  const colors = [c0, c1, c2];
  const phase = (seed % 360) * 0.01745;
  const t = elapsed;
  const cx = w * 0.5;
  const cy = h * 0.5;
  const minDim = Math.min(w, h);

  drawBackground(ctx, w, h, bg0, bg1);

  switch (engine) {
    case 'aurora-ribbons': {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 4; i++) {
        ctx.beginPath();
        const baseY = h * (0.28 + i * 0.14);
        ctx.moveTo(0, baseY);
        for (let x = 0; x <= w; x += Math.max(16, w / 36)) {
          const y =
            baseY +
            Math.sin(x * 0.0055 + t * (0.55 + i * 0.14) + phase + i) * h * 0.09 +
            Math.cos(x * 0.011 - t * 0.4 + i * 1.7) * h * 0.04;
          ctx.lineTo(x, y);
        }
        ctx.strokeStyle = colors[i % 3];
        ctx.globalAlpha = 0.24;
        ctx.lineWidth = minDim * (0.14 - i * 0.018);
        ctx.lineCap = 'round';
        ctx.stroke();
        ctx.globalAlpha = 0.55;
        ctx.lineWidth = 3;
        ctx.stroke();
      }
      ctx.restore();
      break;
    }
    case 'liquid-waves': {
      for (let layer = 0; layer < 5; layer++) {
        const yBase = h * (0.42 + layer * 0.12);
        const amp = h * (0.045 + layer * 0.008);
        ctx.beginPath();
        ctx.moveTo(0, h);
        for (let x = 0; x <= w + 24; x += 24) {
          const y =
            yBase +
            Math.sin(x * 0.006 + t * (0.7 + layer * 0.22) + phase + layer) * amp +
            Math.cos(x * 0.012 - t * 0.45 + layer) * (amp * 0.35);
          ctx.lineTo(x, y);
        }
        ctx.lineTo(w, h);
        ctx.closePath();
        ctx.save();
        ctx.globalAlpha = 0.26 + layer * 0.1;
        ctx.fillStyle = colors[layer % 3];
        ctx.fill();
        ctx.strokeStyle = '#FFFFFF';
        ctx.globalAlpha = 0.22;
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.restore();
      }
      break;
    }
    case 'spiral-galaxy': {
      drawGlow(ctx, cx, cy, minDim * 0.42, c1, 0.38);
      ctx.save();
      ctx.translate(cx, cy);
      const arms = 4;
      for (let a = 0; a < arms; a++) {
        const armAngle = (a / arms) * Math.PI * 2 + t * 0.22 + phase;
        for (let i = 0; i < 42; i++) {
          const frac = i / 42;
          const r = frac * minDim * 0.52;
          const ang = armAngle + frac * 3.8 + Math.sin(t + i * 0.2) * 0.05;
          const x = Math.cos(ang) * r;
          const y = Math.sin(ang) * r * 0.72;
          ctx.globalAlpha = (1 - frac * 0.55) * 0.85;
          ctx.fillStyle = colors[i % 3];
          ctx.beginPath();
          ctx.arc(x, y, 1.5 + (1 - frac) * 3.8, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
      break;
    }
    case 'kaleido-petals': {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(t * 0.25 + phase);
      const petals = 12;
      for (let ring = 0; ring < 3; ring++) {
        const r = minDim * (0.14 + ring * 0.12) * (0.94 + 0.08 * Math.sin(t + ring));
        for (let i = 0; i < petals; i++) {
          ctx.save();
          ctx.rotate((i / petals) * Math.PI * 2 + (ring % 2 ? t * 0.15 : -t * 0.12));
          ctx.globalAlpha = 0.55 - ring * 0.1;
          ctx.fillStyle = colors[(i + ring) % 3];
          ctx.beginPath();
          ctx.ellipse(r, 0, r * 0.42, r * 0.16, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }
      ctx.restore();
      break;
    }
    case 'warp-tunnel': {
      const sides = 6 + (seed % 3) * 2;
      const rings = 14;
      ctx.save();
      ctx.translate(cx, cy);
      for (let i = 0; i < rings; i++) {
        const z = ((i / rings + t * 0.28) % 1);
        const r = Math.pow(z, 1.8) * Math.max(w, h) * 0.85;
        ctx.beginPath();
        const rot = z * 0.9 + t * 0.15 + phase;
        for (let s = 0; s <= sides; s++) {
          const ang = rot + (s / sides) * Math.PI * 2;
          const x = Math.cos(ang) * r;
          const y = Math.sin(ang) * r;
          if (s === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = colors[i % 3];
        ctx.globalAlpha = Math.sin(z * Math.PI) * 0.85;
        ctx.lineWidth = 1.5 + z * 5;
        ctx.stroke();
      }
      ctx.restore();
      break;
    }
    case 'prism-rain': {
      const count = 48;
      ctx.save();
      ctx.lineCap = 'round';
      for (let i = 0; i < count; i++) {
        const s = (seed + i * 97) % 1000;
        const speed = 140 + (s % 160);
        const px = ((s * 3.7 + t * speed * 0.45) % (w + 180)) - 90;
        const py = ((s * 5.3 + t * speed) % (h + 180)) - 90;
        const len = 28 + (s % 48);
        ctx.strokeStyle = colors[i % 3];
        ctx.globalAlpha = 0.35 + (s % 50) / 100;
        ctx.lineWidth = 2 + (s % 3);
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(px + len * 0.45, py + len);
        ctx.stroke();
      }
      ctx.restore();
      break;
    }
    case 'lantern-drift': {
      const count = 20;
      for (let i = 0; i < count; i++) {
        const s = (seed + i * 131) % 1000;
        const x =
          ((s * 1.93) % w) +
          Math.sin(t * (0.5 + (s % 4) * 0.1) + i) * 28;
        const speed = 26 + (s % 30);
        const y = h + 60 - ((s * 4.1 + t * speed) % (h + 140));
        const size = 12 + (s % 14);
        drawGlow(ctx, x, y, size * 2.8, colors[i % 3], 0.32);
        ctx.save();
        ctx.fillStyle = colors[i % 3];
        ctx.globalAlpha = 0.9;
        ctx.beginPath();
        ctx.roundRect(x - size * 0.6, y - size * 0.78, size * 1.2, size * 1.56, 6);
        ctx.fill();
        ctx.fillStyle = '#FFFBEB';
        ctx.globalAlpha = 0.65;
        ctx.beginPath();
        ctx.arc(x, y + size * 0.18, size * 0.32, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      break;
    }
    case 'firefly-meadow': {
      const count = 42;
      for (let i = 0; i < count; i++) {
        const s = (seed + i * 73) % 1000;
        const bx = ((s * 2.11) % w);
        const by = ((s * 3.77) % h);
        const x = bx + Math.sin(t * (0.4 + (s % 7) * 0.08) + i) * 52;
        const y = by + Math.cos(t * (0.35 + (s % 5) * 0.09) + i * 1.3) * 44;
        const pulse = 0.3 + 0.7 * (0.5 + 0.5 * Math.sin(t * (1.8 + (s % 5) * 0.35) + i));
        drawGlow(ctx, x, y, 22 + pulse * 18, colors[i % 3], pulse * 0.55);
        ctx.fillStyle = '#FFFFFF';
        ctx.globalAlpha = pulse * 0.95;
        ctx.beginPath();
        ctx.arc(x, y, 2.2 + pulse * 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      break;
    }
    case 'hex-pulse': {
      const r = Math.max(26, minDim / 15);
      const dx = r * 1.732;
      const dy = r * 1.5;
      const cols = Math.ceil(w / dx) + 2;
      const rows = Math.ceil(h / dy) + 2;
      ctx.save();
      for (let row = -1; row < rows; row++) {
        for (let col = -1; col < cols; col++) {
          const hx = col * dx + (row % 2 ? dx * 0.5 : 0);
          const hy = row * dy;
          const dist = Math.hypot(hx - cx, hy - cy);
          const wave = 0.5 + 0.5 * Math.sin(dist * 0.015 - t * 1.8 + phase);
          const hr = r * (0.5 + wave * 0.42);
          ctx.beginPath();
          for (let s = 0; s < 6; s++) {
            const ang = (s / 6) * Math.PI * 2 + Math.PI / 6;
            const px = hx + Math.cos(ang) * hr;
            const py = hy + Math.sin(ang) * hr;
            if (s === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.closePath();
          ctx.strokeStyle = colors[(row + col + 99) % 3];
          ctx.globalAlpha = 0.16 + wave * 0.62;
          ctx.lineWidth = 1.6 + wave * 1.6;
          ctx.stroke();
        }
      }
      ctx.restore();
      break;
    }
    case 'radar-sweep': {
      const maxR = minDim * 0.46;
      ctx.save();
      ctx.translate(cx, cy);
      for (let i = 1; i <= 5; i++) {
        ctx.strokeStyle = colors[i % 3];
        ctx.globalAlpha = 0.25;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(0, 0, (i / 5) * maxR, 0, Math.PI * 2);
        ctx.stroke();
      }
      const sweepAng = t * 1.1 + phase;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, maxR, sweepAng - 0.65, sweepAng);
      ctx.closePath();
      ctx.fillStyle = c1;
      ctx.globalAlpha = 0.22;
      ctx.fill();
      ctx.strokeStyle = c0;
      ctx.globalAlpha = 0.9;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(sweepAng) * maxR, Math.sin(sweepAng) * maxR);
      ctx.stroke();
      for (let b = 0; b < 8; b++) {
        const ang = (b * 2.3 + seed) % (Math.PI * 2);
        const rad = maxR * (0.2 + ((b * 37 + seed) % 72) / 100);
        const diff = (((sweepAng - ang) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
        const fade = Math.max(0, 1 - diff / 2.2);
        if (fade > 0.02) {
          ctx.fillStyle = colors[b % 3];
          ctx.globalAlpha = fade;
          ctx.beginPath();
          ctx.arc(Math.cos(ang) * rad, Math.sin(ang) * rad, 4 + fade * 4, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
      break;
    }
    case 'plasma-orbs': {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 6; i++) {
        const x = cx + Math.sin(t * (0.35 + i * 0.09) + i * 1.5 + phase) * w * 0.34;
        const y = cy + Math.cos(t * (0.29 + i * 0.08) + i * 2.1) * h * 0.3;
        const r = minDim * (0.22 + (i % 3) * 0.07);
        drawGlow(ctx, x, y, r, colors[i % 3], 0.36);
      }
      ctx.restore();
      break;
    }
    case 'ribbon-lissajous': {
      ctx.save();
      ctx.translate(cx, cy);
      for (let layer = 0; layer < 3; layer++) {
        ctx.beginPath();
        const a = 3 + (seed % 2);
        const b = 2 + (seed % 3);
        for (let i = 0; i <= 180; i++) {
          const u = (i / 180) * Math.PI * 2;
          const x = Math.sin(a * u + t * 0.45 + layer * 0.55 + phase) * w * 0.38;
          const y = Math.sin(b * u + t * 0.32 + layer * 0.35) * h * 0.36;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = colors[layer];
        ctx.globalAlpha = 0.65 - layer * 0.14;
        ctx.lineWidth = 4.5 - layer * 1;
        ctx.stroke();
      }
      ctx.restore();
      break;
    }
    case 'confetti-breeze': {
      const count = 56;
      for (let i = 0; i < count; i++) {
        const s = (seed + i * 59) % 1000;
        const x = ((s * 2.7 + t * (28 + (s % 45))) % (w + 60)) - 30;
        const y = ((s * 4.3 + t * (48 + (s % 60))) % (h + 60)) - 30;
        const rot = t * (1.2 + (s % 25) * 0.08) + i;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(rot);
        ctx.fillStyle = colors[i % 3];
        ctx.globalAlpha = 0.78;
        ctx.fillRect(-7, -3.5, 14, 7 * Math.abs(Math.cos(rot * 1.4)) + 1.5);
        ctx.restore();
      }
      break;
    }
    case 'starburst-rays': {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(t * 0.22 + phase);
      const rays = 16;
      const maxR = Math.hypot(w, h) * 0.65;
      for (let i = 0; i < rays; i++) {
        const a0 = (i / rays) * Math.PI * 2;
        const a1 = a0 + Math.PI / rays;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a0) * maxR, Math.sin(a0) * maxR);
        ctx.lineTo(Math.cos(a1) * maxR, Math.sin(a1) * maxR);
        ctx.closePath();
        ctx.fillStyle = colors[i % 3];
        ctx.globalAlpha = i % 2 === 0 ? 0.24 : 0.1;
        ctx.fill();
      }
      ctx.restore();
      drawGlow(ctx, cx, cy, minDim * 0.28, c2, 0.55);
      break;
    }
    case 'sine-matrix': {
      const cols = 18;
      const rows = 11;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const x = ((c + 0.5) / cols) * w;
          const yBase = ((r + 0.5) / rows) * h;
          const wave = Math.sin(c * 0.45 + t * 1.8 + r * 0.35 + phase);
          const y = yBase + wave * 16;
          const rad = 3.2 + (wave + 1) * 3.4;
          ctx.fillStyle = colors[(r + c) % 3];
          ctx.globalAlpha = 0.35 + (wave + 1) * 0.3;
          ctx.beginPath();
          ctx.arc(x, y, rad, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
      break;
    }
    case 'crystal-shards': {
      const count = 18;
      for (let i = 0; i < count; i++) {
        const s = (seed + i * 89) % 1000;
        const x = ((s * 3.1 + Math.sin(t * 0.4 + i) * 60) % w + w) % w;
        const y = ((s * 5.7 + t * (16 + (s % 18))) % (h + 120)) - 60;
        const sz = 16 + (s % 26);
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(t * (0.3 + (s % 7) * 0.08) + i);
        ctx.beginPath();
        ctx.moveTo(0, -sz);
        ctx.lineTo(sz * 0.58, 0);
        ctx.lineTo(0, sz);
        ctx.lineTo(-sz * 0.58, 0);
        ctx.closePath();
        ctx.fillStyle = colors[i % 3];
        ctx.globalAlpha = 0.42;
        ctx.fill();
        ctx.strokeStyle = '#FFFFFF';
        ctx.globalAlpha = 0.55;
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.restore();
      }
      break;
    }
    case 'bubble-rise': {
      const count = 26;
      for (let i = 0; i < count; i++) {
        const s = (seed + i * 113) % 1000;
        const r = 10 + (s % 28);
        const x = ((s * 2.3) % w) + Math.sin(t * 0.9 + i) * 24;
        const y = h + r * 2 - ((s * 3.9 + t * (28 + (s % 34))) % (h + r * 4));
        ctx.save();
        ctx.strokeStyle = colors[i % 3];
        ctx.globalAlpha = 0.7;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = colors[i % 3];
        ctx.globalAlpha = 0.14;
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.globalAlpha = 0.6;
        ctx.beginPath();
        ctx.arc(x - r * 0.32, y - r * 0.32, r * 0.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      break;
    }
    case 'pendulum-wave': {
      const count = 15;
      const topY = h * 0.12;
      ctx.save();
      for (let i = 0; i < count; i++) {
        const x = w * (0.1 + (i / (count - 1)) * 0.8);
        const len = h * (0.28 + (i / count) * 0.44);
        const swing = Math.sin(t * (1.2 + i * 0.14) + phase) * 0.42;
        const bx = x + Math.sin(swing) * len * 0.22;
        const by = topY + Math.cos(swing) * len;
        ctx.strokeStyle = colors[i % 3];
        ctx.globalAlpha = 0.38;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(x, topY);
        ctx.lineTo(bx, by);
        ctx.stroke();
        drawGlow(ctx, bx, by, 24, colors[i % 3], 0.45);
        ctx.fillStyle = colors[i % 3];
        ctx.globalAlpha = 0.95;
        ctx.beginPath();
        ctx.arc(bx, by, 9, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      break;
    }
    case 'orbit-atoms': {
      drawGlow(ctx, cx, cy, minDim * 0.16, c2, 0.7);
      ctx.save();
      ctx.translate(cx, cy);
      for (let ring = 0; ring < 4; ring++) {
        const rot = (ring / 4) * Math.PI + t * 0.08 + phase;
        const rx = minDim * (0.22 + ring * 0.06);
        const ry = rx * 0.38;
        ctx.save();
        ctx.rotate(rot);
        ctx.strokeStyle = colors[ring % 3];
        ctx.globalAlpha = 0.45;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
        ctx.stroke();
        const ang = t * (1.1 + ring * 0.28) + ring * 1.4;
        const ex = Math.cos(ang) * rx;
        const ey = Math.sin(ang) * ry;
        ctx.fillStyle = '#FFFFFF';
        ctx.globalAlpha = 0.95;
        ctx.beginPath();
        ctx.arc(ex, ey, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();
      break;
    }
    case 'chevron-flow': {
      const spacing = Math.max(44, minDim / 10);
      const count = Math.ceil(w / spacing) + 4;
      const offset = (t * 60) % spacing;
      ctx.save();
      ctx.lineWidth = Math.max(6, spacing * 0.22);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      for (let i = -2; i < count; i++) {
        const x = i * spacing + offset;
        ctx.strokeStyle = colors[(i + 99) % 3];
        ctx.globalAlpha = 0.28 + ((i + 99) % 3) * 0.14;
        ctx.beginPath();
        ctx.moveTo(x - spacing * 0.45, -20);
        ctx.lineTo(x + spacing * 0.45, cy);
        ctx.lineTo(x - spacing * 0.45, h + 20);
        ctx.stroke();
      }
      ctx.restore();
      break;
    }
    case 'diamond-weave': {
      const step = Math.max(54, minDim / 9);
      const cols = Math.ceil(w / step) + 2;
      const rows = Math.ceil(h / step) + 2;
      ctx.save();
      for (let r = -1; r < rows; r++) {
        for (let c = -1; c < cols; c++) {
          const x = c * step + (r % 2 ? step * 0.5 : 0);
          const y = r * step;
          const s = (0.55 + 0.35 * Math.sin(t * 1.4 + (r + c) * 0.6 + phase)) * (step * 0.44);
          ctx.beginPath();
          ctx.moveTo(x, y - s);
          ctx.lineTo(x + s, y);
          ctx.lineTo(x, y + s);
          ctx.lineTo(x - s, y);
          ctx.closePath();
          ctx.strokeStyle = colors[(r + c + 99) % 3];
          ctx.globalAlpha = 0.55;
          ctx.lineWidth = 2;
          ctx.stroke();
        }
      }
      ctx.restore();
      break;
    }
    case 'sound-bars': {
      const bars = 28;
      const bw = w / bars;
      ctx.save();
      for (let i = 0; i < bars; i++) {
        const amp =
          0.18 +
          0.62 *
            Math.abs(
              Math.sin(t * 2.2 + i * 0.42 + phase) *
                Math.cos(t * 0.8 + i * 0.17)
            );
        const bh = amp * h * 0.68;
        ctx.fillStyle = colors[i % 3];
        ctx.globalAlpha = 0.78;
        ctx.beginPath();
        ctx.roundRect(i * bw + bw * 0.16, cy - bh * 0.5, bw * 0.68, bh, 5);
        ctx.fill();
      }
      ctx.restore();
      break;
    }
    case 'paper-planes': {
      const count = 12;
      for (let i = 0; i < count; i++) {
        const s = (seed + i * 151) % 1000;
        const speed = 75 + (s % 65);
        const x = ((s * 3.3 + t * speed) % (w + 180)) - 90;
        const y = ((s * 2.7) % h) + Math.sin(t * 1.1 + i) * 32;
        const ang = Math.cos(t * 1.1 + i) * 0.16;
        ctx.save();
        ctx.strokeStyle = colors[i % 3];
        ctx.globalAlpha = 0.25;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(x - 72, y + 6);
        ctx.quadraticCurveTo(x - 36, y - 4, x, y);
        ctx.stroke();
        ctx.translate(x, y);
        ctx.rotate(ang);
        ctx.fillStyle = colors[i % 3];
        ctx.globalAlpha = 0.9;
        ctx.beginPath();
        ctx.moveTo(18, 0);
        ctx.lineTo(-14, -10);
        ctx.lineTo(-8, 0);
        ctx.lineTo(-14, 10);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      break;
    }
    case 'ember-swirl': {
      const count = 52;
      for (let i = 0; i < count; i++) {
        const frac = ((i / count + t * 0.12) % 1);
        const ang = frac * Math.PI * 6 + i * 0.45 + phase;
        const rad = (0.04 + frac * 0.46) * minDim;
        const x = cx + Math.cos(ang) * rad;
        const y = h * 0.88 - frac * h * 0.82;
        drawGlow(ctx, x, y, 16, colors[i % 3], (1 - frac) * 0.55);
        ctx.fillStyle = colors[i % 3];
        ctx.globalAlpha = 0.25 + (1 - frac) * 0.7;
        ctx.beginPath();
        ctx.arc(x, y, 2 + (1 - frac) * 3.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      break;
    }
    case 'horizon-grid': {
      const horizonY = h * 0.48;
      const sunR = minDim * 0.18;
      drawGlow(ctx, cx, horizonY - sunR * 0.2, sunR * 2.1, c1, 0.42);
      ctx.save();
      ctx.fillStyle = c1;
      ctx.globalAlpha = 0.85;
      ctx.beginPath();
      ctx.arc(cx, horizonY - sunR * 0.2, sunR, Math.PI, 0, false);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = c0;
      ctx.lineWidth = 1.6;
      const vLines = 14;
      for (let i = -vLines / 2; i <= vLines / 2; i++) {
        ctx.globalAlpha = 0.55;
        ctx.beginPath();
        ctx.moveTo(cx + i * 18, horizonY);
        ctx.lineTo(cx + i * (w * 0.16), h);
        ctx.stroke();
      }
      const hLines = 10;
      for (let i = 0; i < hLines; i++) {
        const p = (i / hLines + t * 0.35) % 1;
        const y = horizonY + Math.pow(p, 2.1) * (h - horizonY);
        ctx.strokeStyle = colors[i % 3];
        ctx.globalAlpha = 0.2 + p * 0.65;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }
      ctx.restore();
      break;
    }
  }
}
