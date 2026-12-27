import {CrayonColor, sampleRainbowRgbAtPhase} from '../data/crayons64';
import {getPaperToothMap} from './paperTexture';
import {sampleGradientRgb} from './gradientConfig';

const TILE_SIZE = 512;
const TILE_MASK = 511;

export type ChalkMode = 'stick' | 'side' | 'pastel' | 'eraser';

export interface ChalkToolConfig {
  enabled: boolean;
  mode: ChalkMode;
  brushSize: number; // 6 .. 64 px
  dustiness: number; // 0.15 .. 1.0
  opacity: number; // 0.25 .. 1.0
  softness: number; // 0.0 .. 1.0 (mixes toward matte chalk white)
}

export const DEFAULT_CHALK_CONFIG: ChalkToolConfig = {
  enabled: false,
  mode: 'stick',
  brushSize: 18,
  dustiness: 0.72,
  opacity: 0.88,
  softness: 0.28,
};

export interface ChalkRecordedSegmentSpec {
  mode: ChalkMode;
  brushSize: number;
  dustiness: number;
  opacity: number;
  softness: number;
}

export interface ChalkStrokeParams {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  crayon: CrayonColor;
  mode: ChalkMode;
  brushSize: number;
  dustiness: number;
  opacity: number;
  softness: number;
  pressure: number;
  strokePhase?: number;
  stencilMask?: Uint8Array | null;
  gradientStops?: string[];
  gradientAxis?: 'stroke' | 'x' | 'y';
  gradientCyclePx?: number;
}

function fastNoise(x: number, y: number): number {
  let n = Math.imul(x | 0, 1597334677) ^ Math.imul(y | 0, 3812015801);
  n = Math.imul(n ^ (n >>> 15), 2246822519);
  return ((n ^ (n >>> 13)) >>> 0) / 4294967295;
}

/**
 * Stamps a dusty, matte chalk or felt-eraser segment directly onto the wax/art
 * canvas layer, modulated by the underlying slate/paper tooth map so strokes
 * skip deep valleys and scatter soft powdery flecks along edges.
 */
