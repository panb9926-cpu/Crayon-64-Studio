import React, {useState} from 'react';
import {
  Check,
  Feather,
  FlipHorizontal2,
  Flower2,
  Gift,
  Hash,
  IceCreamCone,
  MousePointerClick,
  PartyPopper,
  PawPrint,
  Plus,
  RotateCcw,
  RotateCw,
  Shuffle,
  Smile,
  Snowflake,
  Sparkles,
  Stamp,
  Star,
  Sticker,
  Sun,
  Trash2,
  Trophy,
  Type,
  User,
  Wand2,
  X,
} from 'lucide-react';
import {
  getStickerStampById,
  STICKER_STAMP_LIBRARY,
  StickerPrimitive,
  StickerStampCategory,
  StickerStampItem,
  StickerStampToolConfig,
} from '../data/stickerStampLibrary';
import {
  getStickerColorwayById,
  STICKER_COLORWAYS,
} from '../utils/stickerStampEngine';
import {
  CustomStickerCreatorTab,
  CustomStickerModal,
} from './CustomStickerModal';

interface StickerStampPanelProps {
  open: boolean;
  config: StickerStampToolConfig;
  customStickers: StickerStampItem[];
  activeCrayonHex: string;
  activeCrayonName: string;
  /** Solid hex fallback for SVG strokes/fills when active crayon is multicolor */
  activeCrayonSolidHex: string;
  isPlayingAnimation: boolean;
  onChangeConfig: React.Dispatch<React.SetStateAction<StickerStampToolConfig>>;
  onAddCustomSticker: (item: StickerStampItem) => void;
  onDeleteCustomSticker: (id: string) => void;
  onStampCenter: () => void;
  placedStickerCount?: number;
  stickerSelectMode?: boolean;
  selectedPlacedStickerName?: string | null;
  selectedPlacedStickerRotation?: number;
  onToggleStickerSelectMode?: () => void;
  onRotateSelectedSticker?: (rotationDeg: number, commitHistory?: boolean) => void;
  onCommitSelectedSticker?: () => void;
  onDeleteSelectedSticker?: () => void;
  onClose: () => void;
}

