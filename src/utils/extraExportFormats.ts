/**
 * Additional standards-compliant, pure-TypeScript image and video encoders
 * for Crayon 64 Studio exports and live recording.
 *
 * Image encoders:
 *  - Baseline Uncompressed 24-bit TIFF (.tif)
 *  - Uncompressed 24/32-bit Truevision TGA (.tga)
 *  - Netpbm Binary Portable Pixmap P6 (.ppm)
 *  - Self-contained SVG wrapper document (.svg)
 *  - Multi-resolution Windows Icon with embedded PNGs (.ico)
 *
 * Video / animation encoders:
 *  - W3C Animated PNG (.apng) — lossless 24-bit animation
 *  - Motion JPEG elementary stream (.mjpg)
 *  - Matroska EBML header rewriter (.mkv) for WebM VP9/VP8 + Opus streams
 */

// ---------------------------------------------------------------------------
// Shared CRC-32 (IEEE 802.3) used by PNG / APNG chunks
// ---------------------------------------------------------------------------
const CRC32_TABLE = new Uint32Array(256);
for (let i = 0; i < 256; i++) {
  let c = i;
  for (let k = 0; k < 8; k++) {
    c = (c & 1) !== 0 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  }
  CRC32_TABLE[i] = c >>> 0;
}

function crc32(typeBytes: Uint8Array, data: Uint8Array): number {
  let c = 0xffffffff;
  for (let i = 0; i < typeBytes.length; i++) {
    c = CRC32_TABLE[(c ^ typeBytes[i]) & 0xff] ^ (c >>> 8);
  }
  for (let i = 0; i < data.length; i++) {
    c = CRC32_TABLE[(c ^ data[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function makePngChunk(type: string, data: Uint8Array): Uint8Array {
  const typeBytes = new Uint8Array([
    type.charCodeAt(0),
    type.charCodeAt(1),
    type.charCodeAt(2),
    type.charCodeAt(3),
  ]);
  const out = new Uint8Array(12 + data.length);
  const view = new DataView(out.buffer);
  view.setUint32(0, data.length, false);
  out.set(typeBytes, 4);
  out.set(data, 8);
  view.setUint32(8 + data.length, crc32(typeBytes, data), false);
  return out;
}

function concatBytes(parts: Uint8Array[]): Uint8Array {
  let total = 0;
  for (const p of parts) total += p.length;
  const out = new Uint8Array(total);
  let offset = 0;
  for (const p of parts) {
    out.set(p, offset);
    offset += p.length;
  }
  return out;
}

const PNG_SIGNATURE = new Uint8Array([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
]);

// ---------------------------------------------------------------------------
// Image Encoder: Baseline Uncompressed 24-bit RGB TIFF (.tif)
// ---------------------------------------------------------------------------
export function encodeTiff24(imageData: ImageData): Uint8Array {
  const {width, height, data} = imageData;
  const rgbBytes = width * height * 3;
  const headerSize = 8;
  const numEntries = 12;
  const ifdSize = 2 + numEntries * 12 + 4;
  const bitsPerSampleOffset = headerSize + ifdSize; // 3 * 2 = 6 bytes
  const xResOffset = bitsPerSampleOffset + 6; // 8 bytes (rational)
  const yResOffset = xResOffset + 8; // 8 bytes (rational)
  const pixelOffset = yResOffset + 8;
  const totalSize = pixelOffset + rgbBytes;

  const buf = new ArrayBuffer(totalSize);
  const view = new DataView(buf);
  const bytes = new Uint8Array(buf);

  // Little-endian TIFF header "II" + 42 + IFD offset (8)
  bytes[0] = 0x49;
  bytes[1] = 0x49;
  view.setUint16(2, 42, true);
  view.setUint32(4, headerSize, true);

  let pos = headerSize;
  view.setUint16(pos, numEntries, true);
  pos += 2;

  const writeEntry = (
    tag: number,
    type: number,
    count: number,
    valueOrOffset: number
  ) => {
    view.setUint16(pos, tag, true);
    view.setUint16(pos + 2, type, true);
    view.setUint32(pos + 4, count, true);
    if (type === 3 && count === 1) {
      view.setUint16(pos + 8, valueOrOffset, true);
      view.setUint16(pos + 10, 0, true);
    } else {
      view.setUint32(pos + 8, valueOrOffset, true);
    }
    pos += 12;
  };

  // Tags MUST be sorted ascending per TIFF 6.0 spec
  writeEntry(254, 4, 1, 0); // NewSubfileType: full resolution
  writeEntry(256, 4, 1, width); // ImageWidth
  writeEntry(257, 4, 1, height); // ImageLength
  writeEntry(258, 3, 3, bitsPerSampleOffset); // BitsPerSample: [8,8,8]
  writeEntry(259, 3, 1, 1); // Compression: None
  writeEntry(262, 3, 1, 2); // PhotometricInterpretation: RGB
  writeEntry(273, 4, 1, pixelOffset); // StripOffsets
  writeEntry(277, 3, 1, 3); // SamplesPerPixel: 3
  writeEntry(278, 4, 1, height); // RowsPerStrip
  writeEntry(279, 4, 1, rgbBytes); // StripByteCounts
  writeEntry(282, 5, 1, xResOffset); // XResolution: 72/1
  writeEntry(283, 5, 1, yResOffset); // YResolution: 72/1
  // Next IFD offset = 0 (already zeroed)

  // BitsPerSample values (3 × SHORT)
  view.setUint16(bitsPerSampleOffset, 8, true);
  view.setUint16(bitsPerSampleOffset + 2, 8, true);
  view.setUint16(bitsPerSampleOffset + 4, 8, true);

  // XResolution & YResolution = 72/1 DPI (RATIONAL)
  view.setUint32(xResOffset, 72, true);
  view.setUint32(xResOffset + 4, 1, true);
  view.setUint32(yResOffset, 72, true);
  view.setUint32(yResOffset + 4, 1, true);

  // Top-down packed RGB pixels
  let d = pixelOffset;
  for (let i = 0; i < data.length; i += 4) {
    bytes[d++] = data[i]; // R
    bytes[d++] = data[i + 1]; // G
    bytes[d++] = data[i + 2]; // B
  }

  return bytes;
}

// ---------------------------------------------------------------------------
// Image Encoder: Uncompressed Truevision TGA (.tga) — 24-bit or 32-bit alpha
// ---------------------------------------------------------------------------
export function encodeTga(
  imageData: ImageData,
  includeAlpha = false
): Uint8Array {
  const {width, height, data} = imageData;
  const bpp = includeAlpha ? 32 : 24;
  const bytesPerPx = includeAlpha ? 4 : 3;
  const headerSize = 18;
  const out = new Uint8Array(headerSize + width * height * bytesPerPx);
  const view = new DataView(out.buffer);

  out[2] = 2; // Image type: uncompressed true-color
  view.setUint16(12, width, true);
  view.setUint16(14, height, true);
  out[16] = bpp;
  // Image descriptor: bit 5 (0x20) = top-left origin; low nibble = alpha bits
  out[17] = includeAlpha ? 0x28 : 0x20;

  let d = headerSize;
  if (includeAlpha) {
    for (let i = 0; i < data.length; i += 4) {
      out[d++] = data[i + 2]; // B
      out[d++] = data[i + 1]; // G
      out[d++] = data[i]; // R
      out[d++] = data[i + 3]; // A
    }
  } else {
    for (let i = 0; i < data.length; i += 4) {
      out[d++] = data[i + 2]; // B
      out[d++] = data[i + 1]; // G
      out[d++] = data[i]; // R
    }
  }
  return out;
}

// ---------------------------------------------------------------------------
// Image Encoder: Netpbm Binary Portable Pixmap P6 (.ppm)
// ---------------------------------------------------------------------------
export function encodePpmP6(imageData: ImageData): Uint8Array {
  const {width, height, data} = imageData;
  const header = new TextEncoder().encode(`P6\n${width} ${height}\n255\n`);
  const out = new Uint8Array(header.length + width * height * 3);
  out.set(header, 0);
  let d = header.length;
  for (let i = 0; i < data.length; i += 4) {
    out[d++] = data[i];
    out[d++] = data[i + 1];
    out[d++] = data[i + 2];
  }
  return out;
}

// ---------------------------------------------------------------------------
// Image Encoder: Self-contained SVG wrapper document (.svg)
// ---------------------------------------------------------------------------
function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function encodeSvgDocument(
  pngDataUrl: string,
  width: number,
  height: number,
  title: string
): Uint8Array {
  const safeTitle = escapeXml(title);
  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${safeTitle}">
  <title>${safeTitle}</title>
  <image width="${width}" height="${height}" preserveAspectRatio="xMidYMid meet" href="${pngDataUrl}" xlink:href="${pngDataUrl}" />
</svg>
`;
  return new TextEncoder().encode(svg);
}

// ---------------------------------------------------------------------------
// Image Encoder: Multi-size Windows Icon (.ico) with embedded PNG frames
// ---------------------------------------------------------------------------
const ICO_SIZES = [16, 32, 48, 64, 256] as const;

export async function encodeMultiSizeIco(
  sourceCanvas: HTMLCanvasElement
): Promise<Uint8Array> {
  const entries: {size: number; png: Uint8Array}[] = [];

  for (const size of ICO_SIZES) {
    const iconCanvas = document.createElement('canvas');
    iconCanvas.width = size;
    iconCanvas.height = size;
    const ctx = iconCanvas.getContext('2d');
    if (!ctx) continue;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    const scale = Math.min(
      size / Math.max(1, sourceCanvas.width),
      size / Math.max(1, sourceCanvas.height)
    );
    const drawW = Math.max(1, sourceCanvas.width * scale);
    const drawH = Math.max(1, sourceCanvas.height * scale);
    const dx = (size - drawW) / 2;
    const dy = (size - drawH) / 2;
    ctx.drawImage(sourceCanvas, dx, dy, drawW, drawH);

    const blob = await new Promise<Blob | null>((resolve) =>
      iconCanvas.toBlob(resolve, 'image/png')
    );
    if (!blob) continue;
    entries.push({size, png: new Uint8Array(await blob.arrayBuffer())});
  }

  const headerSize = 6;
  const dirEntrySize = 16;
  let dataOffset = headerSize + entries.length * dirEntrySize;
  const totalSize =
    dataOffset + entries.reduce((sum, e) => sum + e.png.length, 0);

  const out = new Uint8Array(totalSize);
  const view = new DataView(out.buffer);

  // ICONDIR header
  view.setUint16(0, 0, true); // reserved
  view.setUint16(2, 1, true); // type = 1 (icon)
  view.setUint16(4, entries.length, true);

  let dirPos = headerSize;
  let writeOffset = dataOffset;
  for (const entry of entries) {
    out[dirPos] = entry.size >= 256 ? 0 : entry.size; // width (0 = 256)
    out[dirPos + 1] = entry.size >= 256 ? 0 : entry.size; // height (0 = 256)
    out[dirPos + 2] = 0; // color palette count
    out[dirPos + 3] = 0; // reserved
    view.setUint16(dirPos + 4, 1, true); // planes
    view.setUint16(dirPos + 6, 32, true); // bits per pixel
    view.setUint32(dirPos + 8, entry.png.length, true); // bytes in resource
    view.setUint32(dirPos + 12, writeOffset, true); // offset
    out.set(entry.png, writeOffset);
    writeOffset += entry.png.length;
    dirPos += dirEntrySize;
  }

  return out;
}

// ---------------------------------------------------------------------------
// Video / Animation Encoder: W3C Animated PNG (.apng)
// ---------------------------------------------------------------------------
interface ParsedPngFrame {
  ihdrData: Uint8Array;
  idatParts: Uint8Array[];
}

function parsePngChunks(bytes: Uint8Array): ParsedPngFrame | null {
  if (bytes.length < 24) return null;
  for (let i = 0; i < 8; i++) {
    if (bytes[i] !== PNG_SIGNATURE[i]) return null;
  }
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let pos = 8;
  let ihdrData: Uint8Array | null = null;
  const idatParts: Uint8Array[] = [];

  while (pos + 12 <= bytes.length) {
    const length = view.getUint32(pos, false);
    const type = String.fromCharCode(
      bytes[pos + 4],
      bytes[pos + 5],
      bytes[pos + 6],
      bytes[pos + 7]
    );
    const dataStart = pos + 8;
    const dataEnd = dataStart + length;
    if (dataEnd + 4 > bytes.length) break;
    if (type === 'IHDR') {
      ihdrData = bytes.slice(dataStart, dataEnd);
    } else if (type === 'IDAT') {
      idatParts.push(bytes.slice(dataStart, dataEnd));
    } else if (type === 'IEND') {
      break;
    }
    pos = dataEnd + 4;
  }

  if (!ihdrData || idatParts.length === 0) return null;
  return {ihdrData, idatParts};
}

function buildFctlChunk(
  seq: number,
  width: number,
  height: number,
  delayNum: number,
  delayDen: number
): Uint8Array {
  const data = new Uint8Array(26);
  const view = new DataView(data.buffer);
  view.setUint32(0, seq, false);
  view.setUint32(4, width, false);
  view.setUint32(8, height, false);
  view.setUint32(12, 0, false); // x_offset
  view.setUint32(16, 0, false); // y_offset
  view.setUint16(20, Math.max(1, Math.min(65535, delayNum)), false);
  view.setUint16(22, Math.max(1, Math.min(65535, delayDen)), false);
  data[24] = 0; // APNG_DISPOSE_OP_NONE
  data[25] = 0; // APNG_BLEND_OP_SOURCE
  return makePngChunk('fcTL', data);
}

export async function encodeAnimatedPng(
  frames: ImageData[],
  fps: number,
  options: {
    loop?: boolean;
    frameDurationsMs?: number[];
    onProgress?: (pct: number) => void;
  } = {}
): Promise<Uint8Array> {
  if (frames.length === 0) return new Uint8Array(0);
  const width = frames[0].width;
  const height = frames[0].height;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return new Uint8Array(0);

  const parsedFrames: {frame: ParsedPngFrame; delayNum: number; delayDen: number}[] = [];
  const exactFpsDen = Math.max(1, Math.min(65535, Math.round(fps)));
  for (let i = 0; i < frames.length; i++) {
    ctx.putImageData(frames[i], 0, 0);
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, 'image/png')
    );
    if (!blob) continue;
    const raw = new Uint8Array(await blob.arrayBuffer());
    const parsed = parsePngChunks(raw);
    if (parsed) {
      const explicitMs = options.frameDurationsMs?.[i];
      if (typeof explicitMs === 'number' && Number.isFinite(explicitMs)) {
        parsedFrames.push({
          frame: parsed,
          delayNum: Math.max(10, Math.round(explicitMs)),
          delayDen: 1000,
        });
      } else {
        parsedFrames.push({
          frame: parsed,
          delayNum: 1,
          delayDen: exactFpsDen,
        });
      }
    }
    options.onProgress?.(Math.round(((i + 1) / frames.length) * 85));
    if (i % 6 === 0) {
      await new Promise((r) => setTimeout(r, 0));
    }
  }

  if (parsedFrames.length === 0) return new Uint8Array(0);

  const chunks: Uint8Array[] = [PNG_SIGNATURE];
  chunks.push(makePngChunk('IHDR', parsedFrames[0].frame.ihdrData));

  // acTL (animation control chunk)
  const actl = new Uint8Array(8);
  const actlView = new DataView(actl.buffer);
  actlView.setUint32(0, parsedFrames.length, false);
  actlView.setUint32(4, options.loop === false ? 1 : 0, false); // 0 = loop forever
  chunks.push(makePngChunk('acTL', actl));

  let seq = 0;
  for (let i = 0; i < parsedFrames.length; i++) {
    const {frame, delayNum, delayDen} = parsedFrames[i];
    chunks.push(buildFctlChunk(seq++, width, height, delayNum, delayDen));

    if (i === 0) {
      // First frame uses standard IDAT chunks
      for (const idat of frame.idatParts) {
        chunks.push(makePngChunk('IDAT', idat));
      }
    } else {
      // Subsequent frames use fdAT chunks (4-byte seq + concatenated IDAT data)
      const combinedIdat = concatBytes(frame.idatParts);
      const fdatData = new Uint8Array(4 + combinedIdat.length);
      new DataView(fdatData.buffer).setUint32(0, seq++, false);
      fdatData.set(combinedIdat, 4);
      chunks.push(makePngChunk('fdAT', fdatData));
    }
  }

  chunks.push(makePngChunk('IEND', new Uint8Array(0)));
  options.onProgress?.(100);
  return concatBytes(chunks);
}

// ---------------------------------------------------------------------------
// Video Encoder: Motion JPEG Elementary Stream (.mjpg)
// ---------------------------------------------------------------------------
export async function encodeMotionJpegStream(
  frames: ImageData[],
  options: {
    quality?: number;
    onProgress?: (pct: number) => void;
  } = {}
): Promise<Uint8Array> {
  if (frames.length === 0) return new Uint8Array(0);
  const width = frames[0].width;
  const height = frames[0].height;
  const q = Math.min(1, Math.max(0.5, options.quality ?? 0.9));

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return new Uint8Array(0);

  const parts: Uint8Array[] = [];
  for (let i = 0; i < frames.length; i++) {
    ctx.putImageData(frames[i], 0, 0);
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, 'image/jpeg', q)
    );
    if (blob) {
      parts.push(new Uint8Array(await blob.arrayBuffer()));
    }
    options.onProgress?.(Math.round(((i + 1) / frames.length) * 96));
    if (i % 8 === 0) {
      await new Promise((r) => setTimeout(r, 0));
    }
  }

  options.onProgress?.(100);
  return concatBytes(parts);
}

// ---------------------------------------------------------------------------
// Image Encoder: Macintosh QuickDraw PICT v2 (.pict) — DirectBitsRect + PackBits
// ---------------------------------------------------------------------------
function encodePackBits(src: Uint8Array): Uint8Array {
  const out: number[] = [];
  let i = 0;
  const len = src.length;
  while (i < len) {
    let runLen = 1;
    while (i + runLen < len && runLen < 128 && src[i + runLen] === src[i]) {
      runLen++;
    }
    if (runLen >= 3) {
      out.push((257 - runLen) & 0xff); // -(runLen - 1)
      out.push(src[i]);
      i += runLen;
    } else {
      const litStart = i;
      let litLen = 0;
      while (i < len && litLen < 128) {
        if (i + 2 < len && src[i] === src[i + 1] && src[i] === src[i + 2]) {
          break;
        }
        i++;
        litLen++;
      }
      out.push(litLen - 1);
      for (let k = 0; k < litLen; k++) {
        out.push(src[litStart + k]);
      }
    }
  }
  return new Uint8Array(out);
}

export function encodePictV2(imageData: ImageData): Uint8Array {
  const {width, height, data} = imageData;
  const rawRowBytes = width * 4;
  const usePackBits = rawRowBytes >= 8;
  const chunks: number[] = [];

  const pushU16 = (v: number) => {
    chunks.push((v >>> 8) & 0xff, v & 0xff);
  };
  const pushU32 = (v: number) => {
    chunks.push(
      (v >>> 24) & 0xff,
      (v >>> 16) & 0xff,
      (v >>> 8) & 0xff,
      v & 0xff
    );
  };
  const pushRect = (top: number, left: number, bottom: number, right: number) => {
    pushU16(top);
    pushU16(left);
    pushU16(bottom);
    pushU16(right);
  };

  // Placeholders for picSize (2 bytes) — filled after encoding
  const picSizeIdx = chunks.length;
  pushU16(0);
  // picFrame Rect
  pushRect(0, 0, height, width);

  // VersionOp (0x0011) + Version 2 (0x02FF)
  pushU16(0x0011);
  pushU16(0x02ff);

  // HeaderOp (0x0C00) — Extended Version 2 (24 bytes)
  pushU16(0x0c00);
  pushU16(0xfffe); // version = -2
  pushU16(0x0000); // reserved
  pushU32(0x00480000); // hRes = 72.0 dpi (16.16 fixed)
  pushU32(0x00480000); // vRes = 72.0 dpi (16.16 fixed)
  pushRect(0, 0, height, width); // srcRect
  pushU32(0x00000000); // reserved

  // ClipRgn (0x0001) matching full image bounds
  pushU16(0x0001);
  pushU16(10); // rgnSize
  pushRect(0, 0, height, width);

  // DirectBitsRect (0x009A)
  pushU16(0x009a);
  pushU32(0x000000ff); // required dummy baseAddr

  // PixMap record (46 bytes)
  pushU16(0x8000 | (rawRowBytes & 0x3fff)); // rowBytes with PixMap flag
  pushRect(0, 0, height, width); // bounds
  pushU16(0); // pmVersion
  pushU16(usePackBits ? 4 : 1); // packType: 4 = PackBits planar RGB, 1 = uncompressed
  pushU32(0); // packSize
  pushU32(0x00480000); // hRes = 72 dpi
  pushU32(0x00480000); // vRes = 72 dpi
  pushU16(16); // pixelType = RGBDirect
  pushU16(32); // pixelSize = 32 bpp
  pushU16(3); // cmpCount = 3 (R, G, B)
  pushU16(8); // cmpSize = 8 bits per component
  pushU32(0); // planeBytes
  pushU32(0); // pmTable
  pushU32(0); // pmReserved

  // srcRect, dstRect, mode (srcCopy = 0)
  pushRect(0, 0, height, width);
  pushRect(0, 0, height, width);
  pushU16(0);

  // Encoded scanline data
  const bodyParts: Uint8Array[] = [];
  if (usePackBits) {
    const planarRow = new Uint8Array(width * 3);
    const useTwoByteCount = rawRowBytes > 250;
    for (let y = 0; y < height; y++) {
      const rowOffset = y * width * 4;
      for (let x = 0; x < width; x++) {
        const p = rowOffset + x * 4;
        planarRow[x] = data[p]; // R plane
        planarRow[width + x] = data[p + 1]; // G plane
        planarRow[width * 2 + x] = data[p + 2]; // B plane
      }
      const packed = encodePackBits(planarRow);
      if (useTwoByteCount) {
        const countBuf = new Uint8Array(2 + packed.length);
        countBuf[0] = (packed.length >>> 8) & 0xff;
        countBuf[1] = packed.length & 0xff;
        countBuf.set(packed, 2);
        bodyParts.push(countBuf);
      } else {
        const countBuf = new Uint8Array(1 + packed.length);
        countBuf[0] = packed.length & 0xff;
        countBuf.set(packed, 1);
        bodyParts.push(countBuf);
      }
    }
  } else {
    const rawRow = new Uint8Array(width * 4);
    for (let y = 0; y < height; y++) {
      const rowOffset = y * width * 4;
      for (let x = 0; x < width; x++) {
        const p = rowOffset + x * 4;
        rawRow[x * 4] = 0xff;
        rawRow[x * 4 + 1] = data[p];
        rawRow[x * 4 + 2] = data[p + 1];
        rawRow[x * 4 + 3] = data[p + 2];
      }
      bodyParts.push(rawRow.slice());
    }
  }

  const headerBytes = new Uint8Array(chunks);
  const bodyBytes = concatBytes(bodyParts);
  const dataLenBeforeEnd = headerBytes.length + bodyBytes.length;
  const needsPad = dataLenBeforeEnd % 2 !== 0;
  const endBytes = needsPad
    ? new Uint8Array([0x00, 0x00, 0xff])
    : new Uint8Array([0x00, 0xff]);

  const totalPictDataLen = dataLenBeforeEnd + endBytes.length;
  headerBytes[picSizeIdx] = (totalPictDataLen >>> 8) & 0xff;
  headerBytes[picSizeIdx + 1] = totalPictDataLen & 0xff;

  // Standard 512-byte zeroed PICT file preamble
  const out = new Uint8Array(512 + totalPictDataLen);
  out.set(headerBytes, 512);
  out.set(bodyBytes, 512 + headerBytes.length);
  out.set(endBytes, 512 + headerBytes.length + bodyBytes.length);
  return out;
}

// ---------------------------------------------------------------------------
// Video Container Helper: Rewrite WebM EBML header to genuine Matroska (.mkv)
// ---------------------------------------------------------------------------
const MATROSKA_EBML_HEADER = new Uint8Array([
  // EBML Element ID (0x1A45DFA3), size = 35 (0xA3 = 0x80 | 35)
  0x1a, 0x45, 0xdf, 0xa3, 0xa3,
  // EBMLVersion = 1
  0x42, 0x86, 0x81, 0x01,
  // EBMLReadVersion = 1
  0x42, 0xf7, 0x81, 0x01,
  // EBMLMaxIDLength = 4
  0x42, 0xf2, 0x81, 0x04,
  // EBMLMaxSizeLength = 8
  0x42, 0xf3, 0x81, 0x08,
  // DocType = "matroska" (8 bytes)
  0x42, 0x82, 0x88, 0x6d, 0x61, 0x74, 0x72, 0x6f, 0x73, 0x6b, 0x61,
  // DocTypeVersion = 4
  0x42, 0x87, 0x81, 0x04,
  // DocTypeReadVersion = 2
  0x42, 0x85, 0x81, 0x02,
]);

export async function convertWebmBlobToMatroskaBlob(
  webmBlob: Blob
): Promise<Blob> {
  const bytes = new Uint8Array(await webmBlob.arrayBuffer());
  // Locate the start of the Matroska/WebM Segment element (ID: 18 53 80 67)
  let segOffset = -1;
  const searchLimit = Math.min(bytes.length - 4, 256);
  for (let i = 0; i <= searchLimit; i++) {
    if (
      bytes[i] === 0x18 &&
      bytes[i + 1] === 0x53 &&
      bytes[i + 2] === 0x80 &&
      bytes[i + 3] === 0x67
    ) {
      segOffset = i;
      break;
    }
  }
  if (segOffset < 0) {
    return new Blob([bytes], {type: 'video/x-matroska'});
  }
  const body = bytes.subarray(segOffset);
  return new Blob([MATROSKA_EBML_HEADER, body], {type: 'video/x-matroska'});
}
