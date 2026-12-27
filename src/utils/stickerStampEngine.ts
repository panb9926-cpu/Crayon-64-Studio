import {
  CrayonColor,
  CrayonSettingsConfig,
  sampleRainbowRgbAtPhase,
} from '../data/crayons64';
import {
  getStickerStampById,
  StickerPrimitive,
  StickerStampItem,
  StickerStampMode,
  StickerStampPlacement,
  WaxStampStyle,
} from '../data/stickerStampLibrary';
import {sprinkleGlitterOverBuffer} from './crayonEngine';
import {getPaperToothMap} from './paperTexture';
import {spawnWaxCrumbsForSegment, WaxCrumbParticle} from './waxCrumbs';

const TILE_MASK = 511;
const TILE_SIZE = 512;

export interface StickerColorway {
  id: string;
  label: string;
  /** CSS filter applied to full-color sticker artwork (undefined = original colors) */
  canvasFilter: string;
  /** Swatch preview gradient */
  swatch: string;
  /** Optional die-cut border tint */
  borderColor: string;
}

export const STICKER_COLORWAYS: StickerColorway[] = [
  {
    id: 'original',
    label: 'Classic',
    canvasFilter: 'none',
    swatch: 'linear-gradient(135deg, #F5B06C, #FCD116, #F45E86)',
    borderColor: '#FFFCF6',
  },
  {
    id: 'bubblegum',
    label: 'Bubblegum',
    canvasFilter: 'hue-rotate(-36deg) saturate(1.42) brightness(1.06)',
    swatch: 'linear-gradient(135deg, #FF5DA2, #FFADD2, #C084FC)',
    borderColor: '#FFF2F8',
  },
  {
    id: 'neon',
    label: 'Neon Pop',
    canvasFilter: 'saturate(1.9) contrast(1.08) brightness(1.08)',
    swatch: 'linear-gradient(135deg, #FF1493, #FAFF00, #00F5D4)',
    borderColor: '#FFFFF0',
  },
  {
    id: 'mint',
    label: 'Mint Fizz',
    canvasFilter: 'hue-rotate(115deg) saturate(1.3) brightness(1.05)',
    swatch: 'linear-gradient(135deg, #00E5B4, #67E8F9, #A7F3D0)',
    borderColor: '#F0FDFA',
  },
  {
    id: 'sunset',
    label: 'Sunset',
    canvasFilter: 'hue-rotate(-18deg) saturate(1.55) sepia(0.18)',
    swatch: 'linear-gradient(135deg, #FF5F00, #FF4D6D, #FFD000)',
    borderColor: '#FFF7ED',
  },
  {
    id: 'galaxy',
    label: 'Galaxy',
    canvasFilter: 'hue-rotate(195deg) saturate(1.45) brightness(1.02)',
    swatch: 'linear-gradient(135deg, #7C3AED, #EC4899, #38BDF8)',
    borderColor: '#F5F3FF',
  },
];

export function getStickerColorwayById(id?: string): StickerColorway {
  return (
    STICKER_COLORWAYS.find((c) => c.id === id) ?? STICKER_COLORWAYS[0]
  );
}

export interface StickerStampRecordSpec {
  placement: StickerStampPlacement;
  mode: StickerStampMode;
  dieCutBorder: boolean;
  paperBlend: boolean;
  waxStyle: WaxStampStyle;
  colorwayId?: string;
  customItem?: StickerStampItem;
  instanceId?: string;
}

export interface DrawStickerStampOptions {
  placement: StickerStampPlacement;
  mode: StickerStampMode;
  crayon: CrayonColor;
  pressure: number;
  crayonSettings: CrayonSettingsConfig;
  dieCutBorder?: boolean;
  paperBlend?: boolean;
  waxStyle?: WaxStampStyle;
  colorwayId?: string;
  customItem?: StickerStampItem;
  deterministicSeed?: number;
}

const stickerImageCache = new Map<string, HTMLImageElement>();

export function preloadCustomStickerImage(dataUrl: string): Promise<HTMLImageElement | null> {
  if (!dataUrl) return Promise.resolve(null);
  const existing = stickerImageCache.get(dataUrl);
  if (existing && existing.complete && existing.naturalWidth > 0) {
    return Promise.resolve(existing);
  }
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      stickerImageCache.set(dataUrl, img);
      resolve(img);
    };
    img.onerror = () => resolve(null);
    img.src = dataUrl;
  });
}

