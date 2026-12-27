import {
  CrayonColor,
  CrayonCrumbLevel,
  CrayonSettingsConfig,
  CrayonTipMode,
  sampleRainbowRgbAtPhase,
} from '../data/crayons64';
import {
  ActiveStencilPlacement,
  getStencilShapeById,
  StampStyle,
  StencilContour,
  StencilShapeDefinition,
} from '../data/stencilShapes';
import {
  drawWaxCrayonSegment,
  sprinkleGlitterOverBuffer,
} from './crayonEngine';
import {getPaperToothMap} from './paperTexture';
import {spawnWaxCrumbsForSegment, WaxCrumbParticle} from './waxCrumbs';

const TILE_MASK = 511;
const TILE_SIZE = 512;

export interface StencilRecordedSegmentSpec {
  shapeId: string;
  cx: number;
  cy: number;
  radius: number;
  rotationDeg: number;
}

export interface WaxStampOptions {
  placement: ActiveStencilPlacement;
  crayon: CrayonColor;
  style: StampStyle;
  tipMode: CrayonTipMode;
  sizeScale: number;
  pressure: number;
  wear: number;
  peel: number;
  crayonSettings: CrayonSettingsConfig;
  deterministicSeed?: number;
}

function fastNoise(x: number, y: number): number {
  let n = Math.imul(x, 1597334677) ^ Math.imul(y, 3812015801);
  n = Math.imul(n ^ (n >>> 15), 2246822519);
  return ((n ^ (n >>> 13)) >>> 0) / 4294967295;
}

function transformPoint(
  nx: number,
  ny: number,
  cx: number,
  cy: number,
  radius: number,
  cos: number,
  sin: number
): [number, number] {
  return [(nx * cos - ny * sin) * radius + cx, (nx * sin + ny * cos) * radius + cy];
}

