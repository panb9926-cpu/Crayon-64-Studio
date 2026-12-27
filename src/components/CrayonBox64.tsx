import React, {useCallback, useEffect, useRef, useState} from 'react';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Pencil,
  Pin,
  Plus,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import {
  ALL_BUILT_IN_CRAYONS,
  applyWaxTexturePreset,
  CRAYON_COLLECTIONS,
  CRAYON_SIZES,
  CrayonCollectionId,
  CrayonCrumbLevel,
  CrayonGlitterFinish,
  CrayonSettingsConfig,
  CrayonSizeId,
  CrayonColor,
  CrayonTipMode,
  DEFAULT_CRAYON_SETTINGS,
  getCrayonSwatchBackground,
  hexToRgb,
  hslToHex,
  matchWaxTexturePreset,
  normalizeHex,
  rgbToHsl,
  suggestCustomCrayonName,
  WAX_FORMULAS,
  WAX_GLOSS_PRESETS,
  WAX_TEXTURE_PRESETS,
  WaxTexturePresetId,
} from '../data/crayons64';
import {crayonAudio} from '../utils/crayonAudio';

interface CrayonBox64Props {
  selectedCrayon: CrayonColor;
  onSelectCrayon: (crayon: CrayonColor) => void;
  tipMode: CrayonTipMode;
  onChangeTipMode: (mode: CrayonTipMode) => void;
  crayonSizeId: CrayonSizeId;
  onChangeCrayonSize: (sizeId: CrayonSizeId) => void;
  crayonSettings: CrayonSettingsConfig;
  onChangeCrayonSettings: (next: CrayonSettingsConfig) => void;
  onResetCrayonSettings: () => void;
  crayonWearMap: Record<string, number>;
  crayonPeelMap: Record<string, number>;
  onPeelActive: (nextPeel: number) => void;
  onSharpenActive: () => void;
  onResetActiveCrayon: () => void;
  customCrayons: CrayonColor[];
  onSaveCustomCrayon: (
    name: string,
    hex: string,
    existingId?: string,
    rainbowStops?: string[]
  ) => void;
  onDeleteCustomCrayon: (id: string) => void;
  isActivePinned?: boolean;
  onTogglePinActive?: (crayonId: string) => void;
  activeCollectionId?: CrayonCollectionId;
  onChangeCollection?: (id: CrayonCollectionId) => void;
}

const MAX_PEEL = 0.85;

interface PaperScrap {
  id: number;
  xPct: number;
  y: number;
  tx: number;
  ty: number;
  rotStart: number;
  rotEnd: number;
  color: string;
  backColor: string;
  variant: 0 | 1 | 2;
}

function getWrapperColor(hex: string, isRainbow = false): string {
  if (isRainbow) return '#FAF3DE';
  const clean = hex.replace('#', '');
  const num = parseInt(clean, 16);
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  if (r > 245 && g > 245 && b > 245) return '#F0EFEA';
  const mix = (c: number) => Math.round(c + (255 - c) * 0.18);
  return `rgb(${mix(r)}, ${mix(g)}, ${mix(b)})`;
}

function renderTexturePresetPreview(
  presetId: WaxTexturePresetId,
  waxColor: string,
  active: boolean
) {
  const strokeColor =
    waxColor.toUpperCase() === '#FFFFFF'
      ? active
        ? '#E5E7EB'
        : '#9CA3AF'
      : waxColor;

  return (
    <svg
      viewBox="0 0 64 14"
      className="w-full h-3.5 rounded-[3px] bg-[#FAF6EA] border border-[#C69C00]/40 overflow-hidden"
      aria-hidden="true"
    >
      {presetId === 'smooth-gloss' && (
        <>
          <rect
            x="2"
            y="2.5"
            width="60"
            height="9"
            rx="4.5"
            fill={strokeColor}
            fillOpacity="0.95"
          />
          <rect
            x="6"
            y="4"
            width="52"
            height="2"
            rx="1"
            fill="#FFFFFF"
            fillOpacity="0.52"
          />
        </>
      )}
      {presetId === 'classic-balanced' && (
        <>
          <rect
            x="2"
            y="3"
            width="60"
            height="8"
            rx="3.5"
            fill={strokeColor}
            fillOpacity="0.88"
          />
          <path
            d="M4 6 H60 M7 9 H56"
            stroke="#FAF6EA"
            strokeOpacity="0.32"
            strokeWidth="0.9"
            strokeDasharray="3 4"
          />
          <circle cx="24" cy="12.2" r="0.85" fill={strokeColor} />
          <circle cx="47" cy="2" r="0.8" fill={strokeColor} />
        </>
      )}
      {presetId === 'sheer-glaze' && (
        <>
          <rect
            x="2"
            y="2.5"
            width="60"
            height="9"
            rx="4"
            fill={strokeColor}
            fillOpacity="0.45"
          />
          <rect
            x="10"
            y="4"
            width="44"
            height="6"
            rx="3"
            fill={strokeColor}
            fillOpacity="0.22"
          />
        </>
      )}
      {presetId === 'heavy-impasto' && (
        <>
          <rect
            x="2"
            y="2"
            width="60"
            height="10"
            rx="3"
            fill={strokeColor}
            fillOpacity="1"
          />
          <path
            d="M4 5.2 Q16 3.6 28 5.2 T52 5.2 T60 5.2 M4 9 Q18 7.5 32 9 T60 9"
            fill="none"
            stroke="#FFFFFF"
            strokeOpacity="0.26"
            strokeWidth="1.2"
          />
          <circle cx="13" cy="1.8" r="1.15" fill={strokeColor} />
          <circle cx="38" cy="12.4" r="1.2" fill={strokeColor} />
          <circle cx="53" cy="1.9" r="1" fill={strokeColor} />
        </>
      )}
      {presetId === 'crumbly-wax' && (
        <>
          <path
            d="M3 5.5 H61"
            stroke={strokeColor}
            strokeWidth="4.2"
            strokeLinecap="round"
            strokeDasharray="4 2 2 1.5 5 2"
          />
          <path
            d="M5 9 H59"
            stroke={strokeColor}
            strokeOpacity="0.82"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeDasharray="2 2.5 4 2"
          />
          <circle cx="10" cy="2" r="1.1" fill={strokeColor} />
          <circle cx="22" cy="12.3" r="1.2" fill={strokeColor} />
          <circle cx="35" cy="1.9" r="1.1" fill={strokeColor} />
          <circle cx="49" cy="12.2" r="1.25" fill={strokeColor} />
          <circle cx="58" cy="2.3" r="0.95" fill={strokeColor} />
        </>
      )}
      {presetId === 'dry-sketch' && (
        <>
          <path
            d="M3 4.5 H61 M5 7.5 H59 M4 10 H57"
            stroke={strokeColor}
            strokeOpacity="0.72"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeDasharray="3 2.5 1.5 2"
          />
          <circle cx="29" cy="12.2" r="0.8" fill={strokeColor} />
          <circle cx="50" cy="2.1" r="0.75" fill={strokeColor} />
        </>
      )}
    </svg>
  );
}

