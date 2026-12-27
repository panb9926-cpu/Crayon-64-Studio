import React, {useEffect, useRef, useState} from 'react';
import {
  Check,
  Eraser,
  ImagePlus,
  Pencil,
  Type,
  Undo2,
  Upload,
  X,
} from 'lucide-react';
import {
  StickerPrimitive,
  StickerStampItem,
} from '../data/stickerStampLibrary';
import {preloadCustomStickerImage} from '../utils/stickerStampEngine';

export type CustomStickerCreatorTab = 'draw' | 'text' | 'upload';

interface CustomStickerModalProps {
  open: boolean;
  initialTab?: CustomStickerCreatorTab;
  activeCrayonSolidHex: string;
  onSave: (item: StickerStampItem) => void;
  onClose: () => void;
}

type CreatorTab = CustomStickerCreatorTab;
type BadgeShape = 'none' | 'pill' | 'circle' | 'star' | 'heart';

interface DrawnStroke {
  points: Array<{x: number; y: number}>;
  color: string;
  width: number;
}

const PAD_SWATCHES = [
  '#2B221A',
  '#EF4444',
  '#F97316',
  '#FACC15',
  '#22C55E',
  '#06B6D4',
  '#3B82F6',
  '#8B5CF6',
  '#EC4899',
  '#FFFFFF',
];

const BADGE_OPTIONS: Array<{id: BadgeShape; label: string}> = [
  {id: 'none', label: 'None'},
  {id: 'pill', label: 'Banner'},
  {id: 'circle', label: 'Circle'},
  {id: 'star', label: 'Star'},
  {id: 'heart', label: 'Heart'},
];

const TEXT_FONT_OPTIONS: Array<{
  id: string;
  label: string;
  family: string;
  weight: number;
  style?: 'normal' | 'italic';
}> = [
  {
    id: 'bubbly',
    label: 'Bubbly',
    family: '"Fredoka", "Nunito", "Arial Rounded MT Bold", "Trebuchet MS", system-ui, sans-serif',
    weight: 900,
  },
  {
    id: 'storybook',
    label: 'Storybook',
    family: 'Georgia, "Times New Roman", serif',
    weight: 800,
  },
  {
    id: 'playful',
    label: 'Playful',
    family: '"Comic Sans MS", "Bradley Hand", "Chalkboard SE", cursive, sans-serif',
    weight: 700,
    style: 'italic',
  },
  {
    id: 'block',
    label: 'Block',
    family: '"Impact", "Arial Black", system-ui, sans-serif',
    weight: 900,
  },
];

function computeFittedTextSize(text: string, badge: BadgeShape): number {
  const len = Math.max(1, text.trim().length);
  const badgeScale = badge === 'circle' || badge === 'heart' || badge === 'star' ? 0.72 : badge === 'pill' ? 0.86 : 1;
  let base = 1.48;
  if (len === 2) base = 1.16;
  else if (len === 3) base = 0.90;
  else if (len === 4) base = 0.74;
  else if (len <= 6) base = 0.58;
  else if (len <= 9) base = 0.44;
  else if (len <= 13) base = 0.34;
  else if (len <= 18) base = 0.27;
  else base = 0.22;
  return Number((base * badgeScale).toFixed(3));
}

function makeStarPath(points: number, outerR: number, innerR: number): string {
  const pts: string[] = [];
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const a = (-90 + (i / (points * 2)) * 360) * (Math.PI / 180);
    pts.push(
      `${i === 0 ? 'M' : 'L'}${(Math.cos(a) * r).toFixed(3)},${(
        Math.sin(a) * r
      ).toFixed(3)}`
    );
  }
  return `${pts.join(' ')} Z`;
}

function getDefaultBadgeFill(shape: BadgeShape): string {
  if (shape === 'star') return '#FEF08A';
  if (shape === 'heart') return '#FCE7F3';
  return '#FFF8EC';
}

