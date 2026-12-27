import React from 'react';
import {
  AlignJustify,
  Layers,
  PenTool,
  Rainbow,
  Sparkles,
  Square,
  SunMedium,
  X,
} from 'lucide-react';
import {
  DEFAULT_WAX_SCRAPER_CONFIG,
  ScraperToolMode,
  WaxScraperConfig,
} from '../utils/waxScraper';

interface WaxScraperPanelProps {
  open: boolean;
  config: WaxScraperConfig;
  activeCrayonName: string;
  activeCrayonHex: string;
  onChangeConfig: (next: WaxScraperConfig) => void;
  onCoatScratchboard: (withRainbowUndercoat: boolean) => void;
  onClose: () => void;
}

const SCRAPER_MODES: {
  id: ScraperToolMode;
  label: string;
  icon: React.ReactNode;
}[] = [
  {id: 'etch', label: 'Etch Stylus', icon: <PenTool className="w-3 h-3" />},
  {id: 'chisel', label: 'Chisel Blade', icon: <Square className="w-3 h-3" />},
  {id: 'comb', label: 'Scratch Comb', icon: <AlignJustify className="w-3 h-3" />},
  {id: 'reveal', label: 'Highlight Lift', icon: <SunMedium className="w-3 h-3" />},
];

export const WaxScraperPanel: React.FC<WaxScraperPanelProps> = ({
  open,
  config,
  activeCrayonName,
  activeCrayonHex,
  onChangeConfig,
  onCoatScratchboard,
  onClose,
}) => {
  if (!open) return null;

  const setMode = (mode: ScraperToolMode) => {
    const defaultWidth =
      mode === 'etch'
        ? 6
        : mode === 'chisel'
          ? 20
          : mode === 'comb'
            ? 24
            : 14;
    onChangeConfig({
      ...config,
      enabled: true,
      mode,
      bladeWidth:
        config.mode === mode ? config.bladeWidth : defaultWidth,
    });
  };

  return (
    <div
      role="region"
      aria-label="Wax Scraper & Scratchboard Etching Controls"
      className="w-full max-w-[1440px] mb-2.5 px-3.5 py-2.5 rounded-xl bg-[#FCF9F2]/95 border border-[#D4C3AD] shadow-[0_10px_24px_-12px_rgba(38,24,10,0.22)] backdrop-blur-[2px] text-[#1F1B16]"
    >
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 mb-2 border-b border-[#E8DEC9]">
        <div className="flex flex-wrap items-center gap-2 min-w-0">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#78350F] whitespace-nowrap">
            <PenTool className="w-4 h-4 text-[#B45309]" />
            <span>Wax Scraper & Scratchboard</span>
          </div>

          <button
            type="button"
            aria-pressed={config.enabled}
            onClick={() => onChangeConfig({...config, enabled: !config.enabled})}
            className={`px-2 py-0.5 rounded-md text-[11px] font-semibold border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              config.enabled
                ? 'bg-[#B45309] text-white border-[#92400E]'
                : 'bg-white text-[#3D352A] border-[#D4C9B4] hover:bg-[#F5F0E6]'
            }`}
          >
            {config.enabled ? 'Active (X)' : 'Paused · Drawing Wax'}
          </button>

          <div
            role="radiogroup"
            aria-label="Scraper carving style"
            className="inline-flex flex-wrap items-center rounded-lg bg-[#EDE3D2] p-0.5 border border-[#DACBB4]"
          >
            {SCRAPER_MODES.map((m) => {
              const active = config.mode === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => setMode(m.id)}
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-white text-[#92400E] shadow-2xs'
                      : 'text-[#5C5141] hover:text-[#1F1B16]'
                  }`}
                >
                  {m.icon}
                  <span>{m.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => onCoatScratchboard(false)}
            title={`Coat the wax layer with ${activeCrayonName} (or dark scratchboard wax) ready for etching`}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-semibold bg-[#1F1B16] hover:bg-[#332B21] text-white transition-colors cursor-pointer whitespace-nowrap shrink-0 shadow-2xs"
          >
            <Layers className="w-3 h-3 text-[#FDE68A]" />
            <span>Coat Scratchboard</span>
          </button>

          <button
            type="button"
            onClick={() => onCoatScratchboard(true)}
            title="Paint a bright rainbow undercoat sealed under black wax for instant rainbow scratchboard etching"
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-semibold bg-gradient-to-r from-[#DC2626] via-[#D97706] to-[#2563EB] hover:brightness-105 text-white transition-all cursor-pointer whitespace-nowrap shrink-0 shadow-2xs"
          >
            <Rainbow className="w-3 h-3" />
            <span>Rainbow Scratchboard</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close Wax Scraper panel"
            className="p-1 rounded-md text-[#5C5141] hover:bg-[#E7DFCE] transition-colors cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Carving Sliders */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-[11px]">
        <label className="flex flex-col gap-1">
          <div className="flex justify-between font-semibold text-[#3D352A]">
            <span>Blade Width</span>
            <span className="font-mono text-[#B45309] tabular-nums">
              {Math.round(config.bladeWidth)}px
            </span>
          </div>
          <input
            type="range"
            min={2}
            max={44}
            step={1}
            value={config.bladeWidth}
            onChange={(e) =>
              onChangeConfig({
                ...config,
                bladeWidth: parseInt(e.target.value, 10),
              })
            }
            className="w-full accent-[#B45309] cursor-pointer"
          />
        </label>

        <label className="flex flex-col gap-1">
          <div className="flex justify-between font-semibold text-[#3D352A]">
            <span>Carve Depth</span>
            <span className="font-mono text-[#B45309] tabular-nums">
              {Math.round(config.scrapeStrength * 100)}%
            </span>
          </div>
          <input
            type="range"
            min={0.25}
            max={1}
            step={0.05}
            value={config.scrapeStrength}
            onChange={(e) =>
              onChangeConfig({
                ...config,
                scrapeStrength: parseFloat(e.target.value),
              })
            }
            className="w-full accent-[#B45309] cursor-pointer"
          />
        </label>

        <label className="flex flex-col gap-1">
          <div className="flex justify-between font-semibold text-[#3D352A]">
            <span>Paper Tooth Grain</span>
            <span className="font-mono text-[#B45309] tabular-nums">
              {Math.round(config.edgeRoughness * 100)}%
            </span>
          </div>
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={config.edgeRoughness}
            onChange={(e) =>
              onChangeConfig({
                ...config,
                edgeRoughness: parseFloat(e.target.value),
              })
            }
            className="w-full accent-[#B45309] cursor-pointer"
          />
        </label>

        {config.mode === 'comb' ? (
          <label className="flex flex-col gap-1">
            <div className="flex justify-between font-semibold text-[#3D352A]">
              <span>Comb Teeth</span>
              <span className="font-mono text-[#B45309] tabular-nums">
                {config.combTeeth} tines
              </span>
            </div>
            <input
              type="range"
              min={3}
              max={7}
              step={1}
              value={config.combTeeth}
              onChange={(e) =>
                onChangeConfig({
                  ...config,
                  combTeeth: parseInt(e.target.value, 10),
                })
              }
              className="w-full accent-[#B45309] cursor-pointer"
            />
          </label>
        ) : (
          <div className="flex flex-col justify-between gap-1">
            <span className="font-semibold text-[#3D352A]">Wax Shavings</span>
            <button
              type="button"
              aria-pressed={config.shedShavings}
              onClick={() =>
                onChangeConfig({
                  ...config,
                  shedShavings: !config.shedShavings,
                })
              }
              className={`inline-flex items-center justify-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] font-semibold cursor-pointer transition-colors whitespace-nowrap ${
                config.shedShavings
                  ? 'bg-[#B45309]/12 border-[#B45309] text-[#78350F]'
                  : 'bg-white border-[#D4C9B4] text-[#5C5141] hover:bg-[#F5F0E6]'
              }`}
            >
              <Sparkles className="w-3 h-3" />
              <span>
                {config.shedShavings ? 'Shed Wax Curls: On' : 'Shed Wax Curls: Off'}
              </span>
            </button>
          </div>
        )}
      </div>

      {/* Concise Guide & Reset */}
      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[10.5px] text-[#6B5F4E]">
        <span className="inline-flex items-center gap-1.5">
          <span
            className="w-2.5 h-2.5 rounded-full border border-black/20 shrink-0"
            style={{backgroundColor: activeCrayonHex}}
          />
          <span>
            {config.mode === 'reveal'
              ? 'Drag over thick wax layers to carve lifted luminous highlights and sculpted ridges.'
              : config.mode === 'comb'
                ? 'Pull across coated wax to engrave parallel crosshatch scratchboard grooves.'
                : config.mode === 'chisel'
                  ? 'Sweep wide beveled sgraffito cuts through wax layers, shedding colored curls as you carve.'
                  : 'Etch fine scratchboard lines through dark wax to reveal bright paper or rainbow undercoats beneath.'}
          </span>
        </span>
        <button
          type="button"
          onClick={() =>
            onChangeConfig({
              ...DEFAULT_WAX_SCRAPER_CONFIG,
              enabled: config.enabled,
            })
          }
          className="text-[#92400E] font-semibold hover:underline cursor-pointer whitespace-nowrap"
        >
          Reset sliders
        </button>
      </div>
    </div>
  );
};
