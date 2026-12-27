import {useEffect, useRef, useState} from 'react';
import {Check, Eye, ImagePlus, Layers, Sparkles, X} from 'lucide-react';
import {PaperStock} from '../data/crayons64';
import {renderPaperBackground} from '../utils/paperTexture';
import {
  loadImageElementFromUrl,
  PhotoFitMode,
  PhotoImportMode,
  renderPhotoToWaxImageData,
} from '../utils/photoImport';

export interface ImportPhotoConfirmPayload {
  mode: PhotoImportMode;
  fit: PhotoFitMode;
  match64Palette: boolean;
  waxIntensity: number;
  paperSkipWhite: boolean;
  replaceExisting: boolean;
  traceOpacity: number;
  imageElement: HTMLImageElement;
}

interface ImportPhotoModalProps {
  open: boolean;
  photoUrl: string | null;
  fileName: string;
  paperStock: PaperStock;
  paperDeepRelief?: boolean;
  hasExistingStrokes: boolean;
  onClose: () => void;
  onConfirm: (payload: ImportPhotoConfirmPayload) => void;
}

const PREVIEW_W = 360;
const PREVIEW_H = 252;

export function ImportPhotoModal({
  open,
  photoUrl,
  fileName,
  paperStock,
  paperDeepRelief = false,
  hasExistingStrokes,
  onClose,
  onConfirm,
}: ImportPhotoModalProps) {
  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const [decodedImg, setDecodedImg] = useState<HTMLImageElement | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [mode, setMode] = useState<PhotoImportMode>('wax');
  const [fit, setFit] = useState<PhotoFitMode>('contain');
  const [match64Palette, setMatch64Palette] = useState<boolean>(true);
  const [waxIntensity, setWaxIntensity] = useState<number>(0.82);
  const [paperSkipWhite, setPaperSkipWhite] = useState<boolean>(true);
  const [replaceExisting, setReplaceExisting] = useState<boolean>(false);
  const [traceOpacity, setTraceOpacity] = useState<number>(0.42);

  useEffect(() => {
    if (!open || !photoUrl) {
      setDecodedImg(null);
      setLoadError(null);
      return;
    }

    let cancelled = false;
    setLoadError(null);
    loadImageElementFromUrl(photoUrl)
      .then((img) => {
        if (!cancelled) setDecodedImg(img);
      })
      .catch(() => {
        if (!cancelled) setLoadError('Unable to load that image file.');
      });

    return () => {
      cancelled = true;
    };
  }, [open, photoUrl]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  useEffect(() => {
    const canvas = previewCanvasRef.current;
    if (!open || !canvas || !decodedImg) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    renderPaperBackground(canvas, paperStock, paperDeepRelief);

    if (mode === 'wax') {
      const waxImg = renderPhotoToWaxImageData(decodedImg, {
        targetWidth: PREVIEW_W,
        targetHeight: PREVIEW_H,
        fit,
        match64Palette,
        waxIntensity,
        paperSkipWhite,
      });
      const tmp = document.createElement('canvas');
      tmp.width = PREVIEW_W;
      tmp.height = PREVIEW_H;
      const tmpCtx = tmp.getContext('2d');
      if (tmpCtx) {
        tmpCtx.putImageData(waxImg, 0, 0);
        ctx.drawImage(tmp, 0, 0);
      }
    } else {
      const srcW = decodedImg.naturalWidth || decodedImg.width;
      const srcH = decodedImg.naturalHeight || decodedImg.height;
      const scale =
        fit === 'cover'
          ? Math.max(PREVIEW_W / srcW, PREVIEW_H / srcH)
          : Math.min((PREVIEW_W * 0.94) / srcW, (PREVIEW_H * 0.94) / srcH);
      const drawW = srcW * scale;
      const drawH = srcH * scale;
      const drawX = (PREVIEW_W - drawW) * 0.5;
      const drawY = (PREVIEW_H - drawH) * 0.5;
      ctx.save();
      ctx.globalAlpha = traceOpacity;
      ctx.drawImage(decodedImg, drawX, drawY, drawW, drawH);
      ctx.restore();
    }
  }, [
    open,
    decodedImg,
    paperStock,
    paperDeepRelief,
    mode,
    fit,
    match64Palette,
    waxIntensity,
    paperSkipWhite,
    traceOpacity,
  ]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-[2px]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="import-photo-title"
        className="w-full max-w-2xl rounded-2xl bg-[#FCF9F2] border border-[#D4C9B4] shadow-[0_24px_48px_-12px_rgba(24,18,10,0.38)] overflow-hidden text-[#1F1B16]"
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-5 py-3.5 bg-[#F5F0E6] border-b border-[#E2D9C7]">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-[#007A33]/12 text-[#007A33] flex items-center justify-center shrink-0">
              <ImagePlus className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h2
                id="import-photo-title"
                className="text-sm font-bold tracking-tight text-[#1F1B16]"
              >
                Import Photo
              </h2>
              <p className="text-xs text-[#6B5F4E] truncate">{fileName}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close import photo dialog"
            className="p-1.5 rounded-lg text-[#5C5141] hover:bg-[#E7DFCE] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 grid grid-cols-1 md:grid-cols-[1.05fr_1fr] gap-5 items-start max-h-[76vh] overflow-y-auto">
          {/* Live Paper Preview */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-semibold text-[#4A4033]">
                Sheet Preview
              </span>
              <span className="text-[11px] text-[#6B5F4E]">
                {paperStock.label}
              </span>
            </div>
            <div className="relative aspect-[16/9] w-full rounded-lg overflow-hidden border border-[#CFC3AC] bg-[#EFE8D8] shadow-inner flex items-center justify-center">
              {loadError ? (
                <p className="px-4 text-center text-xs font-medium text-[#8A2C1E]">
                  {loadError}
                </p>
              ) : (
                <canvas
                  ref={previewCanvasRef}
                  width={PREVIEW_W}
                  height={PREVIEW_H}
                  className="w-full h-full block"
                />
              )}
            </div>
            <p className="mt-1.5 text-[11px] text-[#6B5F4E]">
              {mode === 'wax'
                ? 'Rendered as textured wax crayon strokes right onto your sheet.'
                : 'Appears softly under your wax strokes for tracing (excluded from exports).'}
            </p>
          </div>

          {/* Options */}
          <div className="space-y-4">
            {/* Import Mode */}
            <div>
              <span className="block text-xs font-semibold text-[#4A4033] mb-1.5">
                Import Style
              </span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setMode('wax')}
                  className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                    mode === 'wax'
                      ? 'bg-[#007A33]/10 border-[#007A33] text-[#005E27]'
                      : 'bg-white border-[#DDD3BE] text-[#4A4033] hover:bg-[#F5F0E6]'
                  }`}
                >
                  <div className="flex items-center gap-1.5 text-xs font-bold">
                    <Sparkles className="w-3.5 h-3.5 shrink-0" />
                    <span>Crayon Art</span>
                  </div>
                  <div className="mt-0.5 text-[11px] opacity-80">
                    Convert to wax strokes
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setMode('trace')}
                  className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                    mode === 'trace'
                      ? 'bg-[#007A33]/10 border-[#007A33] text-[#005E27]'
                      : 'bg-white border-[#DDD3BE] text-[#4A4033] hover:bg-[#F5F0E6]'
                  }`}
                >
                  <div className="flex items-center gap-1.5 text-xs font-bold">
                    <Eye className="w-3.5 h-3.5 shrink-0" />
                    <span>Trace Guide</span>
                  </div>
                  <div className="mt-0.5 text-[11px] opacity-80">
                    Underlay to trace over
                  </div>
                </button>
              </div>
            </div>

            {/* Placement / Fit */}
            <div>
              <span className="block text-xs font-semibold text-[#4A4033] mb-1.5">
                Placement on Sheet
              </span>
              <div className="grid grid-cols-2 gap-2">
                {(
                  [
                    {id: 'contain', label: 'Fit Inside'},
                    {id: 'cover', label: 'Fill Sheet'},
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setFit(opt.id)}
                    className={`py-1.5 px-3 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
                      fit === opt.id
                        ? 'bg-[#007A33]/10 border-[#007A33] text-[#005E27]'
                        : 'bg-white border-[#DDD3BE] text-[#4A4033] hover:bg-[#F5F0E6]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {mode === 'wax' ? (
              <div className="space-y-3 pt-2 border-t border-[#EAE1D0]">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label
                      htmlFor="wax-intensity-slider"
                      className="text-xs font-semibold text-[#4A4033]"
                    >
                      Wax Coverage
                    </label>
                    <span className="text-xs font-mono font-bold text-[#007A33] tabular-nums">
                      {Math.round(waxIntensity * 100)}%
                    </span>
                  </div>
                  <input
                    id="wax-intensity-slider"
                    type="range"
                    min={0.45}
                    max={1}
                    step={0.05}
                    value={waxIntensity}
                    onChange={(e) => setWaxIntensity(parseFloat(e.target.value))}
                    className="w-full accent-[#007A33] cursor-pointer"
                  />
                </div>

                <label className="flex items-center gap-2.5 text-xs font-medium text-[#2E271E] cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={match64Palette}
                    onChange={(e) => setMatch64Palette(e.target.checked)}
                    className="w-4 h-4 rounded accent-[#007A33] cursor-pointer"
                  />
                  <span>Match classic 64-crayon palette</span>
                </label>

                <label className="flex items-center gap-2.5 text-xs font-medium text-[#2E271E] cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={paperSkipWhite}
                    onChange={(e) => setPaperSkipWhite(e.target.checked)}
                    className="w-4 h-4 rounded accent-[#007A33] cursor-pointer"
                  />
                  <span>Leave bright white areas as bare paper</span>
                </label>

                {hasExistingStrokes && (
                  <label className="flex items-center gap-2.5 text-xs font-medium text-[#2E271E] cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={replaceExisting}
                      onChange={(e) => setReplaceExisting(e.target.checked)}
                      className="w-4 h-4 rounded accent-[#007A33] cursor-pointer"
                    />
                    <span className="inline-flex items-center gap-1">
                      <Layers className="w-3.5 h-3.5 text-[#6B5F4E]" />
                      <span>Clear existing crayon strokes first</span>
                    </span>
                  </label>
                )}
              </div>
            ) : (
              <div className="space-y-3 pt-2 border-t border-[#EAE1D0]">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label
                      htmlFor="trace-opacity-slider"
                      className="text-xs font-semibold text-[#4A4033]"
                    >
                      Guide Opacity
                    </label>
                    <span className="text-xs font-mono font-bold text-[#007A33] tabular-nums">
                      {Math.round(traceOpacity * 100)}%
                    </span>
                  </div>
                  <input
                    id="trace-opacity-slider"
                    type="range"
                    min={0.15}
                    max={0.85}
                    step={0.05}
                    value={traceOpacity}
                    onChange={(e) => setTraceOpacity(parseFloat(e.target.value))}
                    className="w-full accent-[#007A33] cursor-pointer"
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2 px-5 py-3.5 bg-[#F5F0E6] border-t border-[#E2D9C7]">
          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-1.5 rounded-lg text-xs font-semibold text-[#332B21] bg-[#EAE2D3] hover:bg-[#DFD5C2] transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={!decodedImg || Boolean(loadError)}
            onClick={() => {
              if (!decodedImg) return;
              onConfirm({
                mode,
                fit,
                match64Palette,
                waxIntensity,
                paperSkipWhite,
                replaceExisting,
                traceOpacity,
                imageElement: decodedImg,
              });
            }}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-semibold text-white bg-[#007A33] hover:bg-[#006329] disabled:opacity-45 shadow-xs transition-colors cursor-pointer"
          >
            <Check className="w-3.5 h-3.5" />
            <span>
              {mode === 'wax' ? 'Place as Crayon Art' : 'Set Tracing Guide'}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
