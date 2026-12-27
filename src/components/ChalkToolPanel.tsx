import React from 'react';
import {Eraser, LayoutGrid, Minus, PencilLine, Sparkles, X} from 'lucide-react';
import {
  ChalkMode,
  ChalkToolConfig,
  DEFAULT_CHALK_CONFIG,
} from '../utils/chalkEngine';

interface ChalkToolPanelProps {
  open: boolean;
  config: ChalkToolConfig;
  activeCrayonHex: string;
  activeCrayonName: string;
  isChalkboardActive: boolean;
  onUseGreenChalkboard: () => void;
  onChangeConfig: (next: ChalkToolConfig) => void;
  onClose: () => void;
}

const CHALK_MODES: {
  id: ChalkMode;
  label: string;
  hint: string;
  Icon: React.ComponentType<{className?: string}>;
}[] = [
  {
    id: 'stick',
    label: 'Chalk Stick',
    hint: 'Crisp powdery classroom chalk stick tip',
    Icon: PencilLine,
  },
  {
    id: 'side',
    label: 'Side Block',
    hint: 'Broad flat side-of-chalk rubbing block',
    Icon: Minus,
  },
  {
    id: 'pastel',
    label: 'Soft Pastel',
    hint: 'Rich velvety dusty chalk pastel',
    Icon: Sparkles,
  },
  {
    id: 'eraser',
    label: 'Felt Eraser',
    hint: 'Softly wipe chalk & wax like a board eraser',
    Icon: Eraser,
  },
];

export const ChalkToolPanel: React.FC<ChalkToolPanelProps> = ({
  open,
  config,
  activeCrayonHex,
  activeCrayonName,
  isChalkboardActive,
  onUseGreenChalkboard,
  onChangeConfig,
  onClose,
}) => {
  if (!open) return null;

  const setMode = (mode: ChalkMode) => {
    onChangeConfig({...config, enabled: true, mode});
  };

  return (
    <div
      role="region"
      aria-label="Chalk Tool Controls"
      className="w-full max-w-[1440px] mb-2.5 px-3.5 py-2.5 rounded-xl bg-[#F5F8F5]/95 border border-[#B9CEC0] shadow-[0_10px_24px_-12px_rgba(20,52,35,0.22)] backdrop-blur-[2px] text-[#1E2A22]"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 mb-2 border-b border-[#D6E4DB]">
        <div className="flex flex-wrap items-center gap-2 min-w-0">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1E4B35]">
            <PencilLine className="w-4 h-4 text-[#2C6B4B]" />
            <span>Chalk Tool</span>
          </div>

          <button
            type="button"
            aria-pressed={config.enabled}
            onClick={() => onChangeConfig({...config, enabled: !config.enabled})}
            className={`px-2 py-0.5 rounded-md text-[11px] font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
              config.enabled
                ? 'bg-[#25543B] text-white border-[#25543B]'
                : 'bg-white text-[#334139] border-[#C6D4CB] hover:bg-[#EDF3EF]'
            }`}
          >
            {config.enabled ? 'Active (K)' : 'Paused · Drawing Wax'}
          </button>

          <div
            role="radiogroup"
            aria-label="Chalk brush mode"
            className="inline-flex flex-wrap items-center rounded-lg bg-[#E3ECE6] p-0.5 border border-[#C6D8CC]"
          >
            {CHALK_MODES.map(({id, label, hint, Icon}) => {
              const active = config.mode === id;
              return (
                <button
                  key={id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  title={hint}
                  onClick={() => setMode(id)}
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-white text-[#1E4B35] shadow-2xs'
                      : 'text-[#44584C] hover:text-[#152A1D]'
                  }`}
                >
                  <Icon className="w-3 h-3" />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>

          {config.mode !== 'eraser' && (
            <div className="inline-flex items-center gap-1.5 text-[11px] text-[#44584C]">
              <span
                className="w-3 h-3 rounded-full border border-black/20 shrink-0"
                style={{background: activeCrayonHex}}
              />
              <span className="truncate max-w-[130px]">{activeCrayonName}</span>
            </div>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onUseGreenChalkboard}
            title="Switch background to the classic matte Green Chalkboard"
            className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
              isChalkboardActive
                ? 'bg-[#234232] text-[#F4F7F2] border-[#1A3326]'
                : 'bg-[#E5EFE8] text-[#1E4B35] border-[#B6CEBE] hover:bg-[#D5E6DA]'
            }`}
          >
            <LayoutGrid className="w-3 h-3" />
            <span>
              {isChalkboardActive ? 'Green Chalkboard On' : 'Use Green Chalkboard'}
            </span>
          </button>
          <button
            type="button"
            onClick={() => onChangeConfig({...DEFAULT_CHALK_CONFIG, enabled: true})}
            title="Reset chalk settings to defaults"
            className="px-2 py-1 rounded-md text-[11px] font-semibold text-[#44584C] hover:bg-[#E3ECE6] transition-colors cursor-pointer whitespace-nowrap"
          >
            Reset
          </button>
          <button
            type="button"
            onClick={onClose}
            title="Hide chalk panel"
            aria-label="Close chalk panel"
            className="p-1 rounded-md text-[#44584C] hover:bg-[#E3ECE6] transition-colors cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-[11px]">
        <label className="flex flex-col gap-1">
          <span className="flex items-center justify-between font-semibold text-[#2E4235]">
            <span>Size</span>
            <span className="font-mono text-[10px] opacity-80">{Math.round(config.brushSize)}px</span>
          </span>
          <input
            type="range"
            min={6}
            max={64}
            step={1}
            value={config.brushSize}
            onChange={(e) =>
              onChangeConfig({...config, brushSize: Number(e.target.value)})
            }
            className="accent-[#25543B] cursor-pointer"
          />
        </label>

        <label className="flex flex-col gap-1">
          <span className="flex items-center justify-between font-semibold text-[#2E4235]">
            <span>Dustiness</span>
            <span className="font-mono text-[10px] opacity-80">
              {Math.round(config.dustiness * 100)}%
            </span>
          </span>
          <input
            type="range"
            min={0.15}
            max={1}
            step={0.01}
            value={config.dustiness}
            onChange={(e) =>
              onChangeConfig({...config, dustiness: Number(e.target.value)})
            }
            className="accent-[#25543B] cursor-pointer"
          />
        </label>

        <label className="flex flex-col gap-1">
          <span className="flex items-center justify-between font-semibold text-[#2E4235]">
            <span>Opacity</span>
            <span className="font-mono text-[10px] opacity-80">
              {Math.round(config.opacity * 100)}%
            </span>
          </span>
          <input
            type="range"
            min={0.25}
            max={1}
            step={0.01}
            value={config.opacity}
            onChange={(e) =>
              onChangeConfig({...config, opacity: Number(e.target.value)})
            }
            className="accent-[#25543B] cursor-pointer"
          />
        </label>

        <label className="flex flex-col gap-1">
          <span className="flex items-center justify-between font-semibold text-[#2E4235]">
            <span>Chalk Tint</span>
            <span className="font-mono text-[10px] opacity-80">
              {Math.round(config.softness * 100)}%
            </span>
          </span>
          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={config.softness}
            onChange={(e) =>
              onChangeConfig({...config, softness: Number(e.target.value)})
            }
            className="accent-[#25543B] cursor-pointer"
          />
        </label>
      </div>
    </div>
  );
};
