import React, {useEffect} from 'react';
import {X} from 'lucide-react';
import {
  ALL_BUILT_IN_CRAYONS,
  CRAYON_COLLECTIONS,
  PAPER_STOCKS,
} from '../data/crayons64';
import {STENCIL_SHAPES} from '../data/stencilShapes';

interface StudioAboutModalProps {
  open: boolean;
  onClose: () => void;
}

export const StudioAboutModal: React.FC<StudioAboutModalProps> = ({
  open,
  onClose,
}) => {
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
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-[2px] p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="studio-about-title"
        className="w-full max-w-md rounded-2xl bg-[#FCF9F2] border border-[#D4C9B4] shadow-[0_24px_48px_-12px_rgba(30,22,10,0.38)] overflow-hidden"
      >
        <div className="flex items-center justify-between gap-3 px-5 py-3.5 border-b border-[#EAE1D0] bg-[#F5F0E6]">
          <h2
            id="studio-about-title"
            className="font-display text-lg font-bold text-[#1F1B16]"
          >
            About Crayon 64 Studio
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close about dialog"
            className="p-1.5 rounded-lg text-[#5C5141] hover:text-[#1F1B16] hover:bg-[#E7DFCE] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div className="flex items-center gap-4">
            {/* Classic Crayon Emblem */}
            <div
              aria-hidden="true"
              className="w-14 h-14 rounded-xl crayola-box-yellow border-2 border-[#C99E00] flex items-center justify-center shrink-0 shadow-xs"
            >
              <svg
                viewBox="0 0 48 48"
                className="w-9 h-9"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M34 8L40 14L17 37L9 39L11 31L34 8Z"
                  fill="#007A33"
                  stroke="#1E1A14"
                  strokeWidth="2"
                  strokeLinejoin="round"
                />
                <path
                  d="M29 13L35 19"
                  stroke="#1E1A14"
                  strokeWidth="2"
                />
                <path
                  d="M15 27L21 33"
                  stroke="#1E1A14"
                  strokeWidth="2"
                />
                <path
                  d="M9 39L14 37.5L10.5 34L9 39Z"
                  fill="#1E1A14"
                />
              </svg>
            </div>

            <div>
              <h3 className="font-display text-xl font-bold text-[#1F1B16]">
                Crayon 64 Studio
              </h3>
              <p className="text-xs leading-relaxed text-[#5C5141] mt-0.5">
                Draw exclusively with wax crayons from classic 64-crayon boxes
                on a realistic textured paper canvas.
              </p>
            </div>
          </div>

          <div className="divide-y divide-[#EAE1D0] border border-[#E5DCCB] rounded-xl bg-[#FAF6EC] text-xs">
            <div className="px-3.5 py-2.5 flex items-center justify-between gap-3">
              <span className="font-semibold text-[#2E271E]">
                Built-in Wax Crayons
              </span>
              <span className="font-mono tabular-nums text-[#007A33] font-semibold">
                {ALL_BUILT_IN_CRAYONS.length} colors ({CRAYON_COLLECTIONS.length} boxes)
              </span>
            </div>
            <div className="px-3.5 py-2.5 flex items-center justify-between gap-3">
              <span className="font-semibold text-[#2E271E]">
                Construction Papers
              </span>
              <span className="font-mono tabular-nums text-[#5C5141]">
                {PAPER_STOCKS.length} stocks + Custom Tint
              </span>
            </div>
            <div className="px-3.5 py-2.5 flex items-center justify-between gap-3">
              <span className="font-semibold text-[#2E271E]">
                Stencils & Wax Stamps
              </span>
              <span className="font-mono tabular-nums text-[#5C5141]">
                {STENCIL_SHAPES.length} shapes
              </span>
            </div>
            <div className="px-3.5 py-2.5 flex items-center justify-between gap-3">
              <span className="font-semibold text-[#2E271E]">
                Export Formats
              </span>
              <span className="text-[#5C5141] text-right">
                PNG, JPEG, BMP, GIF, AVI, MOV, MP4, Flipbook
              </span>
            </div>
          </div>

          <p className="text-[11px] leading-relaxed text-[#6B5F4E]">
            All drawing, paper grain, wax crumb physics, audio synthesis, and
            video encoding run directly in your browser.
          </p>
        </div>

        <div className="px-5 py-3 border-t border-[#EAE1D0] bg-[#F5F0E6] flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg text-xs font-semibold text-white bg-[#007A33] hover:bg-[#006329] transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
