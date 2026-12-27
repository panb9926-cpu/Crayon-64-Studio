import {crayonAudio} from './crayonAudio';
import type {ExportAnimationFrame, RecordedSegment} from './exportFormats';
import {sampleGradientRgb} from './gradientConfig';

export type PdfPagePresetId =
  | 'match-canvas'
  | 'letter'
  | 'tabloid'
  | 'a4'
  | 'a3'
  | 'a2'
  | '8x10'
  | '11x14'
  | '16x20'
  | '18x24';

export type PdfOrientation = 'auto' | 'landscape' | 'portrait';
export type PdfRenderMode = 'hybrid' | 'pure-vector' | 'print-raster';
export type PdfBleedInches = 0 | 0.125 | 0.25;
export type PdfMarginInches = 0 | 0.25 | 0.5 | 1;
export type PdfFlipbookLayout = 'one-per-page' | 'contact-sheet';

export interface PdfPagePresetMeta {
  id: PdfPagePresetId;
  label: string;
  tag: string;
  widthIn: number;
  heightIn: number;
  detail: string;
}

export const PDF_PAGE_PRESETS: readonly PdfPagePresetMeta[] = [
  {
    id: 'match-canvas',
    label: 'Match Canvas',
    tag: '12 × 8.4″',
    widthIn: 12,
    heightIn: 8.4,
    detail: 'Exact canvas aspect ratio',
  },
  {
    id: 'letter',
    label: 'US Letter',
    tag: '8.5 × 11″',
    widthIn: 8.5,
    heightIn: 11,
    detail: 'Standard home & office printer',
  },
  {
    id: 'tabloid',
    label: 'Tabloid',
    tag: '11 × 17″',
    widthIn: 11,
    heightIn: 17,
    detail: 'Ledger print shop sheet',
  },
  {
    id: 'a4',
    label: 'ISO A4',
    tag: '210 × 297 mm',
    widthIn: 8.2677,
    heightIn: 11.6929,
    detail: 'International standard print',
  },
  {
    id: 'a3',
    label: 'ISO A3',
    tag: '297 × 420 mm',
    widthIn: 11.6929,
    heightIn: 16.5354,
    detail: 'Large international art print',
  },
  {
    id: 'a2',
    label: 'ISO A2',
    tag: '420 × 594 mm',
    widthIn: 16.5354,
    heightIn: 23.3858,
    detail: 'Gallery poster sheet',
  },
  {
    id: '8x10',
    label: '8 × 10″',
    tag: 'Frame Print',
    widthIn: 8,
    heightIn: 10,
    detail: 'Classic picture frame size',
  },
  {
    id: '11x14',
    label: '11 × 14″',
    tag: 'Gallery Print',
    widthIn: 11,
    heightIn: 14,
    detail: 'Studio matted frame size',
  },
  {
    id: '16x20',
    label: '16 × 20″',
    tag: 'Wall Art',
    widthIn: 16,
    heightIn: 20,
    detail: 'Large framed wall print',
  },
  {
    id: '18x24',
    label: '18 × 24″',
    tag: 'Art Poster',
    widthIn: 18,
    heightIn: 24,
    detail: 'Full exhibition poster',
  },
];

export const PDF_BLEED_OPTIONS: readonly {value: PdfBleedInches; label: string}[] = [
  {value: 0, label: 'None'},
  {value: 0.125, label: '0.125″'},
  {value: 0.25, label: '0.25″'},
];

export const PDF_MARGIN_OPTIONS: readonly {value: PdfMarginInches; label: string}[] = [
  {value: 0, label: 'Edge-to-Edge'},
  {value: 0.25, label: '0.25″'},
  {value: 0.5, label: '0.5″'},
  {value: 1, label: '1″ Mat'},
];

export interface VectorPdfExportOptions {
  pagePreset: PdfPagePresetId;
  orientation: PdfOrientation;
  renderMode: PdfRenderMode;
  bleedInches: PdfBleedInches;
  marginInches: PdfMarginInches;
  cropMarks: boolean;
  transparentPaper: boolean;
  includeCrumbs: boolean;
  paperHex: string;
}

const PT_PER_INCH = 72;
const MAX_PRINT_RASTER_EDGE = 4096;
const TARGET_PRINT_DPI = 300;
const textEncoder = new TextEncoder();

function fmt(n: number): string {
  if (!Number.isFinite(n)) return '0';
  const rounded = Math.round(n * 1000) / 1000;
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(3).replace(/\.?0+$/, '');
}

function pdfEscapeText(input: string): string {
  return input
    .replace(/[^\x20-\x7E]/g, ' ')
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');
}

function hexToRgb01(hex: string): [number, number, number] {
  const clean = (hex || '#FFFFFF').replace('#', '');
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return [1, 1, 1];
  return [
    parseInt(clean.slice(0, 2), 16) / 255,
    parseInt(clean.slice(2, 4), 16) / 255,
    parseInt(clean.slice(4, 6), 16) / 255,
  ];
}

function resolveSegmentRgb01(
  seg: RecordedSegment,
  paperHex: string
): [number, number, number] {
  if (seg.chalk?.mode === 'eraser') {
    return hexToRgb01(paperHex);
  }
  if (seg.gradientStops && seg.gradientStops.length >= 2) {
    const cycle = Math.max(24, seg.gradientCyclePx ?? 180);
    let coord = seg.strokePhase ?? 0;
    if (seg.gradientAxis === 'x') coord = (seg.x0 + seg.x1) * 0.5;
    else if (seg.gradientAxis === 'y') coord = (seg.y0 + seg.y1) * 0.5;
    const rgb = sampleGradientRgb(seg.gradientStops, coord / cycle, true);
    return [rgb[0] / 255, rgb[1] / 255, rgb[2] / 255];
  }
  return hexToRgb01(seg.crayon.hex);
}

