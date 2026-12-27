import React from 'react';
import {CrayonColor, CrayonTipMode} from '../data/crayons64';

export type HandCursorToneId =
  | 'light'
  | 'peach'
  | 'tan'
  | 'brown'
  | 'deep'
  | 'gloved';

export type CursorMode =
  | 'hand'
  | 'tool-only'
  | 'crosshair'
  | 'dot'
  | 'system';

export type CursorHandedness = 'right' | 'left';

export interface CursorSettingsConfig {
  mode: CursorMode;
  handTone: HandCursorToneId;
  handedness: CursorHandedness;
  scale: number; // 0.65 .. 1.5
  opacity: number; // 0.3 .. 1.0
  showTipDot: boolean;
  showSizeRing: boolean;
  pressMotion: boolean;
  followTilt: boolean;
}

export const DEFAULT_CURSOR_SETTINGS: CursorSettingsConfig = {
  mode: 'hand',
  handTone: 'peach',
  handedness: 'right',
  scale: 1.0,
  opacity: 1.0,
  showTipDot: true,
  showSizeRing: false,
  pressMotion: true,
  followTilt: true,
};

export const CURSOR_MODE_OPTIONS: {
  id: CursorMode;
  label: string;
  description: string;
}[] = [
  {
    id: 'hand',
    label: 'Artist Hand & Tool',
    description: 'Illustrated hand holding the active crayon or wash brush',
  },
  {
    id: 'tool-only',
    label: 'Tool Only',
    description: 'Floating crayon or brush without the hand overlay',
  },
  {
    id: 'crosshair',
    label: 'Precision Crosshair',
    description: 'Crisp drafting crosshair centered at the exact contact tip',
  },
  {
    id: 'dot',
    label: 'Minimal Tip Dot',
    description: 'Clean tiny point indicator for unobstructed linework',
  },
  {
    id: 'system',
    label: 'Standard OS Pointer',
    description: 'Uses your native system crosshair pointer',
  },
];

export function getCursorModeLabel(mode: CursorMode): string {
  return (
    CURSOR_MODE_OPTIONS.find((m) => m.id === mode)?.label ?? 'Artist Hand & Tool'
  );
}

export interface HandCursorToneMeta {
  id: HandCursorToneId;
  label: string;
  base: string;
  shade: string;
  highlight: string;
  outline: string;
  nail: string;
  cuff: string;
}

export const HAND_CURSOR_TONES: HandCursorToneMeta[] = [
  {
    id: 'light',
    label: 'Porcelain',
    base: '#FDE2D2',
    shade: '#EABFA9',
    highlight: '#FFF2EA',
    outline: '#7C5340',
    nail: '#FFF5F0',
    cuff: '#3B82F6',
  },
  {
    id: 'peach',
    label: 'Warm Peach',
    base: '#F5C49E',
    shade: '#D99B72',
    highlight: '#FFE0C7',
    outline: '#6B4229',
    nail: '#FCE6D8',
    cuff: '#007A33',
  },
  {
    id: 'tan',
    label: 'Golden Tan',
    base: '#DDA372',
    shade: '#BC7E4E',
    highlight: '#F0BC8E',
    outline: '#59341D',
    nail: '#F5D2B5',
    cuff: '#C2410C',
  },
  {
    id: 'brown',
    label: 'Warm Brown',
    base: '#AA6E49',
    shade: '#865031',
    highlight: '#C48863',
    outline: '#422211',
    nail: '#D8A689',
    cuff: '#0F766E',
  },
  {
    id: 'deep',
    label: 'Deep Espresso',
    base: '#71452C',
    shade: '#532F1C',
    highlight: '#8D5B3E',
    outline: '#2D160B',
    nail: '#A87C64',
    cuff: '#D97706',
  },
  {
    id: 'gloved',
    label: 'Artist Glove',
    base: '#F7F5F0',
    shade: '#DDD7CB',
    highlight: '#FFFFFF',
    outline: '#4B443B',
    nail: '#FFFFFF',
    cuff: '#1F1B16',
  },
];

