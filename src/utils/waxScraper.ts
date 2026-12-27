import {getPaperToothMap} from './paperTexture';
import type {WaxCrumbParticle} from './waxCrumbs';

const TILE_MASK = 511;
const TILE_SIZE = 512;

export type ScraperToolMode = 'etch' | 'chisel' | 'comb' | 'reveal';

export interface WaxScraperConfig {
  enabled: boolean;
  mode: ScraperToolMode;
  bladeWidth: number; // 2 .. 44 px
  scrapeStrength: number; // 0.25 .. 1.0
  edgeRoughness: number; // 0 .. 1.0
  shedShavings: boolean;
  combTeeth: number; // 3 .. 7
}

export const DEFAULT_WAX_SCRAPER_CONFIG: WaxScraperConfig = {
  enabled: false,
  mode: 'etch',
  bladeWidth: 8,
  scrapeStrength: 0.92,
  edgeRoughness: 0.35,
  shedShavings: true,
  combTeeth: 5,
};

export interface WaxScraperSegmentSpec {
  mode: ScraperToolMode;
  bladeWidth: number;
  scrapeStrength: number;
  edgeRoughness: number;
  combTeeth: number;
}

export interface ScrapeWaxParams {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  mode: ScraperToolMode;
  bladeWidth: number;
  scrapeStrength: number;
  edgeRoughness: number;
  combTeeth?: number;
  pressure?: number;
  stencilMask?: Uint8Array | null;
}

export interface ScrapedSample {
  x: number;
  y: number;
  rgb: [number, number, number];
}

export interface ScrapeWaxResult {
  carvedCount: number;
  samples: ScrapedSample[];
}

function fastHash(a: number, b: number): number {
  let n = Math.imul(a | 0, 1597334677) ^ Math.imul(b | 0, 3812015801);
  n = Math.imul(n ^ (n >>> 15), 2246822519);
  return ((n ^ (n >>> 13)) >>> 0) / 4294967295;
}

/**
 * Carves, etches, combs, or burnishes highlights into existing wax strokes on waxCanvas,
 * modulated by the canvas paper-tooth heightmap and optional stencil/coloring-page mask.
 * Returns sampled carved RGB pigments so physical wax curls can shed from the scraped layer.
 */
