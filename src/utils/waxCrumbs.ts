import {
  CrayonColor,
  CrayonCrumbLevel,
  CrayonTipMode,
  CrayonWaxFormula,
  sampleRainbowRgbAtPhase,
} from '../data/crayons64';
import {getPaperToothMap} from './paperTexture';

const TILE_MASK = 511;
const TILE_SIZE = 512;

export interface WaxCrumbParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  z: number;
  vz: number;
  rot: number;
  vrot: number;
  size: number;
  kind: 'crumb' | 'flake';
  rgb: [number, number, number];
  alpha: number;
  seed: number;
  settled: boolean;
}

export interface SpawnCrumbsParams {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  crayon: CrayonColor;
  tipMode: CrayonTipMode;
  pressure: number;
  speedFactor?: number;
  sizeScale?: number;
  deterministicSeed?: number;
  crumbLevel?: CrayonCrumbLevel;
  formula?: CrayonWaxFormula;
  strokePhase?: number;
}

function hashFloat(a: number, b: number, c: number): number {
  let n =
    Math.imul(a | 0, 1597334677) ^
    Math.imul(b | 0, 3812015801) ^
    Math.imul(c | 0, 2654435761);
  n = Math.imul(n ^ (n >>> 15), 2246822519);
  return ((n ^ (n >>> 13)) >>> 0) / 4294967295;
}

function adjustChannel(c: number, delta: number): number {
  return Math.max(0, Math.min(255, Math.round(c + delta)));
}

/**
 * Generates wax crumbs & curled wax flakes when drawing with high pressure.
 * High pressure against rough paper tooth shears off tiny irregular wax lumps
 * and curled ribbons that scatter outward across the paper surface.
 */