export const CrayonBox64: React.FC<CrayonBox64Props> = ({
  selectedCrayon,
  onSelectCrayon,
  tipMode,
  onChangeTipMode,
  crayonSizeId,
  onChangeCrayonSize,
  crayonSettings,
  onChangeCrayonSettings,
  onResetCrayonSettings,
  crayonWearMap,
  crayonPeelMap,
  onPeelActive,
  onSharpenActive,
  onResetActiveCrayon,
  customCrayons,
  onSaveCustomCrayon,
  onDeleteCustomCrayon,
  isActivePinned = false,
  onTogglePinActive,
  activeCollectionId: controlledCollectionId,
  onChangeCollection,
}) => {
  const asideRef = useRef<HTMLElement | null>(null);
  const selectTimerRef = useRef<number | null>(null);
  const stickTrackRef = useRef<HTMLDivElement | null>(null);
  const dragPeelRef = useRef<{
    active: boolean;
    moved: boolean;
    startX: number;
    startY: number;
    startPeel: number;
    lastSoundPeel: number;
    trackWidth: number;
  } | null>(null);
  const scrapIdRef = useRef(0);
  const peelAnimTimerRef = useRef<number | null>(null);

  const [hoveredCrayon, setHoveredCrayon] = useState<CrayonColor | null>(null);
  const [localCollectionId, setLocalCollectionId] =
    useState<CrayonCollectionId>('classic');
  const activeCollectionId = controlledCollectionId ?? localCollectionId;
  const setActiveCollectionId = (id: CrayonCollectionId) => {
    setLocalCollectionId(id);
    onChangeCollection?.(id);
  };
  const [searchQuery, setSearchQuery] = useState('');
  const [isSharpening, setIsSharpening] = useState(false);
  const [isDraggingPeel, setIsDraggingPeel] = useState(false);
  const [peelPullTension, setPeelPullTension] = useState(0);
  const [tearBurstKey, setTearBurstKey] = useState(0);
  const [freshWaxGlowKey, setFreshWaxGlowKey] = useState(0);
  const [trayDrawerOpen, setTrayDrawerOpen] = useState(true);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [paperScraps, setPaperScraps] = useState<PaperScrap[]>([]);
  const [tooltip, setTooltip] = useState<{
    crayon: CrayonColor;
    x: number;
    y: number;
    caretOffset: number;
    mode: 'hover' | 'selected';
  } | null>(null);

  // Custom Crayon Maker state
  const [makerOpen, setMakerOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | undefined>(undefined);
  const [draftMultiMode, setDraftMultiMode] = useState(false);
  const [draftStops, setDraftStops] = useState<string[]>([
    '#FF4D6D',
    '#FFBE0B',
    '#00BBF9',
  ]);
  const [activeStopIdx, setActiveStopIdx] = useState(0);
  const [draftHex, setDraftHex] = useState('#2EC4B6');
  const [hexInput, setHexInput] = useState('#2EC4B6');
  const [draftName, setDraftName] = useState('');

  const activeCollection =
    CRAYON_COLLECTIONS.find((c) => c.id === activeCollectionId) ??
    CRAYON_COLLECTIONS[0];
  const displayedCrayon = hoveredCrayon ?? selectedCrayon;
  const activeWear = crayonWearMap[selectedCrayon.id] ?? 0;
  const activePeel = Math.min(MAX_PEEL, crayonPeelMap[selectedCrayon.id] ?? 0);
  const normalizedQuery = searchQuery.trim().toLowerCase();

  const [draftH, draftS, draftL] = rgbToHsl(...hexToRgb(draftHex));
  const [draftR, draftG, draftB] = hexToRgb(draftHex);
  const suggestedName = suggestCustomCrayonName(
    draftHex,
    draftMultiMode ? draftStops : undefined
  );

  useEffect(() => {
    setTearBurstKey(0);
    setFreshWaxGlowKey(0);
  }, [selectedCrayon.id]);

  useEffect(() => {
    return () => {
      if (selectTimerRef.current) {
        window.clearTimeout(selectTimerRef.current);
      }
      if (peelAnimTimerRef.current) {
        window.clearTimeout(peelAnimTimerRef.current);
      }
    };
  }, []);

  const showTooltipForElement = useCallback(
    (
      crayon: CrayonColor,
      el: HTMLElement,
      mode: 'hover' | 'selected'
    ) => {
      const aside = asideRef.current;
      if (!aside) return;
      const asideRect = aside.getBoundingClientRect();
      const btnRect = el.getBoundingClientRect();

      const rawCenterX = btnRect.left - asideRect.left + btnRect.width / 2;
      const edgePad = 88;
      const clampedX = Math.max(
        edgePad,
        Math.min(asideRect.width - edgePad, rawCenterX)
      );
      const caretOffset = Math.max(-72, Math.min(72, rawCenterX - clampedX));
      const y = btnRect.top - asideRect.top - 8;

      setTooltip({crayon, x: clampedX, y, caretOffset, mode});
    },
    []
  );

  const handleCrayonEnter = (crayon: CrayonColor, el: HTMLElement) => {
    if (selectTimerRef.current) {
      window.clearTimeout(selectTimerRef.current);
      selectTimerRef.current = null;
    }
    setHoveredCrayon(crayon);
    showTooltipForElement(crayon, el, 'hover');
  };

  const handleCrayonLeave = () => {
    setHoveredCrayon(null);
    setTooltip((prev) => (prev?.mode === 'hover' ? null : prev));
  };

  const handleCrayonSelect = (crayon: CrayonColor, el: HTMLElement) => {
    onSelectCrayon(crayon);
    showTooltipForElement(crayon, el, 'selected');
    if (selectTimerRef.current) {
      window.clearTimeout(selectTimerRef.current);
    }
    selectTimerRef.current = window.setTimeout(() => {
      setTooltip((prev) => (prev?.mode === 'selected' ? null : prev));
      selectTimerRef.current = null;
    }, 1800);
  };

  const handleSharpenClick = () => {
    setIsSharpening(true);
    onSharpenActive();
    window.setTimeout(() => setIsSharpening(false), 420);
  };

  const triggerPaperTearEffects = useCallback(
    (peelAmt: number, wrapperColor: string, intensity = 1) => {
      const boundaryPct = Math.max(18, Math.min(82, (1 - peelAmt * 0.78) * 90));
      const count = intensity > 0.9 ? 3 : 2;
      const newScraps: PaperScrap[] = Array.from({length: count}, (_, idx) => {
        const seed = ++scrapIdRef.current;
        const variant = (seed % 3) as 0 | 1 | 2;
        const dir = idx % 2 === 0 ? -1 : 1;
        return {
          id: seed,
          xPct: boundaryPct + (idx - 1) * 1.5,
          y: idx === 0 ? 4 : idx === 1 ? 12 : 8,
          tx: dir * (14 + (seed % 4) * 5) - 6,
          ty: 22 + (seed % 3) * 8,
          rotStart: dir * (12 + (seed % 3) * 8),
          rotEnd: dir * (65 + (seed % 5) * 18),
          color: idx === 1 ? '#FAF3DE' : wrapperColor,
          backColor: '#FAF4E4',
          variant,
        };
      });

      setPaperScraps((prev) => [...prev.slice(-9), ...newScraps]);
      setTearBurstKey((k) => k + 1);
      setFreshWaxGlowKey((k) => k + 1);

      const ids = new Set(newScraps.map((s) => s.id));
      window.setTimeout(() => {
        setPaperScraps((prev) => prev.filter((s) => !ids.has(s.id)));
      }, 660);
    },
    []
  );

  const handleStepPeel = () => {
    if (activePeel >= MAX_PEEL) return;
    const next = Math.min(MAX_PEEL, Number((activePeel + 0.17).toFixed(3)));
    onPeelActive(next);
    crayonAudio.playPaperPeel(1.15);
    setPeelPullTension(0.85);
    if (peelAnimTimerRef.current) {
      window.clearTimeout(peelAnimTimerRef.current);
    }
    peelAnimTimerRef.current = window.setTimeout(() => {
      setPeelPullTension(0);
      peelAnimTimerRef.current = null;
    }, 240);
    triggerPaperTearEffects(
      next,
      getWrapperColor(
        selectedCrayon.hex,
        Boolean(selectedCrayon.rainbowStops?.length)
      ),
      1.15
    );
  };

  const handlePeelPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    const trackWidth = stickTrackRef.current?.getBoundingClientRect().width ?? 280;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragPeelRef.current = {
      active: true,
      moved: false,
      startX: e.clientX,
      startY: e.clientY,
      startPeel: activePeel,
      lastSoundPeel: activePeel,
      trackWidth,
    };
    setIsDraggingPeel(true);
    setPeelPullTension(0.28);
  };

  const handlePeelPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const state = dragPeelRef.current;
    if (!state || !state.active) return;
    const deltaLeft = state.startX - e.clientX;
    const deltaDown = Math.max(0, e.clientY - state.startY);
    const pullDistance = Math.max(deltaLeft, deltaDown * 0.9, deltaLeft * 0.78 + deltaDown * 0.55);

    if (Math.abs(deltaLeft) > 4 || Math.abs(e.clientY - state.startY) > 4) {
      state.moved = true;
    }

    const tension = Math.max(0.2, Math.min(1, pullDistance / 42));
    setPeelPullTension(tension);

    if (pullDistance <= 0) return;

    // Pulling leftward or down along the label peels back the paper wrapper
    const peelGain = pullDistance / (state.trackWidth * 0.66);
    const nextPeel = Math.min(
      MAX_PEEL,
      Math.max(state.startPeel, state.startPeel + peelGain)
    );
    if (nextPeel - state.lastSoundPeel >= 0.11) {
      state.lastSoundPeel = nextPeel;
      crayonAudio.playPaperPeel(0.85 + tension * 0.35);
      triggerPaperTearEffects(
        nextPeel,
        getWrapperColor(
          selectedCrayon.hex,
          Boolean(selectedCrayon.rainbowStops?.length)
        ),
        0.95
      );
    }
    onPeelActive(nextPeel);
  };

  const handlePeelPointerUp = () => {
    const state = dragPeelRef.current;
    dragPeelRef.current = null;
    setIsDraggingPeel(false);
    setPeelPullTension(0);
    if (state && !state.moved) {
      handleStepPeel();
    }
  };

  const openNewMaker = () => {
    const initialStops =
      selectedCrayon.rainbowStops && selectedCrayon.rainbowStops.length >= 2
        ? [...selectedCrayon.rainbowStops.slice(0, 5)]
        : [selectedCrayon.hex, '#FFBE0B', '#00BBF9'];
    const isMulti = Boolean(
      selectedCrayon.rainbowStops && selectedCrayon.rainbowStops.length >= 2
    );
    const initial = initialStops[0];
    setEditingId(undefined);
    setDraftMultiMode(isMulti);
    setDraftStops(initialStops);
    setActiveStopIdx(0);
    setDraftHex(initial);
    setHexInput(initial);
    setDraftName('');
    setMakerOpen(true);
  };

  const openEditMaker = (crayon: CrayonColor) => {
    const isMulti = Boolean(crayon.rainbowStops && crayon.rainbowStops.length >= 2);
    const initialStops = isMulti
      ? [...crayon.rainbowStops!.slice(0, 5)]
      : [crayon.hex, '#FFBE0B', '#00BBF9'];
    setEditingId(crayon.id);
    setDraftMultiMode(isMulti);
    setDraftStops(initialStops);
    setActiveStopIdx(0);
    setDraftHex(crayon.hex);
    setHexInput(crayon.hex);
    setDraftName(crayon.name);
    setMakerOpen(true);
  };

  const applyHex = (nextHex: string) => {
    const upper = nextHex.toUpperCase();
    setDraftHex(upper);
    setHexInput(upper);
    if (draftMultiMode) {
      setDraftStops((prev) =>
        prev.map((s, idx) => (idx === activeStopIdx ? upper : s))
      );
    }
  };

  const selectMakerStop = (idx: number) => {
    const clamped = Math.max(0, Math.min(draftStops.length - 1, idx));
    const stopHex = draftStops[clamped];
    setActiveStopIdx(clamped);
    setDraftHex(stopHex);
    setHexInput(stopHex);
  };

  const addMakerStop = () => {
    if (draftStops.length >= 5) return;
    const fallbackPalette = ['#FF4D6D', '#FFBE0B', '#06D6A0', '#00BBF9', '#9D4EDD'];
    const nextColor = fallbackPalette[draftStops.length % fallbackPalette.length];
    const nextStops = [...draftStops, nextColor];
    setDraftStops(nextStops);
    setActiveStopIdx(nextStops.length - 1);
    setDraftHex(nextColor);
    setHexInput(nextColor);
  };

  const removeMakerStop = (idx: number) => {
    if (draftStops.length <= 2) return;
    const nextStops = draftStops.filter((_, i) => i !== idx);
    const nextIdx = Math.min(activeStopIdx, nextStops.length - 1);
    setDraftStops(nextStops);
    setActiveStopIdx(nextIdx);
    setDraftHex(nextStops[nextIdx]);
    setHexInput(nextStops[nextIdx]);
  };

  const handleHexFieldChange = (val: string) => {
    setHexInput(val);
    const parsed = normalizeHex(val);
    if (parsed) {
      applyHex(parsed);
    }
  };

  const handleHexFieldBlur = () => {
    const parsed = normalizeHex(hexInput);
    setHexInput(parsed ?? draftHex);
  };

  const handleMakerSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const stopsToSave = draftMultiMode ? draftStops : undefined;
    const primaryHex = draftMultiMode ? draftStops[0] : draftHex;
    onSaveCustomCrayon(
      draftName.trim() || suggestedName,
      primaryHex,
      editingId,
      stopsToSave
    );
    setMakerOpen(false);
    setEditingId(undefined);
  };

  return (
    <aside
      ref={asideRef}
      aria-label="Classic Box of 64 Crayons"
      className="relative w-full select-none flex flex-col animate-crayon-box-slide-in"
    >
      {/* Interactive Floating Crayon Color Tooltip */}
      {tooltip && (
        <div
          role="tooltip"
          style={{
            transform: `translate3d(${tooltip.x}px, ${tooltip.y}px, 0) translate(-50%, -100%)`,
          }}
          className="pointer-events-none absolute top-0 left-0 z-[80] px-2.5 py-1.5 rounded-lg bg-[#1E1A14] text-[#FCF8ED] shadow-[0_10px_24px_rgba(0,0,0,0.35)] border border-[#4A3E2C] flex items-center gap-2 whitespace-nowrap transition-transform duration-75 ease-out"
        >
          <span
            className="w-3.5 h-3.5 rounded-full border border-white/40 shrink-0"
            style={{background: getCrayonSwatchBackground(tooltip.crayon)}}
            aria-hidden="true"
          />
          <span className="font-display text-xs font-semibold tracking-tight">
            {tooltip.crayon.name}
          </span>
          {tooltip.mode === 'selected' && (
            <span className="text-[11px] font-semibold text-[#FCD116]">
              · Picked
            </span>
          )}
          <span
            aria-hidden="true"
            style={{transform: `translateX(calc(-50% + ${tooltip.caretOffset}px))`}}
            className="absolute left-1/2 -bottom-[5px] w-2.5 h-2.5 rotate-45 bg-[#1E1A14] border-r border-b border-[#4A3E2C]"
          />
        </div>
      )}

      {/* Classic Die-Cut Top Lid Crest */}
      <div className="relative mx-auto w-[92%] h-14 crayola-box-yellow rounded-t-[28px] border-2 border-[#D4A700] border-b-0 shadow-[0_-4px_14px_rgba(40,30,10,0.08)] flex items-center justify-between gap-2 px-5 overflow-hidden">
        {/* Classic Green Box Stripe */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-3 crayola-box-green border-t border-[#005924]"
        />
        <div className="relative z-10 flex items-baseline gap-2.5 pb-1.5">
          <span className="font-display text-2xl font-bold tracking-tight text-[#006B2B] drop-shadow-[0_1px_0_rgba(255,255,255,0.45)]">
            {ALL_BUILT_IN_CRAYONS.length}
          </span>
          <span className="font-display text-lg font-semibold text-[#1E1A14]">
            Crayons
          </span>
        </div>

        <div className="relative z-10 mb-1.5 flex items-center gap-1.5">
          <button
            type="button"
            aria-expanded={trayDrawerOpen}
            onClick={() => setTrayDrawerOpen((v) => !v)}
            title={trayDrawerOpen ? 'Slide crayon tray closed' : 'Slide crayon tray open'}
            className="group inline-flex items-center gap-1 px-2 py-1 rounded-md bg-[#FFF6C7]/90 hover:bg-[#FFFDF2] hover:-translate-y-0.5 hover:shadow-xs active:translate-y-0 active:scale-95 text-[#3A2E00] border border-[#C69C00] text-[11px] font-bold transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E1A14] whitespace-nowrap shrink-0"
          >
            <span>{trayDrawerOpen ? 'Tray' : 'Open Tray'}</span>
            <ChevronDown
              className={`w-3.5 h-3.5 text-[#5E4A00] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:text-[#007A33] ${
                trayDrawerOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          {/* Built-in Sharpener Badge & Trigger right on the classic box */}
          <button
            type="button"
            onClick={handleSharpenClick}
            title={`Sharpen ${selectedCrayon.name}`}
            className="group inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#007A33] hover:bg-[#00662A] hover:-translate-y-0.5 hover:shadow-md active:translate-y-0 active:scale-95 text-white text-xs font-semibold shadow-sm transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E1A14] whitespace-nowrap shrink-0"
          >
            <span
              className={`inline-flex items-center justify-center w-3.5 h-3.5 rounded-full border border-white/60 bg-[#004D1F] transition-transform duration-300 group-hover:rotate-45 ${
                isSharpening ? 'rotate-180 scale-110' : ''
              }`}
              aria-hidden="true"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-[#FCD116]" />
            </span>
            <span>{isSharpening ? 'Sharpened!' : 'Sharpen'}</span>
          </button>
        </div>
      </div>

      {/* Main Box Body + Collapsible 4-Tier Stadium Crayon Tray Drawer */}
      <div className="relative crayola-box-yellow rounded-xl border-2 border-[#C99E00] shadow-[0_18px_36px_-10px_rgba(48,35,10,0.32),0_4px_10px_rgba(0,0,0,0.12)] hover:shadow-[0_22px_44px_-10px_rgba(48,35,10,0.38),0_6px_14px_rgba(0,0,0,0.14)] transition-shadow duration-300 overflow-hidden">
        <div
          aria-hidden={!trayDrawerOpen}
          className={`grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            trayDrawerOpen
              ? 'grid-rows-[1fr] opacity-100'
              : 'grid-rows-[0fr] opacity-0 pointer-events-none invisible'
          }`}
        >
          <div className="overflow-hidden min-h-0">
            <div
              className={`transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                trayDrawerOpen ? 'translate-y-0' : '-translate-y-4'
              }`}
            >
              {/* Box Edition Switcher (79 boxes / 5,000 crayons: prev/next + compact scrollable grid) */}
              {(() => {
                const activeColIndex = Math.max(
                  0,
                  CRAYON_COLLECTIONS.findIndex((c) => c.id === activeCollection.id)
                );
                const stepCollection = (delta: number) => {
                  const nextIdx =
                    (activeColIndex + delta + CRAYON_COLLECTIONS.length) %
                    CRAYON_COLLECTIONS.length;
                  setActiveCollectionId(CRAYON_COLLECTIONS[nextIdx].id);
                };
                return (
                  <div className="mx-2.5 mt-2.5 rounded-lg bg-[#E5BA00]/75 border border-[#C69C00] overflow-hidden">
                    <div className="flex items-center justify-between gap-1 px-1.5 py-1 border-b border-[#C69C00]/70 bg-[#DDA900]/45">
                      <button
                        type="button"
                        onClick={() => stepCollection(-1)}
                        title="Previous crayon box"
                        aria-label="Previous crayon box"
                        className="p-0.5 rounded text-[#3A2E00] hover:bg-[#FFF6C7]/85 hover:text-[#006B2B] transition-colors cursor-pointer shrink-0"
                      >
                        <ChevronLeft className="w-3.5 h-3.5" />
                      </button>
                      <div className="min-w-0 flex items-center gap-1.5 text-[10.5px] font-bold text-[#3A2E00] truncate">
                        <span className="truncate">{activeCollection.label}</span>
                        <span className="text-[9.5px] font-semibold opacity-75 shrink-0">
                          ({activeColIndex + 1}/{CRAYON_COLLECTIONS.length})
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => stepCollection(1)}
                        title="Next crayon box"
                        aria-label="Next crayon box"
                        className="p-0.5 rounded text-[#3A2E00] hover:bg-[#FFF6C7]/85 hover:text-[#006B2B] transition-colors cursor-pointer shrink-0"
                      >
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="grid grid-cols-3 gap-1 p-1 max-h-[108px] overflow-y-auto">
                      {CRAYON_COLLECTIONS.map((col) => {
                        const active = col.id === activeCollection.id;
                        const dotBg: string | null =
                          col.dotBg ??
                          (col.id === 'multicolor'
                            ? 'conic-gradient(#FF4D6D, #FFBE0B, #06D6A0, #00BBF9, #9D4EDD, #FF4D6D)'
                            : col.id === 'holiday'
                              ? 'linear-gradient(135deg, #C81D25, #E6B422, #1B5E3A)'
                              : col.id === 'fun'
                                ? 'linear-gradient(135deg, #FF5DA2, #FFE64D, #00E5B4)'
                                : col.id === 'rainbow'
                                  ? 'linear-gradient(135deg, #FF3B30, #FF9500, #FFCC00, #34C759, #007AFF, #AF52DE)'
                                  : col.id === 'retro'
                                    ? 'linear-gradient(135deg, #FF2A85, #05D9E8, #FFD23F)'
                                    : col.id === 'ocean'
                                      ? 'linear-gradient(135deg, #0077B6, #2EC4B6, #FF6B6B)'
                                      : col.id === 'botanical'
                                        ? 'linear-gradient(135deg, #E85D75, #4F9D53, #FFD60A)'
                                        : col.id === 'bakery'
                                          ? 'linear-gradient(135deg, #6F4E37, #E8537C, #FCE38A)'
                                          : col.id === 'cosmic'
                                            ? 'linear-gradient(135deg, #1B1D3B, #8B5CF6, #38F2B8)'
                                            : col.id === 'gemstone'
                                              ? 'linear-gradient(135deg, #B80F2E, #008C52, #1447B8)'
                                              : null);
                        return (
                          <button
                            key={col.id}
                            type="button"
                            onClick={() => setActiveCollectionId(col.id)}
                            title={col.label}
                            aria-pressed={active}
                            className={`group flex items-center justify-center gap-1.5 px-2 py-1 rounded-md text-[11px] font-bold transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[#1E1A14] ${
                              active
                                ? 'bg-[#007A33] text-white shadow-xs'
                                : 'text-[#3A2E00] hover:bg-[#FFF6C7]/85 hover:-translate-y-0.5 hover:shadow-xs active:translate-y-0'
                            }`}
                          >
                            {dotBg && (
                              <span
                                aria-hidden="true"
                                className="w-2.5 h-2.5 rounded-full border border-black/20 shrink-0 transition-transform duration-200 group-hover:scale-125"
                                style={{background: dotBg}}
                              />
                            )}
                            <span>{col.shortLabel}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })()}

              {/* Inner Dark Box Well Behind Tiered Crayons */}
              <div className="mx-2.5 mt-2 rounded-t-lg bg-[#2C241B] pt-4 pb-1 px-2 shadow-[inset_0_8px_18px_rgba(0,0,0,0.55)] border border-[#1A1510] overflow-hidden">
                {/* 4 Stadium Rows of 16 Crayons */}
                <div
                  key={activeCollection.id}
                  className="flex flex-col animate-crayon-tray-slide-in"
                >
                  {activeCollection.rows.map((row, rowIdx) => {
              const tierPaddingTop = rowIdx === 0 ? 'pt-0' : '-mt-7';
              const zBase = 10 + rowIdx * 10;
              const isFullRow = row.length >= 16;

              return (
                <div
                  key={`tier-${rowIdx}`}
                  style={{zIndex: zBase}}
                  className={`relative ${tierPaddingTop}`}
                >
                  <div
                    className={
                      isFullRow
                        ? 'grid grid-cols-[repeat(16,minmax(0,1fr))] gap-[3px] items-end px-0.5'
                        : 'flex items-end justify-center gap-[3px] px-0.5'
                    }
                  >
                    {row.map((crayon) => {
                      const isSelected = selectedCrayon.id === crayon.id;
                      const wear = crayonWearMap[crayon.id] ?? 0;
                      const peel = Math.min(MAX_PEEL, crayonPeelMap[crayon.id] ?? 0);
                      const matchesSearch =
                        !normalizedQuery ||
                        crayon.name.toLowerCase().includes(normalizedQuery);
                      const isRainbow = Boolean(
                        crayon.rainbowStops && crayon.rainbowStops.length >= 2
                      );
                      const wrapperBg = getWrapperColor(crayon.hex, isRainbow);
                      const isWhiteWax =
                        !isRainbow && crayon.hex.toUpperCase() === '#FFFFFF';
                      const collarHeightPx = 4 + Math.round(peel * 20);
                      const wearDropPx = Math.round(wear * 5);
                      const trayGradId = `tray-rb-${crayon.id}`;
                      const trayTipFill = isRainbow
                        ? `url(#${trayGradId})`
                        : crayon.hex;

                      return (
                        <button
                          key={crayon.id}
                          type="button"
                          onClick={(e) => handleCrayonSelect(crayon, e.currentTarget)}
                          onMouseEnter={(e) => handleCrayonEnter(crayon, e.currentTarget)}
                          onMouseLeave={handleCrayonLeave}
                          onFocus={(e) => handleCrayonEnter(crayon, e.currentTarget)}
                          onBlur={handleCrayonLeave}
                          aria-label={`${crayon.name} crayon`}
                          aria-pressed={isSelected}
                          style={{
                            ...(isFullRow
                              ? {}
                              : {width: 'calc((100% - 45px) / 16)'}),
                            transform: isSelected
                              ? 'translateY(-13px)'
                              : undefined,
                            paddingTop: `${wearDropPx}px`,
                          }}
                          className={`group relative flex flex-col items-center h-[68px] shrink-0 ${
                            isFullRow ? 'w-full' : ''
                          } cursor-pointer transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-95 focus-visible:outline-2 focus-visible:outline-white focus-visible:z-50 ${
                            isSelected
                              ? 'z-40 drop-shadow-[0_6px_8px_rgba(0,0,0,0.55)]'
                              : 'hover:-translate-y-3 hover:scale-[1.06] hover:z-30 hover:drop-shadow-[0_8px_12px_rgba(252,209,22,0.28)]'
                          } ${!matchesSearch ? 'opacity-25' : 'opacity-100'}`}
                        >
                          {/* Conical Wax Tip (reflects wear!) */}
                          <svg
                            viewBox="0 0 20 22"
                            className="w-[15px] h-[17px] shrink-0 overflow-visible transition-[filter] duration-150 group-hover:brightness-110"
                            aria-hidden="true"
                          >
                            {isRainbow && crayon.rainbowStops && (
                              <defs>
                                <linearGradient
                                  id={trayGradId}
                                  x1="0%"
                                  y1="0%"
                                  x2="100%"
                                  y2="100%"
                                >
                                  {crayon.rainbowStops.map((stopHex, sIdx) => (
                                    <stop
                                      key={sIdx}
                                      offset={`${Math.round((sIdx / (crayon.rainbowStops!.length - 1)) * 100)}%`}
                                      stopColor={stopHex}
                                    />
                                  ))}
                                </linearGradient>
                              </defs>
                            )}
                            <polygon
                              points={
                                wear > 0.55
                                  ? '5,2 15,2 18,22 2,22'
                                  : wear > 0.22
                                    ? '7,1 13,1 18,22 2,22'
                                    : '9,0 11,0 18,22 2,22'
                              }
                              fill={trayTipFill}
                              stroke={isWhiteWax ? '#BDB8AE' : 'rgba(0,0,0,0.22)'}
                              strokeWidth="0.9"
                            />
                            <polygon
                              points="8.5,2 10,2 7,22 4.5,22"
                              fill="rgba(255,255,255,0.28)"
                            />
                          </svg>

                          {/* Wax Collar + Peeled Paper Wrapper */}
                          <div
                            className="relative w-[17px] flex-1 rounded-t-[2px] border-x border-black/25 overflow-hidden shadow-[inset_3px_0_4px_rgba(255,255,255,0.28),inset_-3px_0_5px_rgba(0,0,0,0.22)] transition-shadow duration-200 group-hover:shadow-[inset_3px_0_5px_rgba(255,255,255,0.45),inset_-3px_0_5px_rgba(0,0,0,0.22)]"
                            style={{backgroundColor: wrapperBg}}
                          >
                            <div
                              aria-hidden="true"
                              className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/25 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                            />
                            <div
                              className="w-full border-b border-black/30 transition-[height] duration-150"
                              style={{
                                height: `${collarHeightPx}px`,
                                background: getCrayonSwatchBackground(crayon),
                              }}
                            />
                            <div className="mt-[4px] h-[2px] w-full bg-[#1C1917]/85" />
                            <div className="mt-[2px] h-[1px] w-full bg-[#1C1917]/60" />
                            <div className="mx-auto mt-[6px] w-[9px] h-[15px] rounded-full border border-[#1C1917]/75 bg-[#1C1917]/10" />
                            {isSelected && (
                              <div className="absolute inset-x-0 bottom-0 h-1.5 bg-[#FCD116]" />
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {/* Stepped Cardboard Tray Divider Lip */}
                  <div
                    aria-hidden="true"
                    className="relative z-20 h-[6px] mx-0.5 rounded-t-[2px] bg-gradient-to-b from-[#EAD28A] to-[#B5923A] border-t border-[#FFF2BE]/60 shadow-[0_-2px_4px_rgba(0,0,0,0.45)]"
                  />
                </div>
              );
            })}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Classic Yellow & Green Front Box Apron */}
        <div className="relative px-4 pt-3 pb-4 crayola-box-yellow border-t-2 border-[#007A33]">
          {/* Iconic Green Accent Strip */}
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-2 crayola-box-green"
          />

          {/* Currently Inspected / Held Crayon Readout */}
          <div className="mt-1.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <span
                className="w-6 h-6 rounded-full border-2 border-[#1E1A14]/30 shadow-inner shrink-0"
                style={{background: getCrayonSwatchBackground(displayedCrayon)}}
                aria-hidden="true"
              />
              <div className="min-w-0">
                <p className="text-[11px] font-semibold text-[#5E4A00] leading-none mb-0.5">
                  {hoveredCrayon
                    ? 'Previewing Color'
                    : displayedCrayon.isCustom &&
                        displayedCrayon.rainbowStops?.length
                      ? 'Custom Multicolor Crayon'
                      : displayedCrayon.rainbowStops?.length
                        ? 'Multicolor Swirl Crayon'
                        : displayedCrayon.isCustom
                          ? 'Custom Crayon in Hand'
                          : 'Crayon in Hand'}
                </p>
                <p className="font-display text-base font-bold text-[#1E1A14] truncate leading-tight">
                  {displayedCrayon.name}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <span className="text-xs font-mono tabular-nums text-[#4E3E00]">
                {displayedCrayon.rainbowStops?.length
                  ? 'Multi-Color'
                  : displayedCrayon.hex}
              </span>
              {onTogglePinActive && !hoveredCrayon && (
                <button
                  type="button"
                  onClick={() => onTogglePinActive(selectedCrayon.id)}
                  aria-pressed={isActivePinned}
                  title={
                    isActivePinned
                      ? `Unpin ${selectedCrayon.name} from Favorites`
                      : `Pin ${selectedCrayon.name} to Favorites`
                  }
                  aria-label={
                    isActivePinned
                      ? `Unpin ${selectedCrayon.name} from Favorites`
                      : `Pin ${selectedCrayon.name} to Favorites`
                  }
                  className={`p-1 rounded transition-all duration-150 hover:-translate-y-0.5 hover:scale-105 cursor-pointer ${
                    isActivePinned
                      ? 'bg-[#007A33] text-white shadow-2xs'
                      : 'text-[#4E3E00] hover:bg-[#E5BA00]/65 hover:text-[#1E1A14] hover:shadow-xs'
                  }`}
                >
                  <Pin className="w-3.5 h-3.5" />
                </button>
              )}
              {selectedCrayon.isCustom && !hoveredCrayon && (
                <>
                  <button
                    type="button"
                    onClick={() => openEditMaker(selectedCrayon)}
                    title={`Edit ${selectedCrayon.name}`}
                    aria-label={`Edit ${selectedCrayon.name}`}
                    className="p-1 rounded text-[#4E3E00] hover:bg-[#E5BA00]/65 hover:text-[#1E1A14] hover:-translate-y-0.5 hover:scale-105 hover:shadow-xs transition-all duration-150 cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteCustomCrayon(selectedCrayon.id)}
                    title={`Remove ${selectedCrayon.name}`}
                    aria-label={`Remove ${selectedCrayon.name}`}
                    className="p-1 rounded text-[#7A271A] hover:bg-[#E5BA00]/65 hover:-translate-y-0.5 hover:scale-105 hover:shadow-xs transition-all duration-150 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Interactive Horizontal Held Crayon Stick with Wrapper Peeling */}
          {(() => {
            const wrapperPercent = Math.max(
              18,
              Math.round((1 - activePeel * 0.78) * 100)
            );
            const tipShortenPct = Math.round(activeWear * 10);
            const needsPeelNudge =
              activeWear > 0.22 && activeWear - activePeel > 0.2;
            const peelPctDisplay = Math.round((activePeel / MAX_PEEL) * 100);
            const isWhiteWax = selectedCrayon.hex.toUpperCase() === '#FFFFFF';

            return (
              <div className="mt-2.5 bg-[#FFF9DC]/80 border border-[#D1A800]/65 rounded-lg px-3 py-2.5">
                <div
                  ref={stickTrackRef}
                  className="relative flex items-center w-full h-7 touch-none select-none"
                >
                  {/* Jagged Fluttering Torn Paper Strips */}
                  {paperScraps.map((scrap) => (
                    <svg
                      key={scrap.id}
                      viewBox="0 0 18 12"
                      aria-hidden="true"
                      style={
                        {
                          left: `${scrap.xPct}%`,
                          top: `${scrap.y}px`,
                          '--scrap-tx': `${scrap.tx}px`,
                          '--scrap-ty': `${scrap.ty}px`,
                          '--scrap-rot-start': `${scrap.rotStart}deg`,
                          '--scrap-rot-end': `${scrap.rotEnd}deg`,
                        } as React.CSSProperties
                      }
                      className="pointer-events-none absolute z-30 w-4 h-2.5 drop-shadow-[0_2px_2px_rgba(0,0,0,0.28)] animate-crayon-scrap-tear"
                    >
                      {scrap.variant === 0 && (
                        <>
                          <path
                            d="M1,3 L6,1 L12,3 L17,1 L15,9 L9,11 L3,8 Z"
                            fill={scrap.color}
                            stroke="rgba(0,0,0,0.28)"
                            strokeWidth="0.7"
                          />
                          <path
                            d="M2,7 L9,9 L15,7.5 L15,9 L9,11 L3,8 Z"
                            fill={scrap.backColor}
                            fillOpacity="0.88"
                          />
                        </>
                      )}
                      {scrap.variant === 1 && (
                        <>
                          <path
                            d="M1,5 C4,1 10,1 16,4 L14,10 C9,8 4,9 2,11 Z"
                            fill={scrap.backColor}
                            stroke="rgba(0,0,0,0.25)"
                            strokeWidth="0.7"
                          />
                          <path
                            d="M3,4.5 C6,2.5 11,2.5 15,4.5 L14,6.5 C10,5 6,5.2 3,6.5 Z"
                            fill={scrap.color}
                            fillOpacity="0.9"
                          />
                        </>
                      )}
                      {scrap.variant === 2 && (
                        <path
                          d="M2,2 L8,1 L16,5 L12,10 L6,8 L1,9 Z"
                          fill={scrap.color}
                          stroke="rgba(0,0,0,0.28)"
                          strokeWidth="0.7"
                        />
                      )}
                    </svg>
                  ))}

                  {/* Crayon Body Track (shortens slightly on right as wax wears down) */}
                  <div
                    className="relative flex items-center h-6 transition-[width] duration-150"
                    style={{width: `${100 - tipShortenPct}%`}}
                  >
                    {/* Barrel Container: Paper Wrapper on Left + Exposed Wax on Right */}
                    <div
                      onPointerDown={handlePeelPointerDown}
                      onPointerMove={handlePeelPointerMove}
                      onPointerUp={handlePeelPointerUp}
                      onPointerCancel={handlePeelPointerUp}
                      title={
                        activePeel >= MAX_PEEL
                          ? 'Wrapper peeled back to maximum grip'
                          : 'Drag label left or down, or click Peel to tear back wrapper'
                      }
                      className={`group relative flex-1 h-5 rounded-l-sm border border-black/25 flex items-center overflow-visible ${
                        activePeel >= MAX_PEEL
                          ? 'cursor-default'
                          : isDraggingPeel
                            ? 'cursor-grabbing'
                            : 'cursor-grab'
                      }`}
                      style={{
                        background: getCrayonSwatchBackground(selectedCrayon),
                        boxShadow:
                          'inset 0 3px 4px rgba(255,255,255,0.42), inset 0 -3px 5px rgba(0,0,0,0.22)',
                      }}
                    >
                      {/* Exposed Fresh Wax Zone with Animated Reveal Sheen */}
                      {activePeel > 0 && (
                        <div
                          aria-hidden="true"
                          style={{left: `${wrapperPercent}%`, right: 0}}
                          className="pointer-events-none absolute top-0 bottom-0 overflow-hidden rounded-r-[1px]"
                        >
                          {/* Subtle wax luster streak */}
                          <div
                            className="absolute inset-x-0 top-[2px] h-[3.5px] opacity-45"
                            style={{
                              background:
                                'linear-gradient(90deg, rgba(255,255,255,0.65), rgba(255,255,255,0.2) 60%, rgba(255,255,255,0.5))',
                            }}
                          />
                          {/* Animated reveal highlight sweep triggered on tear */}
                          {freshWaxGlowKey > 0 && (
                            <div
                              key={freshWaxGlowKey}
                              className="absolute inset-y-0 left-0 w-10 animate-fresh-wax-sheen"
                              style={{
                                background:
                                  'linear-gradient(90deg, transparent, rgba(255,255,255,0.75) 50%, transparent)',
                              }}
                            />
                          )}
                        </div>
                      )}

                      {/* Paper Wrapper Sleeve */}
                      <div
                        className={`relative h-full rounded-l-[2px] flex items-center justify-between pl-2.5 pr-1.5 overflow-hidden border-r border-black/20 ${
                          isDraggingPeel
                            ? 'transition-none'
                            : 'transition-[width] duration-180 ease-out'
                        }`}
                        style={{
                          width: `${wrapperPercent}%`,
                          backgroundColor: getWrapperColor(
                            selectedCrayon.hex,
                            Boolean(selectedCrayon.rainbowStops?.length)
                          ),
                          boxShadow:
                            'inset 0 3px 4px rgba(255,255,255,0.42), inset 0 -3px 5px rgba(0,0,0,0.18)',
                        }}
                      >
                        <div className="flex items-center gap-1 h-full shrink-0">
                          <span className="w-[3px] h-full bg-[#1C1917]/80" />
                          <span className="w-[1.5px] h-full bg-[#1C1917]/55" />
                        </div>
                        <span className="text-[11px] font-bold tracking-tight truncate px-1.5 text-[#1C1917]">
                          {selectedCrayon.name}
                        </span>
                        {activePeel < 0.14 && (
                          <div className="flex items-center gap-1 h-full shrink-0">
                            <span className="w-[1.5px] h-full bg-[#1C1917]/55" />
                            <span className="w-[3px] h-full bg-[#1C1917]/80" />
                          </div>
                        )}
                      </div>

                      {/* Serrated Torn Paper Seam & Spiral-Curled Peel Ribbon */}
                      {activePeel < MAX_PEEL && (
                        <div
                          key={`seam-${tearBurstKey}`}
                          aria-hidden="true"
                          style={{left: `${wrapperPercent}%`}}
                          className={`pointer-events-none absolute top-0 bottom-0 z-20 -translate-x-1/2 flex items-center ${
                            tearBurstKey > 0 ? 'animate-peel-seam-snap' : ''
                          }`}
                        >
                          {/* Subtle wax shadow under curled paper seam */}
                          <span className="absolute left-0 top-0 bottom-0 w-1.5 bg-black/15 blur-[1px]" />

                          {/* Serrated fibrous paper tear edge */}
                          <svg
                            viewBox="0 0 8 20"
                            className="w-[7px] h-5 -ml-[3px] shrink-0"
                          >
                            <path
                              d="M0,0 L5.5,2.5 L1.5,5.5 L6.5,9.2 L1.8,12.8 L5.8,16 L1.5,20 L0,20 Z"
                              fill="#FAF4E4"
                              stroke="rgba(0,0,0,0.32)"
                              strokeWidth="0.65"
                            />
                            <path
                              d="M0,0 L3.5,2.5 L0.8,5.5 L4.2,9.2 L1,12.8 L3.8,16 L0.8,20 L0,20 Z"
                              fill={getWrapperColor(
                                selectedCrayon.hex,
                                Boolean(selectedCrayon.rainbowStops?.length)
                              )}
                              fillOpacity="0.45"
                            />
                          </svg>

                          {/* Dynamic Curled-Back Paper Tear Ribbon (shows colored face + cream fibrous underside) */}
                          <svg
                            viewBox="0 0 18 22"
                            style={{
                              transform: `translate3d(${-peelPullTension * 2.5}px, ${-4 - peelPullTension * 4}px, 0) rotate(${-10 - peelPullTension * 38}deg) scale(${1 + peelPullTension * 0.2})`,
                            }}
                            className="w-4 h-5 -ml-[3px] shrink-0 origin-bottom-left transition-transform duration-150 ease-out group-hover:-rotate-12 group-hover:scale-110 drop-shadow-[1px_2px_2px_rgba(0,0,0,0.28)]"
                          >
                            <path
                              d="M2,20 C2,13 5,6 14,3 C16.5,2.2 17,6.5 14.5,9.5 C10.5,14 6.5,17 4.5,20 Z"
                              fill="#FAF4E4"
                              stroke="rgba(0,0,0,0.34)"
                              strokeWidth="0.8"
                            />
                            <path
                              d="M8.5,5.5 C11.5,3.8 14.8,3 15.8,5.2 C16.4,6.8 14.2,9.2 11.5,10.5 C12.2,8.2 11,6.4 8.5,5.5 Z"
                              fill={getWrapperColor(
                                selectedCrayon.hex,
                                Boolean(selectedCrayon.rainbowStops?.length)
                              )}
                            />
                            <path
                              d="M11.5,4.3 L13.8,7.2"
                              stroke="rgba(28,25,23,0.7)"
                              strokeWidth="1.2"
                              strokeLinecap="round"
                            />
                          </svg>
                        </div>
                      )}
                    </div>

                    {/* Wax Tip pointing right */}
                    <svg
                      viewBox="0 0 28 20"
                      className="w-7 h-5 -ml-px shrink-0"
                      aria-hidden="true"
                    >
                      {selectedCrayon.rainbowStops &&
                        selectedCrayon.rainbowStops.length >= 2 && (
                          <defs>
                            <linearGradient
                              id="held-rainbow-grad"
                              x1="0%"
                              y1="0%"
                              x2="100%"
                              y2="100%"
                            >
                              {selectedCrayon.rainbowStops.map((stopHex, sIdx) => (
                                <stop
                                  key={sIdx}
                                  offset={`${Math.round((sIdx / (selectedCrayon.rainbowStops!.length - 1)) * 100)}%`}
                                  stopColor={stopHex}
                                />
                              ))}
                            </linearGradient>
                          </defs>
                        )}
                      <rect
                        x="0"
                        y="0"
                        width="5"
                        height="20"
                        fill={
                          selectedCrayon.rainbowStops?.length
                            ? 'url(#held-rainbow-grad)'
                            : selectedCrayon.hex
                        }
                        stroke={isWhiteWax ? '#BDB8AE' : 'rgba(0,0,0,0.25)'}
                        strokeWidth="0.8"
                      />
                      <polygon
                        points={
                          tipMode === 'side'
                            ? '5,1 24,5 24,15 5,19'
                            : activeWear > 0.5 || tipMode === 'classic'
                              ? '5,1 25,6 25,14 5,19'
                              : '5,1 27,9 27,11 5,19'
                        }
                        fill={
                          selectedCrayon.rainbowStops?.length
                            ? 'url(#held-rainbow-grad)'
                            : selectedCrayon.hex
                        }
                        stroke={isWhiteWax ? '#BDB8AE' : 'rgba(0,0,0,0.25)'}
                        strokeWidth="0.9"
                      />
                      <polygon
                        points="5,3 22,8.5 22,10 5,6"
                        fill="rgba(255,255,255,0.3)"
                      />
                    </svg>
                  </div>
                </div>

                {/* Wrapper Peel & Fresh Stick Controls */}
                <div className="mt-1.5 flex items-center justify-between gap-2 text-[11px]">
                  <span
                    className={`truncate font-medium ${
                      needsPeelNudge ? 'text-[#9A3412] font-semibold' : 'text-[#6B5400]'
                    }`}
                  >
                    {needsPeelNudge
                      ? 'Tip worn near label · Tear wrapper!'
                      : activePeel > 0
                        ? `${peelPctDisplay}% wrapper peeled`
                        : 'Drag label back/down or click Peel'}
                  </span>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {(activePeel > 0 || activeWear > 0) && (
                      <button
                        type="button"
                        onClick={onResetActiveCrayon}
                        title={`Replace with a fresh unpeeled ${selectedCrayon.name} crayon`}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#EFE0A8] hover:bg-[#E4D08A] text-[#4E3E00] font-semibold transition-colors cursor-pointer"
                      >
                        <RotateCcw className="w-2.5 h-2.5" />
                        <span>New Stick</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={handleStepPeel}
                      disabled={activePeel >= MAX_PEEL}
                      title={
                        activePeel >= MAX_PEEL
                          ? 'Maximum wrapper peeled'
                          : 'Peel back paper wrapper'
                      }
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded font-semibold transition-colors cursor-pointer disabled:opacity-40 disabled:pointer-events-none ${
                        needsPeelNudge
                          ? 'bg-[#D97706] hover:bg-[#B45309] text-white shadow-xs'
                          : 'bg-[#007A33]/12 hover:bg-[#007A33]/20 text-[#00662A]'
                      }`}
                    >
                      <span>{activePeel >= MAX_PEEL ? 'Peeled' : 'Peel'}</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })()}

          {/* Custom Colors Drawer & Tray */}
          <div className="mt-3 pt-2.5 border-t border-[#D1A800]/55">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-baseline gap-2 min-w-0">
                <span className="text-xs font-semibold text-[#4A3A00] whitespace-nowrap">
                  Custom Colors
                </span>
                {customCrayons.length > 0 && (
                  <span className="text-[11px] text-[#6B5400] tabular-nums whitespace-nowrap">
                    {customCrayons.length} saved
                  </span>
                )}
              </div>

              <button
                type="button"
                aria-expanded={makerOpen}
                onClick={makerOpen ? () => setMakerOpen(false) : openNewMaker}
                className="group inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold bg-[#007A33] hover:bg-[#00662A] hover:-translate-y-0.5 hover:shadow-sm active:translate-y-0 active:scale-95 text-white shadow-xs transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#1E1A14]"
              >
                {makerOpen ? (
                  <>
                    <X className="w-3.5 h-3.5 transition-transform duration-200 group-hover:rotate-90" />
                    <span>Close</span>
                  </>
                ) : (
                  <>
                    <Plus className="w-3.5 h-3.5 transition-transform duration-200 group-hover:rotate-90" />
                    <span>Add Color</span>
                  </>
                )}
              </button>
            </div>

            {/* Inline Custom Crayon Mixer Drawer */}
            <div
              aria-hidden={!makerOpen}
              className={`grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                makerOpen
                  ? 'grid-rows-[1fr] opacity-100 mt-2.5'
                  : 'grid-rows-[0fr] opacity-0 mt-0 pointer-events-none invisible'
              }`}
            >
              <div className="overflow-hidden min-h-0">
                <form
                  onSubmit={handleMakerSubmit}
                  className={`p-3 rounded-lg bg-[#FFF9DE] border border-[#C99E00] shadow-xs flex flex-col gap-2.5 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    makerOpen ? 'translate-y-0' : '-translate-y-3'
                  }`}
                >
                {/* Solid vs Multicolor Swirl Mode Toggle */}
                <div className="grid grid-cols-2 gap-1 p-0.5 rounded-md bg-[#E5BA00]/65 border border-[#C69C00]">
                  <button
                    type="button"
                    onClick={() => setDraftMultiMode(false)}
                    className={`py-1 rounded text-[11px] font-semibold transition-all cursor-pointer ${
                      !draftMultiMode
                        ? 'bg-[#007A33] text-white shadow-xs'
                        : 'text-[#3A2E00] hover:bg-[#FFF6C7]/60'
                    }`}
                  >
                    Solid Color
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setDraftMultiMode(true);
                      const nextStops =
                        draftStops.length >= 2
                          ? [draftHex, ...draftStops.slice(1)]
                          : [draftHex, '#FFBE0B', '#00BBF9'];
                      setDraftStops(nextStops);
                      setActiveStopIdx(0);
                    }}
                    className={`inline-flex items-center justify-center gap-1.5 py-1 rounded text-[11px] font-semibold transition-all cursor-pointer ${
                      draftMultiMode
                        ? 'bg-[#007A33] text-white shadow-xs'
                        : 'text-[#3A2E00] hover:bg-[#FFF6C7]/60'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className="w-2.5 h-2.5 rounded-full border border-black/25 shrink-0"
                      style={{
                        background:
                          'linear-gradient(135deg, #FF4D6D, #FFBE0B, #00BBF9)',
                      }}
                    />
                    <span>Multicolor Swirl</span>
                  </button>
                </div>

                {/* Multicolor Swirl Stops Strip */}
                {draftMultiMode && (
                  <div className="flex flex-col gap-1.5 p-2 rounded-md bg-[#FFFDF2] border border-[#DFC05B]">
                    <div className="flex items-center justify-between gap-2 text-[10.5px] font-semibold text-[#5E4A00]">
                      <span>Swirl Stops ({draftStops.length}/5)</span>
                      {draftStops.length < 5 && (
                        <button
                          type="button"
                          onClick={addMakerStop}
                          className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-[#007A33]/12 hover:bg-[#007A33]/20 text-[#00662A] cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                          <span>Add Stop</span>
                        </button>
                      )}
                    </div>
                    <div className="flex items-center gap-1.5">
                      {draftStops.map((stopHex, idx) => {
                        const isActiveStop = idx === activeStopIdx;
                        return (
                          <div key={idx} className="relative flex-1">
                            <button
                              type="button"
                              onClick={() => selectMakerStop(idx)}
                              aria-label={`Edit swirl color stop ${idx + 1} (${stopHex})`}
                              title={`Stop ${idx + 1}: ${stopHex}`}
                              className={`w-full h-7 rounded-md border-2 transition-transform cursor-pointer ${
                                isActiveStop
                                  ? 'border-[#007A33] ring-2 ring-[#007A33]/30 scale-105'
                                  : 'border-[#1E1A14]/25 hover:scale-102'
                              }`}
                              style={{backgroundColor: stopHex}}
                            />
                            {draftStops.length > 2 && (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  removeMakerStop(idx);
                                }}
                                aria-label={`Remove color stop ${idx + 1}`}
                                title="Remove stop"
                                className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-[#1E1A14] text-white flex items-center justify-center shadow-xs hover:bg-[#991B1B] cursor-pointer"
                              >
                                <X className="w-2.5 h-2.5" />
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Live Custom Crayon Stick Preview */}
                <div className="flex items-center gap-2.5">
                  <label
                    className="relative w-9 h-9 rounded-lg border-2 border-[#1E1A14]/30 shadow-inner cursor-pointer shrink-0 overflow-hidden"
                    style={{
                      background: draftMultiMode
                        ? `linear-gradient(135deg, ${draftStops.join(', ')})`
                        : draftHex,
                    }}
                    title={
                      draftMultiMode
                        ? `Adjust stop ${activeStopIdx + 1} color`
                        : 'Choose custom wax color'
                    }
                  >
                    <input
                      type="color"
                      value={draftHex}
                      onChange={(e) => applyHex(e.target.value)}
                      aria-label="Pick custom crayon color"
                      className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                    />
                  </label>

                  <input
                    type="text"
                    value={draftName}
                    onChange={(e) => setDraftName(e.target.value)}
                    maxLength={32}
                    placeholder={suggestedName}
                    aria-label="Custom crayon name"
                    className="flex-1 min-w-0 px-2.5 py-1.5 text-xs font-medium bg-white text-[#1E1A14] placeholder:text-[#8B7A4A] rounded-md border border-[#C99E00] focus:outline-2 focus:outline-[#007A33]"
                  />

                  <input
                    type="text"
                    value={hexInput}
                    onChange={(e) => handleHexFieldChange(e.target.value)}
                    onBlur={handleHexFieldBlur}
                    maxLength={7}
                    aria-label="Custom crayon hex code"
                    className="w-[74px] px-2 py-1.5 text-xs font-mono uppercase bg-white text-[#1E1A14] rounded-md border border-[#C99E00] focus:outline-2 focus:outline-[#007A33] shrink-0"
                  />
                </div>

                {/* Custom Red / Green / Blue Sliders */}
                <div className="grid grid-cols-3 gap-2 text-[11px] font-semibold text-[#5E4A00]">
                  <label className="flex flex-col gap-1">
                    <span className="flex justify-between">
                      <span className="text-[#991B1B]">Red</span>
                      <span className="font-mono tabular-nums">{draftR}</span>
                    </span>
                    <input
                      type="range"
                      min={0}
                      max={255}
                      value={draftR}
                      onChange={(e) => {
                        const r = Number(e.target.value)
                          .toString(16)
                          .padStart(2, '0');
                        const g = draftG.toString(16).padStart(2, '0');
                        const b = draftB.toString(16).padStart(2, '0');
                        applyHex(`#${r}${g}${b}`);
                      }}
                      aria-label="Custom color red"
                      className="w-full accent-[#DC2626] cursor-pointer"
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="flex justify-between">
                      <span className="text-[#166534]">Green</span>
                      <span className="font-mono tabular-nums">{draftG}</span>
                    </span>
                    <input
                      type="range"
                      min={0}
                      max={255}
                      value={draftG}
                      onChange={(e) => {
                        const r = draftR.toString(16).padStart(2, '0');
                        const g = Number(e.target.value)
                          .toString(16)
                          .padStart(2, '0');
                        const b = draftB.toString(16).padStart(2, '0');
                        applyHex(`#${r}${g}${b}`);
                      }}
                      aria-label="Custom color green"
                      className="w-full accent-[#16A34A] cursor-pointer"
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="flex justify-between">
                      <span className="text-[#1E40AF]">Blue</span>
                      <span className="font-mono tabular-nums">{draftB}</span>
                    </span>
                    <input
                      type="range"
                      min={0}
                      max={255}
                      value={draftB}
                      onChange={(e) => {
                        const r = draftR.toString(16).padStart(2, '0');
                        const g = draftG.toString(16).padStart(2, '0');
                        const b = Number(e.target.value)
                          .toString(16)
                          .padStart(2, '0');
                        applyHex(`#${r}${g}${b}`);
                      }}
                      aria-label="Custom color blue"
                      className="w-full accent-[#2563EB] cursor-pointer"
                    />
                  </label>
                </div>

                {/* Hue / Saturation / Lightness Sliders */}
                <div className="grid grid-cols-3 gap-2 text-[11px] font-semibold text-[#5E4A00]">
                  <label className="flex flex-col gap-1">
                    <span className="flex justify-between">
                      <span>Hue</span>
                      <span className="font-mono tabular-nums">{draftH}°</span>
                    </span>
                    <input
                      type="range"
                      min={0}
                      max={359}
                      value={draftH}
                      onChange={(e) =>
                        applyHex(hslToHex(Number(e.target.value), draftS, draftL))
                      }
                      aria-label="Custom color hue"
                      className="w-full accent-[#007A33] cursor-pointer"
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="flex justify-between">
                      <span>Sat</span>
                      <span className="font-mono tabular-nums">{draftS}%</span>
                    </span>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={draftS}
                      onChange={(e) =>
                        applyHex(hslToHex(draftH, Number(e.target.value), draftL))
                      }
                      aria-label="Custom color saturation"
                      className="w-full accent-[#007A33] cursor-pointer"
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="flex justify-between">
                      <span>Light</span>
                      <span className="font-mono tabular-nums">{draftL}%</span>
                    </span>
                    <input
                      type="range"
                      min={5}
                      max={96}
                      value={draftL}
                      onChange={(e) =>
                        applyHex(hslToHex(draftH, draftS, Number(e.target.value)))
                      }
                      aria-label="Custom color lightness"
                      className="w-full accent-[#007A33] cursor-pointer"
                    />
                  </label>
                </div>

                <div className="flex items-center justify-end gap-2 pt-0.5">
                  <button
                    type="button"
                    onClick={() => {
                      setMakerOpen(false);
                      setEditingId(undefined);
                    }}
                    className="px-3 py-1 rounded-md text-xs font-semibold text-[#4E3E00] hover:bg-[#EFE0A8] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-3 py-1 rounded-md text-xs font-semibold text-white bg-[#007A33] hover:bg-[#00662A] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {editingId ? 'Save Changes' : 'Add to Box'}
                  </button>
                </div>
                </form>
              </div>
            </div>

            {/* Saved Custom Crayons Mini Tray */}
            {customCrayons.length > 0 && (
              <div className="mt-2 rounded-lg bg-[#2C241B] px-2 pt-2.5 pb-1.5 border border-[#1A1510] shadow-[inset_0_4px_10px_rgba(0,0,0,0.45)]">
                <div className="grid grid-cols-8 gap-1 items-end">
                  {customCrayons.map((crayon) => {
                    const isSelected = selectedCrayon.id === crayon.id;
                    const wear = crayonWearMap[crayon.id] ?? 0;
                    const peel = Math.min(MAX_PEEL, crayonPeelMap[crayon.id] ?? 0);
                    const matchesSearch =
                      !normalizedQuery ||
                      crayon.name.toLowerCase().includes(normalizedQuery);
                    const isRainbow = Boolean(
                      crayon.rainbowStops && crayon.rainbowStops.length >= 2
                    );
                    const wrapperBg = getWrapperColor(crayon.hex, isRainbow);
                    const isWhiteWax =
                      !isRainbow && crayon.hex.toUpperCase() === '#FFFFFF';
                    const collarHeightPx = 3 + Math.round(peel * 14);
                    const wearDropPx = Math.round(wear * 4);
                    const customGradId = `custom-rb-${crayon.id}`;
                    const customTipFill = isRainbow
                      ? `url(#${customGradId})`
                      : crayon.hex;

                    return (
                      <div key={crayon.id} className="relative group flex justify-center">
                        <button
                          type="button"
                          onClick={(e) => handleCrayonSelect(crayon, e.currentTarget)}
                          onMouseEnter={(e) => handleCrayonEnter(crayon, e.currentTarget)}
                          onMouseLeave={handleCrayonLeave}
                          onFocus={(e) => handleCrayonEnter(crayon, e.currentTarget)}
                          onBlur={handleCrayonLeave}
                          aria-label={`${crayon.name} custom crayon`}
                          aria-pressed={isSelected}
                          style={{
                            transform: isSelected ? 'translateY(-7px)' : undefined,
                            paddingTop: `${wearDropPx}px`,
                          }}
                          className={`flex flex-col items-center h-[48px] w-[22px] cursor-pointer transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-95 focus-visible:outline-2 focus-visible:outline-white ${
                            isSelected
                              ? 'z-30 drop-shadow-[0_4px_6px_rgba(0,0,0,0.55)]'
                              : 'hover:-translate-y-2 hover:scale-[1.06] hover:z-20 hover:drop-shadow-[0_6px_10px_rgba(252,209,22,0.28)]'
                          } ${!matchesSearch ? 'opacity-25' : 'opacity-100'}`}
                        >
                          <svg
                            viewBox="0 0 20 22"
                            className="w-[14px] h-[14px] shrink-0 overflow-visible transition-[filter] duration-150 group-hover:brightness-110"
                            aria-hidden="true"
                          >
                            {isRainbow && crayon.rainbowStops && (
                              <defs>
                                <linearGradient
                                  id={customGradId}
                                  x1="0%"
                                  y1="0%"
                                  x2="100%"
                                  y2="100%"
                                >
                                  {crayon.rainbowStops.map((stopHex, sIdx) => (
                                    <stop
                                      key={sIdx}
                                      offset={`${Math.round((sIdx / (crayon.rainbowStops!.length - 1)) * 100)}%`}
                                      stopColor={stopHex}
                                    />
                                  ))}
                                </linearGradient>
                              </defs>
                            )}
                            <polygon
                              points={
                                wear > 0.55
                                  ? '5,2 15,2 18,22 2,22'
                                  : wear > 0.22
                                    ? '7,1 13,1 18,22 2,22'
                                    : '9,0 11,0 18,22 2,22'
                              }
                              fill={customTipFill}
                              stroke={isWhiteWax ? '#BDB8AE' : 'rgba(0,0,0,0.22)'}
                              strokeWidth="0.9"
                            />
                            <polygon
                              points="8.5,2 10,2 7,22 4.5,22"
                              fill="rgba(255,255,255,0.28)"
                            />
                          </svg>
                          <div
                            className="relative w-[16px] flex-1 rounded-t-[2px] border-x border-black/25 overflow-hidden shadow-[inset_2px_0_3px_rgba(255,255,255,0.28),inset_-2px_0_4px_rgba(0,0,0,0.22)]"
                            style={{backgroundColor: wrapperBg}}
                          >
                            <div
                              className="w-full border-b border-black/30 transition-[height] duration-150"
                              style={{
                                height: `${collarHeightPx}px`,
                                background: getCrayonSwatchBackground(crayon),
                              }}
                            />
                            <div className="mt-[3px] h-[1.5px] w-full bg-[#1C1917]/85" />
                            <div className="mt-[1.5px] h-[1px] w-full bg-[#1C1917]/60" />
                            {isSelected && (
                              <div className="absolute inset-x-0 bottom-0 h-1 bg-[#FCD116]" />
                            )}
                          </div>
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Crayon Tip & Grip Selector (Crayons Only) */}
          <div className="mt-3">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-semibold text-[#4A3A00]">
                Crayon Grip &amp; Tip
              </span>
              {activeWear > 0.25 && (
                <button
                  type="button"
                  onClick={handleSharpenClick}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#006B2B] hover:underline cursor-pointer"
                >
                  <Sparkles className="w-3 h-3" />
                  <span>Tip worn · Sharpen</span>
                </button>
              )}
            </div>
            <div
              role="radiogroup"
              aria-label="Crayon Tip Style"
              className="grid grid-cols-3 gap-1.5 p-1 bg-[#E5BA00]/70 rounded-lg border border-[#C69C00]"
            >
              {(
                [
                  {id: 'sharp', label: 'Sharp Point'},
                  {id: 'classic', label: 'Classic Tip'},
                  {id: 'side', label: 'Side Rub'},
                ] as const
              ).map((option) => {
                const active = tipMode === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => onChangeTipMode(option.id)}
                    className={`px-2 py-1.5 rounded-md text-xs font-semibold transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#1E1A14] ${
                      active
                        ? 'bg-[#007A33] text-white shadow-sm'
                        : 'text-[#3A2E00] hover:bg-[#FFF6C7]/80 hover:-translate-y-0.5 hover:shadow-xs'
                    }`}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Crayon Size Selector */}
          <div className="mt-3">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-semibold text-[#4A3A00]">
                Crayon Size
              </span>
              <span className="text-[11px] font-medium text-[#5E4A00]">
                {(() => {
                  const activeSize = CRAYON_SIZES.find(
                    (s) => s.id === crayonSizeId
                  );
                  return activeSize
                    ? `${activeSize.label} (${activeSize.scale}×)`
                    : '';
                })()}
              </span>
            </div>
            <div
              role="radiogroup"
              aria-label="Crayon Stroke Size"
              className="grid grid-cols-4 gap-1 p-1 bg-[#E5BA00]/70 rounded-lg border border-[#C69C00]"
            >
              {CRAYON_SIZES.map((sz) => {
                const active = crayonSizeId === sz.id;
                return (
                  <button
                    key={sz.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    title={`${sz.label} (${sz.shortLabel} · ${sz.scale}×)`}
                    aria-label={`${sz.label} size (${sz.scale}×)`}
                    onClick={() => onChangeCrayonSize(sz.id)}
                    className={`flex items-center justify-center gap-1 px-1 py-1.5 rounded-md text-[11px] font-semibold transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#1E1A14] ${
                      active
                        ? 'bg-[#007A33] text-white shadow-sm'
                        : 'text-[#3A2E00] hover:bg-[#FFF6C7]/80 hover:-translate-y-0.5 hover:shadow-xs'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`rounded-full shrink-0 ${
                        active ? 'bg-white' : 'bg-[#3A2E00]'
                      }`}
                      style={{
                        width: Math.min(15, sz.dotPx),
                        height: Math.min(15, sz.dotPx),
                      }}
                    />
                    <span>{sz.shortLabel}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Expandable Crayon Settings (Presets, Formula, Opacity, Grain, Crumbs, Tilt & Wear) */}
          {(() => {
            const activeFormulaMeta =
              WAX_FORMULAS.find((f) => f.id === crayonSettings.formula) ??
              WAX_FORMULAS[0];
            const activeTexturePreset = matchWaxTexturePreset(crayonSettings);
            const activeGloss = crayonSettings.glossiness ?? DEFAULT_CRAYON_SETTINGS.glossiness;
            const activeGlossPreset =
              WAX_GLOSS_PRESETS.find(
                (p) => Math.abs(p.glossiness - activeGloss) < 0.06
              ) ?? null;
            const previewWaxColor =
              selectedCrayon.rainbowStops && selectedCrayon.rainbowStops.length > 0
                ? selectedCrayon.rainbowStops[0]
                : selectedCrayon.hex;
            const isCustomized =
              crayonSettings.formula !== DEFAULT_CRAYON_SETTINGS.formula ||
              Math.abs(
                crayonSettings.waxOpacity - DEFAULT_CRAYON_SETTINGS.waxOpacity
              ) > 0.01 ||
              Math.abs(
                crayonSettings.grainContrast -
                  DEFAULT_CRAYON_SETTINGS.grainContrast
              ) > 0.01 ||
              Math.abs(activeGloss - DEFAULT_CRAYON_SETTINGS.glossiness) > 0.02 ||
              crayonSettings.crumbLevel !== DEFAULT_CRAYON_SETTINGS.crumbLevel ||
              crayonSettings.tiltAngleDeg !== DEFAULT_CRAYON_SETTINGS.tiltAngleDeg ||
              crayonSettings.keepTipSharp !== DEFAULT_CRAYON_SETTINGS.keepTipSharp ||
              crayonSettings.glitterFinish !== DEFAULT_CRAYON_SETTINGS.glitterFinish ||
              Math.abs(
                crayonSettings.glitterDensity -
                  DEFAULT_CRAYON_SETTINGS.glitterDensity
              ) > 0.01;

            return (
              <div className="mt-3 pt-2.5 border-t border-[#D1A800]/55">
                <button
                  type="button"
                  aria-expanded={settingsOpen}
                  onClick={() => setSettingsOpen((v) => !v)}
                  className="group w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-[#FFF9DC]/75 hover:bg-[#FFFDF3] hover:-translate-y-0.5 hover:shadow-sm hover:border-[#007A33]/65 active:translate-y-0 border border-[#D1A800]/75 text-left transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#1E1A14]"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <SlidersHorizontal className="w-3.5 h-3.5 text-[#007A33] shrink-0 transition-transform duration-200 group-hover:rotate-12" />
                    <span className="text-xs font-semibold text-[#3A2E00] whitespace-nowrap">
                      Crayon Settings
                    </span>
                    {isCustomized && (
                      <span
                        className="w-1.5 h-1.5 rounded-full bg-[#007A33] shrink-0"
                        title="Custom crayon settings active"
                      />
                    )}
                  </div>
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="text-[11px] font-medium text-[#5E4A00] truncate tabular-nums">
                      {activeTexturePreset
                        ? activeTexturePreset.label
                        : activeFormulaMeta.label}{' '}
                      · {Math.round(activeGloss * 100)}% Gloss
                      {crayonSettings.glitterFinish !== 'none'
                        ? ` · Glitter (${crayonSettings.glitterFinish})`
                        : ''}
                      {crayonSettings.keepTipSharp ? ' · Sharp Lock' : ''}
                    </span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 text-[#5E4A00] shrink-0 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:text-[#007A33] ${
                        settingsOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </div>
                </button>

                <div
                  aria-hidden={!settingsOpen}
                  className={`grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    settingsOpen
                      ? 'grid-rows-[1fr] opacity-100 mt-2'
                      : 'grid-rows-[0fr] opacity-0 mt-0 pointer-events-none invisible'
                  }`}
                >
                  <div className="overflow-hidden min-h-0">
                    <div
                      className={`p-3 rounded-lg bg-[#FFF9DE] border border-[#C99E00] shadow-xs flex flex-col gap-3 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        settingsOpen ? 'translate-y-0' : '-translate-y-3'
                      }`}
                    >
                    {/* Wax Texture Density & Glossiness Presets */}
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <span className="text-[11px] font-semibold text-[#4A3A00] whitespace-nowrap">
                          Texture Density &amp; Glossiness
                        </span>
                        <span className="text-[10px] text-[#6B5400] truncate">
                          {activeTexturePreset
                            ? activeTexturePreset.description
                            : 'Custom wax, grain & gloss mix'}
                        </span>
                      </div>
                      <div
                        role="radiogroup"
                        aria-label="Wax texture density and glossiness presets"
                        className="grid grid-cols-3 gap-1.5"
                      >
                        {WAX_TEXTURE_PRESETS.map((preset) => {
                          const active = activeTexturePreset?.id === preset.id;
                          return (
                            <button
                              key={preset.id}
                              type="button"
                              role="radio"
                              aria-checked={active}
                              title={preset.description}
                              onClick={() =>
                                onChangeCrayonSettings(
                                  applyWaxTexturePreset(crayonSettings, preset)
                                )
                              }
                              className={`flex flex-col gap-1 p-1.5 rounded-md border text-left transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-[#1E1A14] ${
                                active
                                  ? 'bg-[#007A33] border-[#005E27] text-white shadow-xs'
                                  : 'bg-[#FFFDF3] border-[#C99E00]/80 text-[#3A2E00] hover:bg-[#FFF6C7]'
                              }`}
                            >
                              {renderTexturePresetPreview(
                                preset.id,
                                previewWaxColor,
                                active
                              )}
                              <span className="text-[10.5px] font-semibold leading-tight truncate whitespace-nowrap">
                                {preset.label}
                              </span>
                              <span
                                className={`text-[9.5px] font-mono leading-none tabular-nums whitespace-nowrap ${
                                  active ? 'text-white/85' : 'text-[#6B5400]'
                                }`}
                              >
                                {preset.shortSpec}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Wax Formula */}
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="text-[11px] font-semibold text-[#4A3A00]">
                          Wax Formula
                        </span>
                        <span className="text-[10px] text-[#6B5400] truncate">
                          {activeFormulaMeta.description}
                        </span>
                      </div>
                      <div
                        role="radiogroup"
                        aria-label="Wax formula"
                        className="grid grid-cols-4 gap-1 p-0.5 rounded-md bg-[#E5BA00]/65 border border-[#C69C00]"
                      >
                        {WAX_FORMULAS.map((f) => {
                          const active = crayonSettings.formula === f.id;
                          return (
                            <button
                              key={f.id}
                              type="button"
                              role="radio"
                              aria-checked={active}
                              title={f.description}
                              onClick={() =>
                                onChangeCrayonSettings({
                                  ...crayonSettings,
                                  formula: f.id,
                                })
                              }
                              className={`px-1.5 py-1 rounded text-[11px] font-semibold transition-all cursor-pointer whitespace-nowrap ${
                                active
                                  ? 'bg-[#007A33] text-white shadow-xs'
                                  : 'text-[#3A2E00] hover:bg-[#FFF6C7]/60'
                              }`}
                            >
                              {f.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Wax Opacity & Texture Bite */}
                    <div className="grid grid-cols-2 gap-3 text-[11px] font-semibold text-[#4A3A00]">
                      <label className="flex flex-col gap-1">
                        <span className="flex justify-between">
                          <span>Wax Opacity</span>
                          <span className="font-mono tabular-nums text-[#00662A]">
                            {Math.round(crayonSettings.waxOpacity * 100)}%
                          </span>
                        </span>
                        <input
                          type="range"
                          min={0.35}
                          max={1.0}
                          step={0.05}
                          value={crayonSettings.waxOpacity}
                          onChange={(e) =>
                            onChangeCrayonSettings({
                              ...crayonSettings,
                              waxOpacity: parseFloat(e.target.value),
                            })
                          }
                          aria-label="Wax opacity"
                          className="w-full accent-[#007A33] cursor-pointer"
                        />
                      </label>

                      <label className="flex flex-col gap-1">
                        <span className="flex justify-between">
                          <span>Paper Grain Bite</span>
                          <span className="font-mono tabular-nums text-[#00662A]">
                            {crayonSettings.grainContrast.toFixed(1)}×
                          </span>
                        </span>
                        <input
                          type="range"
                          min={0.4}
                          max={1.6}
                          step={0.1}
                          value={crayonSettings.grainContrast}
                          onChange={(e) =>
                            onChangeCrayonSettings({
                              ...crayonSettings,
                              grainContrast: parseFloat(e.target.value),
                            })
                          }
                          aria-label="Paper grain bite"
                          className="w-full accent-[#007A33] cursor-pointer"
                        />
                      </label>
                    </div>

                    {/* Wax Glossiness Finish Selector & Fine Sheen Slider */}
                    <div className="flex flex-col gap-1.5">
                      <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-[#4A3A00]">
                        <span>Glossiness &amp; Sheen</span>
                        <span className="font-mono tabular-nums text-[#00662A]">
                          {Math.round(activeGloss * 100)}%
                          {activeGlossPreset ? ` · ${activeGlossPreset.label}` : ''}
                        </span>
                      </div>
                      <div
                        role="radiogroup"
                        aria-label="Wax glossiness presets"
                        className="grid grid-cols-4 gap-1 p-0.5 rounded-md bg-[#E5BA00]/65 border border-[#C69C00]"
                      >
                        {WAX_GLOSS_PRESETS.map((preset) => {
                          const active = activeGlossPreset?.id === preset.id;
                          return (
                            <button
                              key={preset.id}
                              type="button"
                              role="radio"
                              aria-checked={active}
                              title={preset.description}
                              onClick={() =>
                                onChangeCrayonSettings({
                                  ...crayonSettings,
                                  glossiness: preset.glossiness,
                                })
                              }
                              className={`px-1.5 py-1 rounded text-[10.5px] font-semibold transition-all cursor-pointer whitespace-nowrap ${
                                active
                                  ? 'bg-[#007A33] text-white shadow-xs'
                                  : 'text-[#3A2E00] hover:bg-[#FFF6C7]/60'
                              }`}
                            >
                              {preset.label}
                            </button>
                          );
                        })}
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={1}
                        step={0.05}
                        value={activeGloss}
                        onChange={(e) =>
                          onChangeCrayonSettings({
                            ...crayonSettings,
                            glossiness: parseFloat(e.target.value),
                          })
                        }
                        aria-label="Wax glossiness sheen"
                        className="w-full accent-[#007A33] cursor-pointer"
                      />
                    </div>

                    {/* Side Rub Angle & Wax Crumbs */}
                    <div className="grid grid-cols-2 gap-3 items-end text-[11px] font-semibold text-[#4A3A00]">
                      <label className="flex flex-col gap-1">
                        <span className="flex justify-between">
                          <span>Grip Tilt Angle</span>
                          <span className="font-mono tabular-nums text-[#00662A]">
                            {crayonSettings.tiltAngleDeg}°
                          </span>
                        </span>
                        <input
                          type="range"
                          min={-60}
                          max={60}
                          step={4}
                          value={crayonSettings.tiltAngleDeg}
                          onChange={(e) =>
                            onChangeCrayonSettings({
                              ...crayonSettings,
                              tiltAngleDeg: parseInt(e.target.value, 10),
                            })
                          }
                          aria-label="Crayon grip tilt angle"
                          className="w-full accent-[#007A33] cursor-pointer"
                        />
                      </label>

                      <div className="flex flex-col gap-1">
                        <span>Wax Crumbs</span>
                        <div
                          role="radiogroup"
                          aria-label="Wax crumbs amount"
                          className="grid grid-cols-3 gap-1 p-0.5 rounded-md bg-[#E5BA00]/65 border border-[#C69C00]"
                        >
                          {(
                            [
                              {id: 'none', label: 'Off'},
                              {id: 'natural', label: 'Real'},
                              {id: 'extra', label: 'Extra'},
                            ] as {id: CrayonCrumbLevel; label: string}[]
                          ).map((lvl) => {
                            const active = crayonSettings.crumbLevel === lvl.id;
                            return (
                              <button
                                key={lvl.id}
                                type="button"
                                role="radio"
                                aria-checked={active}
                                onClick={() =>
                                  onChangeCrayonSettings({
                                    ...crayonSettings,
                                    crumbLevel: lvl.id,
                                  })
                                }
                                className={`py-0.5 rounded text-[11px] font-semibold transition-all cursor-pointer whitespace-nowrap ${
                                  active
                                    ? 'bg-[#007A33] text-white shadow-xs'
                                    : 'text-[#3A2E00] hover:bg-[#FFF6C7]/60'
                                }`}
                              >
                                {lvl.label}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>

                    {/* Glitter Finish Mode & Sparkle Density */}
                    <div className="pt-2 border-t border-[#D1A800]/45">
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="text-[11px] font-semibold text-[#4A3A00] inline-flex items-center gap-1">
                          <Sparkles className="w-3 h-3 text-[#B45309]" />
                          <span>Glitter Finish</span>
                        </span>
                        <span className="text-[10px] text-[#6B5400]">
                          {crayonSettings.glitterFinish === 'none'
                            ? 'Matte wax'
                            : `Sparkling ${crayonSettings.glitterFinish} flakes`}
                        </span>
                      </div>
                      <div
                        role="radiogroup"
                        aria-label="Glitter wax finish"
                        className="grid grid-cols-5 gap-1 p-0.5 rounded-md bg-[#E5BA00]/65 border border-[#C69C00]"
                      >
                        {(
                          [
                            {id: 'none', label: 'Off', swatch: null},
                            {
                              id: 'gold',
                              label: 'Gold',
                              swatch: 'linear-gradient(135deg, #FFF7CC, #F5B82E)',
                            },
                            {
                              id: 'silver',
                              label: 'Silver',
                              swatch: 'linear-gradient(135deg, #FFFFFF, #94A3B8)',
                            },
                            {
                              id: 'holo',
                              label: 'Holo',
                              swatch:
                                'linear-gradient(135deg, #FF69D4, #4AF4FF, #FFE84D)',
                            },
                            {
                              id: 'match',
                              label: 'Tint',
                              swatch: getCrayonSwatchBackground(selectedCrayon),
                            },
                          ] as {
                            id: CrayonGlitterFinish;
                            label: string;
                            swatch: string | null;
                          }[]
                        ).map((opt) => {
                          const active = crayonSettings.glitterFinish === opt.id;
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              role="radio"
                              aria-checked={active}
                              onClick={() =>
                                onChangeCrayonSettings({
                                  ...crayonSettings,
                                  glitterFinish: opt.id,
                                })
                              }
                              className={`inline-flex items-center justify-center gap-1 py-1 rounded text-[10.5px] font-semibold transition-all cursor-pointer whitespace-nowrap ${
                                active
                                  ? 'bg-[#007A33] text-white shadow-xs'
                                  : 'text-[#3A2E00] hover:bg-[#FFF6C7]/60'
                              }`}
                            >
                              {opt.swatch && (
                                <span
                                  aria-hidden="true"
                                  className="w-2.5 h-2.5 rounded-full border border-black/20 shrink-0"
                                  style={{background: opt.swatch}}
                                />
                              )}
                              <span>{opt.label}</span>
                            </button>
                          );
                        })}
                      </div>

                      {crayonSettings.glitterFinish !== 'none' && (
                        <label className="mt-2 flex flex-col gap-1 text-[11px] font-semibold text-[#4A3A00]">
                          <span className="flex items-center justify-between">
                            <span>Sparkle Density</span>
                            <span className="font-mono tabular-nums text-[#3A2E00]">
                              {Math.round(crayonSettings.glitterDensity * 100)}%
                            </span>
                          </span>
                          <input
                            type="range"
                            min={0.2}
                            max={1}
                            step={0.05}
                            value={crayonSettings.glitterDensity}
                            onChange={(e) =>
                              onChangeCrayonSettings({
                                ...crayonSettings,
                                glitterDensity: parseFloat(e.target.value),
                              })
                            }
                            aria-label="Glitter flake density"
                            className="w-full accent-[#B45309] cursor-pointer"
                          />
                        </label>
                      )}
                    </div>

                    {/* Keep Tip Sharp Toggle + Reset */}
                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#D1A800]/45">
                      <label className="flex items-center gap-2 text-[11px] font-semibold text-[#3A2E00] cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={crayonSettings.keepTipSharp}
                          onChange={(e) =>
                            onChangeCrayonSettings({
                              ...crayonSettings,
                              keepTipSharp: e.target.checked,
                            })
                          }
                          className="w-3.5 h-3.5 rounded accent-[#007A33] cursor-pointer"
                        />
                        <span>Keep tip sharp (no wear)</span>
                      </label>

                      {isCustomized && (
                        <button
                          type="button"
                          onClick={onResetCrayonSettings}
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#EFE0A8] hover:bg-[#E4D08A] text-[#4E3E00] text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap"
                        >
                          <RotateCcw className="w-2.5 h-2.5" />
                          <span>Reset</span>
                        </button>
                      )}
                    </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })()}

          {/* Quick Find Among All Built-in + Custom Crayons */}
          <div className="mt-3">
            <div className="relative">
              <Search
                className="w-3.5 h-3.5 text-[#6E5600] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={`Find among ${ALL_BUILT_IN_CRAYONS.length} crayons (e.g. Swirl, Rainbow, Neon)...`}
                aria-label="Filter crayon colors by name"
                className="w-full pl-8 pr-7 py-1.5 text-xs bg-[#FFFBEF] text-[#1E1A14] placeholder:text-[#847236] rounded-md border border-[#C99E00] focus:outline-2 focus:outline-[#007A33]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear color search"
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-[#6E5600] hover:text-[#1E1A14] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Cross-Box Search Jump Chips */}
            {normalizedQuery &&
              (() => {
                const otherMatches: {
                  collectionId: CrayonCollectionId;
                  collectionName: string;
                  crayon: CrayonColor;
                }[] = [];
                for (const col of CRAYON_COLLECTIONS) {
                  if (col.id === activeCollection.id) continue;
                  for (const row of col.rows) {
                    for (const c of row) {
                      if (c.name.toLowerCase().includes(normalizedQuery)) {
                        otherMatches.push({
                          collectionId: col.id,
                          collectionName: col.shortLabel,
                          crayon: c,
                        });
                      }
                    }
                  }
                }
                if (otherMatches.length === 0) return null;
                return (
                  <div className="mt-2 p-2 rounded-md bg-[#FFF9DE] border border-[#D1A800]/75">
                    <div className="text-[10px] font-semibold text-[#5E4A00] mb-1.5">
                      Also in other boxes ({otherMatches.length}):
                    </div>
                    <div className="flex flex-wrap gap-1 max-h-[104px] overflow-y-auto">
                      {otherMatches.slice(0, 24).map((item) => (
                        <button
                          key={item.crayon.id}
                          type="button"
                          onClick={() => {
                            setActiveCollectionId(item.collectionId);
                            setTrayDrawerOpen(true);
                            onSelectCrayon(item.crayon);
                          }}
                          title={`${item.crayon.name} (${item.collectionName})`}
                          className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-white hover:bg-[#EFE0A8] hover:-translate-y-0.5 hover:shadow-xs border border-[#D1A800] text-[10px] font-semibold text-[#1E1A14] transition-all duration-150 cursor-pointer"
                        >
                          <span
                            className="w-2.5 h-2.5 rounded-full border border-black/25 shrink-0"
                            style={{background: getCrayonSwatchBackground(item.crayon)}}
                          />
                          <span className="truncate max-w-[110px]">
                            {item.crayon.name}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })()}
          </div>
        </div>
      </div>
    </aside>
  );
};