export function renderStickerSvgPrimitives(
  item: StickerStampItem,
  mode: 'sticker' | 'wax-stamp',
  waxHex: string,
  waxStyle: 'fill' | 'outline' | 'both' = 'both'
): React.ReactNode {
  if (item.imageDataUrl) {
    return (
      <image
        href={item.imageDataUrl}
        x="-0.92"
        y="-0.92"
        width="1.84"
        height="1.84"
        preserveAspectRatio="xMidYMid meet"
        style={
          mode === 'wax-stamp'
            ? {opacity: 0.72, filter: 'grayscale(1) contrast(1.4)'}
            : undefined
        }
      />
    );
  }
  const renderPrim = (prim: StickerPrimitive, idx: number) => {
    if (mode === 'wax-stamp') {
      if (!prim.inWaxMask && !prim.isWaxDetail && !prim.waxCutout) return null;
      const showSolidFill =
        waxStyle !== 'outline' && prim.inWaxMask && Boolean(prim.fill);
      const isCarved = waxStyle !== 'outline' && (prim.waxCutout || (prim.isWaxDetail && !prim.inWaxMask));
      const fillVal = isCarved
        ? prim.waxCutout
          ? '#FCF9F2'
          : 'none'
        : showSolidFill
          ? waxHex
          : 'none';
      const strokeVal = isCarved
        ? '#FCF9F2'
        : prim.stroke || (waxStyle === 'outline' && prim.inWaxMask)
          ? waxHex
          : 'none';
      const strokeW = prim.strokeWidth
        ? Math.max(prim.strokeWidth, 0.048)
        : waxStyle === 'outline' && prim.inWaxMask
          ? 0.056
          : 0;
      const common = {
        fill: fillVal,
        fillOpacity: showSolidFill ? 0.88 : 1,
        stroke: strokeVal,
        strokeWidth: strokeVal === 'none' ? 0 : strokeW,
        strokeLinecap: 'round' as const,
        strokeLinejoin: 'round' as const,
      };
      if (prim.kind === 'text') {
        return (
          <text
            key={idx}
            x={prim.x}
            y={prim.y}
            textAnchor="middle"
            dominantBaseline="central"
            fontSize={prim.fontSize}
            fontFamily={
              prim.fontFamily ??
              '"Fredoka", "Nunito", "Arial Rounded MT Bold", "Trebuchet MS", system-ui, sans-serif'
            }
            fontWeight={prim.fontWeight ?? 900}
            fontStyle={prim.fontStyle ?? 'normal'}
            fill={fillVal}
            fillOpacity={showSolidFill ? 0.88 : 1}
            stroke={strokeVal}
            strokeWidth={strokeVal === 'none' ? 0 : strokeW}
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{paintOrder: 'stroke fill'}}
          >
            {prim.text}
          </text>
        );
      }
      if (prim.kind === 'path') return <path key={idx} d={prim.d} {...common} />;
      if (prim.kind === 'circle')
        return <circle key={idx} cx={prim.cx} cy={prim.cy} r={prim.r} {...common} />;
      return (
        <ellipse
          key={idx}
          cx={prim.cx}
          cy={prim.cy}
          rx={prim.rx}
          ry={prim.ry}
          transform={
            prim.rotDeg ? `rotate(${prim.rotDeg} ${prim.cx} ${prim.cy})` : undefined
          }
          {...common}
        />
      );
    }

    if (prim.kind === 'text') {
      return (
        <text
          key={idx}
          x={prim.x}
          y={prim.y}
          textAnchor="middle"
          dominantBaseline="central"
          fontSize={prim.fontSize}
          fontFamily={
            prim.fontFamily ??
            '"Fredoka", "Nunito", "Arial Rounded MT Bold", "Trebuchet MS", system-ui, sans-serif'
          }
          fontWeight={prim.fontWeight ?? 900}
          fontStyle={prim.fontStyle ?? 'normal'}
          fill={prim.fill ?? 'none'}
          stroke={prim.stroke ?? 'none'}
          strokeWidth={prim.strokeWidth ?? 0}
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity={prim.opacity ?? 1}
          style={{paintOrder: 'stroke fill'}}
        >
          {prim.text}
        </text>
      );
    }

    const common = {
      fill: prim.fill ?? 'none',
      stroke: prim.stroke ?? 'none',
      strokeWidth: prim.strokeWidth ?? 0,
      strokeLinecap: (prim.kind === 'path' && prim.lineCap) || 'round',
      strokeLinejoin: (prim.kind === 'path' && prim.lineJoin) || 'round',
      opacity: prim.opacity ?? 1,
    };
    if (prim.kind === 'path') return <path key={idx} d={prim.d} {...common} />;
    if (prim.kind === 'circle')
      return <circle key={idx} cx={prim.cx} cy={prim.cy} r={prim.r} {...common} />;
    return (
      <ellipse
        key={idx}
        cx={prim.cx}
        cy={prim.cy}
        rx={prim.rx}
        ry={prim.ry}
        transform={
          prim.rotDeg ? `rotate(${prim.rotDeg} ${prim.cx} ${prim.cy})` : undefined
        }
        {...common}
      />
    );
  };

  return item.layers.map((prim, idx) => renderPrim(prim, idx));
}

