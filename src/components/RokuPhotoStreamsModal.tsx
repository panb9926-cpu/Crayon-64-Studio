import React, {useEffect, useMemo, useState} from 'react';
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  Tv,
  X,
} from 'lucide-react';
import {crayonAudio} from '../utils/crayonAudio';

type RokuResolutionId = '1080p' | '4k';
type RokuFormatId = 'jpeg' | 'png' | 'webp';
type RokuFitMode = 'contain' | 'cover';
type RokuMatTone = 'paper' | 'dark' | 'cream';

interface RokuPhotoStreamsModalProps {
  open: boolean;
  onClose: () => void;
  getSourceDataUrl: () => string | null;
  paperHex: string;
  baseFileName: string;
}

const ROKU_UPLOAD_URL = 'https://photostreams.roku.com';
const ROKU_MAX_BYTES = 20 * 1024 * 1024; // 20 MB per photo

const RESOLUTION_MAP: Record<
  RokuResolutionId,
  {w: number; h: number; label: string; sub: string}
> = {
  '4k': {w: 3840, h: 2160, label: '4K UHD', sub: '3840 × 2160 (16:9)'},
  '1080p': {w: 1920, h: 1080, label: 'Full HD', sub: '1920 × 1080 (16:9)'},
};

const FORMAT_MAP: Record<
  RokuFormatId,
  {mime: string; ext: string; label: string; quality?: number}
