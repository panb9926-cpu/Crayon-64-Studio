import React, {useMemo, useState} from 'react';
import {
  Grid,
  Palette,
  PartyPopper,
  Sparkles,
  Wand2,
} from 'lucide-react';
import {
  ALL_BUILT_IN_CRAYONS,
  CrayonColor,
  CrayonSizeId,
  CrayonTipMode,
  getCrayonSwatchBackground,
} from '../data/crayons64';
import {crayonAudio} from '../utils/crayonAudio';

interface KidsCrayonTrayProps {
  selectedCrayon: CrayonColor;
  onSelectCrayon: (crayon: CrayonColor) => void;
  tipMode: CrayonTipMode;
  onChangeTipMode: (mode: CrayonTipMode) => void;
  crayonSizeId: CrayonSizeId;
  onChangeCrayonSize: (sizeId: CrayonSizeId) => void;
  onSharpenActive: () => void;
  onConfettiBlast: () => void;
  onGlitterBlast: () => void;
  onSwitchToFullBox?: () => void;
}

const KIDS_CRAYON_IDS = [
  'crayon-0-6', // Red
  'crayon-2-9', // Orange
  'crayon-2-4', // Yellow
  'crayon-2-0', // Yellow Green
  'crayon-1-11', // Green
  'crayon-1-7', // Robin's Egg Blue
  'crayon-1-5', // Sky Blue
  'crayon-1-1', // Blue
  'crayon-0-12', // Violet (Purple)
  'crayon-0-9', // Magenta
  'crayon-2-15', // Carnation Pink
  'crayon-3-10', // Peach
  'crayon-3-15', // Brown
  'crayon-0-0', // Black
  'crayon-0-1', // Gray
  'crayon-0-3', // White
  'crayon-rainbow-0-0', // Classic Rainbow Swirl
  'crayon-rainbow-0-2', // Neon Prism
  'crayon-rainbow-0-7', // Cotton Candy Swirl
  'crayon-rainbow-0-10', // Unicorn Prism
];

const KIDS_SIZE_OPTIONS: {
  id: CrayonSizeId;
  label: string;
  dotPx: number;
}[] = [
  {id: 'xs', label: 'Fine', dotPx: 6},
  {id: 'md', label: 'Regular', dotPx: 10},
  {id: 'xl', label: 'Big', dotPx: 14},
  {id: '3xl', label: 'Jumbo', dotPx: 18},
  {id: '6xl', label: 'Super', dotPx: 22},
];

