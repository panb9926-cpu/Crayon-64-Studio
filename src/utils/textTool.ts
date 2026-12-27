import {getCustomFontById} from './customFonts';

export type BuiltInTextFontId =
  | 'rounded'
  | 'handwriting'
  | 'serif'
  | 'display'
  | 'marker'
  | 'mono';

export type TextFontPresetId = BuiltInTextFontId | (string & {});

export type TextFillMode = 'crayon' | 'gradient' | 'outline';

export type TextAlignMode = 'left' | 'center' | 'right';

export interface TextToolConfig {
  enabled: boolean;
  text: string;
  fontId: TextFontPresetId;
  fontSize: number; // 24 .. 180
  bold: boolean;
  italic: boolean;
  align: TextAlignMode;
  rotationDeg: number; // -45 .. 45
  fillMode: TextFillMode;
  waxTexture: boolean;
  outlineEnabled: boolean;
  outlineColor: string;
  shadowEnabled: boolean;
}

export const DEFAULT_TEXT_TOOL_CONFIG: TextToolConfig = {
  enabled: false,
  text: 'Hello!',
  fontId: 'rounded',
  fontSize: 72,
  bold: true,
  italic: false,
  align: 'center',
  rotationDeg: 0,
  fillMode: 'crayon',
  waxTexture: true,
  outlineEnabled: true,
  outlineColor: '#FFFFFF',
  shadowEnabled: true,
};

export interface TextFontPreset {
  id: TextFontPresetId;
  label: string;
  cssFamily: string;
  isCustom?: boolean;
}

export const TEXT_FONT_PRESETS: TextFontPreset[] = [
  {
    id: 'rounded',
    label: 'Rounded',
    cssFamily: '"Fredoka", "Nunito", "Arial Rounded MT Bold", "Trebuchet MS", system-ui, sans-serif',
  },
  {
    id: 'handwriting',
    label: 'Script',
    cssFamily: '"Brush Script MT", "Segoe Script", "Apple Chancery", cursive',
  },
  {
    id: 'serif',
    label: 'Serif',
    cssFamily: '"Georgia", "Times New Roman", serif',
  },
  {
    id: 'display',
    label: 'Poster',
    cssFamily: '"Impact", "Arial Black", system-ui, sans-serif',
  },
  {
    id: 'marker',
    label: 'Playful',
    cssFamily: '"Comic Sans MS", "Chalkboard SE", "Marker Felt", cursive',
  },
  {
    id: 'mono',
    label: 'Typewriter',
    cssFamily: '"Courier New", ui-monospace, monospace',
  },
];

export function getTextFontPreset(id: TextFontPresetId): TextFontPreset {
  const builtIn = TEXT_FONT_PRESETS.find((p) => p.id === id);
  if (builtIn) return builtIn;
  const custom = getCustomFontById(id);
  if (custom) {
    return {
      id: custom.id,
      label: custom.label,
      cssFamily: custom.cssFamily,
      isCustom: true,
    };
  }
  return TEXT_FONT_PRESETS[0];
}

export function buildCanvasFontString(config: TextToolConfig): string {
  const preset = getTextFontPreset(config.fontId);
  const weight = config.bold ? '800' : '500';
  const style = config.italic ? 'italic' : 'normal';
  return `${style} ${weight} ${Math.round(config.fontSize)}px ${preset.cssFamily}`;
}

export interface DrawStyledTextOptions {
  x: number;
  y: number;
  config: TextToolConfig;
  activeCrayonHex: string;
  gradientStops?: string[];
  stencilMask?: Uint8Array | null;
}

/**
 * Stamps styled multi-line text directly onto the wax canvas with support for
 * active crayon color, gradients, outline-only coloring letters, drop shadow,
 * rotation, and authentic textured wax tooth breakup.
 */
