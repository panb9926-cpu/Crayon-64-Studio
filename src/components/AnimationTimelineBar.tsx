import React, {useEffect, useRef, useState} from 'react';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CopyPlus,
  Download,
  FileImage,
  Film,
  Layers,
  MoveLeft,
  MoveRight,
  Pause,
  Play,
  Plus,
  Printer,
  Repeat,
  SlidersHorizontal,
  Trash2,
} from 'lucide-react';

export interface TimelineFramePreview {
  id: string;
  thumbnailUrl: string;
  holdFrames: number;
}

export const ANIM_FPS_OPTIONS = [
  1, 2, 3, 4, 6, 8, 10, 12, 15, 18, 24, 30, 48, 60,
] as const;
export type AnimFpsOption = (typeof ANIM_FPS_OPTIONS)[number];
export type FlipbookExportChoice =
  | 'gif'
  | 'mp4'
  | 'wmv'
  | 'mov'
  | 'avi'
  | 'flipbook-sheet';

interface AnimationTimelineBarProps {
  frames: TimelineFramePreview[];
  activeIndex: number;
  isPlaying: boolean;
  loopPlayback: boolean;
  animFps: AnimFpsOption;
  onionSkinEnabled: boolean;
  paperHex: string;
  exportProgress: {pct: number; stage: string} | null;
  onSelectFrame: (index: number) => void;
  onAddBlankFrame: () => void;
  onDuplicateFrame: () => void;
  onDeleteFrame: (index: number) => void;
  onMoveFrame: (index: number, direction: -1 | 1) => void;
  onCycleFrameHold: (index: number) => void;
  onTogglePlay: () => void;
  onToggleLoop: () => void;
  onChangeAnimFps: (fps: AnimFpsOption) => void;
  onToggleOnionSkin: () => void;
  onExportFlipbook: (format: FlipbookExportChoice) => void;
  onOpenFlipbookSettings: (format: 'gif' | 'mp4') => void;
}

const FLIPBOOK_EXPORT_ITEMS: {
  id: FlipbookExportChoice;
  label: string;
  ext: string;
  detail: string;
  icon: 'gif' | 'video' | 'sheet';
}[] = [
  {
    id: 'gif',
    label: 'Animated GIF',
    ext: '.gif',
    detail: 'Looping flipbook animation',
    icon: 'gif',
  },
  {
    id: 'mp4',
    label: 'Flipbook MP4',
    ext: '.mp4',
    detail: 'H.264 video with flip audio',
    icon: 'video',
  },
  {
    id: 'wmv',
    label: 'Xbox 360 WMV',
    ext: '.wmv',
    detail: 'ASF/WMV 16:9 flipbook',
    icon: 'video',
  },
  {
    id: 'mov',
    label: 'QuickTime MOV',
    ext: '.mov',
    detail: 'Cinepak flipbook movie',
    icon: 'video',
  },
  {
    id: 'avi',
    label: 'Video for Windows',
    ext: '.avi',
    detail: 'Uncompressed AVI flipbook',
    icon: 'video',
  },
  {
    id: 'flipbook-sheet',
    label: 'Printable Flipbook',
    ext: '.png',
    detail: 'Cut & staple cel cards',
    icon: 'sheet',
  },
];