export const KidsCrayonTray: React.FC<KidsCrayonTrayProps> = ({
  selectedCrayon,
  onSelectCrayon,
  tipMode,
  onChangeTipMode,
  crayonSizeId,
  onChangeCrayonSize,
  onSharpenActive,
  onConfettiBlast,
  onGlitterBlast,
  onSwitchToFullBox,
}) => {
  const [sharpenBurst, setSharpenBurst] = useState(false);

  const kidsCrayons = useMemo(() => {
    const map = new Map<string, CrayonColor>();
    for (const c of ALL_BUILT_IN_CRAYONS) {
      map.set(c.id, c);
    }
    const list = KIDS_CRAYON_IDS.map((id) => map.get(id)).filter(
      (c): c is CrayonColor => Boolean(c)
    );
    // Keep current custom/extra crayon visible if chosen externally
    if (!list.some((c) => c.id === selectedCrayon.id)) {
      return [selectedCrayon, ...list];
    }
    return list;
  }, [selectedCrayon]);

  const activeSize =
    KIDS_SIZE_OPTIONS.find((s) => s.id === crayonSizeId) ?? KIDS_SIZE_OPTIONS[1];

  const handlePickCrayon = (crayon: CrayonColor) => {
    crayonAudio.playCartoonPop(1.08);
    onSelectCrayon(crayon);
  };

  const handleSharpen = () => {
    setSharpenBurst(true);
    onSharpenActive();
    window.setTimeout(() => setSharpenBurst(false), 450);
  };

  return (
    <aside
      aria-label="Kids Crayon Box"
      className="w-full select-none rounded-3xl border-[3px] border-[#E0A900] bg-gradient-to-b from-[#FFE66D] via-[#FFD43B] to-[#F4B900] shadow-[0_18px_36px_-10px_rgba(48,35,10,0.3)] hover:shadow-[0_22px_42px_-10px_rgba(48,35,10,0.36)] transition-shadow duration-300 overflow-hidden animate-crayon-box-slide-in"
    >
      {/* Top Cheerful Banner */}
      <div className="px-4 py-3 bg-[#007A33] text-white flex items-center justify-between gap-2 border-b-[3px] border-[#005924]">
        <div className="flex items-center gap-2.5 min-w-0">
          <span
            className="w-7 h-7 rounded-full border-2 border-white shadow-sm shrink-0"
            style={{background: getCrayonSwatchBackground(selectedCrayon)}}
            aria-hidden="true"
          />
          <div className="min-w-0">
            <div className="text-[11px] font-bold uppercase tracking-wide text-[#FFE66D]">
              Kids Crayon Box
            </div>
            <div className="font-display text-base font-bold leading-tight truncate">
              {selectedCrayon.name}
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={handleSharpen}
          className="inline-flex items-center gap-1.5 min-h-[40px] px-3 py-1.5 rounded-xl bg-[#FFE66D] hover:bg-[#FFF09E] hover:-translate-y-0.5 hover:shadow-sm active:translate-y-0 active:scale-95 text-[#1E1A14] text-xs font-extrabold shadow-xs transition-all duration-200 cursor-pointer whitespace-nowrap shrink-0"
        >
          <Sparkles className={`w-4 h-4 ${sharpenBurst ? 'animate-spin' : ''}`} />
          <span>{sharpenBurst ? 'Sharp!' : 'Sharpen'}</span>
        </button>
      </div>

      {/* Big Tactile Crayon Swatches Grid */}
      <div className="p-3.5 bg-[#2C241B] m-2.5 rounded-2xl shadow-[inset_0_6px_14px_rgba(0,0,0,0.45)] border border-[#1A1510]">
        <div className="grid grid-cols-4 gap-2.5">
          {kidsCrayons.map((crayon) => {
            const isSelected = selectedCrayon.id === crayon.id;
            const isRainbow = Boolean(
              crayon.rainbowStops && crayon.rainbowStops.length >= 2
            );
            const gradId = `kids-rb-${crayon.id}`;
            const tipFill = isRainbow ? `url(#${gradId})` : crayon.hex;

            return (
              <button
                key={crayon.id}
                type="button"
                onClick={() => handlePickCrayon(crayon)}
                aria-label={`${crayon.name} crayon`}
                aria-pressed={isSelected}
                title={crayon.name}
                className={`group relative flex flex-col items-center justify-end pt-2 pb-1.5 px-1 rounded-2xl min-h-[76px] transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-95 cursor-pointer focus-visible:outline-2 focus-visible:outline-white ${
                  isSelected
                    ? 'bg-white/18 ring-2 ring-[#FFE66D] -translate-y-1 shadow-[0_8px_16px_rgba(0,0,0,0.45)]'
                    : 'bg-white/5 hover:bg-white/14 hover:-translate-y-1.5 hover:scale-[1.03] hover:shadow-[0_8px_16px_rgba(255,230,109,0.2)]'
                }`}
              >
                <svg
                  viewBox="0 0 28 42"
                  className="w-7 h-10 overflow-visible shrink-0"
                  aria-hidden="true"
                >
                  {isRainbow && crayon.rainbowStops && (
                    <defs>
                      <linearGradient
                        id={gradId}
                        x1="0%"
                        y1="0%"
                        x2="100%"
                        y2="100%"
                      >
                        {crayon.rainbowStops.map((stopHex, idx) => (
                          <stop
                            key={idx}
                            offset={`${Math.round((idx / (crayon.rainbowStops!.length - 1)) * 100)}%`}
                            stopColor={stopHex}
                          />
                        ))}
                      </linearGradient>
                    </defs>
                  )}
                  <polygon
                    points="13,1 15,1 23,16 5,16"
                    fill={tipFill}
                    stroke="rgba(0,0,0,0.28)"
                    strokeWidth="0.9"
                  />
                  <rect
                    x="5"
                    y="16"
                    width="18"
                    height="24"
                    rx="2.5"
                    fill={isRainbow ? '#FAF3DE' : tipFill}
                    stroke="rgba(0,0,0,0.28)"
                    strokeWidth="0.9"
                  />
                  <rect x="5" y="19" width="18" height="2.6" fill="#1E1A14" fillOpacity="0.65" />
                  <rect x="5" y="34" width="18" height="2.6" fill="#1E1A14" fillOpacity="0.65" />
                  {isRainbow && (
                    <rect x="7" y="23.5" width="14" height="8" rx="1.5" fill={tipFill} />
                  )}
                </svg>
                <span className="mt-1 text-[10px] font-bold text-[#FAF6EA] truncate w-full text-center leading-tight">
                  {crayon.name.replace(' Swirl', '').replace(' (Purple)', '')}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Big Crayon Size & Tip Controls */}
      <div className="px-3.5 pb-3.5 space-y-2.5">
        <div className="rounded-2xl bg-[#FFFDF7] border border-[#DFC77A] p-2.5 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-extrabold text-[#3A2E00]">
              Crayon Size
            </span>
            <div className="flex items-center gap-1.5">
              {KIDS_SIZE_OPTIONS.map((opt) => {
                const active = activeSize.id === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      crayonAudio.playCartoonPop(1.2);
                      onChangeCrayonSize(opt.id);
                    }}
                    aria-pressed={active}
                    className={`inline-flex items-center gap-1.5 min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-extrabold border transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-[#007A33] text-white border-[#007A33] shadow-xs'
                        : 'bg-[#FFF7DC] text-[#3A2E00] border-[#E0C772] hover:bg-[#FFEEB8]'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className="rounded-full shrink-0 border border-black/20"
                      style={{
                        width: `${opt.dotPx}px`,
                        height: `${opt.dotPx}px`,
                        backgroundColor: active ? '#FFE66D' : '#1E1A14',
                      }}
                    />
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 pt-1 border-t border-[#EFE1AF]">
            <span className="text-xs font-extrabold text-[#3A2E00]">
              Tip Shape
            </span>
            <div className="flex items-center gap-1.5">
              {(
                [
                  {id: 'classic', label: 'Pointy Tip'},
                  {id: 'side', label: 'Wide Rub'},
                ] as const
              ).map((tip) => {
                const active =
                  tip.id === 'side' ? tipMode === 'side' : tipMode !== 'side';
                return (
                  <button
                    key={tip.id}
                    type="button"
                    onClick={() => onChangeTipMode(tip.id)}
                    aria-pressed={active}
                    className={`min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-extrabold border transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-[#DC2626] text-white border-[#DC2626] shadow-xs'
                        : 'bg-[#FFF7DC] text-[#3A2E00] border-[#E0C772] hover:bg-[#FFEEB8]'
                    }`}
                  >
                    {tip.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Fun Instant Surprise Buttons */}
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={onConfettiBlast}
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-3 py-2 rounded-2xl bg-[#EC4899] hover:bg-[#DB2777] active:scale-95 text-white text-xs font-extrabold shadow-xs transition-transform cursor-pointer whitespace-nowrap"
          >
            <PartyPopper className="w-4 h-4" />
            <span>Confetti Pop!</span>
          </button>
          <button
            type="button"
            onClick={onGlitterBlast}
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-3 py-2 rounded-2xl bg-[#7C3AED] hover:bg-[#6D28D9] active:scale-95 text-white text-xs font-extrabold shadow-xs transition-transform cursor-pointer whitespace-nowrap"
          >
            <Wand2 className="w-4 h-4" />
            <span>Magic Sparkles!</span>
          </button>
        </div>

        {onSwitchToFullBox && (
          <button
            type="button"
            onClick={onSwitchToFullBox}
            className="w-full inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3 py-1.5 rounded-xl bg-[#FFFDF7]/85 hover:bg-white text-[#3A2E00] text-xs font-bold border border-[#D4A700] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Palette className="w-3.5 h-3.5 text-[#007A33]" />
            <Grid className="w-3.5 h-3.5 text-[#007A33]" />
            <span>Need more colors? Switch to Studio Box</span>
          </button>
        )}
      </div>
    </aside>
  );
};
