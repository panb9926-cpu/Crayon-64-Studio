import React, {useState} from 'react';
import {PaintBucket, Plus, RotateCcw, Sparkles, X} from 'lucide-react';
import {
  DEFAULT_FILL_BUCKET_CONFIG,
  FillBucketConfig,
  WaxFillGradientDirection,
} from '../utils/waxFillBucket';
import {
  findGradientName,
  formatGradientCss,
  GRADIENT_PRESETS,
  GradientPreset,
} from '../utils/gradientConfig';
import {CustomGradientBuilder} from './CustomGradientBuilder';

interface FillBucketPanelProps {
  open: boolean;
  config: FillBucketConfig;
  activeCrayonHex: string;
  activeCrayonSolidHex: string;
  activeCrayonName: string;
  customGradients: GradientPreset[];
  onChangeConfig: (next: FillBucketConfig) => void;
  onSaveCustomGradient: (preset: GradientPreset) => void;
  onDeleteCustomGradient: (id: string) => void;
  onClose: () => void;
}

export const FillBucketPanel: React.FC<FillBucketPanelProps> = ({
  open,
  config,
  activeCrayonHex,
  activeCrayonSolidHex,
  activeCrayonName,
  customGradients,
  onChangeConfig,
  onSaveCustomGradient,
  onDeleteCustomGradient,
  onClose,
}) => {
  const [customBuilderOpen, setCustomBuilderOpen] = useState(false);

  if (!open) return null;

  return (
    <div
      role="region"
      aria-label="Wax Fill Bucket Controls"
      className="w-full max-w-[1440px] mb-2.5 px-3.5 py-2.5 rounded-xl bg-[#FCF9F2]/96 border border-[#B8D8D3] shadow-[0_10px_24px_-12px_rgba(15,118,110,0.20)] backdrop-blur-[2px] text-[#1F1B16]"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 mb-2 border-b border-[#DCECE9]">
        <div className="flex flex-wrap items-center gap-2 min-w-0">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#115E59]">
            <PaintBucket className="w-4 h-4 text-[#0F766E]" />
            <span>Fill Bucket</span>
          </div>

          <button
            type="button"
            aria-pressed={config.enabled}
            onClick={() => onChangeConfig({...config, enabled: !config.enabled})}
            className={`px-2 py-0.5 rounded-md text-[11px] font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
              config.enabled
                ? 'bg-[#0F766E] text-white border-[#0F766E]'
                : 'bg-white text-[#334155] border-[#CBD5E1] hover:bg-[#F1F5F9]'
            }`}
          >
            {config.enabled ? 'Active (F)' : 'Paused · Drawing Wax'}
          </button>

          <div
            role="radiogroup"
            aria-label="Fill texture style"
            className="inline-flex items-center rounded-lg bg-[#E4F0EE] p-0.5 border border-[#C6DDD9]"
          >
            {(
              [
                {id: 'textured', label: 'Paper Tooth'},
                {id: 'burnished', label: 'Smooth Burnish'},
              ] as const
            ).map((opt) => {
              const active = config.waxTexture === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() =>
                    onChangeConfig({
                      ...config,
                      enabled: true,
                      waxTexture: opt.id,
                    })
                  }
                  className={`px-2 py-0.5 rounded-md text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-white text-[#0F766E] shadow-2xs'
                      : 'text-[#475569] hover:text-[#0F172A]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            aria-pressed={config.gradientEnabled}
            onClick={() =>
              onChangeConfig({
                ...config,
                enabled: true,
                gradientEnabled: !config.gradientEnabled,
              })
            }
            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
              config.gradientEnabled
                ? 'bg-[#DC2626] text-white border-[#DC2626]'
                : 'bg-white text-[#334155] border-[#CBD5E1] hover:bg-[#F1F5F9]'
            }`}
          >
            <Sparkles className="w-3 h-3" />
            <span>Gradient Fill</span>
          </button>

          <div className="inline-flex items-center gap-1.5 text-[11px] text-[#475569]">
            <span
              className="w-3 h-3 rounded-full border border-black/20 shrink-0"
              style={{
                background: config.gradientEnabled
                  ? formatGradientCss(config.gradientStops, 135)
                  : activeCrayonHex,
              }}
            />
            <span className="truncate max-w-[140px]">
              {config.gradientEnabled
                ? findGradientName(config.gradientPresetId, customGradients)
                : activeCrayonName}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close Fill Bucket panel"
          className="p-1 rounded-md text-[#5C5141] hover:bg-[#E7DFCE] transition-colors cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      {config.gradientEnabled && (
        <div className="mb-2.5 pb-2 border-b border-[#DCECE9] space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              {GRADIENT_PRESETS.map((preset) => {
                const active = config.gradientPresetId === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    title={preset.name}
                    aria-label={`Fill gradient ${preset.name}`}
                    onClick={() =>
                      onChangeConfig({
                        ...config,
                        enabled: true,
                        gradientEnabled: true,
                        gradientPresetId: preset.id,
                        gradientStops: preset.stops,
                      })
                    }
                    className={`w-6 h-5 rounded-md border transition-transform cursor-pointer ${
                      active
                        ? 'ring-2 ring-[#DC2626] ring-offset-1 scale-105 border-black/30'
                        : 'border-black/15 hover:scale-105'
                    }`}
                    style={{backgroundImage: formatGradientCss(preset.stops, 90)}}
                  />
                );
              })}

              {customGradients.map((preset) => {
                const active = config.gradientPresetId === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    title={`${preset.name} (Custom)`}
                    aria-label={`Custom fill gradient ${preset.name}`}
                    onClick={() =>
                      onChangeConfig({
                        ...config,
                        enabled: true,
                        gradientEnabled: true,
                        gradientPresetId: preset.id,
                        gradientStops: preset.stops,
                      })
                    }
                    className={`h-5 px-1.5 rounded-md border transition-transform cursor-pointer flex items-center ${
                      active
                        ? 'ring-2 ring-[#DC2626] ring-offset-1 scale-105 border-black/30'
                        : 'border-black/15 hover:scale-105'
                    }`}
                    style={{backgroundImage: formatGradientCss(preset.stops, 90)}}
                  >
                    <span className="text-[9px] font-bold text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.75)] truncate max-w-[56px]">
                      {preset.name}
                    </span>
                  </button>
                );
              })}

              <button
                type="button"
                aria-expanded={customBuilderOpen}
                onClick={() => setCustomBuilderOpen((v) => !v)}
                className={`inline-flex items-center gap-0.5 h-5 px-1.5 rounded-md border text-[10px] font-semibold cursor-pointer transition-colors ${
                  customBuilderOpen
                    ? 'bg-[#DC2626] text-white border-[#DC2626]'
                    : 'bg-white text-[#B91C1C] border-[#DC2626]/40 hover:bg-[#FEF2F2]'
                }`}
              >
                <Plus className="w-2.5 h-2.5" />
                <span>Custom</span>
              </button>
            </div>
            <div className="inline-flex rounded-lg bg-[#E4F0EE] p-0.5 border border-[#C6DDD9]">
              {(
                [
                  {id: 'horizontal', label: 'Horiz'},
                  {id: 'vertical', label: 'Vert'},
                  {id: 'diagonal', label: 'Diag'},
                  {id: 'radial', label: 'Radial'},
                ] as {id: WaxFillGradientDirection; label: string}[]
              ).map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() =>
                    onChangeConfig({
                      ...config,
                      enabled: true,
                      gradientEnabled: true,
                      gradientDirection: d.id,
                    })
                  }
                  className={`px-2 py-0.5 rounded-md text-[10.5px] font-semibold cursor-pointer transition-colors ${
                    config.gradientDirection === d.id
                      ? 'bg-white text-[#DC2626] shadow-2xs'
                      : 'text-[#475569] hover:text-[#0F172A]'
                  }`}
                >
                  {d.label}
                </button>
              ))}
            </div>
          </div>

          {customBuilderOpen && (
            <CustomGradientBuilder
              compact
              initialStops={config.gradientStops}
              activeCrayonHex={activeCrayonSolidHex}
              savedCount={customGradients.length}
              applyTargets={[
                {
                  label: 'Apply to Fill',
                  variant: 'primary',
                  onApply: (preset) => {
                    onSaveCustomGradient(preset);
                    onChangeConfig({
                      ...config,
                      enabled: true,
                      gradientEnabled: true,
                      gradientPresetId: preset.id,
                      gradientStops: preset.stops,
                    });
                    setCustomBuilderOpen(false);
                  },
                },
              ]}
              onSave={(preset) => {
                onSaveCustomGradient(preset);
                onChangeConfig({
                  ...config,
                  enabled: true,
                  gradientEnabled: true,
                  gradientPresetId: preset.id,
                  gradientStops: preset.stops,
                });
                setCustomBuilderOpen(false);
              }}
              onDelete={onDeleteCustomGradient}
              onCancel={() => setCustomBuilderOpen(false)}
            />
          )}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[11px]">
        <label className="flex flex-col gap-1">
          <div className="flex justify-between font-semibold text-[#334155]">
            <span>Edge Tolerance</span>
            <span className="font-mono text-[#0F766E] tabular-nums">
              {config.tolerance}
            </span>
          </div>
          <input
            type="range"
            min={10}
            max={120}
            step={2}
            value={config.tolerance}
            onChange={(e) =>
              onChangeConfig({
                ...config,
                tolerance: parseInt(e.target.value, 10),
              })
            }
            className="w-full accent-[#0F766E] cursor-pointer"
          />
        </label>

        <label className="flex flex-col gap-1">
          <div className="flex justify-between font-semibold text-[#334155]">
            <span>Edge Tuck (Close Gaps)</span>
            <span className="font-mono text-[#0F766E] tabular-nums">
              +{config.expandPx}px
            </span>
          </div>
          <input
            type="range"
            min={0}
            max={3}
            step={1}
            value={config.expandPx}
            onChange={(e) =>
              onChangeConfig({
                ...config,
                expandPx: parseInt(e.target.value, 10),
              })
            }
            className="w-full accent-[#0F766E] cursor-pointer"
          />
        </label>
      </div>

      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[10.5px] text-[#536966]">
        <span>
          Click inside any drawn shape or empty paper region to fill it with your active crayon color or gradient, texture, and glitter finish.
        </span>
        <button
          type="button"
          onClick={() =>
            onChangeConfig({
              ...DEFAULT_FILL_BUCKET_CONFIG,
              enabled: config.enabled,
            })
          }
          className="inline-flex items-center gap-1 text-[#0F766E] font-semibold hover:underline cursor-pointer whitespace-nowrap"
        >
          <RotateCcw className="w-2.5 h-2.5" />
          <span>Reset sliders</span>
        </button>
      </div>
    </div>
  );
};
