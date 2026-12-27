import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  Check,
  MousePointerClick,
  RotateCcw,
  RotateCw,
  Trash2,
  X,
} from 'lucide-react';
import {
  CrayonColor,
  CrayonSettingsConfig,
  CrayonTipMode,
  getCrayonSwatchBackground,
  PaperStock,
} from '../data/crayons64';
import {
  ActiveStencilPlacement,
  contoursToSvgPath,
  getStencilShapeById,
  StampStyle,
} from '../data/stencilShapes';
import {
  DEFAULT_STICKER_STAMP_CONFIG,
  getStickerStampById,
  StickerStampItem,
  StickerStampMode,
  StickerStampPlacement,
  StickerStampToolConfig,
  WaxStampStyle,
} from '../data/stickerStampLibrary';
import {
  drawStickerOrWaxStamp,
  getStickerColorwayById,
} from '../utils/stickerStampEngine';
import {crayonAudio} from '../utils/crayonAudio';
import {drawWaxCrayonSegment} from '../utils/crayonEngine';
import {
  DEFAULT_WATERCOLOR_CONFIG,
  drawWatercolorWashSegment,
  WatercolorToolConfig,
} from '../utils/watercolorEngine';
import {
  ChalkToolConfig,
  DEFAULT_CHALK_CONFIG,
  drawChalkSegment,
} from '../utils/chalkEngine';
import {
  applyWaxFillBucket,
  DEFAULT_FILL_BUCKET_CONFIG,
  FillBucketConfig,
} from '../utils/waxFillBucket';
import type {FrameAudioActivity} from '../utils/exportAudio';
import {
  buildExportBaseName,
  compositeFramedSheetOntoCanvas,
  compositeToCanvas,
  DEFAULT_EXPORT_SETTINGS,
  drawVideoBackdropToContext,
  ExportAnimationFrame,
  exportBmp,
  exportFlipbookPdf,
  exportFlipbookSheetPng,
  ExportFormat,
  exportIco,
  exportJpg,
  exportPict,
  exportPng,
  exportPpm,
  ExportSettings,
  exportSvg,
  exportTga,
  exportTiff,
  exportVectorPdf,
  exportVideoFile,
  exportWebp,
  RecordedSegment,
  renderVideoBlob,
  resolveExportImagePaperStock,
  VideoBackgroundRenderConfig,
} from '../utils/exportFormats';
import {
  renderPaperBackground,
  renderPaperReliefOverlay,
} from '../utils/paperTexture';
import {
  CanvasResizeMode,
  CanvasSettingsConfig,
  CanvasTransformAction,
  clampCanvasDimension,
  DEFAULT_CANVAS_SETTINGS,
  renderPaperGradientOverlay,
} from '../utils/gradientConfig';
import {
  DEFAULT_FUN_TOOLS_CONFIG,
  drawBubbleShower,
  drawConfettiBlast,
  drawFireworksShow,
  drawFlowerShower,
  drawFunBrushDab,
  drawGlitterBurst,
  drawStarShower,
  FunToolsConfig,
  getSymmetrySegmentPairs,
} from '../utils/funTools';
import {
  DEFAULT_TEXT_TOOL_CONFIG,
  drawStyledText,
  getTextFontPreset,
  TextToolConfig,
} from '../utils/textTool';
import {
  ColoringPageToolConfig,
  computeColoringRegionMask,
  DEFAULT_COLORING_PAGE_CONFIG,
  downloadBlankColoringPng,
  extractPhotoToColoringLines,
  renderColoringSvgToCanvas,
} from '../data/coloringPages';
import {
  buildShapeOutlinePairs,
  drawWaxStamp,
  getStencilAlphaMask,
  StencilRecordedSegmentSpec,
} from '../utils/stencilWax';
import {
  drawWaxCrumb,
  settleWaxCrumbImmediately,
  spawnWaxCrumbsForSegment,
  stepWaxCrumbParticle,
  WaxCrumbParticle,
} from '../utils/waxCrumbs';
import {rgbTupleToHex, type TrayShavingInput} from '../utils/shavingsTray';
import type {StencilToolState} from './StencilStudioPanel';
import {renderStickerSvgPrimitives} from './StickerStampPanel';
import {
  applyScratchboardCoat,
  DEFAULT_WAX_SCRAPER_CONFIG,
  scrapeWaxSegment,
  spawnScrapedWaxCrumbs,
  WaxScraperConfig,
} from '../utils/waxScraper';
import {
  CursorSettingsConfig,
  DEFAULT_CURSOR_SETTINGS,
  DrawingBrushHandCursor,
  DrawingCrayonHandCursor,
  DrawingScraperHandCursor,
  HandCursorToneId,
} from './DrawingHandCursor';

export const CANVAS_WIDTH = 1440;
export const CANVAS_HEIGHT = 810;
const MAX_HISTORY = 30;
const MAX_ACTIVE_CRUMBS = 420;

export interface PlacedStickerRecord {
  id: string;
  placement: StickerStampPlacement;
  mode: StickerStampMode;
  crayon: CrayonColor;
  pressure: number;
  crayonSettings: CrayonSettingsConfig;
  dieCutBorder: boolean;
  paperBlend: boolean;
  waxStyle: WaxStampStyle;
  colorwayId: string;
  customItem?: StickerStampItem;
  deterministicSeed: number;
}

export interface PlacedStickerUiState {
  count: number;
  selectMode: boolean;
  selectedId: string | null;
  selectedName: string | null;
  selectedRotationDeg: number;
  selectedMode: StickerStampMode | null;
}

function normalizeAngleDeg(deg: number): number {
  let d = deg;
  while (d > 180) d -= 360;
  while (d < -180) d += 360;
  return d;
}

function clonePlacedSticker(s: PlacedStickerRecord): PlacedStickerRecord {
  return {
    ...s,
    placement: {...s.placement},
    crayonSettings: {...s.crayonSettings},
  };
}