export function getHandCursorTone(id?: string | null): HandCursorToneMeta {
  return (
    HAND_CURSOR_TONES.find((t) => t.id === id) ?? HAND_CURSOR_TONES[1]
  );
}

interface DrawingCrayonHandCursorProps {
  selectedCrayon: CrayonColor;
  tipMode: CrayonTipMode;
  tiltAngleDeg: number;
  crayonWear: number;
  crayonPeel: number;
  showHand: boolean;
  toneId: HandCursorToneId;
  isDrawing: boolean;
  scale?: number;
  opacity?: number;
  handedness?: CursorHandedness;
  pressMotion?: boolean;
  followTilt?: boolean;
}

export const DrawingCrayonHandCursor: React.FC<DrawingCrayonHandCursorProps> = ({
  selectedCrayon,
  tipMode,
  tiltAngleDeg,
  crayonWear,
  crayonPeel,
  showHand,
  toneId,
  isDrawing,
  scale = 1,
  opacity = 1,
  handedness = 'right',
  pressMotion = true,
  followTilt = true,
}) => {
  const tone = getHandCursorTone(toneId);
  const wearAmt = Math.min(0.95, Math.max(0, crayonWear));
  const peelAmt = Math.min(0.85, Math.max(0, crayonPeel));

  // Pivot at exact contact tip (5, 99) inside viewBox="-16 -24 148 148"
  // In CSS pixels: (5 - (-16), 99 - (-24)) = (21px, 123px)
  const tipX = 5 + wearAmt * 4.5;
  const tipTopY = 99 - wearAmt * 2.4;
  const tipBotY = 99 + wearAmt * 2.4;
  const barrelLen = showHand ? 58 : 49;
  const wrapperStart = 20 + peelAmt * 20;
  const wrapperWidth = Math.max(6, barrelLen - wrapperStart);
  const exposedWidth = Math.max(5, wrapperStart - 15);
  const showLeftBand = wrapperWidth > 10;
  const effectiveTilt = followTilt ? tiltAngleDeg : -36;
  const cursorAngle =
    tipMode === 'side'
      ? effectiveTilt - 14
      : -42 + (effectiveTilt + 36) * 0.35;

  const rainbowStops = selectedCrayon.rainbowStops;
  const cursorWaxFill =
    rainbowStops && rainbowStops.length >= 2
      ? 'url(#cursor-rainbow-grad)'
      : selectedCrayon.hex;

  const pressOffsetY = pressMotion && isDrawing ? 1.8 : 0;
  const flipX = handedness === 'left' ? -1 : 1;
  const clampedScale = Math.max(0.55, Math.min(1.75, scale));
  const clampedOpacity = Math.max(0.25, Math.min(1, opacity));

  return (
    <svg
      width="148"
      height="148"
      viewBox="-16 -24 148 148"
      style={{
        marginLeft: '-21px',
        marginTop: '-123px',
        transformOrigin: '21px 123px',
        transform: `translateY(${pressOffsetY}px) scale(${
          flipX * clampedScale
        }, ${clampedScale})`,
        opacity: clampedOpacity,
      }}
      className="overflow-visible transition-transform duration-75 drop-shadow-[0_4px_6px_rgba(24,18,10,0.28)]"
    >
      {rainbowStops && rainbowStops.length >= 2 && (
        <defs>
          <linearGradient
            id="cursor-rainbow-grad"
            x1="0%"
            y1="0%"
            x2="100%"
            y2="0%"
          >
            {rainbowStops.map((stopHex, sIdx) => (
              <stop
                key={sIdx}
                offset={`${Math.round(
                  (sIdx / (rainbowStops.length - 1)) * 100
                )}%`}
                stopColor={stopHex}
              />
            ))}
          </linearGradient>
        </defs>
      )}

      <g transform={`rotate(${cursorAngle.toFixed(1)} 5 99)`}>
        {/* Back of Hand, Curled Fingers & Wrist (behind the crayon barrel) */}
        {showHand && (
          <g>
            {/* Wrist / Sleeve Cuff */}
            <path
              d="M 59,97 L 80,104 L 91,123 L 64,132 L 50,114 Z"
              fill={tone.base}
              stroke={tone.outline}
              strokeWidth="1.25"
              strokeLinejoin="round"
            />
            <path
              d="M 76,102 L 94,109 L 100,124 L 82,131 L 68,128 Z"
              fill={tone.cuff}
              stroke={tone.outline}
              strokeWidth="1.25"
              strokeLinejoin="round"
            />
            <path
              d="M 75,103 L 82,129"
              stroke="#FFFFFF"
              strokeOpacity="0.45"
              strokeWidth="1.6"
              strokeLinecap="round"
            />

            {/* Curled Pinky & Ring Fingers resting underneath barrel */}
            <ellipse
              cx="51"
              cy="118"
              rx="10.5"
              ry="5.8"
              transform="rotate(-14 51 118)"
              fill={tone.shade}
              stroke={tone.outline}
              strokeWidth="1.2"
            />
            <ellipse
              cx="41"
              cy="111"
              rx="11.5"
              ry="6"
              transform="rotate(-10 41 111)"
              fill={tone.shade}
              stroke={tone.outline}
              strokeWidth="1.2"
            />
            {/* Middle Finger bracing underside of crayon collar */}
            <path
              d="M 27,103 C 27,109 39,111 49,106 C 53,104 54,99 47,98 L 30,99 Z"
              fill={tone.base}
              stroke={tone.outline}
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
          </g>
        )}

        {/* Conical / Worn Wax Tip */}
        <polygon
          points={`${tipX},${tipTopY} 15,94 15,104 ${tipX},${tipBotY}`}
          fill={cursorWaxFill}
          stroke="#1C1917"
          strokeOpacity="0.45"
          strokeWidth="0.95"
        />
        {/* Exposed Wax Collar */}
        <rect
          x="15"
          y="94"
          width={exposedWidth}
          height="10"
          fill={cursorWaxFill}
          stroke="#1C1917"
          strokeOpacity="0.45"
          strokeWidth="0.95"
        />
        {/* Paper Wrapper Body */}
        <rect
          x={wrapperStart}
          y="94"
          width={wrapperWidth}
          height="10"
          rx="1"
          fill={cursorWaxFill}
          stroke="#1C1917"
          strokeOpacity="0.45"
          strokeWidth="0.95"
        />
        {/* Classic Wrapper Bands */}
        {showLeftBand && (
          <rect
            x={wrapperStart + 2.5}
            y="94"
            width="2"
            height="10"
            fill="#1C1917"
            fillOpacity="0.78"
          />
        )}
        <rect
          x={barrelLen - 5}
          y="94"
          width="2"
          height="10"
          fill="#1C1917"
          fillOpacity="0.78"
        />
        {/* Cylindrical Highlight */}
        <rect
          x="15"
          y="95"
          width={barrelLen - 16}
          height="2.5"
          fill="#FFFFFF"
          fillOpacity="0.28"
        />

        {/* Foreground Index Finger & Thumb pinching the crayon */}
        {showHand && (
          <g>
            {/* Top Knuckle Arch + Index Finger wrapping over barrel */}
            <path
              d="M 24,95 C 23,89 29,85 37,85 C 46,85 57,89 65,96 L 62,102 C 53,97 44,94 35,95 C 31,95.5 26,97 24,95 Z"
              fill={tone.base}
              stroke={tone.outline}
              strokeWidth="1.25"
              strokeLinejoin="round"
            />
            {/* Index fingertip highlight / nail */}
            <path
              d="M 25.5,91.5 C 26,88.8 29.5,87.8 31.8,88.4 C 31.6,90.4 29.4,92 25.5,91.5 Z"
              fill={tone.nail}
              fillOpacity="0.88"
            />
            {/* Subtle index knuckle crease */}
            <path
              d="M 41,87.2 C 42.5,88.8 42.2,91 41.2,92"
              fill="none"
              stroke={tone.outline}
              strokeOpacity="0.4"
              strokeWidth="1"
              strokeLinecap="round"
            />

            {/* Thumb gripping near side of crayon barrel */}
            <path
              d="M 29,98 C 28,93.5 34,92.5 40,94.5 C 47,96.8 54,101.5 60,108 L 51,112 C 45,107 38,103.5 32,102 C 30,101.4 29.2,100 29,98 Z"
              fill={tone.highlight}
              stroke={tone.outline}
              strokeWidth="1.25"
              strokeLinejoin="round"
            />
            {/* Thumb nail hint */}
            <path
              d="M 30.6,96.2 C 31.6,94.3 34.4,94.2 35.8,95.2 C 35.2,96.8 33.1,97.4 30.6,96.2 Z"
              fill={tone.nail}
              fillOpacity="0.85"
            />
            {/* Glove seam detail when wearing Artist Glove */}
            {tone.id === 'gloved' && (
              <path
                d="M 55,104 L 67,108 M 58,100 L 70,104"
                stroke={tone.outline}
                strokeOpacity="0.35"
                strokeWidth="1"
                strokeLinecap="round"
              />
            )}
          </g>
        )}
      </g>
    </svg>
  );
};

