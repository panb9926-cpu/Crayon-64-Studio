import {CrayonColor, sampleRainbowRgbAtPhase} from '../data/crayons64';

export type TrayShavingKind = 'crumb' | 'flake' | 'sharpener-curl';

export interface TrayShavingInput {
  kind: TrayShavingKind;
  hex: string;
  rgb: [number, number, number];
  size?: number;
  paperHex?: string;
  crayonName?: string;
  source?: 'canvas' | 'brush' | 'sharpener';
}

export interface TrayShavingParticle {
  id: string;
  kind: TrayShavingKind;
  x: number; // Normalized 0..1 along tray trough width
  y: number; // Normalized 0..1 along tray trough depth
  vy: number;
  vx: number;
  fallOffsetY: number; // Vertical drop animation in px above resting spot
  fallVy: number;
  rot: number;
  vrot: number;
  size: number;
  hex: string;
  rgb: [number, number, number];
  paperHex?: string;
  crayonName?: string;
  source: 'canvas' | 'brush' | 'sharpener';
  seed: number;
  scooped?: boolean;
  /** 0..1 flight arc progress from tray chute into keepsake jar mouth */
  jarFlight?: number;
  jarStartX?: number;
  jarStartY?: number;
}

export interface KeepsakeJarEntry {
  id: string;
  hex: string;
  rgb: [number, number, number];
  kind: TrayShavingKind;
  paperHex?: string;
  crayonName?: string;
  size: number;
  seed: number;
  angleDeg: number;
  xFrac: number; // 0..1 inside jar interior width
  collectedAt: number;
}

export interface KeepsakeJarState {
  entries: KeepsakeJarEntry[];
  totalSavedCount: number;
}

export const KEEPSAKE_JAR_CAPACITY = 160;
export const MAX_TRAY_PARTICLES = 180;

let nextShavingSeq = 1;

export function makeShavingId(prefix = 'shv'): string {
  nextShavingSeq += 1;
  return `${prefix}-${Date.now().toString(36)}-${nextShavingSeq.toString(36)}`;
}

