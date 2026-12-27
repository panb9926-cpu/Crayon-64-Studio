import React, {useEffect, useRef, useState} from 'react';
import {
  Check,
  ChevronDown,
  Circle,
  Film,
  SlidersHorizontal,
  Square,
  X,
} from 'lucide-react';
import {
  VIDEO_FPS_OPTIONS,
  type RecordVideoFormat,
  type VideoFpsOption,
} from '../utils/exportFormats';

export interface RecordFormatMeta {
  id: RecordVideoFormat;
  label: string;
  ext: string;
  note: string;
}

export const RECORD_VIDEO_FORMATS: RecordFormatMeta[] = [
  {
    id: 'mp4',
    label: 'MP4 Video',
    ext: '.mp4',
    note: 'H.264 / H.265 HEVC + AAC audio',
  },
  {
    id: 'm4v',
    label: 'Apple M4V Video',
    ext: '.m4v',
    note: 'H.264 / H.265 HEVC + AAC (Apple TV / QuickTime)',
  },
  {
    id: 'webm',
    label: 'WebM Video',
    ext: '.webm',
    note: 'VP9/VP8 + Opus web video',
  },
  {
    id: 'mkv',
    label: 'Matroska Video',
    ext: '.mkv',
    note: 'MKV container (VP9/VP8 + Opus)',
  },
  {
    id: 'wmv',
    label: 'Xbox 360 WMV',
    ext: '.wmv',
    note: 'ASF/WMV 16:9 + PCM audio',
  },
  {
    id: 'mov',
    label: 'QuickTime Movie',
    ext: '.mov',
    note: 'HEVC / Cinepak / RLE / JPEG / PNG',
  },
  {
    id: 'avi',
    label: 'Video for Windows',
    ext: '.avi',
    note: 'Cinepak / MS Video 1 + PCM',
  },
  {
    id: 'mjpeg',
    label: 'Motion JPEG',
    ext: '.mjpg',
    note: 'Raw MJPEG frame stream',
  },
  {
    id: 'apng',
    label: 'Animated PNG',
    ext: '.apng',
    note: 'Lossless 24-bit looping animation',
  },
  {
    id: 'gif',
    label: 'Flipbook GIF',
    ext: '.gif',
    note: 'Looping 256-color animation',
  },
];

interface RecordVideoControlProps {
  isRecording: boolean;
  elapsedSec: number;
  selectedFormat: RecordVideoFormat;
  videoFps?: VideoFpsOption;
  exportProgress: {pct: number; stage: string} | null;
  disabled?: boolean;
  onChangeFormat: (format: RecordVideoFormat) => void;
  onChangeVideoFps?: (fps: VideoFpsOption) => void;
  onStartRecording: () => void;
  onStopAndSave: () => void;
  onCancelRecording: () => void;
  onOpenVideoSettings: (format: RecordVideoFormat) => void;
}

