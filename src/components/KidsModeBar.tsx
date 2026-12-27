import React from 'react';
import {
  BookOpen,
  Cloudy,
  Download,
  FilePlus2,
  Flower2,
  Heart,
  LogOut,
  PaintBucket,
  Pencil,
  Printer,
  Rainbow,
  Redo2,
  Sparkles,
  Star,
  Sticker,
  Undo2,
  Volume2,
  VolumeX,
  Wind,
} from 'lucide-react';
import {PAPER_STOCKS, PaperStockId} from '../data/crayons64';
import type {FunBrushMode} from '../utils/funTools';

export type KidsActiveTool =
  | 'crayon'
  | 'fill'
  | 'stickers'
  | 'stars'
  | 'bubbles'
  | 'hearts'
  | 'fairy-dust'
  | 'rainbow-ribbon'
  | 'flower-petals';

interface KidsModeBarProps {
  activeTool: KidsActiveTool;
  onSelectTool: (tool: KidsActiveTool) => void;
  onOpenColoringPages: () => void;
  hasColoringPage: boolean;
  canUndo: boolean;
  canRedo: boolean;
  hasStrokes: boolean;
  hasCrumbs: boolean;
  hasWash: boolean;
  onUndo: () => void;
  onRedo: () => void;
  onBrushCrumbs: () => void;
  onNewPage: () => void;
  onSavePicture: () => void;
  onPrintArtwork: () => void;
  paperStockId: PaperStockId;
  onSelectPaperStock: (id: PaperStockId) => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onExitKidsMode: () => void;
  exportBusy?: boolean;
}

const KIDS_PAPER_IDS: PaperStockId[] = [
  'white',
  'cream',
  'sunshine',
  'sky',
  'chalkboard-green',
  'black',
];

const KIDS_TOOL_BUTTONS: {
  id: KidsActiveTool;
  label: string;
  activeClass: string;
  iconColor: string;
  Icon: React.ComponentType<{className?: string}>;
}[] = [
  {
    id: 'crayon',
    label: 'Crayon',
    activeClass: 'bg-[#007A33] text-white border-[#005924]',
    iconColor: 'text-[#007A33]',
    Icon: Pencil,
  },
  {
    id: 'fill',
    label: 'Fill',
    activeClass: 'bg-[#0F766E] text-white border-[#0A534D]',
    iconColor: 'text-[#0F766E]',
    Icon: PaintBucket,
  },
  {
    id: 'stickers',
    label: 'Stickers',
    activeClass: 'bg-[#EA580C] text-white border-[#C2410C]',
    iconColor: 'text-[#EA580C]',
    Icon: Sticker,
  },
  {
    id: 'stars',
    label: 'Stars',
    activeClass: 'bg-[#EAB308] text-[#1F1B16] border-[#CA8A04]',
    iconColor: 'text-[#CA8A04]',
    Icon: Star,
  },
  {
    id: 'bubbles',
    label: 'Bubbles',
    activeClass: 'bg-[#0284C7] text-white border-[#0369A1]',
    iconColor: 'text-[#0284C7]',
    Icon: Cloudy,
  },
  {
    id: 'hearts',
    label: 'Hearts',
    activeClass: 'bg-[#EC4899] text-white border-[#BE185D]',
    iconColor: 'text-[#EC4899]',
    Icon: Heart,
  },
  {
    id: 'fairy-dust',
    label: 'Sparkle',
    activeClass: 'bg-[#7C3AED] text-white border-[#5B21B6]',
    iconColor: 'text-[#7C3AED]',
    Icon: Sparkles,
  },
  {
    id: 'rainbow-ribbon',
    label: 'Rainbow',
    activeClass: 'bg-[#DC2626] text-white border-[#991B1B]',
    iconColor: 'text-[#DC2626]',
    Icon: Rainbow,
  },
  {
    id: 'flower-petals',
    label: 'Flowers',
    activeClass: 'bg-[#DB2777] text-white border-[#9D174D]',
    iconColor: 'text-[#DB2777]',
    Icon: Flower2,
  },
];