interface DrawingBrushHandCursorProps {
  tipHex: string;
  isBlend: boolean;
  toneId: HandCursorToneId;
  isDrawing: boolean;
  showHand?: boolean;
  scale?: number;
  opacity?: number;
  handedness?: CursorHandedness;
  pressMotion?: boolean;
}

export const DrawingBrushHandCursor: React.FC<DrawingBrushHandCursorProps> = ({
  tipHex,
  isBlend,
  toneId,
  isDrawing,
  showHand = true,
  scale = 1,
  opacity = 1,
  handedness = 'right',
  pressMotion = true,
}) => {
  const tone = getHandCursorTone(toneId);
  const pressOffsetY = pressMotion && isDrawing ? 1.8 : 0;
  const flipX = handedness === 'left' ? -1 : 1;
  const clampedScale = Math.max(0.55, Math.min(1.75, scale));
  const clampedOpacity = Math.max(0.25, Math.min(1, opacity));

  return (
    <svg
      width="148"
      height="148"
      viewBox="-16 -24 148 148"
      style={{
        marginLeft: '-21px',
        marginTop: '-123px',
        transformOrigin: '21px 123px',
        transform: `translateY(${pressOffsetY}px) scale(${
          flipX * clampedScale
        }, ${clampedScale})`,
        opacity: clampedOpacity,
      }}
      className="overflow-visible transition-transform duration-75 drop-shadow-[0_4px_6px_rgba(24,18,10,0.26)]"
    >
      <g transform="rotate(-46 5 99)">
        {/* Back hand + fingers */}
        {showHand && (
          <g>
            <path
              d="M 62,97 L 82,104 L 93,123 L 66,132 L 52,114 Z"
              fill={tone.base}
              stroke={tone.outline}
              strokeWidth="1.25"
              strokeLinejoin="round"
            />
            <path
              d="M 78,102 L 96,109 L 102,124 L 84,131 L 70,128 Z"
              fill={tone.cuff}
              stroke={tone.outline}
              strokeWidth="1.25"
              strokeLinejoin="round"
            />
            <ellipse
              cx="52"
              cy="117"
              rx="10"
              ry="5.5"
              transform="rotate(-14 52 117)"
              fill={tone.shade}
              stroke={tone.outline}
              strokeWidth="1.2"
            />
            <ellipse
              cx="42"
              cy="110"
              rx="11"
              ry="5.6"
              transform="rotate(-10 42 110)"
              fill={tone.shade}
              stroke={tone.outline}
              strokeWidth="1.2"
            />
          </g>
        )}

        {/* Watercolor Brush Bristles */}
        <path
          d="M 5,99 C 9,95 14,94.5 17,96 L 17,102 C 14,103.5 9,103 5,99 Z"
          fill={isBlend ? '#38BDF8' : tipHex}
          stroke="#1C1917"
          strokeOpacity="0.55"
          strokeWidth="0.95"
        />
        {/* Silver Metal Ferrule */}
        <rect
          x="17"
          y="96"
          width="11"
          height="6"
          rx="1"
          fill="#CBD5E1"
          stroke="#475569"
          strokeWidth="0.95"
        />
        <line
          x1="20"
          y1="96.5"
          x2="20"
          y2="101.5"
          stroke="#64748B"
          strokeWidth="0.8"
        />
        {/* Painted Wood Handle */}
        <path
          d="M 28,96 L 64,95.5 C 67,95.5 68,102.5 64,102.5 L 28,102 Z"
          fill="#B45309"
          stroke="#451A03"
          strokeWidth="0.95"
        />
        <line
          x1="29"
          y1="97.5"
          x2="62"
          y2="97.2"
          stroke="#FDE68A"
          strokeOpacity="0.45"
          strokeWidth="1.2"
          strokeLinecap="round"
        />

        {/* Front Index Finger + Thumb */}
        {showHand && (
          <g>
            <path
              d="M 28,95 C 27,89 33,85.5 40,85.5 C 49,85.5 59,89 67,96 L 64,102 C 55,97 46,94 37,95 C 33,95.5 29,97 28,95 Z"
              fill={tone.base}
              stroke={tone.outline}
              strokeWidth="1.25"
              strokeLinejoin="round"
            />
            <path
              d="M 29.2,91.5 C 29.7,88.8 33,87.8 35.2,88.4 C 35,90.4 33,91.8 29.2,91.5 Z"
              fill={tone.nail}
              fillOpacity="0.88"
            />
            <path
              d="M 32,98 C 31,93.5 37,92.5 43,94.5 C 49.5,96.8 56,101.5 62,108 L 53,112 C 47,107 41,103.5 35,102 C 33,101.4 32.2,100 32,98 Z"
              fill={tone.highlight}
              stroke={tone.outline}
              strokeWidth="1.25"
              strokeLinejoin="round"
            />
            <path
              d="M 33.6,96.2 C 34.6,94.3 37.4,94.2 38.8,95.2 C 38.2,96.8 36.1,97.4 33.6,96.2 Z"
              fill={tone.nail}
              fillOpacity="0.85"
            />
          </g>
        )}
      </g>
    </svg>
  );
};