export function drawChalkSegment(
  ctx: CanvasRenderingContext2D,
  params: ChalkStrokeParams
): void {
  const {
    x0,
    y0,
    x1,
    y1,
    crayon,
    mode,
    brushSize,
    dustiness,
    opacity,
    softness,
    pressure,
    strokePhase = 0,
    stencilMask = null,
    gradientStops,
    gradientAxis = 'stroke',
    gradientCyclePx = 220,
  } = params;

  const canvasW = ctx.canvas.width;
  const canvasH = ctx.canvas.height;
  if (canvasW <= 0 || canvasH <= 0) return;

  const clampedDust = Math.max(0.1, Math.min(1, dustiness));
  const clampedOpacity = Math.max(0.15, Math.min(1, opacity));
  const clampedSoft = Math.max(0, Math.min(1, softness));
  const clampedPressure = Math.max(0.2, Math.min(2.2, pressure));

  const dx = x1 - x0;
  const dy = y1 - y0;
  const dist = Math.hypot(dx, dy);

  const isSide = mode === 'side';
  const isPastel = mode === 'pastel';
  const isEraser = mode === 'eraser';

  const baseRadius = Math.max(
    2.5,
    (brushSize * (isSide ? 1.15 : isEraser ? 1.2 : 0.55)) *
      (0.75 + Math.min(1, clampedPressure) * 0.35)
  );
  // Subtle dusty halo expands outward slightly for realistic chalk powder spread
  const haloPad = isEraser ? 4 : Math.ceil(baseRadius * (0.28 + clampedDust * 0.34) + 3);

  const minX = Math.max(0, Math.floor(Math.min(x0, x1) - baseRadius - haloPad));
  const minY = Math.max(0, Math.floor(Math.min(y0, y1) - baseRadius - haloPad));
  const maxX = Math.min(canvasW - 1, Math.ceil(Math.max(x0, x1) + baseRadius + haloPad));
  const maxY = Math.min(canvasH - 1, Math.ceil(Math.max(y0, y1) + baseRadius + haloPad));
  const bufW = maxX - minX + 1;
  const bufH = maxY - minY + 1;
  if (bufW <= 0 || bufH <= 0) return;

  const img = ctx.getImageData(minX, minY, bufW, bufH);
  const data = img.data;
  const tooth = getPaperToothMap();

  const useGradient = Boolean(gradientStops && gradientStops.length >= 2);
  const useRainbow =
    !useGradient && Boolean(crayon.rainbowStops && crayon.rainbowStops.length >= 2);
  const segLenSq = dx * dx + dy * dy;

  // Chalk mixes pigment gently toward warm chalk white for unmistakable matte look
  const chalkMix = isPastel ? clampedSoft * 0.35 : clampedSoft * 0.65 + 0.08;

  const sampleColor = (px: number, py: number, tAlong: number): [number, number, number] => {
    let rgb: [number, number, number];
    if (useGradient && gradientStops) {
      const cycle = Math.max(40, gradientCyclePx);
      const coord =
        gradientAxis === 'x'
          ? px
          : gradientAxis === 'y'
            ? py
            : strokePhase + tAlong * dist;
      rgb = sampleGradientRgb(gradientStops, coord / cycle, true);
    } else if (useRainbow) {
      const cycle = Math.max(120, brushSize * 9);
      rgb = sampleRainbowRgbAtPhase(crayon, (strokePhase + tAlong * dist) / cycle);
    } else {
      rgb = crayon.rgb;
    }
    return [
      Math.round(rgb[0] + (248 - rgb[0]) * chalkMix),
      Math.round(rgb[1] + (249 - rgb[1]) * chalkMix),
      Math.round(rgb[2] + (244 - rgb[2]) * chalkMix),
    ];
  };

  // For flat side-of-chalk mode, compute perpendicular block orientation
  const angle = dist > 0.25 ? Math.atan2(dy, dx) : -0.45;
  const blockCos = Math.cos(angle + Math.PI * 0.35);
  const blockSin = Math.sin(angle + Math.PI * 0.35);
  const sideHalfLen = baseRadius * 1.1;
  const sideHalfThick = Math.max(3, baseRadius * 0.36);

  const seedSalt = Math.floor(strokePhase * 7 + minX * 13 + minY * 19);

  for (let ly = 0; ly < bufH; ly++) {
    const py = minY + ly;
    const ty = (py & TILE_MASK) * TILE_SIZE;
    const rowOff = ly * bufW;

    for (let lx = 0; lx < bufW; lx++) {
      const px = minX + lx;
      const maskIdx = py * canvasW + px;
      const stencilFactor = stencilMask ? stencilMask[maskIdx] / 255 : 1;
      if (stencilFactor <= 0.01) continue;

      // Closest point along stroke segment
      let tAlong = 0;
      if (segLenSq > 0.0001) {
        tAlong = ((px - x0) * dx + (py - y0) * dy) / segLenSq;
        if (tAlong < 0) tAlong = 0;
        else if (tAlong > 1) tAlong = 1;
      }
      const cx = x0 + dx * tAlong;
      const cy = y0 + dy * tAlong;
      const rx = px - cx;
      const ry = py - cy;

      let normDist: number;
      let sideEdgeBias = 1;
      if (isSide) {
        const u = rx * blockCos + ry * blockSin;
        const v = -rx * blockSin + ry * blockCos;
        const du = Math.abs(u) / sideHalfLen;
        const dv = Math.abs(v) / sideHalfThick;
        normDist = Math.max(du, dv);
        // Classic chalk block catches slightly heavier along one edge
        sideEdgeBias = 0.72 + Math.min(0.45, Math.abs(v / sideHalfThick) * 0.35);
      } else {
        normDist = Math.hypot(rx, ry) / baseRadius;
      }

      const maxReach = isEraser ? 1.08 : 1.0 + (haloPad / Math.max(2, baseRadius)) * 0.85;
      if (normDist > maxReach) continue;

      const idx = (rowOff + lx) * 4;
      const tVal = tooth[ty + (px & TILE_MASK)];
      const grain = fastNoise(px + seedSalt, py - seedSalt);
      const micro = fastNoise(px * 3 + 17, py * 3 + 29);

      if (isEraser) {
        const existingA = data[idx + 3];
        if (existingA === 0) continue;
        // Soft felt-eraser wipe with slight streaking
        const streak = 0.72 + 0.28 * tooth[ty + ((px * 2) & TILE_MASK)];
        const radial = Math.max(0, 1 - normDist * normDist);
        const wipeStrength = Math.min(
          0.95,
          radial * clampedOpacity * 0.62 * streak * stencilFactor * (0.8 + clampedPressure * 0.25)
        );
        if (wipeStrength <= 0.01) continue;
        const nextA = Math.round(existingA * (1 - wipeStrength));
        data[idx + 3] = nextA;
        continue;
      }

      let coverage = 0;

      if (normDist <= 1.0) {
        // Core powdery deposit: raised ridges catch chalk first, valleys show slate through
        const toothCutoff = isPastel
          ? 0.14 + (1 - clampedPressure * 0.35) * 0.26 * clampedDust
          : isSide
            ? 0.28 + (1 - clampedPressure * 0.25) * 0.34 * clampedDust
            : 0.22 + (1 - clampedPressure * 0.3) * 0.32 * clampedDust;

        const ridgeCatch = Math.max(0, (tVal - toothCutoff) / Math.max(0.18, 1 - toothCutoff));
        const edgeSoft = Math.max(0, 1 - Math.pow(normDist, isSide ? 1.8 : 2.15));
        const powderJitter = 0.68 + grain * 0.48;
        const pitSkip =
          tVal < toothCutoff * 0.9 && micro > (isPastel ? 0.42 : 0.26)
            ? 0.15
            : 1.0;

        coverage =
          edgeSoft *
          Math.pow(ridgeCatch, isPastel ? 0.55 : 0.78) *
          powderJitter *
          pitSkip *
          sideEdgeBias *
          clampedOpacity *
          (isPastel ? 0.95 : isSide ? 0.62 : 0.85) *
          Math.min(1.25, 0.72 + clampedPressure * 0.38);
      } else {
        // Outer powdery scatter halo around the chalk stick stroke
        const haloT = 1 - (normDist - 1.0) / Math.max(0.05, maxReach - 1.0);
        const scatterThreshold = 1 - clampedDust * 0.34 * haloT * haloT;
        if (grain > scatterThreshold && tVal > 0.32) {
          coverage = (grain - scatterThreshold) * 2.2 * haloT * clampedOpacity * 0.55;
        }
      }

      coverage = Math.max(0, Math.min(1, coverage * stencilFactor));
      if (coverage <= 0.015) continue;

      const [cr, cg, cb] = sampleColor(px, py, tAlong);
      // Slight matte tonal speckle per chalk grain particle
      const speckBoost = (micro - 0.5) * 22 * clampedDust;
      const pr = Math.max(0, Math.min(255, Math.round(cr + speckBoost)));
      const pg = Math.max(0, Math.min(255, Math.round(cg + speckBoost)));
      const pb = Math.max(0, Math.min(255, Math.round(cb + speckBoost)));

      const oldA = data[idx + 3] / 255;
      // Chalk is opaque-matte on top of darker slate/board, layering naturally
      const outA = coverage + oldA * (1 - coverage);
      if (outA <= 0.001) continue;

      if (oldA < 0.02) {
        data[idx] = pr;
        data[idx + 1] = pg;
        data[idx + 2] = pb;
      } else {
        const blendK = (coverage / outA) * (isPastel ? 1.0 : 0.92);
        data[idx] = Math.round(data[idx] + (pr - data[idx]) * blendK);
        data[idx + 1] = Math.round(data[idx + 1] + (pg - data[idx + 1]) * blendK);
        data[idx + 2] = Math.round(data[idx + 2] + (pb - data[idx + 2]) * blendK);
      }
      data[idx + 3] = Math.round(Math.min(1, outA) * 255);
    }
  }

  ctx.putImageData(img, minX, minY);
}