export function scrapeWaxSegment(
  ctx: CanvasRenderingContext2D,
  params: ScrapeWaxParams
): ScrapeWaxResult {
  const {
    x0,
    y0,
    x1,
    y1,
    mode,
    bladeWidth,
    scrapeStrength,
    edgeRoughness,
    combTeeth = 5,
    pressure = 1.0,
    stencilMask = null,
  } = params;

  const canvasW = ctx.canvas.width;
  const canvasH = ctx.canvas.height;
  if (canvasW <= 0 || canvasH <= 0) return {carvedCount: 0, samples: []};

  const clampedWidth = Math.max(2, Math.min(48, bladeWidth));
  const halfWidth = clampedWidth * 0.5;
  const pad = Math.ceil(halfWidth + 5);

  const minX = Math.max(0, Math.floor(Math.min(x0, x1) - pad));
  const minY = Math.max(0, Math.floor(Math.min(y0, y1) - pad));
  const maxX = Math.min(canvasW - 1, Math.ceil(Math.max(x0, x1) + pad));
  const maxY = Math.min(canvasH - 1, Math.ceil(Math.max(y0, y1) + pad));

  const boxW = maxX - minX + 1;
  const boxH = maxY - minY + 1;
  if (boxW <= 0 || boxH <= 0) return {carvedCount: 0, samples: []};

  const imgData = ctx.getImageData(minX, minY, boxW, boxH);
  const data = imgData.data;
  const toothMap = getPaperToothMap();

  const dx = x1 - x0;
  const dy = y1 - y0;
  const segLen = Math.hypot(dx, dy);
  const segLen2 = dx * dx + dy * dy;
  const invLen = segLen > 0.001 ? 1 / segLen : 1;
  const dirX = segLen > 0.001 ? dx * invLen : 1;
  const dirY = segLen > 0.001 ? dy * invLen : 0;
  const perpX = -dirY;
  const perpY = dirX;

  const clampedStrength = Math.max(
    0.1,
    Math.min(1.0, scrapeStrength * (0.72 + Math.min(1.8, pressure) * 0.3))
  );
  const rough = Math.max(0, Math.min(1, edgeRoughness));
  const teeth = Math.max(3, Math.min(7, Math.round(combTeeth)));

  let carvedCount = 0;
  const samples: ScrapedSample[] = [];
  const sampleStride = Math.max(12, Math.floor((boxW * boxH) / 14));
  let sampleCounter = 0;

  for (let ly = 0; ly < boxH; ly++) {
    const gy = minY + ly;
    const tileRow = (gy & TILE_MASK) * TILE_SIZE;
    for (let lx = 0; lx < boxW; lx++) {
      const gx = minX + lx;
      const pIdx = (ly * boxW + lx) * 4;
      const oldA = data[pIdx + 3];
      if (oldA < 2) continue;

      if (stencilMask) {
        const maskVal = stencilMask[gy * canvasW + gx];
        if (maskVal < 24) continue;
      }

      // Project point onto stroke segment
      const vx = gx - x0;
      const vy = gy - y0;
      const t =
        segLen2 > 0.001
          ? Math.max(0, Math.min(1, (vx * dx + vy * dy) / segLen2))
          : 0;
      const projX = x0 + dx * t;
      const projY = y0 + dy * t;
      const rx = gx - projX;
      const ry = gy - projY;

      let shapeFalloff = 0;

      if (mode === 'chisel') {
        // Flat beveled scraper blade held at a slight crisp angle across travel
        const along = rx * dirX + ry * dirY;
        const across = rx * perpX + ry * perpY;
        const bevelLimit = Math.max(1.8, halfWidth * 0.28);
        const normAlong = Math.abs(along) / bevelLimit;
        const normAcross = Math.abs(across) / Math.max(1, halfWidth);
        if (normAlong <= 1.25 && normAcross <= 1.12) {
          const edgeU = Math.max(normAlong, normAcross);
          shapeFalloff = edgeU < 0.72 ? 1 : Math.max(0, 1 - (edgeU - 0.72) / 0.44);
        }
      } else if (mode === 'comb') {
        // Parallel scratchboard rake carving crisp multi-tine grooves
        const along = rx * dirX + ry * dirY;
        const across = rx * perpX + ry * perpY;
        if (Math.abs(across) <= halfWidth + 1.5 && Math.abs(along) <= 3.6) {
          // Map lateral position across blade to `teeth` discrete tine peaks
          const normSpan = (across + halfWidth) / Math.max(1, clampedWidth); // 0..1
          const tinePos = normSpan * (teeth - 1);
          const distToNearestTine = Math.abs(tinePos - Math.round(tinePos));
          const tineRadius = Math.max(0.18, 0.34 - teeth * 0.02);
          if (distToNearestTine < tineRadius) {
            const alongFade = 1 - Math.abs(along) / 3.8;
            const radialFade = 1 - distToNearestTine / tineRadius;
            shapeFalloff = Math.min(1, radialFade * 1.35) * Math.max(0.25, alongFade);
          }
        }
      } else {
        // 'etch' or 'reveal': circular pointed stylus / burnisher nib
        const dist = Math.hypot(rx, ry);
        if (dist <= halfWidth + 1.2) {
          const edgeStart = mode === 'etch' ? halfWidth * 0.45 : halfWidth * 0.25;
          if (dist <= edgeStart) {
            shapeFalloff = 1;
          } else {
            shapeFalloff = Math.max(
              0,
              1 - (dist - edgeStart) / Math.max(0.9, halfWidth + 1.0 - edgeStart)
            );
          }
        }
      }

      if (shapeFalloff <= 0.01) continue;

      const tooth = toothMap[tileRow + (gx & TILE_MASK)] ?? 0.5;
      const chatter = fastHash(gx, gy);
      // Paper tooth valleys naturally trap tiny flecks of wax unless strength is 100%
      const toothMod =
        1 - rough * (1 - tooth) * 0.48 - rough * (1 - chatter) * 0.24;
      const maskFactor = stencilMask
        ? stencilMask[gy * canvasW + gx] / 255
        : 1;

      const carveAmount = Math.max(
        0,
        Math.min(1, shapeFalloff * clampedStrength * toothMod * maskFactor)
      );
      if (carveAmount <= 0.01) continue;

      if (samples.length < 18 && sampleCounter % sampleStride === 0) {
        samples.push({
          x: gx,
          y: gy,
          rgb: [data[pIdx], data[pIdx + 1], data[pIdx + 2]],
        });
      }
      sampleCounter++;

      if (mode === 'reveal') {
        // Carve layered wax highlight: thin heavy pigment & lift luminance along crest
        const lift = carveAmount * 0.62;
        const newA = Math.max(0, Math.round(oldA * (1 - carveAmount * 0.58)));
        data[pIdx] = Math.min(
          255,
          Math.round(data[pIdx] + (255 - data[pIdx]) * lift)
        );
        data[pIdx + 1] = Math.min(
          255,
          Math.round(data[pIdx + 1] + (255 - data[pIdx + 1]) * lift)
        );
        data[pIdx + 2] = Math.min(
          255,
          Math.round(data[pIdx + 2] + (255 - data[pIdx + 2]) * lift)
        );
        data[pIdx + 3] = newA;
      } else {
        // Etch / Chisel / Comb: physically carve down through wax layer
        const removeFrac =
          mode === 'etch'
            ? Math.min(1, carveAmount * 1.15)
            : carveAmount;
        const newA = Math.max(0, Math.round(oldA * (1 - removeFrac)));
        data[pIdx + 3] = newA;
      }
      carvedCount++;
    }
  }

  if (carvedCount > 0) {
    ctx.putImageData(imgData, minX, minY);
  }

  return {carvedCount, samples};
}

