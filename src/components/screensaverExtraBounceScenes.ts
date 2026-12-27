export type ExtraBounceStyleId = `bx-${string}`;

export interface ExtraBounceSceneMeta {
  id: ExtraBounceStyleId;
  label: string;
  description: string;
  swatch: string;
}

type BounceShapeId =
  | 'disc'
  | 'sphere'
  | 'diamond'
  | 'heart'
  | 'star'
  | 'hex'
  | 'triangle'
  | 'square'
  | 'capsule'
  | 'ring'
  | 'moon'
  | 'clover'
  | 'bolt'
  | 'cloud'
  | 'butterfly'
  | 'flower'
  | 'burst'
  | 'kite'
  | 'leaf'
  | 'crown';

type BounceMotionMode =
  | 'ricochet'
  | 'gravity'
  | 'elastic'
  | 'swirl'
  | 'echo';

interface BounceShapeSpec {
  id: BounceShapeId;
  label: string;
  tag: string;
}

interface BouncePaletteSpec {
  id: string;
  name: string;
  bg0: string;
  bg1: string;
  colors: [string, string, string];
}

const BOUNCE_SHAPES: readonly BounceShapeSpec[] = [
  {id: 'disc', label: 'Disc', tag: 'retro disc'},
  {id: 'sphere', label: 'Orb', tag: 'glossy sphere'},
  {id: 'diamond', label: 'Diamond', tag: 'faceted gem'},
  {id: 'heart', label: 'Heart', tag: 'bouncing heart'},
  {id: 'star', label: 'Star', tag: 'sparkling star'},
  {id: 'hex', label: 'Hex', tag: 'hex prism'},
  {id: 'triangle', label: 'Triangle', tag: 'arcade triangle'},
  {id: 'square', label: 'Block', tag: 'rounded block'},
  {id: 'capsule', label: 'Capsule', tag: 'neon pill'},
  {id: 'ring', label: 'Ring', tag: 'glowing hoop'},
  {id: 'moon', label: 'Moon', tag: 'crescent moon'},
  {id: 'clover', label: 'Clover', tag: 'four-leaf clover'},
  {id: 'bolt', label: 'Bolt', tag: 'lightning bolt'},
  {id: 'cloud', label: 'Cloud', tag: 'puffy cloud'},
  {id: 'butterfly', label: 'Butterfly', tag: 'fluttering wings'},
  {id: 'flower', label: 'Flower', tag: 'blooming petals'},
  {id: 'burst', label: 'Starburst', tag: 'eight-point burst'},
  {id: 'kite', label: 'Kite', tag: 'soaring kite'},
  {id: 'leaf', label: 'Leaf', tag: 'drifting leaf'},
  {id: 'crown', label: 'Crown', tag: 'royal crown'},
];