function getBadgePrimitive(
  shape: BadgeShape,
  fillOverride?: string,
  strokeOverride?: string
): StickerPrimitive | null {
  const fill = fillOverride ?? getDefaultBadgeFill(shape);
  const stroke = strokeOverride ?? '#2B221A';
  if (shape === 'pill') {
    return {
      kind: 'path',
      d: 'M -0.62,-0.40 L 0.62,-0.40 A 0.40,0.40 0 0 1 0.62,0.40 L -0.62,0.40 A 0.40,0.40 0 0 1 -0.62,-0.40 Z',
      fill,
      stroke,
      strokeWidth: 0.06,
      lineJoin: 'round',
      inWaxMask: true,
    };
  }
  if (shape === 'circle') {
    return {
      kind: 'circle',
      cx: 0,
      cy: 0,
      r: 0.84,
      fill,
      stroke,
      strokeWidth: 0.06,
      inWaxMask: true,
    };
  }
  if (shape === 'star') {
    return {
      kind: 'path',
      d: makeStarPath(5, 0.90, 0.44),
      fill,
      stroke,
      strokeWidth: 0.06,
      lineJoin: 'round',
      inWaxMask: true,
    };
  }
  if (shape === 'heart') {
    return {
      kind: 'path',
      d: 'M 0,0.78 C -0.92,0.20 -0.92,-0.56 -0.42,-0.68 C -0.18,-0.74 -0.02,-0.52 0,-0.38 C 0.02,-0.52 0.18,-0.74 0.42,-0.68 C 0.92,-0.56 0.92,0.20 0,0.78 Z',
      fill,
      stroke,
      strokeWidth: 0.06,
      lineJoin: 'round',
      inWaxMask: true,
    };
  }
  return null;
}

const HEX_COLOR_RE = /^#[0-9a-fA-F]{6}$/;

