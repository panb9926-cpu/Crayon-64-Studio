export type SymmetryMode =
  | 'off'
  | 'mirror-h'
  | 'mirror-v'
  | 'mirror-diag'
  | 'quad'
  | 'radial-6'
  | 'radial-8'
  | 'radial-12'
  | 'kaleido-12';

export type FunBrushMode =
  | 'crayon'
  | 'confetti'
  | 'stars'
  | 'star-sparkle'
  | 'point-star-trail'
  | 'glitter-glue'
  | 'gem-glitter'
  | 'fairy-dust'
  | 'bubbles'
  | 'splatter'
  | 'hearts'
  | 'rainbow-ribbon'
  | 'fireworks'
  | 'neon-glow'
  | 'music-notes'
  | 'paw-prints'
  | 'flower-petals'
  | 'butterflies'
  | 'lightning'
  | 'snowflakes'
  | 'pixel-blocks';

export type GlitterPaletteMode =
  | 'holo'
  | 'gold'
  | 'silver'
  | 'rose'
  | 'crayon';

export interface FunToolsConfig {
  symmetryMode: SymmetryMode;
  brushMode: FunBrushMode;
  spreadPx: number; // 12 .. 90
  itemScale: number; // 0.6 .. 2.4
  partyColors: boolean;
  glitterPalette: GlitterPaletteMode;
}

export const DEFAULT_FUN_TOOLS_CONFIG: FunToolsConfig = {
  symmetryMode: 'off',
  brushMode: 'crayon',
  spreadPx: 36,
  itemScale: 1.0,
  partyColors: true,
  glitterPalette: 'holo',
};

