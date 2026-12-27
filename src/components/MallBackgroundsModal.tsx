import React, {useEffect, useState} from 'react';
import {
  Building2,
  Check,
  Eye,
  RotateCcw,
  Sparkles,
  X,
} from 'lucide-react';
import {
  MALL_BACKGROUNDS,
  MallBackgroundScene,
} from '../data/mallBackgrounds';

export interface MallBackgroundsModalProps {
  open: boolean;
  activeDeskBgId: string | null;
  backdropBlur: number;
  backdropDim: number;
  onSelectDeskBg: (id: string | null) => void;
  onChangeBackdropBlur: (blurPx: number) => void;
  onChangeBackdropDim: (dimPct: number) => void;
  onUseAsTraceGuide: (scene: MallBackgroundScene) => void;
  onConvertToCrayonArt: (scene: MallBackgroundScene) => void;
  onClose: () => void;
}

export const MallBackgroundsModal: React.FC<MallBackgroundsModalProps> = ({
  open,
  activeDeskBgId,
  backdropBlur,
  backdropDim,
  onSelectDeskBg,
  onChangeBackdropBlur,
  onChangeBackdropDim,
  onUseAsTraceGuide,
  onConvertToCrayonArt,
  onClose,
}) => {
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="mall-bg-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-[2px]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-4xl rounded-2xl bg-[#FCF9F2] border border-[#D4C9B4] shadow-[0_24px_48px_-12px_rgba(20,16,10,0.42)] overflow-hidden flex flex-col max-h-[90vh] text-[#1F1B16]">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-5 py-3.5 border-b border-[#EAE1D0] bg-[#F5F0E6]">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-[#007A33] text-white flex items-center justify-center shrink-0">
              <Building2 className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h2
                id="mall-bg-modal-title"
                className="font-display text-base font-bold text-[#1F1B16] truncate"
              >
                Mall Background Images
              </h2>
              <p className="text-[11px] text-[#6B5F4E] truncate">
                Set a shopping mall backdrop behind your studio desk, trace over it, or turn it into crayon art
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            {activeDeskBgId && (
              <button
                type="button"
                onClick={() => onSelectDeskBg(null)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold text-[#4A4033] bg-[#EAE2D3] hover:bg-[#DFD5C2] transition-colors cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Classic Desk</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close mall backgrounds dialog"
              className="p-1.5 rounded-lg text-[#5C5141] hover:text-[#1F1B16] hover:bg-[#E7DFCE] transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="p-5 overflow-y-auto space-y-5">
          {/* Backdrop Tuning Controls (visible when a mall backdrop is active) */}
          {activeDeskBgId && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pb-4 border-b border-[#EAE1D0]">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label
                    htmlFor="mall-bg-blur-slider"
                    className="text-xs font-semibold text-[#3D352A]"
                  >
                    Backdrop Soft Blur
                  </label>
                  <span className="text-xs font-mono font-semibold text-[#007A33] tabular-nums">
                    {backdropBlur} px
                  </span>
                </div>
                <input
                  id="mall-bg-blur-slider"
                  type="range"
                  min={0}
                  max={14}
                  step={1}
                  value={backdropBlur}
                  onChange={(e) =>
                    onChangeBackdropBlur(parseInt(e.target.value, 10))
                  }
                  className="w-full accent-[#007A33] cursor-pointer"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label
                    htmlFor="mall-bg-dim-slider"
                    className="text-xs font-semibold text-[#3D352A]"
                  >
                    Contrast Scrim
                  </label>
                  <span className="text-xs font-mono font-semibold text-[#007A33] tabular-nums">
                    {backdropDim}%
                  </span>
                </div>
                <input
                  id="mall-bg-dim-slider"
                  type="range"
                  min={0}
                  max={70}
                  step={5}
                  value={backdropDim}
                  onChange={(e) =>
                    onChangeBackdropDim(parseInt(e.target.value, 10))
                  }
                  className="w-full accent-[#007A33] cursor-pointer"
                />
              </div>
            </div>
          )}

          {/* 6 Mall Scene Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {MALL_BACKGROUNDS.map((scene) => {
              const isActive = activeDeskBgId === scene.id;
              const imgFailed = Boolean(failedImages[scene.id]);
              return (
                <article
                  key={scene.id}
                  className={`flex flex-col rounded-xl border overflow-hidden transition-colors ${
                    isActive
                      ? 'border-[#007A33] ring-2 ring-[#007A33]/30 bg-[#F2F9F4]'
                      : 'border-[#D4C9B4] bg-[#FAF6EC]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onSelectDeskBg(isActive ? null : scene.id)}
                    aria-pressed={isActive}
                    className="relative aspect-[16/9] w-full overflow-hidden bg-[#2E271E] text-left cursor-pointer group focus-visible:outline-2 focus-visible:outline-[#007A33]"
                  >
                    {imgFailed ? (
                      <div
                        className="w-full h-full flex flex-col items-center justify-center gap-1.5 text-white px-4 text-center"
                        style={{background: scene.fallbackGradient}}
                      >
                        <Building2 className="w-6 h-6 opacity-90" />
                        <span className="text-xs font-semibold">
                          {scene.title}
                        </span>
                      </div>
                    ) : (
                      <img
                        src={scene.imageUrl}
                        alt={scene.title}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setFailedImages((prev) => ({
                            ...prev,
                            [scene.id]: true,
                          }))
                        }
                        className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-[1.03]"
                      />
                    )}
                    <div className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-black/75 via-black/30 to-transparent pointer-events-none" />
                    <div className="absolute inset-x-0 bottom-0 px-3 py-2 flex items-end justify-between gap-2 text-white">
                      <span className="text-xs font-bold truncate drop-shadow-xs">
                        {scene.title}
                      </span>
                      {isActive && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold shrink-0">
                          <Check className="w-3.5 h-3.5" />
                          <span>Active</span>
                        </span>
                      )}
                    </div>
                  </button>

                  <div className="p-3 flex-1 flex flex-col gap-2.5">
                    <div>
                      <div className="text-[11px] text-[#6B5F4E] mb-1">
                        {scene.atmosphere}
                      </div>
                      <p className="text-xs leading-relaxed text-[#4A4033]">
                        {scene.description}
                      </p>
                    </div>

                    <div className="mt-auto pt-2 border-t border-[#EAE1D0] flex flex-col gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          onSelectDeskBg(isActive ? null : scene.id)
                        }
                        className={`w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                          isActive
                            ? 'bg-[#007A33] text-white hover:bg-[#006329]'
                            : 'bg-[#EAE2D3] text-[#2E271E] hover:bg-[#DFD5C2]'
                        }`}
                      >
                        <Building2 className="w-3.5 h-3.5 shrink-0" />
                        <span>
                          {isActive ? 'Remove Backdrop' : 'Set as Backdrop'}
                        </span>
                      </button>

                      <div className="grid grid-cols-2 gap-1.5">
                        <button
                          type="button"
                          onClick={() => onUseAsTraceGuide(scene)}
                          className="inline-flex items-center justify-center gap-1 px-2 py-1.5 rounded-lg text-[11px] font-semibold border border-[#D4C9B4] bg-white text-[#3D352A] hover:bg-[#EFE8D8] transition-colors cursor-pointer whitespace-nowrap"
                        >
                          <Eye className="w-3 h-3 text-[#007A33] shrink-0" />
                          <span>Trace Guide</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onConvertToCrayonArt(scene)}
                          className="inline-flex items-center justify-center gap-1 px-2 py-1.5 rounded-lg text-[11px] font-semibold border border-[#D4C9B4] bg-white text-[#3D352A] hover:bg-[#EFE8D8] transition-colors cursor-pointer whitespace-nowrap"
                        >
                          <Sparkles className="w-3 h-3 text-[#007A33] shrink-0" />
                          <span>Crayon Art</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-3 border-t border-[#EAE1D0] bg-[#F5F0E6] flex items-center justify-between gap-3">
          <span className="text-[11px] text-[#6B5F4E]">
            Tip: Backdrop images stay outside your exported artwork unless converted to crayon art.
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg text-xs font-semibold text-white bg-[#007A33] hover:bg-[#006329] transition-colors cursor-pointer whitespace-nowrap"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
