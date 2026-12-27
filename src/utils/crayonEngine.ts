import {
  CrayonColor,
  CrayonGlitterFinish,
  CrayonTipMode,
  CrayonWaxFormula,
  sampleRainbowRgbAtPhase,
} from '../data/crayons64';
import {getPaperToothMap} from './paperTexture';
import {sampleGradientRgb} from './gradientConfig';

const TILE_MASK = 511;
const TILE_SIZE = 512;

export interface StrokeParams {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  crayon: CrayonColor;
  tipMode: CrayonTipMode;
  pressure: number; // 0.01 .. 8.0
  wear: number; // 0 (brand new sharp) .. 1 (worn flat)
  peel?: number; // 0 (full wrapper) .. 0.85 (peeled back)
  speedFactor?: number; // 0 (slow/heavy) .. 1 (fast/light sweep)
  sizeScale?: number; // 0.18 .. 8.0
  formula?: CrayonWaxFormula;
  waxOpacity?: number; // 0.35 .. 1.0
  grainContrast?: number; // 0.4 .. 1.6
  glossiness?: number; // 0.0 (matte) .. 1.0 (high gloss sheen)
  tiltAngleDeg?: number; // -60 .. +60
  strokePhase?: number; // Cumulative stroke distance in px for multi-color rainbow wax
  stencilMask?: Uint8Array | null; // Optional canvas-sized 0..255 cutout alpha mask
  glitterFinish?: CrayonGlitterFinish;
  glitterDensity?: number; // 0.2 .. 1.0
  gradientStops?: string[];
  gradientAxis?: 'stroke' | 'x' | 'y';
  gradientCyclePx?: number;
}

const GOLD_FLAKES: Array<[number, number, number]> = [
  [255, 248, 204],
  [255, 222, 89],
  [245, 184, 46],
  [224, 152, 24],
  [255, 255, 240],
];

const SILVER_FLAKES: Array<[number, number, number]> = [
  [255, 255, 255],
  [234, 240, 248],
  [202, 214, 228],
  [168, 184, 204],
  [244, 248, 255],
];

const HOLO_FLAKES: Array<[number, number, number]> = [
  [255, 255, 255],
  [255, 105, 212],
  [74, 244, 255],
  [255, 232, 77],
  [178, 124, 255],
  [94, 255, 174],
];

function blendGlitterPixel(
  data: Uint8ClampedArray,
  idx: number,
  r: number,
  g: number,
  b: number,
  alpha: number
): void {
  const a = Math.max(0, Math.min(1, alpha));
  const oldA = data[idx + 3] / 255;
  const outA = Math.min(1, a + oldA * (1 - a * 0.6));
  if (oldA < 0.01) {
    data[idx] = r;
    data[idx + 1] = g;
    data[idx + 2] = b;
    data[idx + 3] = Math.round(outA * 255);
  } else {
    const k = Math.min(1, a * 1.15);
    data[idx] = Math.round(data[idx] + (r - data[idx]) * k);
    data[idx + 1] = Math.round(data[idx + 1] + (g - data[idx + 1]) * k);
    data[idx + 2] = Math.round(data[idx + 2] + (b - data[idx + 2]) * k);
    data[idx + 3] = Math.round(outA * 255);
  }
}

function pickGlitterRgb(
  finish: CrayonGlitterFinish,
  baseRgb: [number, number, number],
  seed: number
): [number, number, number] {
  if (finish === 'gold') {
    return GOLD_FLAKES[Math.abs(seed) % GOLD_FLAKES.length];
  }
  if (finish === 'silver') {
    return SILVER_FLAKES[Math.abs(seed) % SILVER_FLAKES.length];
  }
  if (finish === 'holo') {
    return HOLO_FLAKES[Math.abs(seed) % HOLO_FLAKES.length];
  }
  // 'match': bright metallic shimmer derived from the active crayon color
  const roll = fastNoise(seed, seed * 7 + 13);
  if (roll > 0.78) return [255, 255, 255];
  const boost = roll > 0.42 ? 0.68 : 0.34;
  return [
    Math.min(255, Math.round(baseRgb[0] + (255 - baseRgb[0]) * boost)),
    Math.min(255, Math.round(baseRgb[1] + (255 - baseRgb[1]) * boost)),
    Math.min(255, Math.round(baseRgb[2] + (255 - baseRgb[2]) * boost)),
  ];
}