export const StickerStampPanel: React.FC<StickerStampPanelProps> = ({
  open,
  config,
  customStickers,
  activeCrayonHex,
  activeCrayonName,
  activeCrayonSolidHex,
  isPlayingAnimation,
  onChangeConfig,
  onAddCustomSticker,
  onDeleteCustomSticker,
  onStampCenter,
  placedStickerCount = 0,
  stickerSelectMode = false,
  selectedPlacedStickerName = null,
  selectedPlacedStickerRotation = 0,
  onToggleStickerSelectMode,
  onRotateSelectedSticker,
  onCommitSelectedSticker,
  onDeleteSelectedSticker,
  onClose,
}) => {
  const [categoryFilter, setCategoryFilter] = useState<'all' | StickerStampCategory>('all');
  const [creatorOpen, setCreatorOpen] = useState<boolean>(false);
  const [creatorInitialTab, setCreatorInitialTab] =
    useState<CustomStickerCreatorTab>('draw');

  if (!open) return null;

  const allItems = [...customStickers, ...STICKER_STAMP_LIBRARY];
  const selectedItem = getStickerStampById(config.itemId);
  const activeColorway = getStickerColorwayById(config.colorwayId);
  const filteredItems =
    categoryFilter === 'all'
      ? allItems
      : categoryFilter === 'custom'
        ? customStickers
        : STICKER_STAMP_LIBRARY.filter((i) => i.category === categoryFilter);

  const tabs: Array<{
    id: 'all' | StickerStampCategory;
    label: string;
    icon: React.ReactNode;
    count: number;
  }> = [
    {
      id: 'all',
      label: 'All',
      icon: <Sparkles className="w-3 h-3" />,
      count: allItems.length,
    },
    {
      id: 'custom',
      label: 'Custom',
      icon: <User className="w-3 h-3" />,
      count: customStickers.length,
    },
    {
      id: 'letters',
      label: 'Letters',
      icon: <Type className="w-3 h-3" />,
      count: STICKER_STAMP_LIBRARY.filter((i) => i.category === 'letters').length,
    },
    {
      id: 'numbers',
      label: 'Numbers',
      icon: <Hash className="w-3 h-3" />,
      count: STICKER_STAMP_LIBRARY.filter((i) => i.category === 'numbers').length,
    },
    {
      id: 'animals',
      label: 'Animals',
      icon: <PawPrint className="w-3 h-3" />,
      count: STICKER_STAMP_LIBRARY.filter((i) => i.category === 'animals').length,
    },
    {
      id: 'stars',
      label: 'Stars',
      icon: <Star className="w-3 h-3" />,
      count: STICKER_STAMP_LIBRARY.filter((i) => i.category === 'stars').length,
    },
    {
      id: 'flowers',
      label: 'Flowers',
      icon: <Flower2 className="w-3 h-3" />,
      count: STICKER_STAMP_LIBRARY.filter((i) => i.category === 'flowers').length,
    },
    {
      id: 'treats',
      label: 'Treats',
      icon: <IceCreamCone className="w-3 h-3" />,
      count: STICKER_STAMP_LIBRARY.filter((i) => i.category === 'treats').length,
    },
    {
      id: 'sky',
      label: 'Sky',
      icon: <Sun className="w-3 h-3" />,
      count: STICKER_STAMP_LIBRARY.filter((i) => i.category === 'sky').length,
    },
    {
      id: 'magic',
      label: 'Magic',
      icon: <Wand2 className="w-3 h-3" />,
      count: STICKER_STAMP_LIBRARY.filter((i) => i.category === 'magic').length,
    },
    {
      id: 'anime',
      label: 'Anime',
      icon: <Smile className="w-3 h-3" />,
      count: STICKER_STAMP_LIBRARY.filter((i) => i.category === 'anime').length,
    },
    {
      id: 'sports',
      label: 'Sports',
      icon: <Trophy className="w-3 h-3" />,
      count: STICKER_STAMP_LIBRARY.filter((i) => i.category === 'sports').length,
    },
    {
      id: 'fun',
      label: 'Fun',
      icon: <PartyPopper className="w-3 h-3" />,
      count: STICKER_STAMP_LIBRARY.filter((i) => i.category === 'fun').length,
    },
    {
      id: 'winter',
      label: 'Winter',
      icon: <Snowflake className="w-3 h-3" />,
      count: STICKER_STAMP_LIBRARY.filter((i) => i.category === 'winter').length,
    },
    {
      id: 'fairy',
      label: 'Fairies',
      icon: <Feather className="w-3 h-3" />,
      count: STICKER_STAMP_LIBRARY.filter((i) => i.category === 'fairy').length,
    },
    {
      id: 'holidays',
      label: 'Holidays',
      icon: <Gift className="w-3 h-3" />,
      count: STICKER_STAMP_LIBRARY.filter((i) => i.category === 'holidays').length,
    },
  ];

  return (
    <div
      role="region"
      aria-label="Sticker and Wax Stamp Library"
      className="w-full max-w-[1440px] mb-2.5 px-3.5 py-2.5 rounded-xl bg-[#FCF9F2]/96 border border-[#E2C8B6] shadow-[0_10px_24px_-12px_rgba(88,36,12,0.22)] backdrop-blur-[2px] text-[#1F1B16]"
    >
      {/* Top Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 mb-2 border-b border-[#EFE2D8]">
        <div className="flex flex-wrap items-center gap-2 min-w-0">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#9A3412]">
            <Sticker className="w-4 h-4 text-[#C2410C]" />
            <span>Stickers & Wax Stamps</span>
          </div>

          <button
            type="button"
            aria-pressed={config.enabled}
            onClick={() =>
              onChangeConfig((prev) => ({...prev, enabled: !prev.enabled}))
            }
            className={`px-2 py-0.5 rounded-md text-[11px] font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
              config.enabled
                ? 'bg-[#C2410C] text-white border-[#C2410C]'
                : 'bg-white text-[#4A4033] border-[#D6CCB9] hover:bg-[#F5EFE2]'
            }`}
          >
            {config.enabled ? 'Active (S)' : 'Paused · Drawing Wax'}
          </button>

          {/* Mode Toggle: Sticker vs Wax Stamp */}
          <div
            role="radiogroup"
            aria-label="Stamp medium"
            className="inline-flex items-center rounded-lg bg-[#EFE4DA] p-0.5 border border-[#DFCFC2]"
          >
            <button
              type="button"
              role="radio"
              aria-checked={config.mode === 'sticker'}
              onClick={() =>
                onChangeConfig((prev) => ({
                  ...prev,
                  enabled: true,
                  mode: 'sticker',
                }))
              }
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                config.mode === 'sticker'
                  ? 'bg-white text-[#9A3412] shadow-2xs'
                  : 'text-[#5C5141] hover:text-[#1F1B16]'
              }`}
            >
              <Sticker className="w-3 h-3" />
              <span>Color Sticker</span>
            </button>
            <button
              type="button"
              role="radio"
              aria-checked={config.mode === 'wax-stamp'}
              onClick={() =>
                onChangeConfig((prev) => ({
                  ...prev,
                  enabled: true,
                  mode: 'wax-stamp',
                }))
              }
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                config.mode === 'wax-stamp'
                  ? 'bg-white text-[#9A3412] shadow-2xs'
                  : 'text-[#5C5141] hover:text-[#1F1B16]'
              }`}
            >
              <Stamp className="w-3 h-3" />
              <span>Wax Stamp</span>
            </button>
          </div>

          {config.mode === 'wax-stamp' && (
            <div className="inline-flex items-center gap-1.5 text-[11px] text-[#5C5141]">
              <span
                className="w-3 h-3 rounded-full border border-black/20 shrink-0"
                style={{background: activeCrayonHex}}
              />
              <span className="truncate max-w-[120px]">{activeCrayonName}</span>
            </div>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              setCreatorInitialTab('text');
              setCreatorOpen(true);
            }}
            title="Create a custom word or text sticker"
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold text-[#9A3412] bg-[#FFF4EB] hover:bg-[#FFE8D6] border border-[#E7BCA0] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Type className="w-3 h-3" />
            <span>Text Sticker</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setCreatorInitialTab('draw');
              setCreatorOpen(true);
            }}
            title="Draw or upload your own custom sticker"
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold text-[#9A3412] bg-[#FFE8D6] hover:bg-[#FDD8BC] border border-[#E7BCA0] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-3 h-3" />
            <span>Custom Sticker</span>
          </button>
          {placedStickerCount > 0 && onToggleStickerSelectMode && (
            <button
              type="button"
              aria-pressed={stickerSelectMode}
              onClick={onToggleStickerSelectMode}
              title="Click any placed sticker on the canvas to spin or move it"
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                stickerSelectMode
                  ? 'bg-[#9A3412] text-white border-[#7C2D12]'
                  : 'bg-white text-[#9A3412] border-[#E7BCA0] hover:bg-[#FFF3EB]'
              }`}
            >
              <MousePointerClick className="w-3 h-3" />
              <span>
                {stickerSelectMode ? 'Spinning Placed' : `Spin Placed (${placedStickerCount})`}
              </span>
            </button>
          )}
          <button
            type="button"
            disabled={isPlayingAnimation}
            onClick={onStampCenter}
            title={`Stamp ${selectedItem.name} in the center of the sheet`}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold text-white bg-[#C2410C] hover:bg-[#9A3412] disabled:opacity-40 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Stamp className="w-3 h-3" />
            <span>Stamp Center</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Sticker and Wax Stamp library"
            className="p-1 rounded-md text-[#5C5141] hover:bg-[#EFE2D8] transition-colors cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Live Selected Placed-Sticker Rotation Control Strip */}
      {selectedPlacedStickerName && onRotateSelectedSticker && (
        <div
          role="region"
          aria-label="Selected placed sticker rotation"
          className="flex flex-wrap items-center justify-between gap-2 px-3 py-1.5 mb-2.5 rounded-lg bg-[#FFF3EB] border border-[#E7BCA0] text-[11px]"
        >
          <div className="inline-flex items-center gap-1.5 font-bold text-[#9A3412] min-w-0">
            <RotateCw className="w-3.5 h-3.5 text-[#C2410C] shrink-0" />
            <span className="truncate">
              Placed: <span className="text-[#7C2D12]">{selectedPlacedStickerName}</span>
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label className="flex items-center gap-2 font-semibold text-[#4A4033] whitespace-nowrap">
              <span>Rotation</span>
              <input
                type="range"
                min={-180}
                max={180}
                step={1}
                value={selectedPlacedStickerRotation}
                onChange={(e) =>
                  onRotateSelectedSticker(parseInt(e.target.value, 10), false)
                }
                onPointerUp={(e) =>
                  onRotateSelectedSticker(
                    parseInt((e.target as HTMLInputElement).value, 10),
                    true
                  )
                }
                className="w-28 sm:w-40 accent-[#C2410C] cursor-pointer"
              />
              <span className="w-10 text-right font-mono tabular-nums font-bold text-[#9A3412]">
                {selectedPlacedStickerRotation}°
              </span>
            </label>

            <div className="inline-flex items-center gap-1">
              <button
                type="button"
                title="Rotate counter-clockwise 45°"
                onClick={() =>
                  onRotateSelectedSticker(selectedPlacedStickerRotation - 45, true)
                }
                className="px-1.5 py-0.5 rounded-md bg-white border border-[#E2C8B6] font-semibold text-[#4A4033] hover:bg-[#FCE8DA] cursor-pointer"
              >
                -45°
              </button>
              <button
                type="button"
                title="Reset rotation to 0°"
                onClick={() => onRotateSelectedSticker(0, true)}
                className="p-1 rounded-md bg-white border border-[#E2C8B6] text-[#4A4033] hover:bg-[#FCE8DA] cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
              </button>
              <button
                type="button"
                title="Rotate clockwise 45°"
                onClick={() =>
                  onRotateSelectedSticker(selectedPlacedStickerRotation + 45, true)
                }
                className="px-1.5 py-0.5 rounded-md bg-white border border-[#E2C8B6] font-semibold text-[#4A4033] hover:bg-[#FCE8DA] cursor-pointer"
              >
                +45°
              </button>
              {onDeleteSelectedSticker && (
                <button
                  type="button"
                  title="Delete selected placed sticker"
                  onClick={onDeleteSelectedSticker}
                  className="p-1 rounded-md bg-white border border-[#E2C8B6] text-[#9A3412] hover:bg-red-50 hover:text-red-700 hover:border-red-200 cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              )}
              {onCommitSelectedSticker && (
                <button
                  type="button"
                  onClick={onCommitSelectedSticker}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#C2410C] text-white font-semibold hover:bg-[#9A3412] cursor-pointer"
                >
                  <Check className="w-3 h-3" />
                  <span>Done</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Category Tabs + Mode Options */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
        <div
          role="tablist"
          aria-label="Sticker and stamp categories"
          className="inline-flex flex-wrap items-center gap-1 p-0.5 rounded-lg bg-[#EFE4DA] border border-[#DFCFC2]"
        >
          {tabs.map((tab) => {
            const active = categoryFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setCategoryFilter(tab.id)}
                className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-white text-[#9A3412] shadow-2xs ring-1 ring-black/5'
                    : 'text-[#5C5141] hover:text-[#1F1B16]'
                }`}
              >
                {tab.icon}
                <span>
                  {tab.label} · {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Fun Colorways (Sticker mode) OR Style Toggle (Wax Stamp mode) */}
        <div className="flex flex-wrap items-center gap-2">
          {config.mode === 'sticker' ? (
            <div className="flex flex-wrap items-center gap-1">
              <span className="text-[10.5px] font-semibold text-[#6B5F4E] mr-0.5">
                Palette:
              </span>
              {STICKER_COLORWAYS.map((cw) => {
                const active = config.colorwayId === cw.id;
                return (
                  <button
                    key={cw.id}
                    type="button"
                    title={`${cw.label} sticker colors`}
                    aria-pressed={active}
                    onClick={() =>
                      onChangeConfig((prev) => ({
                        ...prev,
                        enabled: true,
                        colorwayId: cw.id,
                      }))
                    }
                    className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10.5px] font-semibold border transition-all cursor-pointer whitespace-nowrap ${
                      active
                        ? 'border-[#C2410C] bg-[#FFF4ED] text-[#9A3412] ring-1 ring-[#C2410C]/40'
                        : 'border-[#DFCFC2] bg-white/80 text-[#5C5141] hover:bg-white'
                    }`}
                  >
                    <span
                      className="w-2.5 h-2.5 rounded-full border border-black/15 shrink-0"
                      style={{background: cw.swatch}}
                    />
                    <span>{cw.label}</span>
                  </button>
                );
              })}
            </div>
          ) : (
            <div
              role="group"
              aria-label="Wax stamp style"
              className="inline-flex items-center gap-0.5 p-0.5 rounded-lg bg-[#EFE4DA] border border-[#DFCFC2]"
            >
              {(
                [
                  {id: 'fill', label: 'Solid Wax'},
                  {id: 'outline', label: 'Inked Line'},
                  {id: 'both', label: 'Bold Both'},
                ] as const
              ).map((opt) => {
                const active = config.waxStyle === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() =>
                      onChangeConfig((prev) => ({...prev, waxStyle: opt.id}))
                    }
                    className={`px-2 py-0.5 rounded-md text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-white text-[#9A3412] shadow-2xs'
                        : 'text-[#5C5141] hover:text-[#1F1B16]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Size, Tilt, Flip, Scatter & Border Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-2.5 text-[11px]">
        <div className="flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-1.5 font-semibold text-[#4A4033] whitespace-nowrap">
            <span>Size</span>
            <input
              type="range"
              min={40}
              max={260}
              step={4}
              value={config.radius}
              onChange={(e) =>
                onChangeConfig((prev) => ({
                  ...prev,
                  radius: parseInt(e.target.value, 10),
                }))
              }
              className="w-20 accent-[#C2410C] cursor-pointer"
            />
            <span className="w-7 text-right font-mono tabular-nums text-[#9A3412]">
              {Math.round(config.radius)}
            </span>
          </label>

          <label className="flex items-center gap-1.5 font-semibold text-[#4A4033] whitespace-nowrap">
            <span>Tilt</span>
            <input
              type="range"
              min={-180}
              max={180}
              step={5}
              value={config.rotationDeg}
              onChange={(e) =>
                onChangeConfig((prev) => ({
                  ...prev,
                  rotationDeg: parseInt(e.target.value, 10),
                }))
              }
              className="w-20 accent-[#C2410C] cursor-pointer"
            />
            <span className="w-8 text-right font-mono tabular-nums text-[#9A3412]">
              {Math.round(config.rotationDeg)}°
            </span>
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            aria-pressed={config.flipX}
            onClick={() =>
              onChangeConfig((prev) => ({...prev, flipX: !prev.flipX}))
            }
            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border font-semibold transition-colors cursor-pointer ${
              config.flipX
                ? 'bg-[#C2410C] text-white border-[#C2410C]'
                : 'bg-white text-[#4A4033] border-[#DFCFC2] hover:bg-[#F5EFE2]'
            }`}
          >
            <FlipHorizontal2 className="w-3 h-3" />
            <span>Flip</span>
          </button>

          <button
            type="button"
            aria-pressed={config.playfulScatter}
            onClick={() =>
              onChangeConfig((prev) => ({
                ...prev,
                playfulScatter: !prev.playfulScatter,
              }))
            }
            title="Slightly vary tilt and size on each stamp click for a playful collage"
            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border font-semibold transition-colors cursor-pointer ${
              config.playfulScatter
                ? 'bg-[#C2410C] text-white border-[#C2410C]'
                : 'bg-white text-[#4A4033] border-[#DFCFC2] hover:bg-[#F5EFE2]'
            }`}
          >
            <Shuffle className="w-3 h-3" />
            <span>Scatter</span>
          </button>

          {config.mode === 'sticker' && (
            <>
              <button
                type="button"
                aria-pressed={config.dieCutBorder}
                onClick={() =>
                  onChangeConfig((prev) => ({
                    ...prev,
                    dieCutBorder: !prev.dieCutBorder,
                  }))
                }
                className={`px-2 py-0.5 rounded-md border font-semibold transition-colors cursor-pointer ${
                  config.dieCutBorder
                    ? 'bg-[#C2410C] text-white border-[#C2410C]'
                    : 'bg-white text-[#4A4033] border-[#DFCFC2] hover:bg-[#F5EFE2]'
                }`}
              >
                Border
              </button>
              <button
                type="button"
                aria-pressed={config.paperBlend}
                onClick={() =>
                  onChangeConfig((prev) => ({
                    ...prev,
                    paperBlend: !prev.paperBlend,
                  }))
                }
                title="Blend subtle paper grain texture onto the sticker surface"
                className={`px-2 py-0.5 rounded-md border font-semibold transition-colors cursor-pointer ${
                  config.paperBlend
                    ? 'bg-[#C2410C] text-white border-[#C2410C]'
                    : 'bg-white text-[#4A4033] border-[#DFCFC2] hover:bg-[#F5EFE2]'
                }`}
              >
                Paper Grain
              </button>
            </>
          )}
        </div>
      </div>

      {/* Visual Library Grid */}
      {categoryFilter === 'custom' && customStickers.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-2 py-6 px-4 rounded-xl border-2 border-dashed border-[#DFCFC2] bg-[#F8F3E8]/70 text-center">
          <p className="text-xs font-semibold text-[#5C5141]">
            No custom stickers yet — draw your own or upload any image!
          </p>
          <button
            type="button"
            onClick={() => setCreatorOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-white bg-[#C2410C] hover:bg-[#9A3412] cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Create Custom Sticker</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-5 sm:grid-cols-7 md:grid-cols-9 gap-1.5 max-h-52 overflow-y-auto pr-1">
          {filteredItems.map((item) => {
            const selected = item.id === config.itemId && config.enabled;
            return (
              <div key={item.id} className="group relative">
                <button
                  type="button"
                  onClick={() =>
                    onChangeConfig((prev) => ({
                      ...prev,
                      enabled: true,
                      itemId: item.id,
                    }))
                  }
                  className={`w-full flex flex-col items-center justify-center gap-1 p-1.5 rounded-lg border text-center transition-all cursor-pointer ${
                    selected
                      ? 'bg-[#FFF3EB] border-[#C2410C] ring-1 ring-[#C2410C]'
                      : 'bg-[#F8F3E8] border-[#DFD2C0] hover:bg-[#F1E8D8] hover:border-[#C8B59C]'
                  }`}
                >
                  {selected && (
                    <span
                      aria-hidden="true"
                      className="absolute top-1 right-1 text-[#C2410C]"
                    >
                      <Check className="w-2.5 h-2.5" />
                    </span>
                  )}
                  <svg
                    width="42"
                    height="42"
                    viewBox="-1.05 -1.05 2.1 2.1"
                    className="shrink-0 transition-transform group-hover:scale-105"
                    style={{
                      filter:
                        config.mode === 'sticker' && activeColorway.canvasFilter !== 'none'
                          ? activeColorway.canvasFilter
                          : undefined,
                    }}
                    aria-hidden="true"
                  >
                    {renderStickerSvgPrimitives(
                      item,
                      config.mode,
                      activeCrayonSolidHex,
                      config.waxStyle
                    )}
                  </svg>
                  <span className="text-[10px] font-semibold text-[#332B21] leading-tight truncate w-full">
                    {item.name}
                  </span>
                </button>
                {item.isCustom && (
                  <button
                    type="button"
                    aria-label={`Delete ${item.name}`}
                    title={`Delete ${item.name}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteCustomSticker(item.id);
                    }}
                    className="absolute -top-1 -left-1 w-4 h-4 rounded-full bg-white border border-[#D8C7B3] text-[#9A3412] flex items-center justify-center opacity-0 group-hover:opacity-100 focus:opacity-100 hover:bg-red-50 hover:text-red-700 transition-opacity cursor-pointer shadow-2xs"
                  >
                    <Trash2 className="w-2.5 h-2.5" />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}

      <p className="mt-2 text-[10.5px] text-[#6B5F4E]">
        {config.mode === 'sticker'
          ? `Click anywhere on the paper sheet to press a die-cut ${selectedItem.name} sticker (${activeColorway.label} palette).`
          : `Click anywhere on the textured paper to press a ${selectedItem.name} wax stamp in ${activeCrayonName}.`}
      </p>

      <CustomStickerModal
        open={creatorOpen}
        initialTab={creatorInitialTab}
        activeCrayonSolidHex={activeCrayonSolidHex}
        onSave={(item) => {
          onAddCustomSticker(item);
          setCategoryFilter('custom');
        }}
        onClose={() => setCreatorOpen(false)}
      />
    </div>
  );
};