// 50 curated palettes × 20 shapes = 1,000 distinct bouncing animations
const BOUNCE_PALETTES: readonly BouncePaletteSpec[] = [
  {id: 'neon-arcade', name: 'Neon Arcade', bg0: '#070914', bg1: '#15122B', colors: ['#FF2A85', '#05D9E8', '#FFD23F']},
  {id: 'cherry-soda', name: 'Cherry Soda', bg0: '#1A0710', bg1: '#3D0F24', colors: ['#FF4D6D', '#FF8FA3', '#FFF0F3']},
  {id: 'ocean-glass', name: 'Ocean Glass', bg0: '#041C2C', bg1: '#0B3A53', colors: ['#38BDF8', '#2DD4BF', '#E0F2FE']},
  {id: 'solar-flare', name: 'Solar Flare', bg0: '#1A0B02', bg1: '#431407', colors: ['#FB923C', '#FACC15', '#FEF08A']},
  {id: 'sakura-mist', name: 'Sakura Mist', bg0: '#2A1624', bg1: '#4A253C', colors: ['#F9A8D4', '#FBCFE8', '#FDF2F8']},
  {id: 'velvet-plum', name: 'Velvet Plum', bg0: '#14081E', bg1: '#2E1042', colors: ['#C084FC', '#E879F9', '#F5D0FE']},
  {id: 'mint-sherbet', name: 'Mint Sherbet', bg0: '#06201B', bg1: '#0D3B32', colors: ['#34D399', '#6EE7B7', '#D1FAE5']},
  {id: 'midnight-gold', name: 'Midnight Gold', bg0: '#0B0C10', bg1: '#1F1B12', colors: ['#F59E0B', '#FDE047', '#FFFBEB']},
  {id: 'cyber-lime', name: 'Cyber Lime', bg0: '#091408', bg1: '#183010', colors: ['#A3E635', '#4ADE80', '#ECFCCB']},
  {id: 'coral-reef', name: 'Coral Reef', bg0: '#102028', bg1: '#1E3A46', colors: ['#FB7185', '#FDBA74', '#5EEAD4']},
  {id: 'twilight-indigo', name: 'Twilight Indigo', bg0: '#090B24', bg1: '#1E1B4B', colors: ['#818CF8', '#A5B4FC', '#38BDF8']},
  {id: 'matcha-latte', name: 'Matcha Latte', bg0: '#161D12', bg1: '#2B3823', colors: ['#9EC17D', '#D9F99D', '#FEFCE8']},
  {id: 'berry-punch', name: 'Berry Punch', bg0: '#1D061A', bg1: '#42123C', colors: ['#F43F5E', '#D946EF', '#FCA5A5']},
  {id: 'arctic-ice', name: 'Arctic Ice', bg0: '#0B1726', bg1: '#18324F', colors: ['#BAE6FD', '#67E8F9', '#F0F9FF']},
  {id: 'lava-lamp', name: 'Lava Lamp', bg0: '#190505', bg1: '#3B0A0A', colors: ['#EF4444', '#F97316', '#FDE047']},
  {id: 'cotton-candy', name: 'Cotton Candy', bg0: '#1D1830', bg1: '#33244A', colors: ['#F472B6', '#7DD3FC', '#FDE68A']},
  {id: 'espresso-cream', name: 'Espresso Cream', bg0: '#140C08', bg1: '#2A1B14', colors: ['#D6A984', '#F5E6D3', '#A66E4E']},
  {id: 'emerald-isle', name: 'Emerald Isle', bg0: '#051A11', bg1: '#0A3B27', colors: ['#10B981', '#2DD4BF', '#A7F3D0']},
  {id: 'copper-sunset', name: 'Copper Sunset', bg0: '#1C0D0A', bg1: '#421E17', colors: ['#EA580C', '#FB7185', '#FCD34D']},
  {id: 'galaxy-pulse', name: 'Galaxy Pulse', bg0: '#050414', bg1: '#16113D', colors: ['#8B5CF6', '#EC4899', '#22D3EE']},
  {id: 'lemon-fizz', name: 'Lemon Fizz', bg0: '#1C1906', bg1: '#3B340A', colors: ['#FACC15', '#BEF264', '#FEF9C3']},
  {id: 'rose-quartz', name: 'Rose Quartz', bg0: '#241418', bg1: '#42222B', colors: ['#FDA4AF', '#F9A8D4', '#FFF1F2']},
  {id: 'peacock-teal', name: 'Peacock Teal', bg0: '#041A1D', bg1: '#0B3B40', colors: ['#06B6D4', '#14B8A6', '#FACC15']},
  {id: 'pumpkin-spice', name: 'Pumpkin Spice', bg0: '#1B0E06', bg1: '#3D1E0B', colors: ['#F97316', '#D97706', '#FED7AA']},
  {id: 'vaporwave', name: 'Vaporwave', bg0: '#160B2E', bg1: '#2B1459', colors: ['#FF71CE', '#01CDFE', '#05FFA1']},
  {id: 'frosted-grape', name: 'Frosted Grape', bg0: '#160E24', bg1: '#301E4D', colors: ['#A78BFA', '#C4B5FD', '#F472B6']},
  {id: 'tangerine-pop', name: 'Tangerine Pop', bg0: '#1F0C04', bg1: '#471B09', colors: ['#FF7A00', '#FFB800', '#FF4D4D']},
  {id: 'forest-fern', name: 'Forest Fern', bg0: '#08170F', bg1: '#143322', colors: ['#4ADE80', '#86EFAC', '#A3E635']},
  {id: 'royal-sapphire', name: 'Royal Sapphire', bg0: '#061029', bg1: '#122966', colors: ['#3B82F6', '#60A5FA', '#93C5FD']},
  {id: 'honeycomb', name: 'Honeycomb', bg0: '#1B1406', bg1: '#3A2A0A', colors: ['#FBBF24', '#F59E0B', '#FEF3C7']},
  {id: 'bubblegum', name: 'Bubblegum', bg0: '#260B1E', bg1: '#4D183D', colors: ['#FF5DA2', '#FF99C8', '#72EFDD']},
  {id: 'obsidian-neon', name: 'Obsidian Neon', bg0: '#060708', bg1: '#12151A', colors: ['#00F5D4', '#FF206E', '#FBFF12']},
  {id: 'periwinkle-sky', name: 'Periwinkle Sky', bg0: '#0E122B', bg1: '#1E2759', colors: ['#818CF8', '#93C5FD', '#E0E7FF']},
  {id: 'dragonfruit', name: 'Dragonfruit', bg0: '#1E0614', bg1: '#400E2A', colors: ['#E11D74', '#FF6B9D', '#4ADE80']},
  {id: 'jade-mist', name: 'Jade Mist', bg0: '#071D1A', bg1: '#113A34', colors: ['#2DD4BF', '#5EEAD4', '#99F6E4']},
  {id: 'campfire-glow', name: 'Campfire Glow', bg0: '#170A06', bg1: '#36170C', colors: ['#EF4444', '#F97316', '#FBBF24']},
  {id: 'blueberry-jam', name: 'Blueberry Jam', bg0: '#0C0D26', bg1: '#1F2054', colors: ['#6366F1', '#818CF8', '#38BDF8']},
  {id: 'peach-blossom', name: 'Peach Blossom', bg0: '#241410', bg1: '#4A2820', colors: ['#FDBA74', '#FCA5A5', '#FEF3C7']},
  {id: 'toxic-glow', name: 'Toxic Glow', bg0: '#0A1405', bg1: '#19300B', colors: ['#84CC16', '#22C55E', '#D9F99D']},
  {id: 'vintage-brass', name: 'Vintage Brass', bg0: '#17120B', bg1: '#332818', colors: ['#D4AF37', '#E6C77A', '#B87333']},
  {id: 'pastel-cloud', name: 'Pastel Cloud', bg0: '#1F2233', bg1: '#363C59', colors: ['#FBCFE8', '#BAE6FD', '#BBF7D0']},
  {id: 'crimson-velvet', name: 'Crimson Velvet', bg0: '#1A050A', bg1: '#400B16', colors: ['#DC2626', '#FB7185', '#FECDD3']},
  {id: 'electric-cyan', name: 'Electric Cyan', bg0: '#03151B', bg1: '#072F3D', colors: ['#22D3EE', '#38BDF8', '#A5F3FC']},
  {id: 'amber-dusk', name: 'Amber Dusk', bg0: '#1A1109', bg1: '#3D2512', colors: ['#F59E0B', '#FB923C', '#C084FC']},
  {id: 'lilac-breeze', name: 'Lilac Breeze', bg0: '#191326', bg1: '#32264D', colors: ['#D8B4FE', '#C4B5FD', '#F5D0FE']},
  {id: 'prism-candy', name: 'Prism Candy', bg0: '#100E1C', bg1: '#211C38', colors: ['#FF4D6D', '#FFD166', '#06D6A0']},
  {id: 'turquoise-wave', name: 'Turquoise Wave', bg0: '#041C1E', bg1: '#093D42', colors: ['#2DD4BF', '#22D3EE', '#67E8F9']},
  {id: 'magma-core', name: 'Magma Core', bg0: '#140604', bg1: '#380E08', colors: ['#FF3B30', '#FF9500', '#FFD60A']},
  {id: 'snowflake-blue', name: 'Snowflake', bg0: '#0B1626', bg1: '#1A3152', colors: ['#E0F2FE', '#7DD3FC', '#F8FAFC']},
  {id: 'rainbow-pop', name: 'Rainbow Pop', bg0: '#0E0D17', bg1: '#1E1B30', colors: ['#F43F5E', '#FACC15', '#38BDF8']},
];

