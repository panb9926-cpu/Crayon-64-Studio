import React from 'react';
import {Droplets, PaintBucket, Trash2, Waves, X} from 'lucide-react';
import {
  DEFAULT_WATERCOLOR_CONFIG,
  WatercolorToolConfig,
  WatercolorWashMode,
} from '../utils/watercolorEngine';

interface WatercolorWashPanelProps {
  open: boolean;
  config: WatercolorToolConfig;
  activeCrayonHex: string;
  activeCrayonName: string;
  hasWash: boolean;
  onChangeConfig: (next: WatercolorToolConfig) => void;
  onClearWash: () => void;
  onClose: () => void;
}

export const WatercolorWashPanel: React.FC<WatercolorWashPanelProps> = ({
  open,
  config,
  activeCrayonHex,
  activeCrayonName,
  hasWash,
  onChangeConfig,
  onClearWash,
  onClose,
}) => {
  if (!open) return null;

  const setMode = (mode: WatercolorWashMode) => {
    onChangeConfig({...config, enabled: true, mode});
  };

  return (
    <div
      role="region"
      aria-label="Watercolor Wash & Wax Resist Controls"
      className="w-full max-w-[1440px] mb-2.5 px-3.5 py-2.5 rounded-xl bg-[#FCF9F2]/95 border border-[#C7D8E2] shadow-[0_10px_24px_-12px_rgba(15,45,75,0.22)] backdrop-blur-[2px] text-[#1F1B16]"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 mb-2 border-b border-[#E2ECF2]">
        <div className="flex flex-wrap items-center gap-2 min-w-0">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0E567C]">
            <Droplets className="w-4 h-4 text-[#0284C7]" />
            <span>Watercolor Wash</span>
          </div>

          <button
            type="button"
            aria-pressed={config.enabled}
            onClick={() => onChangeConfig({...config, enabled: !config.enabled})}
            className={`px-2 py-0.5 rounded-md text-[11px] font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
              config.enabled
                ? 'bg-[#0284C7] text-white border-[#0284C7]'
                : 'bg-white text-[#334155] border-[#CBD5E1] hover:bg-[#F1F5F9]'
            }`}
          >
            {config.enabled ? 'Active (W)' : 'Paused · Drawing Wax'}
          </button>

          <div
            role="radiogroup"
            aria-label="Watercolor brush mode"
            className="inline-flex items-center rounded-lg bg-[#E6EFF5] p-0.5 border border-[#CBDCE7]"
          >
            <button
              type="button"
              role="radio"
              aria-checked={config.mode === 'paint'}
              onClick={() => setMode('paint')}
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                config.mode === 'paint'
                  ? 'bg-white text-[#0369A1] shadow-2xs'
                  : 'text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              <PaintBucket className="w-3 h-3" />
              <span>Color Wash</span>
            </button>
            <button
              type="button"
              role="radio"
              aria-checked={config.mode === 'blend'}
              onClick={() => setMode('blend')}
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                config.mode === 'blend'
                  ? 'bg-white text-[#0369A1] shadow-2xs'
                  : 'text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              <Waves className="w-3 h-3" />
              <span>Wet Blend</span>
            </button>
          </div>

          {config.mode === 'paint' && (
            <div className="inline-flex items-center gap-1.5 text-[11px] text-[#475569]">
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
            disabled={!hasWash}
            onClick={onClearWash}
            title="Clear only the watercolor wash layer and keep all wax crayon strokes"
            className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-semibold text-[#7F1D1D] bg-[#FEE2E2]/60 hover:bg-[#FEE2E2] disabled:opacity-40 disabled:pointer-events-none transition-colors cursor-pointer whitespace-nowrap"
          >
            <Trash2 className="w-3 h-3" />
            <span>Clear Wash</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Watercolor Wash panel"
            className="p-1 rounded-md text-[#5C5141] hover:bg-[#E7DFCE] transition-colors cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-[11px]">
        <label className="flex flex-col gap-1">
          <div className="flex justify-between font-semibold text-[#334155]">
            <span>Brush Size</span>
            <span className="font-mono text-[#0369A1] tabular-nums">
              {Math.round(config.brushSize)}px
            </span>
          </div>
          <input
            type="range"
            min={24}
            max={160}
            step={4}
            value={config.brushSize}
            onChange={(e) =>
              onChangeConfig({
                ...config,
                brushSize: parseInt(e.target.value, 10),
              })
            }
            className="w-full accent-[#0284C7] cursor-pointer"
          />
        </label>

        <label className="flex flex-col gap-1">
          <div className="flex justify-between font-semibold text-[#334155]">
            <span>Wetness</span>
            <span className="font-mono text-[#0369A1] tabular-nums">
              {Math.round(config.wetness * 100)}%
            </span>
          </div>
          <input
            type="range"
            min={0.15}
            max={1}
            step={0.05}
            value={config.wetness}
            onChange={(e) =>
              onChangeConfig({
                ...config,
                wetness: parseFloat(e.target.value),
              })
            }
            className="w-full accent-[#0284C7] cursor-pointer"
          />
        </label>

        <label className="flex flex-col gap-1">
          <div className="flex justify-between font-semibold text-[#334155]">
            <span>Wash Opacity</span>
            <span className="font-mono text-[#0369A1] tabular-nums">
              {Math.round(config.opacity * 100)}%
            </span>
          </div>
          <input
            type="range"
            min={0.15}
            max={0.95}
            step={0.05}
            value={config.opacity}
            onChange={(e) =>
              onChangeConfig({
                ...config,
                opacity: parseFloat(e.target.value),
              })
            }
            className="w-full accent-[#0284C7] cursor-pointer"
          />
        </label>

        <label className="flex flex-col gap-1">
          <div className="flex justify-between font-semibold text-[#334155]">
            <span>Wax Resist</span>
            <span className="font-mono text-[#0369A1] tabular-nums">
              {Math.round(config.resistStrength * 100)}%
            </span>
          </div>
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={config.resistStrength}
            onChange={(e) =>
              onChangeConfig({
                ...config,
                resistStrength: parseFloat(e.target.value),
              })
            }
            className="w-full accent-[#0284C7] cursor-pointer"
          />
        </label>
      </div>

      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[10.5px] text-[#5C6B78]">
        <span>
          {config.mode === 'paint'
            ? 'Draw with wax crayons first (try white or bright colors), then sweep Color Wash across them to reveal the wax resist.'
            : 'Pure water brush blends and blooms existing watercolor washes smoothly without crossing wax lines.'}
        </span>
        <button
          type="button"
          onClick={() =>
            onChangeConfig({
              ...DEFAULT_WATERCOLOR_CONFIG,
              enabled: config.enabled,
            })
          }
          className="text-[#0369A1] font-semibold hover:underline cursor-pointer whitespace-nowrap"
        >
          Reset sliders
        </button>
      </div>
    </div>
  );
};