/**
 * Draws a crisp sparkling glitter flake (diamond micro-flake or tiny 4-point
 * star glint) directly into an ImageData region buffer.
 */
export function stampGlitterFlakeInBuffer(
  data: Uint8ClampedArray,
  bufW: number,
  bufH: number,
  minX: number,
  minY: number,
  canvasX: number,
  canvasY: number,
  finish: CrayonGlitterFinish,
  baseRgb: [number, number, number],
  seed: number,
  isStarGlint: boolean,
  alphaScale = 1
): void {
  const px = Math.round(canvasX);
  const py = Math.round(canvasY);
  const lx = px - minX;
  const ly = py - minY;
  if (lx < 2 || lx >= bufW - 2 || ly < 2 || ly >= bufH - 2) return;

  const [r, g, b] = pickGlitterRgb(finish, baseRgb, seed);
  // Subtle dark foil edge on gold/silver/match so sparkles read on bright white paper too
  const shadowR = Math.max(0, Math.round(r * 0.46));
  const shadowG = Math.max(0, Math.round(g * 0.42));
  const shadowB = Math.max(0, Math.round(b * 0.42));
  const put = (ox: number, oy: number, rr: number, gg: number, bb: number, a: number) => {
    const idx = ((ly + oy) * bufW + (lx + ox)) * 4;
    blendGlitterPixel(data, idx, rr, gg, bb, a * alphaScale);
  };

  if (isStarGlint) {
    // 4-point sparkle star with bright white core
    put(1, 1, shadowR, shadowG, shadowB, 0.28);
    put(0, 0, 255, 255, 255, 0.98);
    put(-1, 0, r, g, b, 0.92);
    put(1, 0, r, g, b, 0.92);
    put(0, -1, r, g, b, 0.92);
    put(0, 1, r, g, b, 0.92);
    put(-2, 0, r, g, b, 0.48);
    put(2, 0, r, g, b, 0.48);
    put(0, -2, r, g, b, 0.48);
    put(0, 2, r, g, b, 0.48);
  } else {
    // Faceted 2x2 diamond foil flake
    put(1, 1, shadowR, shadowG, shadowB, 0.34);
    put(0, 0, r, g, b, 0.95);
    put(1, 0, Math.min(255, r + 24), Math.min(255, g + 24), Math.min(255, b + 24), 0.78);
    put(0, 1, r, g, b, 0.74);
  }
}

/**
 * Sprinkles sparkling wax glitter flakes across an ImageData bounding box on
 * pixels that contain sufficient wax coverage.
 */
export function sprinkleGlitterOverBuffer(
  data: Uint8ClampedArray,
  bufW: number,
  bufH: number,
  minX: number,
  minY: number,
  finish: CrayonGlitterFinish,
  density: number,
  baseRgb: [number, number, number],
  seedBase: number,
  maskData?: Uint8ClampedArray | null
): void {
  if (finish === 'none' || bufW < 5 || bufH < 5) return;
  const clampedDensity = Math.max(0.15, Math.min(1, density));
  // Spacing between candidate glitter cells scales cleanly with density
  const cell = Math.max(4, Math.round(13 - clampedDensity * 8));
  const chance = 0.24 + clampedDensity * 0.44;

  for (let cy = 2; cy < bufH - 2; cy += cell) {
    for (let cx = 2; cx < bufW - 2; cx += cell) {
      const n1 = fastNoise(minX + cx + seedBase * 3, minY + cy - seedBase * 5);
      if (n1 > chance) continue;
      const ox = Math.floor((fastNoise(cx * 17 + seedBase, cy * 11) - 0.5) * cell);
      const oy = Math.floor((fastNoise(cx * 13, cy * 23 + seedBase) - 0.5) * cell);
      const lx = cx + ox;
      const ly = cy + oy;
      if (lx < 2 || lx >= bufW - 2 || ly < 2 || ly >= bufH - 2) continue;

      const idx = (ly * bufW + lx) * 4;
      const waxAlpha = data[idx + 3];
      if (waxAlpha < 48) continue;
      if (maskData && maskData[idx + 3] < 40) continue;

      const nStar = fastNoise((minX + lx) * 29 + seedBase, (minY + ly) * 31);
      stampGlitterFlakeInBuffer(
        data,
        bufW,
        bufH,
        minX,
        minY,
        minX + lx,
        minY + ly,
        finish,
        baseRgb,
        ((minX + lx) * 73856093) ^ ((minY + ly) * 19349663) ^ seedBase,
        nStar > 0.72,
        Math.min(1, waxAlpha / 170)
      );
    }
  }
}