function getCachedStickerImage(dataUrl?: string): HTMLImageElement | null {
  if (!dataUrl) return null;
  const img = stickerImageCache.get(dataUrl);
  if (img && img.complete && img.naturalWidth > 0) return img;
  // Trigger eager background decode for subsequent stamps
  void preloadCustomStickerImage(dataUrl);
  return null;
}

function fastNoise(x: number, y: number): number {
  let n = Math.imul(x, 1597334677) ^ Math.imul(y, 3812015801);
  n = Math.imul(n ^ (n >>> 15), 2246822519);
  return ((n ^ (n >>> 13)) >>> 0) / 4294967295;
}

function tracePrimitivePath(
  ctx: CanvasRenderingContext2D,
  prim: StickerPrimitive
): Path2D | null {
  if (prim.kind === 'path') {
    return new Path2D(prim.d);
  }
  const p = new Path2D();
  if (prim.kind === 'circle') {
    p.arc(prim.cx, prim.cy, prim.r, 0, Math.PI * 2);
    return p;
  }
  if (prim.kind === 'ellipse') {
    const rotRad = ((prim.rotDeg ?? 0) * Math.PI) / 180;
    p.ellipse(prim.cx, prim.cy, prim.rx, prim.ry, rotRad, 0, Math.PI * 2);
    return p;
  }
  return null;
}