export function spawnWaxCrumbsForSegment(
  params: SpawnCrumbsParams
): WaxCrumbParticle[] {
  const {
    x0,
    y0,
    x1,
    y1,
    crayon,
    tipMode,
    pressure,
    speedFactor = 0.25,
    sizeScale = 1,
    deterministicSeed = 0,
    crumbLevel = 'natural',
    formula = 'classic',
    strokePhase = 0,
  } = params;

  if (crumbLevel === 'none') return [];

  const clampedSpeed = Math.max(0, Math.min(1, speedFactor));
  // Effective hand pressure combines pointer/slider pressure with slow-drag wax load
  const effectivePressure = Math.max(
    0.01,
    Math.min(8.0, pressure * (1.06 - clampedSpeed * 0.42))
  );

  // Shedding begins noticeably at firmer/high pressure (or earlier when Extra crumbs enabled)
  const thresholdPressure = crumbLevel === 'extra' ? 0.5 : 0.66;
  if (effectivePressure < thresholdPressure) return [];

  const excess = (effectivePressure - thresholdPressure) / 0.34;
  const dx = x1 - x0;
  const dy = y1 - y0;
  const dist = Math.hypot(dx, dy);
  const invDist = dist > 0.001 ? 1 / dist : 0;
  const dirX = dist > 0.001 ? dx * invDist : 1;
  const dirY = dist > 0.001 ? dy * invDist : 0;
  const perpX = -dirY;
  const perpY = dirX;

  const toothMap = getPaperToothMap();
  const mx = Math.round((x0 + x1) * 0.5);
  const my = Math.round((y0 + y1) * 0.5);
  const tooth = toothMap[(my & TILE_MASK) * TILE_SIZE + (mx & TILE_MASK)] ?? 0.5;

  // Rough paper tooth + tip geometry + excess pressure + formula + crumb level
  const tipMultiplier =
    tipMode === 'sharp' ? 1.25 : tipMode === 'classic' ? 1.0 : 0.8;
  const crumbLevelMult = crumbLevel === 'extra' ? 1.85 : 1.0;
  const formulaCrumbMult =
    formula === 'soft'
      ? 1.15
      : formula === 'dry'
        ? 0.72
        : formula === 'glaze'
          ? 0.45
          : 1.0;
  const expectedCount =
    Math.max(0.25, dist * 0.085) *
    (0.35 + excess * excess * 1.9) *
    (0.65 + tooth * 0.7) *
    tipMultiplier *
    crumbLevelMult *
    formulaCrumbMult;

  const baseSeed =
    ((mx * 73856093) ^ (my * 19349663) ^ (deterministicSeed * 83492791)) | 0;
  const roll = hashFloat(baseSeed, 17, 31);
  const maxParticles = crumbLevel === 'extra' ? 16 : 11;
  const count = Math.min(
    maxParticles,
    Math.floor(expectedCount) + (roll < expectedCount - Math.floor(expectedCount) ? 1 : 0)
  );
  if (count <= 0) return [];

  const spreadRadius =
    (tipMode === 'sharp' ? 4.5 : tipMode === 'classic' ? 9.5 : 17) *
    Math.max(0.18, Math.min(8.0, sizeScale));

  const particles: WaxCrumbParticle[] = [];
  for (let i = 0; i < count; i++) {
    const r0 = hashFloat(baseSeed, i * 11 + 1, 7);
    const r1 = hashFloat(baseSeed, i * 13 + 3, 19);
    const r2 = hashFloat(baseSeed, i * 17 + 5, 43);
    const r3 = hashFloat(baseSeed, i * 23 + 9, 61);
    const r4 = hashFloat(baseSeed, i * 29 + 11, 89);

    const t = r0;
    const sideSign = r1 < 0.5 ? -1 : 1;
    const edgeOffset = sideSign * (spreadRadius * (0.45 + r2 * 0.75));
    const sx = x0 + dx * t + perpX * edgeOffset;
    const sy = y0 + dy * t + perpY * edgeOffset;

    // Scatter velocity: predominantly sideways off the wax bead + slight forward momentum
    const speedMag = (0.7 + excess * 2.3) * (0.55 + r3 * 0.95);
    const forwardBias = (0.25 + r4 * 0.55) * (0.4 + clampedSpeed * 0.8);
    const lateralBias = sideSign * (0.85 + r2 * 0.9);
    const vx =
      dirX * forwardBias * speedMag +
      perpX * lateralBias * speedMag +
      (r0 - 0.5) * 0.6;
    const vy =
      dirY * forwardBias * speedMag +
      perpY * lateralBias * speedMag +
      (r1 - 0.5) * 0.6;

    const isFlake =
      formula === 'dry'
        ? r3 > 0.3
        : tipMode === 'sharp'
          ? r3 > 0.36
          : tipMode === 'side'
            ? r3 > 0.52
            : r3 > 0.48;

    const formulaSizeMult = formula === 'soft' ? 1.18 : formula === 'dry' ? 0.88 : 1;
    const particleSizeScale =
      (0.76 + Math.min(8.0, sizeScale) * 0.16) * formulaSizeMult;
    const size = (isFlake
      ? 1.9 + excess * 1.9 + r4 * 1.4
      : 1.2 + excess * 1.5 + r2 * 1.2) * particleSizeScale;

    const particleRgb =
      crayon.rainbowStops && crayon.rainbowStops.length >= 2
        ? sampleRainbowRgbAtPhase(
            crayon,
            (strokePhase + r0 * dist) / 240 + r2 * 0.14
          )
        : crayon.rgb;

    particles.push({
      x: sx,
      y: sy,
      vx,
      vy,
      z: 0.8 + r2 * 2.8,
      vz: 0.45 + r4 * 1.15,
      rot: r0 * Math.PI * 2,
      vrot: (r1 - 0.5) * 0.38,
      size,
      kind: isFlake ? 'flake' : 'crumb',
      rgb: particleRgb,
      alpha: 0.76 + r4 * 0.2,
      seed: Math.floor(r2 * 10000),
      settled: false,
    });
  }

  return particles;
}

/**
 * Advances a particle by one animation tick (~16.6ms).
 * Returns true if the particle settled during this step.
 */
export function stepWaxCrumbParticle(p: WaxCrumbParticle): boolean {
  if (p.settled) return false;

  p.x += p.vx;
  p.y += p.vy;
  p.rot += p.vrot;

  // Vertical hop & micro-bounce on paper tooth
  p.vz -= 0.22;
  p.z += p.vz;

  if (p.z <= 0) {
    p.z = 0;
    if (Math.abs(p.vz) > 0.42) {
      p.vz = -p.vz * 0.32;
      p.vx *= 0.78;
      p.vy *= 0.78;
    } else {
      p.vz = 0;
    }
    // High surface friction on paper fibers once touching down
    p.vx *= 0.74;
    p.vy *= 0.74;
    p.vrot *= 0.7;
  } else {
    // Light air drag while hopping
    p.vx *= 0.94;
    p.vy *= 0.94;
    p.vrot *= 0.94;
  }

  const speed2 = p.vx * p.vx + p.vy * p.vy;
  if (p.z === 0 && speed2 < 0.015 && Math.abs(p.vz) < 0.05) {
    p.vx = 0;
    p.vy = 0;
    p.vrot = 0;
    p.settled = true;
    return true;
  }

  return false;
}