function resolveSegmentWidthCanvasPx(seg: RecordedSegment): number {
  const p = Math.max(0.15, Math.min(1.5, seg.pressure ?? 0.65));
  if (seg.chalk) {
    const base = Math.max(4, seg.chalk.brushSize ?? 16);
    const tiltBoost = seg.chalk.mode === 'side' ? 1.85 : 1;
    return base * tiltBoost * (0.65 + p * 0.45);
  }
  const scale = Math.max(0.25, Math.min(5, seg.sizeScale ?? 1));
  const wearBoost = 1 + Math.max(0, Math.min(1, seg.wear ?? 0)) * 0.25;
  let baseRadius = 7.5;
  if (seg.tipMode === 'side') baseRadius = 15;
  else if (seg.tipMode === 'sharp') baseRadius = 4.2;
  return baseRadius * 2 * scale * wearBoost * (0.55 + p * 0.55);
}

function resolveSegmentOpacity(seg: RecordedSegment): number {
  if (seg.chalk) {
    const base = Math.max(0.15, Math.min(1, seg.chalk.opacity ?? 0.85));
    return Math.round(base * 20) / 20;
  }
  const base = Math.max(0.12, Math.min(1, seg.waxOpacity ?? 0.92));
  const pressureAlpha = 0.58 + Math.max(0.1, Math.min(1, seg.pressure ?? 0.7)) * 0.42;
  return Math.round(Math.min(1, base * pressureAlpha) * 20) / 20;
}

function isVectorStrokeSegment(seg: RecordedSegment): boolean {
  return Boolean(
    !seg.stamp &&
      !seg.stickerStamp &&
      !seg.fillBucket &&
      !seg.wash &&
      !seg.scraper &&
      !seg.scratchboardCoat &&
      Number.isFinite(seg.x0) &&
      Number.isFinite(seg.y0) &&
      Number.isFinite(seg.x1) &&
      Number.isFinite(seg.y1)
  );
}

function hasRasterOnlySegments(segments: RecordedSegment[]): boolean {
  return segments.some(
    (seg) =>
      Boolean(
        seg.stamp ||
          seg.stickerStamp ||
          seg.fillBucket ||
          seg.wash ||
          seg.scraper ||
          seg.scratchboardCoat ||
          seg.chalk?.mode === 'eraser'
      )
  );
}

export function resolvePdfTrimSizeInches(
  pagePreset: PdfPagePresetId,
  orientation: PdfOrientation,
  canvasWidth: number,
  canvasHeight: number
): {widthIn: number; heightIn: number} {
  const aspect = Math.max(0.25, canvasWidth / Math.max(1, canvasHeight));
  let widthIn = 12;
  let heightIn = 12 / aspect;

  if (pagePreset !== 'match-canvas') {
    const found = PDF_PAGE_PRESETS.find((p) => p.id === pagePreset);
    if (found) {
      widthIn = found.widthIn;
      heightIn = found.heightIn;
    }
  } else if (heightIn > 12) {
    heightIn = 12;
    widthIn = 12 * aspect;
  }

  const wantsLandscape =
    orientation === 'landscape'
      ? true
      : orientation === 'portrait'
        ? false
        : canvasWidth >= canvasHeight;

  if (pagePreset !== 'match-canvas') {
    const isLandscape = widthIn >= heightIn;
    if (wantsLandscape !== isLandscape) {
      [widthIn, heightIn] = [heightIn, widthIn];
    }
  }

  return {widthIn, heightIn};
}

function dataUrlToBytes(dataUrl: string): Uint8Array {
  const comma = dataUrl.indexOf(',');
  const b64 = comma >= 0 ? dataUrl.slice(comma + 1) : dataUrl;
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) {
    out[i] = bin.charCodeAt(i);
  }
  return out;
}

function concatUint8Arrays(parts: Uint8Array[]): Uint8Array {
  let total = 0;
  for (const p of parts) total += p.byteLength;
  const merged = new Uint8Array(total);
  let offset = 0;
  for (const p of parts) {
    merged.set(p, offset);
    offset += p.byteLength;
  }
  return merged;
}

interface PdfObjectEntry {
  id: number;
  parts: Uint8Array[];
}

function buildPdfBinary(objects: PdfObjectEntry[], infoObjId?: number): Uint8Array {
  const chunks: Uint8Array[] = [];
  const header = textEncoder.encode('%PDF-1.4\n%\u00e2\u00e3\u00cf\u00d3\n');
  chunks.push(header);
  let byteOffset = header.byteLength;

  const sorted = [...objects].sort((a, b) => a.id - b.id);
  const maxId = sorted[sorted.length - 1]?.id ?? 0;
  const offsets: number[] = new Array(maxId + 1).fill(0);

  for (const obj of sorted) {
    offsets[obj.id] = byteOffset;
    const head = textEncoder.encode(`${obj.id} 0 obj\n`);
    const tail = textEncoder.encode('\nendobj\n');
    chunks.push(head);
    byteOffset += head.byteLength;
    for (const part of obj.parts) {
      chunks.push(part);
      byteOffset += part.byteLength;
    }
    chunks.push(tail);
    byteOffset += tail.byteLength;
  }

  const xrefStart = byteOffset;
  const infoId = infoObjId ?? maxId;
  let xref = `xref\n0 ${maxId + 1}\n0000000000 65535 f \n`;
  for (let id = 1; id <= maxId; id++) {
    const off = offsets[id] ?? 0;
    xref += `${String(off).padStart(10, '0')} 00000 n \n`;
  }
  xref += `trailer\n<< /Size ${maxId + 1} /Root 1 0 R /Info ${infoId} 0 R >>\nstartxref\n${xrefStart}\n%%EOF\n`;
  chunks.push(textEncoder.encode(xref));
  return concatUint8Arrays(chunks);
}

