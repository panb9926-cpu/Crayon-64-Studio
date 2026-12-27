import React, {useEffect, useRef, useState} from 'react';
import {
  BookOpen,
  Check,
  Download,
  ImagePlus,
  ShieldCheck,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import {
  COLORING_PAGE_CATEGORIES,
  COLORING_PAGES,
  ColoringPageCategory,
  ColoringPageTemplate,
  ColoringPageToolConfig,
  downloadBlankColoringPng,
} from '../data/coloringPages';

interface ColoringPagesModalProps {
  open: boolean;
  config: ColoringPageToolConfig;
  hasExistingArtwork: boolean;
  onChangeConfig: (next: ColoringPageToolConfig) => void;
  onSelectTemplate: (template: ColoringPageTemplate, clearArtwork: boolean) => void;
  onSelectPhotoLines: (
    img: HTMLImageElement,
    title: string,
    sensitivity: number,
    clearArtwork: boolean
  ) => void;
  onClearColoringPage: () => void;
  onClose: () => void;
}

export function ColoringPagesModal({
  open,
  config,
  hasExistingArtwork,
  onChangeConfig,
  onSelectTemplate,
  onSelectPhotoLines,
  onClearColoringPage,
  onClose,
}: ColoringPagesModalProps) {
  const [category, setCategory] = useState<ColoringPageCategory>('all');
  const [clearBeforeLoad, setClearBeforeLoad] = useState<boolean>(true);
  const [photoSensitivity, setPhotoSensitivity] = useState<number>(58);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const filteredPages =
    category === 'all'
      ? COLORING_PAGES
      : COLORING_PAGES.filter((p) => p.category === category);

  const handlePhotoUpload = (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setPhotoError('Please choose an image file (PNG, JPG, WebP).');
      return;
    }
    setPhotoError(null);
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!dataUrl) {
        setPhotoError('Could not read the selected image.');
        return;
      }
      const img = new Image();
      img.onload = () => {
        const cleanName = file.name.replace(/\.[^.]+$/, '') || 'Custom Photo Sheet';
        onSelectPhotoLines(
          img,
          cleanName,
          photoSensitivity,
          hasExistingArtwork ? clearBeforeLoad : false
        );
        onClose();
      };
      img.onerror = () => {
        setPhotoError('Unable to decode that image file.');
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Coloring Pages Library"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-xs"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-5xl max-h-[90vh] flex flex-col rounded-2xl bg-[#FCF9F2] border-2 border-[#D4C9B4] shadow-2xl overflow-hidden text-[#1F1B16]">
        {/* Header */}
        <div className="px-5 py-4 bg-[#F3ECE0] border-b border-[#DED4C1] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#007A33] text-white flex items-center justify-center shadow-xs">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold tracking-tight text-[#1F1B16]">
                Coloring Book Studio
              </h2>
              <p className="text-xs text-[#6B5F4E]">
                Protected crisp ink outlines on top of wax &amp; wash — works seamlessly with Fill Bucket &amp; Stay-Inside-Lines!
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {config.activeId && (
              <button
                type="button"
                onClick={() => {
                  onClearColoringPage();
                  onClose();
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white border border-[#D4C9B4] text-[#991B1B] hover:bg-red-50 transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Remove Sheet
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Coloring Pages"
              className="p-2 rounded-lg text-[#5C5142] hover:bg-[#E5DCCB] transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Options Strip */}
        <div className="px-5 py-3 bg-[#FAF5EB] border-b border-[#E6DEC9] flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              aria-pressed={config.stayInsideLines}
              onClick={() =>
                onChangeConfig({
                  ...config,
                  stayInsideLines: !config.stayInsideLines,
                })
              }
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                config.stayInsideLines
                  ? 'bg-[#007A33] text-white border-[#00642A] shadow-2xs'
                  : 'bg-white text-[#3D352A] border-[#D4C9B4] hover:bg-[#EFE7D8]'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>
                Stay Inside Lines: {config.stayInsideLines ? 'ON' : 'OFF'}
              </span>
            </button>

            <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#3D352A]">
              <span>Ink Opacity</span>
              <input
                type="range"
                min={0.3}
                max={1}
                step={0.05}
                value={config.lineOpacity}
                onChange={(e) =>
                  onChangeConfig({
                    ...config,
                    lineOpacity: parseFloat(e.target.value),
                  })
                }
                className="w-24 accent-[#007A33] cursor-pointer"
              />
              <span className="tabular-nums text-[#6B5F4E] w-9">
                {Math.round(config.lineOpacity * 100)}%
              </span>
            </label>

            {hasExistingArtwork && (
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#3D352A] cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={clearBeforeLoad}
                  onChange={(e) => setClearBeforeLoad(e.target.checked)}
                  className="rounded accent-[#007A33] cursor-pointer"
                />
                <span>Start fresh paper when picking a page</span>
              </label>
            )}
          </div>

          {/* Photo to Coloring Sheet */}
          <div className="flex flex-wrap items-center gap-2">
            <label className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#5C5142]">
              <span>Detail</span>
              <input
                type="range"
                min={20}
                max={90}
                step={2}
                value={photoSensitivity}
                onChange={(e) => setPhotoSensitivity(parseInt(e.target.value, 10))}
                className="w-16 accent-[#007A33] cursor-pointer"
                title="Edge extraction detail for uploaded photos"
              />
            </label>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                handlePhotoUpload(e.target.files?.[0]);
                e.target.value = '';
              }}
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#1F1B16] text-white hover:bg-[#362F27] transition-colors cursor-pointer"
            >
              <ImagePlus className="w-3.5 h-3.5" />
              <span>Photo → Coloring Page</span>
            </button>
          </div>
        </div>

        {photoError && (
          <div className="mx-5 mt-3 px-3 py-2 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-red-700">
            {photoError}
          </div>
        )}

        {/* Category Filter Tabs */}
        <div className="px-5 pt-3 pb-2 flex flex-wrap items-center gap-1.5">
          {COLORING_PAGE_CATEGORIES.map((cat) => {
            const active = category === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategory(cat.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#DC2626] text-white shadow-2xs'
                    : 'bg-[#EDE5D6] text-[#3D352A] hover:bg-[#E1D7C3]'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        {/* Templates Grid */}
        <div className="flex-1 overflow-y-auto px-5 pb-5 pt-2 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredPages.map((tpl) => {
            const isSelected = config.activeId === tpl.id;
            return (
              <div
                key={tpl.id}
                className={`group flex flex-col rounded-xl border-2 bg-white overflow-hidden transition-all ${
                  isSelected
                    ? 'border-[#007A33] ring-2 ring-[#007A33]/25 shadow-md'
                    : 'border-[#DDD3BF] hover:border-[#B6A78C] hover:shadow-md'
                }`}
              >
                {/* Live Vector Sheet Preview */}
                <button
                  type="button"
                  onClick={() => {
                    onSelectTemplate(
                      tpl,
                      hasExistingArtwork ? clearBeforeLoad : false
                    );
                    onClose();
                  }}
                  className="relative aspect-[16/9] w-full bg-[#FCFBF7] border-b border-[#EDE5D6] overflow-hidden cursor-pointer text-left"
                >
                  <svg
                    viewBox="0 0 1440 810"
                    className="w-full h-full transition-transform duration-200 group-hover:scale-[1.03]"
                    fill="none"
                    stroke="#1F1B16"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    dangerouslySetInnerHTML={{__html: tpl.svgInner}}
                  />
                  <span
                    className={`absolute top-2 right-2 px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wide ${
                      tpl.difficulty === 'Easy'
                        ? 'bg-emerald-100 text-emerald-800'
                        : tpl.difficulty === 'Medium'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-purple-100 text-purple-800'
                    }`}
                  >
                    {tpl.difficulty}
                  </span>
                  {isSelected && (
                    <span className="absolute top-2 left-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#007A33] text-white text-[10px] font-bold">
                      <Check className="w-3 h-3" /> Active
                    </span>
                  )}
                </button>

                {/* Card Details & Actions */}
                <div className="p-3.5 flex-1 flex flex-col justify-between gap-2.5">
                  <div>
                    <h3 className="text-sm font-bold text-[#1F1B16]">
                      {tpl.title}
                    </h3>
                    <p className="mt-0.5 text-[11px] leading-relaxed text-[#6B5F4E]">
                      {tpl.description}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        onSelectTemplate(
                          tpl,
                          hasExistingArtwork ? clearBeforeLoad : false
                        );
                        onClose();
                      }}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-[#007A33] hover:bg-[#006429] text-white transition-colors cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Color This Page</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => void downloadBlankColoringPng(tpl.svgInner, tpl.title)}
                      title="Download crisp blank printable PNG coloring sheet"
                      aria-label={`Download blank PNG for ${tpl.title}`}
                      className="inline-flex items-center justify-center p-1.5 rounded-lg border border-[#D4C9B4] bg-[#FAF5EB] hover:bg-[#EAE1CE] text-[#3D352A] transition-colors cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