function traceContoursToCtx(
  ctx: CanvasRenderingContext2D,
  contours: StencilContour[],
  cx: number,
  cy: number,
  radius: number,
  rotationDeg: number
): void {
  const rad = (rotationDeg * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);

  ctx.beginPath();
  for (const contour of contours) {
    if (contour.points.length === 0) continue;
    for (let i = 0; i < contour.points.length; i++) {
      const [px, py] = transformPoint(
        contour.points[i][0],
        contour.points[i][1],
        cx,
        cy,
        radius,
        cos,
        sin
      );
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    if (contour.closed) {
      ctx.closePath();
    }
  }
}

// Cache the latest rasterized stencil alpha masks keyed by placement + dimensions
const cachedMaskMap = new Map<string, Uint8Array>();

/**
 * Builds (or retrieves cached) per-pixel 0..255 alpha cutout mask for clipping
 * wax crayon strokes inside a placed stencil shape.
 */
export function getStencilAlphaMask(
  spec: StencilRecordedSegmentSpec,
  width: number,
  height: number
): Uint8Array | null {
  const key = `${spec.shapeId}:${Math.round(spec.cx * 10)}:${Math.round(spec.cy * 10)}:${Math.round(spec.radius * 10)}:${Math.round(spec.rotationDeg * 10)}:${width}x${height}`;
  const cached = cachedMaskMap.get(key);
  if (cached) return cached;

  const shape = getStencilShapeById(spec.shapeId);
  const offscreen = document.createElement('canvas');
  offscreen.width = width;
  offscreen.height = height;
  const ctx = offscreen.getContext('2d');
  if (!ctx) return null;

  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = '#FFFFFF';
  traceContoursToCtx(
    ctx,
    shape.contours,
    spec.cx,
    spec.cy,
    spec.radius,
    spec.rotationDeg
  );

  if (shape.openTrackWidth) {
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = Math.max(8, shape.openTrackWidth * spec.radius);
    ctx.stroke();
  } else {
    ctx.fill();
  }

  const img = ctx.getImageData(0, 0, width, height).data;
  const alphaMask = new Uint8Array(width * height);
  for (let i = 0; i < alphaMask.length; i++) {
    alphaMask[i] = img[i * 4 + 3];
  }

  if (cachedMaskMap.size > 16) {
    const firstKey = cachedMaskMap.keys().next().value;
    if (firstKey !== undefined) cachedMaskMap.delete(firstKey);
  }
  cachedMaskMap.set(key, alphaMask);
  return alphaMask;
}

function getAllOutlineContours(shape: StencilShapeDefinition): StencilContour[] {
  if (shape.detailContours && shape.detailContours.length > 0) {
    return [...shape.contours, ...shape.detailContours];
  }
  return shape.contours;
}

export interface OutlineSegmentPointPair {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

/**
 * Generates sampled canvas segment pairs along the perimeter + interior detail
 * lines of a stencil/stamp shape so it can be traced using genuine wax strokes.
 */
export function buildShapeOutlinePairs(
  placement: ActiveStencilPlacement
): OutlineSegmentPointPair[] {
  const shape = getStencilShapeById(placement.shapeId);
  const allContours = getAllOutlineContours(shape);
  const rad = (placement.rotationDeg * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);

  const stepTarget = Math.max(6, Math.min(12, placement.radius * 0.08));
  const pairs: OutlineSegmentPointPair[] = [];

  for (const contour of allContours) {
    const len = contour.points.length;
    if (len < 2) continue;
    const limit = contour.closed ? len : len - 1;
    for (let i = 0; i < limit; i++) {
      const pA = contour.points[i];
      const pB = contour.points[(i + 1) % len];
      const [xA, yA] = transformPoint(
        pA[0],
        pA[1],
        placement.cx,
        placement.cy,
        placement.radius,
        cos,
        sin
      );
      const [xB, yB] = transformPoint(
        pB[0],
        pB[1],
        placement.cx,
        placement.cy,
        placement.radius,
        cos,
        sin
      );
      const edgeDist = Math.hypot(xB - xA, yB - yA);
      if (edgeDist < 0.5) continue;
      const subdivisions = Math.max(1, Math.ceil(edgeDist / stepTarget));
      for (let s = 0; s < subdivisions; s++) {
        const t0 = s / subdivisions;
        const t1 = (s + 1) / subdivisions;
        pairs.push({
          x0: xA + (xB - xA) * t0,
          y0: yA + (yB - yA) * t0,
          x1: xA + (xB - xA) * t1,
          y1: yA + (yB - yA) * t1,
        });
      }
    }
  }
  return pairs;
}

/**
 * Stamps a solid wax-crayon impression modulated by the underlying paper tooth
 * heightmap onto the wax canvas, optionally followed by a crayon perimeter trace.
 */
export function drawWaxStamp(
  ctx: CanvasRenderingContext2D,
  opts: WaxStampOptions
): WaxCrumbParticle[] {
  const {
    placement,
    crayon,
    style,
    tipMode,
    sizeScale,
    pressure,
    wear,
    peel,
    crayonSettings,
    deterministicSeed = 1,
  } = opts;

  const shape = getStencilShapeById(placement.shapeId);
  const width = ctx.canvas.width;
  const height = ctx.canvas.height;
  const toothMap = getPaperToothMap();
  const crumbs: WaxCrumbParticle[] = [];

  if (style === 'fill' || style === 'both') {
    const pad = Math.ceil(placement.radius * 1.15) + 12;
    const minX = Math.max(0, Math.floor(placement.cx - pad));
    const minY = Math.max(0, Math.floor(placement.cy - pad));
    const maxX = Math.min(width - 1, Math.ceil(placement.cx + pad));
    const maxY = Math.min(height - 1, Math.ceil(placement.cy + pad));
    const bw = maxX - minX + 1;
    const bh = maxY - minY + 1;

    if (bw > 0 && bh > 0) {
      const maskCanvas = document.createElement('canvas');
      maskCanvas.width = bw;
      maskCanvas.height = bh;
      const mCtx = maskCanvas.getContext('2d');

      if (mCtx) {
        mCtx.fillStyle = '#FFFFFF';
        mCtx.strokeStyle = '#FFFFFF';
        traceContoursToCtx(
          mCtx,
          shape.contours,
          placement.cx - minX,
          placement.cy - minY,
          placement.radius,
          placement.rotationDeg
        );
        if (shape.openTrackWidth) {
          mCtx.lineCap = 'round';
          mCtx.lineJoin = 'round';
          mCtx.lineWidth = Math.max(8, shape.openTrackWidth * placement.radius);
          mCtx.stroke();
        } else {
          mCtx.fill();
        }

        const maskData = mCtx.getImageData(0, 0, bw, bh).data;
        const img = ctx.getImageData(minX, minY, bw, bh);
        const data = img.data;

        const [cr, cg, cb] = crayon.rgb;
        const isRainbow = Boolean(
          crayon.rainbowStops && crayon.rainbowStops.length >= 2
        );
        const crayonSeed = (cr * 7 + cg * 13 + cb * 19) | 0;
        const clampedOpacity = Math.max(0.2, Math.min(1, crayonSettings.waxOpacity));
        const clampedGrain = Math.max(
          0.35,
          Math.min(1.65, crayonSettings.grainContrast)
        );
        const formula = crayonSettings.formula;
        const formulaStrength =
          formula === 'soft'
            ? 1.2
            : formula === 'dry'
              ? 0.85
              : formula === 'glaze'
                ? 0.6
                : 1.0;
        const formulaToothExp =
          formula === 'soft'
            ? 0.78
            : formula === 'dry'
              ? 1.24
              : formula === 'glaze'
                ? 0.88
                : 1.0;
        const formulaMaxDeposit =
          formula === 'soft'
            ? 0.98
            : formula === 'dry'
              ? 0.9
              : formula === 'glaze'
                ? 0.74
                : 0.95;

        const clampedPressure = Math.max(0.01, Math.min(8.0, pressure));
        const burnishBoost = Math.min(1.15, Math.max(0, clampedPressure - 0.9));
        const ridgeExp = Math.max(
          0.42,
          (1.16 - burnishBoost * 0.62) * formulaToothExp * clampedGrain
        );
        const threshold = Math.max(0.04, (1.18 - clampedPressure * 0.74) * 0.42);
        const maxDeposit = Math.min(
          0.98,
          formulaMaxDeposit * (0.34 + clampedOpacity * 0.66)
        );

        for (let ly = 0; ly < bh; ly++) {
          const py = minY + ly;
          const ty = (py & TILE_MASK) * TILE_SIZE;
          const rowOff = ly * bw;

          for (let lx = 0; lx < bw; lx++) {
            const mIdx = (rowOff + lx) * 4;
            const maskA = maskData[mIdx + 3] / 255;
            if (maskA <= 0.015) continue;

            const px = minX + lx;
            const tooth = toothMap[ty + (px & TILE_MASK)];
            const grit = fastNoise(px, py);
            // Subtle 45-degree rubber/wax stamp rib texture
            const diagCoord = Math.round((px + py) * 0.65);
            const stampRib =
              0.86 + 0.14 * fastNoise(diagCoord, crayonSeed + deterministicSeed);

            const ridgeProfile = Math.pow(tooth, ridgeExp);
            const catchAmount =
              (ridgeProfile * 0.94 + grit * 0.12 * clampedGrain + burnishBoost * 0.25) *
                stampRib -
              threshold;
            if (catchAmount <= 0) continue;

            const deposit = Math.min(
              maxDeposit,
              catchAmount *
                (0.75 + clampedPressure * 0.42) *
                formulaStrength *
                clampedOpacity *
                maskA
            );
            if (deposit <= 0.012) continue;

            const [pxR, pxG, pxB] = isRainbow
              ? sampleRainbowRgbAtPhase(
                  crayon,
                  (lx + ly) / Math.max(100, bw + bh)
                )
              : [cr, cg, cb];

            const oldA = data[mIdx + 3] / 255;
            if (oldA < 0.004) {
              data[mIdx] = pxR;
              data[mIdx + 1] = pxG;
              data[mIdx + 2] = pxB;
              data[mIdx + 3] = Math.round(Math.min(1, deposit) * 255);
            } else {
              const glazeSoftener = formula === 'glaze' ? 0.85 : 0.7;
              const blend =
                deposit / (oldA + deposit * (glazeSoftener - burnishBoost * 0.15));
              const clampedBlend = Math.min(
                formula === 'glaze' ? 0.78 : 0.96,
                blend
              );
              data[mIdx] = Math.round(data[mIdx] + (pxR - data[mIdx]) * clampedBlend);
              data[mIdx + 1] = Math.round(
                data[mIdx + 1] + (pxG - data[mIdx + 1]) * clampedBlend
              );
              data[mIdx + 2] = Math.round(
                data[mIdx + 2] + (pxB - data[mIdx + 2]) * clampedBlend
              );
              const alphaCap = formula === 'glaze' ? 0.88 : 1;
              const newA = Math.min(
                alphaCap,
                oldA + deposit * (1 - oldA * (0.6 - burnishBoost * 0.22))
              );
              data[mIdx + 3] = Math.round(newA * 255);
            }
          }
        }
        if (crayonSettings.glitterFinish !== 'none') {
          sprinkleGlitterOverBuffer(
            data,
            bw,
            bh,
            minX,
            minY,
            crayonSettings.glitterFinish,
            crayonSettings.glitterDensity,
            crayon.rgb,
            deterministicSeed,
            maskData
          );
        }
        ctx.putImageData(img, minX, minY);
      }
    }
  }

  // Outline pass (or interior etched lines when both)
  if (style === 'outline' || style === 'both') {
    const pairs = buildShapeOutlinePairs(placement);
    const outlineTip: CrayonTipMode =
      style === 'both' && tipMode === 'side' ? 'classic' : tipMode;
    const outlineScale =
      style === 'both' ? Math.min(1, sizeScale * 0.78) : sizeScale;

    let outlinePhase = 0;
    for (let i = 0; i < pairs.length; i++) {
      const p = pairs[i];
      drawWaxCrayonSegment(ctx, {
        x0: p.x0,
        y0: p.y0,
        x1: p.x1,
        y1: p.y1,
        crayon,
        tipMode: outlineTip,
        pressure: style === 'both' ? Math.min(1.5, pressure * 1.08) : pressure,
        wear,
        peel,
        speedFactor: 0.2,
        sizeScale: outlineScale,
        formula: crayonSettings.formula,
        waxOpacity: crayonSettings.waxOpacity,
        grainContrast: crayonSettings.grainContrast,
        glossiness: crayonSettings.glossiness,
        tiltAngleDeg: crayonSettings.tiltAngleDeg,
        strokePhase: outlinePhase,
        glitterFinish: crayonSettings.glitterFinish,
        glitterDensity: crayonSettings.glitterDensity,
      });

      if (i % 3 === 0) {
        const spawned = spawnWaxCrumbsForSegment({
          x0: p.x0,
          y0: p.y0,
          x1: p.x1,
          y1: p.y1,
          crayon,
          tipMode: outlineTip,
          pressure,
          speedFactor: 0.22,
          sizeScale: outlineScale,
          deterministicSeed: deterministicSeed + i + 1,
          crumbLevel: crayonSettings.crumbLevel,
          formula: crayonSettings.formula,
          strokePhase: outlinePhase,
        });
        for (const c of spawned) crumbs.push(c);
      }
      outlinePhase += Math.hypot(p.x1 - p.x0, p.y1 - p.y0);
    }
  } else {
    // Subtle edge wax crumbs around a filled stamp press
    const crumbPairs = buildShapeOutlinePairs(placement);
    const stride = Math.max(4, Math.floor(crumbPairs.length / 8));
    for (let i = 0; i < crumbPairs.length; i += stride) {
      const p = crumbPairs[i];
      const spawned = spawnWaxCrumbsForSegment({
        x0: p.x0,
        y0: p.y0,
        x1: p.x1,
        y1: p.y1,
        crayon,
        tipMode: 'classic',
        pressure,
        speedFactor: 0.35,
        sizeScale: sizeScale * 0.75,
        deterministicSeed: deterministicSeed + i + 7,
        crumbLevel: crayonSettings.crumbLevel,
        formula: crayonSettings.formula,
      });
      for (const c of spawned) crumbs.push(c);
    }
  }

  return crumbs;
}