function renderBackdropJpegBytes(
  paperCanvas: HTMLCanvasElement,
  waxCanvas: HTMLCanvasElement | null,
  crumbsCanvas: HTMLCanvasElement | null,
  reliefCanvas: HTMLCanvasElement | null | undefined,
  washCanvas: HTMLCanvasElement | null | undefined,
  targetW: number,
  targetH: number,
  includePaper: boolean,
  includeWax: boolean,
  includeCrumbs: boolean
): {bytes: Uint8Array; width: number; height: number} | null {
  const maxEdge = Math.max(targetW, targetH);
  const downScale = maxEdge > MAX_PRINT_RASTER_EDGE ? MAX_PRINT_RASTER_EDGE / maxEdge : 1;
  const w = Math.max(64, Math.round(targetW * downScale));
  const h = Math.max(64, Math.round(targetH * downScale));

  const out = document.createElement('canvas');
  out.width = w;
  out.height = h;
  const ctx = out.getContext('2d');
  if (!ctx) return null;

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  // JPEG has no alpha, so fill clean white when paper is transparent
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, w, h);

  if (includePaper) {
    ctx.drawImage(paperCanvas, 0, 0, w, h);
    if (reliefCanvas) {
      ctx.save();
      ctx.globalCompositeOperation = 'multiply';
      ctx.drawImage(reliefCanvas, 0, 0, w, h);
      ctx.restore();
    }
  }
  if (washCanvas) {
    ctx.drawImage(washCanvas, 0, 0, w, h);
  }
  if (includeWax && waxCanvas) {
    ctx.drawImage(waxCanvas, 0, 0, w, h);
  }
  if (includeCrumbs && crumbsCanvas) {
    ctx.drawImage(crumbsCanvas, 0, 0, w, h);
  }

  const dataUrl = out.toDataURL('image/jpeg', 0.94);
  return {bytes: dataUrlToBytes(dataUrl), width: w, height: h};
}

function buildCropMarksCommands(
  mediaW: number,
  mediaH: number,
  trimX: number,
  trimY: number,
  trimW: number,
  trimH: number,
  slugText: string
): string {
  const markLen = 18; // 0.25 in
  const markGap = 6;
  const x0 = trimX;
  const y0 = trimY;
  const x1 = trimX + trimW;
  const y1 = trimY + trimH;

  const lines: string[] = [
    'q',
    '0.1 0.1 0.1 RG',
    '0.5 w',
    '0 J',
    // Bottom-left
    `${fmt(x0 - markGap - markLen)} ${fmt(y0)} m ${fmt(x0 - markGap)} ${fmt(y0)} l S`,
    `${fmt(x0)} ${fmt(y0 - markGap - markLen)} m ${fmt(x0)} ${fmt(y0 - markGap)} l S`,
    // Bottom-right
    `${fmt(x1 + markGap)} ${fmt(y0)} m ${fmt(x1 + markGap + markLen)} ${fmt(y0)} l S`,
    `${fmt(x1)} ${fmt(y0 - markGap - markLen)} m ${fmt(x1)} ${fmt(y0 - markGap)} l S`,
    // Top-left
    `${fmt(x0 - markGap - markLen)} ${fmt(y1)} m ${fmt(x0 - markGap)} ${fmt(y1)} l S`,
    `${fmt(x0)} ${fmt(y1 + markGap)} m ${fmt(x0)} ${fmt(y1 + markGap + markLen)} l S`,
    // Top-right
    `${fmt(x1 + markGap)} ${fmt(y1)} m ${fmt(x1 + markGap + markLen)} ${fmt(y1)} l S`,
    `${fmt(x1)} ${fmt(y1 + markGap)} m ${fmt(x1)} ${fmt(y1 + markGap + markLen)} l S`,
  ];

  // Center edge crosshairs
  const midX = (x0 + x1) * 0.5;
  const midY = (y0 + y1) * 0.5;
  lines.push(
    `${fmt(midX)} ${fmt(y0 - markGap - 10)} m ${fmt(midX)} ${fmt(y0 - markGap)} l S`,
    `${fmt(midX)} ${fmt(y1 + markGap)} m ${fmt(midX)} ${fmt(y1 + markGap + 10)} l S`,
    `${fmt(x0 - markGap - 10)} ${fmt(midY)} m ${fmt(x0 - markGap)} ${fmt(midY)} l S`,
    `${fmt(x1 + markGap)} ${fmt(midY)} m ${fmt(x1 + markGap + 10)} ${fmt(midY)} l S`
  );

  // Subtle print-shop slug line at bottom-left margin
  lines.push(
    '0.25 0.25 0.25 rg',
    'BT',
    '/F1 6.5 Tf',
    `${fmt(Math.max(10, x0))} ${fmt(Math.max(8, (mediaH - (y1 - y0)) * 0.14))} Td`,
    `(${pdfEscapeText(slugText)}) Tj`,
    'ET',
    'Q'
  );
  // Suppress unused param warning while keeping mediaW available for future right-aligned slug
  void mediaW;
  return lines.join('\n');
}

function triggerPdfDownload(bytes: Uint8Array, filename: string): void {
  const blob = new Blob([bytes.buffer as ArrayBuffer], {type: 'application/pdf'});
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 4000);
}

/**
 * Generates and downloads a print-ready high-resolution Vector PDF 1.4 file
 * with physical page sizes, bleed/trim boxes, optional crop marks, and true
 * mathematical vector stroke paths.
 */