/**
 * Generates curled wax shaving particles matching the actual scraped pigment colors.
 */
export function spawnScrapedWaxCrumbs(
  samples: ScrapedSample[],
  dirX: number,
  dirY: number,
  mode: ScraperToolMode,
  bladeWidth: number,
  seedBase: number
): WaxCrumbParticle[] {
  if (samples.length === 0) return [];
  const len = Math.hypot(dirX, dirY);
  const nx = len > 0.001 ? dirX / len : 1;
  const ny = len > 0.001 ? dirY / len : 0;
  const perpX = -ny;
  const perpY = nx;

  const maxParticles = mode === 'chisel' ? 6 : mode === 'comb' ? 5 : 3;
  const stride = Math.max(1, Math.floor(samples.length / maxParticles));
  const out: WaxCrumbParticle[] = [];

  for (let i = 0; i < samples.length && out.length < maxParticles; i += stride) {
    const s = samples[i];
    const r0 = fastHash(seedBase + i * 17, 31);
    const r1 = fastHash(seedBase + i * 29, 73);
    const r2 = fastHash(seedBase + i * 43, 97);
    const side = r0 < 0.5 ? -1 : 1;
    const speed = (0.75 + r1 * 1.6) * (mode === 'chisel' ? 1.25 : 0.9);
    const size =
      (mode === 'chisel' ? 2.4 : mode === 'comb' ? 1.9 : 1.55) *
      (0.75 + r2 * 0.65) *
      Math.min(1.6, 0.85 + bladeWidth * 0.02);

    out.push({
      x: s.x,
      y: s.y,
      vx: nx * speed * 0.45 + perpX * side * speed,
      vy: ny * speed * 0.45 + perpY * side * speed,
      z: 1.0 + r2 * 2.4,
      vz: 0.55 + r1 * 1.0,
      rot: r0 * Math.PI * 2,
      vrot: (r1 - 0.5) * 0.42,
      size,
      kind: 'flake',
      rgb: s.rgb,
      alpha: 0.88,
      seed: Math.floor(r2 * 10000),
      settled: false,
    });
  }

  return out;
}

/**
 * Coats the canvas with a textured dark (or chosen color) wax layer for instant
 * scratchboard etching. Optionally paints a bright rainbow watercolor undercoat beneath it.
 */
export function applyScratchboardCoat(
  waxCtx: CanvasRenderingContext2D,
  washCtx: CanvasRenderingContext2D | null,
  coatHex: string,
  withRainbowUndercoat: boolean
): void {
  const w = waxCtx.canvas.width;
  const h = waxCtx.canvas.height;
  if (w <= 0 || h <= 0) return;

  if (withRainbowUndercoat && washCtx) {
    const grad = washCtx.createLinearGradient(0, 0, w, h * 0.85);
    grad.addColorStop(0.0, '#FF3B30');
    grad.addColorStop(0.18, '#FF9500');
    grad.addColorStop(0.36, '#FFCC00');
    grad.addColorStop(0.54, '#34C759');
    grad.addColorStop(0.72, '#00C7BE');
    grad.addColorStop(0.86, '#3B82F6');
    grad.addColorStop(1.0, '#AF52DE');
    washCtx.save();
    washCtx.globalCompositeOperation = 'source-over';
    washCtx.globalAlpha = 0.94;
    washCtx.fillStyle = grad;
    washCtx.fillRect(0, 0, w, h);
    washCtx.restore();
  }

  // Parse coatHex into RGB
  const clean = coatHex.replace('#', '');
  let r = 24;
  let g = 22;
  let b = 20;
  if (clean.length === 6) {
    const num = parseInt(clean, 16);
    if (!Number.isNaN(num)) {
      r = (num >> 16) & 255;
      g = (num >> 8) & 255;
      b = num & 255;
    }
  }

  // Fill wax canvas with rich textured matte wax coat modulated subtly by paper tooth
  const img = waxCtx.getImageData(0, 0, w, h);
  const data = img.data;
  const toothMap = getPaperToothMap();

  for (let y = 0; y < h; y++) {
    const rowOffset = (y & TILE_MASK) * TILE_SIZE;
    for (let x = 0; x < w; x++) {
      const idx = (y * w + x) * 4;
      const tooth = toothMap[rowOffset + (x & TILE_MASK)] ?? 0.5;
      const grain = Math.round((tooth - 0.5) * 14);
      data[idx] = Math.max(0, Math.min(255, r + grain));
      data[idx + 1] = Math.max(0, Math.min(255, g + grain));
      data[idx + 2] = Math.max(0, Math.min(255, b + grain));
      data[idx + 3] = Math.min(255, Math.round(240 + tooth * 15));
    }
  }
  waxCtx.putImageData(img, 0, 0);
}