function fastNoise(x: number, y: number): number {
  let n = Math.imul(x, 1597334677) ^ Math.imul(y, 3812015801);
  n = Math.imul(n ^ (n >>> 15), 2246822519);
  return ((n ^ (n >>> 13)) >>> 0) / 4294967295;
}

/**
 * Stamps a wax crayon stroke segment onto the transparent waxCanvas,
 * modulated by the underlying paper tooth heightmap, directional wax striations,
 * wax formulation, opacity, grain contrast, and drawing speed / simulated pressure.
 */
export function drawWaxCrayonSegment(
  ctx: CanvasRenderingContext2D,
  params: StrokeParams
): void {
  const {
    x0,
    y0,
    x1,
    y1,
    crayon,
    tipMode,
    pressure,
    wear,
    peel = 0,
    speedFactor = 0.25,
    sizeScale = 1,
    formula = 'classic',
    waxOpacity = 1,
    grainContrast = 1,
    glossiness = 0,
    tiltAngleDeg = -36,
    strokePhase = 0,
    stencilMask = null,
    glitterFinish = 'none',
    glitterDensity = 0.65,
    gradientStops,
    gradientAxis = 'stroke',
    gradientCyclePx = 260,
  } = params;
  const hasGradient = Boolean(gradientStops && gradientStops.length >= 2);
  const clampedGloss = Math.max(0, Math.min(1, glossiness));
  const width = ctx.canvas.width;
  const height = ctx.canvas.height;
  const toothMap = getPaperToothMap();

  const dx = x1 - x0;
  const dy = y1 - y0;
  const dist = Math.hypot(dx, dy);
  const invDist = dist > 0.001 ? 1 / dist : 0;
  const dirX = dist > 0.001 ? dx * invDist : 1;
  const dirY = dist > 0.001 ? dy * invDist : 0;

  // Formula tuning profiles
  const formulaStrength =
    formula === 'soft'
      ? 1.24
      : formula === 'dry'
        ? 0.84
        : formula === 'glaze'
          ? 0.56
          : 1.0;
  const formulaToothExp =
    formula === 'soft'
      ? 0.78
      : formula === 'dry'
        ? 1.28
        : formula === 'glaze'
          ? 0.88
          : 1.0;
  const formulaThresholdScale =
    formula === 'soft'
      ? 0.8
      : formula === 'dry'
        ? 1.1
        : formula === 'glaze'
          ? 0.92
          : 1.0;
  const formulaMaxDeposit =
    formula === 'soft'
      ? 1.04
      : formula === 'dry'
        ? 0.92
        : formula === 'glaze'
          ? 0.76
          : 1.0;

  const clampedOpacity = Math.max(0.2, Math.min(1, waxOpacity));
  const clampedGrain = Math.max(0.35, Math.min(1.65, grainContrast));

  // Drawing speed simulates natural hand pressure & slight stroke taper
  const clampedSpeed = Math.max(0, Math.min(1, speedFactor));
  const simulatedPressure = Math.max(
    0.01,
    Math.min(8.0, pressure * (1.08 - clampedSpeed * 0.52))
  );
  const burnishBoost = Math.min(2.6, Math.max(0, simulatedPressure - 0.85));
  const pressureSpread =
    1 + Math.min(1.45, Math.max(0, simulatedPressure - 0.85) * 0.28);
  const speedScale =
    (1.04 - clampedSpeed * 0.18) *
    Math.max(0.06, Math.min(28.0, sizeScale)) *
    pressureSpread;

  const clampedPeel = Math.max(0, Math.min(0.85, peel));
  const sidePeelScale = tipMode === 'side' ? 1 + clampedPeel * 0.42 : 1;
  const unpeeledCover = Math.max(0, wear - clampedPeel);
  const wrapperDragFactor =
    unpeeledCover > 0.35 ? Math.max(0.62, 1 - (unpeeledCover - 0.35) * 0.55) : 1;

  // Determine tip geometry (soft-capped for mega/galaxy sizes to stay 60fps)
  const baseRadius = Math.min(
    145,
    (tipMode === 'sharp'
      ? 3.6 + wear * 3.2
      : tipMode === 'classic'
        ? 9.0 + wear * 3.5
        : 21) * speedScale
  );

  const rx =
    tipMode === 'side'
      ? Math.min(168, 24 * speedScale * sidePeelScale)
      : baseRadius;
  const ry =
    tipMode === 'side' ? Math.min(78, 7.8 * speedScale) : baseRadius;
  const clampedTilt = Math.max(-75, Math.min(75, tiltAngleDeg));
  const angle = tipMode === 'side' ? (clampedTilt * Math.PI) / 180 : 0;
  const cosA = Math.cos(-angle);
  const sinA = Math.sin(-angle);

  const margin = Math.ceil(Math.max(rx, ry)) + 3;
  const minX = Math.max(0, Math.floor(Math.min(x0, x1) - margin));
  const minY = Math.max(0, Math.floor(Math.min(y0, y1) - margin));
  const maxX = Math.min(width - 1, Math.ceil(Math.max(x0, x1) + margin));
  const maxY = Math.min(height - 1, Math.ceil(Math.max(y0, y1) + margin));

  const bw = maxX - minX + 1;
  const bh = maxY - minY + 1;
  if (bw <= 0 || bh <= 0) return;

  const img = ctx.getImageData(minX, minY, bw, bh);
  const data = img.data;

  const [baseR, baseG, baseB] = crayon.rgb;
  const isRainbow = Boolean(crayon.rainbowStops && crayon.rainbowStops.length >= 2);
  const crayonSeed = (baseR * 7 + baseG * 13 + baseB * 19) | 0;
  const stepDist =
    tipMode === 'side'
      ? Math.max(2.0, 3.2 * Math.max(0.25, Math.min(6.0, sizeScale)))
      : Math.max(0.5, baseRadius * 0.24);
  const steps = Math.max(1, Math.ceil(dist / stepDist));

  // Wax density multiplier per stamp driven by simulated pressure, formula, opacity & exposed wax
  const waxStrength =
    (tipMode === 'sharp'
      ? 0.68 * (simulatedPressure + burnishBoost * 0.25)
      : tipMode === 'classic'
        ? 0.48 * (simulatedPressure + burnishBoost * 0.28)
        : 0.26 * (simulatedPressure + burnishBoost * 0.32)) *
    wrapperDragFactor *
    formulaStrength *
    clampedOpacity;

  const invRx2 = 1 / (rx * rx);
  const invRy2 = 1 / (ry * ry);
  const maxDeposit = Math.min(
    0.98,
    (0.88 + burnishBoost * 0.16) *
      formulaMaxDeposit *
      (0.32 + clampedOpacity * 0.68)
  );
  const ridgeExponent = Math.max(
    0.45,
    (1.25 - burnishBoost * 0.65) * formulaToothExp * clampedGrain
  );
  const striationAmp = 0.3 * (0.55 + clampedGrain * 0.45);
  const striationBase = 1 - striationAmp * 0.6;

  for (let s = 0; s <= steps; s++) {
    const t = steps === 0 ? 0 : s / steps;
    const gradPos =
      gradientAxis === 'x'
        ? (x0 + dx * t) / Math.max(1, width)
        : gradientAxis === 'y'
          ? (y0 + dy * t) / Math.max(1, height)
          : (strokePhase + t * dist) / Math.max(80, gradientCyclePx);
    const [cr, cg, cb] = hasGradient && gradientStops
      ? sampleGradientRgb(gradientStops, gradPos, gradientAxis === 'stroke')
      : isRainbow
        ? sampleRainbowRgbAtPhase(crayon, (strokePhase + t * dist) / 240)
        : [baseR, baseG, baseB];
    // Subtle hand wobble / wax grain jitter
    const wobbleScale = formula === 'dry' ? 1.15 : formula === 'soft' ? 0.85 : 1;
    const jx =
      (fastNoise((x0 + s * 13) | 0, (y0 + s * 7) | 0) - 0.5) *
      (tipMode === 'sharp' ? 0.75 : 1.35) *
      wobbleScale;
    const jy =
      (fastNoise((x0 + s * 17) | 0, (y0 + s * 23) | 0) - 0.5) *
      (tipMode === 'sharp' ? 0.75 : 1.35) *
      wobbleScale;
    const cx = x0 + dx * t + jx;
    const cy = y0 + dy * t + jy;

    const pMinX = Math.max(minX, Math.floor(cx - margin));
    const pMaxX = Math.min(maxX, Math.ceil(cx + margin));
    const pMinY = Math.max(minY, Math.floor(cy - margin));
    const pMaxY = Math.min(maxY, Math.ceil(cy + margin));

    for (let py = pMinY; py <= pMaxY; py++) {
      const ty = (py & TILE_MASK) * TILE_SIZE;
      const ly = py - cy;
      const rowOffset = (py - minY) * bw;

      for (let px = pMinX; px <= pMaxX; px++) {
        const lx = px - cx;
        let normDist2: number;

        if (tipMode === 'side') {
          const rlx = lx * cosA - ly * sinA;
          const rly = lx * sinA + ly * cosA;
          normDist2 = rlx * rlx * invRx2 + rly * rly * invRy2;
        } else {
          normDist2 = (lx * lx + ly * ly) * invRx2;
        }

        if (normDist2 >= 1) continue;

        const normDist = Math.sqrt(normDist2);
        const radial = 1 - normDist;
        const tooth = toothMap[ty + (px & TILE_MASK)];
        const grit = fastNoise(px + s * 3, py - s * 5);

        // Directional wax striations parallel to stroke direction
        const perp = -lx * dirY + ly * dirX;
        const striation =
          striationBase + striationAmp * fastNoise(Math.round(perp * 1.45), crayonSeed);

        // Contrast-stretched paper ridge catch
        const ridgeProfile = Math.pow(tooth, ridgeExponent);
        const threshold =
          (1 - radial * (0.58 + simulatedPressure * 0.68)) *
          0.88 *
          formulaThresholdScale;
        let catchAmount =
          (ridgeProfile * 0.92 + grit * 0.14 * clampedGrain + burnishBoost * 0.22) *
            striation -
          threshold;

        // Subtle waxy crumble flecks near outer stroke edge at firmer pressure
        if (
          catchAmount <= 0 &&
          simulatedPressure > 0.56 &&
          normDist > 0.7 &&
          tooth > 0.72 &&
          grit > 0.8
        ) {
          catchAmount = (tooth - 0.62) * 0.58;
        }

        if (catchAmount <= 0) continue;

        let deposit = Math.min(
          maxDeposit,
          catchAmount * waxStrength * (tipMode === 'sharp' ? 1.55 : 1.38)
        );
        if (stencilMask) {
          const maskAlpha = stencilMask[py * width + px];
          if (maskAlpha <= 2) continue;
          deposit *= maskAlpha / 255;
        }
        if (deposit <= 0.012) continue;

        const idx = (rowOffset + (px - minX)) * 4;
        const oldA = data[idx + 3] / 255;

        // Directional waxy specular sheen on raised crown & ridges when glossiness > 0
        let pr = cr;
        let pg = cg;
        let pb = cb;
        if (clampedGloss > 0.01) {
          const lightOffset = (lx + ly) / Math.max(2, rx + ry);
          const crownBand = Math.max(
            0,
            1 - Math.abs(lightOffset + 0.28) * 3.1
          );
          const ridgeGloss =
            (0.35 + tooth * 0.65) *
            (0.55 + Math.min(1, simulatedPressure) * 0.45);
          const spec = Math.min(
            0.52,
            crownBand * ridgeGloss * clampedGloss * (0.28 + radial * 0.34)
          );
          if (spec > 0.01) {
            pr = Math.min(255, Math.round(cr + (255 - cr) * spec));
            pg = Math.min(255, Math.round(cg + (255 - cg) * spec));
            pb = Math.min(255, Math.round(cb + (255 - cb) * spec));
          }
        }

        if (oldA < 0.004) {
          data[idx] = pr;
          data[idx + 1] = pg;
          data[idx + 2] = pb;
          data[idx + 3] = Math.round(Math.min(1, deposit) * 255);
        } else {
          // Semi-translucent wax blending: glaze layers softly, classic/soft burnishes toward solid wax
          const glazeSoftener = formula === 'glaze' ? 0.85 : 0.7;
          const blend = deposit / (oldA + deposit * (glazeSoftener - burnishBoost * 0.15));
          const clampedBlend = Math.min(formula === 'glaze' ? 0.78 : 0.96, blend);
          data[idx] = Math.round(data[idx] + (pr - data[idx]) * clampedBlend);
          data[idx + 1] = Math.round(
            data[idx + 1] + (pg - data[idx + 1]) * clampedBlend
          );
          data[idx + 2] = Math.round(
            data[idx + 2] + (pb - data[idx + 2]) * clampedBlend
          );
          const alphaCap = formula === 'glaze' ? 0.88 : 1;
          const newA = Math.min(
            alphaCap,
            oldA + deposit * (1 - oldA * (0.6 - burnishBoost * 0.22))
          );
          data[idx + 3] = Math.round(newA * 255);
        }
      }
    }
  }

  if (glitterFinish !== 'none') {
    const clampedDensity = Math.max(0.15, Math.min(1, glitterDensity));
    const flakeBaseCount =
      tipMode === 'side'
        ? Math.max(2, Math.round((dist * 0.28 + 3) * clampedDensity))
        : tipMode === 'sharp'
          ? Math.max(1, Math.round((dist * 0.11 + 1) * clampedDensity))
          : Math.max(1, Math.round((dist * 0.18 + 2) * clampedDensity));
    const spreadR = Math.max(rx, ry) * 0.88;
    const phaseSeed = Math.round(strokePhase * 13 + x0 * 7 + y0 * 11);

    for (let f = 0; f < flakeBaseCount; f++) {
      const ft = flakeBaseCount === 1 ? 0.5 : f / (flakeBaseCount - 1);
      const jitterA = fastNoise(phaseSeed + f * 17, (y0 + f * 19) | 0) * Math.PI * 2;
      const jitterR =
        Math.sqrt(fastNoise(phaseSeed + f * 29, (x1 + f * 23) | 0)) * spreadR;
      const fx = Math.round(x0 + dx * ft + Math.cos(jitterA) * jitterR);
      const fy = Math.round(y0 + dy * ft + Math.sin(jitterA) * jitterR);
      if (fx < minX + 2 || fx > maxX - 2 || fy < minY + 2 || fy > maxY - 2) continue;

      if (stencilMask && stencilMask[fy * width + fx] <= 28) continue;
      const bufIdx = ((fy - minY) * bw + (fx - minX)) * 4;
      if (data[bufIdx + 3] < 26) continue;

      const flakeGradPos =
        gradientAxis === 'x'
          ? fx / Math.max(1, width)
          : gradientAxis === 'y'
            ? fy / Math.max(1, height)
            : (strokePhase + ft * dist) / Math.max(80, gradientCyclePx);
      const [fr, fg, fb] = hasGradient && gradientStops
        ? sampleGradientRgb(gradientStops, flakeGradPos, gradientAxis === 'stroke')
        : isRainbow
          ? sampleRainbowRgbAtPhase(crayon, (strokePhase + ft * dist) / 240)
          : [baseR, baseG, baseB];
      const isStar = fastNoise(fx * 13 + f, fy * 19 + phaseSeed) > 0.72;
      stampGlitterFlakeInBuffer(
        data,
        bw,
        bh,
        minX,
        minY,
        fx,
        fy,
        glitterFinish,
        [fr, fg, fb],
        fx * 37 + fy * 53 + phaseSeed + f * 11,
        isStar,
        Math.min(1, data[bufIdx + 3] / 135)
      );
    }
  }

  ctx.putImageData(img, minX, minY);
}
