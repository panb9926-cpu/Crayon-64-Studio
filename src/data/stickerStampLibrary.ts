export type StickerStampCategory =
  | 'animals'
  | 'stars'
  | 'flowers'
  | 'treats'
  | 'sky'
  | 'magic'
  | 'anime'
  | 'sports'
  | 'fun'
  | 'winter'
  | 'fairy'
  | 'holidays'
  | 'letters'
  | 'numbers'
  | 'custom';

export type StickerStampMode = 'sticker' | 'wax-stamp';

export type WaxStampStyle = 'fill' | 'outline' | 'both';

export type StickerPrimitive =
  | {
      kind: 'path';
      d: string;
      fill?: string;
      stroke?: string;
      strokeWidth?: number;
      lineCap?: CanvasLineCap;
      lineJoin?: CanvasLineJoin;
      opacity?: number;
      /** Used for wax-stamp mode: include in solid silhouette mask */
      inWaxMask?: boolean;
      /** Used for wax-stamp mode: include as carved/etched detail stroke */
      isWaxDetail?: boolean;
      /** Used for wax-stamp mode: exclude from solid mask (e.g. eye pupils/highlights) */
      waxCutout?: boolean;
    }
  | {
      kind: 'circle';
      cx: number;
      cy: number;
      r: number;
      fill?: string;
      stroke?: string;
      strokeWidth?: number;
      opacity?: number;
      inWaxMask?: boolean;
      isWaxDetail?: boolean;
      waxCutout?: boolean;
    }
  | {
      kind: 'ellipse';
      cx: number;
      cy: number;
      rx: number;
      ry: number;
      rotDeg?: number;
      fill?: string;
      stroke?: string;
      strokeWidth?: number;
      opacity?: number;
      inWaxMask?: boolean;
      isWaxDetail?: boolean;
      waxCutout?: boolean;
    }
  | {
      kind: 'text';
      text: string;
      x: number;
      y: number;
      fontSize: number;
      fontFamily?: string;
      fontWeight?: string | number;
      fontStyle?: 'normal' | 'italic';
      fill?: string;
      stroke?: string;
      strokeWidth?: number;
      opacity?: number;
      inWaxMask?: boolean;
      isWaxDetail?: boolean;
      waxCutout?: boolean;
    };

export interface StickerStampItem {
  id: string;
  name: string;
  category: StickerStampCategory;
  /** Vector layers for built-in and hand-drawn custom stickers */
  layers: StickerPrimitive[];
  /** Optional raster/SVG data URL for uploaded custom image stickers */
  imageDataUrl?: string;
  /** True for user-created custom stickers */
  isCustom?: boolean;
  /** Default border color for sticker mode */
  borderColor?: string;
}

export interface StickerStampPlacement {
  itemId: string;
  cx: number;
  cy: number;
  radius: number;
  rotationDeg: number;
  flipX?: boolean;
}

export interface StickerStampToolConfig {
  enabled: boolean;
  mode: StickerStampMode;
  itemId: string;
  radius: number;
  rotationDeg: number;
  flipX: boolean;
  dieCutBorder: boolean;
  paperBlend: boolean;
  waxStyle: WaxStampStyle;
  playfulScatter: boolean;
  colorwayId: string;
}

export const DEFAULT_STICKER_STAMP_CONFIG: StickerStampToolConfig = {
  enabled: false,
  mode: 'sticker',
  itemId: 'animal-cat',
  radius: 108,
  rotationDeg: 0,
  flipX: false,
  dieCutBorder: true,
  paperBlend: true,
  waxStyle: 'both',
  playfulScatter: false,
  colorwayId: 'original',
};

function starPath(
  points: number,
  outerR: number,
  innerR: number,
  cx = 0,
  cy = 0,
  startDeg = -90
): string {
  const pts: string[] = [];
  const total = points * 2;
  const startRad = (startDeg * Math.PI) / 180;
  for (let i = 0; i < total; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const a = startRad + (i / total) * Math.PI * 2;
    const x = cx + Math.cos(a) * r;
    const y = cy + Math.sin(a) * r;
    pts.push(`${i === 0 ? 'M' : 'L'}${x.toFixed(3)},${y.toFixed(3)}`);
  }
  return `${pts.join(' ')} Z`;
}

function petalEllipseLayers(
  count: number,
  dist: number,
  rx: number,
  ry: number,
  fill: string,
  stroke: string,
  strokeWidth: number,
  startDeg = -90
): StickerPrimitive[] {
  const arr: StickerPrimitive[] = [];
  for (let i = 0; i < count; i++) {
    const deg = startDeg + (i / count) * 360;
    const rad = (deg * Math.PI) / 180;
    arr.push({
      kind: 'ellipse',
      cx: Number((Math.cos(rad) * dist).toFixed(3)),
      cy: Number((Math.sin(rad) * dist).toFixed(3)),
      rx,
      ry,
      rotDeg: deg,
      fill,
      stroke,
      strokeWidth,
      inWaxMask: true,
    });
  }
  return arr;
}

const INK = '#2B221A';