const MOTION_MODES: readonly BounceMotionMode[] = [
  'ricochet',
  'gravity',
  'elastic',
  'swirl',
  'echo',
];

const MOTION_LABELS: Record<BounceMotionMode, string> = {
  ricochet: 'wall ricochet',
  gravity: 'gravity bounce',
  elastic: 'elastic squash-bounce',
  swirl: 'orbital bounce',
  echo: 'ribbon trail bounce',
};

interface CompiledBounceSpec {
  id: ExtraBounceStyleId;
  shape: BounceShapeId;
  shapeLabel: string;
  palette: BouncePaletteSpec;
  motion: BounceMotionMode;
  count: number;
  speedMul: number;
  spinMul: number;
  backdropKind: number; // 0 vignette, 1 dots, 2 grid, 3 soft orb glow
  seed: number;
}

const SPEC_MAP = new Map<string, CompiledBounceSpec>();
export const EXTRA_BOUNCE_SCREENSAVER_STYLES: ExtraBounceSceneMeta[] = [];
export const EXTRA_BOUNCE_STYLE_IDS: ExtraBounceStyleId[] = [];

for (let sIdx = 0; sIdx < BOUNCE_SHAPES.length; sIdx++) {
  const shape = BOUNCE_SHAPES[sIdx];
  for (let pIdx = 0; pIdx < BOUNCE_PALETTES.length; pIdx++) {
    const palette = BOUNCE_PALETTES[pIdx];
    const combo = sIdx * BOUNCE_PALETTES.length + pIdx;
    const id = `bx-${shape.id}-${palette.id}` as ExtraBounceStyleId;
    const motion = MOTION_MODES[combo % MOTION_MODES.length];
    const countChoices = [1, 3, 4, 5, 6, 8];
    const count = countChoices[(combo * 3 + sIdx) % countChoices.length];
    const speedMul = 0.72 + ((combo * 7) % 10) * 0.085;
    const spinMul = (combo % 3 === 0 ? -1 : 1) * (0.4 + ((combo * 5) % 8) * 0.16);
    const backdropKind = (sIdx + pIdx) % 4;
    const seed = (combo + 1) * 2654435761;

    const label = `${palette.name} ${shape.label}`;
    const description = `${count === 1 ? 'Solo' : `${count}x`} ${palette.name.toLowerCase()} ${shape.tag} with ${MOTION_LABELS[motion]}.`;
    const swatch = `linear-gradient(135deg, ${palette.bg0} 0%, ${palette.colors[0]} 44%, ${palette.colors[1]} 74%, ${palette.colors[2]} 100%)`;

    SPEC_MAP.set(id, {
      id,
      shape: shape.id,
      shapeLabel: shape.label,
      palette,
      motion,
      count,
      speedMul,
      spinMul,
      backdropKind,
      seed,
    });
    EXTRA_BOUNCE_SCREENSAVER_STYLES.push({id, label, description, swatch});
    EXTRA_BOUNCE_STYLE_IDS.push(id);
  }
}

