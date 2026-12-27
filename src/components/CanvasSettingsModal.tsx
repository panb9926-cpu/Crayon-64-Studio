import React, {useEffect, useState} from 'react';
import {
  ArrowLeftRight,
  Crop,
  FlipHorizontal2,
  FlipVertical2,
  Grid3X3,
  Layers,
  Lock,
  Maximize2,
  Palette,
  Pencil,
  Plus,
  RotateCcw,
  RotateCw,
  Ruler,
  SlidersHorizontal,
  Sparkles,
  SunMedium,
  Trash2,
  Unlock,
  X,
} from 'lucide-react';
import {CustomGradientBuilder} from './CustomGradientBuilder';
import {
  CANVAS_RESOLUTION_PRESETS,
  CanvasAspectMask,
  CanvasFrameStyle,
  CanvasGuideMode,
  CanvasPaperCorners,
  CanvasResizeMode,
  CanvasSettingsConfig,
  CanvasTransformAction,
  clampCanvasDimension,
  DEFAULT_CANVAS_SETTINGS,
  formatAspectRatioLabel,
  formatGradientCss,
  GRADIENT_PRESETS,
  GradientPreset,
  MAX_CANVAS_DIM,
  MIN_CANVAS_DIM,
} from '../utils/gradientConfig';

interface CanvasSettingsModalProps {
  open: boolean;
  settings: CanvasSettingsConfig;
  paperDeepRelief: boolean;
  customGradients: GradientPreset[];
  activeCrayonHex: string;
  onChangeSettings: (next: CanvasSettingsConfig) => void;
  onTogglePaperDeepRelief: () => void;
  onTransformCanvas?: (action: CanvasTransformAction) => void;
  onSaveCustomGradient: (preset: GradientPreset) => void;
  onDeleteCustomGradient: (id: string) => void;
  onClose: () => void;
}

const GUIDE_MODES: {id: CanvasGuideMode; label: string}[] = [
  {id: 'none', label: 'None'},
  {id: 'thirds', label: 'Rule of Thirds'},
  {id: 'grid', label: 'Square Grid'},
  {id: 'dots', label: 'Dot Matrix'},
  {id: 'isometric', label: 'Isometric'},
  {id: 'crosshair', label: 'Center Cross'},
  {id: 'diagonal', label: 'Diagonals'},
  {id: 'safe-margin', label: 'Safe Margins'},
];

const GUIDE_COLORS = [
  {hex: '#DC2626', label: 'Crimson Red'},
  {hex: '#1F2937', label: 'Charcoal'},
  {hex: '#2563EB', label: 'Cobalt Blue'},
  {hex: '#78350F', label: 'Warm Sepia'},
  {hex: '#0F766E', label: 'Studio Teal'},
];

const FRAME_STYLES: {id: CanvasFrameStyle; label: string}[] = [
  {id: 'none', label: 'Frameless'},
  {id: 'hairline', label: 'Hairline'},
  {id: 'crimson', label: 'Red Accent'},
  {id: 'wood', label: 'Gallery Wood'},
  {id: 'gallery-mat', label: 'Museum Mat'},
  {id: 'kraft-board', label: 'Kraft Board'},
  {id: 'pastel-frame', label: 'Pastel Frame'},
  {id: 'midnight', label: 'Midnight'},
];

const PAPER_CORNER_OPTIONS: {id: CanvasPaperCorners; label: string}[] = [
  {id: 'sharp', label: 'Sharp'},
  {id: 'soft', label: 'Soft'},
  {id: 'rounded', label: 'Rounded'},
];

const ASPECT_MASK_OPTIONS: {id: CanvasAspectMask; label: string}[] = [
  {id: 'full', label: '16:9 Full'},
  {id: 'square', label: '1:1 Square'},
  {id: 'portrait', label: '3:4 Card'},
  {id: 'cinema', label: '2.35:1 Wide'},
];

const ZOOM_PRESETS = [50, 75, 100, 125, 150, 200] as const;

