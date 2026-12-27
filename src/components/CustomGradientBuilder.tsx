import React, {useState} from 'react';
import {
  ArrowLeftRight,
  ChevronLeft,
  ChevronRight,
  Plus,
  Save,
  Shuffle,
  Trash2,
  X,
} from 'lucide-react';
import {
  formatGradientCss,
  generateRandomGradientStops,
  GradientPreset,
  MAX_CUSTOM_GRADIENT_STOPS,
  MIN_CUSTOM_GRADIENT_STOPS,
  normalizeHexColor,
} from '../utils/gradientConfig';

interface CustomGradientBuilderProps {
  initialStops: string[];
  initialName?: string;
  editingId?: string | null;
  activeCrayonHex: string;
  savedCount: number;
  applyTargets?: {
    label: string;
    onApply: (preset: GradientPreset) => void;
    variant?: 'primary' | 'secondary';
  }[];
  compact?: boolean;
  onSave: (preset: GradientPreset) => void;
  onDelete?: (id: string) => void;
  onCancel?: () => void;
}

export const CustomGradientBuilder: React.FC<CustomGradientBuilderProps> = ({
  initialStops,
  initialName = '',
  editingId = null,
  activeCrayonHex,
  savedCount,
  applyTargets,
  compact = false,
  onSave,
  onDelete,
  onCancel,
}) => {
  const safeInitial =
    initialStops.length >= MIN_CUSTOM_GRADIENT_STOPS
      ? initialStops.slice(0, MAX_CUSTOM_GRADIENT_STOPS).map((s) => normalizeHexColor(s))
      : ['#DC2626', '#F59E0B', '#FEF08A'];

  const [name, setName] = useState<string>(initialName);
  const [stops, setStops] = useState<string[]>(safeInitial);
  const [hexDrafts, setHexDrafts] = useState<Record<number, string>>({});

  const solidActiveHex = normalizeHexColor(activeCrayonHex, '#DC2626');

  const updateStop = (index: number, hex: string) => {
    setStops((prev) => prev.map((s, i) => (i === index ? hex : s)));
  };

  const addStop = (hex?: string) => {
    if (stops.length >= MAX_CUSTOM_GRADIENT_STOPS) return;
    const nextColor = hex ? normalizeHexColor(hex) : solidActiveHex;
    setStops((prev) => [...prev, nextColor]);
  };

  const removeStop = (index: number) => {
    if (stops.length <= MIN_CUSTOM_GRADIENT_STOPS) return;
    setStops((prev) => prev.filter((_, i) => i !== index));
    setHexDrafts({});
  };

  const moveStop = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= stops.length) return;
    setStops((prev) => {
      const next = [...prev];
      const [item] = next.splice(index, 1);
      next.splice(target, 0, item);
      return next;
    });
    setHexDrafts({});
  };

  const reverseStops = () => {
    setStops((prev) => [...prev].reverse());
    setHexDrafts({});
  };

  const randomizeStops = () => {
    setStops(generateRandomGradientStops(stops.length));
    setHexDrafts({});
  };

  const buildPreset = (): GradientPreset => {
    const trimmed = name.trim();
    const id = editingId ?? `custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    return {
      id,
      name: trimmed || `Custom ${savedCount + 1}`,
      stops: stops.map((s) => normalizeHexColor(s)),
      isCustom: true,
    };
  };

  const handleSave = () => {
    const preset = buildPreset();
    onSave(preset);
    if (!editingId) {
      setName('');
    }
  };

  return (
    <div
      className={`rounded-xl border border-[#DFC7BE] bg-[#FFFDF9] ${
        compact ? 'p-2.5 space-y-2' : 'p-3.5 space-y-3'
      } shadow-xs`}
    >
      {/* Live Gradient Preview */}
      <div
        className={`w-full rounded-lg border border-black/15 relative overflow-hidden ${
          compact ? 'h-8' : 'h-11'
        }`}
        style={{backgroundImage: formatGradientCss(stops, 90)}}
      >
        <div className="absolute inset-0 flex items-center justify-between px-2.5 pointer-events-none">
          <span className="text-[10.5px] font-bold text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.65)] truncate">
            {name.trim() || (editingId ? 'Edit Custom Gradient' : 'New Custom Gradient')}
          </span>
          <span className="text-[10px] font-mono font-semibold text-white/95 drop-shadow-[0_1px_2px_rgba(0,0,0,0.65)]">
            {stops.length} stops
          </span>
        </div>
      </div>

      {/* Name + Quick Tools */}
      <div className="flex flex-wrap items-center gap-1.5">
        <input
          type="text"
          value={name}
          maxLength={28}
          onChange={(e) => setName(e.target.value)}
          placeholder="Gradient name (optional)"
          aria-label="Custom gradient name"
          className="flex-1 min-w-[130px] px-2.5 py-1 rounded-md border border-[#D4C9B4] bg-white text-[11px] font-medium text-[#1F1B16] placeholder:text-[#8E816E] focus:outline-none focus:ring-2 focus:ring-[#DC2626]/30 focus:border-[#DC2626]"
        />
        <button
          type="button"
          onClick={reverseStops}
          title="Reverse color order"
          className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-[#D4C9B4] bg-white hover:bg-[#F5F0E6] text-[10.5px] font-semibold text-[#3D352A] cursor-pointer transition-colors"
        >
          <ArrowLeftRight className="w-3 h-3" />
          <span className="hidden sm:inline">Reverse</span>
        </button>
        <button
          type="button"
          onClick={randomizeStops}
          title="Generate a random harmonious gradient"
          className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-[#D4C9B4] bg-white hover:bg-[#F5F0E6] text-[10.5px] font-semibold text-[#3D352A] cursor-pointer transition-colors"
        >
          <Shuffle className="w-3 h-3" />
          <span className="hidden sm:inline">Shuffle</span>
        </button>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            aria-label="Close custom gradient builder"
            className="p-1 rounded-md text-[#6B5F4E] hover:bg-[#EFE8D8] cursor-pointer transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Color Stops Editor */}
      <div className="flex flex-wrap items-center gap-2">
        {stops.map((hex, idx) => {
          const displayedHex = hexDrafts[idx] ?? hex;
          return (
            <div
              key={`${idx}-${stops.length}`}
              className="flex flex-col items-center gap-1 p-1.5 rounded-lg border border-[#E2D9C7] bg-white shadow-2xs"
            >
              <label className="relative w-11 h-7 rounded-md overflow-hidden border border-black/20 cursor-pointer block">
                <input
                  type="color"
                  value={normalizeHexColor(hex)}
                  aria-label={`Color stop ${idx + 1}`}
                  onChange={(e) => {
                    const next = e.target.value.toUpperCase();
                    updateStop(idx, next);
                    setHexDrafts((prev) => {
                      const copy = {...prev};
                      delete copy[idx];
                      return copy;
                    });
                  }}
                  className="absolute -inset-2 w-16 h-12 cursor-pointer border-0 p-0"
                />
              </label>

              <input
                type="text"
                value={displayedHex}
                maxLength={7}
                aria-label={`Hex code for stop ${idx + 1}`}
                onChange={(e) => {
                  const val = e.target.value;
                  setHexDrafts((prev) => ({...prev, [idx]: val}));
                  const cleaned = val.trim().replace(/^#/, '');
                  if (/^[0-9a-fA-F]{6}$/.test(cleaned)) {
                    updateStop(idx, `#${cleaned.toUpperCase()}`);
                  }
                }}
                onBlur={() => {
                  setHexDrafts((prev) => {
                    const copy = {...prev};
                    delete copy[idx];
                    return copy;
                  });
                }}
                className="w-[58px] text-center font-mono text-[9.5px] font-semibold uppercase text-[#3D352A] bg-[#F5F0E6] rounded px-1 py-0.5 border border-[#E2D9C7] focus:outline-none focus:border-[#DC2626]"
              />

              <div className="flex items-center gap-0.5">
                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => moveStop(idx, -1)}
                  title="Move stop left"
                  className="p-0.5 rounded text-[#6B5F4E] hover:bg-[#EFE8D8] disabled:opacity-25 cursor-pointer disabled:cursor-default"
                >
                  <ChevronLeft className="w-3 h-3" />
                </button>
                <button
                  type="button"
                  disabled={stops.length <= MIN_CUSTOM_GRADIENT_STOPS}
                  onClick={() => removeStop(idx)}
                  title="Remove color stop"
                  className="p-0.5 rounded text-[#B91C1C] hover:bg-[#FEE2E2] disabled:opacity-25 cursor-pointer disabled:cursor-default"
                >
                  <Trash2 className="w-2.5 h-2.5" />
                </button>
                <button
                  type="button"
                  disabled={idx === stops.length - 1}
                  onClick={() => moveStop(idx, 1)}
                  title="Move stop right"
                  className="p-0.5 rounded text-[#6B5F4E] hover:bg-[#EFE8D8] disabled:opacity-25 cursor-pointer disabled:cursor-default"
                >
                  <ChevronRight className="w-3 h-3" />
                </button>
              </div>
            </div>
          );
        })}

        {stops.length < MAX_CUSTOM_GRADIENT_STOPS && (
          <div className="flex flex-col gap-1">
            <button
              type="button"
              onClick={() => addStop()}
              title={`Add color stop (uses active crayon ${solidActiveHex})`}
              className="inline-flex items-center justify-center gap-1 px-2.5 py-2 rounded-lg border border-dashed border-[#C9B9A0] bg-[#FAF6EE] hover:bg-[#F2E9DA] text-[10.5px] font-semibold text-[#4A4033] cursor-pointer transition-colors"
            >
              <Plus className="w-3.5 h-3.5 text-[#DC2626]" />
              <span>Add Stop</span>
            </button>
            <button
              type="button"
              onClick={() => updateStop(stops.length - 1, solidActiveHex)}
              title={`Replace last stop with active crayon (${solidActiveHex})`}
              className="inline-flex items-center justify-center gap-1 px-2 py-0.5 rounded-md border border-[#E2D9C7] bg-white hover:bg-[#F5F0E6] text-[9.5px] font-semibold text-[#5C5141] cursor-pointer transition-colors"
            >
              <span
                className="w-2.5 h-2.5 rounded-full border border-black/20 shrink-0"
                style={{backgroundColor: solidActiveHex}}
              />
              <span>Use Crayon</span>
            </button>
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-[#ECE4D6]">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={handleSave}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#DC2626] hover:bg-[#B91C1C] text-white text-[11px] font-semibold cursor-pointer transition-colors shadow-2xs"
          >
            <Save className="w-3 h-3" />
            <span>{editingId ? 'Update Gradient' : 'Save Custom Gradient'}</span>
          </button>

          {applyTargets?.map((target) => (
            <button
              key={target.label}
              type="button"
              onClick={() => target.onApply(buildPreset())}
              className={`inline-flex items-center gap-1 px-2 py-1 rounded-md border text-[10.5px] font-semibold cursor-pointer transition-colors ${
                target.variant === 'primary'
                  ? 'bg-[#DC2626]/10 border-[#DC2626] text-[#B91C1C] hover:bg-[#DC2626]/15'
                  : 'bg-white border-[#D4C9B4] text-[#3D352A] hover:bg-[#F5F0E6]'
              }`}
            >
              {target.label}
            </button>
          ))}
        </div>

        {editingId && onDelete && (
          <button
            type="button"
            onClick={() => onDelete(editingId)}
            className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[10.5px] font-semibold text-[#B91C1C] hover:bg-[#FEE2E2] cursor-pointer transition-colors"
          >
            <Trash2 className="w-3 h-3" />
            <span>Delete</span>
          </button>
        )}
      </div>
    </div>
  );
};
