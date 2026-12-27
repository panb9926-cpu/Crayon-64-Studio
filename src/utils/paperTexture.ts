import {PaperStock} from '../data/crayons64';

const TILE_SIZE = 512;

function hash2D(x: number, y: number, seed: number): number {
  let n = Math.imul(x & 511, 374761393) + Math.imul(y & 511, 668265263) + Math.imul(seed, 1442695041);
  n = (n ^ (n >>> 13)) * 1274126177;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

function tileableValueNoise(x: number, y: number, period: number, seed: number): number {
  const gx = (x / TILE_SIZE) * period;
  const gy = (y / TILE_SIZE) * period;
  const ix = Math.floor(gx);
  const iy = Math.floor(gy);
  const fx = gx - ix;
  const fy = gy - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);

  const x0 = ((ix % period) + period) % period;
  const y0 = ((iy % period) + period) % period;
  const x1 = (x0 + 1) % period;
  const y1 = (y0 + 1) % period;

  const v00 = hash2D(x0, y0, seed);
  const v10 = hash2D(x1, y0, seed);
  const v01 = hash2D(x0, y1, seed);
  const v11 = hash2D(x1, y1, seed);

  const nx0 = v00 + (v10 - v00) * ux;
  const nx1 = v01 + (v11 - v01) * ux;
  return nx0 + (nx1 - nx0) * uy;
}

let cachedToothMap: Float32Array | null = null;

/**
 * Generates a seamless 512x512 multi-octave paper tooth heightmap (values 0..1).
 * High values correspond to raised paper fibers (ridges) where wax catches first.
 */
export function getPaperToothMap(): Float32Array {
  if (cachedToothMap) return cachedToothMap;

  const map = new Float32Array(TILE_SIZE * TILE_SIZE);

  for (let y = 0; y < TILE_SIZE; y++) {
    for (let x = 0; x < TILE_SIZE; x++) {
      // Broad cold-press sheet undulation
      const broad = tileableValueNoise(x, y, 16, 11);
      // Medium fibrous tooth bumps
      const medium = tileableValueNoise(x, y, 48, 29);
      // Crisp fine paper grain (1-2px ridges)
      const fine = tileableValueNoise(x, y, 144, 53);
      // Micro grit for authentic wax catch
      const micro = hash2D(x, y, 97);

      // Subtle cross-weave bias typical of heavy drawing pads
      const weave =
        0.5 +
        0.25 * Math.sin((x / TILE_SIZE) * Math.PI * 2 * 64) +
        0.25 * Math.cos((y / TILE_SIZE) * Math.PI * 2 * 64);

      const raw = broad * 0.16 + medium * 0.34 + fine * 0.3 + micro * 0.14 + weave * 0.06;
      // Contrast stretch so ridges & valleys are crisp
      const stretched = Math.max(0, Math.min(1, (raw - 0.18) / 0.64));
      map[y * TILE_SIZE + x] = stretched;
    }
  }

  cachedToothMap = map;
  return map;
}

/**
 * Renders the visual textured paper sheet onto a 2D canvas.
 * When `deepRelief` is true, computes 2D Sobel normal-mapped raking studio light,
 * deeper valley ambient occlusion, and crisp ridge highlights for pronounced 3D relief.
 */