interface DrawingScraperHandCursorProps {
  mode: 'etch' | 'chisel' | 'comb' | 'reveal';
  toneId: HandCursorToneId;
  isDrawing: boolean;
  showHand?: boolean;
  scale?: number;
  opacity?: number;
  handedness?: CursorHandedness;
  pressMotion?: boolean;
}

export const DrawingScraperHandCursor: React.FC<
  DrawingScraperHandCursorProps
> = ({
  mode,
  toneId,
  isDrawing,
  showHand = true,
  scale = 1,
  opacity = 1,
  handedness = 'right',
  pressMotion = true,
}) => {
  const tone = getHandCursorTone(toneId);
  const pressOffsetY = pressMotion && isDrawing ? 1.8 : 0;
  const flipX = handedness === 'left' ? -1 : 1;
  const clampedScale = Math.max(0.55, Math.min(1.75, scale));
  const clampedOpacity = Math.max(0.25, Math.min(1, opacity));

  return (
    <svg
      width="148"
      height="148"
      viewBox="-16 -24 148 148"
      style={{
        marginLeft: '-21px',
        marginTop: '-123px',
        transformOrigin: '21px 123px',
        transform: `translateY(${pressOffsetY}px) scale(${
          flipX * clampedScale
        }, ${clampedScale})`,
        opacity: clampedOpacity,
      }}
      className="overflow-visible transition-transform duration-75 drop-shadow-[0_4px_6px_rgba(24,18,10,0.28)]"
    >
      <g transform="rotate(-46 5 99)">
        {/* Back hand + fingers */}
        {showHand && (
          <g>
            <path
              d="M 62,97 L 82,104 L 93,123 L 66,132 L 52,114 Z"
              fill={tone.base}
              stroke={tone.outline}
              strokeWidth="1.25"
              strokeLinejoin="round"
            />
            <path
              d="M 78,102 L 96,109 L 102,124 L 84,131 L 70,128 Z"
              fill={tone.cuff}
              stroke={tone.outline}
              strokeWidth="1.25"
              strokeLinejoin="round"
            />
            <ellipse
              cx="52"
              cy="117"
              rx="10"
              ry="5.5"
              transform="rotate(-14 52 117)"
              fill={tone.shade}
              stroke={tone.outline}
              strokeWidth="1.2"
            />
            <ellipse
              cx="42"
              cy="110"
              rx="11"
              ry="5.6"
              transform="rotate(-10 42 110)"
              fill={tone.shade}
              stroke={tone.outline}
              strokeWidth="1.2"
            />
          </g>
        )}

        {/* Brushed Steel Scratchboard Blade / Nib */}
        {mode === 'chisel' ? (
          <path
            d="M 5,95.5 L 18,95.5 L 18,102.5 L 5,102.5 L 7.5,99 Z"
            fill="#E2E8F0"
            stroke="#334155"
            strokeWidth="0.95"
            strokeLinejoin="round"
          />
        ) : mode === 'comb' ? (
          <g stroke="#334155" strokeWidth="0.9" strokeLinecap="round">
            <line x1="5" y1="95.5" x2="18" y2="96.5" />
            <line x1="5" y1="97.8" x2="18" y2="98.0" />
            <line x1="5" y1="100.2" x2="18" y2="100.0" />
            <line x1="5" y1="102.5" x2="18" y2="101.5" />
            <rect
              x="13"
              y="95.5"
              width="6"
              height="7"
              rx="1"
              fill="#CBD5E1"
              stroke="#334155"
              strokeWidth="0.9"
            />
          </g>
        ) : mode === 'reveal' ? (
          <path
            d="M 5,99 C 7,96.2 13,95.8 18,96.4 L 18,101.6 C 13,102.2 7,101.8 5,99 Z"
            fill="#FDE68A"
            stroke="#78350F"
            strokeWidth="0.95"
          />
        ) : (
          <path
            d="M 5,99 L 18,96 L 18,102 Z"
            fill="#E2E8F0"
            stroke="#334155"
            strokeWidth="0.95"
            strokeLinejoin="round"
          />
        )}

        {/* Knurled Brass Collar */}
        <rect
          x="18"
          y="95.6"
          width="9"
          height="6.8"
          rx="1"
          fill="#D97706"
          stroke="#451A03"
          strokeWidth="0.95"
        />

        {/* Carved Dark Walnut Stylus Handle */}
        <path
          d="M 27,95.5 L 65,95 C 68,95 69,103 65,103 L 27,102.5 Z"
          fill="#573B26"
          stroke="#27180E"
          strokeWidth="0.95"
        />
        <line
          x1="28.5"
          y1="97.3"
          x2="63"
          y2="97"
          stroke="#D6B08C"
          strokeOpacity="0.4"
          strokeWidth="1.2"
          strokeLinecap="round"
        />

        {/* Front Index Finger + Thumb */}
        {showHand && (
          <g>
            <path
              d="M 28,95 C 27,89 33,85.5 40,85.5 C 49,85.5 59,89 67,96 L 64,102 C 55,97 46,94 37,95 C 33,95.5 29,97 28,95 Z"
              fill={tone.base}
              stroke={tone.outline}
              strokeWidth="1.25"
              strokeLinejoin="round"
            />
            <path
              d="M 29.2,91.5 C 29.7,88.8 33,87.8 35.2,88.4 C 35,90.4 33,91.8 29.2,91.5 Z"
              fill={tone.nail}
              fillOpacity="0.88"
            />
            <path
              d="M 32,98 C 31,93.5 37,92.5 43,94.5 C 49.5,96.8 56,101.5 62,108 L 53,112 C 47,107 41,103.5 35,102 C 33,101.4 32.2,100 32,98 Z"
              fill={tone.highlight}
              stroke={tone.outline}
              strokeWidth="1.25"
              strokeLinejoin="round"
            />
            <path
              d="M 33.6,96.2 C 34.6,94.3 37.4,94.2 38.8,95.2 C 38.2,96.8 36.1,97.4 33.6,96.2 Z"
              fill={tone.nail}
              fillOpacity="0.85"
            />
          </g>
        )}
      </g>
    </svg>
  );
};