export function isExtraBounceStyleId(id: string): id is ExtraBounceStyleId {
  return SPEC_MAP.has(id);
}

function hash01(n: number): number {
  let x = Math.imul(n ^ 0x9e3779b9, 0x85ebca6b);
  x = Math.imul(x ^ (x >>> 13), 0xc2b2ae35);
  return ((x ^ (x >>> 16)) >>> 0) / 4294967295;
}

function pingPong(
  t: number,
  min: number,
  max: number
): {pos: number; impact: number; bounces: number} {
  const span = Math.max(1, max - min);
  const period = span * 2;
  const raw = ((t % period) + period) % period;
  const bounces = Math.floor(Math.max(0, t) / span);
  const pos = raw <= span ? min + raw : max - (raw - span);
  const distEdge = Math.min(pos - min, max - pos);
  const impact = distEdge < 28 ? 1 - distEdge / 28 : 0;
  return {pos, impact, bounces};
}

function gravityBounceY(
  t: number,
  top: number,
  floor: number,
  period: number
): {y: number; impact: number; bounces: number} {
  const cycle = ((t % period) + period) % period;
  const u = (cycle / period) * 2 - 1; // -1 .. 1
  const heightNorm = Math.max(0, 1 - u * u);
  const y = floor - heightNorm * (floor - top);
  const distFloor = Math.abs(u) > 0.86 ? (Math.abs(u) - 0.86) / 0.14 : 0;
  return {y, impact: distFloor, bounces: Math.floor(Math.max(0, t) / period)};
}

