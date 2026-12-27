import {CrayonColor, sampleRainbowRgbAtPhase} from '../data/crayons64';
import {getPaperToothMap} from './paperTexture';

const TILE_MASK = 511;
const TILE_SIZE = 512;

export type WatercolorWashMode = 'paint' | 'blend';

export interface WatercolorToolConfig {
  enabled: boolean;
  mode: WatercolorWashMode;
  brushSize: number; // 24 .. 160 px diameter
  wetness: number; // 0.15 .. 1.0
  opacity: number; // 0.15 .. 0.95
  resistStrength: number; // 0.0 .. 1.0
}

export const DEFAULT_WATERCOLOR_CONFIG: WatercolorToolConfig = {
  enabled: false,
  mode: 'paint',
  brushSize: 84,
  wetness: 0.68,
  opacity: 0.52,
  resistStrength: 0.9,
};

export interface WatercolorStrokeParams {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  crayon: CrayonColor;
  mode: WatercolorWashMode;
  brushSize: number;
  wetness: number;
  opacity: number;
  resistStrength: number;
  pressure: number;
  strokePhase?: number;
  stencilMask?: Uint8Array | null;
}

function fastNoise(x: number, y: number): number {
  let n = Math.imul(x, 1597334677) ^ Math.imul(y, 3812015801);
  n = Math.imul(n ^ (n >>> 15), 2246822519);
  return ((n ^ (n >>> 13)) >>> 0) / 4294967295;
}

/**
 * Stamps a translucent watercolor wash segment onto `washCtx`, using `waxCtx`
 * as a hydrophobic resist mask so wax crayon strokes repel pigment and form
 * delicate wet-edge capillary rims on the textured cold-press paper valleys.
 */
