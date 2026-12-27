import {ALL_64_CRAYONS} from '../data/crayons64';
import {getPaperToothMap} from './paperTexture';

export type PhotoImportMode = 'wax' | 'trace';
export type PhotoFitMode = 'contain' | 'cover';

export interface PhotoToWaxOptions {
  targetWidth: number;
  targetHeight: number;
  fit: PhotoFitMode;
  match64Palette: boolean;
  waxIntensity: number; // 0.45 .. 1.0
  paperSkipWhite: boolean;
}

const BAYER_4X4 = [
  0, 8, 2, 10,
  12, 4, 14, 6,
  3, 11, 1, 9,
  15, 7, 13, 5,
];

function fastHash(x: number, y: number): number {
  let n = Math.imul(x, 1597334677) ^ Math.imul(y, 3812015801);
  n = Math.imul(n ^ (n >>> 15), 2246822519);
  return ((n ^ (n >>> 13)) >>> 0) / 4294967295;
}

function findNearest64CrayonRgb(
  r: number,
  g: number,
  b: number
): [number, number, number] {
  let bestDist = Infinity;
  let bestRgb: [number, number, number] = [r, g, b];
  for (let i = 0; i < ALL_64_CRAYONS.length; i++) {
    const [cr, cg, cb] = ALL_64_CRAYONS[i].rgb;
    const dr = r - cr;
    const dg = g - cg;
    const db = b - cb;
    // Perceptual redmean-weighted Euclidean distance
    const rMean = (r + cr) * 0.5;
    const dist =
      (2 + rMean / 256) * dr * dr +
      4 * dg * dg +
      (2 + (255 - rMean) / 256) * db * db;
    if (dist < bestDist) {
      bestDist = dist;
      bestRgb = [cr, cg, cb];
    }
  }
  return bestRgb;
}

export function loadImageElementFromUrl(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Could not decode image file.'));
    img.src = url;
  });
}

/**
 * Converts a photo into a textured wax-crayon ImageData layer sized to the
 * studio sheet, using the cold-press paper tooth map, diagonal hand-rub
 * striations, and optional 64-crayon palette matching.
 */
export function renderPhotoToWaxImageData(
  img: HTMLImageElement,
  options: PhotoToWaxOptions
): ImageData {
  const {
    targetWidth,
    targetHeight,
    fit,
    match64Palette,
    waxIntensity,
    paperSkipWhite,
  } = options;

  const offscreen = document.createElement('canvas');
  offscreen.width = targetWidth;
  offscreen.height = targetHeight;
  const ctx = offscreen.getContext('2d', {willReadFrequently: true});
  if (!ctx) {
    return new ImageData(targetWidth, targetHeight);
  }

  ctx.clearRect(0, 0, targetWidth, targetHeight);

  const srcW = img.naturalWidth || img.width;
  const srcH = img.naturalHeight || img.height;
  if (srcW <= 0 || srcH <= 0) {
    return new ImageData(targetWidth, targetHeight);
  }

  const scale =
    fit === 'cover'
      ? Math.max(targetWidth / srcW, targetHeight / srcH)
      : Math.min((targetWidth * 0.94) / srcW, (targetHeight * 0.94) / srcH);
  const drawW = srcW * scale;
  const drawH = srcH * scale;
  const drawX = (targetWidth - drawW) * 0.5;
  const drawY = (targetHeight - drawH) * 0.5;

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, drawX, drawY, drawW, drawH);

  const srcData = ctx.getImageData(0, 0, targetWidth, targetHeight);
  const px = srcData.data;
  const out = new ImageData(targetWidth, targetHeight);
  const dst = out.data;

  const toothMap = getPaperToothMap();
  const TILE_MASK = 511;
  const TILE_SIZE = 512;

  // Hand-hatching direction (-35 deg)
  const cosA = Math.cos(-0.61);
  const sinA = Math.sin(-0.61);

  for (let y = 0; y < targetHeight; y++) {
    const ty = (y & TILE_MASK) * TILE_SIZE;
    const bayerRow = (y & 3) * 4;
    for (let x = 0; x < targetWidth; x++) {
      const idx = (y * targetWidth + x) * 4;
      const srcAlpha = px[idx + 3];
      if (srcAlpha < 18) continue;

      let r = px[idx];
      let g = px[idx + 1];
      let b = px[idx + 2];

      // Slight waxy saturation boost & warmth
      const avg = (r + g + b) / 3;
      r = Math.max(0, Math.min(255, Math.round(avg + (r - avg) * 1.14)));
      g = Math.max(0, Math.min(255, Math.round(avg + (g - avg) * 1.12)));
      b = Math.max(0, Math.min(255, Math.round(avg + (b - avg) * 1.1)));

      const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;

      // Diagonal wax crayon stroke striations
      const perp = -x * sinA + y * cosA;
      const along = x * cosA + y * sinA;
      const striation =
        0.78 +
        0.28 * fastHash(Math.round(perp * 0.68), Math.round(along * 0.08));

      const tooth = toothMap[ty + (x & TILE_MASK)];
      const grit = fastHash(x, y);

      if (match64Palette) {
        const dither = (BAYER_4X4[bayerRow + (x & 3)] / 16 - 0.5) * 34;
        const [qr, qg, qb] = findNearest64CrayonRgb(
          Math.max(0, Math.min(255, r + dither)),
          Math.max(0, Math.min(255, g + dither)),
          Math.max(0, Math.min(255, b + dither))
        );
        r = qr;
        g = qg;
        b = qb;
      }

      // Wax catch modulated by paper ridges & luminance
      const ridgeCatch = Math.pow(tooth, 1.12) * 0.88 + grit * 0.16;
      const lightFade =
        paperSkipWhite && lum > 0.9
          ? Math.max(0, 1 - (lum - 0.9) / 0.1)
          : 1;

      const coverage = Math.max(
        0,
        Math.min(
          0.95,
          (ridgeCatch * striation * (0.42 + waxIntensity * 0.72) - 0.08) *
            lightFade *
            (srcAlpha / 255)
        )
      );

      if (coverage <= 0.02) continue;

      dst[idx] = r;
      dst[idx + 1] = g;
      dst[idx + 2] = b;
      dst[idx + 3] = Math.round(coverage * 255);
    }
  }

  return out;
}
