import {
  CrayonColor,
  CrayonSettingsConfig,
  sampleRainbowRgbAtPhase,
} from '../data/crayons64';
import {sprinkleGlitterOverBuffer} from './crayonEngine';
import {getPaperToothMap} from './paperTexture';
import {sampleGradientRgb} from './gradientConfig';

const TILE_MASK = 511;
const TILE_SIZE = 512;

export type WaxFillTexture = 'textured' | 'burnished';
export type WaxFillGradientDirection = 'horizontal' | 'vertical' | 'diagonal' | 'radial';

export interface FillBucketConfig {
  enabled: boolean;
  tolerance: number; // 10 .. 120
  expandPx: number; // 0 .. 3
  waxTexture: WaxFillTexture;
  gradientEnabled: boolean;
  gradientPresetId: string;
  gradientStops: string[];
  gradientDirection: WaxFillGradientDirection;
}

export const DEFAULT_FILL_BUCKET_CONFIG: FillBucketConfig = {
  enabled: false,
  tolerance: 48,
  expandPx: 1,
  waxTexture: 'textured',
  gradientEnabled: false,
  gradientPresetId: 'crimson-fade',
  gradientStops: ['#7F1D1D', '#DC2626', '#FCA5A5'],
  gradientDirection: 'diagonal',
};

export interface FillBucketRecordSpec {
  x: number;
  y: number;
  tolerance: number;
  expandPx: number;
  waxTexture: WaxFillTexture;
  gradientStops?: string[];
  gradientDirection?: WaxFillGradientDirection;
}

export interface WaxFillOptions {
  x: number;
  y: number;
  crayon: CrayonColor;
  pressure: number;
  crayonSettings: CrayonSettingsConfig;
  tolerance?: number;
  expandPx?: number;
  waxTexture?: WaxFillTexture;
  stencilMask?: Uint8Array | null;
  boundaryData?: Uint8ClampedArray | null;
  deterministicSeed?: number;
  gradientStops?: string[];
  gradientDirection?: WaxFillGradientDirection;
}

function fastNoise(x: number, y: number): number {
  let n = Math.imul(x, 1597334677) ^ Math.imul(y, 3812015801);
  n = Math.imul(n ^ (n >>> 15), 2246822519);
  return ((n ^ (n >>> 13)) >>> 0) / 4294967295;
}

/**
 * Flood-fills an enclosed area on the wax canvas with authentic textured (or
 * smoothly burnished) crayon wax, supporting multicolor swirls, stencil masks,
 * paper tooth modulation, and active glitter finish.
 */