export interface SymmetrySegmentPair {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

export const PARTY_PALETTE = [
  '#DC2626',
  '#F97316',
  '#FACC15',
  '#22C55E',
  '#06B6D4',
  '#3B82F6',
  '#A855F7',
  '#EC4899',
];

function rotatePoint(
  x: number,
  y: number,
  cx: number,
  cy: number,
  angleRad: number
): [number, number] {
  const dx = x - cx;
  const dy = y - cy;
  const c = Math.cos(angleRad);
  const s = Math.sin(angleRad);
  return [cx + dx * c - dy * s, cy + dx * s + dy * c];
}

/**
 * Generates mirrored / kaleidoscope segment coordinates around the canvas center.
 */
export function getSymmetrySegmentPairs(
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  width: number,
  height: number,
  mode: SymmetryMode
): SymmetrySegmentPair[] {
  const pairs: SymmetrySegmentPair[] = [{x0, y0, x1, y1}];
  if (mode === 'off') return pairs;

  const cx = width * 0.5;
  const cy = height * 0.5;

  if (mode === 'mirror-h') {
    pairs.push({x0: width - x0, y0, x1: width - x1, y1});
    return pairs;
  }

  if (mode === 'mirror-v') {
    pairs.push({x0, y0: height - y0, x1, y1: height - y1});
    return pairs;
  }

  if (mode === 'mirror-diag') {
    const dx0 = x0 - cx;
    const dy0 = y0 - cy;
    const dx1 = x1 - cx;
    const dy1 = y1 - cy;
    pairs.push({x0: cx + dy0, y0: cy + dx0, x1: cx + dy1, y1: cy + dx1});
    pairs.push({x0: cx - dy0, y0: cy - dx0, x1: cx - dy1, y1: cy - dx1});
    pairs.push({x0: cx - dx0, y0: cy - dy0, x1: cx - dx1, y1: cy - dy1});
    return pairs;
  }

  if (mode === 'quad') {
    pairs.push({x0: width - x0, y0, x1: width - x1, y1});
    pairs.push({x0, y0: height - y0, x1, y1: height - y1});
    pairs.push({
      x0: width - x0,
      y0: height - y0,
      x1: width - x1,
      y1: height - y1,
    });
    return pairs;
  }

  if (mode === 'kaleido-12') {
    const sectors = 6;
    const mx0 = width - x0;
    const mx1 = width - x1;
    pairs.push({x0: mx0, y0, x1: mx1, y1});
    for (let i = 1; i < sectors; i++) {
      const angle = (Math.PI * 2 * i) / sectors;
      const [rx0, ry0] = rotatePoint(x0, y0, cx, cy, angle);
      const [rx1, ry1] = rotatePoint(x1, y1, cx, cy, angle);
      pairs.push({x0: rx0, y0: ry0, x1: rx1, y1: ry1});
      const [mrx0, mry0] = rotatePoint(mx0, y0, cx, cy, angle);
      const [mrx1, mry1] = rotatePoint(mx1, y1, cx, cy, angle);
      pairs.push({x0: mrx0, y0: mry0, x1: mrx1, y1: mry1});
    }
    return pairs;
  }

  const folds = mode === 'radial-12' ? 12 : mode === 'radial-8' ? 8 : 6;
  for (let i = 1; i < folds; i++) {
    const angle = (Math.PI * 2 * i) / folds;
    const [rx0, ry0] = rotatePoint(x0, y0, cx, cy, angle);
    const [rx1, ry1] = rotatePoint(x1, y1, cx, cy, angle);
    pairs.push({x0: rx0, y0: ry0, x1: rx1, y1: ry1});
  }
  return pairs;
}

function drawFivePointStar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  outerR: number,
  innerR: number,
  rot: number
): void {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const a = rot - Math.PI / 2 + (i * Math.PI) / 5;
    const px = x + Math.cos(a) * r;
    const py = y + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

function drawFourPointSparkle(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  outerR: number,
  innerR: number,
  rot: number
): void {
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const a = rot + (i * Math.PI) / 4;
    const px = x + Math.cos(a) * r;
    const py = y + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

function drawNPointStar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  points: number,
  outerR: number,
  innerR: number,
  rot: number
): void {
  const totalVerts = points * 2;
  ctx.beginPath();
  for (let i = 0; i < totalVerts; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const a = rot - Math.PI / 2 + (i * Math.PI) / points;
    const px = x + Math.cos(a) * r;
    const py = y + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

function drawHeartShape(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  rot: number
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(size, size);
  ctx.beginPath();
  ctx.moveTo(0, 0.35);
  ctx.bezierCurveTo(-0.55, -0.05, -0.62, -0.58, -0.24, -0.62);
  ctx.bezierCurveTo(-0.08, -0.64, 0, -0.46, 0, -0.34);
  ctx.bezierCurveTo(0, -0.46, 0.08, -0.64, 0.24, -0.62);
  ctx.bezierCurveTo(0.62, -0.58, 0.55, -0.05, 0, 0.35);
  ctx.closePath();
  ctx.restore();
}

function pickFunColor(
  activeHex: string,
  partyColors: boolean,
  customOffset = 0
): string {
  if (!partyColors) return activeHex;
  const idx = Math.floor(Math.random() * PARTY_PALETTE.length + customOffset) % PARTY_PALETTE.length;
  return PARTY_PALETTE[idx];
}

function drawHexagon(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  rot: number
): void {
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = rot + (i * Math.PI) / 3;
    const px = x + Math.cos(a) * r;
    const py = y + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

function drawDiamond(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  rot: number
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.beginPath();
  ctx.moveTo(0, -r * 1.15);
  ctx.lineTo(r * 0.78, 0);
  ctx.lineTo(0, r * 1.15);
  ctx.lineTo(-r * 0.78, 0);
  ctx.closePath();
  ctx.restore();
}

function getGlitterPaletteColors(
  palette: GlitterPaletteMode,
  activeHex: string
): string[] {
  switch (palette) {
    case 'gold':
      return ['#B45309', '#D97706', '#F59E0B', '#FACC15', '#FEF08A', '#FFFFFF'];
    case 'silver':
      return ['#64748B', '#94A3B8', '#CBD5E1', '#E2E8F0', '#F8FAFC', '#FFFFFF'];
    case 'rose':
      return ['#9D174D', '#EC4899', '#F472B6', '#FBCFE8', '#FDBA74', '#FFF1F2'];
    case 'crayon':
      return [activeHex, '#FFFFFF', '#FEF08A', activeHex];
    case 'holo':
    default:
      return ['#F472B6', '#C084FC', '#60A5FA', '#22D3EE', '#4ADE80', '#FDE047', '#FFFFFF'];
  }
}

export interface FunBrushDabOptions {
  x: number;
  y: number;
  mode: Exclude<FunBrushMode, 'crayon'>;
  activeHex: string;
  spreadPx: number;
  itemScale: number;
  partyColors: boolean;
  glitterPalette?: GlitterPaletteMode;
  pressure?: number;
  dirX?: number;
  dirY?: number;
  strokePhase?: number;
  stepIndex?: number;
  stencilMask?: Uint8Array | null;
}

/**
 * Draws playful confetti, stars, glossy bubbles, splatter droplets, hearts,
 * ribbons, fireworks, neon, music notes, paw prints, flowers, butterflies,
 * lightning, snowflakes, or pixel blocks onto the wax canvas.
 */
export function drawFunBrushDab(
  ctx: CanvasRenderingContext2D,
  opts: FunBrushDabOptions
): void {
  const {
    x,
    y,
    mode,
    activeHex,
    spreadPx,
    itemScale,
    partyColors,
    glitterPalette = 'holo',
    pressure = 1,
    dirX = 0,
    dirY = 0,
    strokePhase = 0,
    stepIndex = 0,
    stencilMask = null,
  } = opts;

  const width = ctx.canvas.width;
  const height = ctx.canvas.height;
  const safeScale = Math.max(0.5, Math.min(2.6, itemScale * (0.8 + Math.min(1.4, pressure) * 0.25)));

  const isInsideStencil = (px: number, py: number): boolean => {
    if (!stencilMask) return true;
    const ix = Math.round(px);
    const iy = Math.round(py);
    if (ix < 0 || ix >= width || iy < 0 || iy >= height) return false;
    return stencilMask[iy * width + ix] > 20;
  };

  ctx.save();

  if (mode === 'confetti') {
    const count = 4;
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const dist = Math.random() * spreadPx;
      const px = x + Math.cos(ang) * dist;
      const py = y + Math.sin(ang) * dist;
      if (!isInsideStencil(px, py)) continue;
      const color = pickFunColor(activeHex, partyColors);
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(Math.random() * Math.PI * 2);
      ctx.fillStyle = color;
      ctx.shadowColor = 'rgba(0,0,0,0.16)';
      ctx.shadowBlur = 2;
      ctx.shadowOffsetY = 1;
      const roll = Math.random();
      if (roll < 0.62) {
        const w = (7 + Math.random() * 9) * safeScale;
        const h = (3.5 + Math.random() * 4.5) * safeScale;
        ctx.fillRect(-w / 2, -h / 2, w, h);
      } else if (roll < 0.85) {
        ctx.beginPath();
        ctx.arc(0, 0, (3 + Math.random() * 3.5) * safeScale, 0, Math.PI * 2);
        ctx.fill();
      } else {
        const s = (5 + Math.random() * 5) * safeScale;
        ctx.beginPath();
        ctx.moveTo(0, -s);
        ctx.lineTo(s * 0.85, s * 0.65);
        ctx.lineTo(-s * 0.85, s * 0.65);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }
  } else if (mode === 'stars') {
    const count = 2;
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const dist = Math.random() * spreadPx * 0.88;
      const px = x + Math.cos(ang) * dist;
      const py = y + Math.sin(ang) * dist;
      if (!isInsideStencil(px, py)) continue;
      const outerR = (7 + Math.random() * 11) * safeScale;
      const innerR = outerR * 0.44;
      const rot = Math.random() * Math.PI * 2;
      const color = pickFunColor(activeHex, partyColors);
      ctx.save();
      drawFivePointStar(ctx, px, py, outerR, innerR, rot);
      ctx.fillStyle = color;
      ctx.fill();
      ctx.lineWidth = Math.max(1.1, 1.5 * safeScale);
      ctx.strokeStyle = 'rgba(255,255,255,0.8)';
      ctx.stroke();
      ctx.restore();
    }
  } else if (mode === 'star-sparkle') {
    const sparklePalette = ['#FEF08A', '#FDE047', '#FFFFFF', '#F9A8D4', '#67E8F9', '#C4B5FD', '#FCA5A5'];
    const pickStarlight = () =>
      partyColors
        ? sparklePalette[Math.floor(Math.random() * sparklePalette.length)]
        : Math.random() < 0.42
          ? '#FEF08A'
          : Math.random() < 0.65
            ? '#FFFFFF'
            : activeHex;

    // 1. Soft stardust mist spray specks
    const mistCount = 9;
    for (let i = 0; i < mistCount; i++) {
      const ang = Math.random() * Math.PI * 2;
      const dist = Math.pow(Math.random(), 0.78) * spreadPx * 1.15;
      const px = x + Math.cos(ang) * dist;
      const py = y + Math.sin(ang) * dist;
      if (!isInsideStencil(px, py)) continue;
      const r = (1.1 + Math.random() * 2.6) * safeScale;
      const col = pickStarlight();
      ctx.save();
      ctx.globalAlpha = 0.55 + Math.random() * 0.4;
      ctx.shadowColor = col;
      ctx.shadowBlur = 5 * safeScale;
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(px, py, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 2. Luminous 4-point diamond sparkles
    const sparkleCount = 3;
    for (let i = 0; i < sparkleCount; i++) {
      const ang = Math.random() * Math.PI * 2;
      const dist = Math.random() * spreadPx;
      const px = x + Math.cos(ang) * dist;
      const py = y + Math.sin(ang) * dist;
      if (!isInsideStencil(px, py)) continue;
      const outerR = (6 + Math.random() * 9.5) * safeScale;
      const innerR = outerR * 0.22;
      const rot = (Math.random() - 0.5) * 0.45;
      const col = pickStarlight();
      ctx.save();
      ctx.shadowColor = col;
      ctx.shadowBlur = 7 * safeScale;
      drawFourPointSparkle(ctx, px, py, outerR, innerR, rot);
      ctx.fillStyle = col;
      ctx.fill();
      // Bright pinhole glint in the core
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(px, py, Math.max(0.9, outerR * 0.16), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 3. Crisp 5-point stars with warm rim highlight
    const starCount = 2;
    for (let i = 0; i < starCount; i++) {
      const ang = Math.random() * Math.PI * 2;
      const dist = Math.random() * spreadPx * 0.92;
      const px = x + Math.cos(ang) * dist;
      const py = y + Math.sin(ang) * dist;
      if (!isInsideStencil(px, py)) continue;
      const outerR = (5.5 + Math.random() * 9.5) * safeScale;
      const innerR = outerR * 0.44;
      const rot = Math.random() * Math.PI * 2;
      const col = partyColors ? pickFunColor(activeHex, true) : pickStarlight();
      ctx.save();
      ctx.shadowColor = col;
      ctx.shadowBlur = 6 * safeScale;
      drawFivePointStar(ctx, px, py, outerR, innerR, rot);
      ctx.fillStyle = col;
      ctx.fill();
      ctx.lineWidth = Math.max(0.9, 1.2 * safeScale);
      ctx.strokeStyle = 'rgba(255,255,255,0.88)';
      ctx.stroke();
      ctx.restore();
    }

    // 4. Subtle trailing shimmer streak aligned with stroke movement
    const speed = Math.hypot(dirX, dirY);
    if (speed > 2.5 && isInsideStencil(x, y)) {
      const nx = dirX / speed;
      const ny = dirY / speed;
      const streakLen = Math.min(34, speed * 2.1) * safeScale;
      const perpX = -ny * (Math.random() - 0.5) * spreadPx * 0.7;
      const perpY = nx * (Math.random() - 0.5) * spreadPx * 0.7;
      const sx = x + perpX;
      const sy = y + perpY;
      const ex = sx - nx * streakLen;
      const ey = sy - ny * streakLen;
      const grad = ctx.createLinearGradient(sx, sy, ex, ey);
      const col = pickStarlight();
      grad.addColorStop(0, col);
      grad.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.save();
      ctx.strokeStyle = grad;
      ctx.lineWidth = Math.max(1.2, 2.2 * safeScale);
      ctx.lineCap = 'round';
      ctx.globalAlpha = 0.75;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(ex, ey);
      ctx.stroke();
      ctx.restore();
    }
  } else if (mode === 'point-star-trail') {
    const colors = getGlitterPaletteColors(glitterPalette, activeHex);
    const pickCol = () => colors[Math.floor(Math.random() * colors.length)];
    const speed = Math.hypot(dirX, dirY);
    const nx = speed > 0.5 ? dirX / speed : 1;
    const ny = speed > 0.5 ? dirY / speed : 0;

    // 1. Sharp multi-point stars (4-, 5-, 6-, and 8-point starbursts)
    const starCount = 3;
    for (let i = 0; i < starCount; i++) {
      const trailBack = i * 6 * safeScale;
      const ang = Math.random() * Math.PI * 2;
      const dist = Math.pow(Math.random(), 0.85) * spreadPx * 0.9;
      const px = x - nx * trailBack + Math.cos(ang) * dist;
      const py = y - ny * trailBack + Math.sin(ang) * dist;
      if (!isInsideStencil(px, py)) continue;

      const pointChoices = [4, 5, 6, 8];
      const points = pointChoices[Math.floor(Math.random() * pointChoices.length)];
      const outerR = (7 + Math.random() * 11) * safeScale * (i === 0 ? 1.08 : 0.82);
      const innerR =
        points === 4 ? outerR * 0.16 : points === 8 ? outerR * 0.24 : outerR * 0.28;
      const rot = (Math.random() - 0.5) * 0.55;
      const col = pickCol();

      ctx.save();
      ctx.shadowColor = col;
      ctx.shadowBlur = 8 * safeScale;
      drawNPointStar(ctx, px, py, points, outerR, innerR, rot);
      ctx.fillStyle = col;
      ctx.fill();
      ctx.lineWidth = Math.max(0.6, 0.9 * safeScale);
      ctx.strokeStyle = 'rgba(255,255,255,0.92)';
      ctx.stroke();

      // Razor-bright white core pinpoint
      ctx.shadowColor = '#FFFFFF';
      ctx.shadowBlur = 4 * safeScale;
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(px, py, Math.max(1.0, outerR * 0.17), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 2. Delicate pinpoint star specks fanning behind the stroke path
    const speckCount = 7;
    for (let i = 0; i < speckCount; i++) {
      const lag = Math.random() * 26 * safeScale;
      const jitter = (Math.random() - 0.5) * spreadPx * 1.15;
      const px = x - nx * lag - ny * jitter;
      const py = y - ny * lag + nx * jitter;
      if (!isInsideStencil(px, py)) continue;
      const col = pickCol();
      const r = (1.2 + Math.random() * 2.2) * safeScale;
      ctx.save();
      ctx.globalAlpha = 0.72 + Math.random() * 0.28;
      ctx.fillStyle = col;
      ctx.shadowColor = col;
      ctx.shadowBlur = 4 * safeScale;
      drawFourPointSparkle(ctx, px, py, r * 1.9, r * 0.35, 0);
      ctx.fill();
      ctx.restore();
    }
  } else if (mode === 'glitter-glue') {
    const colors = getGlitterPaletteColors(glitterPalette, activeHex);
    const pickG = () => colors[Math.floor(Math.random() * colors.length)];
    // Glossy translucent glue gel base
    if (isInsideStencil(x, y)) {
      const gelR = (10 + spreadPx * 0.22) * safeScale;
      ctx.save();
      const grad = ctx.createRadialGradient(
        x - gelR * 0.25,
        y - gelR * 0.25,
        gelR * 0.1,
        x,
        y,
        gelR
      );
      const baseTint = glitterPalette === 'gold'
        ? 'rgba(250, 204, 21, 0.30)'
        : glitterPalette === 'silver'
          ? 'rgba(226, 232, 240, 0.34)'
          : glitterPalette === 'rose'
            ? 'rgba(244, 114, 182, 0.28)'
            : glitterPalette === 'crayon'
              ? `${activeHex}44`
              : 'rgba(192, 132, 252, 0.26)';
      grad.addColorStop(0, 'rgba(255,255,255,0.45)');
      grad.addColorStop(0.6, baseTint);
      grad.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(x, y, gelR, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    // Packed hexagonal micro-glitter flakes suspended inside the glue
    const flakeCount = 12;
    for (let i = 0; i < flakeCount; i++) {
      const ang = Math.random() * Math.PI * 2;
      const dist = Math.pow(Math.random(), 0.72) * (10 + spreadPx * 0.34) * safeScale;
      const px = x + Math.cos(ang) * dist;
      const py = y + Math.sin(ang) * dist;
      if (!isInsideStencil(px, py)) continue;
      const col = pickG();
      const r = (1.6 + Math.random() * 2.8) * safeScale;
      ctx.save();
      drawHexagon(ctx, px, py, r, Math.random() * Math.PI);
      ctx.fillStyle = col;
      ctx.globalAlpha = 0.8 + Math.random() * 0.2;
      ctx.fill();
      if (Math.random() < 0.3) {
        ctx.fillStyle = '#FFFFFF';
        ctx.globalAlpha = 0.9;
        ctx.beginPath();
        ctx.arc(px - r * 0.2, py - r * 0.2, r * 0.36, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
    // Specular wet glint highlight
    if (Math.random() < 0.6 && isInsideStencil(x, y)) {
      const col = '#FFFFFF';
      ctx.save();
      ctx.shadowColor = col;
      ctx.shadowBlur = 5 * safeScale;
      drawFourPointSparkle(
        ctx,
        x + (Math.random() - 0.5) * 10 * safeScale,
        y + (Math.random() - 0.5) * 10 * safeScale,
        (5 + Math.random() * 5) * safeScale,
        1.2 * safeScale,
        0
      );
      ctx.fillStyle = col;
      ctx.fill();
      ctx.restore();
    }
  } else if (mode === 'gem-glitter') {
    const colors = getGlitterPaletteColors(glitterPalette, activeHex);
    const pickG = () => colors[Math.floor(Math.random() * colors.length)];
    const count = 2;
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const dist = Math.random() * spreadPx * 0.88;
      const px = x + Math.cos(ang) * dist;
      const py = y + Math.sin(ang) * dist;
      if (!isInsideStencil(px, py)) continue;
      const r = (5.5 + Math.random() * 7.5) * safeScale;
      const rot = Math.random() * Math.PI * 2;
      const col = pickG();
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.22)';
      ctx.shadowBlur = 3;
      ctx.shadowOffsetY = 1.5;
      const isHex = Math.random() < 0.52;
      if (isHex) drawHexagon(ctx, px, py, r, rot);
      else drawDiamond(ctx, px, py, r, rot);
      ctx.fillStyle = col;
      ctx.fill();
      ctx.lineWidth = Math.max(0.8, 1.1 * safeScale);
      ctx.strokeStyle = 'rgba(255,255,255,0.88)';
      ctx.stroke();

      // Inner faceted table reflection
      ctx.shadowColor = 'transparent';
      if (isHex) drawHexagon(ctx, px - r * 0.1, py - r * 0.1, r * 0.52, rot);
      else drawDiamond(ctx, px - r * 0.08, py - r * 0.08, r * 0.48, rot);
      ctx.fillStyle = 'rgba(255,255,255,0.52)';
      ctx.fill();
      ctx.restore();
    }
    // Bonus tiny sparkle catchlight
    if (Math.random() < 0.5 && isInsideStencil(x, y)) {
      const sx = x + (Math.random() - 0.5) * spreadPx * 0.8;
      const sy = y + (Math.random() - 0.5) * spreadPx * 0.8;
      ctx.save();
      drawFourPointSparkle(ctx, sx, sy, 5.5 * safeScale, 1.1 * safeScale, Math.PI / 4);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.restore();
    }
  } else if (mode === 'fairy-dust') {
    const colors = getGlitterPaletteColors(glitterPalette, activeHex);
    const pickG = () => colors[Math.floor(Math.random() * colors.length)];
    // Ultra-fine wide spray mist of twinkling holographic dust
    const dustCount = 22;
    for (let i = 0; i < dustCount; i++) {
      const ang = Math.random() * Math.PI * 2;
      const dist = Math.pow(Math.random(), 0.65) * spreadPx * 1.38;
      const px = x + Math.cos(ang) * dist;
      const py = y + Math.sin(ang) * dist;
      if (!isInsideStencil(px, py)) continue;
      const r = (0.7 + Math.random() * 1.9) * safeScale;
      const col = pickG();
      ctx.save();
      ctx.globalAlpha = 0.45 + Math.random() * 0.55;
      ctx.fillStyle = col;
      if (Math.random() < 0.35) {
        ctx.shadowColor = col;
        ctx.shadowBlur = 4 * safeScale;
      }
      ctx.beginPath();
      ctx.arc(px, py, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    // Delicate floating micro-sparkles
    if (Math.random() < 0.85) {
      const sx = x + (Math.random() - 0.5) * spreadPx * 1.6;
      const sy = y + (Math.random() - 0.5) * spreadPx * 1.6;
      if (isInsideStencil(sx, sy)) {
        const col = pickG();
        ctx.save();
        ctx.shadowColor = col;
        ctx.shadowBlur = 6 * safeScale;
        drawFourPointSparkle(ctx, sx, sy, (4.5 + Math.random() * 4.5) * safeScale, 0.9 * safeScale, 0);
        ctx.fillStyle = '#FFFFFF';
        ctx.fill();
        ctx.restore();
      }
    }
  } else if (mode === 'bubbles') {
    const ang = Math.random() * Math.PI * 2;
    const dist = Math.random() * spreadPx * 0.82;
    const px = x + Math.cos(ang) * dist;
    const py = y + Math.sin(ang) * dist;
    if (isInsideStencil(px, py)) {
      const r = (9 + Math.random() * 15) * safeScale;
      const color = pickFunColor(activeHex, partyColors);
      ctx.save();
      ctx.beginPath();
      ctx.arc(px, py, r, 0, Math.PI * 2);
      const grad = ctx.createRadialGradient(
        px - r * 0.3,
        py - r * 0.3,
        r * 0.08,
        px,
        py,
        r
      );
      grad.addColorStop(0, 'rgba(255,255,255,0.72)');
      grad.addColorStop(0.55, `${color}38`);
      grad.addColorStop(1, `${color}AA`);
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.lineWidth = Math.max(1.2, 1.6 * safeScale);
      ctx.strokeStyle = color;
      ctx.stroke();
      // Glossy reflection dot
      ctx.beginPath();
      ctx.ellipse(
        px - r * 0.34,
        py - r * 0.32,
        r * 0.24,
        r * 0.13,
        -0.6,
        0,
        Math.PI * 2
      );
      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      ctx.fill();
      ctx.restore();
    }
  } else if (mode === 'splatter') {
    const count = 8;
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const dist = Math.pow(Math.random(), 0.72) * spreadPx * 1.15;
      const px = x + Math.cos(ang) * dist;
      const py = y + Math.sin(ang) * dist;
      if (!isInsideStencil(px, py)) continue;
      const r = (1.8 + (1 - dist / Math.max(1, spreadPx * 1.2)) * 8.5 * Math.random()) * safeScale;
      ctx.fillStyle = pickFunColor(activeHex, partyColors);
      ctx.globalAlpha = 0.78 + Math.random() * 0.22;
      ctx.beginPath();
      ctx.arc(px, py, r, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (mode === 'hearts') {
    const ang = Math.random() * Math.PI * 2;
    const dist = Math.random() * spreadPx * 0.85;
    const px = x + Math.cos(ang) * dist;
    const py = y + Math.sin(ang) * dist;
    if (isInsideStencil(px, py)) {
      const size = (14 + Math.random() * 14) * safeScale;
      const rot = (Math.random() - 0.5) * 0.8;
      const color = partyColors
        ? ['#DC2626', '#EF4444', '#EC4899', '#F43F5E', '#FB7185', '#F97316'][
            Math.floor(Math.random() * 6)
          ]
        : activeHex;
      ctx.save();
      drawHeartShape(ctx, px, py, size, rot);
      ctx.fillStyle = color;
      ctx.fill();
      ctx.lineWidth = Math.max(1.2, 1.5 * safeScale);
      ctx.strokeStyle = 'rgba(255,255,255,0.75)';
      ctx.stroke();
      ctx.restore();
    }
  } else if (mode === 'rainbow-ribbon') {
    const bandColors = partyColors
      ? ['#EF4444', '#F97316', '#FACC15', '#22C55E', '#06B6D4', '#3B82F6', '#A855F7']
      : [activeHex, '#FFFFFF', activeHex, '#FDE047', activeHex];
    const speed = Math.hypot(dirX, dirY);
    const nx = speed > 0.4 ? dirX / speed : 1;
    const ny = speed > 0.4 ? dirY / speed : 0;
    const perpX = -ny;
    const perpY = nx;
    const wave = Math.sin(strokePhase * 0.04) * spreadPx * 0.22;
    const cx = x + perpX * wave;
    const cy = y + perpY * wave;
    if (isInsideStencil(cx, cy)) {
      const bandWidth = 3.2 * safeScale;
      const totalSpan = bandColors.length * bandWidth;
      const segLen = Math.max(14 * safeScale, Math.min(28 * safeScale, speed * 1.4 + 12 * safeScale));
      for (let b = 0; b < bandColors.length; b++) {
        const offset = (b - (bandColors.length - 1) / 2) * (bandWidth * 0.92);
        const bx = cx + perpX * offset;
        const by = cy + perpY * offset;
        ctx.save();
        ctx.strokeStyle = bandColors[b];
        ctx.lineWidth = bandWidth;
        ctx.lineCap = 'round';
        ctx.globalAlpha = 0.88;
        ctx.beginPath();
        ctx.moveTo(bx - nx * segLen * 0.55, by - ny * segLen * 0.55);
        ctx.lineTo(bx + nx * segLen * 0.55, by + ny * segLen * 0.55);
        ctx.stroke();
        ctx.restore();
      }
      // Subtle glossy highlight thread
      ctx.save();
      ctx.strokeStyle = 'rgba(255,255,255,0.45)';
      ctx.lineWidth = Math.max(1.2, totalSpan * 0.08);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx - nx * segLen * 0.45 - perpX * totalSpan * 0.16, cy - ny * segLen * 0.45 - perpY * totalSpan * 0.16);
      ctx.lineTo(cx + nx * segLen * 0.45 - perpX * totalSpan * 0.16, cy + ny * segLen * 0.45 - perpY * totalSpan * 0.16);
      ctx.stroke();
      ctx.restore();
    }
  } else if (mode === 'fireworks') {
    const px = x + (Math.random() - 0.5) * spreadPx * 0.8;
    const py = y + (Math.random() - 0.5) * spreadPx * 0.8;
    if (isInsideStencil(px, py)) {
      const burstR = (16 + Math.random() * 18) * safeScale;
      const rays = 14 + Math.floor(Math.random() * 6);
      const primary = pickFunColor(activeHex, partyColors);
      const secondary = pickFunColor(activeHex, partyColors, 3);
      ctx.save();
      ctx.lineCap = 'round';
      for (let i = 0; i < rays; i++) {
        const a = (Math.PI * 2 * i) / rays + (Math.random() - 0.5) * 0.16;
        const len = burstR * (0.65 + Math.random() * 0.42);
        const ex = px + Math.cos(a) * len;
        const ey = py + Math.sin(a) * len;
        const col = i % 2 === 0 ? primary : secondary;
        ctx.strokeStyle = col;
        ctx.shadowColor = col;
        ctx.shadowBlur = 5 * safeScale;
        ctx.lineWidth = (1.4 + Math.random() * 1.1) * safeScale;
        ctx.beginPath();
        ctx.moveTo(px + Math.cos(a) * len * 0.18, py + Math.sin(a) * len * 0.18);
        ctx.lineTo(ex, ey);
        ctx.stroke();
        // Bright tip ember
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(ex, ey, Math.max(1.1, 1.8 * safeScale), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#FEF08A';
      ctx.shadowColor = '#FACC15';
      ctx.shadowBlur = 7 * safeScale;
      ctx.beginPath();
      ctx.arc(px, py, 2.5 * safeScale, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  } else if (mode === 'neon-glow') {
    if (isInsideStencil(x, y)) {
      const col = partyColors
        ? hslToFunHex((strokePhase * 0.9) % 360, 96, 56)
        : activeHex;
      const speed = Math.hypot(dirX, dirY);
      const sx = speed > 0.2 ? x - dirX : x - 0.5;
      const sy = speed > 0.2 ? y - dirY : y - 0.5;
      const tubeW = 9.5 * safeScale;
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      // Wide outer neon bloom
      ctx.shadowColor = col;
      ctx.shadowBlur = 16 * safeScale;
      ctx.strokeStyle = col;
      ctx.lineWidth = tubeW;
      ctx.globalAlpha = 0.55;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(x, y);
      ctx.stroke();
      // Mid vibrant core
      ctx.shadowBlur = 8 * safeScale;
      ctx.globalAlpha = 0.92;
      ctx.lineWidth = tubeW * 0.58;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(x, y);
      ctx.stroke();
      // White-hot plasma filament
      ctx.shadowColor = '#FFFFFF';
      ctx.shadowBlur = 4 * safeScale;
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = Math.max(1.6, tubeW * 0.26);
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(x, y);
      ctx.stroke();
      ctx.restore();
    }
  } else if (mode === 'music-notes') {
    const px = x + (Math.random() - 0.5) * spreadPx * 0.9;
    const py = y + (Math.random() - 0.5) * spreadPx * 0.9;
    if (isInsideStencil(px, py)) {
      const col = pickFunColor(activeHex, partyColors);
      const s = (9 + Math.random() * 5) * safeScale;
      const rot = (Math.random() - 0.5) * 0.45;
      const kind = Math.random();
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(rot);
      ctx.fillStyle = col;
      ctx.strokeStyle = col;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.shadowColor = 'rgba(0,0,0,0.16)';
      ctx.shadowBlur = 2;
      if (kind < 0.55) {
        // Eighth note
        ctx.beginPath();
        ctx.ellipse(-s * 0.16, s * 0.42, s * 0.34, s * 0.24, -0.35, 0, Math.PI * 2);
        ctx.fill();
        ctx.lineWidth = Math.max(1.8, s * 0.15);
        ctx.beginPath();
        ctx.moveTo(s * 0.12, s * 0.36);
        ctx.lineTo(s * 0.12, -s * 0.58);
        ctx.quadraticCurveTo(s * 0.52, -s * 0.42, s * 0.46, -s * 0.08);
        ctx.stroke();
      } else {
        // Beamed double eighth notes
        ctx.beginPath();
        ctx.ellipse(-s * 0.34, s * 0.44, s * 0.28, s * 0.2, -0.35, 0, Math.PI * 2);
        ctx.ellipse(s * 0.28, s * 0.32, s * 0.28, s * 0.2, -0.35, 0, Math.PI * 2);
        ctx.fill();
        ctx.lineWidth = Math.max(1.7, s * 0.14);
        ctx.beginPath();
        ctx.moveTo(-s * 0.1, s * 0.38);
        ctx.lineTo(-s * 0.1, -s * 0.46);
        ctx.lineTo(s * 0.52, -s * 0.58);
        ctx.lineTo(s * 0.52, s * 0.26);
        ctx.stroke();
        ctx.lineWidth = Math.max(2.6, s * 0.24);
        ctx.beginPath();
        ctx.moveTo(-s * 0.1, -s * 0.46);
        ctx.lineTo(s * 0.52, -s * 0.58);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (mode === 'paw-prints') {
    const speed = Math.hypot(dirX, dirY);
    const travelAng = speed > 0.3 ? Math.atan2(dirY, dirX) : -Math.PI / 2;
    const strideSide = stepIndex % 2 === 0 ? 1 : -1;
    const perpX = -Math.sin(travelAng) * strideSide;
    const perpY = Math.cos(travelAng) * strideSide;
    const px = x + perpX * (spreadPx * 0.26);
    const py = y + perpY * (spreadPx * 0.26);
    if (isInsideStencil(px, py)) {
      const col = pickFunColor(activeHex, partyColors);
      const s = 8.5 * safeScale;
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(travelAng + Math.PI / 2);
      ctx.fillStyle = col;
      ctx.strokeStyle = 'rgba(255,255,255,0.65)';
      ctx.lineWidth = Math.max(0.8, 1.1 * safeScale);
      // Main metacarpal pad
      ctx.beginPath();
      ctx.ellipse(0, s * 0.24, s * 0.46, s * 0.38, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Four toe beans
      const toes: [number, number, number][] = [
        [-s * 0.5, -s * 0.22, -0.35],
        [-s * 0.18, -s * 0.46, -0.12],
        [s * 0.18, -s * 0.46, 0.12],
        [s * 0.5, -s * 0.22, 0.35],
      ];
      for (const [tx, ty, tilt] of toes) {
        ctx.beginPath();
        ctx.ellipse(tx, ty, s * 0.16, s * 0.22, tilt, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (mode === 'flower-petals') {
    const px = x + (Math.random() - 0.5) * spreadPx * 0.95;
    const py = y + (Math.random() - 0.5) * spreadPx * 0.95;
    if (isInsideStencil(px, py)) {
      const petalCol = pickFunColor(activeHex, partyColors);
      const r = (8 + Math.random() * 7) * safeScale;
      const petals = Math.random() < 0.5 ? 5 : 6;
      const baseRot = Math.random() * Math.PI * 2;
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(baseRot);
      ctx.fillStyle = petalCol;
      ctx.strokeStyle = 'rgba(255,255,255,0.75)';
      ctx.lineWidth = Math.max(0.8, 1.1 * safeScale);
      for (let i = 0; i < petals; i++) {
        const a = (Math.PI * 2 * i) / petals;
        ctx.save();
        ctx.rotate(a);
        ctx.beginPath();
        ctx.ellipse(0, -r * 0.56, r * 0.34, r * 0.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
      // Sunny golden stamen center
      ctx.fillStyle = '#FACC15';
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#CA8A04';
      ctx.lineWidth = Math.max(0.8, 1 * safeScale);
      ctx.stroke();
      ctx.restore();
    }
  } else if (mode === 'butterflies') {
    const px = x + (Math.random() - 0.5) * spreadPx * 0.95;
    const py = y + (Math.random() - 0.5) * spreadPx * 0.95;
    if (isInsideStencil(px, py)) {
      const wingCol = pickFunColor(activeHex, partyColors);
      const accentCol = pickFunColor(activeHex, true, 2);
      const s = (10 + Math.random() * 7) * safeScale;
      const speed = Math.hypot(dirX, dirY);
      const rot = (speed > 0.5 ? Math.atan2(dirY, dirX) + Math.PI / 2 : 0) + (Math.random() - 0.5) * 0.6;
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(rot);
      for (const side of [-1, 1]) {
        ctx.save();
        ctx.scale(side, 1);
        // Upper wing
        ctx.fillStyle = wingCol;
        ctx.beginPath();
        ctx.ellipse(s * 0.45, -s * 0.28, s * 0.52, s * 0.36, -0.35, 0, Math.PI * 2);
        ctx.fill();
        // Lower wing
        ctx.beginPath();
        ctx.ellipse(s * 0.36, s * 0.26, s * 0.38, s * 0.28, 0.3, 0, Math.PI * 2);
        ctx.fill();
        // Wing highlight spot
        ctx.fillStyle = accentCol;
        ctx.globalAlpha = 0.72;
        ctx.beginPath();
        ctx.arc(s * 0.5, -s * 0.28, s * 0.16, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      // Body + antennae
      ctx.strokeStyle = '#1E1B18';
      ctx.lineWidth = Math.max(1.4, s * 0.14);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.42);
      ctx.lineTo(0, s * 0.44);
      ctx.stroke();
      ctx.lineWidth = Math.max(0.9, s * 0.08);
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.4);
      ctx.quadraticCurveTo(-s * 0.22, -s * 0.68, -s * 0.32, -s * 0.72);
      ctx.moveTo(0, -s * 0.4);
      ctx.quadraticCurveTo(s * 0.22, -s * 0.68, s * 0.32, -s * 0.72);
      ctx.stroke();
      ctx.restore();
    }
  } else if (mode === 'lightning') {
    const px = x + (Math.random() - 0.5) * spreadPx * 0.55;
    const py = y + (Math.random() - 0.5) * spreadPx * 0.55;
    if (isInsideStencil(px, py)) {
      const boltCol = partyColors
        ? ['#38BDF8', '#FACC15', '#E879F9', '#22D3EE'][Math.floor(Math.random() * 4)]
        : activeHex;
      const speed = Math.hypot(dirX, dirY);
      const baseAng = speed > 0.5 ? Math.atan2(dirY, dirX) : Math.random() * Math.PI * 2;
      const segs = 4;
      const stepLen = (9 + Math.random() * 6) * safeScale;
      ctx.save();
      ctx.strokeStyle = boltCol;
      ctx.shadowColor = boltCol;
      ctx.shadowBlur = 10 * safeScale;
      ctx.lineWidth = Math.max(1.8, 2.5 * safeScale);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'miter';
      ctx.beginPath();
      let cx = px;
      let cy = py;
      ctx.moveTo(cx, cy);
      for (let i = 0; i < segs; i++) {
        const jag = (Math.random() - 0.5) * 1.35;
        cx += Math.cos(baseAng + jag) * stepLen;
        cy += Math.sin(baseAng + jag) * stepLen;
        ctx.lineTo(cx, cy);
        // Occasional static fork
        if (i === 1 && Math.random() < 0.75) {
          const forkAng = baseAng + (Math.random() < 0.5 ? 0.95 : -0.95);
          ctx.moveTo(cx, cy);
          ctx.lineTo(cx + Math.cos(forkAng) * stepLen * 0.85, cy + Math.sin(forkAng) * stepLen * 0.85);
          ctx.moveTo(cx, cy);
        }
      }
      ctx.stroke();
      // White hot core
      ctx.shadowBlur = 0;
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = Math.max(0.9, 1.1 * safeScale);
      ctx.stroke();
      ctx.restore();
    }
  } else if (mode === 'snowflakes') {
    const px = x + (Math.random() - 0.5) * spreadPx * 0.95;
    const py = y + (Math.random() - 0.5) * spreadPx * 0.95;
    if (isInsideStencil(px, py)) {
      const col = partyColors
        ? ['#BAE6FD', '#7DD3FC', '#E0F2FE', '#C7D2FE', '#FFFFFF'][Math.floor(Math.random() * 5)]
        : activeHex;
      const r = (9 + Math.random() * 8) * safeScale;
      const rot = Math.random() * Math.PI;
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(rot);
      ctx.strokeStyle = col;
      ctx.shadowColor = 'rgba(56, 189, 248, 0.45)';
      ctx.shadowBlur = 4 * safeScale;
      ctx.lineCap = 'round';
      ctx.lineWidth = Math.max(1.2, 1.55 * safeScale);
      for (let i = 0; i < 6; i++) {
        ctx.save();
        ctx.rotate((Math.PI * i) / 3);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, -r);
        // Crystalline V-branches
        ctx.moveTo(0, -r * 0.52);
        ctx.lineTo(-r * 0.25, -r * 0.74);
        ctx.moveTo(0, -r * 0.52);
        ctx.lineTo(r * 0.25, -r * 0.74);
        ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
    }
  } else if (mode === 'pixel-blocks') {
    const cell = Math.max(8, Math.round(12 * safeScale));
    const count = 3;
    for (let i = 0; i < count; i++) {
      const rx = x + (Math.random() - 0.5) * spreadPx * 1.1;
      const ry = y + (Math.random() - 0.5) * spreadPx * 1.1;
      const gx = Math.round(rx / cell) * cell;
      const gy = Math.round(ry / cell) * cell;
      if (!isInsideStencil(gx + cell * 0.5, gy + cell * 0.5)) continue;
      const col = pickFunColor(activeHex, partyColors);
      ctx.save();
      ctx.fillStyle = col;
      ctx.fillRect(gx, gy, cell - 1, cell - 1);
      // 8-bit bevel highlight
      ctx.fillStyle = 'rgba(255,255,255,0.34)';
      ctx.fillRect(gx, gy, cell - 1, Math.max(2, Math.round(cell * 0.18)));
      ctx.fillStyle = 'rgba(0,0,0,0.18)';
      ctx.fillRect(gx, gy + cell - 1 - Math.max(2, Math.round(cell * 0.18)), cell - 1, Math.max(2, Math.round(cell * 0.18)));
      ctx.restore();
    }
  }

  ctx.restore();
}

function hslToFunHex(h: number, s: number, l: number): string {
  const hue = ((h % 360) + 360) % 360;
  const sat = s / 100;
  const lig = l / 100;
  const a = sat * Math.min(lig, 1 - lig);
  const f = (n: number) => {
    const k = (n + hue / 30) % 12;
    const color = lig - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
    return Math.round(255 * color)
      .toString(16)
      .padStart(2, '0')
      .toUpperCase();
  };
  return `#${f(0)}${f(8)}${f(4)}`;
}

/**
 * Fires a festive burst of colorful confetti across the entire canvas sheet.
 */
export function drawConfettiBlast(
  ctx: CanvasRenderingContext2D,
  activeHex: string,
  partyColors: boolean,
  scale = 1.0
): void {
  const w = ctx.canvas.width;
  const h = ctx.canvas.height;
  for (let i = 0; i < 48; i++) {
    drawFunBrushDab(ctx, {
      x: Math.random() * w,
      y: Math.random() * h,
      mode: 'confetti',
      activeHex,
      spreadPx: 28,
      itemScale: scale * (0.9 + Math.random() * 0.4),
      partyColors,
      pressure: 1,
    });
  }
}

/**
 * Sprinkles a shimmering blanket of glitter flakes, sequins, and sparkles
 * across the entire canvas sheet using the selected glitter finish.
 */
export function drawGlitterBurst(
  ctx: CanvasRenderingContext2D,
  activeHex: string,
  glitterPalette: GlitterPaletteMode,
  scale = 1.0
): void {
  const w = ctx.canvas.width;
  const h = ctx.canvas.height;
  for (let i = 0; i < 64; i++) {
    const modeRoll = Math.random();
    const mode =
      modeRoll < 0.52 ? 'fairy-dust' : modeRoll < 0.82 ? 'gem-glitter' : 'star-sparkle';
    drawFunBrushDab(ctx, {
      x: Math.random() * w,
      y: Math.random() * h,
      mode,
      activeHex,
      spreadPx: mode === 'fairy-dust' ? 48 : 26,
      itemScale: scale * (0.72 + Math.random() * 0.45),
      partyColors: glitterPalette === 'holo',
      glitterPalette,
      pressure: 1,
    });
  }
}

/**
 * Launches multi-ring fireworks bursts across the entire canvas sheet.
 */
export function drawFireworksShow(
  ctx: CanvasRenderingContext2D,
  activeHex: string,
  partyColors: boolean,
  scale = 1.0
): void {
  const w = ctx.canvas.width;
  const h = ctx.canvas.height;
  for (let i = 0; i < 16; i++) {
    drawFunBrushDab(ctx, {
      x: w * 0.1 + Math.random() * w * 0.8,
      y: h * 0.1 + Math.random() * h * 0.72,
      mode: 'fireworks',
      activeHex,
      spreadPx: 22,
      itemScale: scale * (1.2 + Math.random() * 0.55),
      partyColors,
      pressure: 1.1,
    });
  }
}

/**
 * Floats a shower of translucent glossy bubbles across the canvas sheet.
 */
export function drawBubbleShower(
  ctx: CanvasRenderingContext2D,
  activeHex: string,
  partyColors: boolean,
  scale = 1.0
): void {
  const w = ctx.canvas.width;
  const h = ctx.canvas.height;
  for (let i = 0; i < 36; i++) {
    drawFunBrushDab(ctx, {
      x: Math.random() * w,
      y: Math.random() * h,
      mode: 'bubbles',
      activeHex,
      spreadPx: 24,
      itemScale: scale * (0.85 + Math.random() * 0.65),
      partyColors,
      pressure: 1,
    });
  }
}

/**
 * Scatters blooming wildflowers and colorful petals across the canvas sheet.
 */
export function drawFlowerShower(
  ctx: CanvasRenderingContext2D,
  activeHex: string,
  partyColors: boolean,
  scale = 1.0
): void {
  const w = ctx.canvas.width;
  const h = ctx.canvas.height;
  for (let i = 0; i < 34; i++) {
    drawFunBrushDab(ctx, {
      x: Math.random() * w,
      y: Math.random() * h,
      mode: 'flower-petals',
      activeHex,
      spreadPx: 26,
      itemScale: scale * (0.9 + Math.random() * 0.5),
      partyColors,
      pressure: 1,
    });
  }
}

/**
 * Scatters golden & holographic multi-point stars and sparkles across the canvas.
 */
export function drawStarShower(
  ctx: CanvasRenderingContext2D,
  activeHex: string,
  glitterPalette: GlitterPaletteMode,
  partyColors: boolean,
  scale = 1.0
): void {
  const w = ctx.canvas.width;
  const h = ctx.canvas.height;
  for (let i = 0; i < 28; i++) {
    drawFunBrushDab(ctx, {
      x: Math.random() * w,
      y: Math.random() * h,
      mode: i % 2 === 0 ? 'point-star-trail' : 'star-sparkle',
      activeHex,
      spreadPx: 30,
      itemScale: scale * (0.9 + Math.random() * 0.45),
      partyColors,
      glitterPalette,
      pressure: 1,
    });
  }
}