/**
 * Fast-forwards a newly spawned crumb to its resting position (used for deterministic video replay).
 */
export function settleWaxCrumbImmediately(p: WaxCrumbParticle): void {
  for (let i = 0; i < 24 && !p.settled; i++) {
    stepWaxCrumbParticle(p);
  }
  p.settled = true;
}

/**
 * Draws a single 3D-shaded wax crumb or curled wax flake onto a 2D canvas context.
 */
export function drawWaxCrumb(
  ctx: CanvasRenderingContext2D,
  p: WaxCrumbParticle
): void {
  const [r, g, b] = p.rgb;
  const hiR = adjustChannel(r, 46);
  const hiG = adjustChannel(g, 46);
  const hiB = adjustChannel(b, 46);
  const loR = adjustChannel(r, -42);
  const loG = adjustChannel(g, -42);
  const loB = adjustChannel(b, -42);

  const shadowOffset = p.settled ? 0.65 : 0.65 + p.z * 0.45;
  const scale = p.settled ? 1 : 1 + p.z * 0.035;

  ctx.save();
  // Contact shadow on paper sheet
  ctx.translate(p.x + shadowOffset, p.y + shadowOffset * 1.15);
  ctx.rotate(p.rot);
  ctx.scale(scale, scale);
  ctx.globalAlpha = p.settled ? p.alpha * 0.22 : p.alpha * 0.16;
  ctx.fillStyle = '#18120A';
  traceCrumbShape(ctx, p);
  ctx.fill();
  ctx.restore();

  // Wax crumb / flake body
  ctx.save();
  ctx.translate(p.x, p.y - p.z * 0.4);
  ctx.rotate(p.rot);
  ctx.scale(scale, scale);
  ctx.globalAlpha = p.alpha;

  traceCrumbShape(ctx, p);
  ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
  ctx.fill();

  // Subtle dark underside rim
  ctx.lineWidth = 0.55;
  ctx.strokeStyle = `rgba(${loR}, ${loG}, ${loB}, 0.55)`;
  ctx.stroke();

  // Subtle top-left waxy sheen facet
  ctx.beginPath();
  if (p.kind === 'flake') {
    const s = p.size;
    ctx.moveTo(-s * 0.72, -s * 0.12);
    ctx.quadraticCurveTo(0, -s * 0.42, s * 0.62, -s * 0.08);
    ctx.lineWidth = Math.max(0.55, s * 0.2);
    ctx.strokeStyle = `rgba(${hiR}, ${hiG}, ${hiB}, 0.58)`;
    ctx.stroke();
  } else {
    const s = p.size * 0.42;
    ctx.arc(-s * 0.25, -s * 0.25, Math.max(0.4, s * 0.48), 0, Math.PI * 2);
    ctx.fillStyle = `rgba(${hiR}, ${hiG}, ${hiB}, 0.45)`;
    ctx.fill();
  }

  ctx.restore();
}

function traceCrumbShape(
  ctx: CanvasRenderingContext2D,
  p: WaxCrumbParticle
): void {
  const s = p.size;
  ctx.beginPath();

  if (p.kind === 'flake') {
    // Curled crescent / wood-shaving-like wax ribbon
    const curl = 0.35 + (p.seed % 10) * 0.035;
    ctx.moveTo(-s, 0);
    ctx.quadraticCurveTo(0, -s * (0.62 + curl * 0.3), s, -s * 0.1);
    ctx.quadraticCurveTo(
      s * 0.25,
      s * (0.28 - curl * 0.15),
      -s * 0.85,
      s * 0.3
    );
    ctx.closePath();
  } else {
    // Irregular 6-vertex wax nugget
    const verts = 6;
    for (let i = 0; i < verts; i++) {
      const ang = (i / verts) * Math.PI * 2;
      const jitter = 0.65 + hashFloat(p.seed, i, 99) * 0.55;
      const rad = s * 0.52 * jitter;
      const vx = Math.cos(ang) * rad;
      const vy = Math.sin(ang) * rad * 0.84;
      if (i === 0) ctx.moveTo(vx, vy);
      else ctx.lineTo(vx, vy);
    }
    ctx.closePath();
  }
}