export function exportVectorPdf(
  paperCanvas: HTMLCanvasElement,
  waxCanvas: HTMLCanvasElement,
  crumbsCanvas: HTMLCanvasElement | null,
  baseName: string,
  segments: RecordedSegment[],
  options: VectorPdfExportOptions,
  reliefCanvas?: HTMLCanvasElement | null,
  washCanvas?: HTMLCanvasElement | null
): void {
  const canvasW = Math.max(1, paperCanvas.width);
  const canvasH = Math.max(1, paperCanvas.height);

  const {widthIn: trimWidthIn, heightIn: trimHeightIn} = resolvePdfTrimSizeInches(
    options.pagePreset,
    options.orientation,
    canvasW,
    canvasH
  );

  const bleedPt = options.bleedInches * PT_PER_INCH;
  const slugPadPt = options.cropMarks ? 36 : 0; // 0.5 in outer space for crop marks & slug
  const trimW = trimWidthIn * PT_PER_INCH;
  const trimH = trimHeightIn * PT_PER_INCH;
  const mediaW = trimW + (bleedPt + slugPadPt) * 2;
  const mediaH = trimH + (bleedPt + slugPadPt) * 2;
  const trimX = bleedPt + slugPadPt;
  const trimY = bleedPt + slugPadPt;
  const bleedX = slugPadPt;
  const bleedY = slugPadPt;
  const bleedW = trimW + bleedPt * 2;
  const bleedH = trimH + bleedPt * 2;

  const marginPt = options.marginInches * PT_PER_INCH;
  const availW = Math.max(36, trimW - marginPt * 2);
  const availH = Math.max(36, trimH - marginPt * 2);

  // Full-bleed edge-to-edge fills into the bleed area when margin is 0
  const fitTargetW = options.marginInches === 0 ? bleedW : availW;
  const fitTargetH = options.marginInches === 0 ? bleedH : availH;
  const fitScale = Math.min(fitTargetW / canvasW, fitTargetH / canvasH);
  const artW = canvasW * fitScale;
  const artH = canvasH * fitScale;
  const artX = (mediaW - artW) * 0.5;
  const artY = (mediaH - artH) * 0.5;
  const artTopY = artY + artH;

  const vectorSegs = segments.filter(isVectorStrokeSegment);
  const containsRasterOps = hasRasterOnlySegments(segments);
  const wantsVectorStrokes =
    options.renderMode === 'pure-vector' ||
    (options.renderMode === 'hybrid' && vectorSegs.length > 0 && !containsRasterOps);

  const contentParts: string[] = [];
  const gsAlphaMap = new Map<number, string>();
  const getGsName = (alpha: number): string => {
    const key = Math.max(0.05, Math.min(1, Math.round(alpha * 20) / 20));
    const existing = gsAlphaMap.get(key);
    if (existing) return existing;
    const name = `GS${gsAlphaMap.size + 1}`;
    gsAlphaMap.set(key, name);
    return name;
  };

  // Clip artwork neatly inside BleedBox (or TrimBox when no bleed)
  contentParts.push(
    'q',
    `${fmt(bleedX)} ${fmt(bleedY)} ${fmt(bleedW)} ${fmt(bleedH)} re W n`
  );

  let embeddedImage: {bytes: Uint8Array; width: number; height: number} | null = null;

  if (options.renderMode === 'pure-vector') {
    if (!options.transparentPaper) {
      const [pr, pg, pb] = hexToRgb01(options.paperHex);
      contentParts.push(
        `${fmt(pr)} ${fmt(pg)} ${fmt(pb)} rg`,
        `${fmt(bleedX)} ${fmt(bleedY)} ${fmt(bleedW)} ${fmt(bleedH)} re f`
      );
    }
  } else {
    const targetPxW = Math.round((artW / PT_PER_INCH) * TARGET_PRINT_DPI);
    const targetPxH = Math.round((artH / PT_PER_INCH) * TARGET_PRINT_DPI);
    // In hybrid mode with pure vector strokes on top, omit wax strokes from raster
    // backdrop so semi-transparent crayon strokes never double-darken!
    const includeWaxInRaster = !wantsVectorStrokes;
    embeddedImage = renderBackdropJpegBytes(
      paperCanvas,
      waxCanvas,
      crumbsCanvas,
      reliefCanvas,
      washCanvas,
      targetPxW,
      targetPxH,
      !options.transparentPaper,
      includeWaxInRaster,
      options.includeCrumbs
    );
    if (embeddedImage) {
      contentParts.push(
        'q',
        `${fmt(artW)} 0 0 ${fmt(artH)} ${fmt(artX)} ${fmt(artY)} cm`,
        '/Im0 Do',
        'Q'
      );
    }
  }

  // Emit true mathematical vector strokes (crisp round caps & joins at any print size!)
  if (wantsVectorStrokes && vectorSegs.length > 0) {
    contentParts.push('1 J', '1 j');
    let lastColor = '';
    let lastWidth = -1;
    let lastGs = '';

    for (const seg of vectorSegs) {
      const [r, g, b] = resolveSegmentRgb01(seg, options.paperHex);
      const colorCmd = `${fmt(r)} ${fmt(g)} ${fmt(b)} RG`;
      const widthPt = Math.max(0.25, resolveSegmentWidthCanvasPx(seg) * fitScale);
      const gsName = getGsName(resolveSegmentOpacity(seg));

      if (colorCmd !== lastColor) {
        contentParts.push(colorCmd);
        lastColor = colorCmd;
      }
      if (Math.abs(widthPt - lastWidth) > 0.04) {
        contentParts.push(`${fmt(widthPt)} w`);
        lastWidth = widthPt;
      }
      if (gsName !== lastGs) {
        contentParts.push(`/${gsName} gs`);
        lastGs = gsName;
      }

      const x0 = artX + seg.x0 * fitScale;
      const y0 = artTopY - seg.y0 * fitScale;
      const x1 = artX + seg.x1 * fitScale;
      const y1 = artTopY - seg.y1 * fitScale;
      contentParts.push(`${fmt(x0)} ${fmt(y0)} m ${fmt(x1)} ${fmt(y1)} l S`);
    }
  }

  contentParts.push('Q');

  // Optional printer crop/trim marks & registration slug line
  if (options.cropMarks) {
    const modeLabel =
      options.renderMode === 'pure-vector'
        ? 'Pure Vector'
        : wantsVectorStrokes
          ? 'Hybrid Vector + 300 DPI Paper'
          : '300 DPI Print PDF';
    const slug = `${baseName}  |  ${fmt(trimWidthIn)}x${fmt(trimHeightIn)} in  |  Bleed: ${options.bleedInches} in  |  ${modeLabel}`;
    contentParts.push(
      buildCropMarksCommands(mediaW, mediaH, trimX, trimY, trimW, trimH, slug)
    );
  }

  const contentBytes = textEncoder.encode(contentParts.join('\n'));

  // Build PDF 1.4 object table
  const objects: PdfObjectEntry[] = [];
  let nextId = 4;

  const fontId = nextId++;
  objects.push({
    id: fontId,
    parts: [
      textEncoder.encode(
        '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>'
      ),
    ],
  });

  const extGsEntries: string[] = [];
  for (const [alpha, gsName] of gsAlphaMap.entries()) {
    const gsId = nextId++;
    objects.push({
      id: gsId,
      parts: [
        textEncoder.encode(
          `<< /Type /ExtGState /CA ${fmt(alpha)} /ca ${fmt(alpha)} >>`
        ),
      ],
    });
    extGsEntries.push(`/${gsName} ${gsId} 0 R`);
  }

  let imageObjId: number | null = null;
  if (embeddedImage) {
    imageObjId = nextId++;
    const imgHeader = textEncoder.encode(
      `<< /Type /XObject /Subtype /Image /Width ${embeddedImage.width} /Height ${embeddedImage.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${embeddedImage.bytes.byteLength} >>\nstream\n`
    );
    const imgFooter = textEncoder.encode('\nendstream');
    objects.push({
      id: imageObjId,
      parts: [imgHeader, embeddedImage.bytes, imgFooter],
    });
  }

  const contentObjId = nextId++;
  const streamHeader = textEncoder.encode(
    `<< /Length ${contentBytes.byteLength} >>\nstream\n`
  );
  const streamFooter = textEncoder.encode('\nendstream');
  objects.push({
    id: contentObjId,
    parts: [streamHeader, contentBytes, streamFooter],
  });

  const infoObjId = nextId++;
  const infoStr = `<< /Title (${pdfEscapeText(baseName)}) /Creator (Crayon 64 Studio) /Producer (Crayon 64 Vector PDF Print Engine) >>`;
  objects.push({
    id: infoObjId,
    parts: [textEncoder.encode(infoStr)],
  });

  const resourcesParts: string[] = [`/Font << /F1 ${fontId} 0 R >>`];
  if (extGsEntries.length > 0) {
    resourcesParts.push(`/ExtGState << ${extGsEntries.join(' ')} >>`);
  }
  if (imageObjId !== null) {
    resourcesParts.push(`/XObject << /Im0 ${imageObjId} 0 R >>`);
  }

  objects.push(
    {
      id: 1,
      parts: [textEncoder.encode('<< /Type /Catalog /Pages 2 0 R >>')],
    },
    {
      id: 2,
      parts: [textEncoder.encode('<< /Type /Pages /Kids [3 0 R] /Count 1 >>')],
    },
    {
      id: 3,
      parts: [
        textEncoder.encode(
          [
            '<< /Type /Page /Parent 2 0 R',
            `/MediaBox [0 0 ${fmt(mediaW)} ${fmt(mediaH)}]`,
            `/BleedBox [${fmt(bleedX)} ${fmt(bleedY)} ${fmt(bleedX + bleedW)} ${fmt(bleedY + bleedH)}]`,
            `/TrimBox [${fmt(trimX)} ${fmt(trimY)} ${fmt(trimX + trimW)} ${fmt(trimY + trimH)}]`,
            `/ArtBox [${fmt(artX)} ${fmt(artY)} ${fmt(artX + artW)} ${fmt(artY + artH)}]`,
            `/Resources << ${resourcesParts.join(' ')} >>`,
            `/Contents ${contentObjId} 0 R >>`,
          ].join(' ')
        ),
      ],
    }
  );

  const pdfBytes = buildPdfBinary(objects, infoObjId);
  triggerPdfDownload(pdfBytes, `${baseName}.pdf`);
  crayonAudio.playExportComplete();
}