export function drawStyledText(
  ctx: CanvasRenderingContext2D,
  opts: DrawStyledTextOptions
): boolean {
  const {x, y, config, activeCrayonHex, gradientStops} = opts;
  const raw = config.text.trim();
  if (!raw) return false;

  const lines = config.text.split('\n');
  const fontSize = Math.max(18, Math.min(200, config.fontSize));
  const lineHeight = fontSize * 1.16;
  const totalHeight = lines.length * lineHeight;

  const tempCanvas = document.createElement('canvas');
  tempCanvas.width = ctx.canvas.width;
  tempCanvas.height = ctx.canvas.height;
  const tctx = tempCanvas.getContext('2d');
  if (!tctx) return false;

  tctx.save();
  tctx.translate(x, y);
  tctx.rotate((config.rotationDeg * Math.PI) / 180);
  tctx.font = buildCanvasFontString(config);
  tctx.textAlign = config.align;
  tctx.textBaseline = 'middle';
  tctx.lineJoin = 'round';
  tctx.lineCap = 'round';

  // Compute max width for gradient alignment
  let maxWidth = fontSize;
  for (const line of lines) {
    maxWidth = Math.max(maxWidth, tctx.measureText(line).width);
  }

  // Optional soft drop shadow
  if (config.shadowEnabled) {
    tctx.shadowColor = 'rgba(28, 18, 8, 0.28)';
    tctx.shadowBlur = Math.max(4, fontSize * 0.12);
    tctx.shadowOffsetX = Math.max(1, fontSize * 0.03);
    tctx.shadowOffsetY = Math.max(2, fontSize * 0.05);
  }

  // Build fill style
  let fillStyle: string | CanvasGradient = activeCrayonHex;
  if (config.fillMode === 'gradient') {
    const stops =
      gradientStops && gradientStops.length >= 2
        ? gradientStops
        : [activeCrayonHex, '#F97316', '#FACC15'];
    const leftX =
      config.align === 'left'
        ? 0
        : config.align === 'right'
          ? -maxWidth
          : -maxWidth * 0.5;
    const grad = tctx.createLinearGradient(
      leftX,
      -totalHeight * 0.5,
      leftX + maxWidth,
      totalHeight * 0.5
    );
    stops.forEach((hex, idx) => {
      grad.addColorStop(
        stops.length === 1 ? 0 : idx / (stops.length - 1),
        hex
      );
    });
    fillStyle = grad;
  }

  const startY = -((lines.length - 1) * lineHeight) / 2;

  // Outline pass
  if (config.outlineEnabled && config.fillMode !== 'outline') {
    tctx.strokeStyle = config.outlineColor || '#FFFFFF';
    tctx.lineWidth = Math.max(3, Math.round(fontSize * 0.14));
    lines.forEach((line, idx) => {
      tctx.strokeText(line, 0, startY + idx * lineHeight);
    });
  }

  // Turn off shadow for crisp inner fill / outline lettering
  tctx.shadowColor = 'transparent';

  if (config.fillMode === 'outline') {
    tctx.strokeStyle = activeCrayonHex;
    tctx.lineWidth = Math.max(2.5, fontSize * 0.065);
    lines.forEach((line, idx) => {
      tctx.strokeText(line, 0, startY + idx * lineHeight);
    });
  } else {
    tctx.fillStyle = fillStyle;
    lines.forEach((line, idx) => {
      tctx.fillText(line, 0, startY + idx * lineHeight);
    });
  }

  tctx.restore();

  // Optional subtle dry-wax grain breakup so text integrates with textured paper
  if (config.waxTexture) {
    const pad = Math.ceil(maxWidth * 0.7 + totalHeight * 0.7 + fontSize);
    const bx = Math.max(0, Math.floor(x - pad));
    const by = Math.max(0, Math.floor(y - pad));
    const bw = Math.min(tempCanvas.width - bx, pad * 2);
    const bh = Math.min(tempCanvas.height - by, pad * 2);
    if (bw > 0 && bh > 0) {
      const img = tctx.getImageData(bx, by, bw, bh);
      const data = img.data;
      for (let py = 0; py < bh; py++) {
        const wy = by + py;
        for (let px = 0; px < bw; px++) {
          const i = (py * bw + px) * 4;
          const a = data[i + 3];
          if (a === 0) continue;
          const wx = bx + px;
          // Fast deterministic paper-tooth stipple
          let n = Math.imul(wx, 1597334677) ^ Math.imul(wy, 3812015801);
          n = Math.imul(n ^ (n >>> 15), 2246822519);
          const grain = ((n ^ (n >>> 13)) >>> 0) / 4294967295;
          if (grain < 0.14) {
            data[i + 3] = Math.round(a * (0.48 + grain * 2.5));
          }
        }
      }
      tctx.putImageData(img, bx, by);
    }
  }

  ctx.save();
  ctx.drawImage(tempCanvas, 0, 0);
  ctx.restore();
  return true;
}