export function rgbTupleToHex(rgb: [number, number, number]): string {
  const [r, g, b] = rgb;
  const toHex = (v: number) =>
    Math.max(0, Math.min(255, Math.round(v)))
      .toString(16)
      .padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

export function createSharpenerCurlBatch(
  crayon: CrayonColor,
  count = 11
): TrayShavingInput[] {
  const batch: TrayShavingInput[] = [];
  const wrapperColor = '#EBDCB9';
  for (let i = 0; i < count; i++) {
    const isCurl = i < Math.max(6, Math.floor(count * 0.72));
    const rgb =
      crayon.rainbowStops && crayon.rainbowStops.length >= 2
        ? sampleRainbowRgbAtPhase(crayon, i / Math.max(1, count - 1))
        : crayon.rgb;
    const hex = rgbTupleToHex(rgb);
    batch.push({
      kind: isCurl ? 'sharpener-curl' : i % 2 === 0 ? 'flake' : 'crumb',
      hex,
      rgb,
      size: isCurl ? 7.4 + Math.random() * 3.8 : 2.6 + Math.random() * 2.2,
      paperHex: isCurl ? wrapperColor : undefined,
      crayonName: crayon.name,
      source: 'sharpener',
    });
  }
  return batch;
}

export function hydrateTrayParticles(
  inputs: TrayShavingInput[],
  dropIndexOffset = 0
): TrayShavingParticle[] {
  return inputs.map((item, idx) => {
    const spreadX = 0.08 + Math.random() * 0.8;
    const spreadY = 0.22 + Math.random() * 0.58;
    const defaultSize =
      item.kind === 'sharpener-curl'
        ? 8.5
        : item.kind === 'flake'
          ? 4.2
          : 2.6;
    return {
      id: makeShavingId('tray'),
      kind: item.kind,
      x: spreadX,
      y: spreadY,
      vx: (Math.random() - 0.5) * 0.004,
      vy: (Math.random() - 0.5) * 0.008,
      fallOffsetY: -22 - ((dropIndexOffset + idx) % 5) * 7 - Math.random() * 14,
      fallVy: 0.4 + Math.random() * 0.9,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 0.16,
      size: item.size ?? defaultSize,
      hex: item.hex,
      rgb: item.rgb,
      paperHex: item.paperHex,
      crayonName: item.crayonName,
      source: item.source ?? 'canvas',
      seed: Math.floor(Math.random() * 100000),
    };
  });
}

export function toKeepsakeJarEntry(
  p: TrayShavingParticle,
  collectedAt = Date.now()
): KeepsakeJarEntry {
  return {
    id: makeShavingId('jar'),
    hex: p.hex,
    rgb: p.rgb,
    kind: p.kind,
    paperHex: p.paperHex,
    crayonName: p.crayonName,
    size: p.size,
    seed: p.seed,
    angleDeg: Math.round(((p.rot * 180) / Math.PI) % 360),
    xFrac: Math.max(0.08, Math.min(0.92, 0.14 + Math.random() * 0.72)),
    collectedAt,
  };
}

export function sanitizeKeepsakeJarState(raw: unknown): KeepsakeJarState {
  if (!raw || typeof raw !== 'object') {
    return {entries: [], totalSavedCount: 0};
  }
  const obj = raw as Partial<KeepsakeJarState>;
  const list = Array.isArray(obj.entries)
    ? obj.entries
        .filter(
          (item): item is KeepsakeJarEntry =>
            Boolean(item) &&
            typeof item.id === 'string' &&
            typeof item.hex === 'string' &&
            Array.isArray(item.rgb) &&
            item.rgb.length === 3
        )
        .slice(-KEEPSAKE_JAR_CAPACITY)
    : [];
  const totalSavedCount =
    typeof obj.totalSavedCount === 'number' &&
    Number.isFinite(obj.totalSavedCount)
      ? Math.max(list.length, Math.round(obj.totalSavedCount))
      : list.length;
  return {entries: list, totalSavedCount};
}

export interface JarColorSummary {
  name: string;
  hex: string;
  count: number;
}

export function summarizeJarColors(
  entries: KeepsakeJarEntry[],
  limit = 6
): JarColorSummary[] {
  const map = new Map<string, JarColorSummary>();
  for (const e of entries) {
    const key = e.crayonName || e.hex.toUpperCase();
    const existing = map.get(key);
    if (existing) {
      existing.count += 1;
    } else {
      map.set(key, {
        name: e.crayonName || e.hex.toUpperCase(),
        hex: e.hex,
        count: 1,
      });
    }
  }
  return Array.from(map.values())
    .sort((a, b) => b.count - a.count)
    .slice(0, limit);
}

function adjustChan(c: number, delta: number): number {
  return Math.max(0, Math.min(255, Math.round(c + delta)));
}

function hashF(a: number, b: number, c: number): number {
  let n =
    Math.imul(a | 0, 1597334677) ^
    Math.imul(b | 0, 3812015801) ^
    Math.imul(c | 0, 2654435761);
  n = Math.imul(n ^ (n >>> 15), 2246822519);
  return ((n ^ (n >>> 13)) >>> 0) / 4294967295;
}

/**
 * Renders an individual shaved wax crumb, flake, or curled pencil/crayon sharpener fan
 * onto a 2D canvas context with subtle 3D shadow and specular sheen.
 */
export function drawTrayShavingParticle(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  p: Pick<
    TrayShavingParticle,
    'kind' | 'rot' | 'size' | 'rgb' | 'paperHex' | 'seed'
  >,
  scale = 1
): void {
  const [r, g, b] = p.rgb;
  const hiR = adjustChan(r, 44);
  const hiG = adjustChan(g, 44);
  const hiB = adjustChan(b, 44);
  const loR = adjustChan(r, -42);
  const loG = adjustChan(g, -42);
  const loB = adjustChan(b, -42);

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(p.rot);
  ctx.scale(scale, scale);

  if (p.kind === 'sharpener-curl') {
    const s = p.size;
    // Contact shadow on tray felt/wood
    ctx.save();
    ctx.translate(1.4, 2.0);
    ctx.beginPath();
    ctx.moveTo(-s * 0.95, s * 0.25);
    ctx.quadraticCurveTo(0, -s * 0.92, s * 0.95, s * 0.25);
    ctx.quadraticCurveTo(0, s * 0.08, -s * 0.95, s * 0.25);
    ctx.closePath();
    ctx.fillStyle = 'rgba(26, 20, 12, 0.19)';
    ctx.fill();
    ctx.restore();

    // Outer kraft paper / wood-chip collar scalloped arc
    ctx.beginPath();
    ctx.moveTo(-s * 0.95, s * 0.24);
    const scallops = 6;
    for (let i = 0; i <= scallops; i++) {
      const t = i / scallops;
      const ang = Math.PI + t * Math.PI;
      const jitter = 0.92 + hashF(p.seed, i, 13) * 0.16;
      const px = Math.cos(ang) * s * 0.96 * jitter;
      const py = Math.sin(ang) * s * 0.78 * jitter + s * 0.24;
      if (i === 0) ctx.lineTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.quadraticCurveTo(0, s * 0.02, -s * 0.95, s * 0.24);
    ctx.closePath();
    ctx.fillStyle = p.paperHex ?? '#EBDCB9';
    ctx.fill();
    ctx.lineWidth = 0.75;
    ctx.strokeStyle = 'rgba(130, 108, 72, 0.55)';
    ctx.stroke();

    // Inner curled wax pigment cone ribbon
    ctx.beginPath();
    ctx.moveTo(-s * 0.68, s * 0.14);
    ctx.quadraticCurveTo(0, -s * 0.62, s * 0.68, s * 0.14);
    ctx.quadraticCurveTo(0, s * 0.34, -s * 0.68, s * 0.14);
    ctx.closePath();
    ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
    ctx.fill();
    ctx.lineWidth = 0.6;
    ctx.strokeStyle = `rgba(${loR}, ${loG}, ${loB}, 0.62)`;
    ctx.stroke();

    // Crisp spiral highlight edge
    ctx.beginPath();
    ctx.moveTo(-s * 0.52, s * 0.05);
    ctx.quadraticCurveTo(0, -s * 0.42, s * 0.52, s * 0.05);
    ctx.lineWidth = Math.max(0.7, s * 0.13);
    ctx.strokeStyle = `rgba(${hiR}, ${hiG}, ${hiB}, 0.65)`;
    ctx.stroke();
  } else if (p.kind === 'flake') {
    const s = p.size * 1.15;
    ctx.save();
    ctx.translate(1, 1.3);
    ctx.beginPath();
    ctx.moveTo(-s, 0);
    ctx.quadraticCurveTo(0, -s * 0.72, s, -s * 0.08);
    ctx.quadraticCurveTo(s * 0.2, s * 0.24, -s * 0.85, s * 0.28);
    ctx.closePath();
    ctx.fillStyle = 'rgba(26, 20, 12, 0.18)';
    ctx.fill();
    ctx.restore();

    ctx.beginPath();
    ctx.moveTo(-s, 0);
    ctx.quadraticCurveTo(0, -s * 0.72, s, -s * 0.08);
    ctx.quadraticCurveTo(s * 0.2, s * 0.24, -s * 0.85, s * 0.28);
    ctx.closePath();
    ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
    ctx.fill();
    ctx.lineWidth = 0.6;
    ctx.strokeStyle = `rgba(${loR}, ${loG}, ${loB}, 0.55)`;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(-s * 0.65, -s * 0.1);
    ctx.quadraticCurveTo(0, -s * 0.45, s * 0.6, -s * 0.08);
    ctx.lineWidth = Math.max(0.6, s * 0.18);
    ctx.strokeStyle = `rgba(${hiR}, ${hiG}, ${hiB}, 0.55)`;
    ctx.stroke();
  } else {
    const s = p.size * 1.18;
    const drawNugget = (dx: number, dy: number) => {
      ctx.beginPath();
      const verts = 6;
      for (let i = 0; i < verts; i++) {
        const ang = (i / verts) * Math.PI * 2;
        const rad = s * 0.58 * (0.68 + hashF(p.seed, i, 71) * 0.5);
        const vx = dx + Math.cos(ang) * rad;
        const vy = dy + Math.sin(ang) * rad * 0.85;
        if (i === 0) ctx.moveTo(vx, vy);
        else ctx.lineTo(vx, vy);
      }
      ctx.closePath();
    };
    drawNugget(0.9, 1.1);
    ctx.fillStyle = 'rgba(24, 18, 10, 0.18)';
    ctx.fill();

    drawNugget(0, 0);
    ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
    ctx.fill();
    ctx.lineWidth = 0.55;
    ctx.strokeStyle = `rgba(${loR}, ${loG}, ${loB}, 0.55)`;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(-s * 0.16, -s * 0.16, Math.max(0.5, s * 0.2), 0, Math.PI * 2);
    ctx.fillStyle = `rgba(${hiR}, ${hiG}, ${hiB}, 0.5)`;
    ctx.fill();
  }

  ctx.restore();
}