function traceShape(
  ctx: CanvasRenderingContext2D,
  shape: BounceShapeId,
  r: number,
  elapsed: number,
  i: number
): void {
  ctx.beginPath();
  switch (shape) {
    case 'disc': {
      ctx.ellipse(0, 0, r * 1.15, r * 0.78, 0, 0, Math.PI * 2);
      return;
    }
    case 'sphere': {
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      return;
    }
    case 'diamond': {
      ctx.moveTo(0, -r * 1.12);
      ctx.lineTo(r * 0.92, 0);
      ctx.lineTo(0, r * 1.12);
      ctx.lineTo(-r * 0.92, 0);
      ctx.closePath();
      return;
    }
    case 'heart': {
      const s = r / 16;
      ctx.moveTo(0, 14 * s);
      ctx.bezierCurveTo(-18 * s, 2 * s, -20 * s, -12 * s, -9 * s, -14 * s);
      ctx.bezierCurveTo(-3 * s, -15 * s, 0, -9 * s, 0, -7 * s);
      ctx.bezierCurveTo(0, -9 * s, 3 * s, -15 * s, 9 * s, -14 * s);
      ctx.bezierCurveTo(20 * s, -12 * s, 18 * s, 2 * s, 0, 14 * s);
      ctx.closePath();
      return;
    }
    case 'star': {
      const spikes = 5;
      for (let k = 0; k < spikes * 2; k++) {
        const rad = k % 2 === 0 ? r * 1.08 : r * 0.46;
        const a = (k * Math.PI) / spikes - Math.PI / 2;
        if (k === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
        else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
      }
      ctx.closePath();
      return;
    }
    case 'burst': {
      const spikes = 8;
      for (let k = 0; k < spikes * 2; k++) {
        const rad = k % 2 === 0 ? r * 1.12 : r * 0.52;
        const a = (k * Math.PI) / spikes - Math.PI / 2;
        if (k === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
        else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
      }
      ctx.closePath();
      return;
    }
    case 'hex': {
      for (let k = 0; k < 6; k++) {
        const a = (k * Math.PI) / 3 - Math.PI / 6;
        const px = Math.cos(a) * r;
        const py = Math.sin(a) * r;
        if (k === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      return;
    }
    case 'triangle': {
      for (let k = 0; k < 3; k++) {
        const a = (k * Math.PI * 2) / 3 - Math.PI / 2;
        const px = Math.cos(a) * r * 1.1;
        const py = Math.sin(a) * r * 1.1;
        if (k === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      return;
    }
    case 'square': {
      const s = r * 0.92;
      const cr = r * 0.24;
      ctx.roundRect(-s, -s, s * 2, s * 2, cr);
      return;
    }
    case 'capsule': {
      ctx.roundRect(-r * 1.18, -r * 0.56, r * 2.36, r * 1.12, r * 0.56);
      return;
    }
    case 'ring': {
      ctx.arc(0, 0, r * 0.98, 0, Math.PI * 2);
      return;
    }
    case 'moon': {
      ctx.arc(0, 0, r * 0.98, Math.PI * 0.2, Math.PI * 1.8);
      ctx.arc(r * 0.36, 0, r * 0.72, Math.PI * 1.65, Math.PI * 0.35, true);
      ctx.closePath();
      return;
    }
    case 'clover': {
      for (let k = 0; k < 4; k++) {
        const a = (k * Math.PI) / 2;
        ctx.moveTo(Math.cos(a) * r * 0.44 + r * 0.44, Math.sin(a) * r * 0.44);
        ctx.arc(Math.cos(a) * r * 0.44, Math.sin(a) * r * 0.44, r * 0.44, 0, Math.PI * 2);
      }
      return;
    }
    case 'bolt': {
      ctx.moveTo(r * 0.12, -r * 1.15);
      ctx.lineTo(-r * 0.65, r * 0.1);
      ctx.lineTo(-r * 0.04, r * 0.1);
      ctx.lineTo(-r * 0.22, r * 1.15);
      ctx.lineTo(r * 0.65, -r * 0.18);
      ctx.lineTo(r * 0.06, -r * 0.18);
      ctx.closePath();
      return;
    }
    case 'cloud': {
      ctx.arc(-r * 0.48, r * 0.16, r * 0.42, Math.PI * 0.5, Math.PI * 1.5);
      ctx.arc(0, -r * 0.18, r * 0.52, Math.PI * 1.0, Math.PI * 1.9);
      ctx.arc(r * 0.5, r * 0.14, r * 0.4, Math.PI * 1.5, Math.PI * 0.5);
      ctx.closePath();
      return;
    }
    case 'butterfly': {
      const flap = 0.48 + 0.52 * Math.abs(Math.sin(elapsed * 5.2 + i));
      ctx.ellipse(-r * 0.52 * flap, -r * 0.22, r * 0.55 * flap, r * 0.36, -0.35, 0, Math.PI * 2);
      ctx.ellipse(r * 0.52 * flap, -r * 0.22, r * 0.55 * flap, r * 0.36, 0.35, 0, Math.PI * 2);
      ctx.ellipse(-r * 0.36 * flap, r * 0.32, r * 0.36 * flap, r * 0.28, 0.35, 0, Math.PI * 2);
      ctx.ellipse(r * 0.36 * flap, r * 0.32, r * 0.36 * flap, r * 0.28, -0.35, 0, Math.PI * 2);
      return;
    }
    case 'flower': {
      for (let k = 0; k < 6; k++) {
        const a = (k * Math.PI) / 3;
        ctx.moveTo(Math.cos(a) * r * 0.52 + r * 0.34, Math.sin(a) * r * 0.52);
        ctx.arc(Math.cos(a) * r * 0.52, Math.sin(a) * r * 0.52, r * 0.34, 0, Math.PI * 2);
      }
      return;
    }
    case 'kite': {
      ctx.moveTo(0, -r * 1.15);
      ctx.lineTo(r * 0.85, -r * 0.15);
      ctx.lineTo(0, r * 1.15);
      ctx.lineTo(-r * 0.85, -r * 0.15);
      ctx.closePath();
      return;
    }
    case 'leaf': {
      ctx.moveTo(0, -r * 1.1);
      ctx.quadraticCurveTo(r * 1.05, -r * 0.2, 0, r * 1.05);
      ctx.quadraticCurveTo(-r * 1.05, -r * 0.2, 0, -r * 1.1);
      ctx.closePath();
      return;
    }
    case 'crown': {
      ctx.moveTo(-r * 0.92, r * 0.62);
      ctx.lineTo(-r * 0.98, -r * 0.48);
      ctx.lineTo(-r * 0.4, r * 0.05);
      ctx.lineTo(0, -r * 0.82);
      ctx.lineTo(r * 0.4, r * 0.05);
      ctx.lineTo(r * 0.98, -r * 0.48);
      ctx.lineTo(r * 0.92, r * 0.62);
      ctx.closePath();
      return;
    }
  }
}

export function renderExtraBounceScreensaverScene(
  ctx: CanvasRenderingContext2D,
  styleId: ExtraBounceStyleId,
  width: number,
  height: number,
  elapsed: number
): void {
  const spec = SPEC_MAP.get(styleId);
  if (!spec) return;

  const {palette, shape, motion, count, speedMul, spinMul, backdropKind, seed} = spec;

  // Gradient backdrop
  const bg = ctx.createLinearGradient(0, 0, width, height);
  bg.addColorStop(0, palette.bg0);
  bg.addColorStop(1, palette.bg1);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Subtle decorative backdrop layer
  if (backdropKind === 1) {
    ctx.fillStyle = 'rgba(255,255,255,0.14)';
    for (let d = 0; d < 28; d++) {
      const dx = hash01(seed + d * 13) * width;
      const dy = hash01(seed + d * 29) * height;
      const dr = 1 + hash01(seed + d * 41) * 1.8;
      ctx.globalAlpha = 0.08 + 0.14 * (0.5 + 0.5 * Math.sin(elapsed * 1.4 + d));
      ctx.beginPath();
      ctx.arc(dx, dy, dr, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  } else if (backdropKind === 2) {
    ctx.strokeStyle = palette.colors[0];
    ctx.globalAlpha = 0.07;
    ctx.lineWidth = 1;
    const step = Math.max(48, Math.round(Math.min(width, height) / 11));
    ctx.beginPath();
    for (let x = 0; x <= width; x += step) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
    }
    for (let y = 0; y <= height; y += step) {
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
    }
    ctx.stroke();
    ctx.globalAlpha = 1;
  } else if (backdropKind === 3) {
    const glow = ctx.createRadialGradient(
      width * 0.5,
      height * 0.5,
      0,
      width * 0.5,
      height * 0.5,
      Math.max(width, height) * 0.58
    );
    glow.addColorStop(0, `${palette.colors[1]}28`);
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, width, height);
  }

  const baseRadius = Math.max(
    24,
    Math.min(width, height) * (count === 1 ? 0.115 : count <= 4 ? 0.068 : 0.05)
  );

  const getPosAt = (
    itemIdx: number,
    tSec: number,
    r: number
  ): {x: number; y: number; impact: number; bounces: number} => {
    const pad = r * 1.15;
    const minX = pad;
    const maxX = Math.max(pad + 1, width - pad);
    const minY = pad;
    const maxY = Math.max(pad + 1, height - pad);

    const h1 = hash01(seed + itemIdx * 97 + 1);
    const h2 = hash01(seed + itemIdx * 131 + 2);
    const vx = (115 + h1 * 125) * speedMul;
    const vy = (95 + h2 * 115) * speedMul;
    const px = pingPong(tSec * vx + h1 * (maxX - minX) * 2, minX, maxX);

    if (motion === 'gravity' || motion === 'elastic') {
      const period = Math.max(1.2, 2.5 - h2 * 0.9) / speedMul;
      const py = gravityBounceY(tSec + h2 * period, minY, maxY, period);
      return {
        x: px.pos,
        y: py.y,
        impact: Math.max(px.impact * 0.65, py.impact),
        bounces: px.bounces + py.bounces,
      };
    }

    const py = pingPong(tSec * vy + h2 * (maxY - minY) * 2, minY, maxY);
    if (motion === 'swirl') {
      const swirlR = r * 0.6;
      return {
        x: Math.max(minX, Math.min(maxX, px.pos + Math.cos(tSec * 2.2 + itemIdx) * swirlR)),
        y: Math.max(minY, Math.min(maxY, py.pos + Math.sin(tSec * 2.2 + itemIdx) * swirlR)),
        impact: Math.max(px.impact, py.impact),
        bounces: px.bounces + py.bounces,
      };
    }

    return {
      x: px.pos,
      y: py.pos,
      impact: Math.max(px.impact, py.impact),
      bounces: px.bounces + py.bounces,
    };
  };

  for (let i = 0; i < count; i++) {
    const r = baseRadius * (0.85 + hash01(seed + i * 53) * 0.32);

    // Ribbon echo trail for echo mode (and subtle trail for solo hero bouncers)
    const trailCount = motion === 'echo' ? 7 : count === 1 ? 4 : 2;
    for (let tr = trailCount; tr >= 1; tr--) {
      const past = getPosAt(i, elapsed - tr * 0.048, r);
      const color = palette.colors[(i + past.bounces) % palette.colors.length];
      ctx.save();
      ctx.translate(past.x, past.y);
      ctx.rotate((elapsed - tr * 0.048) * spinMul + i * 0.9);
      const ts = 1 - tr / (trailCount + 2.5);
      ctx.scale(ts, ts);
      ctx.globalAlpha = (motion === 'echo' ? 0.34 : 0.16) * (1 - tr / (trailCount + 1));
      traceShape(ctx, shape, r, elapsed - tr * 0.048, i);
      if (shape === 'ring') {
        ctx.strokeStyle = color;
        ctx.lineWidth = Math.max(4, r * 0.22);
        ctx.stroke();
      } else {
        ctx.fillStyle = color;
        ctx.fill();
      }
      ctx.restore();
    }

    const curr = getPosAt(i, elapsed, r);
    const mainColor = palette.colors[(i + curr.bounces) % palette.colors.length];
    const altColor = palette.colors[(i + curr.bounces + 1) % palette.colors.length];

    // Squash & stretch on wall/floor impact
    const squash =
      motion === 'elastic' || motion === 'gravity'
        ? curr.impact * 0.26
        : curr.impact * 0.14;
    const scaleX = 1 + squash;
    const scaleY = Math.max(0.66, 1 - squash * 0.85);

    ctx.save();
    ctx.translate(curr.x, curr.y);
    ctx.rotate(elapsed * spinMul + i * 0.9);
    ctx.scale(scaleX, scaleY);

    ctx.shadowColor = mainColor;
    ctx.shadowBlur = Math.round(r * (0.4 + curr.impact * 0.45));

    traceShape(ctx, shape, r, elapsed, i);
    if (shape === 'ring') {
      ctx.strokeStyle = mainColor;
      ctx.lineWidth = Math.max(5, r * 0.26);
      ctx.stroke();
    } else {
      const grad = ctx.createRadialGradient(-r * 0.28, -r * 0.28, r * 0.08, 0, 0, r * 1.15);
      grad.addColorStop(0, '#FFFFFF');
      grad.addColorStop(0.28, altColor);
      grad.addColorStop(1, mainColor);
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.lineWidth = Math.max(1.5, r * 0.06);
      ctx.strokeStyle = 'rgba(255,255,255,0.42)';
      ctx.stroke();
    }

    // Extra iconic detail for discs & flowers
    if (shape === 'disc') {
      ctx.shadowBlur = 0;
      ctx.fillStyle = palette.bg0;
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 0.26, r * 0.18, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (shape === 'flower') {
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#FEF08A';
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.26, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }
}