function renderStickerVector(
  ctx: CanvasRenderingContext2D,
  item: StickerStampItem,
  cx: number,
  cy: number,
  radius: number,
  rotationDeg: number,
  flipX: boolean,
  overrideFill?: string,
  overrideStroke?: string
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate((rotationDeg * Math.PI) / 180);
  ctx.scale(flipX ? -radius : radius, radius);

  for (const prim of item.layers) {
    if (prim.kind === 'text') {
      // Draw text at true pixel size so Canvas 2D avoids sub-pixel font metric quantization
      ctx.save();
      ctx.scale(1 / radius, 1 / radius);
      if (prim.opacity !== undefined) {
        ctx.globalAlpha *= prim.opacity;
      }
      const pxSize = Math.max(8, prim.fontSize * radius);
      const weight = prim.fontWeight ?? 900;
      const style = prim.fontStyle ?? 'normal';
      const family =
        prim.fontFamily ??
        '"Fredoka", "Nunito", "Arial Rounded MT Bold", "Trebuchet MS", system-ui, sans-serif';
      ctx.font = `${style} ${weight} ${pxSize}px ${family}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      const tx = prim.x * radius;
      const ty = prim.y * radius;
      const fillCol = overrideFill ?? prim.fill;
      const strokeCol = overrideStroke ?? prim.stroke;
      if (strokeCol && prim.strokeWidth) {
        ctx.strokeStyle = strokeCol;
        ctx.lineWidth = Math.max(1, prim.strokeWidth * radius);
        ctx.strokeText(prim.text, tx, ty);
      }
      if (fillCol) {
        ctx.fillStyle = fillCol;
        ctx.fillText(prim.text, tx, ty);
      }
      ctx.restore();
      continue;
    }

    const p = tracePrimitivePath(ctx, prim);
    if (!p) continue;
    ctx.save();
    if (prim.opacity !== undefined) {
      ctx.globalAlpha *= prim.opacity;
    }
    const fillCol = overrideFill ?? prim.fill;
    const strokeCol = overrideStroke ?? prim.stroke;
    if (fillCol) {
      ctx.fillStyle = fillCol;
      ctx.fill(p);
    }
    if (strokeCol && prim.strokeWidth) {
      ctx.strokeStyle = strokeCol;
      ctx.lineWidth = prim.strokeWidth;
      ctx.lineCap = prim.kind === 'path' && prim.lineCap ? prim.lineCap : 'round';
      ctx.lineJoin = prim.kind === 'path' && prim.lineJoin ? prim.lineJoin : 'round';
      ctx.stroke(p);
    }
    ctx.restore();
  }

  ctx.restore();

  if (item.imageDataUrl) {
    const img = getCachedStickerImage(item.imageDataUrl);
    if (img) {
      const box = radius * 1.84;
      const ratio = img.naturalWidth / Math.max(1, img.naturalHeight);
      const drawW = ratio > 1 ? box : box * ratio;
      const drawH = ratio > 1 ? box / ratio : box;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate((rotationDeg * Math.PI) / 180);
      ctx.scale(flipX ? -1 : 1, 1);
      if (overrideFill) {
        // Build solid tinted silhouette of the uploaded image for die-cut halo
        const tmp = document.createElement('canvas');
        tmp.width = Math.max(1, Math.ceil(drawW));
        tmp.height = Math.max(1, Math.ceil(drawH));
        const tCtx = tmp.getContext('2d');
        if (tCtx) {
          tCtx.drawImage(img, 0, 0, tmp.width, tmp.height);
          tCtx.globalCompositeOperation = 'source-in';
          tCtx.fillStyle = overrideFill;
          tCtx.fillRect(0, 0, tmp.width, tmp.height);
          ctx.drawImage(tmp, -drawW / 2, -drawH / 2, drawW, drawH);
        }
      } else {
        ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
      }
      ctx.restore();
    }
  }
}

/**
 * Stamps either a vivid die-cut sticker (with optional border, soft shadow, fun
 * colorway filter, and subtle paper tooth blend) or a textured wax crayon stamp
 * directly onto the wax canvas layer.
 */
export function drawStickerOrWaxStamp(
  ctx: CanvasRenderingContext2D,
  opts: DrawStickerStampOptions
): WaxCrumbParticle[] {
  const {
    placement,
    mode,
    crayon,
    pressure,
    crayonSettings,
    dieCutBorder = true,
    paperBlend = true,
    waxStyle = 'both',
    colorwayId = 'original',
    customItem,
    deterministicSeed = 1,
  } = opts;

  const item = getStickerStampById(placement.itemId, customItem);
  const width = ctx.canvas.width;
  const height = ctx.canvas.height;
  const radius = Math.max(24, Math.min(340, placement.radius));
  const flipX = Boolean(placement.flipX);

  // Bounding box with generous headroom for die-cut border & drop shadow
  const pad = Math.ceil(radius * 1.32) + 18;
  const minX = Math.max(0, Math.floor(placement.cx - pad));
  const minY = Math.max(0, Math.floor(placement.cy - pad));
  const maxX = Math.min(width - 1, Math.ceil(placement.cx + pad));
  const maxY = Math.min(height - 1, Math.ceil(placement.cy + pad));
  const bw = maxX - minX + 1;
  const bh = maxY - minY + 1;
  if (bw <= 0 || bh <= 0) return [];

  const localCx = placement.cx - minX;
  const localCy = placement.cy - minY;

  // =========================================================================
  // MODE A: Full-Color Die-Cut Sticker
  // =========================================================================
  if (mode === 'sticker') {
    const colorway = getStickerColorwayById(colorwayId);
    const layerCanvas = document.createElement('canvas');
    layerCanvas.width = bw;
    layerCanvas.height = bh;
    const lCtx = layerCanvas.getContext('2d');
    if (!lCtx) return [];

    // 1. Crisp die-cut sticker halo behind art
    if (dieCutBorder) {
      const silCanvas = document.createElement('canvas');
      silCanvas.width = bw;
      silCanvas.height = bh;
      const sCtx = silCanvas.getContext('2d');
      if (sCtx) {
        renderStickerVector(
          sCtx,
          item,
          localCx,
          localCy,
          radius,
          placement.rotationDeg,
          flipX,
          colorway.borderColor,
          colorway.borderColor
        );

        const borderRadiusPx = Math.max(4, Math.round(radius * 0.085));
        const steps = 16;
        lCtx.save();
        lCtx.shadowColor = 'rgba(28, 20, 12, 0.24)';
        lCtx.shadowBlur = Math.max(4, Math.round(radius * 0.065));
        lCtx.shadowOffsetX = 0;
        lCtx.shadowOffsetY = Math.max(2, Math.round(radius * 0.032));
        for (let i = 0; i < steps; i++) {
          const a = (i / steps) * Math.PI * 2;
          lCtx.drawImage(
            silCanvas,
            Math.cos(a) * borderRadiusPx,
            Math.sin(a) * borderRadiusPx
          );
          if (i === 0) {
            // Only apply outer shadow on first pass so border stays crisp
            lCtx.shadowColor = 'transparent';
            lCtx.shadowBlur = 0;
            lCtx.shadowOffsetY = 0;
          }
        }
        lCtx.drawImage(silCanvas, 0, 0);
        lCtx.restore();
      }
    }

    // 2. Render colorful sticker artwork (with optional fun colorway filter)
    const artCanvas = document.createElement('canvas');
    artCanvas.width = bw;
    artCanvas.height = bh;
    const aCtx = artCanvas.getContext('2d');
    if (aCtx) {
      if (colorway.canvasFilter !== 'none') {
        aCtx.filter = colorway.canvasFilter;
      }
      renderStickerVector(
        aCtx,
        item,
        localCx,
        localCy,
        radius,
        placement.rotationDeg,
        flipX
      );
      aCtx.filter = 'none';
      lCtx.drawImage(artCanvas, 0, 0);
    }

    // 3. Optional light matte paper-tooth kiss so sticker sits naturally on paper
    if (paperBlend) {
      const toothMap = getPaperToothMap();
      const sImg = lCtx.getImageData(0, 0, bw, bh);
      const sd = sImg.data;
      for (let ly = 0; ly < bh; ly++) {
        const ty = ((minY + ly) & TILE_MASK) * TILE_SIZE;
        const rowOff = ly * bw;
        for (let lx = 0; lx < bw; lx++) {
          const i = (rowOff + lx) * 4;
          const a = sd[i + 3];
          if (a < 8) continue;
          const tooth = toothMap[ty + ((minX + lx) & TILE_MASK)];
          // Gentle matte modulation (keeps sticker vivid & crisp!)
          const shade = 0.94 + (tooth - 0.5) * 0.14;
          sd[i] = Math.min(255, Math.max(0, Math.round(sd[i] * shade)));
          sd[i + 1] = Math.min(255, Math.max(0, Math.round(sd[i + 1] * shade)));
          sd[i + 2] = Math.min(255, Math.max(0, Math.round(sd[i + 2] * shade)));
        }
      }
      lCtx.putImageData(sImg, 0, 0);
    }

    ctx.drawImage(layerCanvas, minX, minY);
    return [];
  }

  // =========================================================================
  // MODE B: Pre-Drawn Wax Stamp (Active Crayon Color on Paper Tooth)
  // =========================================================================
  const maskCanvas = document.createElement('canvas');
  maskCanvas.width = bw;
  maskCanvas.height = bh;
  const mCtx = maskCanvas.getContext('2d');
  if (!mCtx) return [];

  const drawMaskedLayer = (
    targetCtx: CanvasRenderingContext2D,
    modePass: 'fill' | 'outline'
  ) => {
    targetCtx.save();
    targetCtx.translate(localCx, localCy);
    targetCtx.rotate((placement.rotationDeg * Math.PI) / 180);

    if (item.imageDataUrl) {
      const img = getCachedStickerImage(item.imageDataUrl);
      if (img) {
        const box = radius * 1.84;
        const ratio = img.naturalWidth / Math.max(1, img.naturalHeight);
        const drawW = ratio > 1 ? box : box * ratio;
        const drawH = ratio > 1 ? box / ratio : box;
        targetCtx.scale(flipX ? -1 : 1, 1);
        targetCtx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
        targetCtx.restore();
        return;
      }
    }

    targetCtx.scale(flipX ? -radius : radius, radius);

    const drawTextMask = (
      prim: Extract<StickerPrimitive, {kind: 'text'}>,
      color: string,
      strokeOnly: boolean
    ) => {
      targetCtx.save();
      targetCtx.scale(1 / radius, 1 / radius);
      const pxSize = Math.max(8, prim.fontSize * radius);
      const weight = prim.fontWeight ?? 900;
      const style = prim.fontStyle ?? 'normal';
      const family =
        prim.fontFamily ??
        '"Fredoka", "Nunito", "Arial Rounded MT Bold", "Trebuchet MS", system-ui, sans-serif';
      targetCtx.font = `${style} ${weight} ${pxSize}px ${family}`;
      targetCtx.textAlign = 'center';
      targetCtx.textBaseline = 'middle';
      targetCtx.lineJoin = 'round';
      targetCtx.lineCap = 'round';
      const tx = prim.x * radius;
      const ty = prim.y * radius;
      if (strokeOnly) {
        targetCtx.strokeStyle = color;
        targetCtx.lineWidth = Math.max(1.5, (prim.strokeWidth ?? 0.08) * radius * 0.9);
        targetCtx.strokeText(prim.text, tx, ty);
      } else {
        targetCtx.fillStyle = color;
        targetCtx.fillText(prim.text, tx, ty);
        if (prim.stroke && prim.strokeWidth) {
          targetCtx.strokeStyle = color;
          targetCtx.lineWidth = Math.max(1, prim.strokeWidth * radius * 0.45);
          targetCtx.strokeText(prim.text, tx, ty);
        }
      }
      targetCtx.restore();
    };

    if (modePass === 'fill') {
      // Solid silhouette
      for (const prim of item.layers) {
        if (!prim.inWaxMask) continue;
        if (prim.kind === 'text') {
          drawTextMask(prim, '#FFFFFF', false);
          continue;
        }
        const p = tracePrimitivePath(targetCtx, prim);
        if (!p) continue;
        if (prim.fill) {
          targetCtx.fillStyle = '#FFFFFF';
          targetCtx.fill(p);
        }
        if (prim.stroke && prim.strokeWidth) {
          targetCtx.strokeStyle = '#FFFFFF';
          targetCtx.lineWidth = Math.max(prim.strokeWidth, 0.045);
          targetCtx.lineCap = 'round';
          targetCtx.lineJoin = 'round';
          targetCtx.stroke(p);
        }
      }
      // Carve eyes, spots & interior etched lines out of the stamp mask
      targetCtx.globalCompositeOperation = 'destination-out';
      for (const prim of item.layers) {
        if (!prim.isWaxDetail && !prim.waxCutout) continue;
        if (prim.kind === 'text') {
          drawTextMask(prim, '#000000', !prim.waxCutout);
          continue;
        }
        const p = tracePrimitivePath(targetCtx, prim);
        if (!p) continue;
        if (prim.waxCutout && prim.fill) {
          targetCtx.fillStyle = '#000000';
          targetCtx.fill(p);
        }
        if (prim.isWaxDetail && prim.stroke && prim.strokeWidth) {
          targetCtx.strokeStyle = '#000000';
          targetCtx.lineWidth = Math.max(prim.strokeWidth * 0.95, 0.04);
          targetCtx.lineCap = 'round';
          targetCtx.lineJoin = 'round';
          targetCtx.stroke(p);
        }
      }
      targetCtx.globalCompositeOperation = 'source-over';
    } else {
      // Crisp inked outline + interior details stamp
      for (const prim of item.layers) {
        if (!prim.inWaxMask && !prim.isWaxDetail) continue;
        if (prim.kind === 'text') {
          drawTextMask(prim, '#FFFFFF', true);
          continue;
        }
        const p = tracePrimitivePath(targetCtx, prim);
        if (!p) continue;
        if (prim.waxCutout && prim.fill) {
          targetCtx.fillStyle = '#FFFFFF';
          targetCtx.fill(p);
        }
        if (prim.stroke && prim.strokeWidth) {
          targetCtx.strokeStyle = '#FFFFFF';
          targetCtx.lineWidth = Math.max(prim.strokeWidth * 1.15, 0.052);
          targetCtx.lineCap = 'round';
          targetCtx.lineJoin = 'round';
          targetCtx.stroke(p);
        } else if (prim.inWaxMask && prim.fill) {
          targetCtx.strokeStyle = '#FFFFFF';
          targetCtx.lineWidth = 0.058;
          targetCtx.lineJoin = 'round';
          targetCtx.stroke(p);
        }
      }
    }

    targetCtx.restore();
  };

  if (waxStyle === 'fill') {
    drawMaskedLayer(mCtx, 'fill');
  } else if (waxStyle === 'outline') {
    drawMaskedLayer(mCtx, 'outline');
  } else {
    // 'both': carved fill silhouette + reinforced outline rim
    drawMaskedLayer(mCtx, 'fill');
    drawMaskedLayer(mCtx, 'outline');
  }

  const maskData = mCtx.getImageData(0, 0, bw, bh).data;
  const img = ctx.getImageData(minX, minY, bw, bh);
  const data = img.data;
  const toothMap = getPaperToothMap();

  const [cr, cg, cb] = crayon.rgb;
  const isRainbow = Boolean(
    crayon.rainbowStops && crayon.rainbowStops.length >= 2
  );
  const crayonSeed = (cr * 7 + cg * 13 + cb * 19) | 0;
  const clampedOpacity = Math.max(0.25, Math.min(1, crayonSettings.waxOpacity));
  const clampedGrain = Math.max(
    0.35,
    Math.min(1.65, crayonSettings.grainContrast)
  );
  const clampedPressure = Math.max(0.05, Math.min(8.0, pressure));
  const burnishBoost = Math.min(1.15, Math.max(0, clampedPressure - 0.9));
  const ridgeExp = Math.max(0.45, (1.08 - burnishBoost * 0.56) * clampedGrain);
  const threshold = Math.max(0.03, (1.12 - clampedPressure * 0.72) * 0.38);

  for (let ly = 0; ly < bh; ly++) {
    const py = minY + ly;
    const ty = (py & TILE_MASK) * TILE_SIZE;
    const rowOff = ly * bw;

    for (let lx = 0; lx < bw; lx++) {
      const mIdx = (rowOff + lx) * 4;
      const maskA = maskData[mIdx + 3] / 255;
      if (maskA <= 0.02) continue;

      const px = minX + lx;
      const tooth = toothMap[ty + (px & TILE_MASK)];
      const grit = fastNoise(px, py);
      const diagCoord = Math.round((px + py) * 0.65);
      const stampRib =
        0.86 + 0.14 * fastNoise(diagCoord, crayonSeed + deterministicSeed);

      const ridgeProfile = Math.pow(tooth, ridgeExp);
      const catchAmount =
        (ridgeProfile * 0.95 + grit * 0.12 * clampedGrain + burnishBoost * 0.25) *
          stampRib -
        threshold;
      if (catchAmount <= 0) continue;

      const deposit = Math.min(
        0.96,
        catchAmount * (0.82 + clampedPressure * 0.42) * clampedOpacity * maskA
      );
      if (deposit <= 0.015) continue;

      const [pxR, pxG, pxB] = isRainbow
        ? sampleRainbowRgbAtPhase(crayon, (lx + ly) / Math.max(90, bw + bh))
        : [cr, cg, cb];

      const oldA = data[mIdx + 3] / 255;
      if (oldA < 0.004) {
        data[mIdx] = pxR;
        data[mIdx + 1] = pxG;
        data[mIdx + 2] = pxB;
        data[mIdx + 3] = Math.round(deposit * 255);
      } else {
        const blend = Math.min(0.95, deposit / (oldA + deposit * 0.68));
        data[mIdx] = Math.round(data[mIdx] + (pxR - data[mIdx]) * blend);
        data[mIdx + 1] = Math.round(
          data[mIdx + 1] + (pxG - data[mIdx + 1]) * blend
        );
        data[mIdx + 2] = Math.round(
          data[mIdx + 2] + (pxB - data[mIdx + 2]) * blend
        );
        data[mIdx + 3] = Math.round(
          Math.min(1, oldA + deposit * (1 - oldA * 0.56)) * 255
        );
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

  // Subtle scattered wax crumbs around stamp edges
  const crumbs: WaxCrumbParticle[] = [];
  const crumbCount = 8;
  for (let i = 0; i < crumbCount; i++) {
    const a = (i / crumbCount) * Math.PI * 2 + deterministicSeed * 0.41;
    const x0 = placement.cx + Math.cos(a) * radius * 0.72;
    const y0 = placement.cy + Math.sin(a) * radius * 0.72;
    const spawned = spawnWaxCrumbsForSegment({
      x0,
      y0,
      x1: x0 + Math.cos(a + 1.2) * 8,
      y1: y0 + Math.sin(a + 1.2) * 8,
      crayon,
      tipMode: 'classic',
      pressure,
      speedFactor: 0.35,
      sizeScale: 0.7,
      deterministicSeed: deterministicSeed + i * 11,
      crumbLevel: crayonSettings.crumbLevel,
      formula: crayonSettings.formula,
    });
    for (const c of spawned) crumbs.push(c);
  }
  return crumbs;
}