export function applyWaxFillBucket(
  ctx: CanvasRenderingContext2D,
  opts: WaxFillOptions
): boolean {
  const {
    x,
    y,
    crayon,
    pressure,
    crayonSettings,
    tolerance = 48,
    expandPx = 1,
    waxTexture = 'textured',
    stencilMask = null,
    boundaryData = null,
    deterministicSeed = 1,
    gradientStops,
    gradientDirection = 'diagonal',
  } = opts;
  const hasGradient = Boolean(gradientStops && gradientStops.length >= 2);

  const width = ctx.canvas.width;
  const height = ctx.canvas.height;
  const sx = Math.max(0, Math.min(width - 1, Math.round(x)));
  const sy = Math.max(0, Math.min(height - 1, Math.round(y)));

  const startPos = sy * width + sx;
  if (stencilMask && stencilMask[startPos] <= 20) return false;
  if (boundaryData && boundaryData[startPos * 4 + 3] >= 75) return false;

  const fullImg = ctx.getImageData(0, 0, width, height);
  const data = fullImg.data;
  const sIdx = startPos * 4;
  const seedR = data[sIdx];
  const seedG = data[sIdx + 1];
  const seedB = data[sIdx + 2];
  const seedA = data[sIdx + 3];
  const fillingEmpty = seedA < 32;

  const tolSq = tolerance * tolerance * 3.1;
  const emptyAlphaCap = Math.min(180, Math.max(28, Math.round(tolerance * 2.1)));

  const matchesSeed = (pos: number): boolean => {
    if (stencilMask && stencilMask[pos] <= 20) return false;
    if (boundaryData && boundaryData[pos * 4 + 3] >= 75) return false;
    const i = pos * 4;
    const a = data[i + 3];
    if (fillingEmpty) {
      return a < emptyAlphaCap;
    }
    if (a < 24) return false;
    const dr = data[i] - seedR;
    const dg = data[i + 1] - seedG;
    const db = data[i + 2] - seedB;
    const da = (a - seedA) * 0.7;
    return dr * dr + dg * dg + db * db + da * da <= tolSq;
  };

  if (!matchesSeed(startPos)) return false;

  const totalPixels = width * height;
  const visited = new Uint8Array(totalPixels);
  const fillMask = new Uint8Array(totalPixels);
  const stack = new Int32Array(totalPixels);
  let sp = 0;

  stack[sp++] = startPos;
  visited[startPos] = 1;

  let minX = sx;
  let maxX = sx;
  let minY = sy;
  let maxY = sy;
  let filledCount = 0;

  // Fast 4-way iterative flood fill (zero recursion overflow on 1200x840)
  while (sp > 0) {
    const pos = stack[--sp];
    fillMask[pos] = 1;
    filledCount++;

    const px = pos % width;
    const py = (pos - px) / width;
    if (px < minX) minX = px;
    if (px > maxX) maxX = px;
    if (py < minY) minY = py;
    if (py > maxY) maxY = py;

    if (px > 0) {
      const n = pos - 1;
      if (!visited[n]) {
        visited[n] = 1;
        if (matchesSeed(n)) stack[sp++] = n;
      }
    }
    if (px < width - 1) {
      const n = pos + 1;
      if (!visited[n]) {
        visited[n] = 1;
        if (matchesSeed(n)) stack[sp++] = n;
      }
    }
    if (py > 0) {
      const n = pos - width;
      if (!visited[n]) {
        visited[n] = 1;
        if (matchesSeed(n)) stack[sp++] = n;
      }
    }
    if (py < height - 1) {
      const n = pos + width;
      if (!visited[n]) {
        visited[n] = 1;
        if (matchesSeed(n)) stack[sp++] = n;
      }
    }
  }

  if (filledCount === 0) return false;

  // Optional edge expand (closes subtle white gaps against rough wax strokes)
  const clampedExpand = Math.max(0, Math.min(3, Math.round(expandPx)));
  if (clampedExpand > 0) {
    const dilateMinX = Math.max(0, minX - clampedExpand);
    const dilateMaxX = Math.min(width - 1, maxX + clampedExpand);
    const dilateMinY = Math.max(0, minY - clampedExpand);
    const dilateMaxY = Math.min(height - 1, maxY + clampedExpand);

    for (let pass = 0; pass < clampedExpand; pass++) {
      const toAdd: number[] = [];
      for (let py = dilateMinY; py <= dilateMaxY; py++) {
        const row = py * width;
        for (let px = dilateMinX; px <= dilateMaxX; px++) {
          const pos = row + px;
          if (fillMask[pos]) continue;
          if (stencilMask && stencilMask[pos] <= 20) continue;
          if (boundaryData && boundaryData[pos * 4 + 3] >= 210) continue;
          if (
            (px > 0 && fillMask[pos - 1]) ||
            (px < width - 1 && fillMask[pos + 1]) ||
            (py > 0 && fillMask[pos - width]) ||
            (py < height - 1 && fillMask[pos + width])
          ) {
            toAdd.push(pos);
          }
        }
      }
      for (let i = 0; i < toAdd.length; i++) {
        fillMask[toAdd[i]] = 1;
      }
    }
    minX = dilateMinX;
    maxX = dilateMaxX;
    minY = dilateMinY;
    maxY = dilateMaxY;
  }

  const bw = maxX - minX + 1;
  const bh = maxY - minY + 1;
  const toothMap = getPaperToothMap();
  const [cr, cg, cb] = crayon.rgb;
  const isRainbow = Boolean(
    crayon.rainbowStops && crayon.rainbowStops.length >= 2
  );
  const clampedOpacity = Math.max(0.25, Math.min(1, crayonSettings.waxOpacity));
  const clampedGrain = Math.max(
    0.35,
    Math.min(1.65, crayonSettings.grainContrast)
  );
  const clampedPressure = Math.max(0.05, Math.min(8.0, pressure));
  const isBurnished = waxTexture === 'burnished';
  const ridgeExp = isBurnished
    ? 0.42
    : Math.max(0.55, (1.1 - Math.min(0.6, Math.max(0, clampedPressure - 0.85)) * 0.5) * clampedGrain);
  const threshold = isBurnished ? 0.02 : Math.max(0.04, (1.05 - clampedPressure * 0.55) * 0.24);
  const span = Math.max(120, bw + bh);
  const crayonSeed = (cr * 7 + cg * 13 + cb * 19 + deterministicSeed) | 0;

  // Sub-buffer for optional glitter pass
  const glitterMask =
    crayonSettings.glitterFinish !== 'none'
      ? new Uint8ClampedArray(bw * bh * 4)
      : null;

  for (let ly = 0; ly < bh; ly++) {
    const py = minY + ly;
    const rowGlobal = py * width;
    const ty = (py & TILE_MASK) * TILE_SIZE;
    const rowLocal = ly * bw;

    for (let lx = 0; lx < bw; lx++) {
      const px = minX + lx;
      const gPos = rowGlobal + px;
      if (!fillMask[gPos]) continue;

      const tooth = toothMap[ty + (px & TILE_MASK)];
      const grit = fastNoise(px, py);
      // Diagonal hand-colored stroke rib shading inside textured fills
      const diag = Math.round((px * 0.72 + py * 0.68) * 0.65);
      const rib = isBurnished
        ? 0.96 + 0.04 * grit
        : 0.86 + 0.14 * fastNoise(diag, crayonSeed);

      let deposit: number;
      if (isBurnished) {
        deposit = Math.min(0.98, (0.86 + tooth * 0.12) * clampedOpacity);
      } else {
        const catchAmt =
          (Math.pow(tooth, ridgeExp) * 0.94 + grit * 0.1 * clampedGrain) * rib -
          threshold;
        if (catchAmt <= 0) continue;
        deposit = Math.min(
          0.95,
          catchAmt * (0.78 + clampedPressure * 0.42) * clampedOpacity
        );
      }

      if (stencilMask) {
        deposit *= stencilMask[gPos] / 255;
      }
      if (deposit <= 0.015) continue;

      let gradT = 0;
      if (hasGradient) {
        if (gradientDirection === 'horizontal') {
          gradT = bw > 1 ? lx / (bw - 1) : 0;
        } else if (gradientDirection === 'vertical') {
          gradT = bh > 1 ? ly / (bh - 1) : 0;
        } else if (gradientDirection === 'radial') {
          const nx = bw > 1 ? (lx / (bw - 1)) * 2 - 1 : 0;
          const ny = bh > 1 ? (ly / (bh - 1)) * 2 - 1 : 0;
          gradT = Math.min(1, Math.hypot(nx, ny));
        } else {
          gradT = (lx + ly) / Math.max(1, bw + bh - 2);
        }
      }
      const [pxR, pxG, pxB] =
        hasGradient && gradientStops
          ? sampleGradientRgb(gradientStops, gradT, false)
          : isRainbow
            ? sampleRainbowRgbAtPhase(crayon, (lx + ly) / span)
            : [cr, cg, cb];

      const idx = gPos * 4;
      const oldA = data[idx + 3] / 255;
      if (oldA < 0.02 || !fillingEmpty) {
        data[idx] = pxR;
        data[idx + 1] = pxG;
        data[idx + 2] = pxB;
        data[idx + 3] = Math.round(Math.min(1, deposit) * 255);
      } else {
        // Softly tuck fill right under existing thin wax fringe edges
        const blend = Math.min(0.92, deposit / (oldA + deposit * 0.72));
        data[idx] = Math.round(data[idx] + (pxR - data[idx]) * blend);
        data[idx + 1] = Math.round(data[idx + 1] + (pxG - data[idx + 1]) * blend);
        data[idx + 2] = Math.round(data[idx + 2] + (pxB - data[idx + 2]) * blend);
        data[idx + 3] = Math.round(Math.min(1, oldA + deposit * (1 - oldA * 0.5)) * 255);
      }

      if (glitterMask) {
        glitterMask[(rowLocal + lx) * 4 + 3] = 255;
      }
    }
  }

  // Copy dirty box for optional glitter pass without scanning whole canvas
  if (glitterMask && crayonSettings.glitterFinish !== 'none') {
    const boxImg = new ImageData(bw, bh);
    const bd = boxImg.data;
    for (let ly = 0; ly < bh; ly++) {
      const srcOff = ((minY + ly) * width + minX) * 4;
      const dstOff = ly * bw * 4;
      bd.set(data.subarray(srcOff, srcOff + bw * 4), dstOff);
    }
    sprinkleGlitterOverBuffer(
      bd,
      bw,
      bh,
      minX,
      minY,
      crayonSettings.glitterFinish,
      crayonSettings.glitterDensity,
      crayon.rgb,
      deterministicSeed,
      glitterMask
    );
    ctx.putImageData(boxImg, minX, minY);
  } else {
    ctx.putImageData(fullImg, 0, 0, minX, minY, bw, bh);
  }

  return true;
}
