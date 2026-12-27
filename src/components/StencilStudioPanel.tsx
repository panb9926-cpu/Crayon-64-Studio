import React, {useState} from 'react';
import {
  Check,
  ChevronDown,
  Lock,
  Move,
  PaintBucket,
  PenTool,
  RotateCcw,
  Shapes,
  Stamp,
  Unlock,
  X,
} from 'lucide-react';
import {
  ActiveStencilPlacement,
  contoursToSvgPath,
  getStencilShapeById,
  StampStyle,
  STENCIL_SHAPES,
  StencilCategory,
  StencilMode,
} from '../data/stencilShapes';

export interface StencilToolState {
  active: boolean;
  mode: StencilMode;
  placement: ActiveStencilPlacement;
  clipToStencil: boolean;
  stampStyle: StampStyle;
}

interface StencilStudioPanelProps {
  open: boolean;
  state: StencilToolState;
  activeCrayonHex: string;
  isPlayingAnimation: boolean;
  onToggleOpen: (next: boolean) => void;
  onChangeState: React.Dispatch<React.SetStateAction<StencilToolState>>;
  onTraceOutline: () => void;
  onFillStencil: () => void;
  onStampCenter: () => void;
}

export function StencilStudioPanel({
  open,
  state,
  activeCrayonHex,
  isPlayingAnimation,
  onToggleOpen,
  onChangeState,
  onTraceOutline,
  onFillStencil,
  onStampCenter,
}: StencilStudioPanelProps) {
  const [categoryFilter, setCategoryFilter] = useState<'all' | StencilCategory>(
    'all'
  );

  const selectedShape = getStencilShapeById(state.placement.shapeId);
  const filteredShapes =
    categoryFilter === 'all'
      ? STENCIL_SHAPES
      : STENCIL_SHAPES.filter((s) => s.category === categoryFilter);

  if (!open && !state.active) {
    return null;
  }

  return (
    <div className="w-full max-w-[1440px] mb-3 rounded-xl bg-[#FCF9F2] border border-[#D4C9B4] shadow-[0_10px_24px_-10px_rgba(30,22,10,0.16)] px-3.5 py-2.5">
      {/* Compact Active Controls Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2">
          {/* Shape Picker Drawer Toggle */}
          <button
            type="button"
            onClick={() => onToggleOpen(!open)}
            className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-lg border border-[#CEC2AC] bg-[#F5EFE2] hover:bg-[#EAE1CE] text-xs font-semibold text-[#1F1B16] transition-colors cursor-pointer whitespace-nowrap"
          >
            <svg
              width="16"
              height="16"
              viewBox="-1.1 -1.1 2.2 2.2"
              className="shrink-0"
              aria-hidden="true"
            >
              {selectedShape.openTrackWidth ? (
                <path
                  d={contoursToSvgPath(selectedShape.contours, 0, 0, 0.92, 0)}
                  fill="none"
                  stroke="#007A33"
                  strokeWidth="0.22"
                  strokeLinecap="round"
                />
              ) : (
                <path
                  d={contoursToSvgPath(selectedShape.contours, 0, 0, 0.92, 0)}
                  fill="#007A33"
                  fillOpacity="0.2"
                  stroke="#007A33"
                  strokeWidth="0.12"
                />
              )}
            </svg>
            <span>{selectedShape.name}</span>
            <ChevronDown
              className={`w-3.5 h-3.5 text-[#6B5F4E] transition-transform ${
                open ? 'rotate-180' : ''
              }`}
            />
          </button>

          {/* Stencil vs Wax Stamp Mode Segmented Switch */}
          <div
            role="group"
            aria-label="Overlay mode"
            className="flex items-center gap-0.5 p-0.5 rounded-lg bg-[#EAE2D3] border border-[#D4C9B4]"
          >
            <button
              type="button"
              onClick={() =>
                onChangeState((prev) => ({
                  ...prev,
                  active: true,
                  mode: 'stencil',
                }))
              }
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                state.active && state.mode === 'stencil'
                  ? 'bg-[#FCF9F2] text-[#007A33] shadow-2xs ring-1 ring-black/10'
                  : 'text-[#5C5141] hover:text-[#1F1B16]'
              }`}
            >
              <Shapes className="w-3.5 h-3.5" />
              <span>Stencil</span>
            </button>
            <button
              type="button"
              onClick={() =>
                onChangeState((prev) => ({
                  ...prev,
                  active: true,
                  mode: 'stamp',
                }))
              }
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                state.active && state.mode === 'stamp'
                  ? 'bg-[#FCF9F2] text-[#007A33] shadow-2xs ring-1 ring-black/10'
                  : 'text-[#5C5141] hover:text-[#1F1B16]'
              }`}
            >
              <Stamp className="w-3.5 h-3.5" />
              <span>Wax Stamp</span>
            </button>
          </div>

          {/* Mode-Specific Controls */}
          {state.active && state.mode === 'stencil' && (
            <>
              <button
                type="button"
                aria-pressed={state.clipToStencil}
                onClick={() =>
                  onChangeState((prev) => ({
                    ...prev,
                    clipToStencil: !prev.clipToStencil,
                  }))
                }
                title={
                  state.clipToStencil
                    ? 'Strokes stay inside stencil cutout'
                    : 'Free trace guide (strokes draw anywhere)'
                }
                className={`inline-flex items-center gap-1 h-8 px-2.5 rounded-lg border text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  state.clipToStencil
                    ? 'bg-[#007A33] text-white border-[#007A33]'
                    : 'bg-[#FCF9F2] text-[#3D352A] border-[#CEC2AC] hover:bg-[#EFE8D8]'
                }`}
              >
                {state.clipToStencil ? (
                  <Lock className="w-3.5 h-3.5" />
                ) : (
                  <Unlock className="w-3.5 h-3.5 text-[#6B5F4E]" />
                )}
                <span>{state.clipToStencil ? 'Cutout Mask On' : 'Free Guide'}</span>
              </button>

              <button
                type="button"
                disabled={isPlayingAnimation}
                onClick={onTraceOutline}
                title="Trace the stencil border using your active crayon"
                className="inline-flex items-center gap-1 h-8 px-2.5 rounded-lg border border-[#CEC2AC] bg-[#FCF9F2] hover:bg-[#EFE8D8] disabled:opacity-40 text-xs font-semibold text-[#1F1B16] transition-colors cursor-pointer whitespace-nowrap"
              >
                <PenTool className="w-3.5 h-3.5 text-[#007A33]" />
                <span>Trace Edge</span>
              </button>

              <button
                type="button"
                disabled={isPlayingAnimation}
                onClick={onFillStencil}
                title="Fill stencil cutout with textured crayon wax"
                className="inline-flex items-center gap-1 h-8 px-2.5 rounded-lg border border-[#CEC2AC] bg-[#FCF9F2] hover:bg-[#EFE8D8] disabled:opacity-40 text-xs font-semibold text-[#1F1B16] transition-colors cursor-pointer whitespace-nowrap"
              >
                <PaintBucket className="w-3.5 h-3.5 text-[#007A33]" />
                <span>Fill Wax</span>
              </button>
            </>
          )}

          {state.active && state.mode === 'stamp' && (
            <>
              <div
                role="group"
                aria-label="Stamp style"
                className="flex items-center gap-0.5 p-0.5 rounded-lg bg-[#EAE2D3] border border-[#D4C9B4]"
              >
                {(
                  [
                    {id: 'fill', label: 'Fill'},
                    {id: 'outline', label: 'Outline'},
                    {id: 'both', label: 'Both'},
                  ] as const
                ).map((opt) => {
                  const active = state.stampStyle === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() =>
                        onChangeState((prev) => ({
                          ...prev,
                          stampStyle: opt.id,
                        }))
                      }
                      className={`px-2 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                        active
                          ? 'bg-[#FCF9F2] text-[#007A33] shadow-2xs ring-1 ring-black/10'
                          : 'text-[#5C5141] hover:text-[#1F1B16]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                disabled={isPlayingAnimation}
                onClick={onStampCenter}
                title="Stamp a textured wax impression at center of sheet"
                className="inline-flex items-center gap-1 h-8 px-2.5 rounded-lg border border-[#CEC2AC] bg-[#FCF9F2] hover:bg-[#EFE8D8] disabled:opacity-40 text-xs font-semibold text-[#1F1B16] transition-colors cursor-pointer whitespace-nowrap"
              >
                <Stamp className="w-3.5 h-3.5 text-[#007A33]" />
                <span>Stamp Center</span>
              </button>
            </>
          )}
        </div>

        {/* Size, Rotation & Close */}
        <div className="flex flex-wrap items-center gap-3">
          {state.active && (
            <>
              <label className="flex items-center gap-1.5 text-xs font-semibold text-[#4A4033] whitespace-nowrap">
                <span>Size</span>
                <input
                  type="range"
                  min={40}
                  max={320}
                  step={4}
                  value={state.placement.radius}
                  onChange={(e) => {
                    const nextR = parseInt(e.target.value, 10);
                    onChangeState((prev) => ({
                      ...prev,
                      placement: {...prev.placement, radius: nextR},
                    }));
                  }}
                  aria-label="Shape size"
                  className="w-20 accent-[#007A33] cursor-pointer"
                />
                <span className="w-8 text-right font-mono tabular-nums text-[11px]">
                  {Math.round(state.placement.radius)}
                </span>
              </label>

              <label className="flex items-center gap-1.5 text-xs font-semibold text-[#4A4033] whitespace-nowrap">
                <span>Tilt</span>
                <input
                  type="range"
                  min={-180}
                  max={180}
                  step={5}
                  value={state.placement.rotationDeg}
                  onChange={(e) => {
                    const nextDeg = parseInt(e.target.value, 10);
                    onChangeState((prev) => ({
                      ...prev,
                      placement: {...prev.placement, rotationDeg: nextDeg},
                    }));
                  }}
                  aria-label="Shape rotation angle"
                  className="w-20 accent-[#007A33] cursor-pointer"
                />
                <span className="w-9 text-right font-mono tabular-nums text-[11px]">
                  {Math.round(state.placement.rotationDeg)}°
                </span>
              </label>

              {state.mode === 'stencil' && (
                <button
                  type="button"
                  onClick={() =>
                    onChangeState((prev) => ({
                      ...prev,
                      placement: {
                        ...prev.placement,
                        cx: 720,
                        cy: 405,
                        rotationDeg: 0,
                      },
                    }))
                  }
                  title="Center stencil and reset angle"
                  className="inline-flex items-center gap-1 h-7 px-2 rounded-md text-[11px] font-semibold text-[#4A4033] hover:bg-[#EFE8D8] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Reset</span>
                </button>
              )}
            </>
          )}

          <button
            type="button"
            onClick={() => {
              onToggleOpen(false);
              onChangeState((prev) => ({...prev, active: false}));
            }}
            title="Turn off stencil & wax stamp overlay"
            aria-label="Close stencil and stamp overlay"
            className="inline-flex items-center gap-1 h-7 px-2 rounded-md text-xs font-semibold text-[#4A4033] hover:bg-[#EFE8D8] transition-colors cursor-pointer whitespace-nowrap"
          >
            <X className="w-3.5 h-3.5" />
            <span>Off</span>
          </button>
        </div>
      </div>

      {/* Mode Hint Line */}
      {state.active && !open && (
        <div className="mt-1.5 pt-1.5 border-t border-[#ECE4D4] flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#6B5F4E]">
          <span>
            {state.mode === 'stencil' ? (
              <>
                <Move className="w-3 h-3 inline mr-1 -mt-0.5 text-[#007A33]" />
                Drag the stencil frame tab to move, corner to resize, or top stem to rotate. Color right over the cutout.
              </>
            ) : (
              <>
                <Stamp className="w-3 h-3 inline mr-1 -mt-0.5 text-[#007A33]" />
                Click anywhere on the textured paper to press a textured{' '}
                <strong className="text-[#3D352A] font-semibold">
                  {selectedShape.name}
                </strong>{' '}
                wax stamp.
              </>
            )}
          </span>
        </div>
      )}

      {/* Collapsible Shape Gallery Drawer */}
      {open && (
        <div className="mt-2.5 pt-2.5 border-t border-[#EAE1D0]">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
            <div
              role="tablist"
              aria-label="Shape categories"
              className="flex flex-wrap items-center gap-1 p-0.5 rounded-lg bg-[#EAE2D3] border border-[#D4C9B4]"
            >
              {(
                [
                  {id: 'all', label: `All Shapes · ${STENCIL_SHAPES.length}`},
                  {
                    id: 'geometry',
                    label: `Geometrical · ${
                      STENCIL_SHAPES.filter((s) => s.category === 'geometry').length
                    }`,
                  },
                  {
                    id: 'holiday',
                    label: `Holiday · ${
                      STENCIL_SHAPES.filter((s) => s.category === 'holiday').length
                    }`,
                  },
                  {
                    id: 'nature',
                    label: `Nature · ${
                      STENCIL_SHAPES.filter((s) => s.category === 'nature').length
                    }`,
                  },
                  {
                    id: 'fun',
                    label: `Fun · ${
                      STENCIL_SHAPES.filter((s) => s.category === 'fun').length
                    }`,
                  },
                ] as const
              ).map((tab) => {
                const active = categoryFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setCategoryFilter(tab.id)}
                    className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-[#FCF9F2] text-[#007A33] shadow-2xs ring-1 ring-black/10'
                        : 'text-[#5C5141] hover:text-[#1F1B16]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <span className="text-[11px] text-[#6B5F4E]">
              Active color previewed on stamp
            </span>
          </div>

          <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-2 max-h-56 overflow-y-auto pr-1">
            {filteredShapes.map((shape) => {
              const selected = shape.id === state.placement.shapeId && state.active;
              const mainPath = contoursToSvgPath(shape.contours, 0, 0, 0.85, 0);
              const detailPath = shape.detailContours
                ? contoursToSvgPath(shape.detailContours, 0, 0, 0.85, 0)
                : '';
              return (
                <button
                  key={shape.id}
                  type="button"
                  onClick={() => {
                    onChangeState((prev) => ({
                      ...prev,
                      active: true,
                      placement: {...prev.placement, shapeId: shape.id},
                    }));
                  }}
                  className={`group relative flex flex-col items-center justify-center gap-1 p-2 rounded-lg border text-center transition-all cursor-pointer ${
                    selected
                      ? 'bg-[#EBF4EE] border-[#007A33] ring-1 ring-[#007A33]'
                      : 'bg-[#F6F1E5] border-[#DCD1BC] hover:bg-[#EFE7D6] hover:border-[#C2B397]'
                  }`}
                >
                  {selected && (
                    <span
                      aria-hidden="true"
                      className="absolute top-1 right-1 text-[#007A33]"
                    >
                      <Check className="w-3 h-3" />
                    </span>
                  )}
                  <svg
                    width="34"
                    height="34"
                    viewBox="-1.05 -1.05 2.1 2.1"
                    className="shrink-0"
                    aria-hidden="true"
                  >
                    {shape.openTrackWidth ? (
                      <path
                        d={mainPath}
                        fill="none"
                        stroke={activeCrayonHex}
                        strokeWidth={shape.openTrackWidth * 0.95}
                        strokeLinecap="round"
                      />
                    ) : (
                      <>
                        <path
                          d={mainPath}
                          fill={activeCrayonHex}
                          fillOpacity={selected ? '0.88' : '0.68'}
                          stroke="#2B251D"
                          strokeOpacity="0.65"
                          strokeWidth="0.06"
                          strokeLinejoin="round"
                        />
                        {detailPath && (
                          <path
                            d={detailPath}
                            fill="none"
                            stroke="#FCF9F2"
                            strokeOpacity="0.9"
                            strokeWidth="0.06"
                            strokeLinecap="round"
                          />
                        )}
                      </>
                    )}
                  </svg>
                  <span className="text-[11px] font-semibold text-[#2E271E] leading-tight truncate w-full">
                    {shape.name}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