export interface FlipbookPdfExportOptions extends VectorPdfExportOptions {
  layout: PdfFlipbookLayout;
  fps: number;
}

function renderFrameToJpegBytes(
  paperCanvas: HTMLCanvasElement,
  reliefCanvas: HTMLCanvasElement | null | undefined,
  frame: ExportAnimationFrame,
  scratchCanvas: HTMLCanvasElement,
  targetW: number,
  targetH: number,
  includePaper: boolean,
  includeWax: boolean,
  includeCrumbs: boolean,
  quality = 0.9
): {bytes: Uint8Array; width: number; height: number} | null {
  const maxEdge = Math.max(targetW, targetH);
  const downScale = maxEdge > 2200 ? 2200 / maxEdge : 1;
  const w = Math.max(64, Math.round(targetW * downScale));
  const h = Math.max(64, Math.round(targetH * downScale));

  const out = document.createElement('canvas');
  out.width = w;
  out.height = h;
  const ctx = out.getContext('2d');
  if (!ctx) return null;

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, w, h);

  if (includePaper) {
    ctx.drawImage(paperCanvas, 0, 0, w, h);
    if (reliefCanvas) {
      ctx.save();
      ctx.globalCompositeOperation = 'multiply';
      ctx.drawImage(reliefCanvas, 0, 0, w, h);
      ctx.restore();
    }
  }

  const sCtx = scratchCanvas.getContext('2d');
  if (sCtx) {
    if (frame.washImageData) {
      scratchCanvas.width = frame.washImageData.width;
      scratchCanvas.height = frame.washImageData.height;
      sCtx.putImageData(frame.washImageData, 0, 0);
      ctx.drawImage(scratchCanvas, 0, 0, w, h);
    }
    if (includeWax && frame.waxImageData) {
      scratchCanvas.width = frame.waxImageData.width;
      scratchCanvas.height = frame.waxImageData.height;
      sCtx.putImageData(frame.waxImageData, 0, 0);
      ctx.drawImage(scratchCanvas, 0, 0, w, h);
    }
    if (includeCrumbs && frame.crumbsImageData) {
      scratchCanvas.width = frame.crumbsImageData.width;
      scratchCanvas.height = frame.crumbsImageData.height;
      sCtx.putImageData(frame.crumbsImageData, 0, 0);
      ctx.drawImage(scratchCanvas, 0, 0, w, h);
    }
  }

  const dataUrl = out.toDataURL('image/jpeg', quality);
  return {bytes: dataUrlToBytes(dataUrl), width: w, height: h};
}