function makeStickerInstanceId(): string {
  return `stk_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

function putImageDataSafe(
  ctx: CanvasRenderingContext2D,
  imgData: ImageData,
  targetW: number,
  targetH: number
): void {
  if (imgData.width === targetW && imgData.height === targetH) {
    ctx.putImageData(imgData, 0, 0);
    return;
  }
  ctx.clearRect(0, 0, targetW, targetH);
  const tmp = document.createElement('canvas');
  tmp.width = imgData.width;
  tmp.height = imgData.height;
  const tmpCtx = tmp.getContext('2d');
  if (!tmpCtx) return;
  tmpCtx.putImageData(imgData, 0, 0);
  const scale = Math.min(targetW / Math.max(1, imgData.width), targetH / Math.max(1, imgData.height));
  const dw = imgData.width * scale;
  const dh = imgData.height * scale;
  const dx = (targetW - dw) / 2;
  const dy = (targetH - dh) / 2;
  ctx.save();
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(tmp, dx, dy, dw, dh);
  ctx.restore();
}

interface HistoryEntry {
  waxImageData: ImageData;
  washImageData: ImageData;
  crumbsImageData: ImageData;
  segments: RecordedSegment[];
  crumbsClearedBeforeSeg: number;
  hasCrumbs: boolean;
  baseWaxImageData: ImageData | null;
  baseWashImageData: ImageData | null;
  placedStickers: PlacedStickerRecord[];
}

export interface TracePhotoOverlay {
  url: string;
  opacity: number;
  fit: 'contain' | 'cover';
  visible: boolean;
}

export interface CapturedCanvasFrame {
  waxImageData: ImageData;
  rawWaxImageData?: ImageData | null;
  washImageData: ImageData;
  crumbsImageData: ImageData;
  segments: RecordedSegment[];
  crumbsClearedBeforeSeg: number;
  hasCrumbs: boolean;
  baseWaxImageData: ImageData | null;
  baseWashImageData: ImageData | null;
  placedStickers?: PlacedStickerRecord[];
  thumbnailUrl: string;
}

export interface PaperCanvasHandle {
  undo: () => void;
  redo: () => void;
  clear: () => void;
  clearWash: () => void;
  brushCrumbs: () => void;
  transformCanvas: (action: CanvasTransformAction) => void;
  importWaxPhoto: (waxImageData: ImageData, replaceExisting: boolean) => void;
  stampWaxShape: (cx?: number, cy?: number, overrideStyle?: StampStyle) => void;
  stampStickerAtCenter: () => void;
  stampTextAtCenter: () => void;
  blastConfetti: () => void;
  sprinkleGlitterBurst: () => void;
  blastFireworks: () => void;
  blastBubbles: () => void;
  blastFlowers: () => void;
  blastStars: () => void;
  coatScratchboard: (coatHex: string, withRainbowUndercoat: boolean) => void;
  loadColoringPageSvg: (svgInner: string, clearArtwork: boolean) => Promise<void>;
  loadColoringPagePhoto: (
    img: HTMLImageElement,
    sensitivity: number,
    clearArtwork: boolean
  ) => void;
  clearColoringPage: () => void;
  downloadActiveColoringSheet: (title: string) => Promise<void>;
  rotateSelectedSticker: (rotationDeg: number, commitHistory?: boolean) => void;
  commitSelectedSticker: () => void;
  deleteSelectedSticker: () => void;
  setStickerSelectMode: (enabled: boolean) => void;
  traceStencilOutline: () => void;
  captureFrameState: () => CapturedCanvasFrame | null;
  loadFrameState: (frame: CapturedCanvasFrame | null) => void;
  captureCompositeSnapshot: (
    targetW: number,
    targetH: number,
    includeCrumbs: boolean,
    includeBackground?: boolean
  ) => {imageData: ImageData; activity: FrameAudioActivity} | null;
  exportDrawing: (
    format: ExportFormat,
    onStatus?: (pct: number, stage: string) => void,
    settings?: ExportSettings,
    animationSequence?: {frames: ExportAnimationFrame[]; fps: number} | null
  ) => Promise<void>;
  getPrintableDataUrl: (settings?: ExportSettings) => string | null;
  renderVideoBlob: (
    format: 'mp4' | 'webm',
    onStatus?: (pct: number, stage: string) => void,
    settings?: ExportSettings,
    animationSequence?: {frames: ExportAnimationFrame[]; fps: number} | null
  ) => Promise<{blob: Blob; mimeType: string; extension: 'mp4' | 'webm'} | null>;
}

interface PaperCanvasProps {
  canvasWidth?: number;
  canvasHeight?: number;
  resizeMode?: CanvasResizeMode;
  selectedCrayon: CrayonColor;
  tipMode: CrayonTipMode;
  crayonSizeScale: number;
  crayonSettings: CrayonSettingsConfig;
  paperStock: PaperStock;
  paperDeepRelief: boolean;
  videoBackground?: VideoBackgroundRenderConfig | null;
  pressureLevel: number;
  crayonWear: number;
  crayonPeel: number;
  tracePhoto?: TracePhotoOverlay | null;
  onionSkinPrev?: ImageData | null;
  onionSkinNext?: ImageData | null;
  isPlayingAnimation?: boolean;
  stencilState?: StencilToolState;
  watercolorConfig?: WatercolorToolConfig;
  waxScraperConfig?: WaxScraperConfig;
  chalkConfig?: ChalkToolConfig;
  stickerStampConfig?: StickerStampToolConfig;
  fillBucketConfig?: FillBucketConfig;
  canvasSettings?: CanvasSettingsConfig;
  funToolsConfig?: FunToolsConfig;
  textToolConfig?: TextToolConfig;
  coloringPageConfig?: ColoringPageToolConfig;
  onChangeStencilPlacement?: (next: ActiveStencilPlacement) => void;
  onCrayonStrokeWear: (crayonId: string, amount: number) => void;
  onHistoryChange: (
    canUndo: boolean,
    canRedo: boolean,
    hasStrokes: boolean,
    hasCrumbs: boolean,
    hasWash?: boolean
  ) => void;
  onFrameMutated?: (thumbnailUrl: string) => void;
  onPlacedStickerStateChange?: (state: PlacedStickerUiState) => void;
  onCrumbsCollected?: (items: TrayShavingInput[]) => void;
  handCursorEnabled?: boolean;
  handCursorTone?: HandCursorToneId;
  cursorSettings?: CursorSettingsConfig;
}

export const PaperCanvas = forwardRef<PaperCanvasHandle, PaperCanvasProps>(
  (
    {
      canvasWidth = CANVAS_WIDTH,
      canvasHeight = CANVAS_HEIGHT,
      resizeMode = 'scale',
      selectedCrayon,
      tipMode,
      crayonSizeScale,
      crayonSettings,
      paperStock,
      paperDeepRelief,
      videoBackground,
      pressureLevel,
      crayonWear,
      crayonPeel,
      tracePhoto,
      onionSkinPrev,
      onionSkinNext,
      isPlayingAnimation = false,
      stencilState,
      watercolorConfig = DEFAULT_WATERCOLOR_CONFIG,
      waxScraperConfig = DEFAULT_WAX_SCRAPER_CONFIG,
      chalkConfig = DEFAULT_CHALK_CONFIG,
      stickerStampConfig = DEFAULT_STICKER_STAMP_CONFIG,
      fillBucketConfig = DEFAULT_FILL_BUCKET_CONFIG,
      canvasSettings = DEFAULT_CANVAS_SETTINGS,
      funToolsConfig = DEFAULT_FUN_TOOLS_CONFIG,
      textToolConfig = DEFAULT_TEXT_TOOL_CONFIG,
      coloringPageConfig = DEFAULT_COLORING_PAGE_CONFIG,
      onChangeStencilPlacement,
      onCrayonStrokeWear,
      onHistoryChange,
      onFrameMutated,
      onPlacedStickerStateChange,
      onCrumbsCollected,
      handCursorEnabled = true,
      handCursorTone = 'peach',
      cursorSettings,
    },
    ref
  ) => {
    const canvasW = clampCanvasDimension(canvasWidth);
    const canvasH = clampCanvasDimension(canvasHeight);
    const initialDimsRef = useRef<{w: number; h: number}>({w: canvasW, h: canvasH});
    const appliedDimsRef = useRef<{w: number; h: number}>({w: canvasW, h: canvasH});
    const resizeModeRef = useRef<CanvasResizeMode>(resizeMode);
    resizeModeRef.current = resizeMode;

    const resolvedCursorSettings: CursorSettingsConfig = cursorSettings ?? {
      ...DEFAULT_CURSOR_SETTINGS,
      mode: handCursorEnabled ? 'hand' : 'tool-only',
      handTone: handCursorTone,
    };
    const paperCanvasRef = useRef<HTMLCanvasElement | null>(null);
    const onionCanvasRef = useRef<HTMLCanvasElement | null>(null);
    const washCanvasRef = useRef<HTMLCanvasElement | null>(null);
    const waxCanvasRef = useRef<HTMLCanvasElement | null>(null);
    const stickerLayerCanvasRef = useRef<HTMLCanvasElement | null>(null);
    const otherStickersCacheRef = useRef<HTMLCanvasElement | null>(null);
    const coloringLineCanvasRef = useRef<HTMLCanvasElement | null>(null);
    const hasColoringLinesRef = useRef<boolean>(false);
    const coloringLineImgDataRef = useRef<Uint8ClampedArray | null>(null);
    const activeRegionMaskRef = useRef<Uint8Array | null>(null);
    const combinedMaskBufferRef = useRef<Uint8Array | null>(null);
    const combinedWaxCanvasRef = useRef<HTMLCanvasElement | null>(null);
    const reliefCanvasRef = useRef<HTMLCanvasElement | null>(null);
    const crumbsCanvasRef = useRef<HTMLCanvasElement | null>(null);
    const activeCrumbsCanvasRef = useRef<HTMLCanvasElement | null>(null);
    const containerRef = useRef<HTMLDivElement | null>(null);

    const isDrawingRef = useRef(false);
    const lastPosRef = useRef<{x: number; y: number} | null>(null);
    const lastTimeRef = useRef<number>(0);
    const smoothedSpeedRef = useRef<number>(0.4);
    const strokeDistanceRef = useRef(0);
    const rainbowPhaseRef = useRef(0);
    const activeSegmentsRef = useRef<RecordedSegment[]>([]);
    const crumbsClearedBeforeSegRef = useRef<number>(0);
    const hasCrumbsRef = useRef<boolean>(false);
    const pendingTrayCrumbsRef = useRef<TrayShavingInput[]>([]);
    const crumbSpillCounterRef = useRef<number>(0);
    const onCrumbsCollectedRef = useRef(onCrumbsCollected);
    onCrumbsCollectedRef.current = onCrumbsCollected;
    const hasWashRef = useRef<boolean>(false);
    const lastWashAudioTimeRef = useRef<number>(0);
    const lastChalkAudioTimeRef = useRef<number>(0);
    const baseWaxImageDataRef = useRef<ImageData | null>(null);
    const baseWashImageDataRef = useRef<ImageData | null>(null);

    const activeCrumbsRef = useRef<WaxCrumbParticle[]>([]);
    const rafIdRef = useRef<number | null>(null);
    const recordScratchCanvasRef = useRef<HTMLCanvasElement | null>(null);
    const backdropImgRef = useRef<HTMLImageElement | null>(null);
    const backdropLoadedUrlRef = useRef<string | null>(null);
    const backdropCanvasRef = useRef<HTMLCanvasElement | null>(null);
    const backdropCacheKeyRef = useRef<string>('');

    useEffect(() => {
      const url = videoBackground?.mallImageUrl ?? null;
      backdropCacheKeyRef.current = '';
      if (!url) {
        backdropImgRef.current = null;
        backdropLoadedUrlRef.current = null;
        return;
      }
      if (backdropLoadedUrlRef.current === url && backdropImgRef.current) {
        return;
      }
      let cancelled = false;
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        if (cancelled) return;
        backdropImgRef.current = img;
        backdropLoadedUrlRef.current = url;
        backdropCacheKeyRef.current = '';
      };
      img.onerror = () => {
        if (cancelled) return;
        backdropImgRef.current = null;
        backdropLoadedUrlRef.current = null;
        backdropCacheKeyRef.current = '';
      };
      img.src = url;
      return () => {
        cancelled = true;
      };
    }, [
      videoBackground?.mallImageUrl,
      videoBackground?.deskBgHex,
      videoBackground?.mallBlurPx,
      videoBackground?.mallDimPct,
    ]);
    const liveAudioAccRef = useRef<{
      strokeDistance: number;
      weightedSpeed: number;
      weightedPressure: number;
      isSide: boolean;
      isEndTap: boolean;
      isPageFlip: boolean;
    }>({
      strokeDistance: 0,
      weightedSpeed: 0,
      weightedPressure: 0,
      isSide: false,
      isEndTap: false,
      isPageFlip: false,
    });

    const historyRef = useRef<HistoryEntry[]>([]);
    const historyIndexRef = useRef<number>(-1);

    const stencilDragRef = useRef<{
      kind: 'move' | 'resize' | 'rotate';
      pointerId: number;
      startX: number;
      startY: number;
      initPlacement: ActiveStencilPlacement;
    } | null>(null);

    const placedStickersRef = useRef<PlacedStickerRecord[]>([]);
    const selectedStickerIdRef = useRef<string | null>(null);
    const stickerSelectModeRef = useRef<boolean>(false);
    const isOverStickerUiRef = useRef<boolean>(false);
    const stickerSliderDirtyRef = useRef<boolean>(false);
    const stickerDragRef = useRef<{
      kind: 'move' | 'rotate';
      pointerId: number;
      startX: number;
      startY: number;
      initPlacement: StickerStampPlacement;
      changed: boolean;
    } | null>(null);
    const touchPointsRef = useRef<Map<number, {x: number; y: number}>>(new Map());
    const touchTwistRef = useRef<{
      stickerId: string;
      startAngleDeg: number;
      initRotationDeg: number;
      changed: boolean;
    } | null>(null);

    const [placedStickerCount, setPlacedStickerCount] = useState<number>(0);
    const [selectedSticker, setSelectedSticker] =
      useState<PlacedStickerRecord | null>(null);
    const [stickerSelectMode, setStickerSelectModeState] =
      useState<boolean>(false);
    const [isSpinningSticker, setIsSpinningSticker] = useState<boolean>(false);
    const [isOverStickerUi, setIsOverStickerUi] = useState<boolean>(false);
    const [isActivelyDrawing, setIsActivelyDrawing] = useState<boolean>(false);

    const [cursorPos, setCursorPos] = useState<{
      x: number;
      y: number;
      canvasX: number;
      canvasY: number;
      visible: boolean;
      isTouch: boolean;
    }>({x: 0, y: 0, canvasX: 600, canvasY: 420, visible: false, isTouch: false});

    const activeStencilClipSpec: StencilRecordedSegmentSpec | null = useMemo(() => {
      if (
        !stencilState?.active ||
        stencilState.mode !== 'stencil' ||
        !stencilState.clipToStencil
      ) {
        return null;
      }
      const p = stencilState.placement;
      return {
        shapeId: p.shapeId,
        cx: p.cx,
        cy: p.cy,
        radius: p.radius,
        rotationDeg: p.rotationDeg,
      };
    }, [stencilState]);

    const activeStencilMask = useMemo(() => {
      if (!activeStencilClipSpec) return null;
      return getStencilAlphaMask(activeStencilClipSpec, canvasW, canvasH);
    }, [activeStencilClipSpec, canvasW, canvasH]);

    const syncHistoryState = useCallback(() => {
      const idx = historyIndexRef.current;
      const len = historyRef.current.length;
      const currentEntry = idx >= 0 ? historyRef.current[idx] : null;
      const hasArtwork = currentEntry
        ? currentEntry.segments.length > 0 ||
          currentEntry.baseWaxImageData !== null
        : false;
      const hasCrumbs = hasCrumbsRef.current || (currentEntry?.hasCrumbs ?? false);
      const hasWash =
        hasWashRef.current ||
        (currentEntry
          ? currentEntry.segments.some((s) => Boolean(s.wash)) ||
            currentEntry.baseWashImageData !== null
          : false);
      onHistoryChange(idx > 0, idx < len - 1, hasArtwork || hasWash, hasCrumbs, hasWash);
    }, [onHistoryChange]);

    const stickerBounceRafRef = useRef<number | null>(null);
    const stickerBounceCommitRef = useRef<(() => void) | null>(null);

    const cancelActiveStickerBounce = useCallback((commitPixels: boolean) => {
      if (stickerBounceRafRef.current !== null) {
        window.cancelAnimationFrame(stickerBounceRafRef.current);
        stickerBounceRafRef.current = null;
      }
      const commitFn = stickerBounceCommitRef.current;
      stickerBounceCommitRef.current = null;
      if (commitPixels && commitFn) {
        commitFn();
      }
    }, []);

    const stopCrumbAnimation = useCallback(() => {
      if (rafIdRef.current !== null) {
        window.cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
      cancelActiveStickerBounce(false);
      activeCrumbsRef.current = [];
      const activeCtx = activeCrumbsCanvasRef.current?.getContext('2d');
      activeCtx?.clearRect(0, 0, canvasW, canvasH);
    }, [cancelActiveStickerBounce, canvasW, canvasH]);

    const evaluateStickerBounceScale = (t: number): number => {
      // Elastic rubbery pop: 0.20 -> 1.24 -> 0.93 -> 1.03 -> 1.00
      const smooth = (u: number) => u * u * (3 - 2 * u);
      if (t <= 0) return 0.2;
      if (t < 0.42) {
        const u = t / 0.42;
        return 0.2 + (1.24 - 0.2) * (1 - Math.pow(1 - u, 3));
      }
      if (t < 0.68) {
        const u = smooth((t - 0.42) / 0.26);
        return 1.24 + (0.93 - 1.24) * u;
      }
      if (t < 0.86) {
        const u = smooth((t - 0.68) / 0.18);
        return 0.93 + (1.03 - 0.93) * u;
      }
      if (t < 1) {
        const u = smooth((t - 0.86) / 0.14);
        return 1.03 + (1.0 - 1.03) * u;
      }
      return 1.0;
    };

    const startStickerBounceIn = useCallback(
      (
        stickerCtx: CanvasRenderingContext2D,
        record: PlacedStickerRecord,
        savedPatch: ImageData,
        bx: number,
        by: number
      ) => {
        const bw = savedPatch.width;
        const bh = savedPatch.height;
        if (bw <= 0 || bh <= 0) return;

        // Render the newly stamped sticker once at crisp 1:1 scale onto a mini sprite canvas
        const sprite = document.createElement('canvas');
        sprite.width = bw;
        sprite.height = bh;
        const spriteCtx = sprite.getContext('2d');
        if (!spriteCtx) return;

        drawStickerOrWaxStamp(spriteCtx, {
          placement: {
            ...record.placement,
            cx: record.placement.cx - bx,
            cy: record.placement.cy - by,
          },
          mode: record.mode,
          crayon: record.crayon,
          pressure: record.pressure,
          crayonSettings: record.crayonSettings,
          dieCutBorder: record.dieCutBorder,
          paperBlend: record.paperBlend,
          waxStyle: record.waxStyle,
          colorwayId: record.colorwayId,
          customItem: record.customItem,
          deterministicSeed: record.deterministicSeed,
        });

        const commitFinal = () => {
          stickerCtx.putImageData(savedPatch, bx, by);
          stickerCtx.drawImage(sprite, bx, by);
        };
        stickerBounceCommitRef.current = commitFinal;

        const durationMs = 440;
        const startMs = performance.now();
        const cx = record.placement.cx;
        const cy = record.placement.cy;

        const step = (now: number) => {
          const t = Math.min(1, (now - startMs) / durationMs);
          if (t >= 1) {
            stickerBounceRafRef.current = null;
            stickerBounceCommitRef.current = null;
            commitFinal();
            return;
          }

          const scale = evaluateStickerBounceScale(t);
          const lift = Math.max(0, scale - 0.85) * 18;
          stickerCtx.putImageData(savedPatch, bx, by);
          stickerCtx.save();
          // Subtle paper-press ripple ring during initial pop impact
          if (t < 0.62) {
            const rt = t / 0.62;
            const ringR = record.placement.radius * (0.48 + rt * 0.72);
            stickerCtx.beginPath();
            stickerCtx.arc(cx, cy, ringR, 0, Math.PI * 2);
            stickerCtx.strokeStyle =
              record.mode === 'wax-stamp' ? record.crayon.hex : '#FFFFFF';
            stickerCtx.globalAlpha = (1 - rt) * 0.55;
            stickerCtx.lineWidth = Math.max(1.5, (1 - rt) * 5);
            stickerCtx.stroke();
            stickerCtx.globalAlpha = 1;
          }
          // Soft elevation shadow while sticker pops above the textured paper
          stickerCtx.shadowColor = `rgba(28, 18, 8, ${(0.22 * (1 - t * 0.85)).toFixed(3)})`;
          stickerCtx.shadowBlur = Math.max(1, lift * 0.85);
          stickerCtx.shadowOffsetY = lift * 0.45;
          stickerCtx.translate(cx, cy);
          stickerCtx.scale(scale, scale);
          stickerCtx.drawImage(sprite, -(cx - bx), -(cy - by));
          stickerCtx.restore();

          stickerBounceRafRef.current = window.requestAnimationFrame(step);
        };

        stickerBounceRafRef.current = window.requestAnimationFrame(step);
      },
      []
    );

    const captureStickerBouncePatch = useCallback(
      (stickerCtx: CanvasRenderingContext2D, cx: number, cy: number, radius: number) => {
        cancelActiveStickerBounce(true);
        const pad = Math.ceil(radius * 1.48 + 26);
        const bx = Math.max(0, Math.floor(cx - pad));
        const by = Math.max(0, Math.floor(cy - pad));
        const maxX = Math.min(canvasW, Math.ceil(cx + pad));
        const maxY = Math.min(canvasH, Math.ceil(cy + pad));
        const bw = Math.max(1, maxX - bx);
        const bh = Math.max(1, maxY - by);
        return {
          bx,
          by,
          savedPatch: stickerCtx.getImageData(bx, by, bw, bh),
        };
      },
      [cancelActiveStickerBounce, canvasW, canvasH]
    );

    const notifyPlacedStickerState = useCallback(
      (
        nextSelected: PlacedStickerRecord | null,
        nextCount: number,
        nextSelectMode: boolean
      ) => {
        if (!onPlacedStickerStateChange) return;
        const item = nextSelected
          ? nextSelected.customItem ??
            getStickerStampById(nextSelected.placement.itemId)
          : null;
        onPlacedStickerStateChange({
          count: nextCount,
          selectMode: nextSelectMode,
          selectedId: nextSelected?.id ?? null,
          selectedName: item?.name ?? null,
          selectedRotationDeg: nextSelected
            ? Math.round(nextSelected.placement.rotationDeg)
            : 0,
          selectedMode: nextSelected?.mode ?? null,
        });
      },
      [onPlacedStickerStateChange]
    );

    const setStickerSelectMode = useCallback(
      (enabled: boolean) => {
        stickerSelectModeRef.current = enabled;
        setStickerSelectModeState(enabled);
        const sel = selectedStickerIdRef.current
          ? placedStickersRef.current.find(
              (s) => s.id === selectedStickerIdRef.current
            ) ?? null
          : null;
        notifyPlacedStickerState(sel, placedStickersRef.current.length, enabled);
      },
      [notifyPlacedStickerState]
    );

    const getCombinedWaxCanvas = useCallback((): HTMLCanvasElement | null => {
      const waxCanvas = waxCanvasRef.current;
      const stickerCanvas = stickerLayerCanvasRef.current;
      const coloringCanvas = coloringLineCanvasRef.current;
      if (!waxCanvas) return null;
      const hasStickers = Boolean(
        stickerCanvas && placedStickersRef.current.length > 0
      );
      const hasColoringLines = Boolean(
        coloringCanvas && hasColoringLinesRef.current
      );
      if (!hasStickers && !hasColoringLines) {
        return waxCanvas;
      }
      let combined = combinedWaxCanvasRef.current;
      if (
        !combined ||
        combined.width !== canvasW ||
        combined.height !== canvasH
      ) {
        combined = document.createElement('canvas');
        combined.width = canvasW;
        combined.height = canvasH;
        combinedWaxCanvasRef.current = combined;
      }
      const ctx = combined.getContext('2d', {willReadFrequently: true});
      if (!ctx) return waxCanvas;
      ctx.clearRect(0, 0, canvasW, canvasH);
      ctx.drawImage(waxCanvas, 0, 0);
      if (hasStickers && stickerCanvas) {
        ctx.drawImage(stickerCanvas, 0, 0);
      }
      if (hasColoringLines && coloringCanvas) {
        ctx.save();
        ctx.globalAlpha = coloringPageConfig.lineOpacity;
        ctx.drawImage(coloringCanvas, 0, 0);
        ctx.restore();
      }
      return combined;
    }, [coloringPageConfig.lineOpacity, canvasW, canvasH]);

    const rebuildOtherStickersCache = useCallback((excludeId: string | null) => {
      let cache = otherStickersCacheRef.current;
      if (
        !cache ||
        cache.width !== canvasW ||
        cache.height !== canvasH
      ) {
        cache = document.createElement('canvas');
        cache.width = canvasW;
        cache.height = canvasH;
        otherStickersCacheRef.current = cache;
      }
      const ctx = cache.getContext('2d', {willReadFrequently: true});
      if (!ctx) return;
      ctx.clearRect(0, 0, canvasW, canvasH);
      for (const s of placedStickersRef.current) {
        if (s.id === excludeId) continue;
        drawStickerOrWaxStamp(ctx, {
          placement: s.placement,
          mode: s.mode,
          crayon: s.crayon,
          pressure: s.pressure,
          crayonSettings: s.crayonSettings,
          dieCutBorder: s.dieCutBorder,
          paperBlend: s.paperBlend,
          waxStyle: s.waxStyle,
          colorwayId: s.colorwayId,
          customItem: s.customItem,
          deterministicSeed: s.deterministicSeed,
        });
      }
    }, [canvasW, canvasH]);

    const redrawStickerLayer = useCallback(
      (options?: {useCacheForId?: string | null}) => {
        cancelActiveStickerBounce(false);
        const canvas = stickerLayerCanvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d', {willReadFrequently: true});
        if (!ctx) return;
        ctx.clearRect(0, 0, canvasW, canvasH);
        const list = placedStickersRef.current;
        if (list.length === 0) return;

        const cacheId = options?.useCacheForId ?? null;
        if (cacheId && otherStickersCacheRef.current) {
          ctx.drawImage(otherStickersCacheRef.current, 0, 0);
          const target = list.find((s) => s.id === cacheId);
          if (target) {
            drawStickerOrWaxStamp(ctx, {
              placement: target.placement,
              mode: target.mode,
              crayon: target.crayon,
              pressure: target.pressure,
              crayonSettings: target.crayonSettings,
              dieCutBorder: target.dieCutBorder,
              paperBlend: target.paperBlend,
              waxStyle: target.waxStyle,
              colorwayId: target.colorwayId,
              customItem: target.customItem,
              deterministicSeed: target.deterministicSeed,
            });
          }
          return;
        }

        for (const s of list) {
          drawStickerOrWaxStamp(ctx, {
            placement: s.placement,
            mode: s.mode,
            crayon: s.crayon,
            pressure: s.pressure,
            crayonSettings: s.crayonSettings,
            dieCutBorder: s.dieCutBorder,
            paperBlend: s.paperBlend,
            waxStyle: s.waxStyle,
            colorwayId: s.colorwayId,
            customItem: s.customItem,
            deterministicSeed: s.deterministicSeed,
          });
        }
      },
      [cancelActiveStickerBounce, canvasW, canvasH]
    );

    const syncSelectedStickerFromList = useCallback(
      (preferredId: string | null) => {
        const list = placedStickersRef.current;
        const found = preferredId
          ? list.find((s) => s.id === preferredId) ?? null
          : null;
        selectedStickerIdRef.current = found?.id ?? null;
        const cloned = found ? clonePlacedSticker(found) : null;
        setSelectedSticker(cloned);
        setPlacedStickerCount(list.length);
        notifyPlacedStickerState(
          cloned,
          list.length,
          stickerSelectModeRef.current
        );
      },
      [notifyPlacedStickerState]
    );

    const syncStickerSegmentRecord = useCallback((record: PlacedStickerRecord) => {
      const segs = activeSegmentsRef.current;
      for (let i = segs.length - 1; i >= 0; i--) {
        const seg = segs[i];
        if (seg.stickerStamp?.instanceId === record.id) {
          segs[i] = {
            ...seg,
            x0: record.placement.cx,
            y0: record.placement.cy,
            x1: record.placement.cx,
            y1: record.placement.cy,
            stickerStamp: {
              ...seg.stickerStamp,
              placement: {...record.placement},
            },
          };
          break;
        }
      }
    }, []);

    const hitTestPlacedSticker = useCallback(
      (cx: number, cy: number): PlacedStickerRecord | null => {
        const list = placedStickersRef.current;
        for (let i = list.length - 1; i >= 0; i--) {
          const s = list[i];
          const dx = cx - s.placement.cx;
          const dy = cy - s.placement.cy;
          if (Math.hypot(dx, dy) <= Math.max(42, s.placement.radius * 0.96)) {
            return s;
          }
        }
        return null;
      },
      []
    );

    const renderThumbnailFromCanvases = useCallback(() => {
      const washCanvas = washCanvasRef.current;
      const combinedWax = getCombinedWaxCanvas();
      const crumbsCanvas = crumbsCanvasRef.current;
      if (!combinedWax) return '';
      const thumb = document.createElement('canvas');
      thumb.width = 160;
      thumb.height = 112;
      const ctx = thumb.getContext('2d');
      if (!ctx) return '';
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'medium';
      if (washCanvas) {
        ctx.drawImage(washCanvas, 0, 0, thumb.width, thumb.height);
      }
      ctx.drawImage(combinedWax, 0, 0, thumb.width, thumb.height);
      if (crumbsCanvas) {
        ctx.drawImage(crumbsCanvas, 0, 0, thumb.width, thumb.height);
      }
      return thumb.toDataURL('image/png');
    }, [getCombinedWaxCanvas]);

    const pushSnapshot = useCallback(() => {
      const washCanvas = washCanvasRef.current;
      const waxCanvas = waxCanvasRef.current;
      const crumbsCanvas = crumbsCanvasRef.current;
      if (!waxCanvas || !washCanvas || !crumbsCanvas) return;
      const washCtx = washCanvas.getContext('2d', {willReadFrequently: true});
      const waxCtx = waxCanvas.getContext('2d', {willReadFrequently: true});
      const crumbsCtx = crumbsCanvas.getContext('2d', {willReadFrequently: true});
      if (!waxCtx || !washCtx || !crumbsCtx) return;

      const washImageData = washCtx.getImageData(0, 0, canvasW, canvasH);
      const waxImageData = waxCtx.getImageData(0, 0, canvasW, canvasH);
      const crumbsImageData = crumbsCtx.getImageData(
        0,
        0,
        canvasW,
        canvasH
      );
      const nextHistory = historyRef.current.slice(0, historyIndexRef.current + 1);
      nextHistory.push({
        waxImageData,
        washImageData,
        crumbsImageData,
        segments: activeSegmentsRef.current.slice(),
        crumbsClearedBeforeSeg: crumbsClearedBeforeSegRef.current,
        hasCrumbs: hasCrumbsRef.current,
        baseWaxImageData: baseWaxImageDataRef.current,
        baseWashImageData: baseWashImageDataRef.current,
        placedStickers: placedStickersRef.current.map(clonePlacedSticker),
      });
      if (nextHistory.length > MAX_HISTORY) {
        nextHistory.shift();
      }
      historyRef.current = nextHistory;
      historyIndexRef.current = nextHistory.length - 1;
      syncHistoryState();
      onFrameMutated?.(renderThumbnailFromCanvases());
    }, [canvasW, canvasH, onFrameMutated, renderThumbnailFromCanvases, syncHistoryState]);

    const applyStickerTransform = useCallback(
      (
        stickerId: string,
        nextPlacement: Partial<StickerStampPlacement>,
        options?: {useCache?: boolean; commitHistory?: boolean}
      ) => {
        const list = placedStickersRef.current;
        const idx = list.findIndex((s) => s.id === stickerId);
        if (idx === -1) return;
        const current = list[idx];
        const updated: PlacedStickerRecord = {
          ...current,
          placement: {
            ...current.placement,
            ...nextPlacement,
            rotationDeg: normalizeAngleDeg(
              nextPlacement.rotationDeg ?? current.placement.rotationDeg
            ),
          },
        };
        list[idx] = updated;
        syncStickerSegmentRecord(updated);
        redrawStickerLayer(
          options?.useCache ? {useCacheForId: stickerId} : undefined
        );
        const cloned = clonePlacedSticker(updated);
        setSelectedSticker(cloned);
        notifyPlacedStickerState(
          cloned,
          list.length,
          stickerSelectModeRef.current
        );
        if (options?.commitHistory) {
          pushSnapshot();
        }
      },
      [
        notifyPlacedStickerState,
        pushSnapshot,
        redrawStickerLayer,
        syncStickerSegmentRecord,
      ]
    );

    const deleteSelectedStickerInternal = useCallback(() => {
      const targetId = selectedStickerIdRef.current;
      if (!targetId) return;
      const nextList = placedStickersRef.current.filter((s) => s.id !== targetId);
      placedStickersRef.current = nextList;
      activeSegmentsRef.current = activeSegmentsRef.current.filter(
        (seg) => seg.stickerStamp?.instanceId !== targetId
      );
      selectedStickerIdRef.current = null;
      redrawStickerLayer();
      syncSelectedStickerFromList(null);
      crayonAudio.playCartoonPop(0.75);
      pushSnapshot();
    }, [pushSnapshot, redrawStickerLayer, syncSelectedStickerFromList]);

    const stepCrumbsLoop = useCallback(() => {
      const activeCanvas = activeCrumbsCanvasRef.current;
      const settledCanvas = crumbsCanvasRef.current;
      const activeCtx = activeCanvas?.getContext('2d');
      const settledCtx = settledCanvas?.getContext('2d', {
        willReadFrequently: true,
      });

      if (!activeCtx || !settledCtx) {
        rafIdRef.current = null;
        return;
      }

      activeCtx.clearRect(0, 0, canvasW, canvasH);
      const particles = activeCrumbsRef.current;
      const remaining: WaxCrumbParticle[] = [];

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const settledNow = stepWaxCrumbParticle(p);
        const inBounds =
          p.x >= -12 &&
          p.x <= canvasW + 12 &&
          p.y >= -12 &&
          p.y <= canvasH + 12;

        if (!inBounds) continue;

        if (settledNow || p.settled) {
          drawWaxCrumb(settledCtx, p);
          hasCrumbsRef.current = true;
        } else {
          drawWaxCrumb(activeCtx, p);
          remaining.push(p);
        }
      }

      activeCrumbsRef.current = remaining;

      if (remaining.length > 0) {
        rafIdRef.current = window.requestAnimationFrame(stepCrumbsLoop);
      } else {
        rafIdRef.current = null;
        // Keep latest snapshot in sync with newly settled end-of-stroke crumbs
        if (
          !isDrawingRef.current &&
          historyIndexRef.current >= 0 &&
          historyIndexRef.current === historyRef.current.length - 1
        ) {
          const entry = historyRef.current[historyIndexRef.current];
          if (entry) {
            entry.crumbsImageData = settledCtx.getImageData(
              0,
              0,
              canvasW,
              canvasH
            );
            entry.hasCrumbs = hasCrumbsRef.current;
            syncHistoryState();
          }
        }
      }
    }, [canvasW, canvasH, syncHistoryState]);

    const enqueueCrumbs = useCallback(
      (newParticles: WaxCrumbParticle[]) => {
        if (newParticles.length === 0) return;

        // Track crumbs for tray sweep & spill real-time edge flakes gently into collector tray
        const trayBuffer = pendingTrayCrumbsRef.current;
        const spillover: TrayShavingInput[] = [];
        for (let i = 0; i < newParticles.length; i++) {
          const p = newParticles[i];
          const item: TrayShavingInput = {
            kind: p.kind,
            hex: rgbTupleToHex(p.rgb),
            rgb: p.rgb,
            size: Math.max(2.2, Math.min(5.6, p.size * 1.15)),
            crayonName: selectedCrayon.name,
            source: 'canvas',
          };
          if (trayBuffer.length < 140) {
            trayBuffer.push(item);
          } else {
            trayBuffer.shift();
            trayBuffer.push(item);
          }
          crumbSpillCounterRef.current += 1;
          if (
            p.y > canvasH - 88 ||
            crumbSpillCounterRef.current % 7 === 0
          ) {
            spillover.push(item);
          }
        }
        if (spillover.length > 0) {
          onCrumbsCollectedRef.current?.(spillover);
        }

        const reduceMotion =
          typeof window !== 'undefined' &&
          window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        if (reduceMotion) {
          const settledCtx = crumbsCanvasRef.current?.getContext('2d', {
            willReadFrequently: true,
          });
          if (settledCtx) {
            for (const p of newParticles) {
              settleWaxCrumbImmediately(p);
              drawWaxCrumb(settledCtx, p);
              hasCrumbsRef.current = true;
            }
          }
          return;
        }

        const queue = activeCrumbsRef.current;
        for (const p of newParticles) {
          if (queue.length >= MAX_ACTIVE_CRUMBS) {
            const oldest = queue.shift();
            if (oldest) {
              const settledCtx = crumbsCanvasRef.current?.getContext('2d', {
                willReadFrequently: true,
              });
              if (settledCtx) {
                settleWaxCrumbImmediately(oldest);
                drawWaxCrumb(settledCtx, oldest);
                hasCrumbsRef.current = true;
              }
            }
          }
          queue.push(p);
        }

        if (rafIdRef.current === null) {
          rafIdRef.current = window.requestAnimationFrame(stepCrumbsLoop);
        }
      },
      [selectedCrayon.name, stepCrumbsLoop]
    );

    // Initialize blank snapshot on first mount
    useEffect(() => {
      const washCanvas = washCanvasRef.current;
      const waxCanvas = waxCanvasRef.current;
      const crumbsCanvas = crumbsCanvasRef.current;
      if (!waxCanvas || !washCanvas || !crumbsCanvas) return;
      const washCtx = washCanvas.getContext('2d', {willReadFrequently: true});
      const waxCtx = waxCanvas.getContext('2d', {willReadFrequently: true});
      const crumbsCtx = crumbsCanvas.getContext('2d', {willReadFrequently: true});
      if (!waxCtx || !washCtx || !crumbsCtx) return;

      if (historyRef.current.length === 0) {
        const blankWash = washCtx.getImageData(0, 0, canvasW, canvasH);
        const blankWax = waxCtx.getImageData(0, 0, canvasW, canvasH);
        const blankCrumbs = crumbsCtx.getImageData(
          0,
          0,
          canvasW,
          canvasH
        );
        historyRef.current = [
          {
            waxImageData: blankWax,
            washImageData: blankWash,
            crumbsImageData: blankCrumbs,
            segments: [],
            crumbsClearedBeforeSeg: 0,
            hasCrumbs: false,
            baseWaxImageData: null,
            baseWashImageData: null,
            placedStickers: [],
          },
        ];
        historyIndexRef.current = 0;
        syncHistoryState();
      }
    }, [syncHistoryState]);

    useEffect(() => {
      return () => {
        if (rafIdRef.current !== null) {
          window.cancelAnimationFrame(rafIdRef.current);
        }
      };
    }, []);

    // Deselect active placed sticker when switching into Fill Bucket or Watercolor mode
    const prevFillEnabledRef = useRef(fillBucketConfig.enabled);
    const prevWashEnabledRef = useRef(watercolorConfig.enabled);
    useEffect(() => {
      if (
        (!prevFillEnabledRef.current && fillBucketConfig.enabled) ||
        (!prevWashEnabledRef.current && watercolorConfig.enabled)
      ) {
        if (stickerSelectModeRef.current) {
          setStickerSelectMode(false);
        }
        if (selectedStickerIdRef.current) {
          syncSelectedStickerFromList(null);
        }
      }
      prevFillEnabledRef.current = fillBucketConfig.enabled;
      prevWashEnabledRef.current = watercolorConfig.enabled;
    }, [
      fillBucketConfig.enabled,
      setStickerSelectMode,
      syncSelectedStickerFromList,
      watercolorConfig.enabled,
    ]);

    // Keyboard controls for active placed sticker (Enter commit, Esc deselect, Del remove)
    useEffect(() => {
      if (!selectedSticker && !stickerSelectMode) return;
      const onKeyDown = (e: KeyboardEvent) => {
        const tag = (e.target as HTMLElement | null)?.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
        if (e.key === 'Escape') {
          e.preventDefault();
          if (selectedStickerIdRef.current) {
            syncSelectedStickerFromList(null);
          } else if (stickerSelectModeRef.current) {
            setStickerSelectMode(false);
          }
        } else if (e.key === 'Enter' && selectedStickerIdRef.current) {
          e.preventDefault();
          syncSelectedStickerFromList(null);
        } else if (
          (e.key === 'Delete' || e.key === 'Backspace') &&
          selectedStickerIdRef.current
        ) {
          e.preventDefault();
          deleteSelectedStickerInternal();
        }
      };
      window.addEventListener('keydown', onKeyDown);
      return () => window.removeEventListener('keydown', onKeyDown);
    }, [
      deleteSelectedStickerInternal,
      selectedSticker,
      setStickerSelectMode,
      stickerSelectMode,
      syncSelectedStickerFromList,
    ]);

    // Render underlying textured paper stock, optional gradient backdrop, & 3D relief lighting map
    useEffect(() => {
      const paperCanvas = paperCanvasRef.current;
      if (paperCanvas) {
        if (paperCanvas.width !== canvasW || paperCanvas.height !== canvasH) {
          paperCanvas.width = canvasW;
          paperCanvas.height = canvasH;
        }
        renderPaperBackground(paperCanvas, paperStock, paperDeepRelief);
        renderPaperGradientOverlay(paperCanvas, canvasSettings.paperGradient);
      }
      const reliefCanvas = reliefCanvasRef.current;
      if (paperDeepRelief && reliefCanvas) {
        if (reliefCanvas.width !== canvasW || reliefCanvas.height !== canvasH) {
          reliefCanvas.width = canvasW;
          reliefCanvas.height = canvasH;
        }
        renderPaperReliefOverlay(reliefCanvas);
      }
    }, [paperStock, paperDeepRelief, canvasSettings.paperGradient, canvasW, canvasH]);

    // Preserve and resize all canvas layers smoothly whenever canvas resolution changes
    useLayoutEffect(() => {
      const prev = appliedDimsRef.current;
      if (prev.w === canvasW && prev.h === canvasH) return;

      const prevW = prev.w;
      const prevH = prev.h;
      const mode = resizeModeRef.current;

      const paperCanvas = paperCanvasRef.current;
      const onionCanvas = onionCanvasRef.current;
      const washCanvas = washCanvasRef.current;
      const waxCanvas = waxCanvasRef.current;
      const stickerCanvas = stickerLayerCanvasRef.current;
      const reliefCanvas = reliefCanvasRef.current;
      const coloringCanvas = coloringLineCanvasRef.current;
      const crumbsCanvas = crumbsCanvasRef.current;
      const activeCrumbsCanvas = activeCrumbsCanvasRef.current;

      if (!waxCanvas || !washCanvas || !crumbsCanvas) {
        appliedDimsRef.current = {w: canvasW, h: canvasH};
        return;
      }

      // Settle airborne crumbs before capturing snapshot
      if (activeCrumbsRef.current.length > 0) {
        const crumbsCtxPre = crumbsCanvas.getContext('2d', {willReadFrequently: true});
        if (crumbsCtxPre) {
          for (const p of activeCrumbsRef.current) {
            settleWaxCrumbImmediately(p);
            drawWaxCrumb(crumbsCtxPre, p);
            hasCrumbsRef.current = true;
          }
        }
      }
      if (rafIdRef.current !== null) {
        window.cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
      activeCrumbsRef.current = [];
      cancelActiveStickerBounce(true);

      const snapshotCanvas = (src: HTMLCanvasElement | null): HTMLCanvasElement | null => {
        if (!src || src.width === 0 || src.height === 0) return null;
        const copy = document.createElement('canvas');
        copy.width = src.width;
        copy.height = src.height;
        const cctx = copy.getContext('2d');
        if (!cctx) return null;
        cctx.drawImage(src, 0, 0);
        return copy;
      };

      const washSnap = snapshotCanvas(washCanvas);
      const waxSnap = snapshotCanvas(waxCanvas);
      const crumbsSnap = snapshotCanvas(crumbsCanvas);
      const coloringSnap = hasColoringLinesRef.current
        ? snapshotCanvas(coloringCanvas)
        : null;

      // Resize every layer buffer cleanly
      const allLayers = [
        paperCanvas,
        onionCanvas,
        washCanvas,
        waxCanvas,
        stickerCanvas,
        reliefCanvas,
        coloringCanvas,
        crumbsCanvas,
        activeCrumbsCanvas,
      ];
      for (const layer of allLayers) {
        if (layer) {
          layer.width = canvasW;
          layer.height = canvasH;
        }
      }

      // Reset offscreen caches so they recreate at the new dimensions
      combinedWaxCanvasRef.current = null;
      otherStickersCacheRef.current = null;
      backdropCanvasRef.current = null;
      backdropCacheKeyRef.current = '';
      recordScratchCanvasRef.current = null;
      combinedMaskBufferRef.current = null;
      activeRegionMaskRef.current = null;

      // Compute transform for existing artwork
      const drawScale =
        mode === 'scale'
          ? Math.min(canvasW / Math.max(1, prevW), canvasH / Math.max(1, prevH))
          : 1;
      const drawW = prevW * drawScale;
      const drawH = prevH * drawScale;
      const offsetX = (canvasW - drawW) / 2;
      const offsetY = (canvasH - drawH) / 2;

      const drawSnapshot = (
        snap: HTMLCanvasElement | null,
        target: HTMLCanvasElement | null
      ) => {
        if (!snap || !target) return;
        const tctx = target.getContext('2d', {willReadFrequently: true});
        if (!tctx) return;
        tctx.clearRect(0, 0, canvasW, canvasH);
        tctx.save();
        tctx.imageSmoothingEnabled = true;
        tctx.imageSmoothingQuality = 'high';
        tctx.drawImage(snap, offsetX, offsetY, drawW, drawH);
        tctx.restore();
      };

      drawSnapshot(washSnap, washCanvas);
      drawSnapshot(waxSnap, waxCanvas);
      drawSnapshot(crumbsSnap, crumbsCanvas);

      if (coloringSnap && coloringCanvas) {
        drawSnapshot(coloringSnap, coloringCanvas);
        const lctx = coloringCanvas.getContext('2d', {willReadFrequently: true});
        if (lctx) {
          coloringLineImgDataRef.current = lctx.getImageData(
            0,
            0,
            canvasW,
            canvasH
          ).data;
        }
      } else {
        coloringLineImgDataRef.current = null;
      }

      // Transform non-destructive placed stickers to match the resized canvas
      if (placedStickersRef.current.length > 0) {
        placedStickersRef.current = placedStickersRef.current.map((s) => ({
          ...s,
          placement: {
            ...s.placement,
            cx: offsetX + s.placement.cx * drawScale,
            cy: offsetY + s.placement.cy * drawScale,
            radius: Math.max(16, Math.round(s.placement.radius * drawScale)),
          },
        }));
      }
      redrawStickerLayer();
      syncSelectedStickerFromList(selectedStickerIdRef.current);

      // Keep paper background & relief map painted synchronously with zero flash
      if (paperCanvas) {
        renderPaperBackground(paperCanvas, paperStock, paperDeepRelief);
        renderPaperGradientOverlay(paperCanvas, canvasSettings.paperGradient);
      }
      if (paperDeepRelief && reliefCanvas) {
        renderPaperReliefOverlay(reliefCanvas);
      }

      // Bake resized pixel layers as new base so video export & undo stay consistent
      const washCtx = washCanvas.getContext('2d', {willReadFrequently: true});
      const waxCtx = waxCanvas.getContext('2d', {willReadFrequently: true});
      const crumbsCtx = crumbsCanvas.getContext('2d', {willReadFrequently: true});
      if (waxCtx && washCtx && crumbsCtx) {
        const nextWax = waxCtx.getImageData(0, 0, canvasW, canvasH);
        const nextWash = washCtx.getImageData(0, 0, canvasW, canvasH);
        const nextCrumbs = crumbsCtx.getImageData(0, 0, canvasW, canvasH);
        const hadPreviousArtwork =
          activeSegmentsRef.current.length > 0 ||
          baseWaxImageDataRef.current !== null ||
          baseWashImageDataRef.current !== null;

        baseWaxImageDataRef.current = hadPreviousArtwork ? nextWax : null;
        baseWashImageDataRef.current = hasWashRef.current ? nextWash : null;

        // Keep sticker segments synced for video replay without duplicating baked wax
        activeSegmentsRef.current = activeSegmentsRef.current
          .filter((seg) => Boolean(seg.stickerStamp))
          .map((seg) => {
            if (!seg.stickerStamp) return seg;
            const matched = placedStickersRef.current.find(
              (ps) => ps.id === seg.stickerStamp?.instanceId
            );
            if (!matched) return seg;
            return {
              ...seg,
              x0: matched.placement.cx,
              y0: matched.placement.cy,
              x1: matched.placement.cx,
              y1: matched.placement.cy,
              stickerStamp: {
                ...seg.stickerStamp,
                placement: {...matched.placement},
              },
            };
          });
        crumbsClearedBeforeSegRef.current = 0;

        historyRef.current = [
          {
            waxImageData: nextWax,
            washImageData: nextWash,
            crumbsImageData: nextCrumbs,
            segments: activeSegmentsRef.current.slice(),
            crumbsClearedBeforeSeg: 0,
            hasCrumbs: hasCrumbsRef.current,
            baseWaxImageData: baseWaxImageDataRef.current,
            baseWashImageData: baseWashImageDataRef.current,
            placedStickers: placedStickersRef.current.map(clonePlacedSticker),
          },
        ];
        historyIndexRef.current = 0;
        syncHistoryState();
        onFrameMutated?.(renderThumbnailFromCanvases());
      }

      appliedDimsRef.current = {w: canvasW, h: canvasH};
    }, [
      canvasW,
      canvasH,
      cancelActiveStickerBounce,
      canvasSettings.paperGradient,
      onFrameMutated,
      paperDeepRelief,
      paperStock,
      redrawStickerLayer,
      renderThumbnailFromCanvases,
      syncHistoryState,
      syncSelectedStickerFromList,
    ]);

    // Render onion skin overlay for animation frame authoring
    useEffect(() => {
      const onionCanvas = onionCanvasRef.current;
      if (!onionCanvas) return;
      const ctx = onionCanvas.getContext('2d');
      if (!ctx) return;
      ctx.clearRect(0, 0, canvasW, canvasH);
      if (!onionSkinPrev && !onionSkinNext) return;

      const paintTintedLayer = (
        imgData: ImageData,
        tintColor: string,
        alpha: number
      ) => {
        const srcCanvas = document.createElement('canvas');
        srcCanvas.width = imgData.width;
        srcCanvas.height = imgData.height;
        const srcCtx = srcCanvas.getContext('2d');
        if (!srcCtx) return;
        srcCtx.putImageData(imgData, 0, 0);

        const tintCanvas = document.createElement('canvas');
        tintCanvas.width = canvasW;
        tintCanvas.height = canvasH;
        const tintCtx = tintCanvas.getContext('2d');
        if (!tintCtx) return;
        tintCtx.drawImage(srcCanvas, 0, 0, canvasW, canvasH);
        tintCtx.globalCompositeOperation = 'source-in';
        tintCtx.fillStyle = tintColor;
        tintCtx.fillRect(0, 0, canvasW, canvasH);

        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.drawImage(tintCanvas, 0, 0);
        ctx.restore();
      };

      if (onionSkinPrev) {
        paintTintedLayer(onionSkinPrev, '#DC2626', 0.24);
      }
      if (onionSkinNext) {
        paintTintedLayer(onionSkinNext, '#2563EB', 0.17);
      }
    }, [onionSkinPrev, onionSkinNext, canvasW, canvasH]);

    useImperativeHandle(
      ref,
      () => ({
        undo: () => {
          if (historyIndexRef.current <= 0) return;
          const washCanvas = washCanvasRef.current;
          const waxCanvas = waxCanvasRef.current;
          const crumbsCanvas = crumbsCanvasRef.current;
          const washCtx = washCanvas?.getContext('2d', {willReadFrequently: true});
          const waxCtx = waxCanvas?.getContext('2d', {willReadFrequently: true});
          const crumbsCtx = crumbsCanvas?.getContext('2d', {
            willReadFrequently: true,
          });
          if (!waxCtx || !washCtx || !crumbsCtx) return;
          stopCrumbAnimation();
          historyIndexRef.current -= 1;
          const entry = historyRef.current[historyIndexRef.current];
          putImageDataSafe(washCtx, entry.washImageData, canvasW, canvasH);
          putImageDataSafe(waxCtx, entry.waxImageData, canvasW, canvasH);
          putImageDataSafe(crumbsCtx, entry.crumbsImageData, canvasW, canvasH);
          activeSegmentsRef.current = entry.segments.slice();
          crumbsClearedBeforeSegRef.current = entry.crumbsClearedBeforeSeg;
          hasCrumbsRef.current = entry.hasCrumbs;
          hasWashRef.current =
            entry.segments.some((s) => Boolean(s.wash)) ||
            entry.baseWashImageData !== null;
          baseWaxImageDataRef.current = entry.baseWaxImageData;
          baseWashImageDataRef.current = entry.baseWashImageData;
          placedStickersRef.current = (entry.placedStickers ?? []).map(
            clonePlacedSticker
          );
          redrawStickerLayer();
          syncSelectedStickerFromList(selectedStickerIdRef.current);
          syncHistoryState();
          crayonAudio.playCartoonSlideWhistle('down');
          onFrameMutated?.(renderThumbnailFromCanvases());
        },
        redo: () => {
          if (historyIndexRef.current >= historyRef.current.length - 1) return;
          const washCanvas = washCanvasRef.current;
          const waxCanvas = waxCanvasRef.current;
          const crumbsCanvas = crumbsCanvasRef.current;
          const washCtx = washCanvas?.getContext('2d', {willReadFrequently: true});
          const waxCtx = waxCanvas?.getContext('2d', {willReadFrequently: true});
          const crumbsCtx = crumbsCanvas?.getContext('2d', {
            willReadFrequently: true,
          });
          if (!waxCtx || !washCtx || !crumbsCtx) return;
          stopCrumbAnimation();
          historyIndexRef.current += 1;
          const entry = historyRef.current[historyIndexRef.current];
          putImageDataSafe(washCtx, entry.washImageData, canvasW, canvasH);
          putImageDataSafe(waxCtx, entry.waxImageData, canvasW, canvasH);
          putImageDataSafe(crumbsCtx, entry.crumbsImageData, canvasW, canvasH);
          activeSegmentsRef.current = entry.segments.slice();
          crumbsClearedBeforeSegRef.current = entry.crumbsClearedBeforeSeg;
          hasCrumbsRef.current = entry.hasCrumbs;
          hasWashRef.current =
            entry.segments.some((s) => Boolean(s.wash)) ||
            entry.baseWashImageData !== null;
          baseWaxImageDataRef.current = entry.baseWaxImageData;
          baseWashImageDataRef.current = entry.baseWashImageData;
          placedStickersRef.current = (entry.placedStickers ?? []).map(
            clonePlacedSticker
          );
          redrawStickerLayer();
          syncSelectedStickerFromList(selectedStickerIdRef.current);
          syncHistoryState();
          crayonAudio.playCartoonSlideWhistle('up');
          onFrameMutated?.(renderThumbnailFromCanvases());
        },
        clear: () => {
          const washCanvas = washCanvasRef.current;
          const waxCanvas = waxCanvasRef.current;
          const crumbsCanvas = crumbsCanvasRef.current;
          const washCtx = washCanvas?.getContext('2d', {willReadFrequently: true});
          const waxCtx = waxCanvas?.getContext('2d', {willReadFrequently: true});
          const crumbsCtx = crumbsCanvas?.getContext('2d', {
            willReadFrequently: true,
          });
          if (!waxCtx || !washCtx || !crumbsCtx) return;
          stopCrumbAnimation();
          washCtx.clearRect(0, 0, canvasW, canvasH);
          waxCtx.clearRect(0, 0, canvasW, canvasH);
          crumbsCtx.clearRect(0, 0, canvasW, canvasH);
          placedStickersRef.current = [];
          redrawStickerLayer();
          stickerSelectModeRef.current = false;
          setStickerSelectModeState(false);
          syncSelectedStickerFromList(null);
          activeSegmentsRef.current = [];
          crumbsClearedBeforeSegRef.current = 0;
          hasCrumbsRef.current = false;
          pendingTrayCrumbsRef.current = [];
          hasWashRef.current = false;
          baseWaxImageDataRef.current = null;
          baseWashImageDataRef.current = null;
          crayonAudio.playCartoonWhoosh();
          pushSnapshot();
        },
        clearWash: () => {
          const washCanvas = washCanvasRef.current;
          const washCtx = washCanvas?.getContext('2d', {willReadFrequently: true});
          if (!washCtx) return;
          washCtx.clearRect(0, 0, canvasW, canvasH);
          activeSegmentsRef.current = activeSegmentsRef.current.filter((s) => !s.wash);
          hasWashRef.current = false;
          baseWashImageDataRef.current = null;
          pushSnapshot();
        },
        brushCrumbs: () => {
          const crumbsCanvas = crumbsCanvasRef.current;
          const crumbsCtx = crumbsCanvas?.getContext('2d', {
            willReadFrequently: true,
          });
          if (!crumbsCtx) return;
          const flushed = pendingTrayCrumbsRef.current.splice(0);
          if (flushed.length > 0) {
            onCrumbsCollectedRef.current?.(flushed.slice(0, 64));
          } else if (hasCrumbsRef.current) {
            onCrumbsCollectedRef.current?.(
              Array.from({length: 8}, (_, i) => ({
                kind: i % 3 === 0 ? 'flake' : 'crumb',
                hex: selectedCrayon.hex,
                rgb: selectedCrayon.rgb,
                size: 3.1,
                crayonName: selectedCrayon.name,
                source: 'brush' as const,
              }))
            );
          }
          stopCrumbAnimation();
          crumbsCtx.clearRect(0, 0, canvasW, canvasH);
          crumbsClearedBeforeSegRef.current = activeSegmentsRef.current.length;
          hasCrumbsRef.current = false;
          pushSnapshot();
        },
        transformCanvas: (action: CanvasTransformAction) => {
          if (isPlayingAnimation) return;
          const washCanvas = washCanvasRef.current;
          const waxCanvas = waxCanvasRef.current;
          const crumbsCanvas = crumbsCanvasRef.current;
          const coloringCanvas = coloringLineCanvasRef.current;
          const washCtx = washCanvas?.getContext('2d', {willReadFrequently: true});
          const waxCtx = waxCanvas?.getContext('2d', {willReadFrequently: true});
          const crumbsCtx = crumbsCanvas?.getContext('2d', {
            willReadFrequently: true,
          });
          if (!waxCtx || !washCtx || !crumbsCtx) return;

          if (activeCrumbsRef.current.length > 0) {
            for (const p of activeCrumbsRef.current) {
              settleWaxCrumbImmediately(p);
              drawWaxCrumb(crumbsCtx, p);
              hasCrumbsRef.current = true;
            }
          }
          stopCrumbAnimation();

          const applyTransformToSource = (
            src: HTMLCanvasElement,
            dstCtx: CanvasRenderingContext2D
          ) => {
            dstCtx.save();
            dstCtx.clearRect(0, 0, canvasW, canvasH);
            if (action === 'flip-h') {
              dstCtx.translate(canvasW, 0);
              dstCtx.scale(-1, 1);
              dstCtx.drawImage(src, 0, 0);
            } else if (action === 'flip-v') {
              dstCtx.translate(0, canvasH);
              dstCtx.scale(1, -1);
              dstCtx.drawImage(src, 0, 0);
            } else if (action === 'rotate-180') {
              dstCtx.translate(canvasW, canvasH);
              dstCtx.rotate(Math.PI);
              dstCtx.drawImage(src, 0, 0);
            } else {
              const fitScale = Math.min(
                canvasW / canvasH,
                canvasH / canvasW
              );
              dstCtx.translate(canvasW / 2, canvasH / 2);
              dstCtx.rotate(
                action === 'rotate-90-cw' ? Math.PI / 2 : -Math.PI / 2
              );
              dstCtx.scale(fitScale, fitScale);
              dstCtx.drawImage(src, -canvasW / 2, -canvasH / 2);
            }
            dstCtx.restore();
          };

          const transformCanvasInPlace = (ctx: CanvasRenderingContext2D) => {
            const snap = document.createElement('canvas');
            snap.width = canvasW;
            snap.height = canvasH;
            const snapCtx = snap.getContext('2d');
            if (!snapCtx) return;
            snapCtx.drawImage(ctx.canvas, 0, 0);
            applyTransformToSource(snap, ctx);
          };

          const transformImageData = (
            imgData: ImageData | null
          ): ImageData | null => {
            if (!imgData) return null;
            const src = document.createElement('canvas');
            src.width = canvasW;
            src.height = canvasH;
            const srcCtx = src.getContext('2d');
            const dst = document.createElement('canvas');
            dst.width = canvasW;
            dst.height = canvasH;
            const dstCtx = dst.getContext('2d', {willReadFrequently: true});
            if (!srcCtx || !dstCtx) return null;
            srcCtx.putImageData(imgData, 0, 0);
            applyTransformToSource(src, dstCtx);
            return dstCtx.getImageData(0, 0, canvasW, canvasH);
          };

          const transformPt = (x: number, y: number) => {
            if (action === 'flip-h') return {x: canvasW - x, y};
            if (action === 'flip-v') return {x, y: canvasH - y};
            if (action === 'rotate-180') {
              return {x: canvasW - x, y: canvasH - y};
            }
            const fitScale = Math.min(
              canvasW / canvasH,
              canvasH / canvasW
            );
            const dx = x - canvasW / 2;
            const dy = y - canvasH / 2;
            if (action === 'rotate-90-cw') {
              return {
                x: canvasW / 2 - dy * fitScale,
                y: canvasH / 2 + dx * fitScale,
              };
            }
            return {
              x: canvasW / 2 + dy * fitScale,
              y: canvasH / 2 - dx * fitScale,
            };
          };

          transformCanvasInPlace(washCtx);
          transformCanvasInPlace(waxCtx);
          transformCanvasInPlace(crumbsCtx);

          if (hasColoringLinesRef.current && coloringCanvas) {
            const cCtx = coloringCanvas.getContext('2d', {
              willReadFrequently: true,
            });
            if (cCtx) {
              transformCanvasInPlace(cCtx);
              coloringLineImgDataRef.current = cCtx.getImageData(
                0,
                0,
                canvasW,
                canvasH
              ).data;
            }
          }

          const fitScale = Math.min(
            canvasW / canvasH,
            canvasH / canvasW
          );
          placedStickersRef.current = placedStickersRef.current.map((s) => {
            const nextPt = transformPt(s.placement.cx, s.placement.cy);
            let nextRot = s.placement.rotationDeg;
            let nextFlipX = s.placement.flipX;
            let nextRadius = s.placement.radius;
            if (action === 'flip-h') {
              nextFlipX = !nextFlipX;
              nextRot = normalizeAngleDeg(-nextRot);
            } else if (action === 'flip-v') {
              nextFlipX = !nextFlipX;
              nextRot = normalizeAngleDeg(180 - nextRot);
            } else if (action === 'rotate-180') {
              nextRot = normalizeAngleDeg(nextRot + 180);
            } else if (action === 'rotate-90-cw') {
              nextRot = normalizeAngleDeg(nextRot + 90);
              nextRadius = Math.max(18, Math.round(nextRadius * fitScale));
            } else {
              nextRot = normalizeAngleDeg(nextRot - 90);
              nextRadius = Math.max(18, Math.round(nextRadius * fitScale));
            }
            return {
              ...s,
              placement: {
                ...s.placement,
                cx: nextPt.x,
                cy: nextPt.y,
                rotationDeg: nextRot,
                flipX: nextFlipX,
                radius: nextRadius,
              },
            };
          });

          if (
            action === 'flip-h' ||
            action === 'flip-v' ||
            action === 'rotate-180'
          ) {
            baseWaxImageDataRef.current = transformImageData(
              baseWaxImageDataRef.current
            );
            baseWashImageDataRef.current = transformImageData(
              baseWashImageDataRef.current
            );
            activeSegmentsRef.current = activeSegmentsRef.current.map((seg) => {
              const p0 = transformPt(seg.x0, seg.y0);
              const p1 = transformPt(seg.x1, seg.y1);
              let nextSticker = seg.stickerStamp;
              if (nextSticker) {
                const matched = placedStickersRef.current.find(
                  (ps) => ps.id === nextSticker?.instanceId
                );
                if (matched) {
                  nextSticker = {
                    ...nextSticker,
                    placement: {...matched.placement},
                  };
                }
              }
              return {
                ...seg,
                x0: p0.x,
                y0: p0.y,
                x1: p1.x,
                y1: p1.y,
                ...(nextSticker ? {stickerStamp: nextSticker} : {}),
              };
            });
          } else {
            baseWaxImageDataRef.current = waxCtx.getImageData(
              0,
              0,
              canvasW,
              canvasH
            );
            baseWashImageDataRef.current = hasWashRef.current
              ? washCtx.getImageData(0, 0, canvasW, canvasH)
              : null;
            activeSegmentsRef.current = [];
            crumbsClearedBeforeSegRef.current = 0;
          }

          redrawStickerLayer();
          syncSelectedStickerFromList(selectedStickerIdRef.current);
          crayonAudio.playCartoonWhoosh();
          pushSnapshot();
        },
        importWaxPhoto: (waxImageData: ImageData, replaceExisting: boolean) => {
          const waxCanvas = waxCanvasRef.current;
          const crumbsCanvas = crumbsCanvasRef.current;
          const waxCtx = waxCanvas?.getContext('2d', {willReadFrequently: true});
          const crumbsCtx = crumbsCanvas?.getContext('2d', {
            willReadFrequently: true,
          });
          if (!waxCtx || !crumbsCtx) return;
          stopCrumbAnimation();

          if (replaceExisting) {
            putImageDataSafe(waxCtx, waxImageData, canvasW, canvasH);
            crumbsCtx.clearRect(0, 0, canvasW, canvasH);
            activeSegmentsRef.current = [];
            crumbsClearedBeforeSegRef.current = 0;
            hasCrumbsRef.current = false;
            baseWaxImageDataRef.current = waxCtx.getImageData(0, 0, canvasW, canvasH);
          } else {
            const tmp = document.createElement('canvas');
            tmp.width = waxImageData.width;
            tmp.height = waxImageData.height;
            const tmpCtx = tmp.getContext('2d');
            if (tmpCtx) {
              tmpCtx.putImageData(waxImageData, 0, 0);
              waxCtx.drawImage(tmp, 0, 0, canvasW, canvasH);
            }
            if (activeSegmentsRef.current.length === 0) {
              baseWaxImageDataRef.current = waxCtx.getImageData(
                0,
                0,
                canvasW,
                canvasH
              );
            }
          }
          pushSnapshot();
        },
        captureFrameState: (): CapturedCanvasFrame | null => {
          const washCanvas = washCanvasRef.current;
          const waxCanvas = waxCanvasRef.current;
          const crumbsCanvas = crumbsCanvasRef.current;
          if (!waxCanvas || !washCanvas || !crumbsCanvas) return null;
          const washCtx = washCanvas.getContext('2d', {willReadFrequently: true});
          const waxCtx = waxCanvas.getContext('2d', {willReadFrequently: true});
          const crumbsCtx = crumbsCanvas.getContext('2d', {
            willReadFrequently: true,
          });
          if (!waxCtx || !washCtx || !crumbsCtx) return null;

          if (activeCrumbsRef.current.length > 0) {
            for (const p of activeCrumbsRef.current) {
              settleWaxCrumbImmediately(p);
              drawWaxCrumb(crumbsCtx, p);
              hasCrumbsRef.current = true;
            }
            stopCrumbAnimation();
          }

          const combinedCanvas = getCombinedWaxCanvas() ?? waxCanvas;
          const combinedCtx = combinedCanvas.getContext('2d', {
            willReadFrequently: true,
          });
          const combinedWaxData = combinedCtx
            ? combinedCtx.getImageData(0, 0, canvasW, canvasH)
            : waxCtx.getImageData(0, 0, canvasW, canvasH);

          return {
            waxImageData: combinedWaxData,
            rawWaxImageData: waxCtx.getImageData(0, 0, canvasW, canvasH),
            washImageData: washCtx.getImageData(0, 0, canvasW, canvasH),
            crumbsImageData: crumbsCtx.getImageData(
              0,
              0,
              canvasW,
              canvasH
            ),
            segments: activeSegmentsRef.current.slice(),
            crumbsClearedBeforeSeg: crumbsClearedBeforeSegRef.current,
            hasCrumbs: hasCrumbsRef.current,
            baseWaxImageData: baseWaxImageDataRef.current,
            baseWashImageData: baseWashImageDataRef.current,
            placedStickers: placedStickersRef.current.map(clonePlacedSticker),
            thumbnailUrl: renderThumbnailFromCanvases(),
          };
        },
        loadFrameState: (frame: CapturedCanvasFrame | null) => {
          const washCanvas = washCanvasRef.current;
          const waxCanvas = waxCanvasRef.current;
          const crumbsCanvas = crumbsCanvasRef.current;
          const washCtx = washCanvas?.getContext('2d', {willReadFrequently: true});
          const waxCtx = waxCanvas?.getContext('2d', {willReadFrequently: true});
          const crumbsCtx = crumbsCanvas?.getContext('2d', {
            willReadFrequently: true,
          });
          if (!waxCtx || !washCtx || !crumbsCtx) return;

          stopCrumbAnimation();
          if (frame) {
            if (frame.washImageData) {
              putImageDataSafe(washCtx, frame.washImageData, canvasW, canvasH);
            } else {
              washCtx.clearRect(0, 0, canvasW, canvasH);
            }
            if (frame.rawWaxImageData && frame.placedStickers) {
              putImageDataSafe(waxCtx, frame.rawWaxImageData, canvasW, canvasH);
              placedStickersRef.current = frame.placedStickers.map(
                clonePlacedSticker
              );
            } else {
              putImageDataSafe(waxCtx, frame.waxImageData, canvasW, canvasH);
              placedStickersRef.current = [];
            }
            putImageDataSafe(crumbsCtx, frame.crumbsImageData, canvasW, canvasH);
            activeSegmentsRef.current = frame.segments.slice();
            crumbsClearedBeforeSegRef.current = frame.crumbsClearedBeforeSeg;
            hasCrumbsRef.current = frame.hasCrumbs;
            hasWashRef.current =
              frame.segments.some((s) => Boolean(s.wash)) ||
              (frame.baseWashImageData ?? null) !== null;
            baseWaxImageDataRef.current = frame.baseWaxImageData;
            baseWashImageDataRef.current = frame.baseWashImageData ?? null;
          } else {
            washCtx.clearRect(0, 0, canvasW, canvasH);
            waxCtx.clearRect(0, 0, canvasW, canvasH);
            crumbsCtx.clearRect(0, 0, canvasW, canvasH);
            placedStickersRef.current = [];
            activeSegmentsRef.current = [];
            crumbsClearedBeforeSegRef.current = 0;
            hasCrumbsRef.current = false;
            hasWashRef.current = false;
            baseWaxImageDataRef.current = null;
            baseWashImageDataRef.current = null;
          }
          redrawStickerLayer();
          syncSelectedStickerFromList(null);

          historyRef.current = [
            {
              waxImageData: waxCtx.getImageData(0, 0, canvasW, canvasH),
              washImageData: washCtx.getImageData(0, 0, canvasW, canvasH),
              crumbsImageData: crumbsCtx.getImageData(
                0,
                0,
                canvasW,
                canvasH
              ),
              segments: activeSegmentsRef.current.slice(),
              crumbsClearedBeforeSeg: crumbsClearedBeforeSegRef.current,
              hasCrumbs: hasCrumbsRef.current,
              baseWaxImageData: baseWaxImageDataRef.current,
              baseWashImageData: baseWashImageDataRef.current,
              placedStickers: placedStickersRef.current.map(clonePlacedSticker),
            },
          ];
          historyIndexRef.current = 0;
          liveAudioAccRef.current.isPageFlip = true;
          syncHistoryState();
        },
        captureCompositeSnapshot: (
          targetW: number,
          targetH: number,
          includeCrumbs: boolean,
          includeBackground = false
        ): {imageData: ImageData; activity: FrameAudioActivity} | null => {
          const paperCanvas = paperCanvasRef.current;
          const waxCanvas = waxCanvasRef.current;
          const crumbsCanvas = crumbsCanvasRef.current;
          const activeCrumbsCanvas = activeCrumbsCanvasRef.current;
          if (!paperCanvas || !waxCanvas) return null;

          let scratch = recordScratchCanvasRef.current;
          if (!scratch || scratch.width !== targetW || scratch.height !== targetH) {
            scratch = document.createElement('canvas');
            scratch.width = targetW;
            scratch.height = targetH;
            recordScratchCanvasRef.current = scratch;
          }
          const ctx = scratch.getContext('2d', {willReadFrequently: true});
          if (!ctx) return null;

          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = 'high';

          let backdropCanvas: HTMLCanvasElement | null = null;
          if (includeBackground && videoBackground) {
            const loadedImg =
              videoBackground.mallImageUrl &&
              backdropLoadedUrlRef.current === videoBackground.mallImageUrl
                ? backdropImgRef.current
                : null;
            const cacheKey = `${targetW}x${targetH}|${videoBackground.deskBgHex}|${videoBackground.mallImageUrl ?? ''}|${videoBackground.mallBlurPx ?? 0}|${videoBackground.mallDimPct ?? 20}|${loadedImg ? 'loaded' : 'none'}`;
            if (
              !backdropCanvasRef.current ||
              backdropCanvasRef.current.width !== targetW ||
              backdropCanvasRef.current.height !== targetH
            ) {
              backdropCanvasRef.current = document.createElement('canvas');
              backdropCanvasRef.current.width = targetW;
              backdropCanvasRef.current.height = targetH;
              backdropCacheKeyRef.current = '';
            }
            if (backdropCacheKeyRef.current !== cacheKey) {
              const bdCtx = backdropCanvasRef.current.getContext('2d');
              if (bdCtx) {
                drawVideoBackdropToContext(
                  bdCtx,
                  targetW,
                  targetH,
                  videoBackground,
                  loadedImg
                );
                backdropCacheKeyRef.current = cacheKey;
              }
            }
            backdropCanvas = backdropCanvasRef.current;
          }

          const combinedWax = getCombinedWaxCanvas() ?? waxCanvas;
          compositeFramedSheetOntoCanvas(
            ctx,
            targetW,
            targetH,
            paperCanvas,
            combinedWax,
            paperDeepRelief ? reliefCanvasRef.current : null,
            crumbsCanvas ?? null,
            activeCrumbsCanvas ?? null,
            includeCrumbs,
            backdropCanvas,
            washCanvasRef.current
          );

          const acc = liveAudioAccRef.current;
          const d = acc.strokeDistance;
          const activity: FrameAudioActivity = {
            strokeDistance: d,
            avgSpeed: d > 0 ? Math.min(1, acc.weightedSpeed / d) : 0,
            avgPressure: d > 0 ? Math.min(1, acc.weightedPressure / d) : 0,
            isSide: acc.isSide,
            isEndTap: acc.isEndTap,
            isPageFlip: acc.isPageFlip,
          };
          acc.strokeDistance = 0;
          acc.weightedSpeed = 0;
          acc.weightedPressure = 0;
          acc.isSide = false;
          acc.isEndTap = false;
          acc.isPageFlip = false;

          return {
            imageData: ctx.getImageData(0, 0, targetW, targetH),
            activity,
          };
        },
        exportDrawing: async (
          format: ExportFormat,
          onStatus?: (pct: number, stage: string) => void,
          settings: ExportSettings = DEFAULT_EXPORT_SETTINGS,
          animationSequence?: {frames: ExportAnimationFrame[]; fps: number} | null
        ) => {
          const paperCanvas = paperCanvasRef.current;
          const waxCanvas = waxCanvasRef.current;
          const crumbsCanvas = crumbsCanvasRef.current;
          if (!paperCanvas || !waxCanvas) return;

          // Flush any still-airborne crumbs before exporting
          if (activeCrumbsRef.current.length > 0 && crumbsCanvas) {
            const crumbsCtx = crumbsCanvas.getContext('2d', {
              willReadFrequently: true,
            });
            if (crumbsCtx) {
              for (const p of activeCrumbsRef.current) {
                settleWaxCrumbImmediately(p);
                drawWaxCrumb(crumbsCtx, p);
                hasCrumbsRef.current = true;
              }
            }
            stopCrumbAnimation();
          }

          const isFlipbookExport =
            format === 'flipbook-sheet' ||
            format === 'flipbook-pdf' ||
            Boolean(animationSequence && animationSequence.frames.length > 1);
          const isStaticImageExport =
            format === 'png' ||
            format === 'jpg' ||
            format === 'webp' ||
            format === 'bmp' ||
            format === 'pdf' ||
            format === 'flipbook-pdf';
          const exportPaperStock = isStaticImageExport
            ? resolveExportImagePaperStock(settings, paperStock)
            : paperStock;

          const baseName = buildExportBaseName(settings, {
            kind: isFlipbookExport ? 'flipbook' : 'drawing',
            paperLabel: exportPaperStock.label,
            incrementCounter: true,
          });
          const reliefCanvas = paperDeepRelief ? reliefCanvasRef.current : null;
          const washCanvas = washCanvasRef.current;
          const exportWaxCanvas = getCombinedWaxCanvas() ?? waxCanvas;

          let targetPaperCanvas = paperCanvas;
          if (
            isStaticImageExport &&
            (exportPaperStock.id !== paperStock.id ||
              exportPaperStock.baseHex.toLowerCase() !==
                paperStock.baseHex.toLowerCase())
          ) {
            const padCanvas = document.createElement('canvas');
            padCanvas.width = paperCanvas.width;
            padCanvas.height = paperCanvas.height;
            renderPaperBackground(padCanvas, exportPaperStock, paperDeepRelief);
            renderPaperGradientOverlay(padCanvas, canvasSettings.paperGradient);
            targetPaperCanvas = padCanvas;
          }

          if (format === 'png') {
            await exportPng(
              targetPaperCanvas,
              exportWaxCanvas,
              crumbsCanvas,
              baseName,
              settings,
              reliefCanvas,
              washCanvas
            );
          } else if (format === 'jpg') {
            await exportJpg(
              targetPaperCanvas,
              exportWaxCanvas,
              crumbsCanvas,
              baseName,
              settings,
              reliefCanvas,
              washCanvas
            );
          } else if (format === 'webp') {
            await exportWebp(
              targetPaperCanvas,
              exportWaxCanvas,
              crumbsCanvas,
              baseName,
              settings,
              reliefCanvas,
              washCanvas
            );
          } else if (format === 'bmp') {
            exportBmp(
              targetPaperCanvas,
              exportWaxCanvas,
              crumbsCanvas,
              baseName,
              settings,
              reliefCanvas,
              washCanvas
            );
          } else if (format === 'pict') {
            exportPict(
              targetPaperCanvas,
              exportWaxCanvas,
              crumbsCanvas,
              baseName,
              settings,
              reliefCanvas,
              washCanvas
            );
          } else if (format === 'tiff') {
            exportTiff(
              targetPaperCanvas,
              exportWaxCanvas,
              crumbsCanvas,
              baseName,
              settings,
              reliefCanvas,
              washCanvas
            );
          } else if (format === 'tga') {
            exportTga(
              targetPaperCanvas,
              exportWaxCanvas,
              crumbsCanvas,
              baseName,
              settings,
              reliefCanvas,
              washCanvas
            );
          } else if (format === 'svg') {
            exportSvg(
              targetPaperCanvas,
              exportWaxCanvas,
              crumbsCanvas,
              baseName,
              settings,
              reliefCanvas,
              washCanvas
            );
          } else if (format === 'pdf') {
            exportVectorPdf(
              targetPaperCanvas,
              exportWaxCanvas,
              crumbsCanvas,
              baseName,
              activeSegmentsRef.current,
              {
                pagePreset: settings.pdfPagePreset ?? 'letter',
                orientation: settings.pdfOrientation ?? 'auto',
                renderMode: settings.pdfRenderMode ?? 'hybrid',
                bleedInches: settings.pdfBleedInches ?? 0.125,
                marginInches: settings.pdfMarginInches ?? 0.25,
                cropMarks: settings.pdfCropMarks ?? true,
                transparentPaper: settings.pngTransparentPaper,
                includeCrumbs: settings.includeCrumbs,
                paperHex: exportPaperStock.baseHex,
              },
              reliefCanvas,
              washCanvas
            );
          } else if (format === 'ico') {
            await exportIco(
              targetPaperCanvas,
              exportWaxCanvas,
              crumbsCanvas,
              baseName,
              settings,
              reliefCanvas,
              washCanvas
            );
          } else if (format === 'ppm') {
            exportPpm(
              targetPaperCanvas,
              exportWaxCanvas,
              crumbsCanvas,
              baseName,
              settings,
              reliefCanvas,
              washCanvas
            );
          } else if (format === 'flipbook-sheet') {
            const washCtx = washCanvas?.getContext('2d', {willReadFrequently: true});
            const waxCtx = exportWaxCanvas.getContext('2d', {willReadFrequently: true});
            const crumbsCtx = crumbsCanvas?.getContext('2d', {
              willReadFrequently: true,
            });
            const fallbackFrames: ExportAnimationFrame[] =
              waxCtx && crumbsCtx
                ? [
                    {
                      waxImageData: waxCtx.getImageData(
                        0,
                        0,
                        canvasW,
                        canvasH
                      ),
                      washImageData: washCtx
                        ? washCtx.getImageData(0, 0, canvasW, canvasH)
                        : null,
                      crumbsImageData: crumbsCtx.getImageData(
                        0,
                        0,
                        canvasW,
                        canvasH
                      ),
                      segments: activeSegmentsRef.current.slice(),
                      holdFrames: 1,
                    },
                  ]
                : [];
            await exportFlipbookSheetPng(
              paperStock,
              animationSequence && animationSequence.frames.length > 0
                ? animationSequence.frames
                : fallbackFrames,
              animationSequence?.fps ?? 8,
              canvasW,
              canvasH,
              baseName,
              settings,
              onStatus,
              paperDeepRelief
            );
          } else if (format === 'flipbook-pdf') {
            const washCtx = washCanvas?.getContext('2d', {willReadFrequently: true});
            const waxCtx = exportWaxCanvas.getContext('2d', {willReadFrequently: true});
            const crumbsCtx = crumbsCanvas?.getContext('2d', {
              willReadFrequently: true,
            });
            const fallbackFrames: ExportAnimationFrame[] =
              waxCtx && crumbsCtx
                ? [
                    {
                      waxImageData: waxCtx.getImageData(
                        0,
                        0,
                        canvasW,
                        canvasH
                      ),
                      washImageData: washCtx
                        ? washCtx.getImageData(0, 0, canvasW, canvasH)
                        : null,
                      crumbsImageData: crumbsCtx.getImageData(
                        0,
                        0,
                        canvasW,
                        canvasH
                      ),
                      segments: activeSegmentsRef.current.slice(),
                      holdFrames: 1,
                    },
                  ]
                : [];
            const framesToExport =
              animationSequence && animationSequence.frames.length > 0
                ? animationSequence.frames
                : fallbackFrames;
            await exportFlipbookPdf(
              targetPaperCanvas,
              framesToExport,
              baseName,
              {
                pagePreset: settings.pdfPagePreset ?? 'letter',
                orientation: settings.pdfOrientation ?? 'auto',
                renderMode: settings.pdfRenderMode ?? 'hybrid',
                bleedInches: settings.pdfBleedInches ?? 0,
                marginInches: settings.pdfMarginInches ?? 0.25,
                cropMarks: settings.pdfCropMarks ?? true,
                transparentPaper: settings.pngTransparentPaper,
                includeCrumbs: settings.includeCrumbs,
                paperHex: exportPaperStock.baseHex,
                layout: settings.pdfFlipbookLayout ?? 'one-per-page',
                fps: animationSequence?.fps ?? 8,
              },
              reliefCanvas,
              onStatus
            );
          } else {
            await exportVideoFile(
              format,
              paperStock,
              activeSegmentsRef.current.slice(),
              crumbsClearedBeforeSegRef.current,
              canvasW,
              canvasH,
              baseName,
              onStatus,
              settings,
              baseWaxImageDataRef.current,
              animationSequence,
              paperDeepRelief,
              videoBackground,
              baseWashImageDataRef.current
            );
          }
        },
        getPrintableDataUrl: (
          settings: ExportSettings = DEFAULT_EXPORT_SETTINGS
        ) => {
          const paperCanvas = paperCanvasRef.current;
          const waxCanvas = waxCanvasRef.current;
          const crumbsCanvas = crumbsCanvasRef.current;
          if (!paperCanvas || !waxCanvas) return null;

          if (activeCrumbsRef.current.length > 0 && crumbsCanvas) {
            const crumbsCtx = crumbsCanvas.getContext('2d', {
              willReadFrequently: true,
            });
            if (crumbsCtx) {
              for (const p of activeCrumbsRef.current) {
                settleWaxCrumbImmediately(p);
                drawWaxCrumb(crumbsCtx, p);
                hasCrumbsRef.current = true;
              }
            }
            stopCrumbAnimation();
          }

          const reliefCanvas = paperDeepRelief ? reliefCanvasRef.current : null;
          const washCanvas = washCanvasRef.current;
          const exportWaxCanvas = getCombinedWaxCanvas() ?? waxCanvas;
          const out = compositeToCanvas(paperCanvas, exportWaxCanvas, crumbsCanvas, {
            width: paperCanvas.width,
            height: paperCanvas.height,
            includePaper: true,
            includeCrumbs: settings.includeCrumbs,
            reliefCanvas,
            washCanvas,
          });
          return out.toDataURL('image/png');
        },
        renderVideoBlob: async (
          format: 'mp4' | 'webm',
          onStatus?: (pct: number, stage: string) => void,
          settings: ExportSettings = DEFAULT_EXPORT_SETTINGS,
          animationSequence?: {frames: ExportAnimationFrame[]; fps: number} | null
        ) => {
          const crumbsCanvas = crumbsCanvasRef.current;
          if (activeCrumbsRef.current.length > 0 && crumbsCanvas) {
            const crumbsCtx = crumbsCanvas.getContext('2d', {
              willReadFrequently: true,
            });
            if (crumbsCtx) {
              for (const p of activeCrumbsRef.current) {
                settleWaxCrumbImmediately(p);
                drawWaxCrumb(crumbsCtx, p);
                hasCrumbsRef.current = true;
              }
            }
            stopCrumbAnimation();
          }
          return renderVideoBlob(
            format,
            paperStock,
            activeSegmentsRef.current.slice(),
            crumbsClearedBeforeSegRef.current,
            canvasW,
            canvasH,
            onStatus,
            settings,
            baseWaxImageDataRef.current,
            animationSequence,
            paperDeepRelief,
            videoBackground,
            baseWashImageDataRef.current
          );
        },
        stampWaxShape: (cx?: number, cy?: number, overrideStyle?: StampStyle) => {
          if (isPlayingAnimation || !stencilState) return;
          const waxCanvas = waxCanvasRef.current;
          const waxCtx = waxCanvas?.getContext('2d', {willReadFrequently: true});
          if (!waxCtx) return;

          const placement: ActiveStencilPlacement = {
            ...stencilState.placement,
            cx: cx ?? stencilState.placement.cx,
            cy: cy ?? stencilState.placement.cy,
          };
          const style = overrideStyle ?? stencilState.stampStyle;
          const seed = activeSegmentsRef.current.length + 1;
          const spawned = drawWaxStamp(waxCtx, {
            placement,
            crayon: selectedCrayon,
            style,
            tipMode,
            sizeScale: crayonSizeScale,
            pressure: pressureLevel,
            wear: crayonWear,
            peel: crayonPeel,
            crayonSettings,
            deterministicSeed: seed,
          });

          activeSegmentsRef.current.push({
            x0: placement.cx,
            y0: placement.cy,
            x1: placement.cx,
            y1: placement.cy,
            crayon: selectedCrayon,
            tipMode,
            pressure: pressureLevel,
            wear: crayonWear,
            peel: crayonPeel,
            sizeScale: crayonSizeScale,
            formula: crayonSettings.formula,
            waxOpacity: crayonSettings.waxOpacity,
            grainContrast: crayonSettings.grainContrast,
            glossiness: crayonSettings.glossiness,
            tiltAngleDeg: crayonSettings.tiltAngleDeg,
            crumbLevel: crayonSettings.crumbLevel,
            glitterFinish: crayonSettings.glitterFinish,
            glitterDensity: crayonSettings.glitterDensity,
            stamp: {placement, style},
          });

          enqueueCrumbs(spawned);
          crayonAudio.playWaxStamp();
          liveAudioAccRef.current.strokeDistance += 28;
          liveAudioAccRef.current.weightedSpeed += 0.55 * 28;
          liveAudioAccRef.current.weightedPressure +=
            Math.min(1, pressureLevel / 1.25) * 28;
          liveAudioAccRef.current.isSide ||= tipMode === 'side';
          liveAudioAccRef.current.isEndTap = true;
          pushSnapshot();
        },
        blastConfetti: () => {
          if (isPlayingAnimation) return;
          const ctx = waxCanvasRef.current?.getContext('2d', {
            willReadFrequently: true,
          });
          if (!ctx) return;
          drawConfettiBlast(
            ctx,
            selectedCrayon.hex,
            funToolsConfig.partyColors,
            funToolsConfig.itemScale
          );
          crayonAudio.playCartoonPartyHorn();
          pushSnapshot();
        },
        sprinkleGlitterBurst: () => {
          if (isPlayingAnimation) return;
          const ctx = waxCanvasRef.current?.getContext('2d', {
            willReadFrequently: true,
          });
          if (!ctx) return;
          drawGlitterBurst(
            ctx,
            selectedCrayon.hex,
            funToolsConfig.glitterPalette,
            funToolsConfig.itemScale
          );
          crayonAudio.playCartoonSparkle();
          pushSnapshot();
        },
        blastFireworks: () => {
          if (isPlayingAnimation) return;
          const ctx = waxCanvasRef.current?.getContext('2d', {
            willReadFrequently: true,
          });
          if (!ctx) return;
          drawFireworksShow(
            ctx,
            selectedCrayon.hex,
            funToolsConfig.partyColors,
            funToolsConfig.itemScale
          );
          crayonAudio.playCartoonPartyHorn();
          crayonAudio.playCartoonSparkle();
          pushSnapshot();
        },
        blastBubbles: () => {
          if (isPlayingAnimation) return;
          const ctx = waxCanvasRef.current?.getContext('2d', {
            willReadFrequently: true,
          });
          if (!ctx) return;
          drawBubbleShower(
            ctx,
            selectedCrayon.hex,
            funToolsConfig.partyColors,
            funToolsConfig.itemScale
          );
          crayonAudio.playCartoonPop(1.1);
          pushSnapshot();
        },
        blastFlowers: () => {
          if (isPlayingAnimation) return;
          const ctx = waxCanvasRef.current?.getContext('2d', {
            willReadFrequently: true,
          });
          if (!ctx) return;
          drawFlowerShower(
            ctx,
            selectedCrayon.hex,
            funToolsConfig.partyColors,
            funToolsConfig.itemScale
          );
          crayonAudio.playCartoonBoop(1.15);
          crayonAudio.playCartoonSparkle();
          pushSnapshot();
        },
        blastStars: () => {
          if (isPlayingAnimation) return;
          const ctx = waxCanvasRef.current?.getContext('2d', {
            willReadFrequently: true,
          });
          if (!ctx) return;
          drawStarShower(
            ctx,
            selectedCrayon.hex,
            funToolsConfig.glitterPalette,
            funToolsConfig.partyColors,
            funToolsConfig.itemScale
          );
          crayonAudio.playCartoonTaDa();
          pushSnapshot();
        },
        coatScratchboard: (coatHex: string, withRainbowUndercoat: boolean) => {
          if (isPlayingAnimation) return;
          const waxCtx = waxCanvasRef.current?.getContext('2d', {
            willReadFrequently: true,
          });
          const washCtx = washCanvasRef.current?.getContext('2d', {
            willReadFrequently: true,
          });
          if (!waxCtx) return;
          applyScratchboardCoat(
            waxCtx,
            washCtx ?? null,
            coatHex,
            withRainbowUndercoat
          );
          if (withRainbowUndercoat) {
            hasWashRef.current = true;
          }
          activeSegmentsRef.current.push({
            x0: 0,
            y0: 0,
            x1: 0,
            y1: 0,
            crayon: selectedCrayon,
            tipMode,
            pressure: 1,
            wear: crayonWear,
            peel: crayonPeel,
            sizeScale: crayonSizeScale,
            formula: crayonSettings.formula,
            waxOpacity: crayonSettings.waxOpacity,
            grainContrast: crayonSettings.grainContrast,
            glossiness: crayonSettings.glossiness,
            tiltAngleDeg: crayonSettings.tiltAngleDeg,
            crumbLevel: crayonSettings.crumbLevel,
            glitterFinish: crayonSettings.glitterFinish,
            glitterDensity: crayonSettings.glitterDensity,
            scratchboardCoat: {
              coatHex,
              withRainbowUndercoat,
            },
          });
          crayonAudio.playWaxStamp();
          pushSnapshot();
        },
        stampStickerAtCenter: () => {
          if (isPlayingAnimation) return;
          const stickerCanvas = stickerLayerCanvasRef.current;
          const stickerCtx = stickerCanvas?.getContext('2d', {
            willReadFrequently: true,
          });
          if (!stickerCtx) return;

          const seed = activeSegmentsRef.current.length + 1;
          const instanceId = makeStickerInstanceId();
          const placement: StickerStampPlacement = {
            itemId: stickerStampConfig.itemId,
            cx: canvasW / 2,
            cy: canvasH / 2,
            radius: stickerStampConfig.radius,
            rotationDeg: normalizeAngleDeg(stickerStampConfig.rotationDeg),
            flipX: stickerStampConfig.flipX,
          };
          const activeItem = getStickerStampById(placement.itemId);
          const record: PlacedStickerRecord = {
            id: instanceId,
            placement,
            mode: stickerStampConfig.mode,
            crayon: selectedCrayon,
            pressure: pressureLevel,
            crayonSettings: {...crayonSettings},
            dieCutBorder: stickerStampConfig.dieCutBorder,
            paperBlend: stickerStampConfig.paperBlend,
            waxStyle: stickerStampConfig.waxStyle,
            colorwayId: stickerStampConfig.colorwayId,
            customItem: activeItem.isCustom ? activeItem : undefined,
            deterministicSeed: seed,
          };
          const bouncePatch = captureStickerBouncePatch(
            stickerCtx,
            record.placement.cx,
            record.placement.cy,
            record.placement.radius
          );
          const spawned = drawStickerOrWaxStamp(stickerCtx, {
            placement: record.placement,
            mode: record.mode,
            crayon: record.crayon,
            pressure: record.pressure,
            crayonSettings: record.crayonSettings,
            dieCutBorder: record.dieCutBorder,
            paperBlend: record.paperBlend,
            waxStyle: record.waxStyle,
            colorwayId: record.colorwayId,
            customItem: record.customItem,
            deterministicSeed: record.deterministicSeed,
          });
          placedStickersRef.current.push(record);
          activeSegmentsRef.current.push({
            x0: placement.cx,
            y0: placement.cy,
            x1: placement.cx,
            y1: placement.cy,
            crayon: selectedCrayon,
            tipMode,
            pressure: pressureLevel,
            wear: crayonWear,
            peel: crayonPeel,
            sizeScale: crayonSizeScale,
            formula: crayonSettings.formula,
            waxOpacity: crayonSettings.waxOpacity,
            grainContrast: crayonSettings.grainContrast,
            glossiness: crayonSettings.glossiness,
            tiltAngleDeg: crayonSettings.tiltAngleDeg,
            crumbLevel: crayonSettings.crumbLevel,
            glitterFinish: crayonSettings.glitterFinish,
            glitterDensity: crayonSettings.glitterDensity,
            stickerStamp: {
              placement: {...placement},
              mode: stickerStampConfig.mode,
              dieCutBorder: stickerStampConfig.dieCutBorder,
              paperBlend: stickerStampConfig.paperBlend,
              waxStyle: stickerStampConfig.waxStyle,
              colorwayId: stickerStampConfig.colorwayId,
              instanceId,
              ...(activeItem.isCustom ? {customItem: activeItem} : {}),
            },
          });
          syncSelectedStickerFromList(instanceId);
          if (spawned.length > 0) enqueueCrumbs(spawned);
          crayonAudio.playCartoonBoing(1.05);
          crayonAudio.playWaxStamp();
          liveAudioAccRef.current.strokeDistance += 32;
          liveAudioAccRef.current.weightedSpeed += 0.35 * 32;
          liveAudioAccRef.current.weightedPressure +=
            Math.min(1, pressureLevel / 1.25) * 32;
          liveAudioAccRef.current.isEndTap = true;
          pushSnapshot();
          startStickerBounceIn(
            stickerCtx,
            record,
            bouncePatch.savedPatch,
            bouncePatch.bx,
            bouncePatch.by
          );
        },
        rotateSelectedSticker: (rotationDeg: number, commitHistory = true) => {
          const targetId = selectedStickerIdRef.current;
          if (!targetId) return;
          rebuildOtherStickersCache(targetId);
          applyStickerTransform(
            targetId,
            {rotationDeg},
            {useCache: true, commitHistory}
          );
        },
        commitSelectedSticker: () => {
          syncSelectedStickerFromList(null);
        },
        deleteSelectedSticker: () => {
          deleteSelectedStickerInternal();
        },
        setStickerSelectMode: (enabled: boolean) => {
          setStickerSelectMode(enabled);
          if (enabled && !selectedStickerIdRef.current && placedStickersRef.current.length > 0) {
            const last =
              placedStickersRef.current[placedStickersRef.current.length - 1];
            syncSelectedStickerFromList(last.id);
          } else if (!enabled) {
            syncSelectedStickerFromList(null);
          }
        },
        traceStencilOutline: () => {
          if (isPlayingAnimation || !stencilState) return;
          const waxCanvas = waxCanvasRef.current;
          const waxCtx = waxCanvas?.getContext('2d', {willReadFrequently: true});
          if (!waxCtx) return;

          const pairs = buildShapeOutlinePairs(stencilState.placement);
          if (pairs.length === 0) return;

          let totalDist = 0;
          const allCrumbs: WaxCrumbParticle[] = [];

          for (let i = 0; i < pairs.length; i++) {
            const p = pairs[i];
            const pairPhase = totalDist;
            totalDist += Math.hypot(p.x1 - p.x0, p.y1 - p.y0);
            const seg: RecordedSegment = {
              x0: p.x0,
              y0: p.y0,
              x1: p.x1,
              y1: p.y1,
              crayon: selectedCrayon,
              tipMode,
              pressure: pressureLevel,
              wear: crayonWear,
              peel: crayonPeel,
              speedFactor: 0.22,
              sizeScale: crayonSizeScale,
              formula: crayonSettings.formula,
              waxOpacity: crayonSettings.waxOpacity,
              grainContrast: crayonSettings.grainContrast,
              glossiness: crayonSettings.glossiness,
              tiltAngleDeg: crayonSettings.tiltAngleDeg,
              crumbLevel: crayonSettings.crumbLevel,
            glitterFinish: crayonSettings.glitterFinish,
            glitterDensity: crayonSettings.glitterDensity,
              strokePhase: pairPhase,
            };
            activeSegmentsRef.current.push(seg);
            drawWaxCrayonSegment(waxCtx, seg);

            if (i % 3 === 0) {
              const spawned = spawnWaxCrumbsForSegment({
                ...seg,
                deterministicSeed: activeSegmentsRef.current.length,
              });
              for (const c of spawned) allCrumbs.push(c);
            }
          }

          enqueueCrumbs(allCrumbs);
          crayonAudio.exportStrokeSweep(0.45, Math.min(1, pressureLevel));
          if (totalDist > 0) {
            liveAudioAccRef.current.strokeDistance += totalDist;
            liveAudioAccRef.current.weightedSpeed += 0.48 * totalDist;
            liveAudioAccRef.current.weightedPressure +=
              Math.min(1, pressureLevel / 1.25) * totalDist;
            liveAudioAccRef.current.isSide ||= tipMode === 'side';
            liveAudioAccRef.current.isEndTap = true;
          }
          if (!crayonSettings.keepTipSharp && totalDist > 20) {
            onCrayonStrokeWear(
              selectedCrayon.id,
              Math.min(0.14, (totalDist / 4200) * (0.55 + pressureLevel * 0.65))
            );
          }
          pushSnapshot();
        },
        stampTextAtCenter: () => {
          if (isPlayingAnimation || !textToolConfig.text.trim()) return;
          const ctx = waxCanvasRef.current?.getContext('2d', {
            willReadFrequently: true,
          });
          if (!ctx) return;
          const stamped = drawStyledText(ctx, {
            x: canvasW / 2,
            y: canvasH / 2,
            config: textToolConfig,
            activeCrayonHex: selectedCrayon.hex,
            gradientStops: canvasSettings.strokeGradient.stops,
            stencilMask: activeStencilMask,
          });
          if (stamped) {
            crayonAudio.playCartoonSqueak(0.98);
            crayonAudio.playWaxStamp();
            pushSnapshot();
          }
        },
        loadColoringPageSvg: async (svgInner: string, clearArtwork: boolean) => {
          const coloringCanvas = coloringLineCanvasRef.current;
          if (!coloringCanvas) return;
          if (clearArtwork) {
            const washCtx = washCanvasRef.current?.getContext('2d', {
              willReadFrequently: true,
            });
            const waxCtx = waxCanvasRef.current?.getContext('2d', {
              willReadFrequently: true,
            });
            const crumbsCtx = crumbsCanvasRef.current?.getContext('2d', {
              willReadFrequently: true,
            });
            stopCrumbAnimation();
            washCtx?.clearRect(0, 0, canvasW, canvasH);
            waxCtx?.clearRect(0, 0, canvasW, canvasH);
            crumbsCtx?.clearRect(0, 0, canvasW, canvasH);
            placedStickersRef.current = [];
            redrawStickerLayer();
            syncSelectedStickerFromList(null);
            activeSegmentsRef.current = [];
            crumbsClearedBeforeSegRef.current = 0;
            hasCrumbsRef.current = false;
            hasWashRef.current = false;
            baseWaxImageDataRef.current = null;
            baseWashImageDataRef.current = null;
          }
          await renderColoringSvgToCanvas(svgInner, coloringCanvas, false);
          const lctx = coloringCanvas.getContext('2d', {
            willReadFrequently: true,
          });
          if (lctx) {
            coloringLineImgDataRef.current = lctx.getImageData(
              0,
              0,
              canvasW,
              canvasH
            ).data;
            hasColoringLinesRef.current = true;
          }
          crayonAudio.playCartoonTaDa();
          if (clearArtwork) {
            pushSnapshot();
          } else {
            onFrameMutated?.(renderThumbnailFromCanvases());
          }
        },
        loadColoringPagePhoto: (
          img: HTMLImageElement,
          sensitivity: number,
          clearArtwork: boolean
        ) => {
          const coloringCanvas = coloringLineCanvasRef.current;
          if (!coloringCanvas) return;
          if (clearArtwork) {
            const washCtx = washCanvasRef.current?.getContext('2d', {
              willReadFrequently: true,
            });
            const waxCtx = waxCanvasRef.current?.getContext('2d', {
              willReadFrequently: true,
            });
            const crumbsCtx = crumbsCanvasRef.current?.getContext('2d', {
              willReadFrequently: true,
            });
            stopCrumbAnimation();
            washCtx?.clearRect(0, 0, canvasW, canvasH);
            waxCtx?.clearRect(0, 0, canvasW, canvasH);
            crumbsCtx?.clearRect(0, 0, canvasW, canvasH);
            placedStickersRef.current = [];
            redrawStickerLayer();
            syncSelectedStickerFromList(null);
            activeSegmentsRef.current = [];
            crumbsClearedBeforeSegRef.current = 0;
            hasCrumbsRef.current = false;
            hasWashRef.current = false;
            baseWaxImageDataRef.current = null;
            baseWashImageDataRef.current = null;
          }
          const extracted = extractPhotoToColoringLines(
            img,
            canvasW,
            canvasH,
            sensitivity
          );
          const lctx = coloringCanvas.getContext('2d', {
            willReadFrequently: true,
          });
          if (lctx) {
            lctx.clearRect(0, 0, canvasW, canvasH);
            lctx.drawImage(extracted, 0, 0);
            coloringLineImgDataRef.current = lctx.getImageData(
              0,
              0,
              canvasW,
              canvasH
            ).data;
            hasColoringLinesRef.current = true;
          }
          crayonAudio.playCartoonTaDa();
          if (clearArtwork) {
            pushSnapshot();
          } else {
            onFrameMutated?.(renderThumbnailFromCanvases());
          }
        },
        clearColoringPage: () => {
          const coloringCanvas = coloringLineCanvasRef.current;
          const lctx = coloringCanvas?.getContext('2d', {
            willReadFrequently: true,
          });
          lctx?.clearRect(0, 0, canvasW, canvasH);
          hasColoringLinesRef.current = false;
          coloringLineImgDataRef.current = null;
          activeRegionMaskRef.current = null;
          crayonAudio.playCartoonWhoosh();
          onFrameMutated?.(renderThumbnailFromCanvases());
        },
        downloadActiveColoringSheet: async (title: string) => {
          const coloringCanvas = coloringLineCanvasRef.current;
          if (!coloringCanvas || !hasColoringLinesRef.current) return;
          await downloadBlankColoringPng(coloringCanvas, title);
        },
      }),
      [
        applyStickerTransform,
        crayonPeel,
        crayonSettings,
        crayonSizeScale,
        crayonWear,
        deleteSelectedStickerInternal,
        enqueueCrumbs,
        getCombinedWaxCanvas,
        isPlayingAnimation,
        onCrayonStrokeWear,
        onFrameMutated,
        paperDeepRelief,
        paperStock,
        pressureLevel,
        pushSnapshot,
        rebuildOtherStickersCache,
        redrawStickerLayer,
        renderThumbnailFromCanvases,
        selectedCrayon,
        setStickerSelectMode,
        stencilState,
        stickerStampConfig,
        stopCrumbAnimation,
        syncHistoryState,
        syncSelectedStickerFromList,
        tipMode,
        funToolsConfig,
        textToolConfig,
        canvasSettings,
        canvasW,
        canvasH,
      ]
    );

    const toCanvasCoords = (clientX: number, clientY: number) => {
      const waxCanvas = waxCanvasRef.current;
      if (!waxCanvas) return {x: 0, y: 0};
      const rect = waxCanvas.getBoundingClientRect();
      return {
        x: ((clientX - rect.left) / rect.width) * canvasW,
        y: ((clientY - rect.top) / rect.height) * canvasH,
      };
    };

    const getEffectivePressure = (e: React.PointerEvent<HTMLCanvasElement>) => {
      if (e.pointerType === 'pen' && e.pressure > 0) {
        return Math.max(
          0.05,
          Math.min(8.0, e.pressure * 1.45 + pressureLevel * 0.6)
        );
      }
      return pressureLevel;
    };

    const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
      if (isPlayingAnimation) return;
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      const pos = toCanvasCoords(e.clientX, e.clientY);
      const pressure = getEffectivePressure(e);

      // Select & Spin mode for already-placed stickers
      if (stickerSelectModeRef.current) {
        const hit = hitTestPlacedSticker(pos.x, pos.y);
        if (hit) {
          syncSelectedStickerFromList(hit.id);
        } else {
          syncSelectedStickerFromList(null);
        }
        return;
      }

      // Click-to-stamp Text Tool mode
      if (textToolConfig.enabled && textToolConfig.text.trim()) {
        if (selectedStickerIdRef.current) {
          syncSelectedStickerFromList(null);
        }
        const waxCtx = waxCanvasRef.current?.getContext('2d', {
          willReadFrequently: true,
        });
        if (!waxCtx) return;
        const stamped = drawStyledText(waxCtx, {
          x: pos.x,
          y: pos.y,
          config: textToolConfig,
          activeCrayonHex: selectedCrayon.hex,
          gradientStops: canvasSettings.strokeGradient.stops,
          stencilMask: activeStencilMask,
        });
        if (stamped) {
          crayonAudio.playCartoonSqueak(0.98);
          crayonAudio.playWaxStamp();
          pushSnapshot();
        }
        return;
      }

      // Click-to-fill Wax Fill Bucket mode
      if (fillBucketConfig.enabled) {
        if (selectedStickerIdRef.current) {
          syncSelectedStickerFromList(null);
        }
        const waxCtx = waxCanvasRef.current?.getContext('2d', {
          willReadFrequently: true,
        });
        if (!waxCtx) return;
        const seed = activeSegmentsRef.current.length + 1;
        const filled = applyWaxFillBucket(waxCtx, {
          x: pos.x,
          y: pos.y,
          crayon: selectedCrayon,
          pressure,
          crayonSettings,
          tolerance: fillBucketConfig.tolerance,
          expandPx: fillBucketConfig.expandPx,
          waxTexture: fillBucketConfig.waxTexture,
          stencilMask: activeStencilMask,
          boundaryData: hasColoringLinesRef.current
            ? coloringLineImgDataRef.current
            : null,
          deterministicSeed: seed,
          ...(fillBucketConfig.gradientEnabled
            ? {
                gradientStops: fillBucketConfig.gradientStops,
                gradientDirection: fillBucketConfig.gradientDirection,
              }
            : {}),
        });
        if (filled) {
          activeSegmentsRef.current.push({
            x0: pos.x,
            y0: pos.y,
            x1: pos.x,
            y1: pos.y,
            crayon: selectedCrayon,
            tipMode,
            pressure,
            wear: crayonWear,
            peel: crayonPeel,
            sizeScale: crayonSizeScale,
            formula: crayonSettings.formula,
            waxOpacity: crayonSettings.waxOpacity,
            grainContrast: crayonSettings.grainContrast,
            glossiness: crayonSettings.glossiness,
            tiltAngleDeg: crayonSettings.tiltAngleDeg,
            crumbLevel: crayonSettings.crumbLevel,
            glitterFinish: crayonSettings.glitterFinish,
            glitterDensity: crayonSettings.glitterDensity,
            stencilClip: activeStencilClipSpec,
            fillBucket: {
              x: pos.x,
              y: pos.y,
              tolerance: fillBucketConfig.tolerance,
              expandPx: fillBucketConfig.expandPx,
              waxTexture: fillBucketConfig.waxTexture,
              ...(fillBucketConfig.gradientEnabled
                ? {
                    gradientStops: fillBucketConfig.gradientStops,
                    gradientDirection: fillBucketConfig.gradientDirection,
                  }
                : {}),
            },
          });
          crayonAudio.playCartoonSplash();
          crayonAudio.playWaxStamp();
          liveAudioAccRef.current.strokeDistance += 28;
          liveAudioAccRef.current.weightedSpeed += 0.25 * 28;
          liveAudioAccRef.current.weightedPressure +=
            Math.min(1, pressure / 1.25) * 28;
          liveAudioAccRef.current.isEndTap = true;
          pushSnapshot();
        }
        return;
      }

      // Click-to-stamp Sticker & Pre-Drawn Wax Stamp library mode
      if (stickerStampConfig.enabled) {
        const stickerCtx = stickerLayerCanvasRef.current?.getContext('2d', {
          willReadFrequently: true,
        });
        if (!stickerCtx) return;
        const seed = activeSegmentsRef.current.length + 1;
        const instanceId = makeStickerInstanceId();
        const jitterRot = stickerStampConfig.playfulScatter
          ? Math.sin(seed * 3.7) * 24
          : 0;
        const jitterScale = stickerStampConfig.playfulScatter
          ? 0.86 + (Math.cos(seed * 2.3) * 0.5 + 0.5) * 0.28
          : 1;
        const placement: StickerStampPlacement = {
          itemId: stickerStampConfig.itemId,
          cx: pos.x,
          cy: pos.y,
          radius: Math.max(32, Math.min(300, stickerStampConfig.radius * jitterScale)),
          rotationDeg: normalizeAngleDeg(stickerStampConfig.rotationDeg + jitterRot),
          flipX: stickerStampConfig.flipX,
        };
        const activeItem = getStickerStampById(placement.itemId);
        const record: PlacedStickerRecord = {
          id: instanceId,
          placement,
          mode: stickerStampConfig.mode,
          crayon: selectedCrayon,
          pressure,
          crayonSettings: {...crayonSettings},
          dieCutBorder: stickerStampConfig.dieCutBorder,
          paperBlend: stickerStampConfig.paperBlend,
          waxStyle: stickerStampConfig.waxStyle,
          colorwayId: stickerStampConfig.colorwayId,
          customItem: activeItem.isCustom ? activeItem : undefined,
          deterministicSeed: seed,
        };
        const bouncePatch = captureStickerBouncePatch(
          stickerCtx,
          record.placement.cx,
          record.placement.cy,
          record.placement.radius
        );
        const spawned = drawStickerOrWaxStamp(stickerCtx, {
          placement: record.placement,
          mode: record.mode,
          crayon: record.crayon,
          pressure: record.pressure,
          crayonSettings: record.crayonSettings,
          dieCutBorder: record.dieCutBorder,
          paperBlend: record.paperBlend,
          waxStyle: record.waxStyle,
          colorwayId: record.colorwayId,
          customItem: record.customItem,
          deterministicSeed: record.deterministicSeed,
        });
        placedStickersRef.current.push(record);
        activeSegmentsRef.current.push({
          x0: pos.x,
          y0: pos.y,
          x1: pos.x,
          y1: pos.y,
          crayon: selectedCrayon,
          tipMode,
          pressure,
          wear: crayonWear,
          peel: crayonPeel,
          sizeScale: crayonSizeScale,
          formula: crayonSettings.formula,
          waxOpacity: crayonSettings.waxOpacity,
          grainContrast: crayonSettings.grainContrast,
          glossiness: crayonSettings.glossiness,
          tiltAngleDeg: crayonSettings.tiltAngleDeg,
          crumbLevel: crayonSettings.crumbLevel,
          glitterFinish: crayonSettings.glitterFinish,
          glitterDensity: crayonSettings.glitterDensity,
          stickerStamp: {
            placement: {...placement},
            mode: stickerStampConfig.mode,
            dieCutBorder: stickerStampConfig.dieCutBorder,
            paperBlend: stickerStampConfig.paperBlend,
            waxStyle: stickerStampConfig.waxStyle,
            colorwayId: stickerStampConfig.colorwayId,
            instanceId,
            ...(activeItem.isCustom ? {customItem: activeItem} : {}),
          },
        });
        syncSelectedStickerFromList(instanceId);
        if (spawned.length > 0) enqueueCrumbs(spawned);
        crayonAudio.playCartoonBoing(1.05);
        crayonAudio.playWaxStamp();
        liveAudioAccRef.current.strokeDistance += 36;
        liveAudioAccRef.current.weightedSpeed += 0.35 * 36;
        liveAudioAccRef.current.weightedPressure +=
          Math.min(1, pressure / 1.25) * 36;
        liveAudioAccRef.current.isEndTap = true;
        if (stickerStampConfig.mode === 'wax-stamp' && !crayonSettings.keepTipSharp) {
          onCrayonStrokeWear(selectedCrayon.id, 0.02);
        }
        pushSnapshot();
        startStickerBounceIn(
          stickerCtx,
          record,
          bouncePatch.savedPatch,
          bouncePatch.bx,
          bouncePatch.by
        );
        return;
      }

      if (selectedStickerIdRef.current) {
        syncSelectedStickerFromList(null);
      }

      // Click-to-stamp wax stamp mode
      if (stencilState?.active && stencilState.mode === 'stamp') {
        const waxCtx = waxCanvasRef.current?.getContext('2d', {
          willReadFrequently: true,
        });
        if (!waxCtx) return;
        const placement: ActiveStencilPlacement = {
          ...stencilState.placement,
          cx: pos.x,
          cy: pos.y,
        };
        const seed = activeSegmentsRef.current.length + 1;
        const spawned = drawWaxStamp(waxCtx, {
          placement,
          crayon: selectedCrayon,
          style: stencilState.stampStyle,
          tipMode,
          sizeScale: crayonSizeScale,
          pressure,
          wear: crayonWear,
          peel: crayonPeel,
          crayonSettings,
          deterministicSeed: seed,
        });
        activeSegmentsRef.current.push({
          x0: pos.x,
          y0: pos.y,
          x1: pos.x,
          y1: pos.y,
          crayon: selectedCrayon,
          tipMode,
          pressure,
          wear: crayonWear,
          peel: crayonPeel,
          sizeScale: crayonSizeScale,
          formula: crayonSettings.formula,
          waxOpacity: crayonSettings.waxOpacity,
          grainContrast: crayonSettings.grainContrast,
          glossiness: crayonSettings.glossiness,
          tiltAngleDeg: crayonSettings.tiltAngleDeg,
          crumbLevel: crayonSettings.crumbLevel,
            glitterFinish: crayonSettings.glitterFinish,
            glitterDensity: crayonSettings.glitterDensity,
          stamp: {placement, style: stencilState.stampStyle},
        });
        enqueueCrumbs(spawned);
        crayonAudio.playWaxStamp();
        liveAudioAccRef.current.strokeDistance += 36;
        liveAudioAccRef.current.weightedSpeed += 0.35 * 36;
        liveAudioAccRef.current.weightedPressure +=
          Math.min(1, pressure / 1.25) * 36;
        liveAudioAccRef.current.isEndTap = true;
        if (!crayonSettings.keepTipSharp) {
          onCrayonStrokeWear(selectedCrayon.id, 0.025);
        }
        pushSnapshot();
        return;
      }

      e.currentTarget.setPointerCapture(e.pointerId);
      isDrawingRef.current = true;
      setIsActivelyDrawing(true);
      lastPosRef.current = pos;
      lastTimeRef.current = performance.now();
      smoothedSpeedRef.current = 0.25;
      strokeDistanceRef.current = 0;

      if (
        coloringPageConfig.stayInsideLines &&
        hasColoringLinesRef.current &&
        coloringLineImgDataRef.current
      ) {
        activeRegionMaskRef.current = computeColoringRegionMask(
          coloringLineImgDataRef.current,
          pos.x,
          pos.y,
          canvasW,
          canvasH
        );
      } else {
        activeRegionMaskRef.current = null;
      }

      const activeStrokeMask = (() => {
        const reg = activeRegionMaskRef.current;
        if (activeStencilMask && reg) {
          let buf = combinedMaskBufferRef.current;
          if (!buf || buf.length !== reg.length) {
            buf = new Uint8Array(reg.length);
            combinedMaskBufferRef.current = buf;
          }
          for (let i = 0; i < reg.length; i++) {
            buf[i] = activeStencilMask[i] < reg[i] ? activeStencilMask[i] : reg[i];
          }
          return buf;
        }
        return reg ?? activeStencilMask;
      })();

      const seg: RecordedSegment = {
        x0: pos.x,
        y0: pos.y,
        x1: pos.x + 0.1,
        y1: pos.y + 0.1,
        crayon: selectedCrayon,
        tipMode,
        pressure,
        wear: crayonWear,
        peel: crayonPeel,
        speedFactor: 0.12,
        sizeScale: crayonSizeScale,
        formula: crayonSettings.formula,
        waxOpacity: crayonSettings.waxOpacity,
        grainContrast: crayonSettings.grainContrast,
        glossiness: crayonSettings.glossiness,
        tiltAngleDeg: crayonSettings.tiltAngleDeg,
        crumbLevel: crayonSettings.crumbLevel,
            glitterFinish: crayonSettings.glitterFinish,
            glitterDensity: crayonSettings.glitterDensity,
        strokePhase: rainbowPhaseRef.current,
        stencilClip: activeStencilClipSpec,
        ...(canvasSettings.strokeGradient.enabled
          ? {
              gradientStops: canvasSettings.strokeGradient.stops,
              gradientAxis: canvasSettings.strokeGradient.axis,
              gradientCyclePx: canvasSettings.strokeGradient.cyclePx,
            }
          : {}),
        ...(watercolorConfig.enabled && !waxScraperConfig.enabled && !chalkConfig.enabled
          ? {
              wash: {
                mode: watercolorConfig.mode,
                brushSize: watercolorConfig.brushSize,
                wetness: watercolorConfig.wetness,
                opacity: watercolorConfig.opacity,
                resistStrength: watercolorConfig.resistStrength,
              },
            }
          : {}),
        ...(chalkConfig.enabled && !waxScraperConfig.enabled
          ? {
              chalk: {
                mode: chalkConfig.mode,
                brushSize: chalkConfig.brushSize,
                dustiness: chalkConfig.dustiness,
                opacity: chalkConfig.opacity,
                softness: chalkConfig.softness,
              },
            }
          : {}),
        ...(waxScraperConfig.enabled
          ? {
              scraper: {
                mode: waxScraperConfig.mode,
                bladeWidth: waxScraperConfig.bladeWidth,
                scrapeStrength: waxScraperConfig.scrapeStrength,
                edgeRoughness: waxScraperConfig.edgeRoughness,
                combTeeth: waxScraperConfig.combTeeth,
              },
            }
          : {}),
      };
      activeSegmentsRef.current.push(seg);

      if (waxScraperConfig.enabled && seg.scraper) {
        const waxCtx = waxCanvasRef.current?.getContext('2d', {
          willReadFrequently: true,
        });
        if (waxCtx) {
          const symPairs = getSymmetrySegmentPairs(
            seg.x0,
            seg.y0,
            seg.x1,
            seg.y1,
            canvasW,
            canvasH,
            funToolsConfig.symmetryMode
          );
          let totalCarved = 0;
          for (let i = 0; i < symPairs.length; i++) {
            const pair = symPairs[i];
            const drawSeg =
              i === 0
                ? seg
                : {...seg, x0: pair.x0, y0: pair.y0, x1: pair.x1, y1: pair.y1};
            if (i > 0) activeSegmentsRef.current.push(drawSeg);
            const res = scrapeWaxSegment(waxCtx, {
              x0: drawSeg.x0,
              y0: drawSeg.y0,
              x1: drawSeg.x1,
              y1: drawSeg.y1,
              mode: seg.scraper.mode,
              bladeWidth: seg.scraper.bladeWidth,
              scrapeStrength: seg.scraper.scrapeStrength,
              edgeRoughness: seg.scraper.edgeRoughness,
              combTeeth: seg.scraper.combTeeth,
              pressure: seg.pressure,
              stencilMask: activeStrokeMask,
            });
            totalCarved += res.carvedCount;
            if (waxScraperConfig.shedShavings && res.samples.length > 0) {
              enqueueCrumbs(
                spawnScrapedWaxCrumbs(
                  res.samples,
                  drawSeg.x1 - drawSeg.x0,
                  drawSeg.y1 - drawSeg.y0,
                  seg.scraper.mode,
                  seg.scraper.bladeWidth,
                  activeSegmentsRef.current.length + i
                )
              );
            }
          }
          if (totalCarved > 0) {
            crayonAudio.playWaxScrape(0.32, seg.scraper.mode);
          }
        }
        return;
      }

      if (watercolorConfig.enabled && seg.wash) {
        const washCtx = washCanvasRef.current?.getContext('2d', {
          willReadFrequently: true,
        });
        const waxCtx = waxCanvasRef.current?.getContext('2d', {
          willReadFrequently: true,
        });
        if (washCtx) {
          drawWatercolorWashSegment(washCtx, waxCtx ?? null, {
            x0: seg.x0,
            y0: seg.y0,
            x1: seg.x1,
            y1: seg.y1,
            crayon: seg.crayon,
            mode: seg.wash.mode,
            brushSize: seg.wash.brushSize,
            wetness: seg.wash.wetness,
            opacity: seg.wash.opacity,
            resistStrength: seg.wash.resistStrength,
            pressure: seg.pressure,
            strokePhase: seg.strokePhase,
            stencilMask: activeStrokeMask,
          });
          hasWashRef.current = true;
          crayonAudio.playWashBrushSwish(
            seg.wash.wetness,
            seg.wash.mode === 'blend'
          );
          lastWashAudioTimeRef.current = performance.now();
        }
        return;
      }

      if (chalkConfig.enabled && seg.chalk) {
        const waxCtx = waxCanvasRef.current?.getContext('2d', {
          willReadFrequently: true,
        });
        if (waxCtx) {
          const symPairs = getSymmetrySegmentPairs(
            seg.x0,
            seg.y0,
            seg.x1,
            seg.y1,
            canvasW,
            canvasH,
            funToolsConfig.symmetryMode
          );
          for (let i = 0; i < symPairs.length; i++) {
            const pair = symPairs[i];
            const drawSeg =
              i === 0
                ? seg
                : {...seg, x0: pair.x0, y0: pair.y0, x1: pair.x1, y1: pair.y1};
            if (i > 0) activeSegmentsRef.current.push(drawSeg);
            drawChalkSegment(waxCtx, {
              x0: drawSeg.x0,
              y0: drawSeg.y0,
              x1: drawSeg.x1,
              y1: drawSeg.y1,
              crayon: drawSeg.crayon,
              mode: seg.chalk.mode,
              brushSize: seg.chalk.brushSize,
              dustiness: seg.chalk.dustiness,
              opacity: seg.chalk.opacity,
              softness: seg.chalk.softness,
              pressure: drawSeg.pressure,
              strokePhase: drawSeg.strokePhase,
              stencilMask: activeStrokeMask,
              gradientStops: drawSeg.gradientStops,
              gradientAxis: drawSeg.gradientAxis,
              gradientCyclePx: drawSeg.gradientCyclePx,
            });
          }
          crayonAudio.playChalkStroke(0.35, seg.chalk.mode);
          lastChalkAudioTimeRef.current = performance.now();
        }
        return;
      }

      const ctx = waxCanvasRef.current?.getContext('2d', {willReadFrequently: true});
      if (ctx) {
        const symPairs = getSymmetrySegmentPairs(
          seg.x0,
          seg.y0,
          seg.x1,
          seg.y1,
          canvasW,
          canvasH,
          funToolsConfig.symmetryMode
        );
        if (funToolsConfig.brushMode !== 'crayon') {
          for (const pair of symPairs) {
            drawFunBrushDab(ctx, {
              x: pair.x0,
              y: pair.y0,
              mode: funToolsConfig.brushMode,
              activeHex: selectedCrayon.hex,
              spreadPx: funToolsConfig.spreadPx,
              itemScale: funToolsConfig.itemScale,
              partyColors: funToolsConfig.partyColors,
              glitterPalette: funToolsConfig.glitterPalette,
              pressure: seg.pressure,
              strokePhase: seg.strokePhase,
              stepIndex: 0,
              stencilMask: activeStrokeMask,
            });
          }
          crayonAudio.playFunBrushSfx(funToolsConfig.brushMode);
          return;
        }
        for (let i = 0; i < symPairs.length; i++) {
          const pair = symPairs[i];
          const drawSeg = i === 0 ? seg : {...seg, x0: pair.x0, y0: pair.y0, x1: pair.x1, y1: pair.y1};
          if (i > 0) activeSegmentsRef.current.push(drawSeg);
          drawWaxCrayonSegment(ctx, {
            ...drawSeg,
            stencilMask: activeStrokeMask,
          });
        }
      }

      const crumbs = spawnWaxCrumbsForSegment({
        ...seg,
        deterministicSeed: activeSegmentsRef.current.length,
      });
      enqueueCrumbs(crumbs);
    };

    const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
      const container = containerRef.current;
      const canvasPos = toCanvasCoords(e.clientX, e.clientY);
      if (container) {
        const rect = container.getBoundingClientRect();
        setCursorPos({
          x: e.clientX - rect.left,
          y: e.clientY - rect.top,
          canvasX: canvasPos.x,
          canvasY: canvasPos.y,
          visible: true,
          isTouch: e.pointerType === 'touch',
        });
      }

      if (!isDrawingRef.current || !lastPosRef.current) return;
      const pos = canvasPos;
      const prev = lastPosRef.current;
      const dist = Math.hypot(pos.x - prev.x, pos.y - prev.y);
      if (dist < 0.4) return;

      const now = performance.now();
      const dt = Math.max(4, now - lastTimeRef.current);
      const instantSpeed = dist / dt; // canvas pixels per ms
      smoothedSpeedRef.current =
        smoothedSpeedRef.current * 0.62 + instantSpeed * 0.38;
      const speedFactor = Math.max(
        0,
        Math.min(1, (smoothedSpeedRef.current - 0.22) / 3.1)
      );

      const segPhase = rainbowPhaseRef.current;
      rainbowPhaseRef.current += dist;

      const seg: RecordedSegment = {
        x0: prev.x,
        y0: prev.y,
        x1: pos.x,
        y1: pos.y,
        crayon: selectedCrayon,
        tipMode,
        pressure: getEffectivePressure(e),
        wear: crayonWear,
        peel: crayonPeel,
        speedFactor,
        sizeScale: crayonSizeScale,
        formula: crayonSettings.formula,
        waxOpacity: crayonSettings.waxOpacity,
        grainContrast: crayonSettings.grainContrast,
        glossiness: crayonSettings.glossiness,
        tiltAngleDeg: crayonSettings.tiltAngleDeg,
        crumbLevel: crayonSettings.crumbLevel,
            glitterFinish: crayonSettings.glitterFinish,
            glitterDensity: crayonSettings.glitterDensity,
        strokePhase: segPhase,
        stencilClip: activeStencilClipSpec,
        ...(canvasSettings.strokeGradient.enabled
          ? {
              gradientStops: canvasSettings.strokeGradient.stops,
              gradientAxis: canvasSettings.strokeGradient.axis,
              gradientCyclePx: canvasSettings.strokeGradient.cyclePx,
            }
          : {}),
        ...(watercolorConfig.enabled && !waxScraperConfig.enabled && !chalkConfig.enabled
          ? {
              wash: {
                mode: watercolorConfig.mode,
                brushSize: watercolorConfig.brushSize,
                wetness: watercolorConfig.wetness,
                opacity: watercolorConfig.opacity,
                resistStrength: watercolorConfig.resistStrength,
              },
            }
          : {}),
        ...(chalkConfig.enabled && !waxScraperConfig.enabled
          ? {
              chalk: {
                mode: chalkConfig.mode,
                brushSize: chalkConfig.brushSize,
                dustiness: chalkConfig.dustiness,
                opacity: chalkConfig.opacity,
                softness: chalkConfig.softness,
              },
            }
          : {}),
        ...(waxScraperConfig.enabled
          ? {
              scraper: {
                mode: waxScraperConfig.mode,
                bladeWidth: waxScraperConfig.bladeWidth,
                scrapeStrength: waxScraperConfig.scrapeStrength,
                edgeRoughness: waxScraperConfig.edgeRoughness,
                combTeeth: waxScraperConfig.combTeeth,
              },
            }
          : {}),
      };
      activeSegmentsRef.current.push(seg);

      const activeStrokeMask = (() => {
        const reg = activeRegionMaskRef.current;
        if (activeStencilMask && reg) {
          let buf = combinedMaskBufferRef.current;
          if (!buf || buf.length !== reg.length) {
            buf = new Uint8Array(reg.length);
            combinedMaskBufferRef.current = buf;
          }
          for (let i = 0; i < reg.length; i++) {
            buf[i] = activeStencilMask[i] < reg[i] ? activeStencilMask[i] : reg[i];
          }
          return buf;
        }
        return reg ?? activeStencilMask;
      })();

      if (waxScraperConfig.enabled && seg.scraper) {
        const waxCtx = waxCanvasRef.current?.getContext('2d', {
          willReadFrequently: true,
        });
        if (waxCtx) {
          const symPairs = getSymmetrySegmentPairs(
            seg.x0,
            seg.y0,
            seg.x1,
            seg.y1,
            canvasW,
            canvasH,
            funToolsConfig.symmetryMode
          );
          let totalCarved = 0;
          for (let i = 0; i < symPairs.length; i++) {
            const pair = symPairs[i];
            const drawSeg =
              i === 0
                ? seg
                : {...seg, x0: pair.x0, y0: pair.y0, x1: pair.x1, y1: pair.y1};
            if (i > 0) activeSegmentsRef.current.push(drawSeg);
            const res = scrapeWaxSegment(waxCtx, {
              x0: drawSeg.x0,
              y0: drawSeg.y0,
              x1: drawSeg.x1,
              y1: drawSeg.y1,
              mode: seg.scraper.mode,
              bladeWidth: seg.scraper.bladeWidth,
              scrapeStrength: seg.scraper.scrapeStrength,
              edgeRoughness: seg.scraper.edgeRoughness,
              combTeeth: seg.scraper.combTeeth,
              pressure: seg.pressure,
              stencilMask: activeStrokeMask,
            });
            totalCarved += res.carvedCount;
            if (waxScraperConfig.shedShavings && res.samples.length > 0) {
              enqueueCrumbs(
                spawnScrapedWaxCrumbs(
                  res.samples,
                  drawSeg.x1 - drawSeg.x0,
                  drawSeg.y1 - drawSeg.y0,
                  seg.scraper.mode,
                  seg.scraper.bladeWidth,
                  activeSegmentsRef.current.length + i
                )
              );
            }
          }
          if (totalCarved > 0) {
            crayonAudio.playWaxScrape(speedFactor, seg.scraper.mode);
          }
        }
        liveAudioAccRef.current.strokeDistance += dist;
        liveAudioAccRef.current.weightedSpeed += speedFactor * dist;
        liveAudioAccRef.current.weightedPressure +=
          Math.min(1, seg.pressure / 1.25) * dist;
        strokeDistanceRef.current += dist;
        lastPosRef.current = pos;
        lastTimeRef.current = now;
        return;
      }

      if (watercolorConfig.enabled && seg.wash) {
        const washCtx = washCanvasRef.current?.getContext('2d', {
          willReadFrequently: true,
        });
        const waxCtx = waxCanvasRef.current?.getContext('2d', {
          willReadFrequently: true,
        });
        if (washCtx) {
          drawWatercolorWashSegment(washCtx, waxCtx ?? null, {
            x0: seg.x0,
            y0: seg.y0,
            x1: seg.x1,
            y1: seg.y1,
            crayon: seg.crayon,
            mode: seg.wash.mode,
            brushSize: seg.wash.brushSize,
            wetness: seg.wash.wetness,
            opacity: seg.wash.opacity,
            resistStrength: seg.wash.resistStrength,
            pressure: seg.pressure,
            strokePhase: seg.strokePhase,
            stencilMask: activeStrokeMask,
          });
          hasWashRef.current = true;
          if (now - lastWashAudioTimeRef.current > 95) {
            crayonAudio.playWashBrushSwish(
              seg.wash.wetness,
              seg.wash.mode === 'blend'
            );
            lastWashAudioTimeRef.current = now;
          }
        }
        strokeDistanceRef.current += dist;
        lastPosRef.current = pos;
        lastTimeRef.current = now;
        return;
      }

      if (chalkConfig.enabled && seg.chalk) {
        const waxCtx = waxCanvasRef.current?.getContext('2d', {
          willReadFrequently: true,
        });
        if (waxCtx) {
          const symPairs = getSymmetrySegmentPairs(
            seg.x0,
            seg.y0,
            seg.x1,
            seg.y1,
            canvasW,
            canvasH,
            funToolsConfig.symmetryMode
          );
          for (let i = 0; i < symPairs.length; i++) {
            const pair = symPairs[i];
            const drawSeg =
              i === 0
                ? seg
                : {...seg, x0: pair.x0, y0: pair.y0, x1: pair.x1, y1: pair.y1};
            if (i > 0) activeSegmentsRef.current.push(drawSeg);
            drawChalkSegment(waxCtx, {
              x0: drawSeg.x0,
              y0: drawSeg.y0,
              x1: drawSeg.x1,
              y1: drawSeg.y1,
              crayon: drawSeg.crayon,
              mode: seg.chalk.mode,
              brushSize: seg.chalk.brushSize,
              dustiness: seg.chalk.dustiness,
              opacity: seg.chalk.opacity,
              softness: seg.chalk.softness,
              pressure: drawSeg.pressure,
              strokePhase: drawSeg.strokePhase,
              stencilMask: activeStrokeMask,
              gradientStops: drawSeg.gradientStops,
              gradientAxis: drawSeg.gradientAxis,
              gradientCyclePx: drawSeg.gradientCyclePx,
            });
          }
          if (now - lastChalkAudioTimeRef.current > 75) {
            crayonAudio.playChalkStroke(speedFactor, seg.chalk.mode);
            lastChalkAudioTimeRef.current = now;
          }
        }
        strokeDistanceRef.current += dist;
        lastPosRef.current = pos;
        lastTimeRef.current = now;
        return;
      }

      const ctx = waxCanvasRef.current?.getContext('2d', {willReadFrequently: true});
      if (ctx) {
        const symPairs = getSymmetrySegmentPairs(
          seg.x0,
          seg.y0,
          seg.x1,
          seg.y1,
          canvasW,
          canvasH,
          funToolsConfig.symmetryMode
        );
        if (funToolsConfig.brushMode !== 'crayon') {
          const bm = funToolsConfig.brushMode;
          const minStep =
            bm === 'neon-glow' || bm === 'rainbow-ribbon'
              ? 6
              : bm === 'star-sparkle' ||
                  bm === 'point-star-trail' ||
                  bm === 'glitter-glue' ||
                  bm === 'fairy-dust' ||
                  bm === 'pixel-blocks'
                ? 10
                : bm === 'snowflakes' || bm === 'lightning'
                  ? 16
                  : bm === 'bubbles' ||
                      bm === 'hearts' ||
                      bm === 'paw-prints' ||
                      bm === 'flower-petals' ||
                      bm === 'butterflies' ||
                      bm === 'music-notes' ||
                      bm === 'fireworks'
                    ? 24
                    : 14;
          const stepIndex = Math.floor(strokeDistanceRef.current / minStep);
          if (
            bm === 'neon-glow' ||
            bm === 'rainbow-ribbon' ||
            strokeDistanceRef.current === 0 ||
            dist + (strokeDistanceRef.current % minStep) >= minStep
          ) {
            for (const pair of symPairs) {
              drawFunBrushDab(ctx, {
                x: pair.x1,
                y: pair.y1,
                dirX: pair.x1 - pair.x0,
                dirY: pair.y1 - pair.y0,
                mode: bm,
                activeHex: selectedCrayon.hex,
                spreadPx: funToolsConfig.spreadPx,
                itemScale: funToolsConfig.itemScale,
                partyColors: funToolsConfig.partyColors,
                glitterPalette: funToolsConfig.glitterPalette,
                pressure: seg.pressure,
                strokePhase: seg.strokePhase,
                stepIndex,
                stencilMask: activeStrokeMask,
              });
            }
            crayonAudio.playFunBrushSfx(bm);
          }
          strokeDistanceRef.current += dist;
          lastPosRef.current = pos;
          lastTimeRef.current = now;
          return;
        }
        for (let i = 0; i < symPairs.length; i++) {
          const pair = symPairs[i];
          const drawSeg = i === 0 ? seg : {...seg, x0: pair.x0, y0: pair.y0, x1: pair.x1, y1: pair.y1};
          if (i > 0) activeSegmentsRef.current.push(drawSeg);
          drawWaxCrayonSegment(ctx, {
            ...drawSeg,
            stencilMask: activeStrokeMask,
          });
        }
      }

      const crumbs = spawnWaxCrumbsForSegment({
        ...seg,
        deterministicSeed: activeSegmentsRef.current.length,
      });
      enqueueCrumbs(crumbs);

      crayonAudio.strokeMove(dist, seg.pressure, speedFactor, tipMode);
      liveAudioAccRef.current.strokeDistance += dist;
      liveAudioAccRef.current.weightedSpeed += speedFactor * dist;
      liveAudioAccRef.current.weightedPressure +=
        Math.min(1, seg.pressure / 1.25) * dist;
      liveAudioAccRef.current.isSide ||= tipMode === 'side';
      strokeDistanceRef.current += dist;
      lastPosRef.current = pos;
      lastTimeRef.current = now;
    };

    const finishStroke = () => {
      if (!isDrawingRef.current) return;
      isDrawingRef.current = false;
      activeRegionMaskRef.current = null;
      setIsActivelyDrawing(false);
      lastPosRef.current = null;
      if (!watercolorConfig.enabled && !waxScraperConfig.enabled && !chalkConfig.enabled) {
        crayonAudio.strokeEnd();
        liveAudioAccRef.current.isEndTap = true;
        if (!crayonSettings.keepTipSharp && strokeDistanceRef.current > 20) {
          const pressureWearFactor = 0.55 + pressureLevel * 0.65;
          onCrayonStrokeWear(
            selectedCrayon.id,
            Math.min(0.18, (strokeDistanceRef.current / 4200) * pressureWearFactor)
          );
        }
      }
      pushSnapshot();
    };

    const startStencilHandleDrag = (
      kind: 'move' | 'resize' | 'rotate',
      e: React.PointerEvent<SVGElement>
    ) => {
      if (!stencilState?.active || isPlayingAnimation) return;
      e.stopPropagation();
      e.currentTarget.setPointerCapture(e.pointerId);
      const cPos = toCanvasCoords(e.clientX, e.clientY);
      stencilDragRef.current = {
        kind,
        pointerId: e.pointerId,
        startX: cPos.x,
        startY: cPos.y,
        initPlacement: {...stencilState.placement},
      };
    };

    const moveStencilHandleDrag = (e: React.PointerEvent<SVGElement>) => {
      const drag = stencilDragRef.current;
      if (!drag || drag.pointerId !== e.pointerId || !onChangeStencilPlacement) {
        return;
      }
      e.stopPropagation();
      const cPos = toCanvasCoords(e.clientX, e.clientY);
      const init = drag.initPlacement;

      if (drag.kind === 'move') {
        const nx = Math.max(40, Math.min(canvasW - 40, init.cx + (cPos.x - drag.startX)));
        const ny = Math.max(40, Math.min(canvasH - 40, init.cy + (cPos.y - drag.startY)));
        onChangeStencilPlacement({...init, cx: Math.round(nx), cy: Math.round(ny)});
      } else if (drag.kind === 'resize') {
        const distFromCenter = Math.hypot(cPos.x - init.cx, cPos.y - init.cy);
        const nextRadius = Math.max(
          40,
          Math.min(320, Math.round(distFromCenter / (Math.SQRT2 * 1.32)))
        );
        onChangeStencilPlacement({...init, radius: nextRadius});
      } else if (drag.kind === 'rotate') {
        let deg =
          (Math.atan2(cPos.y - init.cy, cPos.x - init.cx) * 180) / Math.PI + 90;
        while (deg > 180) deg -= 360;
        while (deg < -180) deg += 360;
        // Soft snap every 45 deg when within 4 deg
        const snapped = Math.round(deg / 45) * 45;
        if (Math.abs(deg - snapped) < 4) deg = snapped;
        onChangeStencilPlacement({...init, rotationDeg: Math.round(deg)});
      }
    };

    const endStencilHandleDrag = (e: React.PointerEvent<SVGElement>) => {
      const drag = stencilDragRef.current;
      if (drag && drag.pointerId === e.pointerId) {
        stencilDragRef.current = null;
      }
    };

    const startStickerHandleDrag = (
      kind: 'move' | 'rotate',
      e: React.PointerEvent<SVGElement>
    ) => {
      const selId = selectedStickerIdRef.current;
      const sel = selId
        ? placedStickersRef.current.find((s) => s.id === selId)
        : null;
      if (!sel || isPlayingAnimation) return;
      e.stopPropagation();
      e.currentTarget.setPointerCapture(e.pointerId);
      const cPos = toCanvasCoords(e.clientX, e.clientY);
      rebuildOtherStickersCache(sel.id);
      stickerDragRef.current = {
        kind,
        pointerId: e.pointerId,
        startX: cPos.x,
        startY: cPos.y,
        initPlacement: {...sel.placement},
        changed: false,
      };
      if (kind === 'rotate') {
        setIsSpinningSticker(true);
      }
    };

    const moveStickerHandleDrag = (e: React.PointerEvent<SVGElement>) => {
      const drag = stickerDragRef.current;
      const selId = selectedStickerIdRef.current;
      if (!drag || !selId || drag.pointerId !== e.pointerId) return;
      e.stopPropagation();
      const cPos = toCanvasCoords(e.clientX, e.clientY);
      const init = drag.initPlacement;

      if (drag.kind === 'move') {
        const nx = Math.max(
          24,
          Math.min(canvasW - 24, init.cx + (cPos.x - drag.startX))
        );
        const ny = Math.max(
          24,
          Math.min(canvasH - 24, init.cy + (cPos.y - drag.startY))
        );
        if (Math.hypot(nx - init.cx, ny - init.cy) > 0.6) {
          drag.changed = true;
          applyStickerTransform(selId, {cx: nx, cy: ny}, {useCache: true});
        }
      } else {
        let deg =
          (Math.atan2(cPos.y - init.cy, cPos.x - init.cx) * 180) / Math.PI + 90;
        deg = normalizeAngleDeg(deg);
        if (e.shiftKey) {
          deg = Math.round(deg / 15) * 15;
        } else {
          const snapped = Math.round(deg / 90) * 90;
          if (Math.abs(deg - snapped) < 3) deg = snapped;
        }
        deg = normalizeAngleDeg(Math.round(deg));
        drag.changed = true;
        applyStickerTransform(
          selId,
          {rotationDeg: deg},
          {useCache: true}
        );
      }
    };

    const endStickerHandleDrag = (e: React.PointerEvent<SVGElement>) => {
      const drag = stickerDragRef.current;
      if (!drag || drag.pointerId !== e.pointerId) return;
      e.stopPropagation();
      stickerDragRef.current = null;
      setIsSpinningSticker(false);
      if (drag.changed) {
        pushSnapshot();
      }
    };

    // Two-finger touch twist/rotate gesture on the paper sheet for the active placed sticker
    const handleContainerPointerDownCapture = (
      e: React.PointerEvent<HTMLDivElement>
    ) => {
      if (e.pointerType !== 'touch' || isPlayingAnimation) return;
      touchPointsRef.current.set(e.pointerId, {x: e.clientX, y: e.clientY});
      const selId = selectedStickerIdRef.current;
      if (touchPointsRef.current.size === 2 && selId) {
        const sel = placedStickersRef.current.find((s) => s.id === selId);
        if (!sel) return;
        const pts = Array.from(touchPointsRef.current.values());
        const startAngleDeg =
          (Math.atan2(pts[1].y - pts[0].y, pts[1].x - pts[0].x) * 180) / Math.PI;
        isDrawingRef.current = false;
        rebuildOtherStickersCache(sel.id);
        touchTwistRef.current = {
          stickerId: sel.id,
          startAngleDeg,
          initRotationDeg: sel.placement.rotationDeg,
          changed: false,
        };
        setIsSpinningSticker(true);
      }
    };

    const handleContainerPointerMoveCapture = (
      e: React.PointerEvent<HTMLDivElement>
    ) => {
      if (e.pointerType !== 'touch') return;
      if (touchPointsRef.current.has(e.pointerId)) {
        touchPointsRef.current.set(e.pointerId, {x: e.clientX, y: e.clientY});
      }
      const twist = touchTwistRef.current;
      if (twist && touchPointsRef.current.size >= 2) {
        const pts = Array.from(touchPointsRef.current.values());
        const currAngleDeg =
          (Math.atan2(pts[1].y - pts[0].y, pts[1].x - pts[0].x) * 180) / Math.PI;
        const delta = currAngleDeg - twist.startAngleDeg;
        const nextDeg = normalizeAngleDeg(
          Math.round(twist.initRotationDeg + delta)
        );
        twist.changed = true;
        applyStickerTransform(
          twist.stickerId,
          {rotationDeg: nextDeg},
          {useCache: true}
        );
      }
    };

    const handleContainerPointerUpCapture = (
      e: React.PointerEvent<HTMLDivElement>
    ) => {
      if (e.pointerType !== 'touch') return;
      touchPointsRef.current.delete(e.pointerId);
      const twist = touchTwistRef.current;
      if (twist && touchPointsRef.current.size < 2) {
        touchTwistRef.current = null;
        setIsSpinningSticker(false);
        if (twist.changed) {
          pushSnapshot();
        }
      }
    };

    const clampedZoom = Math.min(200, Math.max(50, canvasSettings.zoomPercent));
    const cornerRadiusClass =
      canvasSettings.paperCorners === 'rounded'
        ? 'rounded-[24px]'
        : canvasSettings.paperCorners === 'soft'
          ? 'rounded-[12px]'
          : 'rounded-[3px]';
    const frameRingClass =
      canvasSettings.frameStyle === 'crimson'
        ? 'ring-4 ring-[#DC2626] ring-offset-2 ring-offset-[#F5F0E6]'
        : canvasSettings.frameStyle === 'wood'
          ? 'ring-[8px] ring-[#6B4423] ring-offset-1 ring-offset-[#3D2612]'
          : canvasSettings.frameStyle === 'hairline'
            ? 'ring-2 ring-[#3F3A32]/60'
            : canvasSettings.frameStyle === 'gallery-mat'
              ? 'ring-[10px] ring-[#F5F1E8] ring-offset-2 ring-offset-[#B5A895]'
              : canvasSettings.frameStyle === 'kraft-board'
                ? 'ring-[7px] ring-[#B68D5C] ring-offset-1 ring-offset-[#7A5934]'
                : canvasSettings.frameStyle === 'pastel-frame'
                  ? 'ring-[6px] ring-[#93C5FD] ring-offset-2 ring-offset-[#ECFDF5]'
                  : canvasSettings.frameStyle === 'midnight'
                    ? 'ring-[6px] ring-[#1E293B] ring-offset-2 ring-offset-[#0F172A]'
                    : 'ring-1 ring-black/10';

    return (
      <div className="relative w-full overflow-x-auto flex items-center justify-center py-1">
        {/* Paper Sheet Frame with Subtle Studio Masking Tape Corners */}
        <div
          ref={containerRef}
          onPointerDownCapture={handleContainerPointerDownCapture}
          onPointerMoveCapture={handleContainerPointerMoveCapture}
          onPointerUpCapture={handleContainerPointerUpCapture}
          onPointerCancelCapture={handleContainerPointerUpCapture}
          onPointerLeave={() => {
            isOverStickerUiRef.current = false;
            setIsOverStickerUi(false);
            setCursorPos((prev) => ({...prev, visible: false}));
          }}
          style={(() => {
            const fitBaseW =
              canvasH > canvasW
                ? Math.min(canvasW, Math.round((760 * canvasW) / canvasH))
                : Math.min(1440, canvasW);
            return {
              aspectRatio: `${canvasW} / ${canvasH}`,
              width:
                clampedZoom === 100
                  ? '100%'
                  : clampedZoom > 100
                    ? `${Math.round((fitBaseW * clampedZoom) / 100)}px`
                    : `${clampedZoom}%`,
              maxWidth:
                clampedZoom === 100
                  ? `${fitBaseW}px`
                  : clampedZoom > 100
                    ? 'none'
                    : `${Math.round((fitBaseW * clampedZoom) / 100)}px`,
              flexShrink: clampedZoom > 100 ? 0 : undefined,
              boxShadow: `0 20px 48px -14px rgba(35,25,10,${(0.46 * canvasSettings.shadowStrength).toFixed(2)}), 0 2px 8px rgba(0,0,0,${(0.16 * canvasSettings.shadowStrength).toFixed(2)})`,
            };
          })()}
          className={`relative ${cornerRadiusClass} overflow-hidden bg-[#FAF8F4] transition-[max-width,width,box-shadow,border-radius] duration-200 mx-auto ${frameRingClass}`}
        >
          {/* Decorative Corner Masking Tape Strips */}
          {canvasSettings.showCornerTape && (
            <>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-1.5 -left-5 z-20 w-16 h-5 bg-[#EDE2C2]/75 border border-[#D4C49A]/60 -rotate-45 shadow-xs"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-1.5 -right-5 z-20 w-16 h-5 bg-[#EDE2C2]/75 border border-[#D4C49A]/60 rotate-45 shadow-xs"
              />
            </>
          )}

          {/* Optional Paper Edge Vignette Overlay (visual studio depth) */}
          {canvasSettings.edgeVignette > 0 && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-[17]"
              style={{
                boxShadow: `inset 0 0 ${Math.round(44 + canvasSettings.edgeVignette * 96)}px rgba(38,24,10,${(0.42 * canvasSettings.edgeVignette).toFixed(2)})`,
              }}
            />
          )}

          {/* Non-exported Composition Aspect Ratio Framing Mask */}
          {canvasSettings.aspectMask !== 'full' && (
            <svg
              aria-hidden="true"
              viewBox={`0 0 ${canvasW} ${canvasH}`}
              className="pointer-events-none absolute inset-0 z-[17] w-full h-full"
            >
              {(() => {
                let x = 0;
                let y = 0;
                let w = canvasW;
                let h = canvasH;
                if (canvasSettings.aspectMask === 'square') {
                  w = canvasH;
                  x = (canvasW - w) / 2;
                } else if (canvasSettings.aspectMask === 'portrait') {
                  w = Math.round((canvasH * 3) / 4);
                  x = (canvasW - w) / 2;
                } else if (canvasSettings.aspectMask === 'cinema') {
                  h = Math.round(canvasW / 2.35);
                  y = (canvasH - h) / 2;
                }
                const outer = `M0,0 L${canvasW},0 L${canvasW},${canvasH} L0,${canvasH} Z`;
                const inner = `M${x},${y} L${x + w},${y} L${x + w},${y + h} L${x},${y + h} Z`;
                return (
                  <g>
                    <path
                      d={`${outer} ${inner}`}
                      fill="rgba(22, 18, 14, 0.36)"
                      fillRule="evenodd"
                    />
                    <rect
                      x={x}
                      y={y}
                      width={w}
                      height={h}
                      fill="none"
                      stroke="rgba(255,255,255,0.75)"
                      strokeWidth="2"
                      strokeDasharray="10 6"
                    />
                  </g>
                );
              })()}
            </svg>
          )}

          {/* Non-exported Composition Guide Overlay */}
          {canvasSettings.guideMode !== 'none' && (
            <svg
              aria-hidden="true"
              viewBox={`0 0 ${canvasW} ${canvasH}`}
              className="pointer-events-none absolute inset-0 z-[18] w-full h-full"
              style={{opacity: canvasSettings.guideOpacity}}
            >
              {canvasSettings.guideMode === 'thirds' && (
                <g stroke={canvasSettings.guideColor} strokeWidth="1.5" fill="none">
                  <line x1={canvasW / 3} y1={0} x2={canvasW / 3} y2={canvasH} />
                  <line x1={(canvasW * 2) / 3} y1={0} x2={(canvasW * 2) / 3} y2={canvasH} />
                  <line x1={0} y1={canvasH / 3} x2={canvasW} y2={canvasH / 3} />
                  <line x1={0} y1={(canvasH * 2) / 3} x2={canvasW} y2={(canvasH * 2) / 3} />
                </g>
              )}
              {canvasSettings.guideMode === 'crosshair' && (
                <g stroke={canvasSettings.guideColor} strokeWidth="1.5" strokeDasharray="8 6" fill="none">
                  <line x1={canvasW / 2} y1={0} x2={canvasW / 2} y2={canvasH} />
                  <line x1={0} y1={canvasH / 2} x2={canvasW} y2={canvasH / 2} />
                  <circle cx={canvasW / 2} cy={canvasH / 2} r={90} />
                </g>
              )}
              {canvasSettings.guideMode === 'diagonal' && (
                <g stroke={canvasSettings.guideColor} strokeWidth="1.5" fill="none">
                  <line x1={0} y1={0} x2={canvasW} y2={canvasH} />
                  <line x1={canvasW} y1={0} x2={0} y2={canvasH} />
                  <polygon
                    points={`${canvasW / 2},0 ${canvasW},${canvasH / 2} ${canvasW / 2},${canvasH} 0,${canvasH / 2}`}
                    strokeDasharray="7 6"
                  />
                </g>
              )}
              {canvasSettings.guideMode === 'safe-margin' && (
                <g stroke={canvasSettings.guideColor} strokeWidth="1.5" fill="none">
                  <rect
                    x={Math.round(canvasW * 0.04)}
                    y={Math.round(canvasH * 0.04)}
                    width={Math.round(canvasW * 0.92)}
                    height={Math.round(canvasH * 0.92)}
                    strokeDasharray="10 6"
                  />
                  <rect
                    x={Math.round(canvasW * 0.09)}
                    y={Math.round(canvasH * 0.09)}
                    width={Math.round(canvasW * 0.82)}
                    height={Math.round(canvasH * 0.82)}
                  />
                  <line x1={canvasW / 2 - 24} y1={canvasH / 2} x2={canvasW / 2 + 24} y2={canvasH / 2} />
                  <line x1={canvasW / 2} y1={canvasH / 2 - 24} x2={canvasW / 2} y2={canvasH / 2 + 24} />
                </g>
              )}
              {canvasSettings.guideMode === 'grid' && (
                <defs>
                  <pattern
                    id="canvas-guide-grid"
                    width={canvasSettings.guideSpacing}
                    height={canvasSettings.guideSpacing}
                    patternUnits="userSpaceOnUse"
                  >
                    <path
                      d={`M ${canvasSettings.guideSpacing} 0 L 0 0 0 ${canvasSettings.guideSpacing}`}
                      fill="none"
                      stroke={canvasSettings.guideColor}
                      strokeWidth="1"
                    />
                  </pattern>
                </defs>
              )}
              {canvasSettings.guideMode === 'grid' && (
                <rect width={canvasW} height={canvasH} fill="url(#canvas-guide-grid)" />
              )}
              {canvasSettings.guideMode === 'dots' && (
                <>
                  <defs>
                    <pattern
                      id="canvas-guide-dots"
                      width={canvasSettings.guideSpacing}
                      height={canvasSettings.guideSpacing}
                      patternUnits="userSpaceOnUse"
                    >
                      <circle cx={2} cy={2} r={2} fill={canvasSettings.guideColor} />
                    </pattern>
                  </defs>
                  <rect width={canvasW} height={canvasH} fill="url(#canvas-guide-dots)" />
                </>
              )}
              {canvasSettings.guideMode === 'isometric' && (
                <>
                  <defs>
                    <pattern
                      id="canvas-guide-iso"
                      width={canvasSettings.guideSpacing}
                      height={Math.round(canvasSettings.guideSpacing * 0.577)}
                      patternUnits="userSpaceOnUse"
                    >
                      <path
                        d={`M 0 0 L ${canvasSettings.guideSpacing} ${Math.round(canvasSettings.guideSpacing * 0.577)} M ${canvasSettings.guideSpacing} 0 L 0 ${Math.round(canvasSettings.guideSpacing * 0.577)}`}
                        fill="none"
                        stroke={canvasSettings.guideColor}
                        strokeWidth="1"
                      />
                    </pattern>
                  </defs>
                  <rect width={canvasW} height={canvasH} fill="url(#canvas-guide-iso)" />
                </>
              )}
            </svg>
          )}

          {/* Non-exported Symmetry Axis Guides */}
          {funToolsConfig.symmetryMode !== 'off' && (
            <svg
              aria-hidden="true"
              viewBox={`0 0 ${canvasW} ${canvasH}`}
              className="pointer-events-none absolute inset-0 z-[18] w-full h-full opacity-45"
            >
              {(funToolsConfig.symmetryMode === 'mirror-h' ||
                funToolsConfig.symmetryMode === 'quad') && (
                <line
                  x1={canvasW / 2}
                  y1={0}
                  x2={canvasW / 2}
                  y2={canvasH}
                  stroke="#DB2777"
                  strokeWidth="1.5"
                  strokeDasharray="6 6"
                />
              )}
              {(funToolsConfig.symmetryMode === 'mirror-v' ||
                funToolsConfig.symmetryMode === 'quad') && (
                <line
                  x1={0}
                  y1={canvasH / 2}
                  x2={canvasW}
                  y2={canvasH / 2}
                  stroke="#DB2777"
                  strokeWidth="1.5"
                  strokeDasharray="6 6"
                />
              )}
              {funToolsConfig.symmetryMode === 'mirror-diag' && (() => {
                const cx = canvasW / 2;
                const cy = canvasH / 2;
                const r = Math.hypot(canvasW, canvasH);
                const d = r * Math.SQRT1_2;
                return (
                  <g stroke="#DB2777" strokeWidth="1.5" strokeDasharray="6 6">
                    <line x1={cx - d} y1={cy - d} x2={cx + d} y2={cy + d} />
                    <line x1={cx - d} y1={cy + d} x2={cx + d} y2={cy - d} />
                    <circle
                      cx={cx}
                      cy={cy}
                      r={8}
                      fill="#DB2777"
                      fillOpacity={0.2}
                      strokeDasharray="none"
                    />
                  </g>
                );
              })()}
              {(funToolsConfig.symmetryMode === 'radial-6' ||
                funToolsConfig.symmetryMode === 'radial-8' ||
                funToolsConfig.symmetryMode === 'radial-12' ||
                funToolsConfig.symmetryMode === 'kaleido-12') && (
                <g stroke="#DB2777" strokeWidth="1.25" strokeDasharray="5 6">
                  {Array.from({
                    length:
                      funToolsConfig.symmetryMode === 'radial-12' ||
                      funToolsConfig.symmetryMode === 'kaleido-12'
                        ? 6
                        : funToolsConfig.symmetryMode === 'radial-8'
                          ? 4
                          : 3,
                  }).map((_, i) => {
                    const count =
                      funToolsConfig.symmetryMode === 'radial-12' ||
                      funToolsConfig.symmetryMode === 'kaleido-12'
                        ? 6
                        : funToolsConfig.symmetryMode === 'radial-8'
                          ? 4
                          : 3;
                    const angle = (Math.PI * i) / count;
                    const r = Math.hypot(canvasW, canvasH);
                    const cx = canvasW / 2;
                    const cy = canvasH / 2;
                    return (
                      <line
                        key={i}
                        x1={cx - Math.cos(angle) * r}
                        y1={cy - Math.sin(angle) * r}
                        x2={cx + Math.cos(angle) * r}
                        y2={cy + Math.sin(angle) * r}
                      />
                    );
                  })}
                  <circle
                    cx={canvasW / 2}
                    cy={canvasH / 2}
                    r={funToolsConfig.symmetryMode === 'kaleido-12' ? 18 : 10}
                    fill="#DB2777"
                    fillOpacity={0.2}
                    stroke="#DB2777"
                    strokeDasharray={
                      funToolsConfig.symmetryMode === 'kaleido-12' ? '3 3' : 'none'
                    }
                  />
                </g>
              )}
            </svg>
          )}

          {/* Non-exported Text Tool Ghost Preview */}
          {textToolConfig.enabled &&
            textToolConfig.text.trim() &&
            cursorPos.visible &&
            !isPlayingAnimation && (
              <svg
                aria-hidden="true"
                viewBox={`0 0 ${canvasW} ${canvasH}`}
                className="pointer-events-none absolute inset-0 z-[19] w-full h-full opacity-55"
              >
                <g
                  transform={`translate(${cursorPos.canvasX} ${cursorPos.canvasY}) rotate(${textToolConfig.rotationDeg})`}
                  style={{
                    fontFamily: getTextFontPreset(textToolConfig.fontId).cssFamily,
                    fontWeight: textToolConfig.bold ? 800 : 500,
                    fontStyle: textToolConfig.italic ? 'italic' : 'normal',
                    fontSize: `${textToolConfig.fontSize}px`,
                  }}
                >
                  {textToolConfig.text.split('\n').map((line, idx, arr) => {
                    const lh = textToolConfig.fontSize * 1.16;
                    const yOff = (idx - (arr.length - 1) / 2) * lh;
                    const anchor =
                      textToolConfig.align === 'left'
                        ? 'start'
                        : textToolConfig.align === 'right'
                          ? 'end'
                          : 'middle';
                    return (
                      <text
                        key={idx}
                        x={0}
                        y={yOff}
                        textAnchor={anchor}
                        dominantBaseline="central"
                        fill={
                          textToolConfig.fillMode === 'outline'
                            ? 'none'
                            : selectedCrayon.hex
                        }
                        stroke={
                          textToolConfig.fillMode === 'outline'
                            ? selectedCrayon.hex
                            : textToolConfig.outlineEnabled
                              ? textToolConfig.outlineColor
                              : 'none'
                        }
                        strokeWidth={
                          textToolConfig.fillMode === 'outline'
                            ? Math.max(2, textToolConfig.fontSize * 0.06)
                            : Math.max(2, textToolConfig.fontSize * 0.12)
                        }
                        strokeLinejoin="round"
                        style={{paintOrder: 'stroke fill'}}
                      >
                        {line}
                      </text>
                    );
                  })}
                </g>
              </svg>
            )}

          {/* Layer 1: Textured Paper Stock */}
          <canvas
            ref={paperCanvasRef}
            width={initialDimsRef.current.w}
            height={initialDimsRef.current.h}
            className="absolute inset-0 w-full h-full pointer-events-none"
          />

          {/* Optional Tracing Guide Underlay (never exported) */}
          {tracePhoto && tracePhoto.visible && (
            <img
              src={tracePhoto.url}
              alt="Tracing reference guide"
              draggable={false}
              style={{opacity: tracePhoto.opacity}}
              className={`absolute inset-0 z-[5] w-full h-full pointer-events-none select-none ${
                tracePhoto.fit === 'cover'
                  ? 'object-cover'
                  : 'object-contain p-[3%]'
              }`}
            />
          )}

          {/* Optional Onion Skin Layer (prev=coral red, next=cobalt blue; never exported) */}
          <canvas
            ref={onionCanvasRef}
            width={initialDimsRef.current.w}
            height={initialDimsRef.current.h}
            className="absolute inset-0 z-[6] w-full h-full pointer-events-none"
          />

          {/* Layer 1.5: Watercolor Wash Layer (absorbs into paper valleys & repelled by wax) */}
          <canvas
            ref={washCanvasRef}
            width={initialDimsRef.current.w}
            height={initialDimsRef.current.h}
            className="absolute inset-0 z-[8] w-full h-full pointer-events-none"
          />

          {/* Layer 2: Wax Crayon Strokes */}
          <canvas
            ref={waxCanvasRef}
            width={initialDimsRef.current.w}
            height={initialDimsRef.current.h}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={finishStroke}
            onPointerCancel={finishStroke}
            className={`relative z-10 w-full h-full touch-none ${
              isPlayingAnimation
                ? 'cursor-default'
                : stickerSelectMode
                  ? 'cursor-pointer'
                  : resolvedCursorSettings.mode === 'system'
                    ? 'cursor-crosshair'
                    : 'cursor-none'
            }`}
          />

          {/* Layer 2.2: Non-Destructive Placed Stickers & Stamps Layer (freely selectable & spinnable) */}
          <canvas
            ref={stickerLayerCanvasRef}
            width={initialDimsRef.current.w}
            height={initialDimsRef.current.h}
            className="absolute inset-0 z-[11] w-full h-full pointer-events-none"
          />

          {/* Layer 2.5: Optional 3D Surface Relief Bump Lighting */}
          {paperDeepRelief && (
            <canvas
              ref={reliefCanvasRef}
              width={appliedDimsRef.current.w}
              height={appliedDimsRef.current.h}
              className="absolute inset-0 z-[12] w-full h-full pointer-events-none mix-blend-soft-light opacity-55"
            />
          )}

          {/* Layer 2.75: Protected Coloring Book Line-Art Layer */}
          <canvas
            ref={coloringLineCanvasRef}
            width={initialDimsRef.current.w}
            height={initialDimsRef.current.h}
            style={{opacity: coloringPageConfig.lineOpacity}}
            className="absolute inset-0 z-[13] w-full h-full pointer-events-none"
          />

          {/* Layer 3: Settled Wax Crumbs & Flakes */}
          <canvas
            ref={crumbsCanvasRef}
            width={initialDimsRef.current.w}
            height={initialDimsRef.current.h}
            className="absolute inset-0 z-[15] w-full h-full pointer-events-none"
          />

          {/* Layer 4: Airborne Scattering Wax Crumbs */}
          <canvas
            ref={activeCrumbsCanvasRef}
            width={initialDimsRef.current.w}
            height={initialDimsRef.current.h}
            className="absolute inset-0 z-[16] w-full h-full pointer-events-none"
          />

          {/* Layer 5: Non-Exported Interactive Stencil Overlay & Wax Stamp Preview */}
          {!isPlayingAnimation &&
            !fillBucketConfig.enabled &&
            !stickerStampConfig.enabled &&
            stencilState?.active && (
            <svg
              viewBox={`0 0 ${canvasW} ${canvasH}`}
              className="absolute inset-0 z-[18] w-full h-full pointer-events-none select-none"
            >
              {(() => {
                const p = stencilState.placement;
                const shape = getStencilShapeById(p.shapeId);

                if (stencilState.mode === 'stamp') {
                  if (!cursorPos.visible) return null;
                  const gx = cursorPos.canvasX;
                  const gy = cursorPos.canvasY;
                  const mainPath = contoursToSvgPath(
                    shape.contours,
                    gx,
                    gy,
                    p.radius,
                    p.rotationDeg
                  );
                  const detailPath = shape.detailContours
                    ? contoursToSvgPath(
                        shape.detailContours,
                        gx,
                        gy,
                        p.radius,
                        p.rotationDeg
                      )
                    : '';
                  const showFill = stencilState.stampStyle !== 'outline';
                  const showStroke = stencilState.stampStyle !== 'fill';
                  return (
                    <g>
                      {shape.openTrackWidth ? (
                        <path
                          d={mainPath}
                          fill="none"
                          stroke={selectedCrayon.hex}
                          strokeOpacity="0.48"
                          strokeWidth={Math.max(8, shape.openTrackWidth * p.radius)}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      ) : (
                        <>
                          <path
                            d={mainPath}
                            fill={showFill ? selectedCrayon.hex : 'none'}
                            fillOpacity={showFill ? 0.34 : 0}
                            stroke={showStroke ? selectedCrayon.hex : '#1F1B16'}
                            strokeOpacity={showStroke ? 0.9 : 0.45}
                            strokeWidth={showStroke ? 3.2 : 1.5}
                            strokeDasharray={showStroke ? undefined : '6 4'}
                            strokeLinejoin="round"
                          />
                          {detailPath && (
                            <path
                              d={detailPath}
                              fill="none"
                              stroke={selectedCrayon.hex}
                              strokeOpacity="0.72"
                              strokeWidth="2.4"
                              strokeLinecap="round"
                            />
                          )}
                        </>
                      )}
                      {/* Stamp Center Crosshair */}
                      <line
                        x1={gx - 10}
                        y1={gy}
                        x2={gx + 10}
                        y2={gy}
                        stroke="#1F1B16"
                        strokeOpacity="0.55"
                        strokeWidth="1.4"
                      />
                      <line
                        x1={gx}
                        y1={gy - 10}
                        x2={gx}
                        y2={gy + 10}
                        stroke="#1F1B16"
                        strokeOpacity="0.55"
                        strokeWidth="1.4"
                      />
                    </g>
                  );
                }

                // Translucent Drafting Stencil Plate + Cutout Hole + Handles
                const plateHalf = Math.min(360, Math.max(122, p.radius * 1.32));
                const cutoutPath = contoursToSvgPath(
                  shape.contours,
                  0,
                  0,
                  p.radius,
                  0
                );
                const detailPath = shape.detailContours
                  ? contoursToSvgPath(shape.detailContours, 0, 0, p.radius, 0)
                  : '';
                const outerPlate = `M${-plateHalf},${-plateHalf} L${plateHalf},${-plateHalf} L${plateHalf},${plateHalf} L${-plateHalf},${plateHalf} Z`;

                return (
                  <g transform={`translate(${p.cx} ${p.cy}) rotate(${p.rotationDeg})`}>
                    {/* Frosted acetate drafting card with cutout window */}
                    {shape.openTrackWidth ? (
                      <>
                        <rect
                          x={-plateHalf}
                          y={-plateHalf}
                          width={plateHalf * 2}
                          height={plateHalf * 2}
                          rx="14"
                          fill="#007A33"
                          fillOpacity={stencilState.clipToStencil ? 0.13 : 0.08}
                          stroke="#007A33"
                          strokeOpacity="0.5"
                          strokeWidth="2"
                        />
                        <path
                          d={cutoutPath}
                          fill="none"
                          stroke="#FAF8F4"
                          strokeOpacity="0.72"
                          strokeWidth={Math.max(8, shape.openTrackWidth * p.radius)}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                        <path
                          d={cutoutPath}
                          fill="none"
                          stroke="#007A33"
                          strokeOpacity="0.82"
                          strokeWidth="2"
                          strokeDasharray="7 5"
                          strokeLinecap="round"
                        />
                      </>
                    ) : (
                      <>
                        <path
                          d={`${outerPlate} ${cutoutPath}`}
                          fillRule="evenodd"
                          fill="#007A33"
                          fillOpacity={stencilState.clipToStencil ? 0.14 : 0.08}
                          stroke="#007A33"
                          strokeOpacity="0.45"
                          strokeWidth="2"
                        />
                        <path
                          d={cutoutPath}
                          fill="none"
                          stroke="#007A33"
                          strokeOpacity="0.85"
                          strokeWidth="2.2"
                          strokeDasharray="7 5"
                          strokeLinejoin="round"
                        />
                        {detailPath && (
                          <path
                            d={detailPath}
                            fill="none"
                            stroke="#007A33"
                            strokeOpacity="0.52"
                            strokeWidth="1.6"
                            strokeDasharray="4 4"
                            strokeLinecap="round"
                          />
                        )}
                      </>
                    )}

                    {/* Top Rotate Knob */}
                    <line
                      x1="0"
                      y1={-plateHalf}
                      x2="0"
                      y2={-plateHalf - 26}
                      stroke="#007A33"
                      strokeOpacity="0.75"
                      strokeWidth="2"
                    />
                    <g
                      className="pointer-events-auto cursor-grab active:cursor-grabbing"
                      onPointerDown={(e) => startStencilHandleDrag('rotate', e)}
                      onPointerMove={moveStencilHandleDrag}
                      onPointerUp={endStencilHandleDrag}
                      onPointerCancel={endStencilHandleDrag}
                    >
                      <circle
                        cx="0"
                        cy={-plateHalf - 30}
                        r="11"
                        fill="#FCF9F2"
                        stroke="#007A33"
                        strokeWidth="2.2"
                      />
                      <path
                        d={`M -4,${-plateHalf - 31} A 4.2 4.2 0 1 1 3.5,${-plateHalf - 28}`}
                        fill="none"
                        stroke="#007A33"
                        strokeWidth="1.7"
                        strokeLinecap="round"
                      />
                    </g>

                    {/* Bottom Move Grab Tab */}
                    <g
                      className="pointer-events-auto cursor-grab active:cursor-grabbing"
                      onPointerDown={(e) => startStencilHandleDrag('move', e)}
                      onPointerMove={moveStencilHandleDrag}
                      onPointerUp={endStencilHandleDrag}
                      onPointerCancel={endStencilHandleDrag}
                    >
                      <rect
                        x="-42"
                        y={plateHalf - 12}
                        width="84"
                        height="24"
                        rx="6"
                        fill="#007A33"
                        stroke="#FCF9F2"
                        strokeWidth="1.8"
                      />
                      <text
                        x="0"
                        y={plateHalf + 4}
                        textAnchor="middle"
                        fill="#FFFFFF"
                        fontSize="12"
                        fontWeight="700"
                        fontFamily="system-ui, sans-serif"
                      >
                        MOVE
                      </text>
                    </g>

                    {/* Bottom-Right Resize Corner Knob */}
                    <g
                      className="pointer-events-auto cursor-nwse-resize"
                      onPointerDown={(e) => startStencilHandleDrag('resize', e)}
                      onPointerMove={moveStencilHandleDrag}
                      onPointerUp={endStencilHandleDrag}
                      onPointerCancel={endStencilHandleDrag}
                    >
                      <circle
                        cx={plateHalf}
                        cy={plateHalf}
                        r="11"
                        fill="#FCF9F2"
                        stroke="#007A33"
                        strokeWidth="2.2"
                      />
                      <path
                        d={`M ${plateHalf - 4},${plateHalf - 4} L ${plateHalf + 4},${plateHalf + 4}`}
                        stroke="#007A33"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                      />
                    </g>
                  </g>
                );
              })()}
            </svg>
          )}

          {/* Non-Exported Live Fill Bucket Target Cursor */}
          {!isPlayingAnimation &&
            fillBucketConfig.enabled &&
            !stickerSelectMode &&
            !isOverStickerUi &&
            !isSpinningSticker &&
            cursorPos.visible &&
            !cursorPos.isTouch && (
              <div
                aria-hidden="true"
                style={{
                  transform: `translate3d(${cursorPos.x}px, ${cursorPos.y}px, 0)`,
                }}
                className="pointer-events-none absolute top-0 left-0 z-30 will-change-transform"
              >
                <div className="-translate-x-1/2 -translate-y-1/2 w-7 h-7 rounded-full border-2 border-[#0F766E] bg-[#0F766E]/10 shadow-[0_0_0_1.5px_rgba(255,255,255,0.85)] flex items-center justify-center">
                  <div
                    className="w-2.5 h-2.5 rounded-full ring-1 ring-white"
                    style={{background: getCrayonSwatchBackground(selectedCrayon)}}
                  />
                </div>
                <div className="w-4 h-[1.5px] bg-[#0F766E]/80 -translate-x-1/2 -translate-y-[14px] pointer-events-none" />
                <div className="h-4 w-[1.5px] bg-[#0F766E]/80 -translate-x-[0.75px] -translate-y-[23px] pointer-events-none" />
              </div>
            )}

          {/* Non-Exported Compact Corner Button to Select & Spin Any Placed Sticker */}
          {!isPlayingAnimation &&
            placedStickerCount > 0 &&
            !selectedSticker && (
              <div
                onPointerEnter={() => {
                  isOverStickerUiRef.current = true;
                  setIsOverStickerUi(true);
                }}
                onPointerLeave={() => {
                  isOverStickerUiRef.current = false;
                  setIsOverStickerUi(false);
                }}
                className="absolute top-3 right-3 z-[24] flex items-center gap-1.5"
              >
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    if (stickerSelectMode) {
                      setStickerSelectMode(false);
                    } else {
                      setStickerSelectMode(true);
                      const last =
                        placedStickersRef.current[
                          placedStickersRef.current.length - 1
                        ];
                      if (last) syncSelectedStickerFromList(last.id);
                    }
                  }}
                  title={
                    stickerSelectMode
                      ? 'Exit sticker spin mode'
                      : 'Select and spin placed stickers'
                  }
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border shadow-sm transition-colors cursor-pointer whitespace-nowrap backdrop-blur-[2px] ${
                    stickerSelectMode
                      ? 'bg-[#C2410C] text-white border-[#9A3412]'
                      : 'bg-[#FCF9F2]/95 text-[#9A3412] border-[#E2C8B6] hover:bg-[#FFF3EB]'
                  }`}
                >
                  {stickerSelectMode ? (
                    <MousePointerClick className="w-3.5 h-3.5" />
                  ) : (
                    <RotateCw className="w-3.5 h-3.5" />
                  )}
                  <span>
                    {stickerSelectMode
                      ? 'Tap a sticker · Done'
                      : `Spin Stickers (${placedStickerCount})`}
                  </span>
                </button>
              </div>
            )}

          {/* Non-Exported Selected Placed Sticker Selection Ring & Rotate Handle */}
          {!isPlayingAnimation && selectedSticker && (() => {
            const p = selectedSticker.placement;
            const ringR = Math.max(46, p.radius * 1.04);
            const handleDist = ringR + 34;
            const deg = Math.round(p.rotationDeg);
            const accent =
              selectedSticker.mode === 'wax-stamp' ? '#7C2D12' : '#C2410C';
            const badgeText = `${deg}°`;
            return (
              <svg
                viewBox={`0 0 ${canvasW} ${canvasH}`}
                className="absolute inset-0 z-[25] w-full h-full pointer-events-none select-none overflow-visible"
                aria-label="Selected placed sticker rotation controls"
              >
                <g transform={`translate(${p.cx} ${p.cy}) rotate(${p.rotationDeg})`}>
                  {/* Soft halo + dashed circular selection ring */}
                  <circle
                    cx="0"
                    cy="0"
                    r={ringR}
                    fill="none"
                    stroke="#FCF9F2"
                    strokeOpacity="0.82"
                    strokeWidth="4.5"
                  />
                  <circle
                    cx="0"
                    cy="0"
                    r={ringR}
                    fill="none"
                    stroke={accent}
                    strokeWidth="2.2"
                    strokeDasharray="8 5"
                  />

                  {/* Cardinal compass tick marks for effortless angle reading */}
                  <line
                    x1={-ringR - 5}
                    y1="0"
                    x2={-ringR + 5}
                    y2="0"
                    stroke={accent}
                    strokeWidth="1.8"
                  />
                  <line
                    x1={ringR - 5}
                    y1="0"
                    x2={ringR + 5}
                    y2="0"
                    stroke={accent}
                    strokeWidth="1.8"
                  />
                  <line
                    x1="0"
                    y1={ringR - 5}
                    x2="0"
                    y2={ringR + 5}
                    stroke={accent}
                    strokeWidth="1.8"
                  />

                  {/* Interior drag-to-move hit area */}
                  <circle
                    cx="0"
                    cy="0"
                    r={ringR * 0.88}
                    fill="transparent"
                    className="pointer-events-auto cursor-move"
                    onPointerEnter={() => {
                      isOverStickerUiRef.current = true;
                      setIsOverStickerUi(true);
                    }}
                    onPointerLeave={() => {
                      isOverStickerUiRef.current = false;
                      setIsOverStickerUi(false);
                    }}
                    onPointerDown={(e) => startStickerHandleDrag('move', e)}
                    onPointerMove={moveStickerHandleDrag}
                    onPointerUp={endStickerHandleDrag}
                    onPointerCancel={endStickerHandleDrag}
                  />

                  {/* Rotate handle stem */}
                  <line
                    x1="0"
                    y1={-ringR}
                    x2="0"
                    y2={-handleDist + 16}
                    stroke="#FCF9F2"
                    strokeWidth="4.5"
                    strokeLinecap="round"
                  />
                  <line
                    x1="0"
                    y1={-ringR}
                    x2="0"
                    y2={-handleDist + 16}
                    stroke={accent}
                    strokeWidth="2.2"
                    strokeLinecap="round"
                  />

                  {/* Interactive Rotate Handle Knob */}
                  <g
                    role="slider"
                    aria-label="Drag to rotate placed sticker"
                    aria-valuemin={-180}
                    aria-valuemax={180}
                    aria-valuenow={deg}
                    className="pointer-events-auto cursor-grab active:cursor-grabbing"
                    onPointerEnter={() => {
                      isOverStickerUiRef.current = true;
                      setIsOverStickerUi(true);
                    }}
                    onPointerLeave={() => {
                      isOverStickerUiRef.current = false;
                      setIsOverStickerUi(false);
                    }}
                    onPointerDown={(e) => startStickerHandleDrag('rotate', e)}
                    onPointerMove={moveStickerHandleDrag}
                    onPointerUp={endStickerHandleDrag}
                    onPointerCancel={endStickerHandleDrag}
                  >
                    {/* Generous touch target */}
                    <circle cx="0" cy={-handleDist} r="28" fill="transparent" />
                    <circle
                      cx="0"
                      cy={-handleDist}
                      r="17"
                      fill={isSpinningSticker ? accent : '#FCF9F2'}
                      stroke={accent}
                      strokeWidth="2.6"
                      style={{
                        filter: 'drop-shadow(0 2px 6px rgba(40,20,8,0.28))',
                      }}
                    />
                    <path
                      d={`M -6.2,${-handleDist - 1.5} A 6.4 6.4 0 1 1 5.6,${-handleDist + 3}`}
                      fill="none"
                      stroke={isSpinningSticker ? '#FFFFFF' : accent}
                      strokeWidth="2.2"
                      strokeLinecap="round"
                    />
                    <path
                      d={`M -7.5,${-handleDist - 5.2} L -6.1,${-handleDist - 0.8} L -1.8,${-handleDist - 2.3}`}
                      fill="none"
                      stroke={isSpinningSticker ? '#FFFFFF' : accent}
                      strokeWidth="2.1"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </g>
                </g>

                {/* Upright live angle readout pill centered above the sticker */}
                <g
                  transform={`translate(${Math.max(46, Math.min(canvasW - 46, p.cx))} ${Math.min(canvasH - 68, p.cy + ringR + 24)})`}
                  className="pointer-events-none"
                >
                  <rect
                    x="-28"
                    y="-12"
                    width="56"
                    height="24"
                    rx="12"
                    fill="#1F1B16"
                    fillOpacity="0.86"
                  />
                  <text
                    x="0"
                    y="4.5"
                    textAnchor="middle"
                    fill="#FCF9F2"
                    fontSize="12.5"
                    fontWeight="700"
                    fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                  >
                    {badgeText}
                  </text>
                </g>
              </svg>
            );
          })()}

          {/* Non-Exported Floating Placed-Sticker Rotation Slider Bar */}
          {!isPlayingAnimation && selectedSticker && (() => {
            const deg = Math.round(selectedSticker.placement.rotationDeg);
            const item =
              selectedSticker.customItem ??
              getStickerStampById(selectedSticker.placement.itemId);
            return (
              <div
                onPointerEnter={() => {
                  isOverStickerUiRef.current = true;
                  setIsOverStickerUi(true);
                }}
                onPointerLeave={() => {
                  isOverStickerUiRef.current = false;
                  setIsOverStickerUi(false);
                }}
                onPointerDown={(e) => e.stopPropagation()}
                role="toolbar"
                aria-label="Placed sticker rotation slider"
                className="absolute bottom-3 left-1/2 -translate-x-1/2 z-[26] flex flex-wrap items-center justify-center gap-2 px-3 py-2 rounded-xl bg-[#FCF9F2]/96 border border-[#E2C8B6] shadow-[0_10px_28px_-10px_rgba(48,22,8,0.38)] backdrop-blur-[3px] text-[#1F1B16] max-w-[94%]"
              >
                <div className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#9A3412] shrink-0">
                  <RotateCw className="w-3.5 h-3.5 text-[#C2410C]" />
                  <span className="truncate max-w-[96px]">{item.name}</span>
                </div>

                <label className="flex items-center gap-2 text-[11px] font-semibold text-[#4A4033]">
                  <span className="sr-only">Rotate placed sticker</span>
                  <input
                    type="range"
                    min={-180}
                    max={180}
                    step={1}
                    value={deg}
                    onPointerDown={() => {
                      rebuildOtherStickersCache(selectedSticker.id);
                      setIsSpinningSticker(true);
                    }}
                    onChange={(e) => {
                      const nextDeg = parseInt(e.target.value, 10);
                      stickerSliderDirtyRef.current = true;
                      applyStickerTransform(
                        selectedSticker.id,
                        {rotationDeg: nextDeg},
                        {useCache: true}
                      );
                    }}
                    onPointerUp={() => {
                      setIsSpinningSticker(false);
                      if (stickerSliderDirtyRef.current) {
                        stickerSliderDirtyRef.current = false;
                        pushSnapshot();
                      }
                    }}
                    onBlur={() => {
                      setIsSpinningSticker(false);
                      if (stickerSliderDirtyRef.current) {
                        stickerSliderDirtyRef.current = false;
                        pushSnapshot();
                      }
                    }}
                    className="w-32 sm:w-44 accent-[#C2410C] cursor-pointer"
                  />
                  <span className="w-10 text-right font-mono text-[11.5px] tabular-nums font-bold text-[#9A3412]">
                    {deg}°
                  </span>
                </label>

                <div className="inline-flex items-center gap-1">
                  <button
                    type="button"
                    title="Spin counter-clockwise 45°"
                    onClick={() => {
                      rebuildOtherStickersCache(selectedSticker.id);
                      applyStickerTransform(
                        selectedSticker.id,
                        {rotationDeg: selectedSticker.placement.rotationDeg - 45},
                        {useCache: true, commitHistory: true}
                      );
                    }}
                    className="px-1.5 py-1 rounded-md text-[10.5px] font-semibold bg-white border border-[#DFCFC2] text-[#4A4033] hover:bg-[#FFF3EB] hover:border-[#C2410C]/40 transition-colors cursor-pointer"
                  >
                    -45°
                  </button>
                  <button
                    type="button"
                    title="Reset rotation to 0°"
                    onClick={() => {
                      rebuildOtherStickersCache(selectedSticker.id);
                      applyStickerTransform(
                        selectedSticker.id,
                        {rotationDeg: 0},
                        {useCache: true, commitHistory: true}
                      );
                    }}
                    className="p-1 rounded-md bg-white border border-[#DFCFC2] text-[#4A4033] hover:bg-[#FFF3EB] hover:border-[#C2410C]/40 transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    title="Spin clockwise 45°"
                    onClick={() => {
                      rebuildOtherStickersCache(selectedSticker.id);
                      applyStickerTransform(
                        selectedSticker.id,
                        {rotationDeg: selectedSticker.placement.rotationDeg + 45},
                        {useCache: true, commitHistory: true}
                      );
                    }}
                    className="px-1.5 py-1 rounded-md text-[10.5px] font-semibold bg-white border border-[#DFCFC2] text-[#4A4033] hover:bg-[#FFF3EB] hover:border-[#C2410C]/40 transition-colors cursor-pointer"
                  >
                    +45°
                  </button>
                </div>

                <div className="inline-flex items-center gap-1 pl-1 border-l border-[#E6D6C7]">
                  <button
                    type="button"
                    title="Delete selected sticker"
                    onClick={deleteSelectedStickerInternal}
                    className="p-1 rounded-md bg-white border border-[#DFCFC2] text-[#9A3412] hover:bg-red-50 hover:text-red-700 hover:border-red-200 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    title="Finish rotating sticker"
                    onClick={() => syncSelectedStickerFromList(null)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold bg-[#C2410C] text-white hover:bg-[#9A3412] transition-colors cursor-pointer"
                  >
                    <Check className="w-3 h-3" />
                    <span>Done</span>
                  </button>
                </div>

                <span className="hidden md:inline-flex items-center gap-1 text-[10px] text-[#6B5F4E] pl-1 border-l border-[#E6D6C7]">
                  Drag handle · Shift snaps 15° · Two-finger twist
                </span>
                <button
                  type="button"
                  aria-label="Close rotation bar"
                  onClick={() => syncSelectedStickerFromList(null)}
                  className="md:hidden p-1 rounded-md text-[#5C5141] hover:bg-[#EFE2D8] cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            );
          })()}

          {/* Non-Exported Live Sticker / Pre-Drawn Wax Stamp Preview Cursor */}
          {!isPlayingAnimation &&
            !fillBucketConfig.enabled &&
            stickerStampConfig.enabled &&
            !stickerSelectMode &&
            !isOverStickerUi &&
            !isSpinningSticker &&
            cursorPos.visible &&
            !cursorPos.isTouch && (() => {
              const item = getStickerStampById(stickerStampConfig.itemId);
              const cw = getStickerColorwayById(stickerStampConfig.colorwayId);
              const sx = stickerStampConfig.flipX
                ? -stickerStampConfig.radius
                : stickerStampConfig.radius;
              const sy = stickerStampConfig.radius;
              return (
                <svg
                  viewBox={`0 0 ${canvasW} ${canvasH}`}
                  className="absolute inset-0 z-[19] w-full h-full pointer-events-none select-none"
                  aria-hidden="true"
                >
                  <g
                    transform={`translate(${cursorPos.canvasX} ${cursorPos.canvasY}) rotate(${stickerStampConfig.rotationDeg}) scale(${sx} ${sy})`}
                    opacity={stickerStampConfig.mode === 'sticker' ? 0.86 : 0.72}
                    style={{
                      filter:
                        stickerStampConfig.mode === 'sticker' &&
                        cw.canvasFilter !== 'none'
                          ? cw.canvasFilter
                          : undefined,
                    }}
                  >
                    {renderStickerSvgPrimitives(
                      item,
                      stickerStampConfig.mode,
                      selectedCrayon.hex,
                      stickerStampConfig.waxStyle
                    )}
                  </g>
                  <line
                    x1={cursorPos.canvasX - 10}
                    y1={cursorPos.canvasY}
                    x2={cursorPos.canvasX + 10}
                    y2={cursorPos.canvasY}
                    stroke="#C2410C"
                    strokeOpacity="0.55"
                    strokeWidth="1.5"
                  />
                  <line
                    x1={cursorPos.canvasX}
                    y1={cursorPos.canvasY - 10}
                    x2={cursorPos.canvasX}
                    y2={cursorPos.canvasY + 10}
                    stroke="#C2410C"
                    strokeOpacity="0.55"
                    strokeWidth="1.5"
                  />
                </svg>
              );
            })()}

          {/* Custom Dynamic Tilted Crayon or Watercolor Wash Cursor */}
          {!isPlayingAnimation &&
            !fillBucketConfig.enabled &&
            !stickerStampConfig.enabled &&
            !stickerSelectMode &&
            !isOverStickerUi &&
            !isSpinningSticker &&
            !(stencilState?.active && stencilState.mode === 'stamp') &&
            resolvedCursorSettings.mode !== 'system' &&
            cursorPos.visible &&
            !cursorPos.isTouch &&
            watercolorConfig.enabled && (() => {
              const rectW =
                containerRef.current?.getBoundingClientRect().width || canvasW;
              const scaleRatio = rectW / canvasW;
              const visualDiameter = Math.max(
                14,
                Math.round(watercolorConfig.brushSize * scaleRatio)
              );
              const isBlend = watercolorConfig.mode === 'blend';
              const showHand = resolvedCursorSettings.mode === 'hand';
              const showTool =
                resolvedCursorSettings.mode === 'hand' ||
                resolvedCursorSettings.mode === 'tool-only';
              return (
                <div
                  aria-hidden="true"
                  style={{
                    transform: `translate3d(${cursorPos.x}px, ${cursorPos.y}px, 0)`,
                  }}
                  className="pointer-events-none absolute top-0 left-0 z-30 will-change-transform"
                >
                  {(resolvedCursorSettings.showSizeRing ||
                    resolvedCursorSettings.mode === 'hand' ||
                    resolvedCursorSettings.mode === 'tool-only' ||
                    resolvedCursorSettings.mode === 'crosshair') && (
                    <div
                      className={`-translate-x-1/2 -translate-y-1/2 rounded-full border-2 shadow-[0_0_0_1px_rgba(255,255,255,0.65)] transition-[width,height] duration-75 ${
                        isBlend
                          ? 'border-dashed border-[#0284C7] bg-[#38BDF8]/12'
                          : 'border-[#0F172A]/65'
                      }`}
                      style={{
                        width: `${visualDiameter}px`,
                        height: `${visualDiameter}px`,
                        ...(isBlend
                          ? {}
                          : {
                              background: selectedCrayon.hex,
                              opacity: Math.max(0.22, watercolorConfig.opacity * 0.42),
                            }),
                      }}
                    />
                  )}
                  {resolvedCursorSettings.showTipDot && (
                    <div
                      className="absolute top-0 left-0 w-1.5 h-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full ring-1 ring-white/90"
                      style={{
                        background: isBlend
                          ? '#0284C7'
                          : getCrayonSwatchBackground(selectedCrayon),
                      }}
                    />
                  )}
                  {(resolvedCursorSettings.mode === 'crosshair' ||
                    resolvedCursorSettings.mode === 'dot') && (
                    <div
                      style={{
                        opacity: resolvedCursorSettings.opacity,
                        transform: `scale(${resolvedCursorSettings.scale})`,
                      }}
                      className="absolute top-0 left-0"
                    >
                      {resolvedCursorSettings.mode === 'crosshair' ? (
                        <>
                          <div className="w-5 h-[1.5px] bg-[#0F172A]/85 -translate-x-1/2 -translate-y-1/2 shadow-[0_0_2px_rgba(255,255,255,0.9)]" />
                          <div className="w-[1.5px] h-5 bg-[#0F172A]/85 -translate-x-1/2 -translate-y-1/2 shadow-[0_0_2px_rgba(255,255,255,0.9)]" />
                        </>
                      ) : (
                        <div
                          className="w-3 h-3 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#0F172A]/80 shadow-[0_0_0_1.5px_rgba(255,255,255,0.85)]"
                          style={{
                            background: isBlend ? '#0284C7' : selectedCrayon.hex,
                          }}
                        />
                      )}
                    </div>
                  )}
                  {showTool && (
                    <DrawingBrushHandCursor
                      tipHex={selectedCrayon.hex}
                      isBlend={isBlend}
                      toneId={resolvedCursorSettings.handTone}
                      isDrawing={isActivelyDrawing}
                      showHand={showHand}
                      scale={resolvedCursorSettings.scale}
                      opacity={resolvedCursorSettings.opacity}
                      handedness={resolvedCursorSettings.handedness}
                      pressMotion={resolvedCursorSettings.pressMotion}
                    />
                  )}
                </div>
              );
            })()}

          {/* Custom Dynamic Wax Scraper & Scratchboard Stylus Cursor */}
          {!isPlayingAnimation &&
            !fillBucketConfig.enabled &&
            !stickerStampConfig.enabled &&
            !stickerSelectMode &&
            !isOverStickerUi &&
            !isSpinningSticker &&
            !(stencilState?.active && stencilState.mode === 'stamp') &&
            waxScraperConfig.enabled &&
            resolvedCursorSettings.mode !== 'system' &&
            cursorPos.visible &&
            !cursorPos.isTouch && (() => {
              const rectW =
                containerRef.current?.getBoundingClientRect().width || canvasW;
              const scaleRatio = rectW / canvasW;
              const visualDiameter = Math.max(
                6,
                Math.round(waxScraperConfig.bladeWidth * scaleRatio)
              );
              const showHand = resolvedCursorSettings.mode === 'hand';
              const showTool =
                resolvedCursorSettings.mode === 'hand' ||
                resolvedCursorSettings.mode === 'tool-only';
              return (
                <div
                  aria-hidden="true"
                  style={{
                    transform: `translate3d(${cursorPos.x}px, ${cursorPos.y}px, 0)`,
                  }}
                  className="pointer-events-none absolute top-0 left-0 z-30 will-change-transform"
                >
                  {(resolvedCursorSettings.showSizeRing ||
                    resolvedCursorSettings.mode === 'hand' ||
                    resolvedCursorSettings.mode === 'tool-only' ||
                    resolvedCursorSettings.mode === 'crosshair') && (
                    <div
                      className="-translate-x-1/2 -translate-y-1/2 rounded-full border border-[#B45309]/80 shadow-[0_0_0_1px_rgba(255,255,255,0.85)] transition-[width,height] duration-75"
                      style={{
                        width: `${visualDiameter}px`,
                        height: `${visualDiameter}px`,
                      }}
                    />
                  )}
                  {resolvedCursorSettings.showTipDot && (
                    <div
                      className="absolute top-0 left-0 w-1.5 h-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full ring-1 ring-white/90"
                      style={{background: '#B45309'}}
                    />
                  )}
                  {(resolvedCursorSettings.mode === 'crosshair' ||
                    resolvedCursorSettings.mode === 'dot') && (
                    <div
                      style={{
                        opacity: resolvedCursorSettings.opacity,
                        transform: `scale(${resolvedCursorSettings.scale})`,
                      }}
                      className="absolute top-0 left-0"
                    >
                      {resolvedCursorSettings.mode === 'crosshair' ? (
                        <>
                          <div className="w-5 h-[1.5px] bg-[#1F1B16]/85 -translate-x-1/2 -translate-y-1/2 shadow-[0_0_2px_rgba(255,255,255,0.9)]" />
                          <div className="w-[1.5px] h-5 bg-[#1F1B16]/85 -translate-x-1/2 -translate-y-1/2 shadow-[0_0_2px_rgba(255,255,255,0.9)]" />
                        </>
                      ) : (
                        <div className="w-3 h-3 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#1F1B16]/80 bg-[#D97706] shadow-[0_0_0_1.5px_rgba(255,255,255,0.85)]" />
                      )}
                    </div>
                  )}
                  {showTool && (
                    <DrawingScraperHandCursor
                      mode={waxScraperConfig.mode}
                      toneId={resolvedCursorSettings.handTone}
                      isDrawing={isActivelyDrawing}
                      showHand={showHand}
                      scale={resolvedCursorSettings.scale}
                      opacity={resolvedCursorSettings.opacity}
                      handedness={resolvedCursorSettings.handedness}
                      pressMotion={resolvedCursorSettings.pressMotion}
                    />
                  )}
                </div>
              );
            })()}

          {!isPlayingAnimation &&
            !fillBucketConfig.enabled &&
            !stickerStampConfig.enabled &&
            !stickerSelectMode &&
            !isOverStickerUi &&
            !isSpinningSticker &&
            !(stencilState?.active && stencilState.mode === 'stamp') &&
            !watercolorConfig.enabled &&
            !waxScraperConfig.enabled &&
            chalkConfig.enabled &&
            resolvedCursorSettings.mode !== 'system' &&
            cursorPos.visible &&
            !cursorPos.isTouch && (() => {
              const rectW =
                containerRef.current?.getBoundingClientRect().width || canvasW;
              const scaleRatio = rectW / canvasW;
              const isEraser = chalkConfig.mode === 'eraser';
              const isSide = chalkConfig.mode === 'side';
              const visualDiameter = Math.max(
                10,
                Math.round(
                  chalkConfig.brushSize *
                    (isSide ? 1.75 : isEraser ? 2.1 : 1.08) *
                    scaleRatio
                )
              );
              return (
                <div
                  aria-hidden="true"
                  style={{
                    transform: `translate3d(${cursorPos.x}px, ${cursorPos.y}px, 0)`,
                  }}
                  className="pointer-events-none absolute top-0 left-0 z-30 will-change-transform"
                >
                  <div
                    className={`-translate-x-1/2 -translate-y-1/2 ${
                      isSide || isEraser ? 'rounded-md' : 'rounded-full'
                    } border-2 shadow-[0_0_0_1px_rgba(0,0,0,0.28)] ${
                      isEraser
                        ? 'border-[#E7EFE9] border-dashed bg-white/15'
                        : 'border-white/85'
                    }`}
                    style={{
                      width: `${visualDiameter}px`,
                      height: `${
                        isSide
                          ? Math.max(8, Math.round(visualDiameter * 0.42))
                          : visualDiameter
                      }px`,
                      ...(isEraser
                        ? {}
                        : {
                            background: selectedCrayon.hex,
                            opacity: Math.max(0.28, chalkConfig.opacity * 0.46),
                          }),
                    }}
                  />
                  {resolvedCursorSettings.showTipDot && (
                    <div
                      className="absolute top-0 left-0 w-1.5 h-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full ring-1 ring-black/40"
                      style={{
                        background: isEraser ? '#F1F5F2' : selectedCrayon.hex,
                      }}
                    />
                  )}
                </div>
              );
            })()}

          {!isPlayingAnimation &&
            !fillBucketConfig.enabled &&
            !stickerStampConfig.enabled &&
            !stickerSelectMode &&
            !isOverStickerUi &&
            !isSpinningSticker &&
            !(stencilState?.active && stencilState.mode === 'stamp') &&
            !watercolorConfig.enabled &&
            !waxScraperConfig.enabled &&
            !chalkConfig.enabled &&
            resolvedCursorSettings.mode !== 'system' &&
            cursorPos.visible &&
            !cursorPos.isTouch && (() => {
              const showHand = resolvedCursorSettings.mode === 'hand';
              const showTool =
                resolvedCursorSettings.mode === 'hand' ||
                resolvedCursorSettings.mode === 'tool-only';
              const rectW =
                containerRef.current?.getBoundingClientRect().width || canvasW;
              const scaleRatio = rectW / canvasW;
              const baseDiameter =
                tipMode === 'sharp'
                  ? 8
                  : tipMode === 'side'
                    ? 36
                    : 15;
              const ringDiameter = Math.max(
                6,
                Math.round(baseDiameter * crayonSizeScale * scaleRatio)
              );
              return (
                <div
                  aria-hidden="true"
                  style={{
                    transform: `translate3d(${cursorPos.x}px, ${cursorPos.y}px, 0)`,
                  }}
                  className="pointer-events-none absolute top-0 left-0 z-30 will-change-transform"
                >
                  {resolvedCursorSettings.showSizeRing && (
                    <div
                      className="-translate-x-1/2 -translate-y-1/2 rounded-full border border-[#1F1B16]/55 shadow-[0_0_0_1px_rgba(255,255,255,0.75)] transition-[width,height] duration-75"
                      style={{
                        width: `${ringDiameter}px`,
                        height: `${ringDiameter}px`,
                      }}
                    />
                  )}
                  {/* Exact contact point dot */}
                  {resolvedCursorSettings.showTipDot && (
                    <div
                      className="absolute top-0 left-0 w-1.5 h-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full ring-1 ring-white/80"
                      style={{background: getCrayonSwatchBackground(selectedCrayon)}}
                    />
                  )}
                  {(resolvedCursorSettings.mode === 'crosshair' ||
                    resolvedCursorSettings.mode === 'dot') && (
                    <div
                      style={{
                        opacity: resolvedCursorSettings.opacity,
                        transform: `scale(${resolvedCursorSettings.scale})`,
                      }}
                      className="absolute top-0 left-0"
                    >
                      {resolvedCursorSettings.mode === 'crosshair' ? (
                        <>
                          <div className="w-5 h-[1.5px] bg-[#1F1B16]/85 -translate-x-1/2 -translate-y-1/2 shadow-[0_0_2px_rgba(255,255,255,0.9)]" />
                          <div className="w-[1.5px] h-5 bg-[#1F1B16]/85 -translate-x-1/2 -translate-y-1/2 shadow-[0_0_2px_rgba(255,255,255,0.9)]" />
                        </>
                      ) : (
                        <div
                          className="w-3 h-3 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#1F1B16]/80 shadow-[0_0_0_1.5px_rgba(255,255,255,0.85)]"
                          style={{
                            background: getCrayonSwatchBackground(selectedCrayon),
                          }}
                        />
                      )}
                    </div>
                  )}
                  {/* Artist hand holding the tilted crayon angled from exact contact tip */}
                  {showTool && (
                    <DrawingCrayonHandCursor
                      selectedCrayon={selectedCrayon}
                      tipMode={tipMode}
                      tiltAngleDeg={crayonSettings.tiltAngleDeg}
                      crayonWear={crayonWear}
                      crayonPeel={crayonPeel}
                      showHand={showHand}
                      toneId={resolvedCursorSettings.handTone}
                      isDrawing={isActivelyDrawing}
                      scale={resolvedCursorSettings.scale}
                      opacity={resolvedCursorSettings.opacity}
                      handedness={resolvedCursorSettings.handedness}
                      pressMotion={resolvedCursorSettings.pressMotion}
                      followTilt={resolvedCursorSettings.followTilt}
                    />
                  )}
                </div>
              );
            })()}
        </div>
      </div>
    );
  }
);

PaperCanvas.displayName = 'PaperCanvas';