export const CanvasSettingsModal: React.FC<CanvasSettingsModalProps> = ({
  open,
  settings,
  paperDeepRelief,
  customGradients,
  activeCrayonHex,
  onChangeSettings,
  onTogglePaperDeepRelief,
  onTransformCanvas,
  onSaveCustomGradient,
  onDeleteCustomGradient,
  onClose,
}) => {
  const [builderOpen, setBuilderOpen] = useState(false);
  const [editingPreset, setEditingPreset] = useState<GradientPreset | null>(null);
  const [builderSeed, setBuilderSeed] = useState(0);
  const [draftWidth, setDraftWidth] = useState<string>(String(settings.canvasWidth));
  const [draftHeight, setDraftHeight] = useState<string>(String(settings.canvasHeight));
  const [lockResAspect, setLockResAspect] = useState<boolean>(true);

  useEffect(() => {
    setDraftWidth(String(settings.canvasWidth));
    setDraftHeight(String(settings.canvasHeight));
  }, [settings.canvasWidth, settings.canvasHeight, open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const activeW = settings.canvasWidth;
  const activeH = settings.canvasHeight;
  const activeRatio = formatAspectRatioLabel(activeW, activeH);
  const activeMp = ((activeW * activeH) / 1_000_000).toFixed(2);
  const parsedDraftW = parseInt(draftWidth, 10);
  const parsedDraftH = parseInt(draftHeight, 10);
  const clampedDraftW = Number.isNaN(parsedDraftW)
    ? activeW
    : clampCanvasDimension(parsedDraftW);
  const clampedDraftH = Number.isNaN(parsedDraftH)
    ? activeH
    : clampCanvasDimension(parsedDraftH);
  const isDraftChanged = clampedDraftW !== activeW || clampedDraftH !== activeH;
  const isHighResWarning = clampedDraftW * clampedDraftH > 2560 * 1440;

  const applyResolution = (
    nextW: number,
    nextH: number,
    overrideMode?: CanvasResizeMode
  ) => {
    const w = clampCanvasDimension(nextW);
    const h = clampCanvasDimension(nextH);
    setDraftWidth(String(w));
    setDraftHeight(String(h));
    onChangeSettings({
      ...settings,
      canvasWidth: w,
      canvasHeight: h,
      resizeMode: overrideMode ?? settings.resizeMode,
    });
  };

  const handleDraftWidthChange = (val: string) => {
    setDraftWidth(val);
    const n = parseInt(val, 10);
    if (lockResAspect && !Number.isNaN(n) && n > 0) {
      const scaledH = clampCanvasDimension((n * activeH) / Math.max(1, activeW));
      setDraftHeight(String(scaledH));
    }
  };

  const handleDraftHeightChange = (val: string) => {
    setDraftHeight(val);
    const n = parseInt(val, 10);
    if (lockResAspect && !Number.isNaN(n) && n > 0) {
      const scaledW = clampCanvasDimension((n * activeW) / Math.max(1, activeH));
      setDraftWidth(String(scaledW));
    }
  };

  const handleSwapOrientation = () => {
    applyResolution(activeH, activeW);
  };

  const pg = settings.paperGradient;
  const sg = settings.strokeGradient;

  const updatePaperGrad = (patch: Partial<typeof pg>) =>
    onChangeSettings({
      ...settings,
      paperGradient: {...pg, ...patch},
    });

  const updateStrokeGrad = (patch: Partial<typeof sg>) =>
    onChangeSettings({
      ...settings,
      strokeGradient: {...sg, ...patch},
    });

  const openNewBuilder = () => {
    setEditingPreset(null);
    setBuilderSeed((n) => n + 1);
    setBuilderOpen(true);
  };

  const openEditBuilder = (preset: GradientPreset) => {
    setEditingPreset(preset);
    setBuilderSeed((n) => n + 1);
    setBuilderOpen(true);
  };

  const handleSaveFromBuilder = (preset: GradientPreset) => {
    onSaveCustomGradient(preset);
    // Keep any active slot using this edited gradient updated live
    onChangeSettings({
      ...settings,
      paperGradient:
        pg.presetId === preset.id
          ? {...pg, stops: preset.stops}
          : pg,
      strokeGradient:
        sg.presetId === preset.id
          ? {...sg, stops: preset.stops}
          : sg,
    });
    setEditingPreset(null);
    setBuilderOpen(false);
  };

  const handleDeleteCustom = (id: string) => {
    onDeleteCustomGradient(id);
    if (editingPreset?.id === id) {
      setEditingPreset(null);
      setBuilderOpen(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Canvas Settings"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-[2px]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-2xl max-h-[88vh] flex flex-col rounded-2xl bg-[#FCF9F2] border border-[#D4C9B4] shadow-[0_28px_64px_-16px_rgba(20,12,8,0.48)] text-[#1F1B16] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-5 py-3.5 border-b border-[#EAE1D0] bg-[#F5F0E6]">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-[#DC2626] text-white flex items-center justify-center shadow-xs shrink-0">
              <SlidersHorizontal className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm font-bold leading-tight text-[#1F1B16]">
                Canvas & Gradient Settings
              </h2>
              <p className="text-[11px] text-[#6B5F4E]">
                {activeW} × {activeH} px · {activeRatio} Sheet · {activeMp} MP
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Canvas Settings"
            className="p-1.5 rounded-lg text-[#5C5141] hover:bg-[#EAE2D3] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5 text-xs">
          {/* 0. Canvas Resolution */}
          <section className="rounded-xl border border-[#D8CBB3] bg-white/85 p-3.5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex items-center gap-1.5 font-bold text-[#1F1B16]">
                <Ruler className="w-3.5 h-3.5 text-[#DC2626]" />
                <span>Canvas Resolution</span>
              </div>
              <span className="font-mono text-[11px] font-semibold text-[#DC2626] tabular-nums">
                {activeW} × {activeH} px ({activeRatio})
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
              {CANVAS_RESOLUTION_PRESETS.map((preset) => {
                const isSelected =
                  activeW === preset.width && activeH === preset.height;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => applyResolution(preset.width, preset.height)}
                    className={`flex flex-col items-start px-2.5 py-1.5 rounded-lg border text-left transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[#DC2626] text-white border-[#DC2626] shadow-2xs'
                        : 'bg-[#FCF9F2] text-[#2E271E] border-[#D4C9B4] hover:bg-[#EFE8D8]'
                    }`}
                  >
                    <span className="text-[11px] font-semibold leading-tight whitespace-nowrap">
                      {preset.label}
                    </span>
                    <span
                      className={`font-mono text-[10px] tabular-nums leading-tight mt-0.5 ${
                        isSelected ? 'text-white/85' : 'text-[#6B5F4E]'
                      }`}
                    >
                      {preset.width} × {preset.height}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr_auto] gap-2 items-end pt-1">
              <label className="flex flex-col gap-1">
                <span className="text-[10.5px] font-semibold text-[#4A4033]">
                  Width ({MIN_CANVAS_DIM}–{MAX_CANVAS_DIM})
                </span>
                <div className="flex items-center gap-1 bg-white border border-[#CFC3AC] rounded-lg px-2.5 py-1.5">
                  <input
                    type="number"
                    min={MIN_CANVAS_DIM}
                    max={MAX_CANVAS_DIM}
                    step={10}
                    value={draftWidth}
                    onChange={(e) => handleDraftWidthChange(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && isDraftChanged) {
                        applyResolution(clampedDraftW, clampedDraftH);
                      }
                    }}
                    aria-label="Canvas width in pixels"
                    className="w-full font-mono text-xs font-semibold text-[#1F1B16] bg-transparent focus:outline-none tabular-nums"
                  />
                  <span className="text-[10px] font-mono text-[#7A6D5B]">px</span>
                </div>
              </label>

              <button
                type="button"
                onClick={handleSwapOrientation}
                title="Swap width and height (rotate orientation)"
                aria-label="Swap canvas width and height"
                className="h-[34px] px-2.5 rounded-lg border border-[#D4C9B4] bg-[#FCF9F2] hover:bg-[#EFE8D8] text-[#3D352A] inline-flex items-center justify-center cursor-pointer transition-colors"
              >
                <ArrowLeftRight className="w-3.5 h-3.5" />
              </button>

              <label className="flex flex-col gap-1">
                <span className="text-[10.5px] font-semibold text-[#4A4033]">
                  Height ({MIN_CANVAS_DIM}–{MAX_CANVAS_DIM})
                </span>
                <div className="flex items-center gap-1 bg-white border border-[#CFC3AC] rounded-lg px-2.5 py-1.5">
                  <input
                    type="number"
                    min={MIN_CANVAS_DIM}
                    max={MAX_CANVAS_DIM}
                    step={10}
                    value={draftHeight}
                    onChange={(e) => handleDraftHeightChange(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && isDraftChanged) {
                        applyResolution(clampedDraftW, clampedDraftH);
                      }
                    }}
                    aria-label="Canvas height in pixels"
                    className="w-full font-mono text-xs font-semibold text-[#1F1B16] bg-transparent focus:outline-none tabular-nums"
                  />
                  <span className="text-[10px] font-mono text-[#7A6D5B]">px</span>
                </div>
              </label>

              <button
                type="button"
                disabled={!isDraftChanged}
                onClick={() => applyResolution(clampedDraftW, clampedDraftH)}
                className="h-[34px] px-3.5 rounded-lg text-[11px] font-semibold bg-[#DC2626] hover:bg-[#B91C1C] disabled:opacity-35 disabled:pointer-events-none text-white transition-colors cursor-pointer whitespace-nowrap shadow-2xs"
              >
                Apply Size
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  aria-pressed={lockResAspect}
                  onClick={() => setLockResAspect((v) => !v)}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md border text-[11px] font-semibold cursor-pointer transition-colors ${
                    lockResAspect
                      ? 'bg-[#DC2626]/10 border-[#DC2626]/50 text-[#B91C1C]'
                      : 'bg-white border-[#D4C9B4] text-[#5C5141] hover:bg-[#EFE8D8]'
                  }`}
                >
                  {lockResAspect ? (
                    <Lock className="w-3 h-3" />
                  ) : (
                    <Unlock className="w-3 h-3" />
                  )}
                  <span>{lockResAspect ? `${activeRatio} Locked` : 'Free Ratio'}</span>
                </button>

                <div
                  role="group"
                  aria-label="Artwork resize behavior"
                  className="inline-flex rounded-lg bg-[#EFE8D8] p-0.5 border border-[#DDD3BE]"
                >
                  {(
                    [
                      {id: 'scale', label: 'Scale Artwork'},
                      {id: 'crop', label: 'Center Crop/Pad'},
                    ] as const
                  ).map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      aria-pressed={settings.resizeMode === m.id}
                      onClick={() =>
                        onChangeSettings({...settings, resizeMode: m.id})
                      }
                      className={`px-2 py-0.5 rounded-md text-[11px] font-semibold cursor-pointer transition-colors whitespace-nowrap ${
                        settings.resizeMode === m.id
                          ? 'bg-white text-[#DC2626] shadow-2xs'
                          : 'text-[#5C5141] hover:text-[#1F1B16]'
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
              </div>

              <span className="text-[10.5px] text-[#6B5F4E]">
                {isHighResWarning
                  ? 'Large canvas may draw slightly slower.'
                  : 'Existing artwork is kept; undo starts fresh.'}
              </span>
            </div>
          </section>

          {/* 1. Paper Gradient Backdrop */}
          <section className="rounded-xl border border-[#E2D9C7] bg-white/70 p-3.5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex items-center gap-1.5 font-bold text-[#1F1B16]">
                <Palette className="w-3.5 h-3.5 text-[#DC2626]" />
                <span>Paper Gradient Backdrop</span>
              </div>
              <button
                type="button"
                aria-pressed={pg.enabled}
                onClick={() => updatePaperGrad({enabled: !pg.enabled})}
                className={`px-2.5 py-1 rounded-md text-[11px] font-semibold border transition-colors cursor-pointer ${
                  pg.enabled
                    ? 'bg-[#DC2626] text-white border-[#DC2626]'
                    : 'bg-white text-[#3D352A] border-[#CFC3AC] hover:bg-[#EFE8D8]'
                }`}
              >
                {pg.enabled ? 'On · Exported' : 'Off'}
              </button>
            </div>

            <div className="grid grid-cols-5 sm:grid-cols-10 gap-1.5">
              {GRADIENT_PRESETS.map((preset) => {
                const active = pg.presetId === preset.id && pg.enabled;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    title={preset.name}
                    aria-label={`Paper gradient ${preset.name}`}
                    onClick={() =>
                      updatePaperGrad({
                        enabled: true,
                        presetId: preset.id,
                        stops: preset.stops,
                      })
                    }
                    className={`h-7 rounded-md border transition-transform cursor-pointer ${
                      active
                        ? 'ring-2 ring-[#DC2626] ring-offset-1 border-black/30 scale-105'
                        : 'border-black/15 hover:scale-105'
                    }`}
                    style={{
                      backgroundImage: formatGradientCss(preset.stops, pg.angleDeg, pg.type),
                    }}
                  />
                );
              })}
            </div>

            {customGradients.length > 0 && (
              <div className="space-y-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#7A6B57]">
                  Your Custom Gradients
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {customGradients.map((preset) => {
                    const active = pg.presetId === preset.id && pg.enabled;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        title={preset.name}
                        aria-label={`Custom paper gradient ${preset.name}`}
                        onClick={() =>
                          updatePaperGrad({
                            enabled: true,
                            presetId: preset.id,
                            stops: preset.stops,
                          })
                        }
                        className={`h-7 min-w-[44px] px-2 rounded-md border transition-transform cursor-pointer flex items-center justify-center ${
                          active
                            ? 'ring-2 ring-[#DC2626] ring-offset-1 border-black/30 scale-105'
                            : 'border-black/15 hover:scale-105'
                        }`}
                        style={{
                          backgroundImage: formatGradientCss(preset.stops, pg.angleDeg, pg.type),
                        }}
                      >
                        <span className="text-[9.5px] font-bold text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.75)] truncate max-w-[76px]">
                          {preset.name}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center pt-1">
              <div className="inline-flex rounded-lg bg-[#EFE8D8] p-0.5 border border-[#DDD3BE]">
                {(['linear', 'radial'] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => updatePaperGrad({type: t, enabled: true})}
                    className={`flex-1 px-2 py-1 rounded-md text-[11px] font-semibold capitalize cursor-pointer transition-colors ${
                      pg.type === t
                        ? 'bg-white text-[#DC2626] shadow-2xs'
                        : 'text-[#5C5141] hover:text-[#1F1B16]'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>

              <label className="flex flex-col gap-1">
                <div className="flex justify-between text-[11px] font-semibold text-[#4A4033]">
                  <span>Angle</span>
                  <span className="font-mono text-[#DC2626] tabular-nums">{pg.angleDeg}°</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={360}
                  step={5}
                  disabled={pg.type === 'radial'}
                  value={pg.angleDeg}
                  onChange={(e) =>
                    updatePaperGrad({angleDeg: parseInt(e.target.value, 10)})
                  }
                  className="w-full accent-[#DC2626] cursor-pointer disabled:opacity-40"
                />
              </label>

              <label className="flex flex-col gap-1">
                <div className="flex justify-between text-[11px] font-semibold text-[#4A4033]">
                  <span>Wash Strength</span>
                  <span className="font-mono text-[#DC2626] tabular-nums">
                    {Math.round(pg.opacity * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0.1}
                  max={1}
                  step={0.02}
                  value={pg.opacity}
                  onChange={(e) =>
                    updatePaperGrad({opacity: parseFloat(e.target.value)})
                  }
                  className="w-full accent-[#DC2626] cursor-pointer"
                />
              </label>
            </div>
          </section>

          {/* 2. Gradient Crayon Strokes */}
          <section className="rounded-xl border border-[#E2D9C7] bg-white/70 p-3.5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex items-center gap-1.5 font-bold text-[#1F1B16]">
                <Sparkles className="w-3.5 h-3.5 text-[#DC2626]" />
                <span>Gradient Crayon Strokes</span>
              </div>
              <button
                type="button"
                aria-pressed={sg.enabled}
                onClick={() => updateStrokeGrad({enabled: !sg.enabled})}
                className={`px-2.5 py-1 rounded-md text-[11px] font-semibold border transition-colors cursor-pointer ${
                  sg.enabled
                    ? 'bg-[#DC2626] text-white border-[#DC2626]'
                    : 'bg-white text-[#3D352A] border-[#CFC3AC] hover:bg-[#EFE8D8]'
                }`}
              >
                {sg.enabled ? 'Active' : 'Off · Solid Crayon'}
              </button>
            </div>

            <div className="grid grid-cols-5 sm:grid-cols-10 gap-1.5">
              {GRADIENT_PRESETS.map((preset) => {
                const active = sg.presetId === preset.id && sg.enabled;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    title={preset.name}
                    aria-label={`Stroke gradient ${preset.name}`}
                    onClick={() =>
                      updateStrokeGrad({
                        enabled: true,
                        presetId: preset.id,
                        stops: preset.stops,
                      })
                    }
                    className={`h-7 rounded-md border transition-transform cursor-pointer ${
                      active
                        ? 'ring-2 ring-[#DC2626] ring-offset-1 border-black/30 scale-105'
                        : 'border-black/15 hover:scale-105'
                    }`}
                    style={{backgroundImage: formatGradientCss(preset.stops, 90)}}
                  />
                );
              })}
            </div>

            {customGradients.length > 0 && (
              <div className="space-y-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#7A6B57]">
                  Your Custom Gradients
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {customGradients.map((preset) => {
                    const active = sg.presetId === preset.id && sg.enabled;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        title={preset.name}
                        aria-label={`Custom stroke gradient ${preset.name}`}
                        onClick={() =>
                          updateStrokeGrad({
                            enabled: true,
                            presetId: preset.id,
                            stops: preset.stops,
                          })
                        }
                        className={`h-7 min-w-[44px] px-2 rounded-md border transition-transform cursor-pointer flex items-center justify-center ${
                          active
                            ? 'ring-2 ring-[#DC2626] ring-offset-1 border-black/30 scale-105'
                            : 'border-black/15 hover:scale-105'
                        }`}
                        style={{backgroundImage: formatGradientCss(preset.stops, 90)}}
                      >
                        <span className="text-[9.5px] font-bold text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.75)] truncate max-w-[76px]">
                          {preset.name}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center pt-1">
              <div className="inline-flex rounded-lg bg-[#EFE8D8] p-0.5 border border-[#DDD3BE]">
                {(
                  [
                    {id: 'stroke', label: 'Stroke'},
                    {id: 'x', label: 'Horiz'},
                    {id: 'y', label: 'Vert'},
                  ] as const
                ).map((ax) => (
                  <button
                    key={ax.id}
                    type="button"
                    onClick={() => updateStrokeGrad({axis: ax.id, enabled: true})}
                    className={`flex-1 px-2 py-1 rounded-md text-[11px] font-semibold cursor-pointer transition-colors ${
                      sg.axis === ax.id
                        ? 'bg-white text-[#DC2626] shadow-2xs'
                        : 'text-[#5C5141] hover:text-[#1F1B16]'
                    }`}
                  >
                    {ax.label}
                  </button>
                ))}
              </div>

              <label className="flex flex-col gap-1 sm:col-span-2">
                <div className="flex justify-between text-[11px] font-semibold text-[#4A4033]">
                  <span>Cycle Length</span>
                  <span className="font-mono text-[#DC2626] tabular-nums">{sg.cyclePx}px</span>
                </div>
                <input
                  type="range"
                  min={80}
                  max={900}
                  step={20}
                  disabled={sg.axis !== 'stroke'}
                  value={sg.cyclePx}
                  onChange={(e) =>
                    updateStrokeGrad({cyclePx: parseInt(e.target.value, 10)})
                  }
                  className="w-full accent-[#DC2626] cursor-pointer disabled:opacity-40"
                />
              </label>
            </div>
          </section>

          {/* 2b. Custom Gradients Studio */}
          <section className="rounded-xl border border-[#DFC7BE] bg-white/80 p-3.5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex items-center gap-1.5 font-bold text-[#1F1B16]">
                <Palette className="w-3.5 h-3.5 text-[#DC2626]" />
                <span>Custom Gradients</span>
                <span className="text-[10.5px] font-semibold text-[#7A6B57]">
                  ({customGradients.length} saved)
                </span>
              </div>
              <button
                type="button"
                onClick={openNewBuilder}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold bg-[#DC2626] hover:bg-[#B91C1C] text-white transition-colors cursor-pointer shadow-2xs"
              >
                <Plus className="w-3 h-3" />
                <span>New Custom Gradient</span>
              </button>
            </div>

            {customGradients.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {customGradients.map((preset) => (
                  <div
                    key={preset.id}
                    className="flex items-center justify-between gap-2 p-1.5 rounded-lg border border-[#E2D9C7] bg-[#FCF9F2]"
                  >
                    <div className="flex items-center gap-2 min-w-0 flex-1">
                      <span
                        className="w-10 h-6 rounded-md border border-black/15 shrink-0"
                        style={{backgroundImage: formatGradientCss(preset.stops, 90)}}
                      />
                      <div className="min-w-0">
                        <div className="text-[11px] font-bold text-[#1F1B16] truncate">
                          {preset.name}
                        </div>
                        <div className="text-[9.5px] text-[#7A6B57]">
                          {preset.stops.length} stops
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          updatePaperGrad({
                            enabled: true,
                            presetId: preset.id,
                            stops: preset.stops,
                          })
                        }
                        title="Apply to Paper Backdrop"
                        className="px-1.5 py-0.5 rounded border border-[#D4C9B4] bg-white hover:bg-[#F5F0E6] text-[9.5px] font-semibold text-[#3D352A] cursor-pointer"
                      >
                        Paper
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          updateStrokeGrad({
                            enabled: true,
                            presetId: preset.id,
                            stops: preset.stops,
                          })
                        }
                        title="Apply to Crayon Strokes"
                        className="px-1.5 py-0.5 rounded border border-[#D4C9B4] bg-white hover:bg-[#F5F0E6] text-[9.5px] font-semibold text-[#3D352A] cursor-pointer"
                      >
                        Stroke
                      </button>
                      <button
                        type="button"
                        onClick={() => openEditBuilder(preset)}
                        title={`Edit ${preset.name}`}
                        aria-label={`Edit ${preset.name}`}
                        className="p-1 rounded text-[#5C5141] hover:bg-[#EAE2D3] cursor-pointer"
                      >
                        <Pencil className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteCustom(preset.id)}
                        title={`Delete ${preset.name}`}
                        aria-label={`Delete ${preset.name}`}
                        className="p-1 rounded text-[#B91C1C] hover:bg-[#FEE2E2] cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {customGradients.length === 0 && !builderOpen && (
              <p className="text-[11px] text-[#6B5F4E]">
                Create your own 2–6 stop color gradients and use them across Paper Backdrop, Crayon Strokes, and the Fill Bucket.
              </p>
            )}

            {builderOpen && (
              <CustomGradientBuilder
                key={`${editingPreset?.id ?? 'new'}-${builderSeed}`}
                initialStops={
                  editingPreset?.stops ??
                  (sg.enabled ? sg.stops : pg.enabled ? pg.stops : [activeCrayonHex, '#F97316', '#FACC15'])
                }
                initialName={editingPreset?.name ?? ''}
                editingId={editingPreset?.id ?? null}
                activeCrayonHex={activeCrayonHex}
                savedCount={customGradients.length}
                applyTargets={[
                  {
                    label: 'Use on Paper',
                    onApply: (preset) => {
                      onSaveCustomGradient(preset);
                      updatePaperGrad({
                        enabled: true,
                        presetId: preset.id,
                        stops: preset.stops,
                      });
                      setEditingPreset(null);
                      setBuilderOpen(false);
                    },
                  },
                  {
                    label: 'Use on Stroke',
                    onApply: (preset) => {
                      onSaveCustomGradient(preset);
                      updateStrokeGrad({
                        enabled: true,
                        presetId: preset.id,
                        stops: preset.stops,
                      });
                      setEditingPreset(null);
                      setBuilderOpen(false);
                    },
                  },
                  {
                    label: 'Use on Both',
                    variant: 'primary',
                    onApply: (preset) => {
                      onSaveCustomGradient(preset);
                      onChangeSettings({
                        ...settings,
                        paperGradient: {
                          ...pg,
                          enabled: true,
                          presetId: preset.id,
                          stops: preset.stops,
                        },
                        strokeGradient: {
                          ...sg,
                          enabled: true,
                          presetId: preset.id,
                          stops: preset.stops,
                        },
                      });
                      setEditingPreset(null);
                      setBuilderOpen(false);
                    },
                  },
                ]}
                onSave={handleSaveFromBuilder}
                onDelete={handleDeleteCustom}
                onCancel={() => {
                  setEditingPreset(null);
                  setBuilderOpen(false);
                }}
              />
            )}
          </section>

          {/* 3. Guides & Grid Overlay */}
          <section className="rounded-xl border border-[#E2D9C7] bg-white/70 p-3.5 space-y-3">
            <div className="flex items-center gap-1.5 font-bold text-[#1F1B16]">
              <Grid3X3 className="w-3.5 h-3.5 text-[#DC2626]" />
              <span>Composition Guides (Never Exported)</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
              {GUIDE_MODES.map((g) => {
                const active = settings.guideMode === g.id;
                return (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => onChangeSettings({...settings, guideMode: g.id})}
                    className={`px-2 py-1.5 rounded-lg border text-[11px] font-semibold cursor-pointer transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-[#DC2626] text-white border-[#DC2626]'
                        : 'bg-white text-[#3D352A] border-[#D4C9B4] hover:bg-[#EFE8D8]'
                    }`}
                  >
                    {g.label}
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
              <div className="flex items-center gap-1.5">
                <span className="text-[11px] font-semibold text-[#4A4033] mr-1">Color</span>
                {GUIDE_COLORS.map((c) => (
                  <button
                    key={c.hex}
                    type="button"
                    title={c.label}
                    aria-label={`Guide color ${c.label}`}
                    onClick={() => onChangeSettings({...settings, guideColor: c.hex})}
                    className={`w-5 h-5 rounded-full border cursor-pointer transition-transform ${
                      settings.guideColor.toLowerCase() === c.hex.toLowerCase()
                        ? 'ring-2 ring-[#DC2626] ring-offset-1 scale-110 border-black/30'
                        : 'border-black/20 hover:scale-105'
                    }`}
                    style={{backgroundColor: c.hex}}
                  />
                ))}
              </div>

              <label className="flex flex-col gap-1">
                <div className="flex justify-between text-[11px] font-semibold text-[#4A4033]">
                  <span>Spacing</span>
                  <span className="font-mono text-[#DC2626] tabular-nums">
                    {settings.guideSpacing}px
                  </span>
                </div>
                <input
                  type="range"
                  min={24}
                  max={120}
                  step={4}
                  value={settings.guideSpacing}
                  onChange={(e) =>
                    onChangeSettings({
                      ...settings,
                      guideSpacing: parseInt(e.target.value, 10),
                    })
                  }
                  className="w-full accent-[#DC2626] cursor-pointer"
                />
              </label>

              <label className="flex flex-col gap-1">
                <div className="flex justify-between text-[11px] font-semibold text-[#4A4033]">
                  <span>Opacity</span>
                  <span className="font-mono text-[#DC2626] tabular-nums">
                    {Math.round(settings.guideOpacity * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0.08}
                  max={0.65}
                  step={0.02}
                  value={settings.guideOpacity}
                  onChange={(e) =>
                    onChangeSettings({
                      ...settings,
                      guideOpacity: parseFloat(e.target.value),
                    })
                  }
                  className="w-full accent-[#DC2626] cursor-pointer"
                />
              </label>
            </div>
          </section>

          {/* 3b. Transform Artwork on Canvas */}
          {onTransformCanvas && (
            <section className="rounded-xl border border-[#E2D9C7] bg-white/70 p-3.5 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex items-center gap-1.5 font-bold text-[#1F1B16]">
                  <FlipHorizontal2 className="w-3.5 h-3.5 text-[#DC2626]" />
                  <span>Transform Sheet Artwork (Undoable)</span>
                </div>
                <span className="text-[10.5px] text-[#7A6B57]">
                  Flips & rotates wax, watercolor, crumbs & stickers
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5">
                <button
                  type="button"
                  onClick={() => onTransformCanvas('flip-h')}
                  className="inline-flex items-center justify-center gap-1.5 px-2 py-1.5 rounded-lg border border-[#D4C9B4] bg-white hover:bg-[#EFE8D8] text-[11px] font-semibold text-[#3D352A] cursor-pointer whitespace-nowrap"
                >
                  <FlipHorizontal2 className="w-3.5 h-3.5 text-[#DC2626]" />
                  <span>Flip Horiz</span>
                </button>
                <button
                  type="button"
                  onClick={() => onTransformCanvas('flip-v')}
                  className="inline-flex items-center justify-center gap-1.5 px-2 py-1.5 rounded-lg border border-[#D4C9B4] bg-white hover:bg-[#EFE8D8] text-[11px] font-semibold text-[#3D352A] cursor-pointer whitespace-nowrap"
                >
                  <FlipVertical2 className="w-3.5 h-3.5 text-[#DC2626]" />
                  <span>Flip Vert</span>
                </button>
                <button
                  type="button"
                  onClick={() => onTransformCanvas('rotate-90-ccw')}
                  className="inline-flex items-center justify-center gap-1.5 px-2 py-1.5 rounded-lg border border-[#D4C9B4] bg-white hover:bg-[#EFE8D8] text-[11px] font-semibold text-[#3D352A] cursor-pointer whitespace-nowrap"
                >
                  <RotateCcw className="w-3.5 h-3.5 text-[#DC2626]" />
                  <span>90° CCW</span>
                </button>
                <button
                  type="button"
                  onClick={() => onTransformCanvas('rotate-90-cw')}
                  className="inline-flex items-center justify-center gap-1.5 px-2 py-1.5 rounded-lg border border-[#D4C9B4] bg-white hover:bg-[#EFE8D8] text-[11px] font-semibold text-[#3D352A] cursor-pointer whitespace-nowrap"
                >
                  <RotateCw className="w-3.5 h-3.5 text-[#DC2626]" />
                  <span>90° CW</span>
                </button>
                <button
                  type="button"
                  onClick={() => onTransformCanvas('rotate-180')}
                  className="inline-flex items-center justify-center gap-1.5 px-2 py-1.5 rounded-lg border border-[#D4C9B4] bg-white hover:bg-[#EFE8D8] text-[11px] font-semibold text-[#3D352A] cursor-pointer whitespace-nowrap"
                >
                  <RotateCw className="w-3.5 h-3.5 text-[#DC2626]" />
                  <span>Rotate 180°</span>
                </button>
              </div>
            </section>
          )}

          {/* 4. Surface, Frame & Display */}
          <section className="rounded-xl border border-[#E2D9C7] bg-white/70 p-3.5 space-y-3">
            <div className="flex items-center gap-1.5 font-bold text-[#1F1B16]">
              <Layers className="w-3.5 h-3.5 text-[#DC2626]" />
              <span>Frame, Surface & Viewport</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
              {FRAME_STYLES.map((f) => {
                const active = settings.frameStyle === f.id;
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => onChangeSettings({...settings, frameStyle: f.id})}
                    className={`px-2 py-1.5 rounded-lg border text-[11px] font-semibold cursor-pointer transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-[#DC2626] text-white border-[#DC2626]'
                        : 'bg-white text-[#3D352A] border-[#D4C9B4] hover:bg-[#EFE8D8]'
                    }`}
                  >
                    {f.label}
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div className="space-y-1">
                <span className="text-[11px] font-semibold text-[#4A4033]">
                  Paper Corners
                </span>
                <div className="grid grid-cols-3 gap-1 bg-[#EFE8D8] p-0.5 rounded-lg border border-[#DDD3BE]">
                  {PAPER_CORNER_OPTIONS.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => onChangeSettings({...settings, paperCorners: c.id})}
                      className={`px-2 py-1 rounded-md text-[11px] font-semibold cursor-pointer transition-colors whitespace-nowrap ${
                        settings.paperCorners === c.id
                          ? 'bg-white text-[#DC2626] shadow-2xs'
                          : 'text-[#5C5141] hover:text-[#1F1B16]'
                      }`}
                    >
                      {c.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1">
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#4A4033]">
                  <Crop className="w-3 h-3" />
                  <span>Aspect Framing Guide</span>
                </span>
                <div className="grid grid-cols-4 gap-1 bg-[#EFE8D8] p-0.5 rounded-lg border border-[#DDD3BE]">
                  {ASPECT_MASK_OPTIONS.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => onChangeSettings({...settings, aspectMask: m.id})}
                      className={`px-1.5 py-1 rounded-md text-[10.5px] font-semibold cursor-pointer transition-colors whitespace-nowrap ${
                        settings.aspectMask === m.id
                          ? 'bg-white text-[#DC2626] shadow-2xs'
                          : 'text-[#5C5141] hover:text-[#1F1B16]'
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
              <label className="flex flex-col gap-1">
                <div className="flex justify-between text-[11px] font-semibold text-[#4A4033]">
                  <span className="inline-flex items-center gap-1">
                    <Maximize2 className="w-3 h-3" />
                    Canvas Zoom
                  </span>
                  <span className="font-mono text-[#DC2626] tabular-nums">
                    {settings.zoomPercent}%
                  </span>
                </div>
                <input
                  type="range"
                  min={50}
                  max={200}
                  step={5}
                  value={settings.zoomPercent}
                  onChange={(e) =>
                    onChangeSettings({
                      ...settings,
                      zoomPercent: parseInt(e.target.value, 10),
                    })
                  }
                  className="w-full accent-[#DC2626] cursor-pointer"
                />
                <div className="flex flex-wrap gap-1 pt-0.5">
                  {ZOOM_PRESETS.map((z) => (
                    <button
                      key={z}
                      type="button"
                      onClick={() => onChangeSettings({...settings, zoomPercent: z})}
                      className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-semibold cursor-pointer border ${
                        settings.zoomPercent === z
                          ? 'bg-[#DC2626] text-white border-[#DC2626]'
                          : 'bg-white text-[#5C5141] border-[#D4C9B4] hover:bg-[#EFE8D8]'
                      }`}
                    >
                      {z}%
                    </button>
                  ))}
                </div>
              </label>

              <label className="flex flex-col gap-1">
                <div className="flex justify-between text-[11px] font-semibold text-[#4A4033]">
                  <span className="inline-flex items-center gap-1">
                    <SunMedium className="w-3 h-3" />
                    Desk Shadow Depth
                  </span>
                  <span className="font-mono text-[#DC2626] tabular-nums">
                    {Math.round(settings.shadowStrength * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={settings.shadowStrength}
                  onChange={(e) =>
                    onChangeSettings({
                      ...settings,
                      shadowStrength: parseFloat(e.target.value),
                    })
                  }
                  className="w-full accent-[#DC2626] cursor-pointer"
                />
              </label>

              <label className="flex flex-col gap-1">
                <div className="flex justify-between text-[11px] font-semibold text-[#4A4033]">
                  <span>Paper Edge Vignette</span>
                  <span className="font-mono text-[#DC2626] tabular-nums">
                    {Math.round(settings.edgeVignette * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={settings.edgeVignette}
                  onChange={(e) =>
                    onChangeSettings({
                      ...settings,
                      edgeVignette: parseFloat(e.target.value),
                    })
                  }
                  className="w-full accent-[#DC2626] cursor-pointer"
                />
              </label>
            </div>

            <div className="flex flex-wrap gap-2 pt-1">
              <button
                type="button"
                aria-pressed={settings.showCornerTape}
                onClick={() =>
                  onChangeSettings({
                    ...settings,
                    showCornerTape: !settings.showCornerTape,
                  })
                }
                className={`px-2.5 py-1 rounded-md border text-[11px] font-semibold cursor-pointer transition-colors ${
                  settings.showCornerTape
                    ? 'bg-[#DC2626]/10 border-[#DC2626] text-[#B91C1C]'
                    : 'bg-white border-[#D4C9B4] text-[#5C5141]'
                }`}
              >
                Corner Masking Tape: {settings.showCornerTape ? 'On' : 'Off'}
              </button>

              <button
                type="button"
                aria-pressed={paperDeepRelief}
                onClick={onTogglePaperDeepRelief}
                className={`px-2.5 py-1 rounded-md border text-[11px] font-semibold cursor-pointer transition-colors ${
                  paperDeepRelief
                    ? 'bg-[#DC2626]/10 border-[#DC2626] text-[#B91C1C]'
                    : 'bg-white border-[#D4C9B4] text-[#5C5141]'
                }`}
              >
                3D Paper Relief: {paperDeepRelief ? 'On' : 'Off'}
              </button>

              <button
                type="button"
                aria-pressed={settings.showInfoCaption}
                onClick={() =>
                  onChangeSettings({
                    ...settings,
                    showInfoCaption: !settings.showInfoCaption,
                  })
                }
                className={`px-2.5 py-1 rounded-md border text-[11px] font-semibold cursor-pointer transition-colors ${
                  settings.showInfoCaption
                    ? 'bg-[#DC2626]/10 border-[#DC2626] text-[#B91C1C]'
                    : 'bg-white border-[#D4C9B4] text-[#5C5141]'
                }`}
              >
                Status Caption: {settings.showInfoCaption ? 'On' : 'Off'}
              </button>
            </div>
          </section>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between gap-2 px-5 py-3 border-t border-[#EAE1D0] bg-[#F5F0E6]">
          <button
            type="button"
            onClick={() => onChangeSettings(DEFAULT_CANVAS_SETTINGS)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-[#5C5141] hover:bg-[#EAE2D3] transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Defaults</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg text-xs font-semibold bg-[#DC2626] hover:bg-[#B91C1C] text-white transition-colors cursor-pointer shadow-xs"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