> = {
  jpeg: {mime: 'image/jpeg', ext: 'jpg', label: 'JPEG', quality: 0.92},
  png: {mime: 'image/png', ext: 'png', label: 'PNG'},
  webp: {mime: 'image/webp', ext: 'webp', label: 'WebP', quality: 0.9},
};

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export const RokuPhotoStreamsModal: React.FC<RokuPhotoStreamsModalProps> = ({
  open,
  onClose,
  getSourceDataUrl,
  paperHex,
  baseFileName,
}) => {
  const [resolution, setResolution] = useState<RokuResolutionId>('4k');
  const [format, setFormat] = useState<RokuFormatId>('jpeg');
  const [fitMode, setFitMode] = useState<RokuFitMode>('contain');
  const [matTone, setMatTone] = useState<RokuMatTone>('paper');
  const [sourceImg, setSourceImg] = useState<HTMLImageElement | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [estimatedBytes, setEstimatedBytes] = useState<number | null>(null);
  const [exportBlob, setExportBlob] = useState<Blob | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const matHex = useMemo(() => {
    if (matTone === 'dark') return '#0E1116';
    if (matTone === 'cream') return '#FAF6EE';
    return /^#[0-9a-fA-F]{6}$/.test(paperHex) ? paperHex : '#FAF6EE';
  }, [matTone, paperHex]);

  useEffect(() => {
    if (!open) return;
    setStatusMsg(null);
    setCopied(false);
    const dataUrl = getSourceDataUrl();
    if (!dataUrl) {
      setSourceImg(null);
      return;
    }
    const img = new Image();
    img.onload = () => setSourceImg(img);
    img.onerror = () => setSourceImg(null);
    img.src = dataUrl;
  }, [open, getSourceDataUrl]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  useEffect(() => {
    if (!open || !sourceImg) {
      setPreviewUrl(null);
      setExportBlob(null);
      setEstimatedBytes(null);
      return;
    }
    const {w, h} = RESOLUTION_MAP[resolution];
    const fmtMeta = FORMAT_MAP[format];
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.fillStyle = matHex;
    ctx.fillRect(0, 0, w, h);

    const iw = sourceImg.naturalWidth || 1;
    const ih = sourceImg.naturalHeight || 1;
    const scale =
      fitMode === 'cover'
        ? Math.max(w / iw, h / ih)
        : Math.min(w / iw, h / ih);
    const dw = iw * scale;
    const dh = ih * scale;
    const dx = (w - dw) * 0.5;
    const dy = (h - dh) * 0.5;
    ctx.drawImage(sourceImg, dx, dy, dw, dh);

    // Lightweight 16:9 preview thumbnail
    const prev = document.createElement('canvas');
    prev.width = 640;
    prev.height = 360;
    const pCtx = prev.getContext('2d');
    if (pCtx) {
      pCtx.drawImage(canvas, 0, 0, 640, 360);
      setPreviewUrl(prev.toDataURL('image/jpeg', 0.85));
    }

    let cancelled = false;
    canvas.toBlob(
      (blob) => {
        if (cancelled || !blob) return;
        setExportBlob(blob);
        setEstimatedBytes(blob.size);
      },
      fmtMeta.mime,
      fmtMeta.quality
    );
    return () => {
      cancelled = true;
    };
  }, [open, sourceImg, resolution, format, fitMode, matHex]);

  if (!open) return null;

  const fmtMeta = FORMAT_MAP[format];
  const resMeta = RESOLUTION_MAP[resolution];
  const overLimit = estimatedBytes !== null && estimatedBytes > ROKU_MAX_BYTES;
  const outputFileName = `${baseFileName}-roku-${resolution}.${fmtMeta.ext}`;

  const handleDownload = () => {
    if (!exportBlob) return;
    const url = URL.createObjectURL(exportBlob);
    const a = document.createElement('a');
    a.href = url;
    a.download = outputFileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.setTimeout(() => URL.revokeObjectURL(url), 4000);
    setStatusMsg(`Saved ${outputFileName} — now drop it on photostreams.roku.com!`);
    crayonAudio.playExportComplete();
  };

  const handleCopyImage = async () => {
    if (!sourceImg) return;
    try {
      const {w, h} = RESOLUTION_MAP[resolution];
      const c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      const ctx = c.getContext('2d');
      if (!ctx) return;
      ctx.fillStyle = matHex;
      ctx.fillRect(0, 0, w, h);
      const iw = sourceImg.naturalWidth || 1;
      const ih = sourceImg.naturalHeight || 1;
      const scale =
        fitMode === 'cover'
          ? Math.max(w / iw, h / ih)
          : Math.min(w / iw, h / ih);
      ctx.drawImage(
        sourceImg,
        (w - iw * scale) * 0.5,
        (h - ih * scale) * 0.5,
        iw * scale,
        ih * scale
      );
      const pngBlob = await new Promise<Blob | null>((resolve) =>
        c.toBlob((b) => resolve(b), 'image/png')
      );
      if (!pngBlob) throw new Error('Could not prepare image.');
      if (
        typeof ClipboardItem !== 'undefined' &&
        navigator.clipboard?.write
      ) {
        await navigator.clipboard.write([
          new ClipboardItem({'image/png': pngBlob}),
        ]);
        setCopied(true);
        setStatusMsg('Copied 16:9 image to clipboard.');
        window.setTimeout(() => setCopied(false), 2500);
      } else {
        setStatusMsg('Clipboard copy unavailable here — use Save Image instead.');
      }
    } catch {
      setStatusMsg('Clipboard copy blocked — use Save Image instead.');
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Send to Roku Photo Streams"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-[2px]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-lg rounded-2xl border border-[#CFC3AC] bg-[#FCF9F2] text-[#1F1B16] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-[#E2D9C7] bg-[#F5F0E6]">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-[#662D91] text-white flex items-center justify-center shrink-0">
              <Tv className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm font-bold leading-tight truncate">
                Roku Photo Streams
              </h2>
              <p className="text-[11px] text-[#6B5F4E] truncate">
                Prepare crisp 16:9 artwork for your Roku TV screensaver
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Roku Photo Streams dialog"
            className="p-1.5 rounded-lg text-[#5C5141] hover:bg-[#E4DAC4] hover:text-[#1F1B16] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-4 space-y-3.5 overflow-y-auto text-xs">
          {/* 16:9 TV Preview */}
          <div className="space-y-1.5">
            <div className="aspect-video w-full rounded-xl overflow-hidden border border-[#2E271E]/25 bg-[#0E1116] shadow-inner flex items-center justify-center">
              {previewUrl ? (
                <img
                  src={previewUrl}
                  alt="16:9 Roku TV preview"
                  className="w-full h-full object-contain"
                />
              ) : (
                <span className="text-[11px] text-white/60">
                  Preparing 16:9 TV preview…
                </span>
              )}
            </div>
            <div className="flex items-center justify-between text-[10.5px] font-mono text-[#5C5141]">
              <span>
                {resMeta.w} × {resMeta.h} px · {fmtMeta.label}
              </span>
              <span
                className={
                  overLimit
                    ? 'text-[#B91C1C] font-bold'
                    : estimatedBytes !== null
                      ? 'text-[#007A33] font-semibold'
                      : ''
                }
              >
                {estimatedBytes !== null
                  ? `${formatBytes(estimatedBytes)}${overLimit ? ' (exceeds 20 MB)' : ' · Ready (<20 MB)'}`
                  : 'Calculating…'}
              </span>
            </div>
          </div>

          {/* Options */}
          <div className="grid grid-cols-2 gap-2.5">
            <div className="space-y-1">
              <span className="block text-[11px] font-semibold text-[#4A4033]">
                TV Resolution
              </span>
              <div className="grid grid-cols-2 gap-1">
                {(['4k', '1080p'] as RokuResolutionId[]).map((id) => {
                  const active = resolution === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setResolution(id)}
                      className={`py-1.5 px-2 rounded-lg border text-left transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#662D91] border-[#4C1D6F] text-white'
                          : 'bg-[#F5F0E6] border-[#DDD3BE] text-[#2E271E] hover:bg-[#EAE1D0]'
                      }`}
                    >
                      <div className="text-[11px] font-bold leading-tight">
                        {RESOLUTION_MAP[id].label}
                      </div>
                      <div
                        className={`text-[9px] leading-tight ${
                          active ? 'text-white/80' : 'text-[#6B5F4E]'
                        }`}
                      >
                        {id === '4k' ? '3840×2160' : '1920×1080'}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-1">
              <span className="block text-[11px] font-semibold text-[#4A4033]">
                Image Format
              </span>
              <div className="grid grid-cols-3 gap-1">
                {(['jpeg', 'png', 'webp'] as RokuFormatId[]).map((id) => {
                  const active = format === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setFormat(id)}
                      className={`py-1.5 px-1 rounded-lg border text-[11px] font-semibold transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#662D91] border-[#4C1D6F] text-white'
                          : 'bg-[#F5F0E6] border-[#DDD3BE] text-[#2E271E] hover:bg-[#EAE1D0]'
                      }`}
                    >
                      {FORMAT_MAP[id].label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div className="space-y-1">
              <span className="block text-[11px] font-semibold text-[#4A4033]">
                TV Framing (16:9)
              </span>
              <div className="grid grid-cols-2 gap-1">
                {(
                  [
                    {id: 'contain', label: 'Fit w/ Mat'},
                    {id: 'cover', label: 'Fill Screen'},
                  ] as const
                ).map((item) => {
                  const active = fitMode === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setFitMode(item.id)}
                      className={`py-1.5 px-2 rounded-lg border text-[11px] font-semibold transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#662D91] border-[#4C1D6F] text-white'
                          : 'bg-[#F5F0E6] border-[#DDD3BE] text-[#2E271E] hover:bg-[#EAE1D0]'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {fitMode === 'contain' && (
              <div className="space-y-1">
                <span className="block text-[11px] font-semibold text-[#4A4033]">
                  Border Mat
                </span>
                <div className="grid grid-cols-3 gap-1">
                  {(
                    [
                      {id: 'paper', label: 'Paper'},
                      {id: 'dark', label: 'Dark'},
                      {id: 'cream', label: 'Cream'},
                    ] as const
                  ).map((item) => {
                    const active = matTone === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setMatTone(item.id)}
                        className={`py-1.5 px-1 rounded-lg border text-[11px] font-semibold transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#662D91] border-[#4C1D6F] text-white'
                            : 'bg-[#F5F0E6] border-[#DDD3BE] text-[#2E271E] hover:bg-[#EAE1D0]'
                        }`}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Honest note on Roku API limitation + quick 2-step flow */}
          <div className="rounded-xl border border-[#DDD3BE] bg-[#F5F0E6] px-3 py-2 text-[11px] leading-relaxed text-[#4A4033]">
            Roku does not offer a public third-party API for silent uploads to
            Photo Streams. Save (or copy) your 16:9 image below, then drop it
            directly onto <strong>photostreams.roku.com</strong> to show it on
            your TV right away.
          </div>

          {/* Direct upload portal bar + copy link */}
          <div className="flex items-center justify-between gap-2 rounded-xl border border-[#662D91]/25 bg-[#662D91]/6 px-3 py-2">
            <div className="min-w-0">
              <div className="text-[11px] font-bold text-[#4C1D6F]">
                1. Save or Copy &nbsp;→&nbsp; 2. Drop on Roku Photo Streams
              </div>
              <div className="text-[10.5px] font-mono text-[#5C5141] truncate">
                photostreams.roku.com
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                if (navigator.clipboard?.writeText) {
                  void navigator.clipboard
                    .writeText(ROKU_UPLOAD_URL)
                    .then(() =>
                      setStatusMsg('Copied https://photostreams.roku.com link.')
                    )
                    .catch(() =>
                      setStatusMsg('Use Open Photo Streams below to launch.')
                    );
                }
              }}
              className="px-2 py-1 rounded-md border border-[#662D91]/30 bg-white text-[10.5px] font-semibold text-[#4C1D6F] hover:bg-[#662D91]/10 transition-colors cursor-pointer shrink-0"
            >
              Copy URL
            </button>
          </div>

          {statusMsg && (
            <div className="rounded-lg border border-[#A7F3D0] bg-[#D1FAE5]/80 px-2.5 py-1.5 text-[11px] font-medium text-[#065F46]">
              {statusMsg}
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-t border-[#E2D9C7] bg-[#F5F0E6]">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleDownload}
              disabled={!exportBlob || overLimit}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#662D91]/40 bg-white text-[#4C1D6F] text-xs font-semibold hover:bg-[#662D91]/10 disabled:opacity-50 transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Save</span>
            </button>
            <button
              type="button"
              onClick={() => void handleCopyImage()}
              disabled={!sourceImg}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[#CFC3AC] bg-white text-[#2E271E] text-xs font-semibold hover:bg-[#EFE8D8] disabled:opacity-50 transition-colors cursor-pointer"
            >
              {copied ? (
                <Check className="w-3.5 h-3.5 text-[#007A33]" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>
          </div>
          <a
            href={ROKU_UPLOAD_URL}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => {
              if (exportBlob && !overLimit) {
                handleDownload();
              }
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#662D91] text-white hover:bg-[#522276] text-xs font-bold transition-colors shadow-sm"
          >
            <span>Save &amp; Open Photo Streams</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>
    </div>
  );
};