export function drawWatercolorWashSegment(
  washCtx: CanvasRenderingContext2D,
  waxCtx: CanvasRenderingContext2D | null,
  params: WatercolorStrokeParams
): void {
  const {
    x0,
    y0,
    x1,
    y1,
    crayon,
    mode,
    brushSize,
    wetness,
    opacity,
    resistStrength,
    pressure,
    strokePhase = 0,
    stencilMask = null,
  } = params;

  const width = washCtx.canvas.width;
  const height = washCtx.canvas.height;
  const toothMap = getPaperToothMap();

  const clampedWet = Math.max(0.1, Math.min(1, wetness));
  const clampedOpacity = Math.max(0.08, Math.min(0.95, opacity));
  const clampedResist = Math.max(0, Math.min(1, resistStrength));
  const clampedPressure = Math.max(0.25, Math.min(1.6, pressure));
  const radius = Math.max(10, Math.min(110, brushSize * 0.5)) * (0.85 + clampedPressure * 0.22);

  const dx = x1 - x0;
  const dy = y1 - y0;
  const dist = Math.hypot(dx, dy);

  const pad = Math.ceil(radius * 1.18) + (mode === 'blend' ? 6 : 3);
  const minX = Math.max(0, Math.floor(Math.min(x0, x1) - pad));
  const minY = Math.max(0, Math.floor(Math.min(y0, y1) - pad));
  const maxX = Math.min(width - 1, Math.ceil(Math.max(x0, x1) + pad));
  const maxY = Math.min(height - 1, Math.ceil(Math.max(y0, y1) + pad));

  const bw = maxX - minX + 1;
  const bh = maxY - minY + 1;
  if (bw <= 0 || bh <= 0) return;

  const washImg = washCtx.getImageData(minX, minY, bw, bh);
  const data = washImg.data;
  const waxData = waxCtx ? waxCtx.getImageData(minX, minY, bw, bh).data : null;

  // Snapshot original wash buffer when blending with pure water brush
  const srcSnap = mode === 'blend' ? new Uint8ClampedArray(data) : null;

  const stepDist = Math.max(4, radius * (mode === 'blend' ? 0.36 : 0.28));
  const steps = Math.max(1, Math.ceil(dist / stepDist));
  const [baseR, baseG, baseB] = crayon.rgb;
  const isRainbow = Boolean(crayon.rainbowStops && crayon.rainbowStops.length >= 2);

  for (let s = 0; s <= steps; s++) {
    const t = steps === 0 ? 0 : s / steps;
    const cx = x0 + dx * t;
    const cy = y0 + dy * t;
    const [cr, cg, cb] = isRainbow
      ? sampleRainbowRgbAtPhase(crayon, (strokePhase + t * dist) / 280)
      : [baseR, baseG, baseB];

    // Slightly warmer/richer wet-edge rim color for capillary drying rings
    const rimR = Math.max(0, Math.round(cr * 0.78));
    const rimG = Math.max(0, Math.round(cg * 0.78));
    const rimB = Math.max(0, Math.round(cb * 0.78));

    const pMinX = Math.max(minX, Math.floor(cx - pad));
    const pMaxX = Math.min(maxX, Math.ceil(cx + pad));
    const pMinY = Math.max(minY, Math.floor(cy - pad));
    const pMaxY = Math.min(maxY, Math.ceil(cy + pad));

    for (let py = pMinY; py <= pMaxY; py++) {
      const ly = py - cy;
      const ty = (py & TILE_MASK) * TILE_SIZE;
      const localY = py - minY;
      const rowOffset = localY * bw;

      for (let px = pMinX; px <= pMaxX; px++) {
        const lx = px - cx;
        const rawDist = Math.hypot(lx, ly);
        if (rawDist > radius * 1.16) continue;

        // Soft organic bristle wobble along brush perimeter
        const angleSeed = Math.round(Math.atan2(ly, lx) * 14);
        const edgeNoise =
          (fastNoise(angleSeed + s * 5, (px >> 3) + (py >> 3) * 19) - 0.5) *
          (0.14 + clampedWet * 0.14);
        const effRadius = radius * (1 + edgeNoise);
        const normDist = rawDist / effRadius;
        if (normDist >= 1) continue;

        const localX = px - minX;
        const pixelIdx = rowOffset + localX;
        const idx = pixelIdx * 4;

        // Hydrophobic wax resist calculation + neighbor gradient for capillary rim
        let waxKeep = 1;
        let waxBeadBoost = 0;
        if (waxData && clampedResist > 0.01) {
          const waxA = waxData[idx + 3] / 255;
          const repel = Math.min(1, waxA * (0.48 + clampedResist * 0.96));
          waxKeep = Math.pow(Math.max(0, 1 - repel), 1.85);

          if (waxKeep <= 0.012) continue;

          // Check neighbors 2px away to form pigment beading rim next to wax strokes
          if (waxA < 0.35 && clampedResist > 0.2) {
            const xL = Math.max(0, localX - 2);
            const xR = Math.min(bw - 1, localX + 2);
            const yU = Math.max(0, localY - 2);
            const yD = Math.min(bh - 1, localY + 2);
            const maxNeighbor = Math.max(
              waxData[(localY * bw + xL) * 4 + 3],
              waxData[(localY * bw + xR) * 4 + 3],
              waxData[(yU * bw + localX) * 4 + 3],
              waxData[(yD * bw + localX) * 4 + 3]
            ) / 255;
            if (maxNeighbor > 0.22) {
              waxBeadBoost = (maxNeighbor - waxA) * clampedResist * (0.42 + clampedWet * 0.28);
            }
          }
        }

        let stencilScale = 1;
        if (stencilMask) {
          const maskAlpha = stencilMask[py * width + px];
          if (maskAlpha <= 2) continue;
          stencilScale = maskAlpha / 255;
        }

        // Paper valleys (1 - tooth) absorb more watercolor pigment than raised ridges
        const tooth = toothMap[ty + (px & TILE_MASK)];
        const valley = 1 - tooth;
        const granulation = 0.52 + Math.pow(valley, 0.85) * 0.68;

        if (mode === 'blend' && srcSnap) {
          // Pure water brush: diffuse & soften neighboring watercolor pixels without crossing wax
          const falloff = Math.pow(1 - normDist, 1.35);
          const blendAmt =
            Math.min(0.82, falloff * (0.28 + clampedWet * 0.44) * clampedPressure) *
            waxKeep *
            stencilScale;
          if (blendAmt <= 0.015) continue;

          const sampleSpan = Math.max(2, Math.round(2 + clampedWet * 3));
          let sumR = 0;
          let sumG = 0;
          let sumB = 0;
          let sumA = 0;
          let wSum = 0;

          for (let oy = -1; oy <= 1; oy++) {
            const sy = Math.max(0, Math.min(bh - 1, localY + oy * sampleSpan));
            const sRow = sy * bw;
            for (let ox = -1; ox <= 1; ox++) {
              const sx = Math.max(0, Math.min(bw - 1, localX + ox * sampleSpan));
              const sIdx = (sRow + sx) * 4;
              const sWaxA = waxData ? waxData[sIdx + 3] / 255 : 0;
              if (clampedResist > 0.2 && sWaxA > 0.55) continue;
              const sA = srcSnap[sIdx + 3] / 255;
              const k = ox === 0 && oy === 0 ? 1.8 : ox === 0 || oy === 0 ? 1.2 : 0.8;
              const kw = k * (1 - sWaxA * clampedResist * 0.8);
              sumR += srcSnap[sIdx] * sA * kw;
              sumG += srcSnap[sIdx + 1] * sA * kw;
              sumB += srcSnap[sIdx + 2] * sA * kw;
              sumA += sA * kw;
              wSum += kw;
            }
          }

          if (wSum <= 0.001 || sumA <= 0.002) continue;
          const avgA = Math.max(0, Math.min(0.86, (sumA / wSum) * (0.94 + granulation * 0.08)));
          const avgR = sumR / sumA;
          const avgG = sumG / sumA;
          const avgB = sumB / sumA;

          const oldA = data[idx + 3] / 255;
          const newA = Math.min(0.86, oldA + (avgA - oldA) * blendAmt);
          if (newA <= 0.004) continue;

          if (oldA < 0.01) {
            data[idx] = Math.round(avgR);
            data[idx + 1] = Math.round(avgG);
            data[idx + 2] = Math.round(avgB);
          } else {
            const mix = Math.min(0.85, blendAmt * 0.92);
            data[idx] = Math.round(data[idx] + (avgR - data[idx]) * mix);
            data[idx + 1] = Math.round(data[idx + 1] + (avgG - data[idx + 1]) * mix);
            data[idx + 2] = Math.round(data[idx + 2] + (avgB - data[idx + 2]) * mix);
          }
          data[idx + 3] = Math.round(newA * 255);
          continue;
        }

        // Paint Wash mode: smooth soft interior + subtle darker drying rim along brush edge
        const softEdge = Math.pow(Math.max(0, 1 - normDist * normDist), 0.72);
        const wetRim =
          normDist > 0.62
            ? Math.sin(((normDist - 0.62) / 0.38) * Math.PI) * clampedWet * 0.42
            : 0;
        const rimFactor = Math.min(1, wetRim + waxBeadBoost);

        // Pick subtle pigment pooling between base hue and slightly darkened capillary rim
        const pR = Math.round(cr + (rimR - cr) * Math.min(0.9, rimFactor * 0.75));
        const pG = Math.round(cg + (rimG - cg) * Math.min(0.9, rimFactor * 0.75));
        const pB = Math.round(cb + (rimB - cb) * Math.min(0.9, rimFactor * 0.75));

        const grainNoise = 0.88 + fastNoise(px + s, py - s) * 0.24;
        const stepDeposit =
          (softEdge * 0.24 + wetRim * 0.16 + waxBeadBoost * 0.28) *
          granulation *
          grainNoise *
          clampedOpacity *
          clampedPressure *
          (0.65 + clampedWet * 0.5) *
          waxKeep *
          stencilScale;

        if (stepDeposit <= 0.008) continue;

        const oldA = data[idx + 3] / 255;
        const maxAlpha = Math.min(0.84, 0.34 + clampedOpacity * 0.54);
        if (oldA < 0.006) {
          data[idx] = pR;
          data[idx + 1] = pG;
          data[idx + 2] = pB;
          data[idx + 3] = Math.round(Math.min(maxAlpha, stepDeposit) * 255);
        } else {
          // True translucent pigment mixing (blends smoothly with existing wash hues)
          const mix = Math.min(
            0.68,
            stepDeposit / (oldA * (0.95 + clampedWet * 0.45) + stepDeposit * 0.85)
          );
          data[idx] = Math.round(data[idx] + (pR - data[idx]) * mix);
          data[idx + 1] = Math.round(data[idx + 1] + (pG - data[idx + 1]) * mix);
          data[idx + 2] = Math.round(data[idx + 2] + (pB - data[idx + 2]) * mix);
          const newA = Math.min(
            maxAlpha,
            oldA + stepDeposit * (1 - oldA * 0.62)
          );
          data[idx + 3] = Math.round(newA * 255);
        }
      }
    }
  }

  washCtx.putImageData(washImg, minX, minY);
}