export function AnimationTimelineBar({
  frames,
  activeIndex,
  isPlaying,
  loopPlayback,
  animFps,
  onionSkinEnabled,
  paperHex,
  exportProgress,
  onSelectFrame,
  onAddBlankFrame,
  onDuplicateFrame,
  onDeleteFrame,
  onMoveFrame,
  onCycleFrameHold,
  onTogglePlay,
  onToggleLoop,
  onChangeAnimFps,
  onToggleOnionSkin,
  onExportFlipbook,
  onOpenFlipbookSettings,
}: AnimationTimelineBarProps) {
  const [exportMenuOpen, setExportMenuOpen] = useState(false);
  const exportMenuRef = useRef<HTMLDivElement | null>(null);

  const canStepPrev = frames.length > 1 && activeIndex > 0;
  const canStepNext = frames.length > 1 && activeIndex < frames.length - 1;

  useEffect(() => {
    if (!exportMenuOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (
        exportMenuRef.current &&
        !exportMenuRef.current.contains(e.target as Node) &&
        !exportProgress
      ) {
        setExportMenuOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !exportProgress) {
        setExportMenuOpen(false);
      }
    };
    window.addEventListener('mousedown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('mousedown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [exportMenuOpen, exportProgress]);

  return (
    <div
      aria-label="Flipbook Animation Timeline"
      className="mt-3 w-full max-w-[1440px] rounded-xl bg-[#F7F2E8]/95 border border-[#D4C9B4] shadow-[0_8px_20px_-8px_rgba(30,22,10,0.16)] px-3.5 py-2.5 text-[#1F1B16]"
    >
      {/* Top Control Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#E6DEC9]">
        {/* Left: Playback & Frame Stepping */}
        <div className="flex flex-wrap items-center gap-1.5">
          <div className="flex items-center gap-1.5 pr-2 mr-1 border-r border-[#DED4BE]">
            <Film className="w-3.5 h-3.5 text-[#007A33] shrink-0" />
            <span className="text-xs font-bold tracking-tight whitespace-nowrap">
              Flipbook
            </span>
          </div>

          <button
            type="button"
            disabled={frames.length < 2}
            onClick={onTogglePlay}
            title={
              frames.length < 2
                ? 'Add at least 2 frames to preview animation'
                : isPlaying
                ? 'Pause animation (Space)'
                : 'Play flipbook animation (Space)'
            }
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer disabled:opacity-40 disabled:pointer-events-none whitespace-nowrap ${
              isPlaying
                ? 'bg-[#B91C1C] text-white hover:bg-[#991B1B]'
                : 'bg-[#007A33] text-white hover:bg-[#006329]'
            }`}
          >
            {isPlaying ? (
              <>
                <Pause className="w-3.5 h-3.5" />
                <span>Stop</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5" />
                <span>Play</span>
              </>
            )}
          </button>

          <button
            type="button"
            disabled={!canStepPrev || isPlaying}
            onClick={() => onSelectFrame(activeIndex - 1)}
            title="Previous frame (,)"
            aria-label="Previous frame"
            className="p-1.5 rounded-lg text-[#4A4033] hover:bg-[#EAE2D3] disabled:opacity-35 disabled:pointer-events-none transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <button
            type="button"
            disabled={!canStepNext || isPlaying}
            onClick={() => onSelectFrame(activeIndex + 1)}
            title="Next frame (.)"
            aria-label="Next frame"
            className="p-1.5 rounded-lg text-[#4A4033] hover:bg-[#EAE2D3] disabled:opacity-35 disabled:pointer-events-none transition-colors cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>

          <button
            type="button"
            aria-pressed={loopPlayback}
            onClick={onToggleLoop}
            title={loopPlayback ? 'Loop playback enabled' : 'Play once'}
            aria-label="Toggle loop playback"
            className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
              loopPlayback
                ? 'bg-[#007A33]/12 text-[#007A33]'
                : 'text-[#5C5141] hover:bg-[#EAE2D3]'
            }`}
          >
            <Repeat className="w-3.5 h-3.5" />
          </button>

          <label className="flex items-center gap-1 ml-1 text-[11px] font-semibold text-[#5C5141] whitespace-nowrap">
            <span>Speed</span>
            <select
              value={animFps}
              onChange={(e) =>
                onChangeAnimFps(Number(e.target.value) as AnimFpsOption)
              }
              aria-label="Animation playback frame rate"
              className="px-1.5 py-0.5 rounded-md bg-white border border-[#D4C9B4] text-xs font-mono font-semibold text-[#1F1B16] cursor-pointer focus:outline-none focus:ring-1 focus:ring-[#007A33]"
            >
              {ANIM_FPS_OPTIONS.map((fps) => (
                <option key={fps} value={fps}>
                  {fps} fps
                </option>
              ))}
            </select>
          </label>
        </div>

        {/* Right: Onion Skin + Cel Authoring + Export Flipbook */}
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            aria-pressed={onionSkinEnabled}
            onClick={onToggleOnionSkin}
            title="Show ghosted previous & next cels while drawing"
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
              onionSkinEnabled
                ? 'bg-[#007A33]/12 border-[#007A33] text-[#005E27]'
                : 'bg-[#FCF9F2] border-[#D4C9B4] text-[#4A4033] hover:bg-[#EFE8D8]'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Onion Skin</span>
          </button>

          <button
            type="button"
            disabled={isPlaying}
            onClick={onDuplicateFrame}
            title="Duplicate active frame to trace next motion step"
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-[#FCF9F2] border border-[#D4C9B4] text-[#332B21] hover:bg-[#EFE8D8] disabled:opacity-40 disabled:pointer-events-none transition-colors cursor-pointer whitespace-nowrap"
          >
            <CopyPlus className="w-3.5 h-3.5 text-[#007A33]" />
            <span>Duplicate</span>
          </button>

          <button
            type="button"
            disabled={isPlaying}
            onClick={onAddBlankFrame}
            title="Insert a new blank cel frame"
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-[#EAE2D3] hover:bg-[#DFD5C2] text-[#2A2218] disabled:opacity-40 disabled:pointer-events-none transition-colors cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5 text-[#007A33]" />
            <span>New Frame</span>
          </button>

          {/* Dedicated Export Flipbook Dropdown */}
          <div ref={exportMenuRef} className="relative">
            <button
              type="button"
              aria-haspopup="menu"
              aria-expanded={exportMenuOpen}
              disabled={isPlaying}
              onClick={() => setExportMenuOpen((v) => !v)}
              title="Export flipbook animation as GIF, MP4, MOV, AVI, or printable card sheet"
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold bg-[#007A33] hover:bg-[#006329] text-white shadow-xs disabled:opacity-45 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              <span>
                {exportProgress
                  ? `Exporting ${exportProgress.pct}%`
                  : 'Export Flipbook'}
              </span>
              <ChevronDown
                className={`w-3 h-3 transition-transform ${
                  exportMenuOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {exportMenuOpen && (
              <div
                role="menu"
                aria-label="Export Flipbook Animation"
                className="absolute right-0 bottom-full mb-2 w-72 rounded-xl bg-[#FCF9F2] border border-[#D4C9B4] shadow-[0_18px_36px_-10px_rgba(30,22,10,0.3)] p-1.5 z-50"
              >
                <div className="flex items-center justify-between gap-2 px-2.5 py-1.5 border-b border-[#EAE1D0] mb-1">
                  <div>
                    <p className="text-xs font-bold text-[#1F1B16]">
                      Export Flipbook
                    </p>
                    <p className="text-[11px] text-[#6B5F4E] font-mono tabular-nums">
                      {frames.length}{' '}
                      {frames.length === 1 ? 'frame' : 'frames'} · {animFps} fps
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={Boolean(exportProgress)}
                    onClick={() => {
                      setExportMenuOpen(false);
                      onOpenFlipbookSettings('gif');
                    }}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-semibold text-[#007A33] bg-[#007A33]/10 hover:bg-[#007A33]/18 disabled:opacity-40 transition-colors cursor-pointer shrink-0"
                  >
                    <SlidersHorizontal className="w-3 h-3" />
                    <span>Settings</span>
                  </button>
                </div>

                {exportProgress ? (
                  <div className="px-3 py-3">
                    <div className="flex items-center justify-between text-xs font-semibold text-[#1F1B16] mb-1.5">
                      <span className="truncate pr-2">{exportProgress.stage}</span>
                      <span className="font-mono tabular-nums shrink-0">
                        {exportProgress.pct}%
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-[#E6DEC9] overflow-hidden">
                      <div
                        className="h-full bg-[#007A33] transition-all duration-150"
                        style={{width: `${exportProgress.pct}%`}}
                      />
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col gap-0.5">
                    {FLIPBOOK_EXPORT_ITEMS.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          onExportFlipbook(item.id);
                        }}
                        className="flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-left hover:bg-[#EFE8D8] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#007A33]"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          {item.icon === 'gif' ? (
                            <FileImage className="w-4 h-4 text-[#007A33] shrink-0" />
                          ) : item.icon === 'sheet' ? (
                            <Printer className="w-4 h-4 text-[#007A33] shrink-0" />
                          ) : (
                            <Film className="w-4 h-4 text-[#007A33] shrink-0" />
                          )}
                          <div className="min-w-0">
                            <div className="text-xs font-semibold text-[#1F1B16] truncate">
                              {item.label}
                            </div>
                            <div className="text-[11px] text-[#6B5F4E] truncate">
                              {item.detail}
                            </div>
                          </div>
                        </div>
                        <span className="text-[11px] font-mono font-semibold text-[#4A4033] shrink-0">
                          {item.ext}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Scrollable Thumbnail Filmstrip */}
      <div className="mt-2.5 flex items-center gap-2 overflow-x-auto pb-1">
        {frames.map((frame, idx) => {
          const active = idx === activeIndex;
          return (
            <div
              key={frame.id}
              className={`group relative shrink-0 rounded-lg border transition-all p-1 ${
                active
                  ? 'border-[#007A33] bg-[#007A33]/10 ring-1 ring-[#007A33]/40'
                  : 'border-[#D4C9B4] bg-[#FCF9F2] hover:border-[#9E9079]'
              }`}
            >
              <button
                type="button"
                disabled={isPlaying}
                onClick={() => onSelectFrame(idx)}
                className="block w-[96px] aspect-[16/9] rounded-[4px] overflow-hidden border border-black/15 cursor-pointer disabled:cursor-default focus-visible:outline-2 focus-visible:outline-[#007A33]"
                style={{backgroundColor: paperHex}}
                title={`Frame ${idx + 1} (${frame.holdFrames}× hold)`}
              >
                {frame.thumbnailUrl && (
                  <img
                    src={frame.thumbnailUrl}
                    alt={`Animation frame ${idx + 1}`}
                    draggable={false}
                    className="w-full h-full object-contain pointer-events-none"
                  />
                )}
              </button>

              <div className="mt-1 flex items-center justify-between gap-1 px-0.5 text-[11px] font-mono tabular-nums text-[#5C5141]">
                <span className={active ? 'font-bold text-[#005E27]' : ''}>
                  {String(idx + 1).padStart(2, '0')}
                </span>

                <div className="flex items-center gap-0.5">
                  <button
                    type="button"
                    disabled={isPlaying}
                    onClick={() => onCycleFrameHold(idx)}
                    title="Cycle frame exposure hold (1×, 2×, 3×)"
                    className="px-1 rounded text-[10px] font-semibold hover:bg-[#EAE2D3] text-[#4A4033] disabled:opacity-40 cursor-pointer"
                  >
                    {frame.holdFrames}×
                  </button>

                  {active && frames.length > 1 && !isPlaying && (
                    <>
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => onMoveFrame(idx, -1)}
                        title="Move frame left"
                        aria-label="Move frame left"
                        className="p-0.5 rounded hover:bg-[#EAE2D3] disabled:opacity-30 cursor-pointer"
                      >
                        <MoveLeft className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === frames.length - 1}
                        onClick={() => onMoveFrame(idx, 1)}
                        title="Move frame right"
                        aria-label="Move frame right"
                        className="p-0.5 rounded hover:bg-[#EAE2D3] disabled:opacity-30 cursor-pointer"
                      >
                        <MoveRight className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteFrame(idx)}
                        title="Delete frame"
                        aria-label="Delete frame"
                        className="p-0.5 rounded text-[#991B1B] hover:bg-red-100 cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Subtle status footer */}
      <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#6B5F4E]">
        <span className="font-mono tabular-nums">
          Frame {activeIndex + 1} / {frames.length} · {animFps} fps
        </span>
        <span>
          {frames.length > 1
            ? 'Ready to export as GIF, MP4, MOV, AVI, or printable cards · Space Play · , . Step'
            : 'Add or duplicate frames to animate · Space Play · , . Step'}
        </span>
      </div>
    </div>
  );
}