function InlineColorPicker({
  label,
  value,
  onChange,
  presets,
}: {
  label: string;
  value: string;
  onChange: (hex: string) => void;
  presets?: string[];
}) {
  const [draft, setDraft] = useState(value.toUpperCase());

  useEffect(() => {
    setDraft(value.toUpperCase());
  }, [value]);

  const safeColor = HEX_COLOR_RE.test(value) ? value : '#2B221A';

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
      <div className="flex items-center gap-1.5">
        <span className="font-semibold text-[#4A4033] min-w-[46px]">{label}</span>
        <label className="relative inline-flex items-center justify-center w-6 h-6 rounded-full border-2 border-[#CBB8A2] cursor-pointer overflow-hidden shadow-2xs shrink-0">
          <input
            type="color"
            value={safeColor}
            onChange={(e) => onChange(e.target.value.toUpperCase())}
            aria-label={`Pick custom ${label.toLowerCase()} color`}
            className="absolute inset-0 w-[180%] h-[180%] -top-[40%] -left-[40%] cursor-pointer border-0 p-0"
          />
        </label>
        <input
          type="text"
          maxLength={7}
          value={draft}
          aria-label={`${label} hex color`}
          onChange={(e) => {
            const v = e.target.value.startsWith('#') ? e.target.value : `#${e.target.value}`;
            setDraft(v.toUpperCase());
            if (HEX_COLOR_RE.test(v)) onChange(v.toUpperCase());
          }}
          onBlur={() => {
            if (!HEX_COLOR_RE.test(draft)) setDraft(value.toUpperCase());
          }}
          className="w-[66px] px-1.5 py-0.5 rounded-md border border-[#D8C7B3] bg-white font-mono text-[10.5px] text-[#332B21] uppercase focus:outline-none focus:ring-1 focus:ring-[#C2410C]/40"
        />
      </div>
      {presets && presets.length > 0 && (
        <div className="flex items-center gap-1">
          {presets.map((hex) => (
            <button
              key={hex}
              type="button"
              aria-label={`Set ${label.toLowerCase()} color to ${hex}`}
              onClick={() => onChange(hex)}
              className={`w-4.5 h-4.5 rounded-full border cursor-pointer transition-transform ${
                value.toUpperCase() === hex.toUpperCase()
                  ? 'border-[#C2410C] scale-110 ring-1 ring-[#C2410C]/50'
                  : 'border-black/20'
              }`}
              style={{background: hex}}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function strokeToSvgPath(stroke: DrawnStroke): string {
  if (stroke.points.length === 0) return '';
  if (stroke.points.length === 1) {
    const p = stroke.points[0];
    return `M ${p.x.toFixed(3)},${p.y.toFixed(3)} L ${(p.x + 0.001).toFixed(3)},${p.y.toFixed(3)}`;
  }
  return stroke.points
    .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(3)},${p.y.toFixed(3)}`)
    .join(' ');
}

function processUploadedImage(
  file: File,
  trimWhiteBg: boolean,
  cropCircle: boolean
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read file'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Unsupported image format'));
      img.onload = () => {
        const MAX_DIM = 256;
        const scale = Math.min(MAX_DIM / img.naturalWidth, MAX_DIM / img.naturalHeight, 1);
        const w = Math.max(24, Math.round(img.naturalWidth * scale));
        const h = Math.max(24, Math.round(img.naturalHeight * scale));
        const canvas = document.createElement('canvas');
        canvas.width = cropCircle ? Math.min(w, h) : w;
        canvas.height = cropCircle ? Math.min(w, h) : h;
        const ctx = canvas.getContext('2d', {willReadFrequently: true});
        if (!ctx) {
          reject(new Error('Canvas unavailable'));
          return;
        }

        if (cropCircle) {
          const size = canvas.width;
          ctx.save();
          ctx.beginPath();
          ctx.arc(size / 2, size / 2, size / 2 - 2, 0, Math.PI * 2);
          ctx.clip();
          const coverScale = Math.max(size / img.naturalWidth, size / img.naturalHeight);
          const dw = img.naturalWidth * coverScale;
          const dh = img.naturalHeight * coverScale;
          ctx.drawImage(img, (size - dw) / 2, (size - dh) / 2, dw, dh);
          ctx.restore();
        } else {
          ctx.drawImage(img, 0, 0, w, h);
        }

        if (trimWhiteBg && !cropCircle) {
          const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
          const d = imgData.data;
          const cw = canvas.width;
          const ch = canvas.height;
          const visited = new Uint8Array(cw * ch);
          const stack = new Int32Array(cw * ch);
          let sp = 0;

          const isNearWhite = (pos: number) => {
            const i = pos * 4;
            if (d[i + 3] < 24) return true;
            return d[i] > 236 && d[i + 1] > 236 && d[i + 2] > 236;
          };

          const seedEdge = (x: number, y: number) => {
            const pos = y * cw + x;
            if (!visited[pos] && isNearWhite(pos)) {
              visited[pos] = 1;
              stack[sp++] = pos;
            }
          };

          for (let x = 0; x < cw; x++) {
            seedEdge(x, 0);
            seedEdge(x, ch - 1);
          }
          for (let y = 1; y < ch - 1; y++) {
            seedEdge(0, y);
            seedEdge(cw - 1, y);
          }

          while (sp > 0) {
            const pos = stack[--sp];
            d[pos * 4 + 3] = 0;
            const px = pos % cw;
            const py = (pos - px) / cw;
            if (px > 0 && !visited[pos - 1] && isNearWhite(pos - 1)) {
              visited[pos - 1] = 1;
              stack[sp++] = pos - 1;
            }
            if (px < cw - 1 && !visited[pos + 1] && isNearWhite(pos + 1)) {
              visited[pos + 1] = 1;
              stack[sp++] = pos + 1;
            }
            if (py > 0 && !visited[pos - cw] && isNearWhite(pos - cw)) {
              visited[pos - cw] = 1;
              stack[sp++] = pos - cw;
            }
            if (py < ch - 1 && !visited[pos + cw] && isNearWhite(pos + cw)) {
              visited[pos + cw] = 1;
              stack[sp++] = pos + cw;
            }
          }
          ctx.putImageData(imgData, 0, 0);
        }

        resolve(canvas.toDataURL('image/png'));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export const CustomStickerModal: React.FC<CustomStickerModalProps> = ({
  open,
  initialTab = 'draw',
  activeCrayonSolidHex,
  onSave,
  onClose,
}) => {
  const [tab, setTab] = useState<CreatorTab>(initialTab);
  const [name, setName] = useState<string>('My Sticker');
  const [brushColor, setBrushColor] = useState<string>(activeCrayonSolidHex || '#EC4899');
  const [brushWidth, setBrushWidth] = useState<number>(0.1);
  const [badgeShape, setBadgeShape] = useState<BadgeShape>('circle');
  const [strokes, setStrokes] = useState<DrawnStroke[]>([]);
  const [activeStroke, setActiveStroke] = useState<DrawnStroke | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);

  const [stickerText, setStickerText] = useState<string>('HI!');
  const [textFontId, setTextFontId] = useState<string>('bubbly');
  const [textColor, setTextColor] = useState<string>(activeCrayonSolidHex || '#EC4899');
  const [textOutline, setTextOutline] = useState<boolean>(true);
  const [textOutlineColor, setTextOutlineColor] = useState<string>('#2B221A');
  const [textBadgeShape, setTextBadgeShape] = useState<BadgeShape>('none');
  const [textBadgeColor, setTextBadgeColor] = useState<string>('#FFF8EC');

  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploadPreviewUrl, setUploadPreviewUrl] = useState<string>('');
  const [trimWhiteBg, setTrimWhiteBg] = useState<boolean>(true);
  const [cropCircle, setCropCircle] = useState<boolean>(false);
  const [uploadError, setUploadError] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (open) {
      setTab(initialTab);
      const initialHex = activeCrayonSolidHex || '#EC4899';
      setBrushColor(initialHex);
      setTextColor(initialHex);
    }
  }, [open, initialTab, activeCrayonSolidHex]);

  useEffect(() => {
    if (!uploadFile) return;
    let cancelled = false;
    void processUploadedImage(uploadFile, trimWhiteBg, cropCircle)
      .then((url) => {
        if (!cancelled) {
          setUploadPreviewUrl(url);
          setUploadError('');
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setUploadError(err instanceof Error ? err.message : 'Could not load image');
        }
      });
    return () => {
      cancelled = true;
    };
  }, [uploadFile, trimWhiteBg, cropCircle]);

  if (!open) return null;

  const toSvgCoords = (e: React.PointerEvent<SVGSVGElement>) => {
    const rect = svgRef.current?.getBoundingClientRect();
    if (!rect) return {x: 0, y: 0};
    const nx = ((e.clientX - rect.left) / rect.width) * 2.0 - 1.0;
    const ny = ((e.clientY - rect.top) / rect.height) * 2.0 - 1.0;
    return {
      x: Math.max(-0.92, Math.min(0.92, nx)),
      y: Math.max(-0.92, Math.min(0.92, ny)),
    };
  };

  const handlePadDown = (e: React.PointerEvent<SVGSVGElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    const p = toSvgCoords(e);
    setActiveStroke({
      points: [p],
      color: brushColor,
      width: brushWidth,
    });
  };

  const handlePadMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!activeStroke) return;
    const p = toSvgCoords(e);
    const last = activeStroke.points[activeStroke.points.length - 1];
    if (Math.hypot(p.x - last.x, p.y - last.y) < 0.025) return;
    setActiveStroke((prev) =>
      prev ? {...prev, points: [...prev.points, p]} : null
    );
  };

  const handlePadUp = () => {
    if (!activeStroke) return;
    setStrokes((prev) => [...prev, activeStroke]);
    setActiveStroke(null);
  };

  const handlePickFile = (file: File | null | undefined) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setUploadError('Please choose a PNG, JPG, WebP, or SVG image.');
      return;
    }
    setUploadFile(file);
    const baseName = file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').trim();
    if (baseName) setName(baseName.slice(0, 24));
  };

  const badgePrim = getBadgePrimitive(badgeShape);
  const textBadgePrim = getBadgePrimitive(
    textBadgeShape,
    textBadgeColor,
    textOutline ? textOutlineColor : '#2B221A'
  );
  const activeTextFont =
    TEXT_FONT_OPTIONS.find((f) => f.id === textFontId) ?? TEXT_FONT_OPTIONS[0];
  const trimmedText = stickerText.trim();
  const fittedFontSize = computeFittedTextSize(trimmedText || 'HI!', textBadgeShape);

  const canSave =
    tab === 'draw'
      ? strokes.length > 0 || badgePrim !== null
      : tab === 'text'
        ? trimmedText.length > 0
        : Boolean(uploadPreviewUrl);

  const handleSave = async () => {
    if (!canSave) return;
    const defaultName =
      tab === 'text' ? trimmedText.slice(0, 24) : 'Custom Sticker';
    const cleanName =
      name.trim() && name !== 'My Sticker'
        ? name.trim().slice(0, 24)
        : defaultName;
    const id = `custom-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

    if (tab === 'upload' && uploadPreviewUrl) {
      await preloadCustomStickerImage(uploadPreviewUrl);
      onSave({
        id,
        name: cleanName,
        category: 'custom',
        layers: [],
        imageDataUrl: uploadPreviewUrl,
        isCustom: true,
      });
    } else if (tab === 'text') {
      const layers: StickerPrimitive[] = [];
      if (textBadgePrim) layers.push(textBadgePrim);
      layers.push({
        kind: 'text',
        text: trimmedText,
        x: 0,
        y: textBadgeShape === 'heart' ? -0.02 : 0.04,
        fontSize: fittedFontSize,
        fontFamily: activeTextFont.family,
        fontWeight: activeTextFont.weight,
        fontStyle: activeTextFont.style ?? 'normal',
        fill: textColor,
        stroke: textOutline ? textOutlineColor : undefined,
        strokeWidth: textOutline ? Number(Math.max(0.055, fittedFontSize * 0.11).toFixed(3)) : undefined,
        inWaxMask: textBadgeShape === 'none',
        isWaxDetail: textBadgeShape !== 'none',
      });
      onSave({
        id,
        name: cleanName,
        category: 'custom',
        layers,
        isCustom: true,
      });
    } else {
      const layers: StickerPrimitive[] = [];
      if (badgePrim) layers.push(badgePrim);
      for (const s of strokes) {
        layers.push({
          kind: 'path',
          d: strokeToSvgPath(s),
          stroke: s.color,
          strokeWidth: s.width,
          lineCap: 'round',
          lineJoin: 'round',
          inWaxMask: badgeShape === 'none',
          isWaxDetail: true,
        });
      }
      onSave({
        id,
        name: cleanName,
        category: 'custom',
        layers,
        isCustom: true,
      });
    }

    setStrokes([]);
    setActiveStroke(null);
    setUploadFile(null);
    setUploadPreviewUrl('');
    setName('My Sticker');
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Create Custom Sticker"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-[2px]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-[460px] rounded-2xl bg-[#FCF9F2] border border-[#E2C8B6] shadow-2xl overflow-hidden text-[#1F1B16]">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 bg-[#F6EDE0] border-b border-[#E7D8C5]">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-[#C2410C] text-white">
              <Pencil className="w-3.5 h-3.5" />
            </span>
            <div>
              <h2 className="text-sm font-bold leading-tight text-[#7C2D12]">
                Create Custom Sticker
              </h2>
              <p className="text-[11px] text-[#6B5F4E]">
                Draw your own or upload any image as a die-cut sticker
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close custom sticker creator"
            className="p-1.5 rounded-lg text-[#5C5141] hover:bg-[#E7D8C5] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Mode Tabs */}
        <div className="px-4 pt-3">
          <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[#EFE4DA] border border-[#DFCFC2]">
            <button
              type="button"
              onClick={() => setTab('draw')}
              className={`inline-flex items-center justify-center gap-1 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                tab === 'draw'
                  ? 'bg-white text-[#9A3412] shadow-2xs'
                  : 'text-[#5C5141] hover:text-[#1F1B16]'
              }`}
            >
              <Pencil className="w-3.5 h-3.5" />
              <span>Draw</span>
            </button>
            <button
              type="button"
              onClick={() => setTab('text')}
              className={`inline-flex items-center justify-center gap-1 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                tab === 'text'
                  ? 'bg-white text-[#9A3412] shadow-2xs'
                  : 'text-[#5C5141] hover:text-[#1F1B16]'
              }`}
            >
              <Type className="w-3.5 h-3.5" />
              <span>Text</span>
            </button>
            <button
              type="button"
              onClick={() => setTab('upload')}
              className={`inline-flex items-center justify-center gap-1 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                tab === 'upload'
                  ? 'bg-white text-[#9A3412] shadow-2xs'
                  : 'text-[#5C5141] hover:text-[#1F1B16]'
              }`}
            >
              <ImagePlus className="w-3.5 h-3.5" />
              <span>Upload</span>
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="p-4 space-y-3">
          {tab === 'draw' ? (
            <div className="space-y-2.5">
              <div className="flex flex-col items-center">
                <div
                  className="relative w-[240px] h-[240px] rounded-xl border-2 border-dashed border-[#D6C3B0] bg-[radial-gradient(#e5dac8_1px,transparent_1px)] [background-size:14px_14px] overflow-hidden touch-none select-none shadow-inner"
                >
                  <svg
                    ref={svgRef}
                    viewBox="-1 -1 2 2"
                    className="w-full h-full cursor-crosshair"
                    onPointerDown={handlePadDown}
                    onPointerMove={handlePadMove}
                    onPointerUp={handlePadUp}
                    onPointerCancel={handlePadUp}
                  >
                    {badgePrim && badgePrim.kind === 'circle' && (
                      <circle
                        cx={badgePrim.cx}
                        cy={badgePrim.cy}
                        r={badgePrim.r}
                        fill={badgePrim.fill}
                        stroke={badgePrim.stroke}
                        strokeWidth={badgePrim.strokeWidth}
                      />
                    )}
                    {badgePrim && badgePrim.kind === 'path' && (
                      <path
                        d={badgePrim.d}
                        fill={badgePrim.fill}
                        stroke={badgePrim.stroke}
                        strokeWidth={badgePrim.strokeWidth}
                        strokeLinejoin="round"
                      />
                    )}
                    {strokes.map((s, i) => (
                      <path
                        key={i}
                        d={strokeToSvgPath(s)}
                        fill="none"
                        stroke={s.color}
                        strokeWidth={s.width}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    ))}
                    {activeStroke && (
                      <path
                        d={strokeToSvgPath(activeStroke)}
                        fill="none"
                        stroke={activeStroke.color}
                        strokeWidth={activeStroke.width}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    )}
                  </svg>
                </div>
                <div className="flex items-center gap-2 mt-2">
                  <button
                    type="button"
                    disabled={strokes.length === 0}
                    onClick={() => setStrokes((prev) => prev.slice(0, -1))}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-semibold bg-white border border-[#DFCFC2] text-[#4A4033] hover:bg-[#F5EFE2] disabled:opacity-40 cursor-pointer"
                  >
                    <Undo2 className="w-3 h-3" />
                    <span>Undo</span>
                  </button>
                  <button
                    type="button"
                    disabled={strokes.length === 0}
                    onClick={() => setStrokes([])}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-semibold bg-white border border-[#DFCFC2] text-[#4A4033] hover:bg-[#F5EFE2] disabled:opacity-40 cursor-pointer"
                  >
                    <Eraser className="w-3 h-3" />
                    <span>Clear</span>
                  </button>
                </div>
              </div>

              {/* Color Swatches */}
              <div className="flex flex-wrap items-center justify-center gap-1.5">
                {activeCrayonSolidHex &&
                  !PAD_SWATCHES.includes(activeCrayonSolidHex.toUpperCase()) && (
                    <button
                      type="button"
                      title="Active Crayon"
                      onClick={() => setBrushColor(activeCrayonSolidHex)}
                      className={`w-6 h-6 rounded-full border-2 cursor-pointer transition-transform ${
                        brushColor === activeCrayonSolidHex
                          ? 'border-[#C2410C] scale-110'
                          : 'border-black/15'
                      }`}
                      style={{background: activeCrayonSolidHex}}
                    />
                  )}
                {PAD_SWATCHES.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    aria-label={`Use color ${hex}`}
                    onClick={() => setBrushColor(hex)}
                    className={`w-6 h-6 rounded-full border-2 cursor-pointer transition-transform ${
                      brushColor === hex
                        ? 'border-[#C2410C] scale-110'
                        : 'border-black/15'
                    }`}
                    style={{background: hex}}
                  />
                ))}
              </div>

              {/* Brush Width + Badge Shape */}
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] pt-1">
                <label className="flex items-center gap-2 font-semibold text-[#4A4033]">
                  <span>Brush</span>
                  <input
                    type="range"
                    min={0.04}
                    max={0.22}
                    step={0.02}
                    value={brushWidth}
                    onChange={(e) => setBrushWidth(parseFloat(e.target.value))}
                    className="w-20 accent-[#C2410C] cursor-pointer"
                  />
                </label>

                <div className="inline-flex items-center gap-1 p-0.5 rounded-lg bg-[#EFE4DA] border border-[#DFCFC2]">
                  {BADGE_OPTIONS.filter((b) => b.id !== 'pill').map((b) => (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => setBadgeShape(b.id)}
                      className={`px-2 py-0.5 rounded-md text-[10.5px] font-semibold cursor-pointer ${
                        badgeShape === b.id
                          ? 'bg-white text-[#9A3412] shadow-2xs'
                          : 'text-[#5C5141] hover:text-[#1F1B16]'
                      }`}
                    >
                      {b.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : tab === 'text' ? (
            <div className="space-y-3">
              {/* Live Preview */}
              <div className="flex flex-col items-center">
                <div className="relative w-[220px] h-[160px] rounded-xl border-2 border-dashed border-[#D6C3B0] bg-[radial-gradient(#e5dac8_1px,transparent_1px)] [background-size:14px_14px] flex items-center justify-center shadow-inner overflow-hidden">
                  <svg viewBox="-1.05 -1.05 2.1 2.1" className="w-[156px] h-[156px]">
                    {textBadgePrim && textBadgePrim.kind === 'circle' && (
                      <circle
                        cx={textBadgePrim.cx}
                        cy={textBadgePrim.cy}
                        r={textBadgePrim.r}
                        fill={textBadgePrim.fill}
                        stroke={textBadgePrim.stroke}
                        strokeWidth={textBadgePrim.strokeWidth}
                      />
                    )}
                    {textBadgePrim && textBadgePrim.kind === 'path' && (
                      <path
                        d={textBadgePrim.d}
                        fill={textBadgePrim.fill}
                        stroke={textBadgePrim.stroke}
                        strokeWidth={textBadgePrim.strokeWidth}
                        strokeLinejoin="round"
                      />
                    )}
                    <text
                      x={0}
                      y={textBadgeShape === 'heart' ? -0.02 : 0.04}
                      textAnchor="middle"
                      dominantBaseline="central"
                      fontSize={fittedFontSize}
                      fontFamily={activeTextFont.family}
                      fontWeight={activeTextFont.weight}
                      fontStyle={activeTextFont.style ?? 'normal'}
                      fill={textColor}
                      stroke={textOutline ? textOutlineColor : 'none'}
                      strokeWidth={textOutline ? Math.max(0.055, fittedFontSize * 0.11) : 0}
                      strokeLinejoin="round"
                      strokeLinecap="round"
                      style={{paintOrder: 'stroke fill'}}
                    >
                      {trimmedText || 'HI!'}
                    </text>
                  </svg>
                </div>
              </div>

              {/* Text Input */}
              <label className="block">
                <span className="block text-[11px] font-semibold text-[#4A4033] mb-1">
                  Your Text (words, names, or numbers)
                </span>
                <input
                  type="text"
                  maxLength={24}
                  value={stickerText}
                  onChange={(e) => setStickerText(e.target.value)}
                  placeholder="e.g., YAY!, LOVE, #1"
                  className="w-full px-3 py-1.5 rounded-lg border border-[#D8C7B3] bg-white text-sm font-bold text-[#1F1B16] focus:outline-none focus:ring-2 focus:ring-[#C2410C]/40"
                />
              </label>

              {/* Quick Text Color Swatches + Custom Color Pickers */}
              <div className="space-y-2 p-2.5 rounded-xl bg-[#F6EDE0]/65 border border-[#E7D8C5]">
                <InlineColorPicker
                  label="Text"
                  value={textColor}
                  onChange={setTextColor}
                  presets={['#EF4444', '#F97316', '#FACC15', '#22C55E', '#3B82F6', '#EC4899']}
                />
                {activeCrayonSolidHex && (
                  <button
                    type="button"
                    onClick={() => setTextColor(activeCrayonSolidHex.toUpperCase())}
                    className="inline-flex items-center gap-1.5 text-[10.5px] font-semibold text-[#9A3412] hover:underline cursor-pointer"
                  >
                    <span
                      className="w-3 h-3 rounded-full border border-black/20"
                      style={{background: activeCrayonSolidHex}}
                    />
                    <span>Use active crayon color ({activeCrayonSolidHex.toUpperCase()})</span>
                  </button>
                )}
                {textOutline && (
                  <InlineColorPicker
                    label="Outline"
                    value={textOutlineColor}
                    onChange={setTextOutlineColor}
                    presets={['#2B221A', '#FFFFFF', '#FACC15', '#BE185D', '#0F766E', '#1D4ED8']}
                  />
                )}
                {textBadgeShape !== 'none' && (
                  <InlineColorPicker
                    label="Shape"
                    value={textBadgeColor}
                    onChange={setTextBadgeColor}
                    presets={['#FFF8EC', '#FEF08A', '#FCE7F3', '#E0F2FE', '#DCFCE7', '#EDE9FE']}
                  />
                )}
              </div>

              {/* Font Style + Outline */}
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                <div className="inline-flex items-center gap-1 p-0.5 rounded-lg bg-[#EFE4DA] border border-[#DFCFC2]">
                  {TEXT_FONT_OPTIONS.map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setTextFontId(f.id)}
                      className={`px-2 py-0.5 rounded-md text-[10.5px] font-semibold cursor-pointer ${
                        textFontId === f.id
                          ? 'bg-white text-[#9A3412] shadow-2xs'
                          : 'text-[#5C5141] hover:text-[#1F1B16]'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
                <label className="inline-flex items-center gap-1.5 font-semibold text-[#4A4033] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={textOutline}
                    onChange={(e) => setTextOutline(e.target.checked)}
                    className="accent-[#C2410C]"
                  />
                  <span>Outline</span>
                </label>
              </div>

              {/* Backdrop Shape */}
              <div className="flex flex-wrap items-center gap-2 text-[11px]">
                <span className="font-semibold text-[#4A4033]">Shape:</span>
                <div className="inline-flex flex-wrap items-center gap-1 p-0.5 rounded-lg bg-[#EFE4DA] border border-[#DFCFC2]">
                  {BADGE_OPTIONS.map((b) => (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => {
                        setTextBadgeShape(b.id);
                        if (b.id !== 'none') {
                          setTextBadgeColor(getDefaultBadgeFill(b.id));
                        }
                      }}
                      className={`px-2 py-0.5 rounded-md text-[10.5px] font-semibold cursor-pointer ${
                        textBadgeShape === b.id
                          ? 'bg-white text-[#9A3412] shadow-2xs'
                          : 'text-[#5C5141] hover:text-[#1F1B16]'
                      }`}
                    >
                      {b.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-2.5">
              <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  handlePickFile(e.dataTransfer.files?.[0]);
                }}
                onClick={() => fileInputRef.current?.click()}
                className="flex flex-col items-center justify-center h-[210px] rounded-xl border-2 border-dashed border-[#D6C3B0] bg-[radial-gradient(#e5dac8_1px,transparent_1px)] [background-size:14px_14px] hover:border-[#C2410C] transition-colors cursor-pointer overflow-hidden p-3"
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/svg+xml"
                  className="hidden"
                  onChange={(e) => handlePickFile(e.target.files?.[0])}
                />
                {uploadPreviewUrl ? (
                  <img
                    src={uploadPreviewUrl}
                    alt="Custom sticker preview"
                    className="max-h-full max-w-full object-contain drop-shadow-[0_2px_4px_rgba(0,0,0,0.22)]"
                  />
                ) : (
                  <div className="flex flex-col items-center gap-2 text-center text-[#5C5141]">
                    <Upload className="w-7 h-7 text-[#C2410C]" />
                    <span className="text-xs font-semibold">
                      Click or drop an image (PNG, JPG, WebP, SVG)
                    </span>
                    <span className="text-[10.5px] text-[#7D6E5C]">
                      Automatically sized for crisp die-cut stamping
                    </span>
                  </div>
                )}
              </div>

              {uploadError && (
                <p className="text-[11px] font-medium text-red-700">{uploadError}</p>
              )}

              <div className="flex flex-wrap items-center gap-3 text-[11px] font-semibold text-[#4A4033]">
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={trimWhiteBg}
                    disabled={cropCircle}
                    onChange={(e) => setTrimWhiteBg(e.target.checked)}
                    className="accent-[#C2410C]"
                  />
                  <span>Remove white background</span>
                </label>
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={cropCircle}
                    onChange={(e) => setCropCircle(e.target.checked)}
                    className="accent-[#C2410C]"
                  />
                  <span>Circle cutout</span>
                </label>
              </div>
            </div>
          )}

          {/* Sticker Name */}
          <label className="block">
            <span className="block text-[11px] font-semibold text-[#4A4033] mb-1">
              Sticker Name
            </span>
            <input
              type="text"
              maxLength={24}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., My Rainbow Cat"
              className="w-full px-3 py-1.5 rounded-lg border border-[#D8C7B3] bg-white text-xs text-[#1F1B16] focus:outline-none focus:ring-2 focus:ring-[#C2410C]/40"
            />
          </label>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2 px-4 py-3 bg-[#F6EDE0] border-t border-[#E7D8C5]">
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1.5 rounded-lg text-xs font-semibold text-[#4A4033] hover:bg-[#E7D8C5] cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={!canSave}
            onClick={() => void handleSave()}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold text-white bg-[#C2410C] hover:bg-[#9A3412] disabled:opacity-40 cursor-pointer"
          >
            <Check className="w-3.5 h-3.5" />
            <span>Save Sticker</span>
          </button>
        </div>
      </div>
    </div>
  );
};