export const STICKER_STAMP_LIBRARY: StickerStampItem[] = [
  // =========================================================================
  // ANIMALS (9)
  // =========================================================================
  {
    id: 'animal-cat',
    name: 'Kitty Cat',
    category: 'animals',
    layers: [
      // Left ear
      {
        kind: 'path',
        d: 'M -0.62,-0.16 L -0.74,-0.80 L -0.22,-0.46 Z',
        fill: '#F5B06C',
        stroke: INK,
        strokeWidth: 0.065,
        inWaxMask: true,
      },
      // Right ear
      {
        kind: 'path',
        d: 'M 0.62,-0.16 L 0.74,-0.80 L 0.22,-0.46 Z',
        fill: '#F5B06C',
        stroke: INK,
        strokeWidth: 0.065,
        inWaxMask: true,
      },
      // Inner ears
      {
        kind: 'path',
        d: 'M -0.56,-0.28 L -0.62,-0.62 L -0.34,-0.42 Z',
        fill: '#F4A2B2',
        isWaxDetail: true,
      },
      {
        kind: 'path',
        d: 'M 0.56,-0.28 L 0.62,-0.62 L 0.34,-0.42 Z',
        fill: '#F4A2B2',
        isWaxDetail: true,
      },
      // Head
      {
        kind: 'ellipse',
        cx: 0,
        cy: 0.14,
        rx: 0.72,
        ry: 0.62,
        fill: '#F9C78F',
        stroke: INK,
        strokeWidth: 0.065,
        inWaxMask: true,
      },
      // Forehead stripes
      {
        kind: 'path',
        d: 'M -0.14,-0.44 L -0.10,-0.24 M 0,-0.47 L 0,-0.22 M 0.14,-0.44 L 0.10,-0.24',
        stroke: '#C97B3A',
        strokeWidth: 0.055,
        lineCap: 'round',
        isWaxDetail: true,
      },
      // Cheeks
      {kind: 'circle', cx: -0.44, cy: 0.28, r: 0.11, fill: '#F79FA9', opacity: 0.65},
      {kind: 'circle', cx: 0.44, cy: 0.28, r: 0.11, fill: '#F79FA9', opacity: 0.65},
      // Eyes
      {kind: 'circle', cx: -0.28, cy: 0.08, r: 0.085, fill: INK, isWaxDetail: true, waxCutout: true},
      {kind: 'circle', cx: 0.28, cy: 0.08, r: 0.085, fill: INK, isWaxDetail: true, waxCutout: true},
      {kind: 'circle', cx: -0.31, cy: 0.05, r: 0.03, fill: '#FFFFFF'},
      {kind: 'circle', cx: 0.25, cy: 0.05, r: 0.03, fill: '#FFFFFF'},
      // Nose
      {
        kind: 'path',
        d: 'M -0.08,0.22 L 0.08,0.22 L 0,0.31 Z',
        fill: '#E57A90',
        stroke: INK,
        strokeWidth: 0.03,
        isWaxDetail: true,
      },
      // Smile
      {
        kind: 'path',
        d: 'M -0.18,0.36 Q -0.09,0.47 0,0.33 Q 0.09,0.47 0.18,0.36',
        stroke: INK,
        strokeWidth: 0.048,
        lineCap: 'round',
        isWaxDetail: true,
      },
      // Whiskers
      {
        kind: 'path',
        d: 'M -0.48,0.20 L -0.86,0.14 M -0.48,0.30 L -0.86,0.34 M 0.48,0.20 L 0.86,0.14 M 0.48,0.30 L 0.86,0.34',
        stroke: INK,
        strokeWidth: 0.042,
        lineCap: 'round',
        isWaxDetail: true,
      },
    ],
  },
  {
    id: 'animal-puppy',
    name: 'Happy Puppy',
    category: 'animals',
    layers: [
      // Floppy left ear
      {
        kind: 'ellipse',
        cx: -0.64,
        cy: 0.16,
        rx: 0.24,
        ry: 0.46,
        rotDeg: 18,
        fill: '#9F6B43',
        stroke: INK,
        strokeWidth: 0.065,
        inWaxMask: true,
      },
      // Floppy right ear
      {
        kind: 'ellipse',
        cx: 0.64,
        cy: 0.16,
        rx: 0.24,
        ry: 0.46,
        rotDeg: -18,
        fill: '#9F6B43',
        stroke: INK,
        strokeWidth: 0.065,
        inWaxMask: true,
      },
      // Head
      {
        kind: 'ellipse',
        cx: 0,
        cy: 0.06,
        rx: 0.62,
        ry: 0.60,
        fill: '#E5B98A',
        stroke: INK,
        strokeWidth: 0.065,
        inWaxMask: true,
      },
      // Eye patch
      {
        kind: 'ellipse',
        cx: 0.28,
        cy: -0.02,
        rx: 0.22,
        ry: 0.20,
        rotDeg: -14,
        fill: '#A8744A',
        opacity: 0.72,
      },
      // Muzzle
      {
        kind: 'ellipse',
        cx: 0,
        cy: 0.30,
        rx: 0.34,
        ry: 0.25,
        fill: '#FDF5EA',
        stroke: '#C59A70',
        strokeWidth: 0.03,
        isWaxDetail: true,
      },
      // Eyes
      {kind: 'circle', cx: -0.25, cy: -0.03, r: 0.08, fill: INK, isWaxDetail: true, waxCutout: true},
      {kind: 'circle', cx: 0.25, cy: -0.03, r: 0.08, fill: INK, isWaxDetail: true, waxCutout: true},
      {kind: 'circle', cx: -0.28, cy: -0.06, r: 0.028, fill: '#FFFFFF'},
      {kind: 'circle', cx: 0.22, cy: -0.06, r: 0.028, fill: '#FFFFFF'},
      // Nose
      {kind: 'ellipse', cx: 0, cy: 0.19, rx: 0.13, ry: 0.095, fill: '#2B221A', isWaxDetail: true, waxCutout: true},
      {kind: 'ellipse', cx: -0.04, cy: 0.16, rx: 0.04, ry: 0.025, fill: '#FFFFFF', opacity: 0.65},
      // Tongue
      {
        kind: 'path',
        d: 'M -0.09,0.39 L 0.09,0.39 L 0.09,0.52 Q 0,0.62 -0.09,0.52 Z',
        fill: '#F06A82',
        stroke: INK,
        strokeWidth: 0.04,
        isWaxDetail: true,
      },
      // Smile
      {
        kind: 'path',
        d: 'M -0.18,0.35 Q -0.09,0.45 0,0.32 Q 0.09,0.45 0.18,0.35',
        stroke: INK,
        strokeWidth: 0.048,
        lineCap: 'round',
        isWaxDetail: true,
      },
    ],
  },
  {
    id: 'animal-bunny',
    name: 'Bunny',
    category: 'animals',
    layers: [
      // Long left ear
      {
        kind: 'ellipse',
        cx: -0.32,
        cy: -0.44,
        rx: 0.18,
        ry: 0.46,
        rotDeg: -10,
        fill: '#F8F2EC',
        stroke: INK,
        strokeWidth: 0.065,
        inWaxMask: true,
      },
      // Long right ear
      {
        kind: 'ellipse',
        cx: 0.32,
        cy: -0.44,
        rx: 0.18,
        ry: 0.46,
        rotDeg: 10,
        fill: '#F8F2EC',
        stroke: INK,
        strokeWidth: 0.065,
        inWaxMask: true,
      },
      // Inner pink ears
      {
        kind: 'ellipse',
        cx: -0.31,
        cy: -0.44,
        rx: 0.085,
        ry: 0.29,
        rotDeg: -10,
        fill: '#F6B5C5',
        isWaxDetail: true,
      },
      {
        kind: 'ellipse',
        cx: 0.31,
        cy: -0.44,
        rx: 0.085,
        ry: 0.29,
        rotDeg: 10,
        fill: '#F6B5C5',
        isWaxDetail: true,
      },
      // Head
      {
        kind: 'ellipse',
        cx: 0,
        cy: 0.24,
        rx: 0.62,
        ry: 0.54,
        fill: '#FBF7F2',
        stroke: INK,
        strokeWidth: 0.065,
        inWaxMask: true,
      },
      // Blush cheeks
      {kind: 'circle', cx: -0.36, cy: 0.36, r: 0.11, fill: '#F7A8B8', opacity: 0.7},
      {kind: 'circle', cx: 0.36, cy: 0.36, r: 0.11, fill: '#F7A8B8', opacity: 0.7},
      // Eyes
      {kind: 'circle', cx: -0.23, cy: 0.18, r: 0.075, fill: INK, isWaxDetail: true, waxCutout: true},
      {kind: 'circle', cx: 0.23, cy: 0.18, r: 0.075, fill: INK, isWaxDetail: true, waxCutout: true},
      {kind: 'circle', cx: -0.255, cy: 0.155, r: 0.025, fill: '#FFFFFF'},
      {kind: 'circle', cx: 0.205, cy: 0.155, r: 0.025, fill: '#FFFFFF'},
      // Nose
      {
        kind: 'path',
        d: 'M -0.07,0.32 Q 0,0.28 0.07,0.32 L 0,0.40 Z',
        fill: '#EF8AA2',
        stroke: INK,
        strokeWidth: 0.03,
        isWaxDetail: true,
      },
      // Smile + tiny teeth
      {
        kind: 'path',
        d: 'M -0.14,0.45 Q -0.06,0.54 0,0.42 Q 0.06,0.54 0.14,0.45',
        stroke: INK,
        strokeWidth: 0.045,
        lineCap: 'round',
        isWaxDetail: true,
      },
      {
        kind: 'path',
        d: 'M -0.06,0.48 L -0.06,0.58 L 0.06,0.58 L 0.06,0.48',
        fill: '#FFFFFF',
        stroke: INK,
        strokeWidth: 0.032,
      },
    ],
  },
  {
    id: 'animal-bear',
    name: 'Teddy Bear',
    category: 'animals',
    layers: [
      {kind: 'circle', cx: -0.54, cy: -0.44, r: 0.25, fill: '#A87148', stroke: INK, strokeWidth: 0.065, inWaxMask: true},
      {kind: 'circle', cx: 0.54, cy: -0.44, r: 0.25, fill: '#A87148', stroke: INK, strokeWidth: 0.065, inWaxMask: true},
      {kind: 'circle', cx: -0.54, cy: -0.44, r: 0.12, fill: '#DFB690', isWaxDetail: true},
      {kind: 'circle', cx: 0.54, cy: -0.44, r: 0.12, fill: '#DFB690', isWaxDetail: true},
      {
        kind: 'ellipse',
        cx: 0,
        cy: 0.08,
        rx: 0.68,
        ry: 0.62,
        fill: '#B57B4E',
        stroke: INK,
        strokeWidth: 0.065,
        inWaxMask: true,
      },
      {kind: 'ellipse', cx: 0, cy: 0.28, rx: 0.30, ry: 0.24, fill: '#EED0AD', isWaxDetail: true},
      {kind: 'circle', cx: -0.27, cy: -0.03, r: 0.075, fill: INK, isWaxDetail: true, waxCutout: true},
      {kind: 'circle', cx: 0.27, cy: -0.03, r: 0.075, fill: INK, isWaxDetail: true, waxCutout: true},
      {kind: 'circle', cx: -0.29, cy: -0.055, r: 0.025, fill: '#FFFFFF'},
      {kind: 'circle', cx: 0.25, cy: -0.055, r: 0.025, fill: '#FFFFFF'},
      {kind: 'ellipse', cx: 0, cy: 0.20, rx: 0.11, ry: 0.08, fill: INK, isWaxDetail: true, waxCutout: true},
      {
        kind: 'path',
        d: 'M -0.15,0.34 Q -0.07,0.44 0,0.31 Q 0.07,0.44 0.15,0.34',
        stroke: INK,
        strokeWidth: 0.045,
        lineCap: 'round',
        isWaxDetail: true,
      },
    ],
  },
  {
    id: 'animal-fox',
    name: 'Red Fox',
    category: 'animals',
    layers: [
      // Ears
      {
        kind: 'path',
        d: 'M -0.62,-0.10 L -0.68,-0.84 L -0.16,-0.46 Z',
        fill: '#DC612A',
        stroke: INK,
        strokeWidth: 0.065,
        inWaxMask: true,
      },
      {
        kind: 'path',
        d: 'M 0.62,-0.10 L 0.68,-0.84 L 0.16,-0.46 Z',
        fill: '#DC612A',
        stroke: INK,
        strokeWidth: 0.065,
        inWaxMask: true,
      },
      // Inner ear tips
      {
        kind: 'path',
        d: 'M -0.54,-0.28 L -0.58,-0.64 L -0.28,-0.40 Z',
        fill: '#3A2820',
        isWaxDetail: true,
      },
      {
        kind: 'path',
        d: 'M 0.54,-0.28 L 0.58,-0.64 L 0.28,-0.40 Z',
        fill: '#3A2820',
        isWaxDetail: true,
      },
      // Head diamond-round
      {
        kind: 'path',
        d: 'M 0,-0.52 C 0.58,-0.52 0.88,-0.02 0.78,0.22 C 0.62,0.56 0.24,0.72 0,0.76 C -0.24,0.72 -0.62,0.56 -0.78,0.22 C -0.88,-0.02 -0.58,-0.52 0,-0.52 Z',
        fill: '#E56D34',
        stroke: INK,
        strokeWidth: 0.065,
        inWaxMask: true,
      },
      // Cream cheeks
      {
        kind: 'path',
        d: 'M -0.74,0.18 Q -0.34,0.10 -0.14,0.44 L 0,0.72 Q -0.50,0.58 -0.74,0.18 Z',
        fill: '#FFF6E8',
        isWaxDetail: true,
      },
      {
        kind: 'path',
        d: 'M 0.74,0.18 Q 0.34,0.10 0.14,0.44 L 0,0.72 Q 0.50,0.58 0.74,0.18 Z',
        fill: '#FFF6E8',
        isWaxDetail: true,
      },
      // Eyes
      {kind: 'circle', cx: -0.29, cy: 0.08, r: 0.075, fill: INK, isWaxDetail: true, waxCutout: true},
      {kind: 'circle', cx: 0.29, cy: 0.08, r: 0.075, fill: INK, isWaxDetail: true, waxCutout: true},
      {kind: 'circle', cx: -0.31, cy: 0.05, r: 0.025, fill: '#FFFFFF'},
      {kind: 'circle', cx: 0.27, cy: 0.05, r: 0.025, fill: '#FFFFFF'},
      // Nose
      {kind: 'ellipse', cx: 0, cy: 0.64, rx: 0.12, ry: 0.09, fill: INK, isWaxDetail: true, waxCutout: true},
    ],
  },
  {
    id: 'animal-owl',
    name: 'Wise Owl',
    category: 'animals',
    layers: [
      // Ear tufts
      {kind: 'path', d: 'M -0.52,-0.32 L -0.56,-0.80 L -0.18,-0.56 Z', fill: '#7B5A42', stroke: INK, strokeWidth: 0.06, inWaxMask: true},
      {kind: 'path', d: 'M 0.52,-0.32 L 0.56,-0.80 L 0.18,-0.56 Z', fill: '#7B5A42', stroke: INK, strokeWidth: 0.06, inWaxMask: true},
      // Body
      {kind: 'ellipse', cx: 0, cy: 0.08, rx: 0.60, ry: 0.68, fill: '#8B6548', stroke: INK, strokeWidth: 0.065, inWaxMask: true},
      // Belly
      {kind: 'ellipse', cx: 0, cy: 0.36, rx: 0.36, ry: 0.34, fill: '#EFE1C6', isWaxDetail: true},
      // Wings
      {kind: 'ellipse', cx: -0.56, cy: 0.26, rx: 0.15, ry: 0.34, rotDeg: 14, fill: '#6D4D35', stroke: INK, strokeWidth: 0.05, inWaxMask: true},
      {kind: 'ellipse', cx: 0.56, cy: 0.26, rx: 0.15, ry: 0.34, rotDeg: -14, fill: '#6D4D35', stroke: INK, strokeWidth: 0.05, inWaxMask: true},
      // Big eyes
      {kind: 'circle', cx: -0.25, cy: -0.16, r: 0.23, fill: '#FFFDF7', stroke: INK, strokeWidth: 0.05, isWaxDetail: true},
      {kind: 'circle', cx: 0.25, cy: -0.16, r: 0.23, fill: '#FFFDF7', stroke: INK, strokeWidth: 0.05, isWaxDetail: true},
      {kind: 'circle', cx: -0.23, cy: -0.16, r: 0.11, fill: INK, waxCutout: true},
      {kind: 'circle', cx: 0.23, cy: -0.16, r: 0.11, fill: INK, waxCutout: true},
      {kind: 'circle', cx: -0.27, cy: -0.20, r: 0.04, fill: '#FFFFFF'},
      {kind: 'circle', cx: 0.19, cy: -0.20, r: 0.04, fill: '#FFFFFF'},
      // Beak
      {kind: 'path', d: 'M -0.09,-0.02 L 0.09,-0.02 L 0,0.18 Z', fill: '#F0A429', stroke: INK, strokeWidth: 0.045, isWaxDetail: true},
      // Feather scallops
      {kind: 'path', d: 'M -0.18,0.34 Q -0.09,0.44 0,0.34 Q 0.09,0.44 0.18,0.34', stroke: '#A58863', strokeWidth: 0.04, lineCap: 'round', isWaxDetail: true},
      {kind: 'path', d: 'M -0.12,0.50 Q 0,0.59 0.12,0.50', stroke: '#A58863', strokeWidth: 0.04, lineCap: 'round', isWaxDetail: true},
      // Feet
      {kind: 'path', d: 'M -0.24,0.74 L -0.32,0.86 M -0.20,0.74 L -0.20,0.88 M 0.20,0.74 L 0.20,0.88 M 0.24,0.74 L 0.32,0.86', stroke: '#E89B22', strokeWidth: 0.055, lineCap: 'round', inWaxMask: true},
    ],
  },
  {
    id: 'animal-duckling',
    name: 'Duckling',
    category: 'animals',
    layers: [
      // Body
      {kind: 'ellipse', cx: 0.06, cy: 0.28, rx: 0.58, ry: 0.44, fill: '#FAD44B', stroke: INK, strokeWidth: 0.065, inWaxMask: true},
      // Tail
      {kind: 'path', d: 'M 0.52,0.10 L 0.84,-0.06 L 0.60,0.36 Z', fill: '#FAD44B', stroke: INK, strokeWidth: 0.055, inWaxMask: true},
      // Head
      {kind: 'circle', cx: -0.26, cy: -0.24, r: 0.36, fill: '#FDE064', stroke: INK, strokeWidth: 0.065, inWaxMask: true},
      // Top tuft
      {kind: 'path', d: 'M -0.24,-0.60 Q -0.18,-0.80 -0.34,-0.74', stroke: INK, strokeWidth: 0.05, lineCap: 'round', isWaxDetail: true},
      // Beak
      {kind: 'ellipse', cx: -0.68, cy: -0.19, rx: 0.21, ry: 0.10, rotDeg: -6, fill: '#F28B2A', stroke: INK, strokeWidth: 0.05, inWaxMask: true},
      // Wing
      {kind: 'path', d: 'M -0.14,0.18 Q 0.24,0.06 0.44,0.30 Q 0.18,0.52 -0.14,0.36 Z', fill: '#ECC02F', stroke: INK, strokeWidth: 0.045, isWaxDetail: true},
      // Eye + cheek
      {kind: 'circle', cx: -0.36, cy: -0.28, r: 0.068, fill: INK, isWaxDetail: true, waxCutout: true},
      {kind: 'circle', cx: -0.385, cy: -0.30, r: 0.022, fill: '#FFFFFF'},
      {kind: 'circle', cx: -0.18, cy: -0.14, r: 0.085, fill: '#F79FA9', opacity: 0.6},
      // Little feet
      {kind: 'path', d: 'M -0.12,0.70 L -0.12,0.86 L -0.28,0.86 M 0.22,0.70 L 0.22,0.86 L 0.06,0.86', stroke: '#EA8122', strokeWidth: 0.06, lineCap: 'round', lineJoin: 'round', inWaxMask: true},
    ],
  },
  {
    id: 'animal-turtle',
    name: 'Turtle',
    category: 'animals',
    layers: [
      // Flippers
      {kind: 'ellipse', cx: -0.46, cy: 0.42, rx: 0.16, ry: 0.20, rotDeg: 25, fill: '#7CB35B', stroke: INK, strokeWidth: 0.055, inWaxMask: true},
      {kind: 'ellipse', cx: 0.34, cy: 0.42, rx: 0.16, ry: 0.20, rotDeg: -25, fill: '#7CB35B', stroke: INK, strokeWidth: 0.055, inWaxMask: true},
      // Tail
      {kind: 'path', d: 'M 0.56,0.22 L 0.84,0.34 L 0.52,0.38 Z', fill: '#7CB35B', stroke: INK, strokeWidth: 0.05, inWaxMask: true},
      // Head
      {kind: 'circle', cx: -0.68, cy: 0.08, r: 0.24, fill: '#88C165', stroke: INK, strokeWidth: 0.06, inWaxMask: true},
      // Shell dome
      {
        kind: 'path',
        d: 'M -0.58,0.30 A 0.62,0.58 0 0 1 0.64,0.30 Z',
        fill: '#4B8B46',
        stroke: INK,
        strokeWidth: 0.065,
        inWaxMask: true,
      },
      // Shell rim
      {kind: 'ellipse', cx: 0.03, cy: 0.32, rx: 0.66, ry: 0.11, fill: '#D9C88E', stroke: INK, strokeWidth: 0.05, isWaxDetail: true},
      // Shell hexagon pattern
      {
        kind: 'path',
        d: 'M -0.18,0.02 L 0.04,-0.16 L 0.26,0.02 L 0.18,0.24 L -0.10,0.24 Z',
        fill: '#6FA95A',
        stroke: '#2F5C2C',
        strokeWidth: 0.04,
        isWaxDetail: true,
      },
      {kind: 'path', d: 'M 0.04,-0.16 L 0.04,-0.28 M -0.18,0.02 L -0.44,0.08 M 0.26,0.02 L 0.52,0.08', stroke: '#2F5C2C', strokeWidth: 0.04, isWaxDetail: true},
      // Eye + smile
      {kind: 'circle', cx: -0.74, cy: 0.02, r: 0.05, fill: INK, isWaxDetail: true, waxCutout: true},
      {kind: 'path', d: 'M -0.86,0.14 Q -0.74,0.21 -0.64,0.14', stroke: INK, strokeWidth: 0.035, lineCap: 'round', isWaxDetail: true},
    ],
  },
  {
    id: 'animal-ladybug',
    name: 'Ladybug',
    category: 'animals',
    layers: [
      // Antennae
      {kind: 'path', d: 'M -0.14,-0.58 Q -0.30,-0.88 -0.44,-0.78 M 0.14,-0.58 Q 0.30,-0.88 0.44,-0.78', stroke: INK, strokeWidth: 0.05, lineCap: 'round', inWaxMask: true},
      // Little legs
      {kind: 'path', d: 'M -0.58,-0.10 L -0.82,-0.20 M -0.64,0.20 L -0.88,0.24 M -0.52,0.48 L -0.74,0.62 M 0.58,-0.10 L 0.82,-0.20 M 0.64,0.20 L 0.88,0.24 M 0.52,0.48 L 0.74,0.62', stroke: INK, strokeWidth: 0.055, lineCap: 'round', inWaxMask: true},
      // Head
      {kind: 'ellipse', cx: 0, cy: -0.44, rx: 0.34, ry: 0.24, fill: '#2B2520', stroke: INK, strokeWidth: 0.06, inWaxMask: true},
      // Shell
      {kind: 'ellipse', cx: 0, cy: 0.16, rx: 0.60, ry: 0.62, fill: '#E34234', stroke: INK, strokeWidth: 0.065, inWaxMask: true},
      // Center seam
      {kind: 'path', d: 'M 0,-0.40 L 0,0.78', stroke: INK, strokeWidth: 0.06, isWaxDetail: true},
      // Spots
      {kind: 'circle', cx: -0.30, cy: -0.02, r: 0.11, fill: '#2B2520', isWaxDetail: true, waxCutout: true},
      {kind: 'circle', cx: 0.30, cy: -0.02, r: 0.11, fill: '#2B2520', isWaxDetail: true, waxCutout: true},
      {kind: 'circle', cx: -0.34, cy: 0.34, r: 0.12, fill: '#2B2520', isWaxDetail: true, waxCutout: true},
      {kind: 'circle', cx: 0.34, cy: 0.34, r: 0.12, fill: '#2B2520', isWaxDetail: true, waxCutout: true},
      {kind: 'circle', cx: -0.14, cy: 0.58, r: 0.07, fill: '#2B2520', isWaxDetail: true, waxCutout: true},
      {kind: 'circle', cx: 0.14, cy: 0.58, r: 0.07, fill: '#2B2520', isWaxDetail: true, waxCutout: true},
      // Eye shine
      {kind: 'circle', cx: -0.14, cy: -0.50, r: 0.045, fill: '#FFFFFF'},
      {kind: 'circle', cx: 0.14, cy: -0.50, r: 0.045, fill: '#FFFFFF'},
    ],
  },

  // =========================================================================
  // STARS (9)
  // =========================================================================
  {
    id: 'star-classic-gold',
    name: 'Gold Star',
    category: 'stars',
    layers: [
      {kind: 'path', d: starPath(5, 0.90, 0.40), fill: '#FCD116', stroke: INK, strokeWidth: 0.065, lineJoin: 'round', inWaxMask: true},
      {kind: 'path', d: starPath(5, 0.62, 0.27), fill: '#FFE770', opacity: 0.75, isWaxDetail: true},
      {kind: 'path', d: 'M -0.18,-0.22 L -0.04,-0.52 L 0.06,-0.26', stroke: '#FFFFFF', strokeWidth: 0.055, lineCap: 'round', opacity: 0.85},
    ],
  },
  {
    id: 'star-smiling',
    name: 'Happy Star',
    category: 'stars',
    layers: [
      {kind: 'path', d: starPath(5, 0.92, 0.44), fill: '#FFD84D', stroke: INK, strokeWidth: 0.065, lineJoin: 'round', inWaxMask: true},
      {kind: 'circle', cx: -0.27, cy: 0.14, r: 0.085, fill: '#F593A1', opacity: 0.72},
      {kind: 'circle', cx: 0.27, cy: 0.14, r: 0.085, fill: '#F593A1', opacity: 0.72},
      {kind: 'circle', cx: -0.18, cy: -0.02, r: 0.068, fill: INK, isWaxDetail: true, waxCutout: true},
      {kind: 'circle', cx: 0.18, cy: -0.02, r: 0.068, fill: INK, isWaxDetail: true, waxCutout: true},
      {kind: 'circle', cx: -0.20, cy: -0.045, r: 0.022, fill: '#FFFFFF'},
      {kind: 'circle', cx: 0.16, cy: -0.045, r: 0.022, fill: '#FFFFFF'},
      {kind: 'path', d: 'M -0.14,0.12 Q 0,0.28 0.14,0.12', stroke: INK, strokeWidth: 0.052, lineCap: 'round', isWaxDetail: true},
    ],
  },
  {
    id: 'star-shooting',
    name: 'Shooting Star',
    category: 'stars',
    layers: [
      // Rainbow comet tail
      {kind: 'path', d: 'M -0.88,0.62 Q -0.34,0.44 0.18,-0.10 L -0.02,-0.28 Q -0.46,0.16 -0.92,0.34 Z', fill: '#60A5FA', stroke: INK, strokeWidth: 0.045, inWaxMask: true},
      {kind: 'path', d: 'M -0.84,0.46 Q -0.36,0.28 0.10,-0.18 L 0.04,-0.24 Q -0.40,0.22 -0.88,0.40 Z', fill: '#F472B6'},
      {kind: 'path', d: 'M -0.78,0.30 Q -0.38,0.12 0.04,-0.28 L 0.12,-0.18 Q -0.30,0.22 -0.70,0.40 Z', fill: '#FDE047'},
      // Leading star
      {kind: 'path', d: starPath(5, 0.56, 0.25, 0.30, -0.26, -75), fill: '#FCD116', stroke: INK, strokeWidth: 0.06, lineJoin: 'round', inWaxMask: true},
      {kind: 'circle', cx: -0.36, cy: -0.44, r: 0.055, fill: '#FCD116', stroke: INK, strokeWidth: 0.03},
      {kind: 'circle', cx: -0.58, cy: -0.14, r: 0.045, fill: '#F9A8D4', stroke: INK, strokeWidth: 0.03},
    ],
  },
  {
    id: 'star-sparkle',
    name: 'Twinkle Sparkle',
    category: 'stars',
    layers: [
      // Main 4-point diamond glint
      {
        kind: 'path',
        d: 'M 0,-0.92 Q 0.14,-0.14 0.92,0 Q 0.14,0.14 0,0.92 Q -0.14,0.14 -0.92,0 Q -0.14,-0.14 0,-0.92 Z',
        fill: '#93E1F5',
        stroke: INK,
        strokeWidth: 0.06,
        lineJoin: 'round',
        inWaxMask: true,
      },
      {
        kind: 'path',
        d: 'M 0,-0.56 Q 0.08,-0.08 0.56,0 Q 0.08,0.08 0,0.56 Q -0.08,0.08 -0.56,0 Q -0.08,-0.08 0,-0.56 Z',
        fill: '#FFFFFF',
        isWaxDetail: true,
      },
      // Tiny companion glints
      {kind: 'path', d: 'M 0.62,-0.78 Q 0.66,-0.58 0.84,-0.54 Q 0.66,-0.50 0.62,-0.30 Q 0.58,-0.50 0.40,-0.54 Q 0.58,-0.58 0.62,-0.78 Z', fill: '#FDE047', stroke: INK, strokeWidth: 0.035, inWaxMask: true},
    ],
  },
  {
    id: 'star-cosmic',
    name: 'Cosmic Star',
    category: 'stars',
    layers: [
      {kind: 'circle', cx: 0, cy: 0, r: 0.64, fill: '#3B3678', stroke: INK, strokeWidth: 0.065, inWaxMask: true},
      {kind: 'ellipse', cx: 0, cy: 0.04, rx: 0.90, ry: 0.24, rotDeg: -22, stroke: '#F472B6', strokeWidth: 0.08, inWaxMask: true},
      {kind: 'path', d: starPath(5, 0.42, 0.19, 0, -0.02), fill: '#FCD116', stroke: INK, strokeWidth: 0.045, lineJoin: 'round', isWaxDetail: true},
      {kind: 'circle', cx: -0.34, cy: -0.26, r: 0.05, fill: '#FFFFFF'},
      {kind: 'circle', cx: 0.34, cy: 0.28, r: 0.04, fill: '#93E1F5'},
    ],
  },
  {
    id: 'star-moon',
    name: 'Moon & Star',
    category: 'stars',
    layers: [
      {
        kind: 'path',
        d: 'M -0.06,-0.84 A 0.78,0.78 0 1 0 0.64,0.52 A 0.62,0.62 0 1 1 -0.06,-0.84 Z',
        fill: '#FDE68A',
        stroke: INK,
        strokeWidth: 0.062,
        lineJoin: 'round',
        inWaxMask: true,
      },
      {kind: 'path', d: starPath(5, 0.36, 0.16, 0.42, -0.26), fill: '#FBBF24', stroke: INK, strokeWidth: 0.05, lineJoin: 'round', inWaxMask: true},
      {kind: 'circle', cx: -0.18, cy: -0.08, r: 0.045, fill: INK, isWaxDetail: true},
      {kind: 'path', d: 'M -0.28,0.12 Q -0.14,0.22 -0.04,0.10', stroke: INK, strokeWidth: 0.04, lineCap: 'round', isWaxDetail: true},
    ],
  },
  {
    id: 'star-double',
    name: 'Twin Stars',
    category: 'stars',
    layers: [
      {kind: 'path', d: starPath(5, 0.62, 0.28, -0.22, -0.14, -98), fill: '#F9A8D4', stroke: INK, strokeWidth: 0.058, lineJoin: 'round', inWaxMask: true},
      {kind: 'path', d: starPath(5, 0.44, 0.20, 0.40, 0.34, -74), fill: '#67E8F9', stroke: INK, strokeWidth: 0.055, lineJoin: 'round', inWaxMask: true},
      {kind: 'circle', cx: 0.44, cy: -0.44, r: 0.075, fill: '#FDE047', stroke: INK, strokeWidth: 0.035, inWaxMask: true},
    ],
  },
  {
    id: 'star-burst',
    name: 'Sunburst Star',
    category: 'stars',
    layers: [
      {kind: 'path', d: starPath(12, 0.92, 0.50), fill: '#FB923C', stroke: INK, strokeWidth: 0.058, lineJoin: 'round', inWaxMask: true},
      {kind: 'circle', cx: 0, cy: 0, r: 0.40, fill: '#FEF08A', stroke: '#EA580C', strokeWidth: 0.04, isWaxDetail: true},
      {kind: 'circle', cx: 0, cy: 0, r: 0.22, fill: '#FFFFFF', opacity: 0.55},
    ],
  },
  {
    id: 'star-rainbow',
    name: 'Rainbow Star',
    category: 'stars',
    layers: [
      {kind: 'path', d: starPath(5, 0.92, 0.42), fill: '#EF4444', stroke: INK, strokeWidth: 0.062, lineJoin: 'round', inWaxMask: true},
      {kind: 'path', d: starPath(5, 0.72, 0.33), fill: '#FACC15', isWaxDetail: true},
      {kind: 'path', d: starPath(5, 0.52, 0.24), fill: '#34D399', isWaxDetail: true},
      {kind: 'path', d: starPath(5, 0.32, 0.15), fill: '#60A5FA'},
    ],
  },

  // =========================================================================
  // FLOWERS (9)
  // =========================================================================
  {
    id: 'flower-daisy',
    name: 'Daisy',
    category: 'flowers',
    layers: [
      ...petalEllipseLayers(8, 0.44, 0.34, 0.18, '#FFFFFF', INK, 0.052),
      {kind: 'circle', cx: 0, cy: 0, r: 0.27, fill: '#FCD116', stroke: INK, strokeWidth: 0.055, isWaxDetail: true},
      {kind: 'circle', cx: -0.07, cy: -0.06, r: 0.04, fill: '#FFFFFF', opacity: 0.7},
    ],
  },
  {
    id: 'flower-sunflower',
    name: 'Sunflower',
    category: 'flowers',
    layers: [
      ...petalEllipseLayers(12, 0.50, 0.33, 0.14, '#FBBF24', INK, 0.048, -90),
      {kind: 'circle', cx: 0, cy: 0, r: 0.36, fill: '#784828', stroke: INK, strokeWidth: 0.06, isWaxDetail: true},
      {
        kind: 'path',
        d: 'M -0.18,-0.12 L 0.18,0.12 M -0.18,0.12 L 0.18,-0.12 M 0,-0.22 L 0,0.22 M -0.22,0 L 0.22,0',
        stroke: '#523018',
        strokeWidth: 0.035,
        lineCap: 'round',
        isWaxDetail: true,
      },
    ],
  },
  {
    id: 'flower-tulip',
    name: 'Tulip',
    category: 'flowers',
    layers: [
      // Stem
      {kind: 'path', d: 'M 0,0.14 L 0,0.88', stroke: '#3F8E47', strokeWidth: 0.09, lineCap: 'round', inWaxMask: true},
      // Leaves
      {kind: 'path', d: 'M 0,0.82 Q -0.58,0.68 -0.62,0.22 Q -0.18,0.34 0,0.82 Z', fill: '#57A95A', stroke: INK, strokeWidth: 0.055, inWaxMask: true},
      {kind: 'path', d: 'M 0,0.82 Q 0.58,0.68 0.62,0.22 Q 0.18,0.34 0,0.82 Z', fill: '#6AB865', stroke: INK, strokeWidth: 0.055, inWaxMask: true},
      // Cupped tulip petals
      {kind: 'path', d: 'M -0.44,-0.20 Q -0.48,-0.66 -0.26,-0.82 L -0.02,-0.52 L 0,-0.88 L 0.20,-0.52 L 0.36,-0.82 Q 0.54,-0.58 0.44,-0.18 Q 0.38,0.28 0,0.28 Q -0.38,0.28 -0.44,-0.20 Z', fill: '#F45E86', stroke: INK, strokeWidth: 0.06, lineJoin: 'round', inWaxMask: true},
      {kind: 'path', d: 'M -0.12,-0.48 Q -0.24,-0.14 0,0.26 Q 0.24,-0.14 0.12,-0.48', stroke: '#C1325D', strokeWidth: 0.04, lineCap: 'round', isWaxDetail: true},
    ],
  },
  {
    id: 'flower-rose',
    name: 'Garden Rose',
    category: 'flowers',
    layers: [
      // Leaves peeking behind
      {kind: 'ellipse', cx: -0.56, cy: 0.44, rx: 0.28, ry: 0.14, rotDeg: 28, fill: '#4A994E', stroke: INK, strokeWidth: 0.05, inWaxMask: true},
      {kind: 'ellipse', cx: 0.56, cy: -0.38, rx: 0.28, ry: 0.14, rotDeg: 32, fill: '#4A994E', stroke: INK, strokeWidth: 0.05, inWaxMask: true},
      // Outer bloom
      ...petalEllipseLayers(6, 0.34, 0.36, 0.28, '#E11D48', INK, 0.052, -60),
      {kind: 'circle', cx: 0, cy: 0, r: 0.42, fill: '#F43F5E', stroke: '#9F1239', strokeWidth: 0.04},
      // Rose spiral
      {
        kind: 'path',
        d: 'M 0,0 C 0.12,-0.12 0.24,0.06 0.10,0.20 C -0.10,0.34 -0.30,0.14 -0.22,-0.12 C -0.12,-0.34 0.22,-0.36 0.36,-0.10',
        stroke: '#FFF1F2',
        strokeWidth: 0.052,
        lineCap: 'round',
        isWaxDetail: true,
      },
    ],
  },
  {
    id: 'flower-blossom',
    name: 'Sakura Blossom',
    category: 'flowers',
    layers: [
      ...Array.from({length: 5}, (_, i) => {
        const a = ((-90 + i * 72) * Math.PI) / 180;
        const cos = Math.cos(a);
        const sin = Math.sin(a);
        const tx = (x: number, y: number) =>
          `${(x * cos - y * sin).toFixed(3)},${(x * sin + y * cos).toFixed(3)}`;
        return {
          kind: 'path' as const,
          d: `M 0,0 C ${tx(0.18, -0.32)} ${tx(0.56, -0.34)} ${tx(0.84, -0.16)} L ${tx(0.70, 0)} L ${tx(0.84, 0.16)} C ${tx(0.56, 0.34)} ${tx(0.18, 0.32)} 0,0 Z`,
          fill: '#FBCFE8',
          stroke: INK,
          strokeWidth: 0.048,
          lineJoin: 'round' as const,
          inWaxMask: true,
        };
      }),
      {kind: 'circle', cx: 0, cy: 0, r: 0.18, fill: '#F472B6', isWaxDetail: true},
      {kind: 'circle', cx: 0, cy: -0.28, r: 0.036, fill: '#FDE047'},
      {kind: 'circle', cx: 0.26, cy: -0.08, r: 0.036, fill: '#FDE047'},
      {kind: 'circle', cx: 0.16, cy: 0.22, r: 0.036, fill: '#FDE047'},
      {kind: 'circle', cx: -0.16, cy: 0.22, r: 0.036, fill: '#FDE047'},
      {kind: 'circle', cx: -0.26, cy: -0.08, r: 0.036, fill: '#FDE047'},
    ],
  },
  {
    id: 'flower-hibiscus',
    name: 'Hibiscus',
    category: 'flowers',
    layers: [
      ...petalEllipseLayers(5, 0.42, 0.38, 0.30, '#FB7185', INK, 0.052, -90),
      {kind: 'circle', cx: 0, cy: 0, r: 0.24, fill: '#9F1239', isWaxDetail: true},
      {kind: 'path', d: 'M 0,0 Q 0.20,-0.28 0.38,-0.52', stroke: '#FEF08A', strokeWidth: 0.055, lineCap: 'round', isWaxDetail: true},
      {kind: 'circle', cx: 0.40, cy: -0.54, r: 0.075, fill: '#FDE047', stroke: INK, strokeWidth: 0.035},
    ],
  },
  {
    id: 'flower-lotus',
    name: 'Lotus',
    category: 'flowers',
    layers: [
      // Back side petals
      {kind: 'path', d: 'M 0,0.44 Q -0.84,0.34 -0.88,-0.08 Q -0.44,-0.16 0,0.44 Z', fill: '#F9A8D4', stroke: INK, strokeWidth: 0.055, inWaxMask: true},
      {kind: 'path', d: 'M 0,0.44 Q 0.84,0.34 0.88,-0.08 Q 0.44,-0.16 0,0.44 Z', fill: '#F9A8D4', stroke: INK, strokeWidth: 0.055, inWaxMask: true},
      // Mid petals
      {kind: 'path', d: 'M 0,0.48 Q -0.58,0.12 -0.54,-0.46 Q -0.06,-0.18 0,0.48 Z', fill: '#F472B6', stroke: INK, strokeWidth: 0.055, inWaxMask: true},
      {kind: 'path', d: 'M 0,0.48 Q 0.58,0.12 0.54,-0.46 Q 0.06,-0.18 0,0.48 Z', fill: '#F472B6', stroke: INK, strokeWidth: 0.055, inWaxMask: true},
      // Center upright petal
      {kind: 'path', d: 'M 0,-0.68 Q 0.34,-0.14 0,0.52 Q -0.34,-0.14 0,-0.68 Z', fill: '#FDF2F8', stroke: INK, strokeWidth: 0.058, inWaxMask: true},
      {kind: 'path', d: 'M 0,-0.44 L 0,0.36', stroke: '#EC4899', strokeWidth: 0.035, lineCap: 'round', isWaxDetail: true},
    ],
  },
  {
    id: 'flower-lavender',
    name: 'Lavender',
    category: 'flowers',
    layers: [
      {kind: 'path', d: 'M 0,0.88 Q 0.04,0.12 0,-0.78', stroke: '#4D7C4D', strokeWidth: 0.07, lineCap: 'round', inWaxMask: true},
      {kind: 'path', d: 'M 0,0.62 Q -0.34,0.42 -0.38,0.16 M 0,0.62 Q 0.34,0.42 0.38,0.16', stroke: '#5E965A', strokeWidth: 0.065, lineCap: 'round', inWaxMask: true},
      {kind: 'ellipse', cx: 0, cy: -0.74, rx: 0.13, ry: 0.16, fill: '#A78BFA', stroke: INK, strokeWidth: 0.045, inWaxMask: true},
      {kind: 'ellipse', cx: -0.17, cy: -0.50, rx: 0.12, ry: 0.14, rotDeg: -26, fill: '#8B5CF6', stroke: INK, strokeWidth: 0.045, inWaxMask: true},
      {kind: 'ellipse', cx: 0.17, cy: -0.50, rx: 0.12, ry: 0.14, rotDeg: 26, fill: '#8B5CF6', stroke: INK, strokeWidth: 0.045, inWaxMask: true},
      {kind: 'ellipse', cx: -0.20, cy: -0.22, rx: 0.13, ry: 0.14, rotDeg: -28, fill: '#A78BFA', stroke: INK, strokeWidth: 0.045, inWaxMask: true},
      {kind: 'ellipse', cx: 0.20, cy: -0.22, rx: 0.13, ry: 0.14, rotDeg: 28, fill: '#A78BFA', stroke: INK, strokeWidth: 0.045, inWaxMask: true},
      {kind: 'ellipse', cx: -0.16, cy: 0.06, rx: 0.12, ry: 0.13, rotDeg: -24, fill: '#C4B5FD', stroke: INK, strokeWidth: 0.045, inWaxMask: true},
      {kind: 'ellipse', cx: 0.16, cy: 0.06, rx: 0.12, ry: 0.13, rotDeg: 24, fill: '#C4B5FD', stroke: INK, strokeWidth: 0.045, inWaxMask: true},
    ],
  },
  {
    id: 'flower-poppy',
    name: 'Red Poppy',
    category: 'flowers',
    layers: [
      ...petalEllipseLayers(4, 0.36, 0.44, 0.42, '#EF4444', INK, 0.055, -45),
      {kind: 'circle', cx: 0, cy: 0, r: 0.28, fill: '#2B221A', isWaxDetail: true, waxCutout: true},
      {kind: 'circle', cx: 0, cy: 0, r: 0.11, fill: '#65A30D'},
      {kind: 'path', d: 'M -0.22,-0.16 L -0.44,-0.32 M 0.22,-0.16 L 0.44,-0.32 M -0.22,0.16 L -0.44,0.32 M 0.22,0.16 L 0.44,0.32', stroke: '#991B1B', strokeWidth: 0.036, lineCap: 'round', isWaxDetail: true},
    ],
  },

  // =========================================================================
  // MORE ANIMALS (+3 -> 12)
  // =========================================================================
  {
    id: 'animal-butterfly',
    name: 'Butterfly',
    category: 'animals',
    layers: [
      {kind: 'ellipse', cx: -0.44, cy: -0.22, rx: 0.40, ry: 0.34, rotDeg: -24, fill: '#38BDF8', stroke: INK, strokeWidth: 0.055, inWaxMask: true},
      {kind: 'ellipse', cx: 0.44, cy: -0.22, rx: 0.40, ry: 0.34, rotDeg: 24, fill: '#38BDF8', stroke: INK, strokeWidth: 0.055, inWaxMask: true},
      {kind: 'ellipse', cx: -0.36, cy: 0.30, rx: 0.28, ry: 0.24, rotDeg: 18, fill: '#F472B6', stroke: INK, strokeWidth: 0.055, inWaxMask: true},
      {kind: 'ellipse', cx: 0.36, cy: 0.30, rx: 0.28, ry: 0.24, rotDeg: -18, fill: '#F472B6', stroke: INK, strokeWidth: 0.055, inWaxMask: true},
      {kind: 'circle', cx: -0.48, cy: -0.24, r: 0.14, fill: '#FDE047', isWaxDetail: true},
      {kind: 'circle', cx: 0.48, cy: -0.24, r: 0.14, fill: '#FDE047', isWaxDetail: true},
      {kind: 'path', d: 'M -0.06,-0.46 Q -0.20,-0.80 -0.34,-0.72 M 0.06,-0.46 Q 0.20,-0.80 0.34,-0.72', stroke: INK, strokeWidth: 0.048, lineCap: 'round', inWaxMask: true},
      {kind: 'ellipse', cx: 0, cy: 0.06, rx: 0.11, ry: 0.48, fill: '#3A2E25', stroke: INK, strokeWidth: 0.05, inWaxMask: true},
    ],
  },
  {
    id: 'animal-frog',
    name: 'Happy Frog',
    category: 'animals',
    layers: [
      {kind: 'circle', cx: -0.38, cy: -0.36, r: 0.25, fill: '#6CC24A', stroke: INK, strokeWidth: 0.06, inWaxMask: true},
      {kind: 'circle', cx: 0.38, cy: -0.36, r: 0.25, fill: '#6CC24A', stroke: INK, strokeWidth: 0.06, inWaxMask: true},
      {kind: 'ellipse', cx: 0, cy: 0.14, rx: 0.72, ry: 0.54, fill: '#7AD354', stroke: INK, strokeWidth: 0.062, inWaxMask: true},
      {kind: 'circle', cx: -0.38, cy: -0.36, r: 0.14, fill: '#FFFFFF', stroke: INK, strokeWidth: 0.035, isWaxDetail: true},
      {kind: 'circle', cx: 0.38, cy: -0.36, r: 0.14, fill: '#FFFFFF', stroke: INK, strokeWidth: 0.035, isWaxDetail: true},
      {kind: 'circle', cx: -0.36, cy: -0.36, r: 0.07, fill: INK, waxCutout: true},
      {kind: 'circle', cx: 0.36, cy: -0.36, r: 0.07, fill: INK, waxCutout: true},
      {kind: 'circle', cx: -0.44, cy: 0.24, r: 0.12, fill: '#F9A8D4', opacity: 0.7},
      {kind: 'circle', cx: 0.44, cy: 0.24, r: 0.12, fill: '#F9A8D4', opacity: 0.7},
      {kind: 'path', d: 'M -0.26,0.22 Q 0,0.44 0.26,0.22', stroke: INK, strokeWidth: 0.052, lineCap: 'round', isWaxDetail: true},
      {kind: 'circle', cx: -0.09, cy: 0.06, r: 0.032, fill: INK, isWaxDetail: true},
      {kind: 'circle', cx: 0.09, cy: 0.06, r: 0.032, fill: INK, isWaxDetail: true},
    ],
  },
  {
    id: 'animal-panda',
    name: 'Panda',
    category: 'animals',
    layers: [
      {kind: 'circle', cx: -0.54, cy: -0.44, r: 0.24, fill: '#2B2520', stroke: INK, strokeWidth: 0.055, inWaxMask: true},
      {kind: 'circle', cx: 0.54, cy: -0.44, r: 0.24, fill: '#2B2520', stroke: INK, strokeWidth: 0.055, inWaxMask: true},
      {kind: 'ellipse', cx: 0, cy: 0.10, rx: 0.70, ry: 0.60, fill: '#FFFFFF', stroke: INK, strokeWidth: 0.062, inWaxMask: true},
      {kind: 'ellipse', cx: -0.30, cy: 0.02, rx: 0.19, ry: 0.16, rotDeg: -22, fill: '#2B2520', isWaxDetail: true, waxCutout: true},
      {kind: 'ellipse', cx: 0.30, cy: 0.02, rx: 0.19, ry: 0.16, rotDeg: 22, fill: '#2B2520', isWaxDetail: true, waxCutout: true},
      {kind: 'circle', cx: -0.27, cy: 0.00, r: 0.055, fill: '#FFFFFF'},
      {kind: 'circle', cx: 0.27, cy: 0.00, r: 0.055, fill: '#FFFFFF'},
      {kind: 'ellipse', cx: 0, cy: 0.24, rx: 0.11, ry: 0.08, fill: '#2B2520', isWaxDetail: true, waxCutout: true},
      {kind: 'path', d: 'M -0.14,0.38 Q -0.06,0.47 0,0.34 Q 0.06,0.47 0.14,0.38', stroke: INK, strokeWidth: 0.045, lineCap: 'round', isWaxDetail: true},
      {kind: 'circle', cx: -0.44, cy: 0.28, r: 0.095, fill: '#F9A8D4', opacity: 0.6},
      {kind: 'circle', cx: 0.44, cy: 0.28, r: 0.095, fill: '#F9A8D4', opacity: 0.6},
    ],
  },

  // =========================================================================
  // MORE STARS (+3 -> 12)
  // =========================================================================
  {
    id: 'star-heart',
    name: 'Heart Star',
    category: 'stars',
    layers: [
      {kind: 'path', d: starPath(5, 0.92, 0.44), fill: '#F472B6', stroke: INK, strokeWidth: 0.06, lineJoin: 'round', inWaxMask: true},
      {kind: 'path', d: 'M 0,0.28 C -0.34,0.06 -0.34,-0.24 0,-0.04 C 0.34,-0.24 0.34,0.06 0,0.28 Z', fill: '#FFF1F2', stroke: '#BE185D', strokeWidth: 0.036, isWaxDetail: true},
    ],
  },
  {
    id: 'star-rocket',
    name: 'Star Rocket',
    category: 'stars',
    layers: [
      {kind: 'path', d: 'M 0,-0.88 C 0.34,-0.46 0.36,0.16 0.24,0.52 L -0.24,0.52 C -0.36,0.16 -0.34,-0.46 0,-0.88 Z', fill: '#F8FAFC', stroke: INK, strokeWidth: 0.058, inWaxMask: true},
      {kind: 'path', d: 'M -0.24,0.22 L -0.56,0.56 L -0.22,0.52 Z M 0.24,0.22 L 0.56,0.56 L 0.22,0.52 Z', fill: '#EF4444', stroke: INK, strokeWidth: 0.05, inWaxMask: true},
      {kind: 'path', d: 'M -0.14,-0.62 Q 0,-0.88 0.14,-0.62 Z', fill: '#EF4444'},
      {kind: 'circle', cx: 0, cy: -0.12, r: 0.17, fill: '#38BDF8', stroke: INK, strokeWidth: 0.048, isWaxDetail: true, waxCutout: true},
      {kind: 'path', d: 'M -0.16,0.56 L 0,0.92 L 0.16,0.56 Z', fill: '#FACC15', stroke: '#EA580C', strokeWidth: 0.04, isWaxDetail: true},
    ],
  },
  {
    id: 'star-ring',
    name: 'Saturn Star',
    category: 'stars',
    layers: [
      {kind: 'circle', cx: 0, cy: 0, r: 0.48, fill: '#C084FC', stroke: INK, strokeWidth: 0.06, inWaxMask: true},
      {kind: 'ellipse', cx: 0, cy: 0.06, rx: 0.88, ry: 0.22, rotDeg: -18, stroke: '#FACC15', strokeWidth: 0.12, inWaxMask: true},
      {kind: 'ellipse', cx: 0, cy: 0.06, rx: 0.88, ry: 0.22, rotDeg: -18, stroke: INK, strokeWidth: 0.036},
      {kind: 'path', d: starPath(4, 0.20, 0.07, -0.58, -0.52), fill: '#FDE047', stroke: INK, strokeWidth: 0.03, inWaxMask: true},
    ],
  },

  // =========================================================================
  // MORE FLOWERS (+3 -> 12)
  // =========================================================================
  {
    id: 'flower-daffodil',
    name: 'Daffodil',
    category: 'flowers',
    layers: [
      ...petalEllipseLayers(6, 0.44, 0.34, 0.22, '#FEF08A', INK, 0.052, -90),
      {kind: 'circle', cx: 0, cy: 0, r: 0.28, fill: '#FB923C', stroke: INK, strokeWidth: 0.05, isWaxDetail: true},
      {kind: 'circle', cx: 0, cy: 0, r: 0.14, fill: '#EA580C', opacity: 0.65},
    ],
  },
  {
    id: 'flower-cactus',
    name: 'Cactus Bloom',
    category: 'flowers',
    layers: [
      // Terracotta pot
      {kind: 'path', d: 'M -0.44,0.34 L 0.44,0.34 L 0.34,0.88 L -0.34,0.88 Z', fill: '#D97742', stroke: INK, strokeWidth: 0.055, inWaxMask: true},
      {kind: 'path', d: 'M -0.50,0.22 L 0.50,0.22 L 0.48,0.40 L -0.48,0.40 Z', fill: '#E88B55', stroke: INK, strokeWidth: 0.052, inWaxMask: true},
      // Cactus arms + body
      {kind: 'ellipse', cx: 0, cy: -0.14, rx: 0.28, ry: 0.40, fill: '#4ADE80', stroke: INK, strokeWidth: 0.055, inWaxMask: true},
      {kind: 'ellipse', cx: -0.36, cy: -0.16, rx: 0.14, ry: 0.22, rotDeg: -22, fill: '#4ADE80', stroke: INK, strokeWidth: 0.05, inWaxMask: true},
      {kind: 'ellipse', cx: 0.36, cy: -0.06, rx: 0.14, ry: 0.22, rotDeg: 22, fill: '#4ADE80', stroke: INK, strokeWidth: 0.05, inWaxMask: true},
      // Flower topper
      {kind: 'circle', cx: 0, cy: -0.58, r: 0.18, fill: '#F472B6', stroke: INK, strokeWidth: 0.045, inWaxMask: true},
      {kind: 'circle', cx: 0, cy: -0.58, r: 0.075, fill: '#FDE047', isWaxDetail: true},
    ],
  },
  {
    id: 'flower-clover',
    name: 'Lucky Clover',
    category: 'flowers',
    layers: [
      {kind: 'path', d: 'M 0,0.24 Q 0.06,0.68 -0.18,0.88', stroke: '#2F855A', strokeWidth: 0.09, lineCap: 'round', inWaxMask: true},
      {kind: 'circle', cx: 0, cy: -0.38, r: 0.30, fill: '#34D399', stroke: INK, strokeWidth: 0.055, inWaxMask: true},
      {kind: 'circle', cx: 0.38, cy: 0, r: 0.30, fill: '#10B981', stroke: INK, strokeWidth: 0.055, inWaxMask: true},
      {kind: 'circle', cx: 0, cy: 0.32, r: 0.28, fill: '#34D399', stroke: INK, strokeWidth: 0.055, inWaxMask: true},
      {kind: 'circle', cx: -0.38, cy: 0, r: 0.30, fill: '#10B981', stroke: INK, strokeWidth: 0.055, inWaxMask: true},
      {kind: 'circle', cx: 0, cy: 0, r: 0.10, fill: '#A7F3D0', isWaxDetail: true},
    ],
  },

  // =========================================================================
  // SWEETS & TREATS (6)
  // =========================================================================
  {
    id: 'treat-icecream',
    name: 'Ice Cream',
    category: 'treats',
    layers: [
      {kind: 'path', d: 'M -0.38,0.02 L 0.38,0.02 L 0,0.92 Z', fill: '#E8B36D', stroke: INK, strokeWidth: 0.058, lineJoin: 'round', inWaxMask: true},
      {kind: 'path', d: 'M -0.22,0.34 L 0.18,0.48 M -0.16,0.58 L 0.12,0.68 M 0.22,0.22 L -0.16,0.44', stroke: '#B67A39', strokeWidth: 0.036, isWaxDetail: true},
      {kind: 'circle', cx: 0, cy: -0.18, r: 0.42, fill: '#FF99C8', stroke: INK, strokeWidth: 0.06, inWaxMask: true},
      {kind: 'circle', cx: 0, cy: -0.58, r: 0.24, fill: '#9BF6FF', stroke: INK, strokeWidth: 0.052, inWaxMask: true},
      {kind: 'circle', cx: 0, cy: -0.82, r: 0.11, fill: '#EF4444', stroke: INK, strokeWidth: 0.04, inWaxMask: true},
    ],
  },
  {
    id: 'treat-cupcake',
    name: 'Cupcake',
    category: 'treats',
    layers: [
      {kind: 'path', d: 'M -0.48,0.16 L 0.48,0.16 L 0.36,0.82 L -0.36,0.82 Z', fill: '#60A5FA', stroke: INK, strokeWidth: 0.058, inWaxMask: true},
      {kind: 'path', d: 'M -0.18,0.18 L -0.12,0.80 M 0,0.18 L 0,0.80 M 0.18,0.18 L 0.12,0.80', stroke: '#1D4ED8', strokeWidth: 0.036, isWaxDetail: true},
      {kind: 'path', d: 'M -0.58,0.18 Q -0.66,-0.28 -0.22,-0.34 Q -0.18,-0.74 0.10,-0.62 Q 0.46,-0.54 0.44,-0.24 Q 0.68,-0.16 0.58,0.18 Z', fill: '#F9A8D4', stroke: INK, strokeWidth: 0.058, lineJoin: 'round', inWaxMask: true},
      {kind: 'circle', cx: 0, cy: -0.72, r: 0.12, fill: '#EF4444', stroke: INK, strokeWidth: 0.045, inWaxMask: true},
      {kind: 'circle', cx: -0.24, cy: -0.06, r: 0.04, fill: '#FDE047'},
      {kind: 'circle', cx: 0.18, cy: -0.14, r: 0.04, fill: '#34D399'},
      {kind: 'circle', cx: 0.02, cy: -0.36, r: 0.04, fill: '#38BDF8'},
    ],
  },
  {
    id: 'treat-donut',
    name: 'Donut',
    category: 'treats',
    layers: [
      {kind: 'circle', cx: 0, cy: 0, r: 0.78, fill: '#E5B073', stroke: INK, strokeWidth: 0.062, inWaxMask: true},
      {kind: 'path', d: 'M 0,-0.74 A 0.74,0.74 0 1 1 -0.01,-0.74 Z', fill: '#F472B6', stroke: INK, strokeWidth: 0.045, opacity: 0.96},
      {kind: 'circle', cx: 0, cy: 0, r: 0.25, fill: '#FCF9F2', stroke: INK, strokeWidth: 0.055, isWaxDetail: true, waxCutout: true},
      {kind: 'path', d: 'M -0.44,-0.24 L -0.32,-0.12 M 0.36,-0.32 L 0.48,-0.20 M -0.26,0.44 L -0.12,0.52 M 0.28,0.42 L 0.42,0.34', stroke: '#FDE047', strokeWidth: 0.07, lineCap: 'round'},
      {kind: 'path', d: 'M 0.02,-0.52 L 0.16,-0.44 M -0.50,0.18 L -0.38,0.28 M 0.46,0.06 L 0.58,-0.02', stroke: '#38BDF8', strokeWidth: 0.07, lineCap: 'round'},
    ],
  },
  {
    id: 'treat-lollipop',
    name: 'Lollipop',
    category: 'treats',
    layers: [
      {kind: 'path', d: 'M 0,0.12 L 0,0.92', stroke: '#F8FAFC', strokeWidth: 0.12, lineCap: 'round', inWaxMask: true},
      {kind: 'path', d: 'M 0,0.12 L 0,0.92', stroke: INK, strokeWidth: 0.04, lineCap: 'round'},
      {kind: 'circle', cx: 0, cy: -0.22, r: 0.56, fill: '#FF5DA2', stroke: INK, strokeWidth: 0.06, inWaxMask: true},
      {kind: 'path', d: 'M 0,-0.22 C 0.14,-0.36 0.28,-0.18 0.12,-0.04 C -0.08,0.14 -0.34,-0.04 -0.28,-0.30 C -0.20,-0.56 0.18,-0.64 0.38,-0.40', stroke: '#FFFFFF', strokeWidth: 0.08, lineCap: 'round', isWaxDetail: true},
    ],
  },
  {
    id: 'treat-strawberry',
    name: 'Strawberry',
    category: 'treats',
    layers: [
      {kind: 'path', d: 'M -0.56,-0.24 C -0.62,-0.62 0.62,-0.62 0.56,-0.24 C 0.48,0.34 0.18,0.78 0,0.86 C -0.18,0.78 -0.48,0.34 -0.56,-0.24 Z', fill: '#EF4444', stroke: INK, strokeWidth: 0.06, inWaxMask: true},
      {kind: 'path', d: 'M -0.42,-0.48 L -0.18,-0.34 L 0,-0.62 L 0.18,-0.34 L 0.42,-0.48 L 0.24,-0.70 L 0,-0.56 L -0.24,-0.70 Z', fill: '#22C55E', stroke: INK, strokeWidth: 0.048, inWaxMask: true},
      {kind: 'circle', cx: -0.22, cy: -0.06, r: 0.042, fill: '#FEF08A', isWaxDetail: true},
      {kind: 'circle', cx: 0.22, cy: -0.06, r: 0.042, fill: '#FEF08A', isWaxDetail: true},
      {kind: 'circle', cx: 0, cy: 0.14, r: 0.042, fill: '#FEF08A', isWaxDetail: true},
      {kind: 'circle', cx: -0.18, cy: 0.36, r: 0.042, fill: '#FEF08A', isWaxDetail: true},
      {kind: 'circle', cx: 0.18, cy: 0.36, r: 0.042, fill: '#FEF08A', isWaxDetail: true},
      {kind: 'circle', cx: 0, cy: 0.58, r: 0.04, fill: '#FEF08A', isWaxDetail: true},
    ],
  },
  {
    id: 'treat-cherries',
    name: 'Cherries',
    category: 'treats',
    layers: [
      {kind: 'path', d: 'M -0.34,0.22 Q -0.18,-0.44 0.16,-0.76 M 0.36,0.34 Q 0.34,-0.28 0.16,-0.76', stroke: '#2F855A', strokeWidth: 0.065, lineCap: 'round', inWaxMask: true},
      {kind: 'ellipse', cx: 0.40, cy: -0.56, rx: 0.28, ry: 0.13, rotDeg: -22, fill: '#4ADE80', stroke: INK, strokeWidth: 0.048, inWaxMask: true},
      {kind: 'circle', cx: -0.34, cy: 0.38, r: 0.34, fill: '#DC2626', stroke: INK, strokeWidth: 0.058, inWaxMask: true},
      {kind: 'circle', cx: 0.36, cy: 0.44, r: 0.34, fill: '#E11D48', stroke: INK, strokeWidth: 0.058, inWaxMask: true},
      {kind: 'circle', cx: -0.44, cy: 0.26, r: 0.07, fill: '#FFFFFF', opacity: 0.7},
      {kind: 'circle', cx: 0.26, cy: 0.32, r: 0.07, fill: '#FFFFFF', opacity: 0.7},
    ],
  },

  // =========================================================================
  // SKY & HEARTS (6)
  // =========================================================================
  {
    id: 'sky-heart',
    name: 'Sweet Heart',
    category: 'sky',
    layers: [
      {kind: 'path', d: 'M 0,0.78 C -0.92,0.20 -0.92,-0.56 -0.42,-0.68 C -0.18,-0.74 -0.02,-0.52 0,-0.38 C 0.02,-0.52 0.18,-0.74 0.42,-0.68 C 0.92,-0.56 0.92,0.20 0,0.78 Z', fill: '#F43F5E', stroke: INK, strokeWidth: 0.062, lineJoin: 'round', inWaxMask: true},
      {kind: 'path', d: 'M -0.48,-0.28 Q -0.36,-0.48 -0.18,-0.44', stroke: '#FFFFFF', strokeWidth: 0.07, lineCap: 'round', opacity: 0.85, isWaxDetail: true},
    ],
  },
  {
    id: 'sky-rainbow',
    name: 'Rainbow Arc',
    category: 'sky',
    layers: [
      {kind: 'path', d: 'M -0.82,0.44 A 0.82,0.82 0 0 1 0.82,0.44', stroke: '#EF4444', strokeWidth: 0.18, lineCap: 'round', inWaxMask: true},
      {kind: 'path', d: 'M -0.66,0.44 A 0.66,0.66 0 0 1 0.66,0.44', stroke: '#FACC15', strokeWidth: 0.16, lineCap: 'round'},
      {kind: 'path', d: 'M -0.50,0.44 A 0.50,0.50 0 0 1 0.50,0.44', stroke: '#34D399', strokeWidth: 0.16, lineCap: 'round', isWaxDetail: true},
      {kind: 'path', d: 'M -0.34,0.44 A 0.34,0.34 0 0 1 0.34,0.44', stroke: '#38BDF8', strokeWidth: 0.15, lineCap: 'round'},
      {kind: 'circle', cx: -0.72, cy: 0.48, r: 0.22, fill: '#FFFFFF', stroke: INK, strokeWidth: 0.045, inWaxMask: true},
      {kind: 'circle', cx: 0.72, cy: 0.48, r: 0.22, fill: '#FFFFFF', stroke: INK, strokeWidth: 0.045, inWaxMask: true},
    ],
  },
  {
    id: 'sky-sun',
    name: 'Happy Sun',
    category: 'sky',
    layers: [
      {kind: 'path', d: starPath(12, 0.92, 0.58), fill: '#FBBF24', stroke: INK, strokeWidth: 0.052, lineJoin: 'round', inWaxMask: true},
      {kind: 'circle', cx: 0, cy: 0, r: 0.44, fill: '#FEF08A', stroke: '#EA580C', strokeWidth: 0.036},
      {kind: 'circle', cx: -0.15, cy: -0.06, r: 0.055, fill: INK, isWaxDetail: true, waxCutout: true},
      {kind: 'circle', cx: 0.15, cy: -0.06, r: 0.055, fill: INK, isWaxDetail: true, waxCutout: true},
      {kind: 'path', d: 'M -0.14,0.12 Q 0,0.26 0.14,0.12', stroke: INK, strokeWidth: 0.048, lineCap: 'round', isWaxDetail: true},
    ],
  },
  {
    id: 'sky-cloud',
    name: 'Fluffy Cloud',
    category: 'sky',
    layers: [
      {kind: 'circle', cx: -0.46, cy: 0.14, r: 0.30, fill: '#FFFFFF', stroke: INK, strokeWidth: 0.055, inWaxMask: true},
      {kind: 'circle', cx: -0.10, cy: -0.14, r: 0.38, fill: '#FFFFFF', stroke: INK, strokeWidth: 0.055, inWaxMask: true},
      {kind: 'circle', cx: 0.32, cy: -0.04, r: 0.32, fill: '#FFFFFF', stroke: INK, strokeWidth: 0.055, inWaxMask: true},
      {kind: 'circle', cx: 0.56, cy: 0.20, r: 0.24, fill: '#FFFFFF', stroke: INK, strokeWidth: 0.055, inWaxMask: true},
      {kind: 'path', d: 'M -0.46,0.14 L 0.56,0.14 L 0.56,0.44 L -0.46,0.44 Z', fill: '#FFFFFF', inWaxMask: true},
      {kind: 'circle', cx: -0.18, cy: 0.10, r: 0.045, fill: INK, isWaxDetail: true, waxCutout: true},
      {kind: 'circle', cx: 0.18, cy: 0.10, r: 0.045, fill: INK, isWaxDetail: true, waxCutout: true},
      {kind: 'path', d: 'M -0.10,0.24 Q 0,0.34 0.10,0.24', stroke: INK, strokeWidth: 0.04, lineCap: 'round', isWaxDetail: true},
    ],
  },
  {
    id: 'sky-crown',
    name: 'Royal Crown',
    category: 'sky',
    layers: [
      {kind: 'path', d: 'M -0.78,0.56 L -0.84,-0.34 L -0.36,0.10 L 0,-0.56 L 0.36,0.10 L 0.84,-0.34 L 0.78,0.56 Z', fill: '#FCD116', stroke: INK, strokeWidth: 0.058, lineJoin: 'round', inWaxMask: true},
      {kind: 'circle', cx: 0, cy: -0.66, r: 0.10, fill: '#F43F5E', stroke: INK, strokeWidth: 0.04, inWaxMask: true},
      {kind: 'circle', cx: -0.84, cy: -0.42, r: 0.085, fill: '#38BDF8', stroke: INK, strokeWidth: 0.04, inWaxMask: true},
      {kind: 'circle', cx: 0.84, cy: -0.42, r: 0.085, fill: '#38BDF8', stroke: INK, strokeWidth: 0.04, inWaxMask: true},
      {kind: 'circle', cx: 0, cy: 0.32, r: 0.09, fill: '#EC4899', isWaxDetail: true},
    ],
  },
  {
    id: 'sky-music',
    name: 'Music Note',
    category: 'sky',
    layers: [
      {kind: 'path', d: 'M -0.22,-0.56 L 0.60,-0.78 L 0.60,0.42 L 0.44,0.42 L 0.44,-0.50 L -0.06,-0.38 L -0.06,0.58 L -0.22,0.58 Z', fill: '#8B5CF6', stroke: INK, strokeWidth: 0.05, inWaxMask: true},
      {kind: 'ellipse', cx: -0.30, cy: 0.56, rx: 0.24, ry: 0.19, rotDeg: -18, fill: '#A855F7', stroke: INK, strokeWidth: 0.052, inWaxMask: true},
      {kind: 'ellipse', cx: 0.36, cy: 0.40, rx: 0.24, ry: 0.19, rotDeg: -18, fill: '#EC4899', stroke: INK, strokeWidth: 0.052, inWaxMask: true},
    ],
  },

  // =========================================================================
  // FUN & MAGIC (6)
  // =========================================================================
  {
    id: 'magic-wand',
    name: 'Magic Wand',
    category: 'magic',
    layers: [
      {kind: 'path', d: 'M -0.76,0.78 L 0.22,-0.20', stroke: '#8B5CF6', strokeWidth: 0.14, lineCap: 'round', inWaxMask: true},
      {kind: 'path', d: 'M -0.76,0.78 L 0.22,-0.20', stroke: '#FFFFFF', strokeWidth: 0.04, lineCap: 'round', opacity: 0.6},
      {kind: 'path', d: starPath(5, 0.48, 0.22, 0.28, -0.28), fill: '#FDE047', stroke: INK, strokeWidth: 0.052, lineJoin: 'round', inWaxMask: true},
      {kind: 'circle', cx: -0.38, cy: -0.44, r: 0.07, fill: '#F472B6', stroke: INK, strokeWidth: 0.03, inWaxMask: true},
      {kind: 'circle', cx: 0.68, cy: 0.24, r: 0.06, fill: '#38BDF8', stroke: INK, strokeWidth: 0.03, inWaxMask: true},
    ],
  },
  {
    id: 'magic-balloon',
    name: 'Balloon',
    category: 'magic',
    layers: [
      {kind: 'path', d: 'M 0,0.34 Q -0.18,0.62 0.12,0.88', stroke: INK, strokeWidth: 0.045, lineCap: 'round', isWaxDetail: true},
      {kind: 'path', d: 'M -0.09,0.36 L 0.09,0.36 L 0,0.22 Z', fill: '#EC4899', stroke: INK, strokeWidth: 0.04, inWaxMask: true},
      {kind: 'ellipse', cx: 0, cy: -0.20, rx: 0.50, ry: 0.60, fill: '#FF5DA2', stroke: INK, strokeWidth: 0.06, inWaxMask: true},
      {kind: 'ellipse', cx: -0.20, cy: -0.42, rx: 0.10, ry: 0.20, rotDeg: 22, fill: '#FFFFFF', opacity: 0.65, isWaxDetail: true},
    ],
  },
  {
    id: 'magic-gift',
    name: 'Gift Box',
    category: 'magic',
    layers: [
      {kind: 'path', d: 'M -0.66,-0.22 L 0.66,-0.22 L 0.66,0.78 L -0.66,0.78 Z', fill: '#38BDF8', stroke: INK, strokeWidth: 0.058, inWaxMask: true},
      {kind: 'path', d: 'M -0.74,-0.46 L 0.74,-0.46 L 0.74,-0.16 L -0.74,-0.16 Z', fill: '#0EA5E9', stroke: INK, strokeWidth: 0.055, inWaxMask: true},
      {kind: 'path', d: 'M -0.12,-0.46 L 0.12,-0.46 L 0.12,0.78 L -0.12,0.78 Z', fill: '#FDE047', stroke: INK, strokeWidth: 0.036, isWaxDetail: true},
      {kind: 'path', d: 'M 0,-0.46 C -0.46,-0.92 -0.62,-0.52 -0.12,-0.46 Z M 0,-0.46 C 0.46,-0.92 0.62,-0.52 0.12,-0.46 Z', fill: '#FACC15', stroke: INK, strokeWidth: 0.048, inWaxMask: true},
    ],
  },
  {
    id: 'magic-bolt',
    name: 'Lightning',
    category: 'magic',
    layers: [
      {kind: 'path', d: 'M 0.16,-0.90 L -0.48,0.06 L 0.02,0.06 L -0.22,0.90 L 0.48,-0.10 L 0,-0.10 Z', fill: '#FACC15', stroke: INK, strokeWidth: 0.06, lineJoin: 'round', inWaxMask: true},
      {kind: 'path', d: 'M 0.04,-0.56 L -0.24,-0.06', stroke: '#FFFFFF', strokeWidth: 0.06, lineCap: 'round', opacity: 0.75},
    ],
  },
  {
    id: 'magic-peace',
    name: 'Peace Sign',
    category: 'magic',
    layers: [
      {kind: 'circle', cx: 0, cy: 0, r: 0.78, fill: '#A855F7', stroke: INK, strokeWidth: 0.065, inWaxMask: true},
      {kind: 'circle', cx: 0, cy: 0, r: 0.56, fill: 'none', stroke: '#FDE047', strokeWidth: 0.09, isWaxDetail: true},
      {kind: 'path', d: 'M 0,-0.56 L 0,0.56 M 0,0 L -0.40,0.40 M 0,0 L 0.40,0.40', stroke: '#FDE047', strokeWidth: 0.09, lineCap: 'round', isWaxDetail: true},
    ],
  },
  {
    id: 'magic-gem',
    name: 'Diamond Gem',
    category: 'magic',
    layers: [
      {kind: 'path', d: 'M -0.44,-0.56 L 0.44,-0.56 L 0.84,-0.12 L 0,0.78 L -0.84,-0.12 Z', fill: '#38BDF8', stroke: INK, strokeWidth: 0.06, lineJoin: 'round', inWaxMask: true},
      {kind: 'path', d: 'M -0.84,-0.12 L 0.84,-0.12 M -0.44,-0.56 L -0.24,-0.12 L 0,0.78 M 0.44,-0.56 L 0.24,-0.12 L 0,0.78', stroke: '#E0F2FE', strokeWidth: 0.042, isWaxDetail: true},
      {kind: 'path', d: 'M -0.22,-0.44 L 0.22,-0.44 L 0.16,-0.20 L -0.16,-0.20 Z', fill: '#FFFFFF', opacity: 0.55},
    ],
  },
  // Extra Magic Wands (+6 -> 12 magic items)
  {
    id: 'magic-wand-star',
    name: 'Star Wand',
    category: 'magic',
    layers: [
      // Flowing ribbon tails
      {kind: 'path', d: 'M 0.10,-0.02 Q -0.06,0.28 -0.34,0.44 M 0.10,-0.02 Q 0.40,0.20 0.60,0.48', stroke: '#F472B6', strokeWidth: 0.08, lineCap: 'round', isWaxDetail: true},
      {kind: 'path', d: 'M 0.10,-0.02 Q 0.26,0.34 0.18,0.68', stroke: '#38BDF8', strokeWidth: 0.07, lineCap: 'round', isWaxDetail: true},
      // Handle
      {kind: 'path', d: 'M -0.78,0.82 L 0.16,-0.12', stroke: '#A855F7', strokeWidth: 0.13, lineCap: 'round', inWaxMask: true},
      {kind: 'path', d: 'M -0.78,0.82 L 0.16,-0.12', stroke: INK, strokeWidth: 0.036, lineCap: 'round', opacity: 0.4},
      // Gold star head
      {kind: 'path', d: starPath(5, 0.52, 0.23, 0.30, -0.30), fill: '#FACC15', stroke: INK, strokeWidth: 0.055, lineJoin: 'round', inWaxMask: true},
      {kind: 'path', d: starPath(5, 0.26, 0.11, 0.30, -0.30), fill: '#FEF9C3', isWaxDetail: true},
      // Sparkle glints
      {kind: 'path', d: 'M -0.44,-0.56 L -0.44,-0.32 M -0.56,-0.44 L -0.32,-0.44', stroke: '#FDE047', strokeWidth: 0.055, lineCap: 'round', inWaxMask: true},
      {kind: 'circle', cx: -0.18, cy: -0.72, r: 0.06, fill: '#F9A8D4', stroke: INK, strokeWidth: 0.03},
    ],
  },
  {
    id: 'magic-wand-heart',
    name: 'Heart Wand',
    category: 'magic',
    layers: [
      // Handle with gold collar
      {kind: 'path', d: 'M -0.74,0.82 L 0.18,-0.10', stroke: '#FB7185', strokeWidth: 0.13, lineCap: 'round', inWaxMask: true},
      {kind: 'circle', cx: -0.74, cy: 0.82, r: 0.09, fill: '#FDE047', stroke: INK, strokeWidth: 0.038, inWaxMask: true},
      {kind: 'ellipse', cx: 0.10, cy: -0.02, rx: 0.14, ry: 0.065, rotDeg: 45, fill: '#FCD116', stroke: INK, strokeWidth: 0.036, isWaxDetail: true},
      // Wing accents
      {kind: 'path', d: 'M 0.02,-0.22 Q -0.36,-0.44 -0.44,-0.16 Q -0.22,-0.02 0.08,-0.12 Z', fill: '#FFFFFF', stroke: INK, strokeWidth: 0.04, inWaxMask: true},
      {kind: 'path', d: 'M 0.44,0.10 Q 0.78,0.10 0.76,-0.16 Q 0.56,-0.22 0.36,-0.06 Z', fill: '#FFFFFF', stroke: INK, strokeWidth: 0.04, inWaxMask: true},
      // Heart topper
      {kind: 'path', d: 'M 0.32,-0.04 C -0.08,-0.24 -0.08,-0.64 0.18,-0.68 C 0.30,-0.70 0.36,-0.56 0.38,-0.48 C 0.42,-0.56 0.52,-0.68 0.64,-0.60 C 0.86,-0.46 0.74,-0.06 0.32,-0.04 Z', fill: '#EC4899', stroke: INK, strokeWidth: 0.052, lineJoin: 'round', inWaxMask: true},
      {kind: 'path', d: 'M 0.18,-0.46 Q 0.24,-0.58 0.32,-0.54', stroke: '#FFFFFF', strokeWidth: 0.05, lineCap: 'round', opacity: 0.8},
    ],
  },
  {
    id: 'magic-wand-moon',
    name: 'Moon Wand',
    category: 'magic',
    layers: [
      // Handle
      {kind: 'path', d: 'M -0.76,0.82 L 0.18,-0.12', stroke: '#3B3678', strokeWidth: 0.13, lineCap: 'round', inWaxMask: true},
      {kind: 'path', d: 'M -0.76,0.82 L 0.18,-0.12', stroke: '#93C5FD', strokeWidth: 0.036, lineCap: 'round', opacity: 0.75},
      // Crescent moon topper
      {kind: 'path', d: 'M 0.36,-0.80 A 0.48,0.48 0 1 0 0.74,-0.02 A 0.36,0.36 0 1 1 0.36,-0.80 Z', fill: '#FDE68A', stroke: INK, strokeWidth: 0.052, lineJoin: 'round', inWaxMask: true},
      // Dangling charm star inside crescent
      {kind: 'path', d: starPath(4, 0.22, 0.08, 0.46, -0.36), fill: '#38BDF8', stroke: INK, strokeWidth: 0.036, lineJoin: 'round', inWaxMask: true},
      {kind: 'circle', cx: -0.26, cy: -0.58, r: 0.06, fill: '#FDE047', stroke: INK, strokeWidth: 0.028},
      {kind: 'circle', cx: 0.62, cy: 0.28, r: 0.055, fill: '#C084FC', stroke: INK, strokeWidth: 0.028},
    ],
  },
  {
    id: 'magic-wand-fairy',
    name: 'Fairy Wand',
    category: 'magic',
    layers: [
      // Slender gold handle
      {kind: 'path', d: 'M -0.78,0.82 L 0.24,-0.20', stroke: '#F59E0B', strokeWidth: 0.11, lineCap: 'round', inWaxMask: true},
      {kind: 'circle', cx: -0.78, cy: 0.82, r: 0.085, fill: '#F472B6', stroke: INK, strokeWidth: 0.035, inWaxMask: true},
      // Butterfly wings topper
      {kind: 'ellipse', cx: 0.02, cy: -0.46, rx: 0.28, ry: 0.20, rotDeg: -26, fill: '#67E8F9', stroke: INK, strokeWidth: 0.045, inWaxMask: true},
      {kind: 'ellipse', cx: 0.56, cy: -0.36, rx: 0.28, ry: 0.20, rotDeg: 28, fill: '#F9A8D4', stroke: INK, strokeWidth: 0.045, inWaxMask: true},
      {kind: 'ellipse', cx: 0.16, cy: -0.14, rx: 0.18, ry: 0.14, rotDeg: 14, fill: '#A78BFA', stroke: INK, strokeWidth: 0.04, inWaxMask: true},
      {kind: 'ellipse', cx: 0.46, cy: -0.06, rx: 0.18, ry: 0.14, rotDeg: -14, fill: '#FDE047', stroke: INK, strokeWidth: 0.04, inWaxMask: true},
      {kind: 'circle', cx: 0.30, cy: -0.28, r: 0.12, fill: '#FFFDF7', stroke: INK, strokeWidth: 0.04, isWaxDetail: true},
      // Fairy dust trail
      {kind: 'circle', cx: -0.34, cy: -0.24, r: 0.05, fill: '#FDE047'},
      {kind: 'circle', cx: -0.48, cy: -0.52, r: 0.04, fill: '#67E8F9'},
      {kind: 'circle', cx: 0.72, cy: 0.20, r: 0.045, fill: '#F9A8D4'},
    ],
  },
  {
    id: 'magic-wand-crystal',
    name: 'Crystal Wand',
    category: 'magic',
    layers: [
      // Dark wood / royal plum staff
      {kind: 'path', d: 'M -0.78,0.82 L 0.12,-0.08', stroke: '#6D28D9', strokeWidth: 0.13, lineCap: 'round', inWaxMask: true},
      // Golden prong crown collar
      {kind: 'path', d: 'M -0.06,-0.20 L 0.14,0.06 L 0.34,-0.02 L 0.20,-0.28 Z', fill: '#FCD116', stroke: INK, strokeWidth: 0.042, inWaxMask: true},
      // Faceted crystal prism topper
      {kind: 'path', d: 'M 0.06,-0.26 L 0.24,-0.64 L 0.66,-0.74 L 0.62,-0.32 L 0.30,-0.08 Z', fill: '#2DD4BF', stroke: INK, strokeWidth: 0.052, lineJoin: 'round', inWaxMask: true},
      {kind: 'path', d: 'M 0.24,-0.64 L 0.40,-0.38 L 0.66,-0.74 M 0.40,-0.38 L 0.30,-0.08 M 0.40,-0.38 L 0.62,-0.32', stroke: '#E0F2FE', strokeWidth: 0.036, isWaxDetail: true},
      {kind: 'circle', cx: 0.78, cy: -0.68, r: 0.05, fill: '#FDE047'},
      {kind: 'circle', cx: -0.22, cy: -0.58, r: 0.05, fill: '#A78BFA'},
    ],
  },
  {
    id: 'magic-wand-rainbow',
    name: 'Rainbow Wand',
    category: 'magic',
    layers: [
      // Rainbow ribbon arcs trailing off the head
      {kind: 'path', d: 'M 0.16,-0.16 Q -0.18,0.16 -0.28,0.58', stroke: '#EF4444', strokeWidth: 0.075, lineCap: 'round', isWaxDetail: true},
      {kind: 'path', d: 'M 0.24,-0.08 Q 0.04,0.28 0.06,0.70', stroke: '#FACC15', strokeWidth: 0.075, lineCap: 'round', isWaxDetail: true},
      {kind: 'path', d: 'M 0.32,0 Q 0.28,0.34 0.44,0.62', stroke: '#34D399', strokeWidth: 0.075, lineCap: 'round', isWaxDetail: true},
      // White pearl handle
      {kind: 'path', d: 'M -0.78,0.82 L 0.18,-0.14', stroke: '#FFF7ED', strokeWidth: 0.14, lineCap: 'round', inWaxMask: true},
      {kind: 'path', d: 'M -0.78,0.82 L 0.18,-0.14', stroke: INK, strokeWidth: 0.038, lineCap: 'round', opacity: 0.55},
      // Layered rainbow star head
      {kind: 'path', d: starPath(5, 0.52, 0.24, 0.32, -0.32), fill: '#EC4899', stroke: INK, strokeWidth: 0.052, lineJoin: 'round', inWaxMask: true},
      {kind: 'path', d: starPath(5, 0.35, 0.16, 0.32, -0.32), fill: '#FACC15', isWaxDetail: true},
      {kind: 'path', d: starPath(5, 0.18, 0.08, 0.32, -0.32), fill: '#38BDF8'},
    ],
  },
  // =========================================================================
  // ANIME & MANGA (12)
  // =========================================================================
  {
    id: 'anime-sparkle-eyes',
    name: 'Sparkle Eyes',
    category: 'anime',
    layers: [
      // Left eye oval
      {kind: 'ellipse', cx: -0.44, cy: -0.02, rx: 0.30, ry: 0.38, fill: '#3B82F6', stroke: INK, strokeWidth: 0.06, inWaxMask: true},
      {kind: 'ellipse', cx: -0.44, cy: 0.06, rx: 0.23, ry: 0.26, fill: '#1D4ED8'},
      {kind: 'circle', cx: -0.44, cy: -0.02, r: 0.14, fill: '#1E1B4B', waxCutout: true},
      {kind: 'ellipse', cx: -0.53, cy: -0.18, rx: 0.09, ry: 0.11, fill: '#FFFFFF'},
      {kind: 'circle', cx: -0.34, cy: 0.16, r: 0.055, fill: '#FFFFFF'},
      {kind: 'path', d: 'M -0.78,-0.20 Q -0.44,-0.52 -0.10,-0.20', stroke: INK, strokeWidth: 0.085, lineCap: 'round', inWaxMask: true},
      // Right eye oval
      {kind: 'ellipse', cx: 0.44, cy: -0.02, rx: 0.30, ry: 0.38, fill: '#3B82F6', stroke: INK, strokeWidth: 0.06, inWaxMask: true},
      {kind: 'ellipse', cx: 0.44, cy: 0.06, rx: 0.23, ry: 0.26, fill: '#1D4ED8'},
      {kind: 'circle', cx: 0.44, cy: -0.02, r: 0.14, fill: '#1E1B4B', waxCutout: true},
      {kind: 'ellipse', cx: 0.35, cy: -0.18, rx: 0.09, ry: 0.11, fill: '#FFFFFF'},
      {kind: 'circle', cx: 0.54, cy: 0.16, r: 0.055, fill: '#FFFFFF'},
      {kind: 'path', d: 'M 0.10,-0.20 Q 0.44,-0.52 0.78,-0.20', stroke: INK, strokeWidth: 0.085, lineCap: 'round', inWaxMask: true},
      // Blush marks
      {kind: 'ellipse', cx: -0.56, cy: 0.46, rx: 0.20, ry: 0.10, fill: '#FB7185', opacity: 0.72, isWaxDetail: true},
      {kind: 'ellipse', cx: 0.56, cy: 0.46, rx: 0.20, ry: 0.10, fill: '#FB7185', opacity: 0.72, isWaxDetail: true},
      // Tiny sparkle glint between eyes
      {kind: 'path', d: 'M 0,-0.56 Q 0.04,-0.42 0.18,-0.38 Q 0.04,-0.34 0,-0.20 Q -0.04,-0.34 -0.18,-0.38 Q -0.04,-0.42 0,-0.56 Z', fill: '#FDE047', stroke: INK, strokeWidth: 0.032, inWaxMask: true},
    ],
  },
  {
    id: 'anime-chibi-happy',
    name: 'Chibi Happy',
    category: 'anime',
    layers: [
      {kind: 'ellipse', cx: 0, cy: 0.06, rx: 0.76, ry: 0.68, fill: '#FFE7D1', stroke: INK, strokeWidth: 0.065, inWaxMask: true},
      // Cute pink hair bangs
      {kind: 'path', d: 'M -0.74,-0.02 Q -0.72,-0.78 0,-0.78 Q 0.72,-0.78 0.74,-0.02 Q 0.46,-0.28 0.28,-0.08 Q 0.06,-0.34 -0.14,-0.10 Q -0.44,-0.34 -0.74,-0.02 Z', fill: '#F472B6', stroke: INK, strokeWidth: 0.06, lineJoin: 'round', inWaxMask: true},
      // Happy crescent eyes
      {kind: 'path', d: 'M -0.44,0.14 Q -0.30,-0.04 -0.16,0.14 M 0.16,0.14 Q 0.30,-0.04 0.44,0.14', stroke: INK, strokeWidth: 0.065, lineCap: 'round', isWaxDetail: true},
      // Anime blush lines
      {kind: 'ellipse', cx: -0.46, cy: 0.28, rx: 0.16, ry: 0.09, fill: '#FDA4AF', opacity: 0.8},
      {kind: 'ellipse', cx: 0.46, cy: 0.28, rx: 0.16, ry: 0.09, fill: '#FDA4AF', opacity: 0.8},
      {kind: 'path', d: 'M -0.52,0.24 L -0.48,0.32 M -0.43,0.24 L -0.39,0.32 M 0.39,0.24 L 0.43,0.32 M 0.48,0.24 L 0.52,0.32', stroke: '#E11D48', strokeWidth: 0.028, lineCap: 'round'},
      // Big joyful mouth
      {kind: 'path', d: 'M -0.20,0.32 Q 0,0.62 0.20,0.32 Z', fill: '#FB7185', stroke: INK, strokeWidth: 0.048, lineJoin: 'round', isWaxDetail: true},
      // Hair sparkle
      {kind: 'path', d: 'M -0.34,-0.52 L -0.18,-0.56 M 0.18,-0.56 L 0.34,-0.52', stroke: '#FFFFFF', strokeWidth: 0.055, lineCap: 'round', opacity: 0.8},
    ],
  },
  {
    id: 'anime-angry-vein',
    name: 'Angry Vein',
    category: 'anime',
    layers: [
      {kind: 'path', d: 'M -0.68,-0.12 Q -0.16,-0.16 -0.12,-0.68', stroke: '#EF4444', strokeWidth: 0.18, lineCap: 'round', inWaxMask: true},
      {kind: 'path', d: 'M 0.68,-0.12 Q 0.16,-0.16 0.12,-0.68', stroke: '#EF4444', strokeWidth: 0.18, lineCap: 'round', inWaxMask: true},
      {kind: 'path', d: 'M -0.68,0.12 Q -0.16,0.16 -0.12,0.68', stroke: '#EF4444', strokeWidth: 0.18, lineCap: 'round', inWaxMask: true},
      {kind: 'path', d: 'M 0.68,0.12 Q 0.16,0.16 0.12,0.68', stroke: '#EF4444', strokeWidth: 0.18, lineCap: 'round', inWaxMask: true},
      // Bold ink edge accents
      {kind: 'path', d: 'M -0.68,-0.12 Q -0.16,-0.16 -0.12,-0.68 M 0.68,-0.12 Q 0.16,-0.16 0.12,-0.68 M -0.68,0.12 Q -0.16,0.16 -0.12,0.68 M 0.68,0.12 Q 0.16,0.16 0.12,0.68', stroke: '#7F1D1D', strokeWidth: 0.045, lineCap: 'round', isWaxDetail: true},
    ],
  },
  {
    id: 'anime-sweat-drop',
    name: 'Sweat Drop',
    category: 'anime',
    layers: [
      {kind: 'path', d: 'M 0,-0.84 C 0.34,-0.22 0.64,0.12 0.60,0.44 A 0.60,0.56 0 0 1 -0.60,0.44 C -0.64,0.12 -0.34,-0.22 0,-0.84 Z', fill: '#60A5FA', stroke: INK, strokeWidth: 0.065, lineJoin: 'round', inWaxMask: true},
      {kind: 'path', d: 'M -0.32,0.22 Q -0.34,0.54 -0.06,0.68', stroke: '#E0F2FE', strokeWidth: 0.095, lineCap: 'round', isWaxDetail: true},
      {kind: 'circle', cx: -0.18, cy: -0.12, r: 0.065, fill: '#FFFFFF', opacity: 0.9},
      {kind: 'path', d: 'M 0.38,0.48 Q 0.32,0.68 0.10,0.74', stroke: '#1D4ED8', strokeWidth: 0.055, lineCap: 'round', opacity: 0.65},
    ],
  },
  {
    id: 'anime-shonen-flame',
    name: 'Shonen Flame',
    category: 'anime',
    layers: [
      {kind: 'path', d: 'M 0,-0.92 C 0.34,-0.48 0.78,-0.16 0.68,0.36 C 0.60,0.76 0.32,0.90 0,0.90 C -0.34,0.90 -0.66,0.70 -0.68,0.30 C -0.70,-0.08 -0.44,-0.32 -0.36,-0.56 C -0.24,-0.34 -0.18,-0.26 -0.10,-0.36 C -0.06,-0.62 -0.10,-0.78 0,-0.92 Z', fill: '#EF4444', stroke: INK, strokeWidth: 0.062, lineJoin: 'round', inWaxMask: true},
      {kind: 'path', d: 'M 0.04,-0.46 C 0.28,-0.14 0.44,0.12 0.38,0.46 C 0.32,0.72 0.14,0.82 -0.02,0.82 C -0.24,0.82 -0.40,0.64 -0.38,0.38 C -0.36,0.12 -0.16,-0.02 -0.04,-0.22 C -0.02,-0.34 0.02,-0.40 0.04,-0.46 Z', fill: '#FB923C', isWaxDetail: true},
      {kind: 'path', d: 'M 0,0.08 C 0.16,0.28 0.22,0.46 0.18,0.66 C 0.14,0.78 0.06,0.82 -0.02,0.82 C -0.14,0.82 -0.22,0.70 -0.20,0.52 C -0.18,0.36 -0.08,0.22 0,0.08 Z', fill: '#FEF08A'},
    ],
  },
  {
    id: 'anime-sakura-petals',
    name: 'Sakura Drift',
    category: 'anime',
    layers: [
      {kind: 'path', d: 'M -0.42,-0.78 C -0.04,-0.68 0.06,-0.32 -0.22,-0.10 L -0.32,-0.24 L -0.44,-0.10 C -0.72,-0.34 -0.76,-0.68 -0.42,-0.78 Z', fill: '#FBCFE8', stroke: INK, strokeWidth: 0.048, lineJoin: 'round', inWaxMask: true},
      {kind: 'path', d: 'M 0.56,-0.36 C 0.84,-0.12 0.72,0.24 0.38,0.26 L 0.38,0.10 L 0.22,0.14 C 0.14,-0.18 0.28,-0.46 0.56,-0.36 Z', fill: '#F9A8D4', stroke: INK, strokeWidth: 0.048, lineJoin: 'round', inWaxMask: true},
      {kind: 'path', d: 'M -0.14,0.16 C 0.24,0.26 0.28,0.64 0.02,0.84 L -0.08,0.68 L -0.24,0.78 C -0.50,0.56 -0.48,0.22 -0.14,0.16 Z', fill: '#F472B6', stroke: INK, strokeWidth: 0.048, lineJoin: 'round', inWaxMask: true},
      {kind: 'path', d: 'M -0.78,0.14 Q -0.10,-0.08 0.56,0.44', stroke: '#FCE7F3', strokeWidth: 0.04, lineCap: 'round', isWaxDetail: true},
    ],
  },
  {
    id: 'anime-neko-ears',
    name: 'Neko Ears',
    category: 'anime',
    layers: [
      // Headband arch
      {kind: 'path', d: 'M -0.74,0.58 A 0.74,0.68 0 0 1 0.74,0.58', stroke: '#3B283A', strokeWidth: 0.13, lineCap: 'round', inWaxMask: true},
      // Left cat ear
      {kind: 'path', d: 'M -0.68,0.06 L -0.76,-0.74 L -0.18,-0.24 Z', fill: '#3B283A', stroke: INK, strokeWidth: 0.055, lineJoin: 'round', inWaxMask: true},
      {kind: 'path', d: 'M -0.60,-0.08 L -0.64,-0.54 L -0.32,-0.24 Z', fill: '#F9A8D4', isWaxDetail: true},
      // Right cat ear
      {kind: 'path', d: 'M 0.68,0.06 L 0.76,-0.74 L 0.18,-0.24 Z', fill: '#3B283A', stroke: INK, strokeWidth: 0.055, lineJoin: 'round', inWaxMask: true},
      {kind: 'path', d: 'M 0.60,-0.08 L 0.64,-0.54 L 0.32,-0.24 Z', fill: '#F9A8D4', isWaxDetail: true},
      // Little pink bow + gold bell
      {kind: 'path', d: 'M -0.26,0.02 C -0.44,-0.16 -0.10,-0.18 -0.02,0.02 Z M 0.26,0.02 C 0.44,-0.16 0.10,-0.18 0.02,0.02 Z', fill: '#EC4899', stroke: INK, strokeWidth: 0.036, inWaxMask: true},
      {kind: 'circle', cx: 0, cy: 0.10, r: 0.12, fill: '#FACC15', stroke: INK, strokeWidth: 0.04, isWaxDetail: true},
    ],
  },
  {
    id: 'anime-slime-buddy',
    name: 'Chibi Slime',
    category: 'anime',
    layers: [
      {kind: 'path', d: 'M 0,-0.78 C 0.16,-0.46 0.80,-0.16 0.80,0.34 C 0.80,0.70 0.46,0.82 0,0.82 C -0.46,0.82 -0.80,0.70 -0.80,0.34 C -0.80,-0.16 -0.16,-0.46 0,-0.78 Z', fill: '#38BDF8', stroke: INK, strokeWidth: 0.065, lineJoin: 'round', inWaxMask: true},
      {kind: 'ellipse', cx: -0.34, cy: 0.02, rx: 0.16, ry: 0.10, rotDeg: -26, fill: '#FFFFFF', opacity: 0.68},
      {kind: 'circle', cx: -0.28, cy: 0.28, r: 0.08, fill: INK, isWaxDetail: true, waxCutout: true},
      {kind: 'circle', cx: 0.28, cy: 0.28, r: 0.08, fill: INK, isWaxDetail: true, waxCutout: true},
      {kind: 'circle', cx: -0.31, cy: 0.25, r: 0.028, fill: '#FFFFFF'},
      {kind: 'circle', cx: 0.25, cy: 0.25, r: 0.028, fill: '#FFFFFF'},
      {kind: 'circle', cx: -0.46, cy: 0.42, r: 0.095, fill: '#F9A8D4', opacity: 0.72},
      {kind: 'circle', cx: 0.46, cy: 0.42, r: 0.095, fill: '#F9A8D4', opacity: 0.72},
      {kind: 'path', d: 'M -0.18,0.44 Q 0,0.62 0.18,0.44', stroke: INK, strokeWidth: 0.052, lineCap: 'round', isWaxDetail: true},
    ],
  },
  {
    id: 'anime-onigiri',
    name: 'Onigiri',
    category: 'anime',
    layers: [
      {kind: 'path', d: 'M 0,-0.78 C 0.34,-0.78 0.88,0.22 0.82,0.56 C 0.76,0.78 -0.76,0.78 -0.82,0.56 C -0.88,0.22 -0.34,-0.78 0,-0.78 Z', fill: '#FFFDF9', stroke: INK, strokeWidth: 0.065, lineJoin: 'round', inWaxMask: true},
      // Crispy nori seaweed wrapper
      {kind: 'path', d: 'M -0.38,0.16 L 0.38,0.16 L 0.42,0.72 L -0.42,0.72 Z', fill: '#2D3A2D', stroke: INK, strokeWidth: 0.048, lineJoin: 'round', isWaxDetail: true},
      // Cute smiling face
      {kind: 'circle', cx: -0.22, cy: -0.04, r: 0.065, fill: INK, isWaxDetail: true, waxCutout: true},
      {kind: 'circle', cx: 0.22, cy: -0.04, r: 0.065, fill: INK, isWaxDetail: true, waxCutout: true},
      {kind: 'circle', cx: -0.38, cy: 0.08, r: 0.08, fill: '#FDA4AF', opacity: 0.75},
      {kind: 'circle', cx: 0.38, cy: 0.08, r: 0.08, fill: '#FDA4AF', opacity: 0.75},
      {kind: 'path', d: 'M -0.10,0.04 Q 0,0.14 0.10,0.04', stroke: INK, strokeWidth: 0.044, lineCap: 'round', isWaxDetail: true},
    ],
  },
  {
    id: 'anime-ramen-bowl',
    name: 'Ramen Bowl',
    category: 'anime',
    layers: [
      // Steam wisps
      {kind: 'path', d: 'M -0.30,-0.34 Q -0.44,-0.54 -0.28,-0.78 M 0,-0.38 Q 0.14,-0.60 -0.02,-0.84 M 0.30,-0.34 Q 0.44,-0.54 0.28,-0.78', stroke: '#CBD5E1', strokeWidth: 0.065, lineCap: 'round', isWaxDetail: true},
      // Chopsticks
      {kind: 'path', d: 'M -0.10,-0.12 L 0.84,-0.46 M 0.02,-0.02 L 0.88,-0.26', stroke: '#A16207', strokeWidth: 0.075, lineCap: 'round', inWaxMask: true},
      // Broth & wavy noodles
      {kind: 'ellipse', cx: 0, cy: 0.02, rx: 0.74, ry: 0.26, fill: '#FBBF24', stroke: INK, strokeWidth: 0.055, inWaxMask: true},
      // Narutomaki fishcake
      {kind: 'circle', cx: -0.28, cy: -0.02, r: 0.16, fill: '#FFFFFF', stroke: INK, strokeWidth: 0.036, isWaxDetail: true},
      {kind: 'path', d: 'M -0.28,-0.02 C -0.22,-0.08 -0.18,0.04 -0.28,0.08 C -0.38,0.06 -0.38,-0.08 -0.24,-0.10', stroke: '#EC4899', strokeWidth: 0.035, lineCap: 'round'},
      // Red manga bowl
      {kind: 'path', d: 'M -0.78,0.02 A 0.78,0.68 0 0 0 0.78,0.02 Z', fill: '#EF4444', stroke: INK, strokeWidth: 0.062, lineJoin: 'round', inWaxMask: true},
      {kind: 'path', d: 'M -0.32,0.70 L 0.32,0.70 L 0.26,0.84 L -0.26,0.84 Z', fill: '#B91C1C', stroke: INK, strokeWidth: 0.05, inWaxMask: true},
      {kind: 'path', d: 'M -0.60,0.28 L 0.60,0.28', stroke: '#FEF08A', strokeWidth: 0.065, lineCap: 'round', isWaxDetail: true},
    ],
  },
  {
    id: 'anime-action-burst',
    name: 'Power Burst',
    category: 'anime',
    layers: [
      {kind: 'path', d: starPath(11, 0.94, 0.44), fill: '#FACC15', stroke: INK, strokeWidth: 0.06, lineJoin: 'round', inWaxMask: true},
      {kind: 'path', d: starPath(11, 0.66, 0.30), fill: '#EF4444', isWaxDetail: true},
      {kind: 'path', d: starPath(11, 0.38, 0.17), fill: '#FFFFFF'},
      {kind: 'text', text: 'POW!', x: 0, y: 0.04, fontSize: 0.44, fontWeight: 900, fill: '#1E1B4B', stroke: '#FFFFFF', strokeWidth: 0.06, isWaxDetail: true},
    ],
  },
  {
    id: 'anime-magical-bow',
    name: 'Magical Bow',
    category: 'anime',
    layers: [
      // Flowing ribbon tails
      {kind: 'path', d: 'M -0.14,0.16 L -0.52,0.86 L -0.26,0.72 L -0.10,0.86 L 0,0.20 Z', fill: '#EC4899', stroke: INK, strokeWidth: 0.055, lineJoin: 'round', inWaxMask: true},
      {kind: 'path', d: 'M 0.14,0.16 L 0.52,0.86 L 0.26,0.72 L 0.10,0.86 L 0,0.20 Z', fill: '#EC4899', stroke: INK, strokeWidth: 0.055, lineJoin: 'round', inWaxMask: true},
      // Left & right puffy bow loops
      {kind: 'path', d: 'M -0.06,-0.08 C -0.44,-0.74 -0.94,-0.44 -0.84,0.06 C -0.76,0.44 -0.34,0.40 -0.06,0.08 Z', fill: '#F472B6', stroke: INK, strokeWidth: 0.06, lineJoin: 'round', inWaxMask: true},
      {kind: 'path', d: 'M 0.06,-0.08 C 0.44,-0.74 0.94,-0.44 0.84,0.06 C 0.76,0.44 0.34,0.40 0.06,0.08 Z', fill: '#F472B6', stroke: INK, strokeWidth: 0.06, lineJoin: 'round', inWaxMask: true},
      // Gold heart brooch center
      {kind: 'circle', cx: 0, cy: 0, r: 0.28, fill: '#FACC15', stroke: INK, strokeWidth: 0.055, isWaxDetail: true},
      {kind: 'path', d: 'M 0,0.15 C -0.22,0.01 -0.22,-0.16 0,-0.04 C 0.22,-0.16 0.22,0.01 0,0.15 Z', fill: '#EF4444', stroke: '#991B1B', strokeWidth: 0.028},
      // Sparkle glint
      {kind: 'circle', cx: -0.09, cy: -0.09, r: 0.04, fill: '#FFFFFF'},
    ],
  },
  // =========================================================================
  // ALPHABET A–Z (26)
  // =========================================================================
  ...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map((ch, idx): StickerStampItem => {
    const palette = [
      '#EF4444',
      '#F97316',
      '#FACC15',
      '#22C55E',
      '#06B6D4',
      '#3B82F6',
      '#8B5CF6',
      '#EC4899',
    ];
    const fill = palette[idx % palette.length];
    return {
      id: `letter-${ch.toLowerCase()}`,
      name: `Letter ${ch}`,
      category: 'letters',
      layers: [
        {
          kind: 'text',
          text: ch,
          x: 0,
          y: 0.05,
          fontSize: 1.56,
          fontFamily: '"Fredoka", "Nunito", "Arial Rounded MT Bold", "Trebuchet MS", system-ui, sans-serif',
          fontWeight: 900,
          fill,
          stroke: INK,
          strokeWidth: 0.14,
          inWaxMask: true,
        },
        {
          kind: 'text',
          text: ch,
          x: -0.02,
          y: 0.02,
          fontSize: 1.56,
          fontFamily: '"Fredoka", "Nunito", "Arial Rounded MT Bold", "Trebuchet MS", system-ui, sans-serif',
          fontWeight: 900,
          fill: '#FFFFFF',
          opacity: 0.18,
        },
      ],
    };
  }),
  // =========================================================================
  // NUMBERS 0–9 (10)
  // =========================================================================
  ...'0123456789'.split('').map((digit, idx): StickerStampItem => {
    const palette = [
      '#3B82F6',
      '#EF4444',
      '#F59E0B',
      '#10B981',
      '#EC4899',
      '#8B5CF6',
      '#06B6D4',
      '#F97316',
      '#22C55E',
      '#E11D48',
    ];
    const fill = palette[idx % palette.length];
    return {
      id: `number-${digit}`,
      name: `Number ${digit}`,
      category: 'numbers',
      layers: [
        {
          kind: 'text',
          text: digit,
          x: 0,
          y: 0.05,
          fontSize: 1.56,
          fontFamily: '"Fredoka", "Nunito", "Arial Rounded MT Bold", "Trebuchet MS", system-ui, sans-serif',
          fontWeight: 900,
          fill,
          stroke: INK,
          strokeWidth: 0.14,
          inWaxMask: true,
        },
        {
          kind: 'text',
          text: digit,
          x: -0.02,
          y: 0.02,
          fontSize: 1.56,
          fontFamily: '"Fredoka", "Nunito", "Arial Rounded MT Bold", "Trebuchet MS", system-ui, sans-serif',
          fontWeight: 900,
          fill: '#FFFFFF',
          opacity: 0.18,
        },
      ],
    };
  }),

  // ======================== SPORTS (12) ========================
  {
    id: 'sport-soccer',
    name: 'Soccer Ball',
    category: 'sports',
    layers: [
      { kind: 'circle', cx: 0, cy: 0, r: 0.78, fill: '#F8FAFC', stroke: INK, strokeWidth: 0.08, inWaxMask: true },
      // Center pentagon
      { kind: 'path', d: 'M0,-0.32 L0.30,-0.10 L0.19,0.25 L-0.19,0.25 L-0.30,-0.10 Z', fill: '#1E293B', stroke: INK, strokeWidth: 0.04, lineJoin: 'round', waxCutout: true },
      // Seam spokes
      { kind: 'path', d: 'M0,-0.32 L0,-0.58 M0.30,-0.10 L0.56,-0.22 M0.19,0.25 L0.38,0.52 M-0.19,0.25 L-0.38,0.52 M-0.30,-0.10 L-0.56,-0.22', stroke: INK, strokeWidth: 0.055, lineCap: 'round', isWaxDetail: true },
      // Outer dark patches
      { kind: 'path', d: 'M-0.22,-0.74 Q0,-0.80 0.22,-0.74 L0.14,-0.54 L0,-0.58 L-0.14,-0.54 Z', fill: '#1E293B', waxCutout: true },
      { kind: 'path', d: 'M0.60,-0.48 Q0.76,-0.28 0.76,-0.02 L0.56,-0.12 L0.56,-0.22 Z', fill: '#1E293B', waxCutout: true },
      { kind: 'path', d: 'M-0.60,-0.48 Q-0.76,-0.28 -0.76,-0.02 L-0.56,-0.12 L-0.56,-0.22 Z', fill: '#1E293B', waxCutout: true },
      { kind: 'path', d: 'M0.58,0.50 Q0.42,0.70 0.16,0.76 L0.22,0.54 L0.38,0.52 Z', fill: '#1E293B', waxCutout: true },
      { kind: 'path', d: 'M-0.58,0.50 Q-0.42,0.70 -0.16,0.76 L-0.22,0.54 L-0.38,0.52 Z', fill: '#1E293B', waxCutout: true },
      // Highlight
      { kind: 'ellipse', cx: -0.28, cy: -0.34, rx: 0.16, ry: 0.09, rotDeg: -35, fill: '#FFFFFF', opacity: 0.55 },
    ],
  },
  {
    id: 'sport-basketball',
    name: 'Basketball',
    category: 'sports',
    layers: [
      { kind: 'circle', cx: 0, cy: 0, r: 0.78, fill: '#EA580C', stroke: INK, strokeWidth: 0.08, inWaxMask: true },
      // Subtle shading crescent
      { kind: 'path', d: 'M-0.56,0.54 A0.78,0.78 0 0,0 0.74,-0.24 A0.82,0.82 0 0,1 -0.56,0.54 Z', fill: '#C2410C', opacity: 0.45 },
      // Center cross seams
      { kind: 'path', d: 'M-0.77,0 L0.77,0 M0,-0.77 L0,0.77', stroke: INK, strokeWidth: 0.06, lineCap: 'round', isWaxDetail: true },
      // Side curved seams
      { kind: 'path', d: 'M-0.52,-0.58 Q-0.14,0 -0.52,0.58', stroke: INK, strokeWidth: 0.06, lineCap: 'round', isWaxDetail: true },
      { kind: 'path', d: 'M0.52,-0.58 Q0.14,0 0.52,0.58', stroke: INK, strokeWidth: 0.06, lineCap: 'round', isWaxDetail: true },
      // Specular glint
      { kind: 'ellipse', cx: -0.32, cy: -0.36, rx: 0.17, ry: 0.09, rotDeg: -38, fill: '#FED7AA', opacity: 0.65 },
    ],
  },
  {
    id: 'sport-baseball',
    name: 'Baseball',
    category: 'sports',
    layers: [
      { kind: 'circle', cx: 0, cy: 0, r: 0.78, fill: '#FEFCE8', stroke: INK, strokeWidth: 0.08, inWaxMask: true },
      { kind: 'path', d: 'M-0.52,0.56 A0.78,0.78 0 0,0 0.73,-0.26 A0.84,0.84 0 0,1 -0.52,0.56 Z', fill: '#E7E5E4', opacity: 0.55 },
      // Red seam arcs
      { kind: 'path', d: 'M-0.46,-0.62 Q-0.06,0 -0.46,0.62', stroke: '#DC2626', strokeWidth: 0.055, lineCap: 'round', isWaxDetail: true },
      { kind: 'path', d: 'M0.46,-0.62 Q0.06,0 0.46,0.62', stroke: '#DC2626', strokeWidth: 0.055, lineCap: 'round', isWaxDetail: true },
      // Left stitches
      { kind: 'path', d: 'M-0.43,-0.46 L-0.31,-0.38 M-0.34,-0.24 L-0.21,-0.19 M-0.30,0 L-0.17,0 M-0.34,0.24 L-0.21,0.19 M-0.43,0.46 L-0.31,0.38', stroke: '#DC2626', strokeWidth: 0.045, lineCap: 'round', isWaxDetail: true },
      // Right stitches
      { kind: 'path', d: 'M0.43,-0.46 L0.31,-0.38 M0.34,-0.24 L0.21,-0.19 M0.30,0 L0.17,0 M0.34,0.24 L0.21,0.19 M0.43,0.46 L0.31,0.38', stroke: '#DC2626', strokeWidth: 0.045, lineCap: 'round', isWaxDetail: true },
      { kind: 'ellipse', cx: -0.26, cy: -0.34, rx: 0.14, ry: 0.08, rotDeg: -35, fill: '#FFFFFF', opacity: 0.7 },
    ],
  },
  {
    id: 'sport-football',
    name: 'Football',
    category: 'sports',
    layers: [
      // Pigskin oval rotated slightly
      { kind: 'path', d: 'M-0.78,0.44 C-0.58,-0.42 0.02,-0.78 0.78,-0.44 C0.58,0.42 -0.02,0.78 -0.78,0.44 Z', fill: '#92400E', stroke: INK, strokeWidth: 0.08, lineJoin: 'round', inWaxMask: true },
      // White end stripes
      { kind: 'path', d: 'M-0.55,-0.02 L-0.24,0.52', stroke: '#F8FAFC', strokeWidth: 0.11, lineCap: 'butt', isWaxDetail: true },
      { kind: 'path', d: 'M0.24,-0.52 L0.55,0.02', stroke: '#F8FAFC', strokeWidth: 0.11, lineCap: 'butt', isWaxDetail: true },
      // Leather seam highlight
      { kind: 'path', d: 'M-0.22,0.14 Q0,0 0.22,-0.14', stroke: '#F8FAFC', strokeWidth: 0.055, lineCap: 'round', isWaxDetail: true },
      // Cross laces
      { kind: 'path', d: 'M-0.18,0.02 L-0.08,0.18 M-0.07,-0.06 L0.03,0.10 M0.04,-0.14 L0.14,0.02 M0.15,-0.22 L0.25,-0.06', stroke: '#FFFFFF', strokeWidth: 0.05, lineCap: 'round', isWaxDetail: true },
      // Top sheen
      { kind: 'ellipse', cx: -0.14, cy: -0.26, rx: 0.26, ry: 0.07, rotDeg: -30, fill: '#FDE68A', opacity: 0.35 },
    ],
  },
  {
    id: 'sport-tennis',
    name: 'Tennis Ball',
    category: 'sports',
    layers: [
      { kind: 'circle', cx: 0, cy: 0, r: 0.78, fill: '#A3E635', stroke: INK, strokeWidth: 0.08, inWaxMask: true },
      { kind: 'path', d: 'M-0.54,0.54 A0.78,0.78 0 0,0 0.73,-0.28 A0.82,0.82 0 0,1 -0.54,0.54 Z', fill: '#65A30D', opacity: 0.42 },
      // Crisp white tennis seam arcs
      { kind: 'path', d: 'M-0.66,-0.38 C-0.18,-0.18 -0.18,0.18 -0.66,0.38', stroke: '#FFFFFF', strokeWidth: 0.095, lineCap: 'round', isWaxDetail: true },
      { kind: 'path', d: 'M0.66,-0.38 C0.18,-0.18 0.18,0.18 0.66,0.38', stroke: '#FFFFFF', strokeWidth: 0.095, lineCap: 'round', isWaxDetail: true },
      { kind: 'path', d: 'M-0.66,-0.38 C-0.18,-0.18 -0.18,0.18 -0.66,0.38', stroke: INK, strokeWidth: 0.025, opacity: 0.35 },
      { kind: 'path', d: 'M0.66,-0.38 C0.18,-0.18 0.18,0.18 0.66,0.38', stroke: INK, strokeWidth: 0.025, opacity: 0.35 },
      { kind: 'ellipse', cx: -0.16, cy: -0.44, rx: 0.22, ry: 0.09, rotDeg: -14, fill: '#FEF9C3', opacity: 0.6 },
    ],
  },
  {
    id: 'sport-trophy',
    name: 'Gold Trophy',
    category: 'sports',
    layers: [
      // Handles
      { kind: 'path', d: 'M-0.44,-0.56 C-0.84,-0.56 -0.82,-0.02 -0.34,0.02', stroke: '#F59E0B', strokeWidth: 0.11, lineCap: 'round', inWaxMask: true },
      { kind: 'path', d: 'M-0.44,-0.56 C-0.84,-0.56 -0.82,-0.02 -0.34,0.02', stroke: INK, strokeWidth: 0.045, lineCap: 'round', isWaxDetail: true },
      { kind: 'path', d: 'M0.44,-0.56 C0.84,-0.56 0.82,-0.02 0.34,0.02', stroke: '#F59E0B', strokeWidth: 0.11, lineCap: 'round', inWaxMask: true },
      { kind: 'path', d: 'M0.44,-0.56 C0.84,-0.56 0.82,-0.02 0.34,0.02', stroke: INK, strokeWidth: 0.045, lineCap: 'round', isWaxDetail: true },
      // Cup body
      { kind: 'path', d: 'M-0.48,-0.68 L0.48,-0.68 L0.40,-0.04 C0.36,0.22 0.20,0.34 0,0.34 C-0.20,0.34 -0.36,0.22 -0.40,-0.04 Z', fill: '#FBBF24', stroke: INK, strokeWidth: 0.07, lineJoin: 'round', inWaxMask: true },
      // Stem
      { kind: 'path', d: 'M-0.12,0.32 L0.12,0.32 L0.16,0.56 L-0.16,0.56 Z', fill: '#D97706', stroke: INK, strokeWidth: 0.06, lineJoin: 'round', inWaxMask: true },
      // Base pedestal
      { kind: 'path', d: 'M-0.42,0.56 L0.42,0.56 L0.48,0.80 L-0.48,0.80 Z', fill: '#78350F', stroke: INK, strokeWidth: 0.07, lineJoin: 'round', inWaxMask: true },
      // Nameplate
      { kind: 'path', d: 'M-0.24,0.63 L0.24,0.63 L0.26,0.73 L-0.26,0.73 Z', fill: '#FDE68A', stroke: INK, strokeWidth: 0.025, lineJoin: 'round' },
      // Center star
      { kind: 'path', d: starPath(5, 0.20, 0.09, 0, -0.28), fill: '#FEF3C7', stroke: '#B45309', strokeWidth: 0.03, lineJoin: 'round', waxCutout: true },
      // Shine streak
      { kind: 'path', d: 'M-0.30,-0.56 L-0.24,-0.06', stroke: '#FFFFFF', strokeWidth: 0.07, lineCap: 'round', opacity: 0.55 },
    ],
  },
  {
    id: 'sport-medal',
    name: 'Gold Medal',
    category: 'sports',
    layers: [
      // Left red ribbon
      { kind: 'path', d: 'M-0.52,-0.80 L-0.16,-0.80 L0.06,-0.16 L-0.22,-0.16 Z', fill: '#EF4444', stroke: INK, strokeWidth: 0.065, lineJoin: 'round', inWaxMask: true },
      // Right blue ribbon
      { kind: 'path', d: 'M0.16,-0.80 L0.52,-0.80 L0.22,-0.16 L-0.06,-0.16 Z', fill: '#2563EB', stroke: INK, strokeWidth: 0.065, lineJoin: 'round', inWaxMask: true },
      // Ribbon clasp
      { kind: 'path', d: 'M-0.22,-0.22 L0.22,-0.22 L0.18,-0.08 L-0.18,-0.08 Z', fill: '#D97706', stroke: INK, strokeWidth: 0.05, lineJoin: 'round', inWaxMask: true },
      // Medal disc
      { kind: 'circle', cx: 0, cy: 0.30, r: 0.50, fill: '#FBBF24', stroke: INK, strokeWidth: 0.075, inWaxMask: true },
      // Inner rim ring
      { kind: 'circle', cx: 0, cy: 0.30, r: 0.38, fill: '#F59E0B', stroke: '#B45309', strokeWidth: 0.03, isWaxDetail: true },
      // Center star
      { kind: 'path', d: starPath(5, 0.25, 0.11, 0, 0.30), fill: '#FEF3C7', stroke: INK, strokeWidth: 0.04, lineJoin: 'round', waxCutout: true },
      // Glint
      { kind: 'ellipse', cx: -0.20, cy: 0.06, rx: 0.12, ry: 0.05, rotDeg: -35, fill: '#FFFFFF', opacity: 0.55 },
    ],
  },
  {
    id: 'sport-flag',
    name: 'Checkered Flag',
    category: 'sports',
    layers: [
      // Waving flag outline
      { kind: 'path', d: 'M-0.38,-0.62 Q0.02,-0.78 0.42,-0.60 Q0.64,-0.50 0.80,-0.62 L0.66,0.06 Q0.48,0.18 0.28,0.08 Q-0.06,-0.08 -0.46,0.10 Z', fill: '#F8FAFC', stroke: INK, strokeWidth: 0.07, lineJoin: 'round', inWaxMask: true },
      // Checkered squares (3x2 grid)
      { kind: 'path', d: 'M-0.36,-0.61 L0.00,-0.68 L-0.04,-0.32 L-0.40,-0.25 Z', fill: '#0F172A', waxCutout: true },
      { kind: 'path', d: 'M0.38,-0.60 L0.78,-0.62 L0.72,-0.28 L0.34,-0.26 Z', fill: '#0F172A', waxCutout: true },
      { kind: 'path', d: 'M-0.04,-0.32 L0.34,-0.26 L0.28,0.08 L-0.08,0.01 Z', fill: '#0F172A', waxCutout: true },
      // Flagpole
      { kind: 'path', d: 'M-0.38,-0.72 L-0.66,0.80', stroke: INK, strokeWidth: 0.11, lineCap: 'round', inWaxMask: true },
      { kind: 'path', d: 'M-0.38,-0.72 L-0.66,0.80', stroke: '#D6D3D1', strokeWidth: 0.055, lineCap: 'round' },
      // Gold finial knob
      { kind: 'circle', cx: -0.37, cy: -0.74, r: 0.09, fill: '#FBBF24', stroke: INK, strokeWidth: 0.05, inWaxMask: true },
    ],
  },
  {
    id: 'sport-bowling',
    name: 'Bowling',
    category: 'sports',
    layers: [
      // White bowling pin on the left
      { kind: 'path', d: 'M-0.44,-0.78 C-0.32,-0.78 -0.28,-0.64 -0.32,-0.48 C-0.35,-0.38 -0.22,-0.16 -0.18,0.08 C-0.14,0.34 -0.20,0.62 -0.28,0.74 L-0.60,0.74 C-0.68,0.62 -0.74,0.34 -0.70,0.08 C-0.66,-0.16 -0.53,-0.38 -0.56,-0.48 C-0.60,-0.64 -0.56,-0.78 -0.44,-0.78 Z', fill: '#F8FAFC', stroke: INK, strokeWidth: 0.065, lineJoin: 'round', inWaxMask: true },
      // Red neck stripes
      { kind: 'path', d: 'M-0.57,-0.42 L-0.31,-0.42 M-0.55,-0.30 L-0.33,-0.30', stroke: '#DC2626', strokeWidth: 0.06, lineCap: 'butt', isWaxDetail: true },
      // Cobalt bowling ball overlapping right
      { kind: 'circle', cx: 0.22, cy: 0.26, r: 0.52, fill: '#1D4ED8', stroke: INK, strokeWidth: 0.075, inWaxMask: true },
      // Three finger holes
      { kind: 'circle', cx: 0.06, cy: 0.04, r: 0.055, fill: '#0F172A', waxCutout: true },
      { kind: 'circle', cx: 0.24, cy: 0.00, r: 0.055, fill: '#0F172A', waxCutout: true },
      { kind: 'circle', cx: 0.19, cy: 0.18, r: 0.065, fill: '#0F172A', waxCutout: true },
      // Specular highlight on ball
      { kind: 'ellipse', cx: 0.44, cy: 0.10, rx: 0.10, ry: 0.05, rotDeg: 45, fill: '#93C5FD', opacity: 0.7 },
    ],
  },
  {
    id: 'sport-skateboard',
    name: 'Skateboard',
    category: 'sports',
    layers: [
      // Left & right trucks
      { kind: 'path', d: 'M-0.46,0.18 L-0.28,0.40 M0.40,-0.22 L0.58,0.00', stroke: '#64748B', strokeWidth: 0.08, lineCap: 'round', inWaxMask: true },
      // Tilted deck body
      { kind: 'path', d: 'M-0.78,0.18 C-0.84,0.04 -0.74,-0.08 -0.58,-0.16 L0.34,-0.62 C0.52,-0.70 0.70,-0.64 0.76,-0.48 C0.82,-0.34 0.72,-0.20 0.54,-0.12 L-0.38,0.34 C-0.56,0.42 -0.72,0.34 -0.78,0.18 Z', fill: '#06B6D4', stroke: INK, strokeWidth: 0.07, lineJoin: 'round', inWaxMask: true },
      // Deck grip/stripe graphics
      { kind: 'path', d: 'M-0.50,0.14 L0.42,-0.32', stroke: '#FACC15', strokeWidth: 0.12, lineCap: 'round', isWaxDetail: true },
      { kind: 'path', d: 'M-0.42,0.22 L0.48,-0.22', stroke: '#F97316', strokeWidth: 0.055, lineCap: 'round', isWaxDetail: true },
      // Wheels (front & back pairs)
      { kind: 'circle', cx: -0.34, cy: 0.44, r: 0.14, fill: '#F43F5E', stroke: INK, strokeWidth: 0.055, inWaxMask: true },
      { kind: 'circle', cx: -0.34, cy: 0.44, r: 0.05, fill: '#FEF2F2', waxCutout: true },
      { kind: 'circle', cx: 0.52, cy: 0.02, r: 0.14, fill: '#F43F5E', stroke: INK, strokeWidth: 0.055, inWaxMask: true },
      { kind: 'circle', cx: 0.52, cy: 0.02, r: 0.05, fill: '#FEF2F2', waxCutout: true },
    ],
  },
  {
    id: 'sport-hockey',
    name: 'Hockey',
    category: 'sports',
    layers: [
      // Stick shaft + curved taped blade
      { kind: 'path', d: 'M0.60,-0.74 L-0.14,0.30 C-0.22,0.42 -0.32,0.46 -0.46,0.44 L-0.70,0.40 C-0.78,0.38 -0.80,0.52 -0.72,0.56 L-0.36,0.62 C-0.16,0.64 -0.02,0.56 0.10,0.38 L0.74,-0.64 Z', fill: '#D97706', stroke: INK, strokeWidth: 0.065, lineJoin: 'round', inWaxMask: true },
      // White blade tape wraps
      { kind: 'path', d: 'M-0.66,0.41 L-0.62,0.58 M-0.52,0.43 L-0.48,0.60 M-0.38,0.45 L-0.34,0.62', stroke: '#F8FAFC', strokeWidth: 0.065, lineCap: 'butt', isWaxDetail: true },
      // Grip tape at top
      { kind: 'path', d: 'M0.54,-0.66 L0.68,-0.56 M0.44,-0.52 L0.58,-0.42', stroke: '#1E293B', strokeWidth: 0.055, lineCap: 'butt', isWaxDetail: true },
      // Vulcanized rubber hockey puck
      { kind: 'path', d: 'M-0.02,0.34 L0.68,0.34 L0.68,0.54 C0.68,0.66 0.52,0.74 0.33,0.74 C0.14,0.74 -0.02,0.66 -0.02,0.54 Z', fill: '#1E293B', stroke: INK, strokeWidth: 0.06, lineJoin: 'round', inWaxMask: true },
      { kind: 'ellipse', cx: 0.33, cy: 0.34, rx: 0.35, ry: 0.14, fill: '#334155', stroke: INK, strokeWidth: 0.06, inWaxMask: true },
      { kind: 'ellipse', cx: 0.24, cy: 0.30, rx: 0.16, ry: 0.045, fill: '#94A3B8', opacity: 0.5 },
    ],
  },
  {
    id: 'sport-cap',
    name: 'Sports Cap',
    category: 'sports',
    layers: [
      // Top button
      { kind: 'circle', cx: -0.04, cy: -0.44, r: 0.08, fill: '#991B1B', stroke: INK, strokeWidth: 0.05, inWaxMask: true },
      // Rounded crown
      { kind: 'path', d: 'M-0.66,0.22 C-0.66,-0.26 -0.36,-0.42 -0.04,-0.42 C0.32,-0.42 0.58,-0.18 0.58,0.22 Z', fill: '#DC2626', stroke: INK, strokeWidth: 0.075, lineJoin: 'round', inWaxMask: true },
      // Panel seam lines
      { kind: 'path', d: 'M-0.04,-0.40 C-0.22,-0.18 -0.30,0.02 -0.32,0.20 M-0.04,-0.40 C0.16,-0.18 0.24,0.02 0.26,0.20', stroke: '#991B1B', strokeWidth: 0.04, lineCap: 'round', isWaxDetail: true },
      // Curved visor brim
      { kind: 'path', d: 'M-0.02,0.18 L0.80,0.22 C0.84,0.34 0.72,0.44 0.44,0.44 L-0.46,0.36 C-0.64,0.34 -0.72,0.26 -0.66,0.20 Z', fill: '#B91C1C', stroke: INK, strokeWidth: 0.07, lineJoin: 'round', inWaxMask: true },
      // White embroidered star badge
      { kind: 'path', d: starPath(5, 0.16, 0.07, 0.10, -0.10), fill: '#FFFFFF', stroke: INK, strokeWidth: 0.025, lineJoin: 'round', waxCutout: true },
      // Visor trim glint
      { kind: 'path', d: 'M0.02,0.26 L0.66,0.28', stroke: '#FCA5A5', strokeWidth: 0.035, lineCap: 'round', opacity: 0.6 },
    ],
  },
  // ── Fun Stamps Pack ───────────────────────────────────────────────────────
  {
    id: 'fun-party-hat',
    name: 'Party Hat',
    category: 'fun',
    layers: [
      { kind: 'path', d: 'M0.0,-0.68 L-0.58,0.58 Q0.0,0.74 0.58,0.58 Z', fill: '#EC4899', stroke: INK, strokeWidth: 0.07, lineJoin: 'round', inWaxMask: true },
      { kind: 'path', d: 'M-0.28,-0.06 L0.28,-0.06 M-0.44,0.28 L0.44,0.28', stroke: '#FDE047', strokeWidth: 0.09, lineCap: 'round', isWaxDetail: true },
      { kind: 'circle', cx: -0.16, cy: 0.44, r: 0.065, fill: '#38BDF8', waxCutout: true },
      { kind: 'circle', cx: 0.14, cy: 0.12, r: 0.065, fill: '#FFFFFF', waxCutout: true },
      { kind: 'circle', cx: 0.0, cy: -0.72, r: 0.15, fill: '#FACC15', stroke: INK, strokeWidth: 0.06, inWaxMask: true },
      { kind: 'path', d: 'M-0.54,0.62 Q0.0,0.76 0.54,0.62', stroke: '#22D3EE', strokeWidth: 0.08, lineCap: 'round', isWaxDetail: true },
    ],
  },
  {
    id: 'fun-balloon',
    name: 'Party Balloon',
    category: 'fun',
    layers: [
      { kind: 'path', d: 'M0.0,0.28 C0.06,0.44 -0.14,0.54 0.04,0.68 C0.14,0.76 0.02,0.86 -0.06,0.88', fill: 'none', stroke: INK, strokeWidth: 0.055, lineCap: 'round', isWaxDetail: true },
      { kind: 'path', d: 'M-0.10,0.26 L0.10,0.26 L0.0,0.14 Z', fill: '#DC2626', stroke: INK, strokeWidth: 0.055, lineJoin: 'round', inWaxMask: true },
      { kind: 'ellipse', cx: 0.0, cy: -0.26, rx: 0.46, ry: 0.52, fill: '#EF4444', stroke: INK, strokeWidth: 0.075, inWaxMask: true },
      { kind: 'path', d: 'M-0.24,-0.50 C-0.30,-0.34 -0.28,-0.16 -0.18,-0.04', stroke: '#FECACA', strokeWidth: 0.075, lineCap: 'round', waxCutout: true },
      { kind: 'circle', cx: -0.18, cy: -0.58, r: 0.045, fill: '#FFFFFF', opacity: 0.9 },
    ],
  },
  {
    id: 'fun-gift-box',
    name: 'Gift Box',
    category: 'fun',
    layers: [
      // Bow loops
      { kind: 'ellipse', cx: -0.22, cy: -0.50, rx: 0.22, ry: 0.13, rotDeg: -22, fill: '#FACC15', stroke: INK, strokeWidth: 0.06, inWaxMask: true },
      { kind: 'ellipse', cx: 0.22, cy: -0.50, rx: 0.22, ry: 0.13, rotDeg: 22, fill: '#FACC15', stroke: INK, strokeWidth: 0.06, inWaxMask: true },
      // Box body
      { kind: 'path', d: 'M-0.56,-0.14 L0.56,-0.14 L0.56,0.62 C0.56,0.68 0.50,0.72 0.44,0.72 L-0.44,0.72 C-0.50,0.72 -0.56,0.68 -0.56,0.62 Z', fill: '#38BDF8', stroke: INK, strokeWidth: 0.07, lineJoin: 'round', inWaxMask: true },
      // Box lid
      { kind: 'path', d: 'M-0.64,-0.38 L0.64,-0.38 L0.64,-0.10 L-0.64,-0.10 Z', fill: '#0284C7', stroke: INK, strokeWidth: 0.07, lineJoin: 'round', inWaxMask: true },
      // Ribbons
      { kind: 'path', d: 'M-0.11,-0.38 L0.11,-0.38 L0.11,0.72 L-0.11,0.72 Z', fill: '#FACC15', stroke: INK, strokeWidth: 0.045, isWaxDetail: true, waxCutout: true },
      { kind: 'circle', cx: 0.0, cy: -0.44, r: 0.09, fill: '#F59E0B', stroke: INK, strokeWidth: 0.05, inWaxMask: true },
    ],
  },
  {
    id: 'fun-smiley',
    name: 'Happy Smiley',
    category: 'fun',
    layers: [
      { kind: 'circle', cx: 0.0, cy: 0.0, r: 0.72, fill: '#FACC15', stroke: INK, strokeWidth: 0.075, inWaxMask: true },
      { kind: 'ellipse', cx: -0.25, cy: -0.18, rx: 0.08, ry: 0.12, fill: INK, waxCutout: true },
      { kind: 'ellipse', cx: 0.25, cy: -0.18, rx: 0.08, ry: 0.12, fill: INK, waxCutout: true },
      { kind: 'ellipse', cx: -0.44, cy: 0.08, rx: 0.10, ry: 0.06, fill: '#FB7185', opacity: 0.7 },
      { kind: 'ellipse', cx: 0.44, cy: 0.08, rx: 0.10, ry: 0.06, fill: '#FB7185', opacity: 0.7 },
      { kind: 'path', d: 'M-0.36,0.16 Q0.0,0.58 0.36,0.16', fill: 'none', stroke: INK, strokeWidth: 0.085, lineCap: 'round', waxCutout: true },
    ],
  },
  {
    id: 'fun-sunglasses',
    name: 'Cool Shades',
    category: 'fun',
    layers: [
      { kind: 'path', d: 'M-0.84,-0.18 L0.84,-0.18 L0.78,-0.02 C0.76,0.22 0.58,0.34 0.34,0.34 C0.12,0.34 0.04,0.16 0.0,-0.02 C-0.04,0.16 -0.12,0.34 -0.34,0.34 C-0.58,0.34 -0.76,0.22 -0.78,-0.02 Z', fill: '#0F172A', stroke: INK, strokeWidth: 0.075, lineJoin: 'round', inWaxMask: true },
      { kind: 'path', d: 'M-0.62,-0.10 L-0.32,0.20 M-0.46,-0.10 L-0.20,0.14', stroke: '#38BDF8', strokeWidth: 0.06, lineCap: 'round', waxCutout: true },
      { kind: 'path', d: 'M0.16,-0.10 L0.46,0.20 M0.32,-0.10 L0.58,0.14', stroke: '#38BDF8', strokeWidth: 0.06, lineCap: 'round', waxCutout: true },
      { kind: 'path', d: 'M-0.14,-0.16 L0.14,-0.16', stroke: '#FACC15', strokeWidth: 0.055, lineCap: 'round', isWaxDetail: true },
    ],
  },
  {
    id: 'fun-music-notes',
    name: 'Music Notes',
    category: 'fun',
    layers: [
      { kind: 'path', d: 'M-0.24,0.44 L-0.24,-0.46 L0.54,-0.64 L0.54,0.26', fill: 'none', stroke: '#7C3AED', strokeWidth: 0.12, lineCap: 'round', lineJoin: 'round', inWaxMask: true },
      { kind: 'path', d: 'M-0.24,-0.46 L0.54,-0.64 L0.54,-0.42 L-0.24,-0.24 Z', fill: '#7C3AED', stroke: INK, strokeWidth: 0.06, lineJoin: 'round', inWaxMask: true },
      { kind: 'path', d: 'M-0.24,0.44 L-0.24,-0.46 M0.54,0.26 L0.54,-0.64', stroke: INK, strokeWidth: 0.065, lineCap: 'round', isWaxDetail: true },
      { kind: 'ellipse', cx: -0.40, cy: 0.48, rx: 0.23, ry: 0.17, rotDeg: -20, fill: '#A855F7', stroke: INK, strokeWidth: 0.065, inWaxMask: true },
      { kind: 'ellipse', cx: 0.38, cy: 0.30, rx: 0.23, ry: 0.17, rotDeg: -20, fill: '#A855F7', stroke: INK, strokeWidth: 0.065, inWaxMask: true },
    ],
  },
  {
    id: 'fun-rocket',
    name: 'Rocket Ship',
    category: 'fun',
    layers: [
      // Flame
      { kind: 'path', d: 'M-0.18,0.46 Q0.0,0.92 0.18,0.46 Z', fill: '#F97316', stroke: INK, strokeWidth: 0.055, lineJoin: 'round', inWaxMask: true },
      { kind: 'path', d: 'M-0.10,0.46 Q0.0,0.74 0.10,0.46 Z', fill: '#FDE047', opacity: 0.95 },
      // Side fins
      { kind: 'path', d: 'M-0.28,0.12 L-0.58,0.52 L-0.20,0.46 Z', fill: '#DC2626', stroke: INK, strokeWidth: 0.065, lineJoin: 'round', inWaxMask: true },
      { kind: 'path', d: 'M0.28,0.12 L0.58,0.52 L0.20,0.46 Z', fill: '#DC2626', stroke: INK, strokeWidth: 0.065, lineJoin: 'round', inWaxMask: true },
      // Body
      { kind: 'path', d: 'M0.0,-0.80 C0.32,-0.50 0.34,0.08 0.26,0.46 L-0.26,0.46 C-0.34,0.08 -0.32,-0.50 0.0,-0.80 Z', fill: '#F8FAFC', stroke: INK, strokeWidth: 0.07, lineJoin: 'round', inWaxMask: true },
      // Red nose cone
      { kind: 'path', d: 'M0.0,-0.80 C0.18,-0.62 0.24,-0.46 0.26,-0.34 L-0.26,-0.34 C-0.24,-0.46 -0.18,-0.62 0.0,-0.80 Z', fill: '#DC2626', stroke: INK, strokeWidth: 0.06, lineJoin: 'round', inWaxMask: true },
      // Porthole window
      { kind: 'circle', cx: 0.0, cy: -0.02, r: 0.16, fill: '#38BDF8', stroke: INK, strokeWidth: 0.06, waxCutout: true },
      { kind: 'circle', cx: -0.05, cy: -0.07, r: 0.045, fill: '#FFFFFF', opacity: 0.85 },
    ],
  },
  {
    id: 'fun-peace-sign',
    name: 'Peace Sign',
    category: 'fun',
    layers: [
      { kind: 'circle', cx: 0.0, cy: 0.0, r: 0.70, fill: '#F472B6', stroke: INK, strokeWidth: 0.085, inWaxMask: true },
      { kind: 'circle', cx: 0.0, cy: 0.0, r: 0.56, fill: '#FCE7F3', stroke: '#831843', strokeWidth: 0.04, waxCutout: true },
      { kind: 'path', d: 'M0.0,-0.58 L0.0,0.58 M0.0,0.0 L-0.42,0.40 M0.0,0.0 L0.42,0.40', stroke: INK, strokeWidth: 0.095, lineCap: 'round', isWaxDetail: true },
    ],
  },
  {
    id: 'fun-boom-bubble',
    name: 'BOOM! Burst',
    category: 'fun',
    layers: [
      { kind: 'path', d: starPath(12, 0.84, 0.56, 0, 0), fill: '#FDE047', stroke: '#DC2626', strokeWidth: 0.075, lineJoin: 'round', inWaxMask: true },
      { kind: 'text', text: 'BOOM!', x: 0.0, y: 0.02, fontSize: 0.36, fontWeight: 900, fontStyle: 'italic', fill: '#DC2626', stroke: '#FFFFFF', strokeWidth: 0.045, waxCutout: true },
    ],
  },
  {
    id: 'fun-rubber-duck',
    name: 'Rubber Duck',
    category: 'fun',
    layers: [
      // Body
      { kind: 'path', d: 'M-0.58,0.16 C-0.58,0.56 -0.22,0.68 0.16,0.68 C0.52,0.68 0.74,0.46 0.68,0.14 C0.62,0.04 0.50,0.06 0.44,0.14 L0.12,0.14 C-0.16,0.14 -0.34,0.02 -0.58,0.16 Z', fill: '#FACC15', stroke: INK, strokeWidth: 0.07, lineJoin: 'round', inWaxMask: true },
      // Head
      { kind: 'circle', cx: -0.22, cy: -0.22, r: 0.34, fill: '#FACC15', stroke: INK, strokeWidth: 0.07, inWaxMask: true },
      // Orange bill
      { kind: 'ellipse', cx: -0.58, cy: -0.18, rx: 0.18, ry: 0.10, fill: '#F97316', stroke: INK, strokeWidth: 0.06, inWaxMask: true },
      // Wing swirl
      { kind: 'path', d: 'M-0.02,0.32 C0.18,0.22 0.38,0.30 0.36,0.48 C0.22,0.54 0.02,0.48 -0.02,0.32 Z', fill: '#EAB308', stroke: INK, strokeWidth: 0.055, isWaxDetail: true },
      // Cute eye
      { kind: 'circle', cx: -0.30, cy: -0.30, r: 0.06, fill: INK, waxCutout: true },
      { kind: 'circle', cx: -0.32, cy: -0.32, r: 0.02, fill: '#FFFFFF' },
    ],
  },
  {
    id: 'fun-roller-skate',
    name: 'Roller Skate',
    category: 'fun',
    layers: [
      // Boot
      { kind: 'path', d: 'M-0.54,-0.56 L-0.06,-0.56 L-0.02,0.02 L0.46,0.10 C0.64,0.14 0.70,0.28 0.64,0.42 L-0.54,0.42 Z', fill: '#EC4899', stroke: INK, strokeWidth: 0.07, lineJoin: 'round', inWaxMask: true },
      // Racing stripes
      { kind: 'path', d: 'M-0.50,-0.28 L-0.06,-0.28 M-0.50,-0.12 L-0.05,-0.12', stroke: '#FDE047', strokeWidth: 0.08, lineCap: 'butt', isWaxDetail: true },
      // Plate
      { kind: 'path', d: 'M-0.56,0.42 L0.64,0.42 L0.64,0.52 L-0.56,0.52 Z', fill: '#CBD5E1', stroke: INK, strokeWidth: 0.055, isWaxDetail: true },
      // Wheels
      { kind: 'circle', cx: -0.36, cy: 0.66, r: 0.14, fill: '#38BDF8', stroke: INK, strokeWidth: 0.06, inWaxMask: true },
      { kind: 'circle', cx: 0.44, cy: 0.66, r: 0.14, fill: '#38BDF8', stroke: INK, strokeWidth: 0.06, inWaxMask: true },
      { kind: 'circle', cx: -0.36, cy: 0.66, r: 0.05, fill: '#FFFFFF', waxCutout: true },
      { kind: 'circle', cx: 0.44, cy: 0.66, r: 0.05, fill: '#FFFFFF', waxCutout: true },
    ],
  },
  {
    id: 'fun-party-popper',
    name: 'Party Popper',
    category: 'fun',
    layers: [
      { kind: 'path', d: 'M-0.66,0.68 L-0.28,-0.28 L0.28,0.28 Z', fill: '#FACC15', stroke: INK, strokeWidth: 0.07, lineJoin: 'round', inWaxMask: true },
      { kind: 'path', d: 'M-0.46,0.20 L-0.12,0.54 M-0.36,-0.02 L0.08,0.42', stroke: '#DC2626', strokeWidth: 0.07, lineCap: 'round', isWaxDetail: true },
      { kind: 'ellipse', cx: 0.0, cy: 0.0, rx: 0.40, ry: 0.13, rotDeg: 45, fill: '#B45309', stroke: INK, strokeWidth: 0.06, inWaxMask: true },
      // Flying confetti & streamers
      { kind: 'path', d: 'M0.18,-0.18 C0.32,-0.44 0.56,-0.42 0.66,-0.64', fill: 'none', stroke: '#EC4899', strokeWidth: 0.085, lineCap: 'round', isWaxDetail: true },
      { kind: 'path', d: 'M0.30,0.06 C0.52,0.02 0.64,-0.18 0.80,-0.12', fill: 'none', stroke: '#38BDF8', strokeWidth: 0.085, lineCap: 'round', isWaxDetail: true },
      { kind: 'circle', cx: 0.24, cy: -0.60, r: 0.08, fill: '#22C55E', inWaxMask: true },
      { kind: 'circle', cx: 0.66, cy: 0.20, r: 0.075, fill: '#F97316', inWaxMask: true },
      { kind: 'path', d: starPath(5, 0.14, 0.06, 0.0, -0.46), fill: '#A855F7', inWaxMask: true },
    ],
  },
  {
    id: 'fun-dino-foot',
    name: 'Dino Print',
    category: 'fun',
    layers: [
      { kind: 'ellipse', cx: 0.0, cy: 0.24, rx: 0.42, ry: 0.36, fill: '#16A34A', stroke: INK, strokeWidth: 0.07, inWaxMask: true },
      { kind: 'ellipse', cx: -0.42, cy: -0.26, rx: 0.14, ry: 0.24, rotDeg: -24, fill: '#22C55E', stroke: INK, strokeWidth: 0.065, inWaxMask: true },
      { kind: 'ellipse', cx: 0.0, cy: -0.42, rx: 0.15, ry: 0.28, fill: '#22C55E', stroke: INK, strokeWidth: 0.065, inWaxMask: true },
      { kind: 'ellipse', cx: 0.42, cy: -0.26, rx: 0.14, ry: 0.24, rotDeg: 24, fill: '#22C55E', stroke: INK, strokeWidth: 0.065, inWaxMask: true },
      { kind: 'circle', cx: -0.14, cy: 0.18, r: 0.06, fill: '#86EFAC', opacity: 0.7 },
      { kind: 'circle', cx: 0.16, cy: 0.32, r: 0.05, fill: '#86EFAC', opacity: 0.7 },
    ],
  },
  {
    id: 'fun-paper-plane',
    name: 'Paper Plane',
    category: 'fun',
    layers: [
      { kind: 'path', d: 'M-0.78,0.12 L0.80,-0.46 L0.22,0.58 L-0.08,0.22 Z', fill: '#F8FAFC', stroke: INK, strokeWidth: 0.07, lineJoin: 'round', inWaxMask: true },
      { kind: 'path', d: 'M0.80,-0.46 L-0.08,0.22 L-0.16,0.56 L0.08,0.34 Z', fill: '#CBD5E1', stroke: INK, strokeWidth: 0.06, lineJoin: 'round', isWaxDetail: true },
      { kind: 'path', d: 'M-0.78,0.12 L0.80,-0.46', stroke: '#DC2626', strokeWidth: 0.045, lineCap: 'round', opacity: 0.65 },
    ],
  },
  // ── Original Winter Fantasy Character Stickers ───────────────────────────
  {
    id: 'winter-ice-queen',
    name: 'Ice Queen',
    category: 'winter',
    borderColor: '#E0F2FE',
    layers: [
      // Flowing icy cape behind silhouette
      { kind: 'path', d: 'M-0.22,-0.02 C-0.58,0.12 -0.78,0.44 -0.74,0.82 L0.74,0.82 C0.78,0.44 0.58,0.12 0.22,-0.02 Z', fill: '#BAE6FD', stroke: '#0284C7', strokeWidth: 0.055, lineJoin: 'round', inWaxMask: true },
      // Shimmering snow-crystal gown
      { kind: 'path', d: 'M-0.24,0.06 L0.24,0.06 L0.48,0.82 L-0.48,0.82 Z', fill: '#38BDF8', stroke: INK, strokeWidth: 0.065, lineJoin: 'round', inWaxMask: true },
      // Waist crystal belt
      { kind: 'path', d: 'M-0.22,0.34 Q0.0,0.40 0.22,0.34', fill: 'none', stroke: '#E0F2FE', strokeWidth: 0.065, lineCap: 'round', isWaxDetail: true },
      // Platinum side braid
      { kind: 'path', d: 'M0.26,-0.28 C0.48,-0.16 0.44,0.06 0.36,0.22 C0.32,0.30 0.40,0.42 0.34,0.52', fill: 'none', stroke: '#FEF3C7', strokeWidth: 0.16, lineCap: 'round', inWaxMask: true },
      { kind: 'path', d: 'M0.26,-0.28 C0.48,-0.16 0.44,0.06 0.36,0.22 C0.32,0.30 0.40,0.42 0.34,0.52', fill: 'none', stroke: '#B45309', strokeWidth: 0.03, lineCap: 'round', isWaxDetail: true },
      // Face
      { kind: 'circle', cx: 0.0, cy: -0.28, r: 0.32, fill: '#FDE6D2', stroke: INK, strokeWidth: 0.065, inWaxMask: true },
      // Hair crown sweep
      { kind: 'path', d: 'M-0.34,-0.28 C-0.36,-0.62 -0.06,-0.74 0.22,-0.62 C0.38,-0.54 0.36,-0.32 0.28,-0.24 C0.12,-0.44 -0.14,-0.44 -0.34,-0.28 Z', fill: '#FEF3C7', stroke: INK, strokeWidth: 0.055, lineJoin: 'round', inWaxMask: true },
      // Silver frost tiara
      { kind: 'path', d: 'M-0.22,-0.54 L-0.10,-0.72 L0.0,-0.58 L0.10,-0.76 L0.22,-0.54 Z', fill: '#E0F2FE', stroke: '#0284C7', strokeWidth: 0.045, lineJoin: 'round', inWaxMask: true },
      // Eyes & rosy cheeks
      { kind: 'circle', cx: -0.11, cy: -0.26, r: 0.045, fill: '#0369A1', waxCutout: true },
      { kind: 'circle', cx: 0.11, cy: -0.26, r: 0.045, fill: '#0369A1', waxCutout: true },
      { kind: 'circle', cx: -0.125, cy: -0.275, r: 0.015, fill: '#FFFFFF' },
      { kind: 'circle', cx: 0.095, cy: -0.275, r: 0.015, fill: '#FFFFFF' },
      { kind: 'ellipse', cx: -0.19, cy: -0.17, rx: 0.06, ry: 0.035, fill: '#FDA4AF', opacity: 0.7 },
      { kind: 'ellipse', cx: 0.19, cy: -0.17, rx: 0.06, ry: 0.035, fill: '#FDA4AF', opacity: 0.7 },
      { kind: 'path', d: 'M-0.08,-0.12 Q0.0,-0.05 0.08,-0.12', fill: 'none', stroke: '#BE123C', strokeWidth: 0.035, lineCap: 'round', waxCutout: true },
      // Floating frost sparkles
      { kind: 'path', d: starPath(4, 0.13, 0.04, -0.58, -0.22), fill: '#FFFFFF', stroke: '#0284C7', strokeWidth: 0.025, inWaxMask: true },
      { kind: 'path', d: starPath(4, 0.10, 0.03, 0.62, -0.36), fill: '#7DD3FC', stroke: '#0284C7', strokeWidth: 0.02, inWaxMask: true },
    ],
  },
  {
    id: 'winter-jolly-snowman',
    name: 'Winter Snowman',
    category: 'winter',
    borderColor: '#E0F2FE',
    layers: [
      // Twig arms
      { kind: 'path', d: 'M-0.38,0.06 L-0.78,-0.18 M-0.62,-0.09 L-0.68,-0.28 M0.38,0.06 L0.78,-0.18 M0.62,-0.09 L0.68,-0.28', stroke: '#78350F', strokeWidth: 0.065, lineCap: 'round', isWaxDetail: true },
      // Lower snowball
      { kind: 'circle', cx: 0.0, cy: 0.42, r: 0.40, fill: '#F8FAFC', stroke: '#334155', strokeWidth: 0.065, inWaxMask: true },
      // Middle snowball
      { kind: 'circle', cx: 0.0, cy: 0.02, r: 0.30, fill: '#FFFFFF', stroke: '#334155', strokeWidth: 0.065, inWaxMask: true },
      // Head snowball
      { kind: 'circle', cx: 0.0, cy: -0.38, r: 0.25, fill: '#FFFFFF', stroke: '#334155', strokeWidth: 0.065, inWaxMask: true },
      // Cozy red scarf
      { kind: 'path', d: 'M-0.24,-0.18 Q0.0,-0.08 0.24,-0.18 L0.26,-0.05 Q0.0,0.05 -0.26,-0.05 Z', fill: '#DC2626', stroke: INK, strokeWidth: 0.045, lineJoin: 'round', inWaxMask: true },
      { kind: 'path', d: 'M0.12,-0.08 L0.22,0.22 L0.34,0.18 L0.22,-0.10 Z', fill: '#B91C1C', stroke: INK, strokeWidth: 0.04, lineJoin: 'round', inWaxMask: true },
      // Cozy knit beanie hat
      { kind: 'path', d: 'M-0.24,-0.52 C-0.24,-0.78 0.24,-0.78 0.24,-0.52 Z', fill: '#0284C7', stroke: INK, strokeWidth: 0.05, lineJoin: 'round', inWaxMask: true },
      { kind: 'circle', cx: 0.0, cy: -0.78, r: 0.08, fill: '#E0F2FE', stroke: INK, strokeWidth: 0.04, inWaxMask: true },
      // Coal buttons
      { kind: 'circle', cx: 0.0, cy: 0.08, r: 0.045, fill: INK, waxCutout: true },
      { kind: 'circle', cx: 0.0, cy: 0.28, r: 0.045, fill: INK, waxCutout: true },
      { kind: 'circle', cx: 0.0, cy: 0.46, r: 0.045, fill: INK, waxCutout: true },
      // Eyes & carrot nose
      { kind: 'circle', cx: -0.09, cy: -0.43, r: 0.036, fill: INK, waxCutout: true },
      { kind: 'circle', cx: 0.09, cy: -0.43, r: 0.036, fill: INK, waxCutout: true },
      { kind: 'path', d: 'M0.0,-0.38 L0.28,-0.33 L0.0,-0.31 Z', fill: '#F97316', stroke: '#9A3412', strokeWidth: 0.025, lineJoin: 'round', inWaxMask: true },
      { kind: 'path', d: 'M-0.09,-0.25 Q0.0,-0.19 0.09,-0.25', fill: 'none', stroke: INK, strokeWidth: 0.032, lineCap: 'round', waxCutout: true },
    ],
  },
  {
    id: 'winter-arctic-reindeer',
    name: 'Arctic Reindeer',
    category: 'winter',
    borderColor: '#FEF3C7',
    layers: [
      // Antlers
      { kind: 'path', d: 'M-0.22,-0.36 L-0.46,-0.78 M-0.36,-0.60 L-0.54,-0.58 M-0.32,-0.52 L-0.24,-0.72', stroke: '#78350F', strokeWidth: 0.065, lineCap: 'round', inWaxMask: true },
      { kind: 'path', d: 'M0.22,-0.36 L0.46,-0.78 M0.36,-0.60 L0.54,-0.58 M0.32,-0.52 L0.24,-0.72', stroke: '#78350F', strokeWidth: 0.065, lineCap: 'round', inWaxMask: true },
      // Fluffy ears
      { kind: 'ellipse', cx: -0.44, cy: -0.22, rx: 0.16, ry: 0.09, rotDeg: -22, fill: '#B45309', stroke: INK, strokeWidth: 0.055, inWaxMask: true },
      { kind: 'ellipse', cx: 0.44, cy: -0.22, rx: 0.16, ry: 0.09, rotDeg: 22, fill: '#B45309', stroke: INK, strokeWidth: 0.055, inWaxMask: true },
      // Head
      { kind: 'ellipse', cx: 0.0, cy: 0.04, rx: 0.42, ry: 0.44, fill: '#D97706', stroke: INK, strokeWidth: 0.07, inWaxMask: true },
      // Soft cream muzzle
      { kind: 'ellipse', cx: 0.0, cy: 0.24, rx: 0.26, ry: 0.19, fill: '#FEF3C7', stroke: '#B45309', strokeWidth: 0.035 },
      // Eyes
      { kind: 'circle', cx: -0.17, cy: -0.04, r: 0.06, fill: INK, waxCutout: true },
      { kind: 'circle', cx: 0.17, cy: -0.04, r: 0.06, fill: INK, waxCutout: true },
      { kind: 'circle', cx: -0.185, cy: -0.06, r: 0.02, fill: '#FFFFFF' },
      { kind: 'circle', cx: 0.155, cy: -0.06, r: 0.02, fill: '#FFFFFF' },
      // Bright berry nose
      { kind: 'circle', cx: 0.0, cy: 0.16, r: 0.095, fill: '#DC2626', stroke: INK, strokeWidth: 0.045, inWaxMask: true },
      { kind: 'circle', cx: -0.03, cy: 0.13, r: 0.026, fill: '#FECACA', opacity: 0.9 },
      // Winter collar & bell
      { kind: 'path', d: 'M-0.30,0.46 Q0.0,0.58 0.30,0.46 L0.26,0.58 Q0.0,0.70 -0.26,0.58 Z', fill: '#0284C7', stroke: INK, strokeWidth: 0.045, lineJoin: 'round', inWaxMask: true },
      { kind: 'circle', cx: 0.0, cy: 0.62, r: 0.075, fill: '#FACC15', stroke: INK, strokeWidth: 0.04, inWaxMask: true },
    ],
  },
  {
    id: 'winter-crystal-snowflake',
    name: 'Ice Crystal',
    category: 'winter',
    borderColor: '#E0F2FE',
    layers: [
      { kind: 'path', d: 'M0,-0.78 L0,0.78 M-0.68,-0.39 L0.68,0.39 M-0.68,0.39 L0.68,-0.39', stroke: '#0284C7', strokeWidth: 0.11, lineCap: 'round', inWaxMask: true },
      { kind: 'path', d: 'M-0.16,-0.58 L0,-0.44 L0.16,-0.58 M-0.16,0.58 L0,0.44 L0.16,0.58', fill: 'none', stroke: '#38BDF8', strokeWidth: 0.075, lineCap: 'round', lineJoin: 'round', inWaxMask: true },
      { kind: 'path', d: 'M-0.48,-0.44 L-0.38,-0.22 L-0.60,-0.20 M0.48,0.44 L0.38,0.22 L0.60,0.20', fill: 'none', stroke: '#38BDF8', strokeWidth: 0.075, lineCap: 'round', lineJoin: 'round', inWaxMask: true },
      { kind: 'path', d: 'M0.48,-0.44 L0.38,-0.22 L0.60,-0.20 M-0.48,0.44 L-0.38,0.22 L-0.60,0.20', fill: 'none', stroke: '#38BDF8', strokeWidth: 0.075, lineCap: 'round', lineJoin: 'round', inWaxMask: true },
      { kind: 'circle', cx: 0, cy: 0, r: 0.17, fill: '#E0F2FE', stroke: '#0284C7', strokeWidth: 0.06, waxCutout: true },
    ],
  },
  // ── Fairy & Pixie Dust Stickers ──────────────────────────────────────────
  {
    id: 'fairy-tinker-pixie',
    name: 'Pixie Fairy',
    category: 'fairy',
    borderColor: '#ECFCCB',
    layers: [
      // Upper shimmering dragonfly wings
      { kind: 'path', d: 'M-0.12,-0.12 C-0.46,-0.52 -0.84,-0.46 -0.80,-0.14 C-0.78,0.06 -0.44,0.08 -0.14,0.02 Z', fill: '#CCFBF1', stroke: '#0D9488', strokeWidth: 0.045, lineJoin: 'round', opacity: 0.92, inWaxMask: true },
      { kind: 'path', d: 'M0.12,-0.12 C0.46,-0.52 0.84,-0.46 0.80,-0.14 C0.78,0.06 0.44,0.08 0.14,0.02 Z', fill: '#CCFBF1', stroke: '#0D9488', strokeWidth: 0.045, lineJoin: 'round', opacity: 0.92, inWaxMask: true },
      // Lower fairy wings
      { kind: 'path', d: 'M-0.14,0.04 C-0.48,0.06 -0.68,0.24 -0.58,0.40 C-0.48,0.52 -0.22,0.34 -0.12,0.14 Z', fill: '#A7F3D0', stroke: '#0D9488', strokeWidth: 0.04, lineJoin: 'round', opacity: 0.9, inWaxMask: true },
      { kind: 'path', d: 'M0.14,0.04 C0.48,0.06 0.68,0.24 0.58,0.40 C0.48,0.52 0.22,0.34 0.12,0.14 Z', fill: '#A7F3D0', stroke: '#0D9488', strokeWidth: 0.04, lineJoin: 'round', opacity: 0.9, inWaxMask: true },
      // Delicate wing veins
      { kind: 'path', d: 'M-0.18,-0.08 Q-0.52,-0.28 -0.72,-0.22 M-0.20,-0.02 Q-0.48,-0.04 -0.66,-0.02 M0.18,-0.08 Q0.52,-0.28 0.72,-0.22 M0.20,-0.02 Q0.48,-0.04 0.66,-0.02', fill: 'none', stroke: '#14B8A6', strokeWidth: 0.025, lineCap: 'round', isWaxDetail: true },
      // Slender legs
      { kind: 'path', d: 'M-0.09,0.42 L-0.14,0.68 M0.09,0.42 L0.15,0.68', fill: 'none', stroke: '#FDE6D2', strokeWidth: 0.095, lineCap: 'round', inWaxMask: true },
      { kind: 'path', d: 'M-0.09,0.42 L-0.14,0.68 M0.09,0.42 L0.15,0.68', fill: 'none', stroke: INK, strokeWidth: 0.028, lineCap: 'round', isWaxDetail: true },
      // Green pixie slippers
      { kind: 'ellipse', cx: -0.17, cy: 0.72, rx: 0.10, ry: 0.06, rotDeg: -10, fill: '#4D7C0F', stroke: INK, strokeWidth: 0.038, inWaxMask: true },
      { kind: 'ellipse', cx: 0.18, cy: 0.72, rx: 0.10, ry: 0.06, rotDeg: 10, fill: '#4D7C0F', stroke: INK, strokeWidth: 0.038, inWaxMask: true },
      // Fluffy white pom-poms on slippers
      { kind: 'circle', cx: -0.23, cy: 0.69, r: 0.055, fill: '#FFFFFF', stroke: INK, strokeWidth: 0.032, inWaxMask: true },
      { kind: 'circle', cx: 0.24, cy: 0.69, r: 0.055, fill: '#FFFFFF', stroke: INK, strokeWidth: 0.032, inWaxMask: true },
      // Cute arms on hips / playful pose
      { kind: 'path', d: 'M-0.14,0.02 L-0.30,0.16 L-0.18,0.24 M0.14,0.02 L0.34,-0.08', fill: 'none', stroke: '#FDE6D2', strokeWidth: 0.085, lineCap: 'round', lineJoin: 'round', inWaxMask: true },
      { kind: 'path', d: 'M-0.14,0.02 L-0.30,0.16 L-0.18,0.24 M0.14,0.02 L0.34,-0.08', fill: 'none', stroke: INK, strokeWidth: 0.025, lineCap: 'round', lineJoin: 'round', isWaxDetail: true },
      // Iconic jagged emerald-lime leaf dress
      { kind: 'path', d: 'M-0.16,-0.04 L0.16,-0.04 L0.22,0.18 L0.34,0.44 L0.16,0.38 L0.06,0.52 L-0.02,0.38 L-0.14,0.52 L-0.22,0.36 L-0.34,0.42 L-0.22,0.16 Z', fill: '#84CC16', stroke: INK, strokeWidth: 0.05, lineJoin: 'round', inWaxMask: true },
      // Leaf dress highlight & center rib vein
      { kind: 'path', d: 'M-0.13,0.00 L0.13,0.00 L0.15,0.22 L0.0,0.36 L-0.15,0.22 Z', fill: '#A3E635', opacity: 0.8 },
      { kind: 'path', d: 'M0.0,0.00 L0.0,0.38 M-0.12,0.22 L0.0,0.14 L0.12,0.22', fill: 'none', stroke: '#3F6212', strokeWidth: 0.028, lineCap: 'round', isWaxDetail: true },
      // Blonde topknot bun
      { kind: 'circle', cx: 0.0, cy: -0.68, r: 0.145, fill: '#FDE047', stroke: INK, strokeWidth: 0.048, inWaxMask: true },
      // Sky-blue ribbon band around bun
      { kind: 'path', d: 'M-0.13,-0.57 Q0.0,-0.52 0.13,-0.57', fill: 'none', stroke: '#0284C7', strokeWidth: 0.065, lineCap: 'round', isWaxDetail: true },
      { kind: 'circle', cx: 0.11, cy: -0.58, r: 0.04, fill: '#38BDF8', stroke: '#0369A1', strokeWidth: 0.025 },
      // Hair base behind head
      { kind: 'circle', cx: 0.0, cy: -0.34, r: 0.275, fill: '#FACC15', stroke: INK, strokeWidth: 0.048, inWaxMask: true },
      // Face
      { kind: 'circle', cx: 0.0, cy: -0.30, r: 0.235, fill: '#FDE6D2', stroke: INK, strokeWidth: 0.05, inWaxMask: true },
      // Golden side-swept bangs
      { kind: 'path', d: 'M-0.25,-0.32 C-0.26,-0.54 -0.04,-0.60 0.18,-0.52 C0.28,-0.46 0.27,-0.32 0.22,-0.28 C0.12,-0.40 -0.02,-0.38 -0.10,-0.42 C-0.14,-0.34 -0.20,-0.30 -0.25,-0.32 Z', fill: '#FDE047', stroke: INK, strokeWidth: 0.042, lineJoin: 'round', inWaxMask: true },
      // Bright emerald pixie eyes + sparkle
      { kind: 'circle', cx: -0.09, cy: -0.28, r: 0.042, fill: '#15803D', waxCutout: true },
      { kind: 'circle', cx: 0.09, cy: -0.28, r: 0.042, fill: '#15803D', waxCutout: true },
      { kind: 'circle', cx: -0.102, cy: -0.295, r: 0.015, fill: '#FFFFFF' },
      { kind: 'circle', cx: 0.078, cy: -0.295, r: 0.015, fill: '#FFFFFF' },
      // Rosy cheeks & sassy smile
      { kind: 'ellipse', cx: -0.15, cy: -0.21, rx: 0.05, ry: 0.03, fill: '#FDA4AF', opacity: 0.72 },
      { kind: 'ellipse', cx: 0.15, cy: -0.21, rx: 0.05, ry: 0.03, fill: '#FDA4AF', opacity: 0.72 },
      { kind: 'path', d: 'M-0.06,-0.16 Q0.0,-0.10 0.07,-0.16', fill: 'none', stroke: '#BE123C', strokeWidth: 0.03, lineCap: 'round', waxCutout: true },
      // Twinkling pixie-dust stars
      { kind: 'path', d: starPath(4, 0.12, 0.035, 0.56, -0.54), fill: '#FDE047', stroke: '#CA8A04', strokeWidth: 0.025, inWaxMask: true },
      { kind: 'path', d: starPath(4, 0.09, 0.028, -0.60, -0.58), fill: '#FDE047', stroke: '#CA8A04', strokeWidth: 0.02, inWaxMask: true },
      { kind: 'circle', cx: 0.44, cy: -0.12, r: 0.045, fill: '#FDE047', stroke: '#CA8A04', strokeWidth: 0.02 },
    ],
  },
  {
    id: 'fairy-flying-pixie',
    name: 'Flying Tink',
    category: 'fairy',
    borderColor: '#FEF9C3',
    layers: [
      // Golden pixie-dust swoosh trail
      { kind: 'path', d: 'M-0.76,0.64 Q-0.36,0.62 -0.04,0.34', fill: 'none', stroke: '#FACC15', strokeWidth: 0.065, lineCap: 'round', opacity: 0.75, isWaxDetail: true },
      // Trail stars
      { kind: 'path', d: starPath(5, 0.13, 0.05, -0.66, 0.58), fill: '#FDE047', stroke: '#CA8A04', strokeWidth: 0.025, inWaxMask: true },
      { kind: 'path', d: starPath(4, 0.11, 0.034, -0.40, 0.56), fill: '#FEF08A', stroke: '#CA8A04', strokeWidth: 0.022, inWaxMask: true },
      { kind: 'path', d: starPath(4, 0.09, 0.026, -0.18, 0.44), fill: '#FDE047', stroke: '#CA8A04', strokeWidth: 0.02, inWaxMask: true },
      { kind: 'circle', cx: -0.52, cy: 0.44, r: 0.035, fill: '#FACC15' },
      { kind: 'circle', cx: -0.26, cy: 0.62, r: 0.03, fill: '#FDE047' },
      // Fluttering mint wings behind back
      { kind: 'path', d: 'M-0.02,-0.12 C-0.32,-0.46 -0.64,-0.58 -0.68,-0.28 C-0.70,-0.04 -0.36,0.02 -0.06,-0.02 Z', fill: '#CCFBF1', stroke: '#0D9488', strokeWidth: 0.042, lineJoin: 'round', opacity: 0.92, inWaxMask: true },
      { kind: 'path', d: 'M-0.08,-0.02 C-0.38,0.02 -0.58,0.16 -0.48,0.30 C-0.36,0.38 -0.18,0.22 -0.06,0.06 Z', fill: '#A7F3D0', stroke: '#0D9488', strokeWidth: 0.038, lineJoin: 'round', opacity: 0.9, inWaxMask: true },
      // Flying legs + pom-pom shoes
      { kind: 'path', d: 'M-0.06,0.14 L-0.32,0.34 M0.02,0.18 L-0.18,0.44', fill: 'none', stroke: '#FDE6D2', strokeWidth: 0.085, lineCap: 'round', inWaxMask: true },
      { kind: 'ellipse', cx: -0.36, cy: 0.37, rx: 0.09, ry: 0.055, rotDeg: -35, fill: '#4D7C0F', stroke: INK, strokeWidth: 0.035, inWaxMask: true },
      { kind: 'ellipse', cx: -0.22, cy: 0.47, rx: 0.09, ry: 0.055, rotDeg: -40, fill: '#4D7C0F', stroke: INK, strokeWidth: 0.035, inWaxMask: true },
      { kind: 'circle', cx: -0.42, cy: 0.34, r: 0.045, fill: '#FFFFFF', stroke: INK, strokeWidth: 0.025, inWaxMask: true },
      { kind: 'circle', cx: -0.28, cy: 0.44, r: 0.045, fill: '#FFFFFF', stroke: INK, strokeWidth: 0.025, inWaxMask: true },
      // Outstretched flying arm
      { kind: 'path', d: 'M0.24,-0.14 L0.54,-0.24', fill: 'none', stroke: '#FDE6D2', strokeWidth: 0.08, lineCap: 'round', inWaxMask: true },
      { kind: 'path', d: 'M0.24,-0.14 L0.54,-0.24', fill: 'none', stroke: INK, strokeWidth: 0.024, lineCap: 'round', isWaxDetail: true },
      // Leaf tunic flared in flight
      { kind: 'path', d: 'M0.02,-0.16 L0.26,-0.04 L0.18,0.22 L-0.02,0.32 L-0.10,0.20 L-0.22,0.24 L-0.12,0.02 Z', fill: '#84CC16', stroke: INK, strokeWidth: 0.048, lineJoin: 'round', inWaxMask: true },
      { kind: 'path', d: 'M0.12,-0.08 L-0.02,0.20', fill: 'none', stroke: '#3F6212', strokeWidth: 0.028, lineCap: 'round', isWaxDetail: true },
      // Head, blonde topknot bun, blue ribbon
      { kind: 'circle', cx: 0.16, cy: -0.66, r: 0.13, fill: '#FDE047', stroke: INK, strokeWidth: 0.045, inWaxMask: true },
      { kind: 'path', d: 'M0.06,-0.56 Q0.18,-0.52 0.28,-0.58', fill: 'none', stroke: '#0284C7', strokeWidth: 0.058, lineCap: 'round', isWaxDetail: true },
      { kind: 'circle', cx: 0.24, cy: -0.34, r: 0.215, fill: '#FDE6D2', stroke: INK, strokeWidth: 0.048, inWaxMask: true },
      { kind: 'path', d: 'M0.03,-0.36 C0.02,-0.54 0.24,-0.58 0.40,-0.46 C0.46,-0.38 0.45,-0.28 0.40,-0.26 C0.32,-0.38 0.16,-0.40 0.03,-0.36 Z', fill: '#FDE047', stroke: INK, strokeWidth: 0.04, lineJoin: 'round', inWaxMask: true },
      { kind: 'circle', cx: 0.22, cy: -0.32, r: 0.038, fill: '#15803D', waxCutout: true },
      { kind: 'circle', cx: 0.35, cy: -0.32, r: 0.038, fill: '#15803D', waxCutout: true },
      { kind: 'circle', cx: 0.21, cy: -0.33, r: 0.014, fill: '#FFFFFF' },
      { kind: 'circle', cx: 0.34, cy: -0.33, r: 0.014, fill: '#FFFFFF' },
      { kind: 'path', d: 'M0.24,-0.21 Q0.30,-0.16 0.35,-0.21', fill: 'none', stroke: '#BE123C', strokeWidth: 0.028, lineCap: 'round', waxCutout: true },
      // Sparkle right by fingertips
      { kind: 'path', d: starPath(4, 0.14, 0.04, 0.66, -0.32), fill: '#FDE047', stroke: '#CA8A04', strokeWidth: 0.025, inWaxMask: true },
    ],
  },
  {
    id: 'fairy-pixie-wings',
    name: 'Pixie Wings',
    category: 'fairy',
    borderColor: '#CCFBF1',
    layers: [
      // Large upper fairy wings
      { kind: 'path', d: 'M-0.06,-0.04 C-0.32,-0.64 -0.84,-0.64 -0.82,-0.16 C-0.80,0.14 -0.38,0.16 -0.06,0.06 Z', fill: '#CCFBF1', stroke: '#0D9488', strokeWidth: 0.055, lineJoin: 'round', inWaxMask: true },
      { kind: 'path', d: 'M0.06,-0.04 C0.32,-0.64 0.84,-0.64 0.82,-0.16 C0.80,0.14 0.38,0.16 0.06,0.06 Z', fill: '#CCFBF1', stroke: '#0D9488', strokeWidth: 0.055, lineJoin: 'round', inWaxMask: true },
      // Lower teardrop wings
      { kind: 'path', d: 'M-0.06,0.08 C-0.44,0.12 -0.68,0.34 -0.56,0.58 C-0.42,0.72 -0.14,0.44 -0.06,0.16 Z', fill: '#A7F3D0', stroke: '#0D9488', strokeWidth: 0.05, lineJoin: 'round', inWaxMask: true },
      { kind: 'path', d: 'M0.06,0.08 C0.44,0.12 0.68,0.34 0.56,0.58 C0.42,0.72 0.14,0.44 0.06,0.16 Z', fill: '#A7F3D0', stroke: '#0D9488', strokeWidth: 0.05, lineJoin: 'round', inWaxMask: true },
      // Luminous inner wing veins
      { kind: 'path', d: 'M-0.12,-0.04 Q-0.46,-0.34 -0.70,-0.24 M-0.14,0.02 Q-0.44,-0.04 -0.68,-0.02 M-0.12,0.16 Q-0.38,0.32 -0.46,0.46', fill: 'none', stroke: '#14B8A6', strokeWidth: 0.032, lineCap: 'round', isWaxDetail: true },
      { kind: 'path', d: 'M0.12,-0.04 Q0.46,-0.34 0.70,-0.24 M0.14,0.02 Q0.44,-0.04 0.68,-0.02 M0.12,0.16 Q0.38,0.32 0.46,0.46', fill: 'none', stroke: '#14B8A6', strokeWidth: 0.032, lineCap: 'round', isWaxDetail: true },
      // Central emerald leaf gem clasp
      { kind: 'ellipse', cx: 0.0, cy: 0.04, rx: 0.09, ry: 0.16, fill: '#84CC16', stroke: INK, strokeWidth: 0.045, inWaxMask: true },
      { kind: 'circle', cx: 0.0, cy: 0.04, r: 0.04, fill: '#FEF08A', waxCutout: true },
      // Golden pixie-dust stars
      { kind: 'path', d: starPath(4, 0.14, 0.04, 0.0, -0.50), fill: '#FDE047', stroke: '#CA8A04', strokeWidth: 0.025, inWaxMask: true },
      { kind: 'path', d: starPath(4, 0.11, 0.032, -0.58, -0.58), fill: '#FDE047', stroke: '#CA8A04', strokeWidth: 0.022, inWaxMask: true },
      { kind: 'path', d: starPath(4, 0.11, 0.032, 0.58, -0.58), fill: '#FDE047', stroke: '#CA8A04', strokeWidth: 0.022, inWaxMask: true },
    ],
  },
  {
    id: 'fairy-pixie-wand',
    name: 'Pixie Wand',
    category: 'fairy',
    borderColor: '#FEF9C3',
    layers: [
      // Sparkling ribbon swirl around wand shaft
      { kind: 'path', d: 'M-0.36,0.42 C-0.46,0.22 -0.06,0.22 -0.10,0.02 C-0.14,-0.16 0.22,-0.04 0.18,-0.18', fill: 'none', stroke: '#84CC16', strokeWidth: 0.065, lineCap: 'round', isWaxDetail: true },
      // Golden wand shaft
      { kind: 'path', d: 'M-0.62,0.62 L0.28,-0.28', fill: 'none', stroke: '#B45309', strokeWidth: 0.11, lineCap: 'round', inWaxMask: true },
      { kind: 'path', d: 'M-0.62,0.62 L0.28,-0.28', fill: 'none', stroke: '#FACC15', strokeWidth: 0.065, lineCap: 'round', isWaxDetail: true },
      // Emerald ribbon bow beneath star
      { kind: 'ellipse', cx: 0.12, cy: -0.22, rx: 0.13, ry: 0.07, rotDeg: -25, fill: '#65A30D', stroke: INK, strokeWidth: 0.04, inWaxMask: true },
      { kind: 'ellipse', cx: 0.28, cy: -0.08, rx: 0.13, ry: 0.07, rotDeg: 65, fill: '#65A30D', stroke: INK, strokeWidth: 0.04, inWaxMask: true },
      // Glowing 5-point golden star tip
      { kind: 'path', d: starPath(5, 0.36, 0.16, 0.36, -0.36, -72), fill: '#FACC15', stroke: INK, strokeWidth: 0.055, lineJoin: 'round', inWaxMask: true },
      { kind: 'path', d: starPath(5, 0.21, 0.09, 0.36, -0.36, -72), fill: '#FEF9C3', opacity: 0.9, waxCutout: true },
      // Pixie-dust sparkle burst
      { kind: 'path', d: starPath(4, 0.14, 0.04, -0.10, -0.58), fill: '#FDE047', stroke: '#CA8A04', strokeWidth: 0.025, inWaxMask: true },
      { kind: 'path', d: starPath(4, 0.12, 0.035, 0.64, 0.04), fill: '#FDE047', stroke: '#CA8A04', strokeWidth: 0.025, inWaxMask: true },
      { kind: 'circle', cx: 0.02, cy: -0.44, r: 0.045, fill: '#FEF08A', stroke: '#CA8A04', strokeWidth: 0.02 },
      { kind: 'circle', cx: 0.56, cy: -0.12, r: 0.04, fill: '#5EEAD4', stroke: '#0D9488', strokeWidth: 0.02 },
    ],
  },
  {
    id: 'fairy-dust-lantern',
    name: 'Pixie Dust Jar',
    category: 'fairy',
    borderColor: '#ECFCCB',
    layers: [
      // Tiny fluttering wings on bottle sides
      { kind: 'path', d: 'M-0.38,-0.02 C-0.66,-0.28 -0.82,-0.12 -0.76,0.08 C-0.70,0.22 -0.48,0.14 -0.36,0.08 Z', fill: '#CCFBF1', stroke: '#0D9488', strokeWidth: 0.045, lineJoin: 'round', inWaxMask: true },
      { kind: 'path', d: 'M0.38,-0.02 C0.66,-0.28 0.82,-0.12 0.76,0.08 C0.70,0.22 0.48,0.14 0.36,0.08 Z', fill: '#CCFBF1', stroke: '#0D9488', strokeWidth: 0.045, lineJoin: 'round', inWaxMask: true },
      // Cork stopper
      { kind: 'path', d: 'M-0.16,-0.72 L0.16,-0.72 L0.12,-0.46 L-0.12,-0.46 Z', fill: '#B45309', stroke: INK, strokeWidth: 0.05, lineJoin: 'round', inWaxMask: true },
      // Glass bottle body
      { kind: 'path', d: 'M-0.16,-0.46 L0.16,-0.46 L0.18,-0.32 C0.42,-0.22 0.48,0.08 0.42,0.38 C0.36,0.62 0.20,0.72 0.0,0.72 C-0.20,0.72 -0.36,0.62 -0.42,0.38 C-0.48,0.08 -0.42,-0.22 -0.18,-0.32 Z', fill: '#E0F2FE', stroke: '#0284C7', strokeWidth: 0.06, lineJoin: 'round', inWaxMask: true },
      // Warm glowing golden pixie dust inside bottle
      { kind: 'path', d: 'M-0.33,0.12 Q0.0,0.02 0.33,0.12 C0.36,0.34 0.28,0.58 0.0,0.62 C-0.28,0.58 -0.36,0.34 -0.33,0.12 Z', fill: '#FEF08A', opacity: 0.92 },
      // Bottle neck collar & green leaf tag
      { kind: 'path', d: 'M-0.20,-0.36 Q0.0,-0.30 0.20,-0.36', fill: 'none', stroke: '#0284C7', strokeWidth: 0.06, lineCap: 'round', isWaxDetail: true },
      { kind: 'path', d: 'M0.14,-0.32 C0.28,-0.28 0.34,-0.12 0.22,-0.04 C0.12,-0.10 0.10,-0.24 0.14,-0.32 Z', fill: '#84CC16', stroke: INK, strokeWidth: 0.038, lineJoin: 'round', inWaxMask: true },
      // Glowing stars trapped inside the pixie dust jar
      { kind: 'path', d: starPath(4, 0.16, 0.05, -0.06, 0.24), fill: '#FACC15', stroke: '#CA8A04', strokeWidth: 0.025, waxCutout: true },
      { kind: 'path', d: starPath(4, 0.11, 0.035, 0.14, 0.40), fill: '#FDE047', stroke: '#CA8A04', strokeWidth: 0.02, waxCutout: true },
      { kind: 'circle', cx: -0.16, cy: 0.44, r: 0.04, fill: '#FACC15' },
      // Glass shine streak
      { kind: 'path', d: 'M-0.26,0.02 Q-0.30,0.28 -0.20,0.48', fill: 'none', stroke: '#FFFFFF', strokeWidth: 0.05, lineCap: 'round', opacity: 0.85 },
      // Floating stars above cork
      { kind: 'path', d: starPath(4, 0.12, 0.035, -0.44, -0.56), fill: '#FDE047', stroke: '#CA8A04', strokeWidth: 0.022, inWaxMask: true },
      { kind: 'path', d: starPath(4, 0.10, 0.03, 0.44, -0.52), fill: '#FDE047', stroke: '#CA8A04', strokeWidth: 0.02, inWaxMask: true },
    ],
  },
  // =========================================================================
  // HOLIDAYS (14)
  // =========================================================================
  {
    id: 'holiday-jack-o-lantern',
    name: "Jack-o'-Lantern",
    category: 'holidays',
    borderColor: '#FFEDD5',
    layers: [
      // Curled green vine tendril & stem
      { kind: 'path', d: 'M0.12,-0.54 C0.26,-0.74 0.44,-0.72 0.42,-0.56 C0.40,-0.46 0.28,-0.48 0.32,-0.58', fill: 'none', stroke: '#16A34A', strokeWidth: 0.048, lineCap: 'round', isWaxDetail: true },
      { kind: 'path', d: 'M-0.10,-0.44 L-0.06,-0.76 C0.02,-0.80 0.12,-0.78 0.14,-0.70 L0.10,-0.44 Z', fill: '#15803D', stroke: INK, strokeWidth: 0.055, lineJoin: 'round', inWaxMask: true },
      // Outer pumpkin lobes
      { kind: 'ellipse', cx: -0.34, cy: 0.08, rx: 0.40, ry: 0.56, rotDeg: -6, fill: '#EA580C', stroke: INK, strokeWidth: 0.06, inWaxMask: true },
      { kind: 'ellipse', cx: 0.34, cy: 0.08, rx: 0.40, ry: 0.56, rotDeg: 6, fill: '#EA580C', stroke: INK, strokeWidth: 0.06, inWaxMask: true },
      // Mid-inner lobes
      { kind: 'ellipse', cx: -0.18, cy: 0.08, rx: 0.34, ry: 0.58, fill: '#F97316', stroke: INK, strokeWidth: 0.055, inWaxMask: true },
      { kind: 'ellipse', cx: 0.18, cy: 0.08, rx: 0.34, ry: 0.58, fill: '#F97316', stroke: INK, strokeWidth: 0.055, inWaxMask: true },
      // Center lobe
      { kind: 'ellipse', cx: 0.0, cy: 0.08, rx: 0.25, ry: 0.59, fill: '#FB923C', stroke: INK, strokeWidth: 0.055, inWaxMask: true },
      // Carved glowing eyes, triangle nose & jagged grin
      { kind: 'path', d: 'M-0.38,-0.10 L-0.14,-0.22 L-0.16,0.02 Z', fill: '#FEF08A', stroke: '#9A3412', strokeWidth: 0.032, lineJoin: 'round', waxCutout: true },
      { kind: 'path', d: 'M0.38,-0.10 L0.14,-0.22 L0.16,0.02 Z', fill: '#FEF08A', stroke: '#9A3412', strokeWidth: 0.032, lineJoin: 'round', waxCutout: true },
      { kind: 'path', d: 'M0.0,-0.02 L-0.09,0.12 L0.09,0.12 Z', fill: '#FEF08A', stroke: '#9A3412', strokeWidth: 0.03, lineJoin: 'round', waxCutout: true },
      { kind: 'path', d: 'M-0.42,0.22 C-0.28,0.44 0.28,0.44 0.42,0.22 L0.30,0.28 L0.22,0.38 L0.10,0.30 L0.0,0.42 L-0.10,0.30 L-0.22,0.38 L-0.30,0.28 Z', fill: '#FEF08A', stroke: '#9A3412', strokeWidth: 0.032, lineJoin: 'round', waxCutout: true },
    ],
  },
  {
    id: 'holiday-spooky-ghost',
    name: 'Spooky Ghost',
    category: 'holidays',
    borderColor: '#EDE9FE',
    layers: [
      // Wavy floating ghost sheet body & raised little arms
      { kind: 'path', d: 'M-0.48,-0.18 C-0.48,-0.66 -0.24,-0.80 0.0,-0.80 C0.24,-0.80 0.48,-0.66 0.48,-0.18 C0.64,-0.14 0.74,-0.26 0.72,-0.08 C0.70,0.08 0.56,0.14 0.48,0.12 L0.50,0.68 C0.40,0.58 0.30,0.74 0.18,0.66 C0.08,0.58 -0.02,0.76 -0.14,0.66 C-0.26,0.58 -0.36,0.74 -0.48,0.68 L-0.48,0.12 C-0.56,0.14 -0.70,0.08 -0.72,-0.08 C-0.74,-0.26 -0.64,-0.14 -0.48,-0.18 Z', fill: '#FFFFFF', stroke: INK, strokeWidth: 0.065, lineJoin: 'round', inWaxMask: true },
      // Soft periwinkle shade fold
      { kind: 'path', d: 'M-0.34,0.44 C-0.22,0.34 -0.06,0.48 0.06,0.40 C0.18,0.32 0.32,0.44 0.38,0.54 L0.38,0.62 C0.26,0.68 0.18,0.56 0.06,0.62 C-0.06,0.68 -0.18,0.56 -0.34,0.62 Z', fill: '#E0E7FF', opacity: 0.7 },
      // Spooky cute oval eyes & surprised "O" mouth
      { kind: 'ellipse', cx: -0.17, cy: -0.26, rx: 0.075, ry: 0.11, fill: INK, waxCutout: true },
      { kind: 'ellipse', cx: 0.17, cy: -0.26, rx: 0.075, ry: 0.11, fill: INK, waxCutout: true },
      { kind: 'circle', cx: -0.19, cy: -0.30, r: 0.024, fill: '#FFFFFF' },
      { kind: 'circle', cx: 0.15, cy: -0.30, r: 0.024, fill: '#FFFFFF' },
      { kind: 'ellipse', cx: 0.0, cy: -0.02, rx: 0.075, ry: 0.105, fill: INK, waxCutout: true },
      // Rosy cheeks
      { kind: 'circle', cx: -0.30, cy: -0.12, r: 0.075, fill: '#F9A8D4', opacity: 0.75 },
      { kind: 'circle', cx: 0.30, cy: -0.12, r: 0.075, fill: '#F9A8D4', opacity: 0.75 },
      // Tiny Halloween sparkle stars
      { kind: 'path', d: starPath(4, 0.11, 0.032, 0.64, -0.56), fill: '#FACC15', stroke: '#CA8A04', strokeWidth: 0.022, inWaxMask: true },
      { kind: 'path', d: starPath(4, 0.09, 0.028, -0.66, -0.52), fill: '#C084FC', stroke: '#7E22CE', strokeWidth: 0.02, inWaxMask: true },
    ],
  },
  {
    id: 'holiday-witch-hat',
    name: 'Witch Hat',
    category: 'holidays',
    borderColor: '#F3E8FF',
    layers: [
      // Wide curved brim
      { kind: 'ellipse', cx: 0.0, cy: 0.44, rx: 0.78, ry: 0.22, fill: '#4C1D95', stroke: INK, strokeWidth: 0.065, inWaxMask: true },
      // Crooked pointed crown
      { kind: 'path', d: 'M-0.44,0.40 C-0.36,0.02 -0.22,-0.38 0.10,-0.78 C0.26,-0.72 0.44,-0.58 0.56,-0.46 C0.36,-0.42 0.22,-0.28 0.26,0.04 L0.44,0.40 Z', fill: '#5B21B6', stroke: INK, strokeWidth: 0.065, lineJoin: 'round', inWaxMask: true },
      // Orange-gold hat ribbon band
      { kind: 'path', d: 'M-0.38,0.22 Q0.0,0.30 0.38,0.22 L0.42,0.38 Q0.0,0.46 -0.42,0.38 Z', fill: '#F97316', stroke: INK, strokeWidth: 0.045, lineJoin: 'round', inWaxMask: true },
      // Golden square buckle
      { kind: 'path', d: 'M-0.12,0.21 L0.12,0.21 L0.12,0.41 L-0.12,0.41 Z', fill: '#FACC15', stroke: INK, strokeWidth: 0.04, lineJoin: 'round', inWaxMask: true },
      { kind: 'path', d: 'M-0.05,0.26 L0.05,0.26 L0.05,0.36 L-0.05,0.36 Z', fill: '#5B21B6', waxCutout: true },
      // Sparkles
      { kind: 'path', d: starPath(4, 0.14, 0.042, -0.54, -0.32), fill: '#FDE047', stroke: '#CA8A04', strokeWidth: 0.024, inWaxMask: true },
      { kind: 'path', d: starPath(4, 0.11, 0.032, 0.60, -0.08), fill: '#FDE047', stroke: '#CA8A04', strokeWidth: 0.022, inWaxMask: true },
    ],
  },
  {
    id: 'holiday-valentine-heart',
    name: 'Valentine Heart',
    category: 'holidays',
    borderColor: '#FFE4E6',
    layers: [
      // Classic plump Valentine heart
      { kind: 'path', d: 'M0.0,0.74 C-0.28,0.52 -0.78,0.16 -0.78,-0.24 C-0.78,-0.54 -0.54,-0.74 -0.28,-0.74 C-0.12,-0.74 -0.02,-0.64 0.0,-0.50 C0.02,-0.64 0.12,-0.74 0.28,-0.74 C0.54,-0.74 0.78,-0.54 0.78,-0.24 C0.78,0.16 0.28,0.52 0.0,0.74 Z', fill: '#E11D48', stroke: INK, strokeWidth: 0.065, lineJoin: 'round', inWaxMask: true },
      // Inner candy-pink stitched heart border
      { kind: 'path', d: 'M0.0,0.54 C-0.20,0.36 -0.58,0.08 -0.58,-0.22 C-0.58,-0.42 -0.42,-0.56 -0.24,-0.56 C-0.11,-0.56 -0.03,-0.46 0.0,-0.36 C0.03,-0.46 0.11,-0.56 0.24,-0.56 C0.42,-0.56 0.58,-0.42 0.58,-0.22 C0.58,0.08 0.20,0.36 0.0,0.54 Z', fill: '#FB7185', opacity: 0.55, isWaxDetail: true },
      // Glossy reflection highlight
      { kind: 'path', d: 'M-0.52,-0.32 C-0.52,-0.48 -0.36,-0.56 -0.22,-0.52', fill: 'none', stroke: '#FFE4E6', strokeWidth: 0.075, lineCap: 'round', opacity: 0.9, waxCutout: true },
      // Floating mini accent heartlets
      { kind: 'path', d: 'M-0.66,-0.48 C-0.72,-0.56 -0.82,-0.64 -0.82,-0.72 C-0.82,-0.78 -0.76,-0.82 -0.71,-0.82 C-0.68,-0.82 -0.66,-0.79 -0.66,-0.76 C-0.66,-0.79 -0.64,-0.82 -0.61,-0.82 C-0.56,-0.82 -0.50,-0.78 -0.50,-0.72 C-0.50,-0.64 -0.60,-0.56 -0.66,-0.48 Z', fill: '#F472B6', stroke: INK, strokeWidth: 0.035, lineJoin: 'round', inWaxMask: true },
      { kind: 'path', d: 'M0.66,-0.48 C0.60,-0.56 0.50,-0.64 0.50,-0.72 C0.50,-0.78 0.56,-0.82 0.61,-0.82 C0.64,-0.82 0.66,-0.79 0.66,-0.76 C0.66,-0.79 0.68,-0.82 0.71,-0.82 C0.76,-0.82 0.82,-0.78 0.82,-0.72 C0.82,-0.64 0.72,-0.56 0.66,-0.48 Z', fill: '#F472B6', stroke: INK, strokeWidth: 0.035, lineJoin: 'round', inWaxMask: true },
    ],
  },
  {
    id: 'holiday-cupid-heart',
    name: 'Cupid Heart',
    category: 'holidays',
    borderColor: '#FCE7F3',
    layers: [
      // Arrow shaft behind heart entrance
      { kind: 'path', d: 'M-0.78,-0.58 L-0.30,-0.20', fill: 'none', stroke: '#D97706', strokeWidth: 0.075, lineCap: 'round', inWaxMask: true },
      // Feather fletching tail
      { kind: 'path', d: 'M-0.80,-0.58 L-0.84,-0.76 L-0.66,-0.64 L-0.68,-0.50 L-0.84,-0.44 Z', fill: '#FDE047', stroke: INK, strokeWidth: 0.04, lineJoin: 'round', inWaxMask: true },
      // Ruby-pink heart body
      { kind: 'path', d: 'M0.0,0.68 C-0.24,0.48 -0.66,0.16 -0.66,-0.18 C-0.66,-0.46 -0.44,-0.64 -0.22,-0.64 C-0.08,-0.64 -0.02,-0.54 0.0,-0.42 C0.02,-0.54 0.08,-0.64 0.22,-0.64 C0.44,-0.64 0.66,-0.46 0.66,-0.18 C0.66,0.16 0.24,0.48 0.0,0.68 Z', fill: '#EC4899', stroke: INK, strokeWidth: 0.065, lineJoin: 'round', inWaxMask: true },
      // Glossy shine on heart
      { kind: 'ellipse', cx: -0.34, cy: -0.34, rx: 0.11, ry: 0.06, rotDeg: -38, fill: '#FCE7F3', opacity: 0.85, waxCutout: true },
      // Arrow exiting bottom-right with golden arrowhead
      { kind: 'path', d: 'M0.34,0.28 L0.68,0.54', fill: 'none', stroke: '#D97706', strokeWidth: 0.075, lineCap: 'round', inWaxMask: true },
      { kind: 'path', d: 'M0.78,0.62 L0.50,0.58 L0.60,0.48 L0.64,0.34 Z', fill: '#FACC15', stroke: INK, strokeWidth: 0.045, lineJoin: 'round', inWaxMask: true },
    ],
  },
  {
    id: 'holiday-love-letter',
    name: 'Love Letter',
    category: 'holidays',
    borderColor: '#FFE4E6',
    layers: [
      // Envelope base
      { kind: 'path', d: 'M-0.76,-0.44 L0.76,-0.44 L0.76,0.54 L-0.76,0.54 Z', fill: '#FFF1F2', stroke: INK, strokeWidth: 0.065, lineJoin: 'round', inWaxMask: true },
      // Envelope fold flaps
      { kind: 'path', d: 'M-0.76,-0.44 L0.0,0.14 L0.76,-0.44', fill: '#FFE4E6', stroke: INK, strokeWidth: 0.055, lineJoin: 'round', isWaxDetail: true },
      { kind: 'path', d: 'M-0.76,0.54 L-0.22,0.02 M0.76,0.54 L0.22,0.02', fill: 'none', stroke: INK, strokeWidth: 0.045, lineCap: 'round', isWaxDetail: true },
      // Wax heart seal in center
      { kind: 'path', d: 'M0.0,0.30 C-0.09,0.22 -0.26,0.10 -0.26,-0.02 C-0.26,-0.12 -0.18,-0.18 -0.09,-0.18 C-0.04,-0.18 -0.01,-0.14 0.0,-0.10 C0.01,-0.14 0.04,-0.18 0.09,-0.18 C0.18,-0.18 0.26,-0.12 0.26,-0.02 C0.26,0.10 0.09,0.22 0.0,0.30 Z', fill: '#E11D48', stroke: INK, strokeWidth: 0.045, lineJoin: 'round', inWaxMask: true },
      // Tiny rising hearts above envelope
      { kind: 'path', d: 'M-0.24,-0.56 C-0.29,-0.62 -0.36,-0.68 -0.36,-0.74 C-0.36,-0.78 -0.32,-0.82 -0.28,-0.82 C-0.26,-0.82 -0.24,-0.79 -0.24,-0.77 C-0.24,-0.79 -0.22,-0.82 -0.20,-0.82 C-0.16,-0.82 -0.12,-0.78 -0.12,-0.74 C-0.12,-0.68 -0.19,-0.62 -0.24,-0.56 Z', fill: '#FB7185', stroke: INK, strokeWidth: 0.028, lineJoin: 'round', inWaxMask: true },
      { kind: 'path', d: 'M0.26,-0.58 C0.21,-0.64 0.14,-0.70 0.14,-0.76 C0.14,-0.80 0.18,-0.84 0.22,-0.84 C0.24,-0.84 0.26,-0.81 0.26,-0.79 C0.26,-0.81 0.28,-0.84 0.30,-0.84 C0.34,-0.84 0.38,-0.80 0.38,-0.76 C0.38,-0.70 0.31,-0.64 0.26,-0.58 Z', fill: '#F472B6', stroke: INK, strokeWidth: 0.028, lineJoin: 'round', inWaxMask: true },
    ],
  },
  {
    id: 'holiday-christmas-tree',
    name: 'Holiday Tree',
    category: 'holidays',
    borderColor: '#DCFCE7',
    layers: [
      // Trunk
      { kind: 'path', d: 'M-0.14,0.48 L0.14,0.48 L0.16,0.78 L-0.16,0.78 Z', fill: '#92400E', stroke: INK, strokeWidth: 0.055, lineJoin: 'round', inWaxMask: true },
      // Layered evergreen boughs
      { kind: 'path', d: 'M0.0,-0.54 L0.34,-0.12 L0.18,-0.12 L0.50,0.22 L0.30,0.22 L0.66,0.54 L-0.66,0.54 L-0.30,0.22 L-0.50,0.22 L-0.18,-0.12 L-0.34,-0.12 Z', fill: '#15803D', stroke: INK, strokeWidth: 0.06, lineJoin: 'round', inWaxMask: true },
      // Garland swags
      { kind: 'path', d: 'M-0.22,-0.02 Q0.0,0.08 0.22,-0.02 M-0.38,0.34 Q0.0,0.46 0.38,0.34', fill: 'none', stroke: '#FACC15', strokeWidth: 0.048, lineCap: 'round', isWaxDetail: true },
      // Ornaments
      { kind: 'circle', cx: -0.14, cy: 0.14, r: 0.07, fill: '#DC2626', stroke: INK, strokeWidth: 0.032, waxCutout: true },
      { kind: 'circle', cx: 0.18, cy: 0.22, r: 0.07, fill: '#38BDF8', stroke: INK, strokeWidth: 0.032, waxCutout: true },
      { kind: 'circle', cx: -0.26, cy: 0.40, r: 0.07, fill: '#F472B6', stroke: INK, strokeWidth: 0.032, waxCutout: true },
      { kind: 'circle', cx: 0.06, cy: 0.42, r: 0.07, fill: '#DC2626', stroke: INK, strokeWidth: 0.032, waxCutout: true },
      { kind: 'circle', cx: 0.02, cy: -0.18, r: 0.065, fill: '#FB923C', stroke: INK, strokeWidth: 0.03, waxCutout: true },
      // Golden star topper
      { kind: 'path', d: starPath(5, 0.24, 0.10, 0.0, -0.62), fill: '#FACC15', stroke: INK, strokeWidth: 0.045, lineJoin: 'round', inWaxMask: true },
    ],
  },
  {
    id: 'holiday-gift-box',
    name: 'Holiday Gift',
    category: 'holidays',
    borderColor: '#FEE2E2',
    layers: [
      // Main wrapped gift body
      { kind: 'path', d: 'M-0.56,-0.16 L0.56,-0.16 L0.56,0.72 L-0.56,0.72 Z', fill: '#DC2626', stroke: INK, strokeWidth: 0.065, lineJoin: 'round', inWaxMask: true },
      // Gift lid
      { kind: 'path', d: 'M-0.64,-0.38 L0.64,-0.38 L0.64,-0.14 L-0.64,-0.14 Z', fill: '#EF4444', stroke: INK, strokeWidth: 0.065, lineJoin: 'round', inWaxMask: true },
      // Vertical & horizontal gold satin ribbons
      { kind: 'path', d: 'M-0.12,-0.38 L0.12,-0.38 L0.12,0.72 L-0.12,0.72 Z', fill: '#FACC15', stroke: INK, strokeWidth: 0.045, lineJoin: 'round', isWaxDetail: true },
      { kind: 'path', d: 'M-0.56,0.18 L0.56,0.18 L0.56,0.36 L-0.56,0.36 Z', fill: '#FACC15', stroke: INK, strokeWidth: 0.045, lineJoin: 'round', isWaxDetail: true },
      // Big top bow loops
      { kind: 'ellipse', cx: -0.24, cy: -0.54, rx: 0.24, ry: 0.14, rotDeg: -22, fill: '#FDE047', stroke: INK, strokeWidth: 0.05, inWaxMask: true },
      { kind: 'ellipse', cx: 0.24, cy: -0.54, rx: 0.24, ry: 0.14, rotDeg: 22, fill: '#FDE047', stroke: INK, strokeWidth: 0.05, inWaxMask: true },
      { kind: 'circle', cx: 0.0, cy: -0.44, r: 0.10, fill: '#FACC15', stroke: INK, strokeWidth: 0.045, inWaxMask: true },
      // Sparkles
      { kind: 'path', d: starPath(4, 0.11, 0.032, -0.72, -0.58), fill: '#FACC15', stroke: '#CA8A04', strokeWidth: 0.02, inWaxMask: true },
      { kind: 'path', d: starPath(4, 0.11, 0.032, 0.72, -0.58), fill: '#FACC15', stroke: '#CA8A04', strokeWidth: 0.02, inWaxMask: true },
    ],
  },
  {
    id: 'holiday-cozy-stocking',
    name: 'Cozy Stocking',
    category: 'holidays',
    borderColor: '#FEE2E2',
    layers: [
      // Tucked candy cane peeking from top
      { kind: 'path', d: 'M-0.22,-0.32 L-0.22,-0.62 C-0.22,-0.78 -0.46,-0.78 -0.46,-0.62', fill: 'none', stroke: INK, strokeWidth: 0.165, lineCap: 'round', inWaxMask: true },
      { kind: 'path', d: 'M-0.22,-0.32 L-0.22,-0.62 C-0.22,-0.78 -0.46,-0.78 -0.46,-0.62', fill: 'none', stroke: '#FFFFFF', strokeWidth: 0.115, lineCap: 'round' },
      { kind: 'path', d: 'M-0.28,-0.46 L-0.16,-0.52 M-0.28,-0.62 L-0.16,-0.68 M-0.46,-0.70 L-0.36,-0.76', fill: 'none', stroke: '#DC2626', strokeWidth: 0.055, lineCap: 'butt', isWaxDetail: true },
      // Red knitted stocking boot
      { kind: 'path', d: 'M-0.34,-0.32 L0.22,-0.32 L0.22,0.16 C0.22,0.34 0.56,0.32 0.62,0.52 C0.68,0.72 0.44,0.82 0.14,0.76 L-0.22,0.72 C-0.36,0.68 -0.38,0.54 -0.34,0.32 Z', fill: '#DC2626', stroke: INK, strokeWidth: 0.065, lineJoin: 'round', inWaxMask: true },
      // Toe & heel cream patches
      { kind: 'path', d: 'M0.34,0.36 C0.52,0.38 0.64,0.48 0.60,0.64 C0.56,0.74 0.42,0.78 0.30,0.76 Z', fill: '#FEF3C7', opacity: 0.9, isWaxDetail: true },
      // Fluffy snow-white plush cuff
      { kind: 'path', d: 'M-0.42,-0.44 C-0.42,-0.52 0.30,-0.52 0.30,-0.44 L0.32,-0.20 C0.18,-0.14 0.06,-0.22 -0.06,-0.16 C-0.18,-0.22 -0.30,-0.14 -0.44,-0.20 Z', fill: '#FFFFFF', stroke: INK, strokeWidth: 0.06, lineJoin: 'round', inWaxMask: true },
      // Holly sprig accent on cuff
      { kind: 'ellipse', cx: 0.16, cy: -0.32, rx: 0.11, ry: 0.055, rotDeg: -24, fill: '#16A34A', stroke: INK, strokeWidth: 0.03, inWaxMask: true },
      { kind: 'circle', cx: 0.10, cy: -0.28, r: 0.045, fill: '#DC2626', stroke: INK, strokeWidth: 0.025 },
      { kind: 'circle', cx: 0.18, cy: -0.24, r: 0.045, fill: '#DC2626', stroke: INK, strokeWidth: 0.025 },
    ],
  },
  {
    id: 'holiday-holly-wreath',
    name: 'Holly Wreath',
    category: 'holidays',
    borderColor: '#DCFCE7',
    layers: [
      // Lush evergreen wreath ring
      { kind: 'circle', cx: 0.0, cy: 0.04, r: 0.64, fill: '#15803D', stroke: INK, strokeWidth: 0.065, inWaxMask: true },
      { kind: 'circle', cx: 0.0, cy: 0.04, r: 0.30, fill: '#FCF9F2', stroke: INK, strokeWidth: 0.055, waxCutout: true },
      // Layered lighter pine-needle scallops
      { kind: 'ellipse', cx: -0.46, cy: 0.04, rx: 0.10, ry: 0.22, fill: '#22C55E', opacity: 0.85, isWaxDetail: true },
      { kind: 'ellipse', cx: 0.46, cy: 0.04, rx: 0.10, ry: 0.22, fill: '#22C55E', opacity: 0.85, isWaxDetail: true },
      { kind: 'ellipse', cx: 0.0, cy: 0.50, rx: 0.22, ry: 0.10, fill: '#22C55E', opacity: 0.85, isWaxDetail: true },
      // Bright red holly berries around wreath
      { kind: 'circle', cx: -0.44, cy: -0.14, r: 0.06, fill: '#DC2626', stroke: INK, strokeWidth: 0.03 },
      { kind: 'circle', cx: 0.44, cy: -0.14, r: 0.06, fill: '#DC2626', stroke: INK, strokeWidth: 0.03 },
      { kind: 'circle', cx: -0.34, cy: 0.38, r: 0.06, fill: '#DC2626', stroke: INK, strokeWidth: 0.03 },
      { kind: 'circle', cx: 0.34, cy: 0.38, r: 0.06, fill: '#DC2626', stroke: INK, strokeWidth: 0.03 },
      { kind: 'circle', cx: 0.0, cy: 0.52, r: 0.06, fill: '#DC2626', stroke: INK, strokeWidth: 0.03 },
      // Big red bow at top
      { kind: 'path', d: 'M-0.06,-0.46 L-0.22,-0.16 L-0.08,-0.18 Z M0.06,-0.46 L0.22,-0.16 L0.08,-0.18 Z', fill: '#B91C1C', stroke: INK, strokeWidth: 0.04, lineJoin: 'round', inWaxMask: true },
      { kind: 'ellipse', cx: -0.24, cy: -0.56, rx: 0.22, ry: 0.13, rotDeg: -18, fill: '#EF4444', stroke: INK, strokeWidth: 0.05, inWaxMask: true },
      { kind: 'ellipse', cx: 0.24, cy: -0.56, rx: 0.22, ry: 0.13, rotDeg: 18, fill: '#EF4444', stroke: INK, strokeWidth: 0.05, inWaxMask: true },
      { kind: 'circle', cx: 0.0, cy: -0.52, r: 0.09, fill: '#DC2626', stroke: INK, strokeWidth: 0.045, inWaxMask: true },
    ],
  },
  {
    id: 'holiday-lucky-clover',
    name: 'Lucky Clover',
    category: 'holidays',
    borderColor: '#DCFCE7',
    layers: [
      // Curved stem
      { kind: 'path', d: 'M0.0,0.16 Q-0.04,0.52 -0.24,0.78', fill: 'none', stroke: '#15803D', strokeWidth: 0.10, lineCap: 'round', inWaxMask: true },
      // Four heart-shaped emerald leaves
      { kind: 'circle', cx: -0.20, cy: -0.34, r: 0.24, fill: '#16A34A', stroke: INK, strokeWidth: 0.055, inWaxMask: true },
      { kind: 'circle', cx: 0.20, cy: -0.34, r: 0.24, fill: '#22C55E', stroke: INK, strokeWidth: 0.055, inWaxMask: true },
      { kind: 'circle', cx: -0.36, cy: -0.02, r: 0.24, fill: '#22C55E', stroke: INK, strokeWidth: 0.055, inWaxMask: true },
      { kind: 'circle', cx: 0.36, cy: -0.02, r: 0.24, fill: '#16A34A', stroke: INK, strokeWidth: 0.055, inWaxMask: true },
      { kind: 'circle', cx: -0.20, cy: 0.26, r: 0.22, fill: '#16A34A', stroke: INK, strokeWidth: 0.055, inWaxMask: true },
      { kind: 'circle', cx: 0.20, cy: 0.26, r: 0.22, fill: '#22C55E', stroke: INK, strokeWidth: 0.055, inWaxMask: true },
      // Bright leaf center veins
      { kind: 'path', d: 'M0.0,-0.04 L-0.22,-0.34 M0.0,-0.04 L0.22,-0.34 M0.0,-0.04 L-0.36,0.0 M0.0,-0.04 L0.36,0.0', fill: 'none', stroke: '#BBF7D0', strokeWidth: 0.036, lineCap: 'round', isWaxDetail: true },
      // Lucky gold sparkle coin gleam
      { kind: 'path', d: starPath(4, 0.14, 0.04, 0.56, -0.56), fill: '#FACC15', stroke: '#CA8A04', strokeWidth: 0.024, inWaxMask: true },
    ],
  },
  {
    id: 'holiday-easter-egg',
    name: 'Easter Egg',
    category: 'holidays',
    borderColor: '#E0F2FE',
    layers: [
      // Pastel egg silhouette
      { kind: 'path', d: 'M0.0,-0.78 C0.36,-0.78 0.60,-0.22 0.60,0.20 C0.60,0.58 0.34,0.80 0.0,0.80 C-0.34,0.80 -0.60,0.58 -0.60,0.20 C-0.60,-0.22 -0.36,-0.78 0.0,-0.78 Z', fill: '#7DD3FC', stroke: INK, strokeWidth: 0.065, lineJoin: 'round', inWaxMask: true },
      // Lavender decorative mid band
      { kind: 'path', d: 'M-0.56,0.08 L0.56,0.08 L0.54,0.34 L-0.54,0.34 Z', fill: '#C084FC', stroke: INK, strokeWidth: 0.04, isWaxDetail: true },
      // Sunny yellow zigzag crown pattern
      { kind: 'path', d: 'M-0.44,-0.28 L-0.24,-0.12 L0.0,-0.28 L0.24,-0.12 L0.44,-0.28', fill: 'none', stroke: '#FDE047', strokeWidth: 0.075, lineCap: 'round', lineJoin: 'round', isWaxDetail: true },
      // Polka dots
      { kind: 'circle', cx: -0.26, cy: 0.21, r: 0.065, fill: '#FEF08A', waxCutout: true },
      { kind: 'circle', cx: 0.0, cy: 0.21, r: 0.065, fill: '#FEF08A', waxCutout: true },
      { kind: 'circle', cx: 0.26, cy: 0.21, r: 0.065, fill: '#FEF08A', waxCutout: true },
      { kind: 'circle', cx: -0.18, cy: 0.52, r: 0.065, fill: '#F472B6', waxCutout: true },
      { kind: 'circle', cx: 0.18, cy: 0.52, r: 0.065, fill: '#F472B6', waxCutout: true },
    ],
  },
  {
    id: 'holiday-pumpkin-pie',
    name: 'Pumpkin Pie',
    category: 'holidays',
    borderColor: '#FFEDD5',
    layers: [
      // Golden flaky crust rim
      { kind: 'path', d: 'M-0.70,-0.28 C-0.40,-0.44 0.36,-0.44 0.72,-0.18 L0.74,-0.02 L-0.68,0.02 Z', fill: '#D97706', stroke: INK, strokeWidth: 0.06, lineJoin: 'round', inWaxMask: true },
      // Bottom crust wedge
      { kind: 'path', d: 'M-0.68,0.34 L0.72,0.08 L0.66,0.28 L-0.68,0.52 Z', fill: '#B45309', stroke: INK, strokeWidth: 0.055, lineJoin: 'round', inWaxMask: true },
      // Spiced pumpkin custard slice
      { kind: 'path', d: 'M-0.68,-0.12 L0.68,-0.12 L0.68,0.12 L-0.68,0.36 Z', fill: '#EA580C', stroke: INK, strokeWidth: 0.06, lineJoin: 'round', inWaxMask: true },
      // Swirled whipped cream dollop on top
      { kind: 'ellipse', cx: -0.02, cy: -0.22, rx: 0.24, ry: 0.12, fill: '#FFFBEB', stroke: INK, strokeWidth: 0.048, inWaxMask: true },
      { kind: 'ellipse', cx: -0.02, cy: -0.34, rx: 0.15, ry: 0.09, fill: '#FFFFFF', stroke: INK, strokeWidth: 0.042, inWaxMask: true },
      { kind: 'path', d: 'M-0.06,-0.40 Q0.04,-0.54 0.08,-0.40', fill: '#FFFFFF', stroke: INK, strokeWidth: 0.038, lineCap: 'round', isWaxDetail: true },
    ],
  },
  {
    id: 'holiday-firework-rocket',
    name: 'Holiday Firework',
    category: 'holidays',
    borderColor: '#DBEAFE',
    layers: [
      // Sparkling launch stick & flame tail
      { kind: 'path', d: 'M-0.18,0.22 L-0.68,0.72', fill: 'none', stroke: '#92400E', strokeWidth: 0.075, lineCap: 'round', isWaxDetail: true },
      { kind: 'path', d: 'M-0.36,0.26 L-0.64,0.44 L-0.44,0.64 L-0.24,0.38 Z', fill: '#F97316', stroke: '#EA580C', strokeWidth: 0.03, lineJoin: 'round', inWaxMask: true },
      // Rocket striped body tilted up-right
      { kind: 'path', d: 'M-0.26,0.08 L0.12,-0.30 L0.34,-0.08 L-0.04,0.30 Z', fill: '#FFFFFF', stroke: INK, strokeWidth: 0.06, lineJoin: 'round', inWaxMask: true },
      { kind: 'path', d: 'M-0.14,-0.04 L0.08,0.18', stroke: '#DC2626', strokeWidth: 0.11, lineCap: 'butt', isWaxDetail: true },
      { kind: 'path', d: 'M0.02,-0.20 L0.24,0.02', stroke: '#2563EB', strokeWidth: 0.11, lineCap: 'butt', isWaxDetail: true },
      // Crimson cone nose
      { kind: 'path', d: 'M0.08,-0.34 L0.48,-0.46 L0.38,-0.04 Z', fill: '#DC2626', stroke: INK, strokeWidth: 0.06, lineJoin: 'round', inWaxMask: true },
      // Celebration star burst around rocket tip
      { kind: 'path', d: starPath(5, 0.22, 0.09, 0.56, -0.58), fill: '#FACC15', stroke: '#CA8A04', strokeWidth: 0.03, inWaxMask: true },
      { kind: 'path', d: starPath(4, 0.14, 0.04, -0.52, -0.34), fill: '#38BDF8', stroke: '#0284C7', strokeWidth: 0.024, inWaxMask: true },
      { kind: 'path', d: starPath(4, 0.13, 0.038, 0.56, 0.34), fill: '#F472B6', stroke: '#DB2777', strokeWidth: 0.024, inWaxMask: true },
    ],
  },
];

let registeredCustomStickers: StickerStampItem[] = [];

export function setRegisteredCustomStickers(items: StickerStampItem[]): void {
  registeredCustomStickers = items;
}

export function getRegisteredCustomStickers(): StickerStampItem[] {
  return registeredCustomStickers;
}

export function getStickerStampById(
  id: string,
  fallbackCustomItem?: StickerStampItem
): StickerStampItem {
  if (fallbackCustomItem && fallbackCustomItem.id === id) {
    return fallbackCustomItem;
  }
  const custom = registeredCustomStickers.find((item) => item.id === id);
  if (custom) return custom;
  return (
    STICKER_STAMP_LIBRARY.find((item) => item.id === id) ??
    STICKER_STAMP_LIBRARY[0]
  );
}