function formatTimer(totalSec: number): string {
  const safe = Math.max(0, Math.floor(totalSec));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  if (hrs > 0) {
    return `${hrs}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export const RecordVideoControl: React.FC<RecordVideoControlProps> = ({
  isRecording,
  elapsedSec,
  selectedFormat,
  videoFps = 12,
  exportProgress,
  disabled = false,
  onChangeFormat,
  onChangeVideoFps,
  onStartRecording,
  onStopAndSave,
  onCancelRecording,
  onOpenVideoSettings,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('mousedown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('mousedown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [menuOpen]);

  const activeMeta =
    RECORD_VIDEO_FORMATS.find((f) => f.id === selectedFormat) ??
    RECORD_VIDEO_FORMATS[0];
  const isBusySaving = Boolean(exportProgress);

  return (
    <div ref={wrapRef} className="relative flex items-center gap-1 shrink-0">
      {isRecording ? (
        <div className="inline-flex items-center rounded-lg border border-[#B91C1C] bg-[#B91C1C] text-white shadow-xs overflow-hidden">
          <button
            type="button"
            onClick={onStopAndSave}
            title={`Stop recording and save as ${activeMeta.label} (${activeMeta.ext})`}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold hover:bg-[#991B1B] transition-colors cursor-pointer whitespace-nowrap"
          >
            <span
              aria-hidden="true"
              className="w-2 h-2 rounded-full bg-white animate-pulse shrink-0"
            />
            <Square className="w-3 h-3 fill-current shrink-0" />
            <span>Stop</span>
            <span className="font-mono tabular-nums text-[11px] opacity-95">
              {formatTimer(elapsedSec)}
            </span>
          </button>

          <button
            type="button"
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            aria-label="Choose recording video format"
            title={`Recording output format: ${activeMeta.label}`}
            onClick={() => setMenuOpen((v) => !v)}
            className="inline-flex items-center gap-1 px-2 py-1.5 border-l border-white/25 text-[11px] font-mono font-bold hover:bg-[#991B1B] transition-colors cursor-pointer whitespace-nowrap"
          >
            <span>{activeMeta.id.toUpperCase()}</span>
            <ChevronDown className="w-3 h-3" />
          </button>

          <button
            type="button"
            onClick={onCancelRecording}
            title="Discard current recording"
            aria-label="Discard recording"
            className="px-1.5 py-1.5 border-l border-white/25 hover:bg-[#991B1B] transition-colors cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      ) : (
        <div className="inline-flex items-center rounded-lg border border-[#CEC2AC] bg-[#FCF9F2] text-[#2E271E] shadow-2xs overflow-hidden">
          <button
            type="button"
            disabled={disabled || isBusySaving}
            onClick={onStartRecording}
            title={`Record unlimited live session as ${activeMeta.label} (${activeMeta.ext}) at ${videoFps} fps`}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold hover:bg-[#EFE8D8] disabled:opacity-45 disabled:pointer-events-none transition-colors cursor-pointer whitespace-nowrap"
          >
            <Circle className="w-3 h-3 text-[#B91C1C] fill-[#B91C1C] shrink-0" />
            <span className="hidden sm:inline">
              {isBusySaving ? `Saving ${exportProgress?.pct ?? 0}%` : 'Record'}
            </span>
            <span className="font-mono text-[10.5px] font-bold text-[#6B5F4E]">
              {activeMeta.id.toUpperCase()}
              {videoFps === 60 ? ' · 60fps' : ''}
            </span>
          </button>

          <button
            type="button"
            disabled={disabled || isBusySaving}
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            aria-label="Select video recording format"
            title="Choose video format for recording (MP4, M4V, WebM, MKV, WMV, MOV, AVI, MJPEG, APNG, GIF)"
            onClick={() => setMenuOpen((v) => !v)}
            className="px-1.5 py-1.5 border-l border-[#DDD3BE] text-[#5C5141] hover:bg-[#EFE8D8] disabled:opacity-45 disabled:pointer-events-none transition-colors cursor-pointer"
          >
            <ChevronDown
              className={`w-3.5 h-3.5 transition-transform ${
                menuOpen ? 'rotate-180' : ''
              }`}
            />
          </button>
        </div>
      )}

      {menuOpen && (
        <div
          role="menu"
          aria-label="Recording Video Format"
          className="absolute right-0 top-full mt-1.5 w-64 rounded-xl bg-[#FCF9F2] border border-[#D4C9B4] shadow-[0_18px_36px_-10px_rgba(30,22,10,0.28)] p-1.5 z-50"
        >
          <div className="px-2.5 py-1.5 border-b border-[#EAE1D0] mb-1 flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold text-[#1F1B16]">
              Record As Video Format
            </span>
            <span className="text-[10px] font-mono font-semibold text-[#6B5F4E]">
              {activeMeta.ext}
            </span>
          </div>

          <div className="flex flex-col gap-0.5 max-h-[60vh] overflow-y-auto pr-0.5">
            {RECORD_VIDEO_FORMATS.map((fmt) => {
              const selected = fmt.id === selectedFormat;
              return (
                <button
                  key={fmt.id}
                  type="button"
                  role="menuitemradio"
                  aria-checked={selected}
                  onClick={() => {
                    onChangeFormat(fmt.id);
                    setMenuOpen(false);
                  }}
                  className={`w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg text-left transition-colors cursor-pointer ${
                    selected
                      ? 'bg-[#007A33]/12 text-[#005E27]'
                      : 'text-[#1F1B16] hover:bg-[#EFE8D8]'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <Film className="w-3.5 h-3.5 text-[#007A33] shrink-0" />
                    <div className="min-w-0">
                      <div className="text-xs font-semibold truncate">
                        {fmt.label}
                      </div>
                      <div className="text-[10.5px] text-[#6B5F4E] truncate">
                        {fmt.note}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="text-[10.5px] font-mono font-semibold text-[#5C5141]">
                      {fmt.ext}
                    </span>
                    {selected && <Check className="w-3.5 h-3.5 text-[#007A33]" />}
                  </div>
                </button>
              );
            })}
          </div>

          {onChangeVideoFps && (
            <div className="mt-1 pt-1.5 px-2 pb-1 border-t border-[#EAE1D0]">
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10.5px] font-bold text-[#4A4033]">
                  Frame Rate
                </span>
                <span className="text-[10px] font-mono font-semibold text-[#007A33] tabular-nums">
                  {videoFps} fps
                </span>
              </div>
              <div className="grid grid-cols-5 gap-1">
                {VIDEO_FPS_OPTIONS.map((fps) => {
                  const active = videoFps === fps;
                  return (
                    <button
                      key={fps}
                      type="button"
                      onClick={() => onChangeVideoFps(fps)}
                      className={`py-1 rounded border text-[10px] font-semibold tabular-nums transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#007A33] border-[#007A33] text-white'
                          : 'bg-white border-[#DDD3BE] text-[#4A4033] hover:bg-[#EFE8D8]'
                      }`}
                    >
                      {fps}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="mt-1 pt-1 border-t border-[#EAE1D0]">
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                onOpenVideoSettings(selectedFormat);
              }}
              className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-[#4A4033] hover:bg-[#EFE8D8] transition-colors cursor-pointer"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#007A33]" />
              <span>Resolution, FPS & Audio Settings...</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