/**
 * Exports all flipnote/animation frames as a multi-page PDF 1.4 document:
 * either 1 frame per page (vector/hybrid/300 DPI) or printable cut-and-staple
 * flipbook contact sheets with numbered cards, dashed trim guides, and a left
 * staple binding margin.
 */
export async function exportFlipbookPdf(
  paperCanvas: HTMLCanvasElement,
  frames: ExportAnimationFrame[],
  baseName: string,
  options: FlipbookPdfExportOptions,
  reliefCanvas?: HTMLCanvasElement | null,
  onStatus?: (pct: number, stage: string) => void
): Promise<void> {
  if (frames.length === 0) return;

  const canvasW = Math.max(1, paperCanvas.width);
  const canvasH = Math.max(1, paperCanvas.height);
  const {widthIn: trimWidthIn, heightIn: trimHeightIn} = resolvePdfTrimSizeInches(
    options.pagePreset,
    options.layout === 'contact-sheet' && options.orientation === 'auto'
      ? 'portrait'
      : options.orientation,
    canvasW,
    canvasH
  );

  const bleedPt = options.bleedInches * PT_PER_INCH;
  const slugPadPt = options.cropMarks ? 32 : 0;
  const trimW = trimWidthIn * PT_PER_INCH;
  const trimH = trimHeightIn * PT_PER_INCH;
  const mediaW = trimW + (bleedPt + slugPadPt) * 2;
  const mediaH = trimH + (bleedPt + slugPadPt) * 2;
  const trimX = bleedPt + slugPadPt;
  const trimY = bleedPt + slugPadPt;
  const bleedX = slugPadPt;
  const bleedY = slugPadPt;
  const bleedW = trimW + bleedPt * 2;
  const bleedH = trimH + bleedPt * 2;

  const objects: PdfObjectEntry[] = [];
  let nextId = 3; // 1 = Catalog, 2 = Pages

  const fontId = nextId++;
  objects.push({
    id: fontId,
    parts: [
      textEncoder.encode(
        '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>'
      ),
    ],
  });

  const gsAlphaMap = new Map<number, string>();
  const getGsName = (alpha: number): string => {
    const key = Math.max(0.05, Math.min(1, Math.round(alpha * 20) / 20));
    const existing = gsAlphaMap.get(key);
    if (existing) return existing;
    const name = `GS${gsAlphaMap.size + 1}`;
    gsAlphaMap.set(key, name);
    return name;
  };

  const pageIds: number[] = [];
  const scratchCanvas = document.createElement('canvas');

  const emitFrameVectorStrokes = (
    parts: string[],
    vectorSegs: RecordedSegment[],
    artX: number,
    artTopY: number,
    fitScale: number
  ) => {
    parts.push('1 J', '1 j');
    let lastColor = '';
    let lastWidth = -1;
    let lastGs = '';
    for (const seg of vectorSegs) {
      const [r, g, b] = resolveSegmentRgb01(seg, options.paperHex);
      const colorCmd = `${fmt(r)} ${fmt(g)} ${fmt(b)} RG`;
      const widthPt = Math.max(0.2, resolveSegmentWidthCanvasPx(seg) * fitScale);
      const gsName = getGsName(resolveSegmentOpacity(seg));
      if (colorCmd !== lastColor) {
        parts.push(colorCmd);
        lastColor = colorCmd;
      }
      if (Math.abs(widthPt - lastWidth) > 0.04) {
        parts.push(`${fmt(widthPt)} w`);
        lastWidth = widthPt;
      }
      if (gsName !== lastGs) {
        parts.push(`/${gsName} gs`);
        lastGs = gsName;
      }
      const x0 = artX + seg.x0 * fitScale;
      const y0 = artTopY - seg.y0 * fitScale;
      const x1 = artX + seg.x1 * fitScale;
      const y1 = artTopY - seg.y1 * fitScale;
      parts.push(`${fmt(x0)} ${fmt(y0)} m ${fmt(x1)} ${fmt(y1)} l S`);
    }
  };

  const pushPage = (
    contentParts: string[],
    pageImageEntries: {name: string; objId: number}[],
    usedGsNames: Set<string>,
    artBox: [number, number, number, number]
  ) => {
    const contentBytes = textEncoder.encode(contentParts.join('\n'));
    const contentObjId = nextId++;
    objects.push({
      id: contentObjId,
      parts: [
        textEncoder.encode(`<< /Length ${contentBytes.byteLength} >>\nstream\n`),
        contentBytes,
        textEncoder.encode('\nendstream'),
      ],
    });

    const resources: string[] = [`/Font << /F1 ${fontId} 0 R >>`];
    if (usedGsNames.size > 0) {
      const gsRefs: string[] = [];
      for (const [alpha, name] of gsAlphaMap.entries()) {
        if (!usedGsNames.has(name)) continue;
        const gsId = gsIdByName.get(name);
        if (gsId !== undefined) {
          gsRefs.push(`/${name} ${gsId} 0 R`);
        }
        void alpha;
      }
      if (gsRefs.length > 0) {
        resources.push(`/ExtGState << ${gsRefs.join(' ')} >>`);
      }
    }
    if (pageImageEntries.length > 0) {
      resources.push(
        `/XObject << ${pageImageEntries.map((e) => `/${e.name} ${e.objId} 0 R`).join(' ')} >>`
      );
    }

    const pageId = nextId++;
    pageIds.push(pageId);
    objects.push({
      id: pageId,
      parts: [
        textEncoder.encode(
          [
            '<< /Type /Page /Parent 2 0 R',
            `/MediaBox [0 0 ${fmt(mediaW)} ${fmt(mediaH)}]`,
            `/BleedBox [${fmt(bleedX)} ${fmt(bleedY)} ${fmt(bleedX + bleedW)} ${fmt(bleedY + bleedH)}]`,
            `/TrimBox [${fmt(trimX)} ${fmt(trimY)} ${fmt(trimX + trimW)} ${fmt(trimY + trimH)}]`,
            `/ArtBox [${fmt(artBox[0])} ${fmt(artBox[1])} ${fmt(artBox[2])} ${fmt(artBox[3])}]`,
            `/Resources << ${resources.join(' ')} >>`,
            `/Contents ${contentObjId} 0 R >>`,
          ].join(' ')
        ),
      ],
    });
  };

  // Reserve placeholder map populated after collecting all GS entries
  const gsIdByName = new Map<string, number>();
  const deferredPages: {
    contentParts: string[];
    pageImageEntries: {name: string; objId: number}[];
    usedGsNames: Set<string>;
    artBox: [number, number, number, number];
  }[] = [];

  if (options.layout === 'contact-sheet') {
    const cols = 2;
    const rows = 3;
    const cardsPerPage = cols * rows;
    const totalPages = Math.ceil(frames.length / cardsPerPage);
    const padX = 24;
    const padTop = 30;
    const padBottom = 20;
    const gapX = 14;
    const gapY = 12;
    const cardW = (trimW - padX * 2 - gapX * (cols - 1)) / cols;
    const cardH = (trimH - padTop - padBottom - gapY * (rows - 1)) / rows;
    const bindMargin = Math.min(28, cardW * 0.14);

    for (let p = 0; p < totalPages; p++) {
      const start = p * cardsPerPage;
      const slice = frames.slice(start, start + cardsPerPage);
      const contentParts: string[] = [
        'q',
        '0.18 0.16 0.14 rg',
        'BT',
        '/F1 9 Tf',
        `${fmt(trimX + padX)} ${fmt(trimY + trimH - 18)} Td`,
        `(${pdfEscapeText(`${baseName}  —  Printable Flipbook Sheet ${p + 1} of ${totalPages}  (${frames.length} frames, ${options.fps} FPS)`)}) Tj`,
        'ET',
        'Q',
      ];
      const pageImages: {name: string; objId: number}[] = [];
      const usedGs = new Set<string>();

      for (let i = 0; i < slice.length; i++) {
        const frameIdx = start + i;
        const frame = slice[i];
        const col = i % cols;
        const row = Math.floor(i / cols);
        const cx = trimX + padX + col * (cardW + gapX);
        const cy = trimY + trimH - padTop - (row + 1) * cardH - row * gapY;

        // Card outer dashed cut guide
        contentParts.push(
          'q',
          '0.45 0.42 0.38 RG',
          '0.6 w',
          '[3 2] 0 d',
          `${fmt(cx)} ${fmt(cy)} ${fmt(cardW)} ${fmt(cardH)} re S`,
          '[] 0 d',
          // Left staple binding strip
          '0.95 0.93 0.89 rg',
          `${fmt(cx + 0.5)} ${fmt(cy + 0.5)} ${fmt(bindMargin)} ${fmt(cardH - 1)} re f`,
          '0.65 0.61 0.56 RG',
          '0.4 w',
          `${fmt(cx + bindMargin)} ${fmt(cy)} m ${fmt(cx + bindMargin)} ${fmt(cy + cardH)} l S`,
          // Frame number badge in binding margin
          '0.22 0.2 0.18 rg',
          'BT',
          '/F1 7.5 Tf',
          `${fmt(cx + 5)} ${fmt(cy + cardH * 0.5 - 3)} Td`,
          `(${frameIdx + 1}) Tj`,
          'ET',
          'Q'
        );

        const slotX = cx + bindMargin + 4;
        const slotY = cy + 4;
        const slotW = Math.max(20, cardW - bindMargin - 8);
        const slotH = Math.max(20, cardH - 8);
        const scale = Math.min(slotW / canvasW, slotH / canvasH);
        const drawW = canvasW * scale;
        const drawH = canvasH * scale;
        const dx = slotX + (slotW - drawW) * 0.5;
        const dy = slotY + (slotH - drawH) * 0.5;

        const img = renderFrameToJpegBytes(
          paperCanvas,
          reliefCanvas,
          frame,
          scratchCanvas,
          Math.round((drawW / PT_PER_INCH) * 200),
          Math.round((drawH / PT_PER_INCH) * 200),
          !options.transparentPaper,
          true,
          options.includeCrumbs,
          0.88
        );
        if (img) {
          const imgObjId = nextId++;
          const imgName = `Im${imgObjId}`;
          objects.push({
            id: imgObjId,
            parts: [
              textEncoder.encode(
                `<< /Type /XObject /Subtype /Image /Width ${img.width} /Height ${img.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${img.bytes.byteLength} >>\nstream\n`
              ),
              img.bytes,
              textEncoder.encode('\nendstream'),
            ],
          });
          pageImages.push({name: imgName, objId: imgObjId});
          contentParts.push(
            'q',
            `${fmt(drawW)} 0 0 ${fmt(drawH)} ${fmt(dx)} ${fmt(dy)} cm`,
            `/${imgName} Do`,
            'Q'
          );
        }

        if (onStatus) {
          onStatus(
            Math.round(((frameIdx + 1) / frames.length) * 90),
            `Packing flipbook card ${frameIdx + 1} of ${frames.length}...`
          );
        }
        if (frameIdx % 4 === 3) {
          await new Promise((r) => window.setTimeout(r, 0));
        }
      }

      if (options.cropMarks) {
        contentParts.push(
          buildCropMarksCommands(
            mediaW,
            mediaH,
            trimX,
            trimY,
            trimW,
            trimH,
            `${baseName}  |  Flipbook Sheet ${p + 1}/${totalPages}  |  Cut dashed borders & staple left strip`
          )
        );
      }

      deferredPages.push({
        contentParts,
        pageImageEntries: pageImages,
        usedGsNames: usedGs,
        artBox: [trimX, trimY, trimX + trimW, trimY + trimH],
      });
    }
  } else {
    // 1 Frame per Page booklet PDF
    const marginPt = options.marginInches * PT_PER_INCH;
    const availW = Math.max(36, trimW - marginPt * 2);
    const availH = Math.max(36, trimH - marginPt * 2);
    const fitTargetW = options.marginInches === 0 ? bleedW : availW;
    const fitTargetH = options.marginInches === 0 ? bleedH : availH;
    const fitScale = Math.min(fitTargetW / canvasW, fitTargetH / canvasH);
    const artW = canvasW * fitScale;
    const artH = canvasH * fitScale;
    const artX = (mediaW - artW) * 0.5;
    const artY = (mediaH - artH) * 0.5;
    const artTopY = artY + artH;

    for (let i = 0; i < frames.length; i++) {
      const frame = frames[i];
      const vectorSegs = (frame.segments ?? []).filter(isVectorStrokeSegment);
      const containsRasterOps = hasRasterOnlySegments(frame.segments ?? []);
      const wantsVectorStrokes =
        options.renderMode === 'pure-vector' ||
        (options.renderMode === 'hybrid' &&
          vectorSegs.length > 0 &&
          !containsRasterOps);

      const contentParts: string[] = [
        'q',
        `${fmt(bleedX)} ${fmt(bleedY)} ${fmt(bleedW)} ${fmt(bleedH)} re W n`,
      ];
      const pageImages: {name: string; objId: number}[] = [];
      const usedGs = new Set<string>();

      if (options.renderMode === 'pure-vector') {
        if (!options.transparentPaper) {
          const [pr, pg, pb] = hexToRgb01(options.paperHex);
          contentParts.push(
            `${fmt(pr)} ${fmt(pg)} ${fmt(pb)} rg`,
            `${fmt(bleedX)} ${fmt(bleedY)} ${fmt(bleedW)} ${fmt(bleedH)} re f`
          );
        }
      } else {
        const img = renderFrameToJpegBytes(
          paperCanvas,
          reliefCanvas,
          frame,
          scratchCanvas,
          Math.round((artW / PT_PER_INCH) * 240),
          Math.round((artH / PT_PER_INCH) * 240),
          !options.transparentPaper,
          !wantsVectorStrokes,
          options.includeCrumbs,
          0.9
        );
        if (img) {
          const imgObjId = nextId++;
          const imgName = `Im${imgObjId}`;
          objects.push({
            id: imgObjId,
            parts: [
              textEncoder.encode(
                `<< /Type /XObject /Subtype /Image /Width ${img.width} /Height ${img.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${img.bytes.byteLength} >>\nstream\n`
              ),
              img.bytes,
              textEncoder.encode('\nendstream'),
            ],
          });
          pageImages.push({name: imgName, objId: imgObjId});
          contentParts.push(
            'q',
            `${fmt(artW)} 0 0 ${fmt(artH)} ${fmt(artX)} ${fmt(artY)} cm`,
            `/${imgName} Do`,
            'Q'
          );
        }
      }

      if (wantsVectorStrokes && vectorSegs.length > 0) {
        const before = gsAlphaMap.size;
        emitFrameVectorStrokes(contentParts, vectorSegs, artX, artTopY, fitScale);
        // Mark every GS key referenced in this frame
        for (const seg of vectorSegs) {
          usedGs.add(getGsName(resolveSegmentOpacity(seg)));
        }
        void before;
      }

      contentParts.push('Q');

      if (options.cropMarks) {
        contentParts.push(
          buildCropMarksCommands(
            mediaW,
            mediaH,
            trimX,
            trimY,
            trimW,
            trimH,
            `${baseName}  |  Frame ${i + 1} of ${frames.length}  |  ${options.fps} FPS`
          )
        );
      } else {
        // Subtle corner frame number even without crop marks
        contentParts.push(
          'q',
          '0.35 0.35 0.35 rg',
          'BT',
          '/F1 7.5 Tf',
          `${fmt(trimX + 12)} ${fmt(trimY + 10)} Td`,
          `(${pdfEscapeText(`Frame ${i + 1} / ${frames.length}`)}) Tj`,
          'ET',
          'Q'
        );
      }

      deferredPages.push({
        contentParts,
        pageImageEntries: pageImages,
        usedGsNames: usedGs,
        artBox: [artX, artY, artX + artW, artY + artH],
      });

      if (onStatus) {
        onStatus(
          Math.round(((i + 1) / frames.length) * 90),
          `Building PDF page ${i + 1} of ${frames.length}...`
        );
      }
      if (i % 4 === 3) {
        await new Promise((r) => window.setTimeout(r, 0));
      }
    }
  }

  // Materialize all deduplicated ExtGState objects before emitting pages
  for (const [alpha, gsName] of gsAlphaMap.entries()) {
    const gsId = nextId++;
    gsIdByName.set(gsName, gsId);
    objects.push({
      id: gsId,
      parts: [
        textEncoder.encode(
          `<< /Type /ExtGState /CA ${fmt(alpha)} /ca ${fmt(alpha)} >>`
        ),
      ],
    });
  }

  for (const dp of deferredPages) {
    pushPage(dp.contentParts, dp.pageImageEntries, dp.usedGsNames, dp.artBox);
  }

  const infoObjId = nextId++;
  objects.push({
    id: infoObjId,
    parts: [
      textEncoder.encode(
        `<< /Title (${pdfEscapeText(baseName)}) /Creator (Crayon 64 Studio) /Producer (Crayon 64 Flipnote PDF Engine) >>`
      ),
    ],
  });

  objects.push(
    {
      id: 1,
      parts: [textEncoder.encode('<< /Type /Catalog /Pages 2 0 R >>')],
    },
    {
      id: 2,
      parts: [
        textEncoder.encode(
          `<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${pageIds.length} >>`
        ),
      ],
    }
  );

  onStatus?.(96, 'Finalizing flipnote PDF...');
  const pdfBytes = buildPdfBinary(objects, infoObjId);
  triggerPdfDownload(pdfBytes, `${baseName}.pdf`);
  onStatus?.(100, 'Done!');
  crayonAudio.playExportComplete();
}