export function funBrushFromKidsTool(tool: KidsActiveTool): FunBrushMode {
  if (
    tool === 'stars' ||
    tool === 'bubbles' ||
    tool === 'hearts' ||
    tool === 'fairy-dust' ||
    tool === 'rainbow-ribbon' ||
    tool === 'flower-petals'
  ) {
    return tool;
  }
  return 'crayon';
}

export const KidsModeBar: React.FC<KidsModeBarProps> = ({
  activeTool,
  onSelectTool,
  onOpenColoringPages,
  hasColoringPage,
  canUndo,
  canRedo,
  hasStrokes,
  hasCrumbs,
  hasWash,
  onUndo,
  onRedo,
  onBrushCrumbs,
  onNewPage,
  onSavePicture,
  onPrintArtwork,
  paperStockId,
  onSelectPaperStock,
  soundEnabled,
  onToggleSound,
  onExitKidsMode,
  exportBusy = false,
}) => {
  return (
    <div className="max-w-[1860px] mx-auto px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-2.5">
      {/* Left: Friendly Kids Tools + Coloring Book */}
      <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
        <div className="flex items-center gap-2 pr-2 mr-1 border-r border-[#D6CCB9]">
          <span className="font-display text-base sm:text-lg font-extrabold text-[#007A33] whitespace-nowrap">
            Kids Studio
          </span>
        </div>

        <div
          role="group"
          aria-label="Kids drawing tools"
          className="flex flex-wrap items-center gap-1.5"
        >
          {KIDS_TOOL_BUTTONS.map(({id, label, activeClass, iconColor, Icon}) => {
            const active = activeTool === id;
            return (
              <button
                key={id}
                type="button"
                aria-pressed={active}
                onClick={() => onSelectTool(id)}
                className={`inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-2xl border-2 text-xs sm:text-sm font-extrabold transition-all cursor-pointer whitespace-nowrap shrink-0 active:scale-95 ${
                  active
                    ? `${activeClass} shadow-sm`
                    : 'bg-[#FFFDF7] border-[#DDD2BE] text-[#2E271E] hover:bg-[#EFE7D6]'
                }`}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 ${active ? 'text-current' : iconColor}`}
                />
                <span>{label}</span>
              </button>
            );
          })}

          <button
            type="button"
            aria-pressed={hasColoringPage}
            onClick={onOpenColoringPages}
            className={`inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-2xl border-2 text-xs sm:text-sm font-extrabold transition-all cursor-pointer whitespace-nowrap shrink-0 active:scale-95 ${
              hasColoringPage
                ? 'bg-[#16A34A] text-white border-[#15803D] shadow-sm'
                : 'bg-[#FFFDF7] border-[#DDD2BE] text-[#2E271E] hover:bg-[#EFE7D6]'
            }`}
          >
            <BookOpen
              className={`w-4 h-4 shrink-0 ${
                hasColoringPage ? 'text-white' : 'text-[#16A34A]'
              }`}
            />
            <span>Coloring Book</span>
          </button>
        </div>
      </div>

      {/* Right: Paper Swatches + Big Undo/Redo/Save/Print/Exit */}
      <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
        <div
          role="radiogroup"
          aria-label="Kids paper colors"
          className="hidden md:flex items-center gap-1.5 px-2.5 py-1.5 rounded-2xl bg-[#EAE2D3] border border-[#D4C9B4]"
        >
          {KIDS_PAPER_IDS.map((id) => {
            const stock = PAPER_STOCKS.find((s) => s.id === id);
            if (!stock) return null;
            const active = stock.id === paperStockId;
            return (
              <button
                key={stock.id}
                type="button"
                role="radio"
                aria-checked={active}
                title={stock.label}
                aria-label={stock.label}
                onClick={() => onSelectPaperStock(stock.id)}
                className={`w-7 h-7 rounded-full border-2 transition-transform cursor-pointer ${
                  active
                    ? 'scale-110 ring-2 ring-[#007A33] ring-offset-1 border-black/40'
                    : 'border-black/25 hover:scale-105'
                }`}
                style={{backgroundColor: stock.baseHex}}
              />
            );
          })}
        </div>

        <button
          type="button"
          onClick={onUndo}
          disabled={!canUndo}
          title="Undo"
          aria-label="Undo"
          className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-2xl bg-[#FFFDF7] hover:bg-[#EFE7D6] border-2 border-[#DDD2BE] text-xs sm:text-sm font-extrabold text-[#2E271E] disabled:opacity-35 disabled:pointer-events-none transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <Undo2 className="w-4 h-4 text-[#007A33]" />
          <span>Undo</span>
        </button>

        <button
          type="button"
          onClick={onRedo}
          disabled={!canRedo}
          title="Redo"
          aria-label="Redo"
          className="inline-flex items-center gap-1.5 min-h-[44px] px-3 py-2 rounded-2xl bg-[#FFFDF7] hover:bg-[#EFE7D6] border-2 border-[#DDD2BE] text-xs sm:text-sm font-extrabold text-[#2E271E] disabled:opacity-35 disabled:pointer-events-none transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <Redo2 className="w-4 h-4 text-[#007A33]" />
        </button>

        {hasCrumbs && (
          <button
            type="button"
            onClick={onBrushCrumbs}
            title="Sweep wax crumbs"
            className="inline-flex items-center gap-1.5 min-h-[44px] px-3 py-2 rounded-2xl bg-[#FFFDF7] hover:bg-[#EFE7D6] border-2 border-[#DDD2BE] text-xs font-extrabold text-[#2E271E] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Wind className="w-4 h-4 text-[#D97706]" />
            <span>Sweep</span>
          </button>
        )}

        <button
          type="button"
          onClick={onNewPage}
          disabled={!hasStrokes && !hasCrumbs && !hasWash}
          title="Start a fresh blank page"
          className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-2xl bg-[#FFFDF7] hover:bg-[#FEE2E2] border-2 border-[#DDD2BE] text-xs sm:text-sm font-extrabold text-[#2E271E] disabled:opacity-35 disabled:pointer-events-none transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <FilePlus2 className="w-4 h-4 text-[#DC2626]" />
          <span>New Page</span>
        </button>

        <button
          type="button"
          onClick={onSavePicture}
          disabled={exportBusy}
          title="Save picture as PNG"
          className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-2xl bg-[#007A33] hover:bg-[#006329] border-2 border-[#005924] text-xs sm:text-sm font-extrabold text-white disabled:opacity-40 transition-colors cursor-pointer whitespace-nowrap shrink-0 shadow-xs"
        >
          <Download className="w-4 h-4" />
          <span>Save</span>
        </button>

        <button
          type="button"
          onClick={onPrintArtwork}
          disabled={exportBusy}
          title="Print artwork"
          aria-label="Print artwork"
          className="inline-flex items-center gap-1.5 min-h-[44px] px-3 py-2 rounded-2xl bg-[#FFFDF7] hover:bg-[#EFE7D6] border-2 border-[#DDD2BE] text-xs sm:text-sm font-extrabold text-[#2E271E] disabled:opacity-40 transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <Printer className="w-4 h-4 text-[#007A33]" />
          <span className="hidden sm:inline">Print</span>
        </button>

        <button
          type="button"
          onClick={onToggleSound}
          aria-pressed={soundEnabled}
          title={soundEnabled ? 'Mute sounds' : 'Turn sounds on'}
          aria-label={soundEnabled ? 'Mute sounds' : 'Turn sounds on'}
          className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] p-2 rounded-2xl bg-[#FFFDF7] hover:bg-[#EFE7D6] border-2 border-[#DDD2BE] text-[#2E271E] transition-colors cursor-pointer shrink-0"
        >
          {soundEnabled ? (
            <Volume2 className="w-4 h-4 text-[#007A33]" />
          ) : (
            <VolumeX className="w-4 h-4 text-[#7A6D5B]" />
          )}
        </button>

        <button
          type="button"
          onClick={onExitKidsMode}
          title="Switch back to Full Studio Mode"
          className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-2xl bg-[#1F1B16] hover:bg-[#332B21] text-white text-xs sm:text-sm font-extrabold transition-colors cursor-pointer whitespace-nowrap shrink-0 shadow-xs"
        >
          <LogOut className="w-4 h-4 text-[#FFE66D]" />
          <span>Exit Kids Mode</span>
        </button>
      </div>
    </div>
  );
};