export function renderPaperBackground(
  canvas: HTMLCanvasElement,
  stock: PaperStock,
  deepRelief = false
): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const {width, height} = canvas;
  const tooth = getPaperToothMap();
  const img = ctx.createImageData(width, height);
  const data = img.data;

  const [hr, hg, hb] = stock.toothHighlight;
  const [sr, sg, sb] = stock.toothShadow;

  // In 3D relief mode, deepen valley shadow and brighten ridge highlight slightly
  const reliefSr = deepRelief ? Math.max(0, Math.round(sr * 0.88 - 8)) : sr;
  const reliefSg = deepRelief ? Math.max(0, Math.round(sg * 0.88 - 8)) : sg;
  const reliefSb = deepRelief ? Math.max(0, Math.round(sb * 0.88 - 8)) : sb;
  const reliefHr = deepRelief
    ? Math.min(255, Math.round(hr + (255 - hr) * 0.22))
    : hr;
  const reliefHg = deepRelief
    ? Math.min(255, Math.round(hg + (255 - hg) * 0.22))
    : hg;
  const reliefHb = deepRelief
    ? Math.min(255, Math.round(hb + (255 - hb) * 0.22))
    : hb;

  // Normalized top-left raking studio light direction (-0.68, -0.68, 0.27)
  const lx = -0.68;
  const ly = -0.68;
  const lz = 0.27;

  // Specialized classic green schoolroom chalkboard slate with fine matte grain,
  // faint powdery eraser smudges, and subtle chalk-dust patina.
  if (stock.id === 'chalkboard-green') {
    const baseR = 35;
    const baseG = 66;
    const baseB = 49;
    for (let y = 0; y < height; y++) {
      const ty = (y & 511) * TILE_SIZE;
      const ny = (y / height) * 2 - 1;
      // Soft horizontal eraser wipe bands
      const wipeBandA = tileableValueNoise(0, y, 7, 173);
      for (let x = 0; x < width; x++) {
        const nx = (x / width) * 2 - 1;
        const tx = x & 511;
        const t = tooth[ty + tx];
        // Broad hazy chalk clouding + horizontal eraser streaks
        const cloud = tileableValueNoise(x, y, 4, 211);
        const streakX = tileableValueNoise(Math.floor(x * 0.25), Math.floor(y * 1.15), 10, 263);
        const streakDiag = tileableValueNoise(
          Math.floor((x * 0.4 + y * 0.22) & 511),
          Math.floor((y * 0.9) & 511),
          8,
          307
        );
        const fineSlate = hash2D(x, y, 389);
        const speck = fineSlate > 0.992 ? 0.14 : fineSlate < 0.006 ? -0.08 : 0;

        // Concentrate faint eraser haze slightly toward center drawing zone
        const centerWeight = Math.max(0, 1 - (nx * nx * 0.55 + ny * ny * 0.72));
        const dust =
          Math.max(0, streakX * 0.5 + streakDiag * 0.35 + wipeBandA * 0.15 - 0.38) *
            0.22 *
            (0.35 + centerWeight * 0.85) +
          Math.max(0, cloud - 0.5) * 0.12 * centerWeight;

        const grain = (t - 0.5) * (deepRelief ? 0.2 : 0.13) + (fineSlate - 0.5) * 0.06;
        const vignette = 1 - (nx * nx * 0.08 + ny * ny * 0.1);
        // Subtle dust buildup along bottom ledge (like a real chalk tray!)
        const bottomEdge = y / Math.max(1, height);
        const trayDust =
          bottomEdge > 0.94
            ? ((bottomEdge - 0.94) / 0.06) * (0.08 + streakX * 0.12)
            : 0;

        const shadeBoost = dust + grain + speck + trayDust;
        const r = Math.max(0, Math.min(255, Math.round(baseR * vignette + shadeBoost * 165)));
        const g = Math.max(0, Math.min(255, Math.round(baseG * vignette + shadeBoost * 172)));
        const b = Math.max(0, Math.min(255, Math.round(baseB * vignette + shadeBoost * 160)));

        const idx = (y * width + x) * 4;
        data[idx] = r;
        data[idx + 1] = g;
        data[idx + 2] = b;
        data[idx + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);

    // Subtle soft eraser arc ghosts for authentic classroom slate warmth
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const smudges = [
      {cx: width * 0.28, cy: height * 0.42, rx: width * 0.19, ry: height * 0.08, rot: -0.14, a: 0.032},
      {cx: width * 0.64, cy: height * 0.54, rx: width * 0.24, ry: height * 0.095, rot: 0.09, a: 0.028},
      {cx: width * 0.46, cy: height * 0.3, rx: width * 0.16, ry: height * 0.06, rot: 0.04, a: 0.022},
    ];
    for (const s of smudges) {
      ctx.save();
      ctx.translate(s.cx, s.cy);
      ctx.rotate(s.rot);
      ctx.scale(1, s.ry / Math.max(1, s.rx));
      const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, s.rx);
      grad.addColorStop(0, `rgba(232, 240, 228, ${s.a})`);
      grad.addColorStop(0.55, `rgba(220, 232, 218, ${s.a * 0.45})`);
      grad.addColorStop(1, 'rgba(220, 232, 218, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, 0, s.rx, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();

    // Very subtle inner frame bevel shadow suggesting a mounted slate board
    ctx.save();
    const borderPx = Math.max(3, Math.round(Math.min(width, height) * 0.006));
    ctx.strokeStyle = 'rgba(10, 22, 15, 0.42)';
    ctx.lineWidth = borderPx * 2;
    ctx.strokeRect(0, 0, width, height);
    ctx.restore();
    return;
  }

  for (let y = 0; y < height; y++) {
    const ty = (y & 511) * TILE_SIZE;
    const tyPrev = ((y - 1) & 511) * TILE_SIZE;
    const tyNext = ((y + 1) & 511) * TILE_SIZE;
    const tyNext2 = ((y + 2) & 511) * TILE_SIZE;
    const ny = (y / height) * 2 - 1;

    for (let x = 0; x < width; x++) {
      const nx = (x / width) * 2 - 1;
      const tx = x & 511;
      const txPrev = (x - 1) & 511;
      const txNext = (x + 1) & 511;
      const txNext2 = (x + 2) & 511;

      const t = tooth[ty + tx];
      const vignette = 1 - (nx * nx + ny * ny) * (deepRelief ? 0.045 : 0.025);
      const fleck = hash2D(x, y, 313) > 0.9965 ? -0.09 : 0;

      let shade: number;
      if (deepRelief) {
        // Fine Sobel-style 3D surface gradient + 2px macro bevel
        const gx = (tooth[ty + txNext] - tooth[ty + txPrev]) * 2.55;
        const gy = (tooth[tyNext + tx] - tooth[tyPrev + tx]) * 2.55;
        const invLen = 1 / Math.sqrt(gx * gx + gy * gy + 1);
        const ndotl = Math.max(0, (-gx * lx - gy * ly + lz) * invLen);
        const macroBevel = (t - tooth[tyNext2 + txNext2]) * 0.42;
        const ao = Math.pow(t, 1.35) * 0.42;
        shade = Math.max(
          0,
          Math.min(1, ao + ndotl * 0.62 + macroBevel + fleck * 1.1)
        );
      } else {
        const diagT = tooth[tyNext + txNext];
        const bevel = (t - diagT) * 0.55;
        shade = Math.max(0, Math.min(1, t * 0.78 + 0.14 + bevel + fleck));
      }

      const idx = (y * width + x) * 4;
      data[idx] = Math.round(
        (reliefSr + (reliefHr - reliefSr) * shade) * vignette
      );
      data[idx + 1] = Math.round(
        (reliefSg + (reliefHg - reliefSg) * shade) * vignette
      );
      data[idx + 2] = Math.round(
        (reliefSb + (reliefHb - reliefSb) * shade) * vignette
      );
      data[idx + 3] = 255;
    }
  }

  ctx.putImageData(img, 0, 0);
}

let cachedReliefTileCanvas: HTMLCanvasElement | null = null;

function getReliefTileCanvas(): HTMLCanvasElement {
  if (cachedReliefTileCanvas) return cachedReliefTileCanvas;

  const tile = document.createElement('canvas');
  tile.width = TILE_SIZE;
  tile.height = TILE_SIZE;
  const tCtx = tile.getContext('2d');
  if (!tCtx) return tile;

  const tooth = getPaperToothMap();
  const img = tCtx.createImageData(TILE_SIZE, TILE_SIZE);
  const data = img.data;

  const lx = -0.68;
  const ly = -0.68;
  const lz = 0.27;

  for (let y = 0; y < TILE_SIZE; y++) {
    const ty = y * TILE_SIZE;
    const tyPrev = ((y - 1) & 511) * TILE_SIZE;
    const tyNext = ((y + 1) & 511) * TILE_SIZE;
    for (let x = 0; x < TILE_SIZE; x++) {
      const txPrev = (x - 1) & 511;
      const txNext = (x + 1) & 511;

      const gx = (tooth[ty + txNext] - tooth[ty + txPrev]) * 2.4;
      const gy = (tooth[tyNext + x] - tooth[tyPrev + x]) * 2.4;
      const invLen = 1 / Math.sqrt(gx * gx + gy * gy + 1);
      const ndotl = (-gx * lx - gy * ly + lz) * invLen;
      const delta = (ndotl - 0.34) * 140 + (tooth[ty + x] - 0.5) * 48;
      const lum = Math.max(24, Math.min(242, Math.round(128 + delta)));

      const idx = (ty + x) * 4;
      data[idx] = lum;
      data[idx + 1] = lum;
      data[idx + 2] = lum;
      data[idx + 3] = 255;
    }
  }

  tCtx.putImageData(img, 0, 0);
  cachedReliefTileCanvas = tile;
  return tile;
}

/**
 * Renders a neutral-gray 3D bump lighting map designed for soft-light compositing
 * over wax crayon strokes so raised paper tooth catches raking studio light.
 */
export function renderPaperReliefOverlay(canvas: HTMLCanvasElement): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const tile = getReliefTileCanvas();
  const pattern = ctx.createPattern(tile, 'repeat');
  if (!pattern) return;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = pattern;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
}

