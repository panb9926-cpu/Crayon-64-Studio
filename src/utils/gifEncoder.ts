/**
 * Pure-TypeScript Animated GIF (GIF89a) encoder with median-cut 256-color
 * per-frame quantization, variable-width LZW compression, and NETSCAPE2.0 looping.
 */

interface ColorBox {
  colors: Uint32Array; // packed 0xRRGGBB
  counts: Uint32Array;
  len: number;
}

function quantizeFrameMedianCut(
  rgba: Uint8ClampedArray,
  width: number,
  height: number
): {palette: Uint8Array; indices: Uint8Array} {
  const pixelCount = width * height;
  // Quantize to 5-bit per channel (32768 buckets) for fast, accurate histogram
  const histCounts = new Uint32Array(32768);
  const stride = pixelCount > 120000 ? 2 : 1;

  for (let i = 0; i < pixelCount; i += stride) {
    const p = i * 4;
    const key =
      ((rgba[p] >> 3) << 10) | ((rgba[p + 1] >> 3) << 5) | (rgba[p + 2] >> 3);
    histCounts[key]++;
  }

  let uniqueCount = 0;
  for (let k = 0; k < 32768; k++) {
    if (histCounts[k] > 0) uniqueCount++;
  }

  const packedColors = new Uint32Array(uniqueCount);
  const packedCounts = new Uint32Array(uniqueCount);
  let idx = 0;
  for (let k = 0; k < 32768; k++) {
    const c = histCounts[k];
    if (c > 0) {
      const r = ((k >> 10) & 31) * 8 + 4;
      const g = ((k >> 5) & 31) * 8 + 4;
      const b = (k & 31) * 8 + 4;
      packedColors[idx] = (r << 16) | (g << 8) | b;
      packedCounts[idx] = c;
      idx++;
    }
  }

  const boxes: ColorBox[] = [
    {colors: packedColors, counts: packedCounts, len: uniqueCount},
  ];

  // Split boxes by widest RGB channel until 256 palette entries or indivisible
  while (boxes.length < 256) {
    let bestBoxIdx = -1;
    let bestScore = -1;
    let bestChannel = 0;

    for (let bi = 0; bi < boxes.length; bi++) {
      const box = boxes[bi];
      if (box.len <= 1) continue;
      let minR = 255,
        maxR = 0,
        minG = 255,
        maxG = 0,
        minB = 255,
        maxB = 0;
      for (let i = 0; i < box.len; i++) {
        const col = box.colors[i];
        const r = (col >> 16) & 255;
        const g = (col >> 8) & 255;
        const b = col & 255;
        if (r < minR) minR = r;
        if (r > maxR) maxR = r;
        if (g < minG) minG = g;
        if (g > maxG) maxG = g;
        if (b < minB) minB = b;
        if (b > maxB) maxB = b;
      }
      const rangeR = maxR - minR;
      const rangeG = maxG - minG;
      const rangeB = maxB - minB;
      const maxRange = Math.max(rangeR, rangeG, rangeB);
      if (maxRange <= 0) continue;

      const score = maxRange * Math.log2(box.len + 1);
      if (score > bestScore) {
        bestScore = score;
        bestBoxIdx = bi;
        bestChannel = rangeR >= rangeG && rangeR >= rangeB ? 16 : rangeG >= rangeB ? 8 : 0;
      }
    }

    if (bestBoxIdx === -1) break;

    const target = boxes[bestBoxIdx];
    const indicesArr = Array.from({length: target.len}, (_, i) => i);
    indicesArr.sort(
      (a, b) =>
        ((target.colors[a] >> bestChannel) & 255) -
        ((target.colors[b] >> bestChannel) & 255)
    );

    let totalWeight = 0;
    for (let i = 0; i < target.len; i++) {
      totalWeight += target.counts[indicesArr[i]];
    }
    const halfWeight = totalWeight * 0.5;
    let accum = 0;
    let split = 1;
    for (let i = 0; i < target.len - 1; i++) {
      accum += target.counts[indicesArr[i]];
      if (accum >= halfWeight) {
        split = Math.max(1, i + 1);
        break;
      }
    }

    const leftColors = new Uint32Array(split);
    const leftCounts = new Uint32Array(split);
    for (let i = 0; i < split; i++) {
      const si = indicesArr[i];
      leftColors[i] = target.colors[si];
      leftCounts[i] = target.counts[si];
    }

    const rightLen = target.len - split;
    const rightColors = new Uint32Array(rightLen);
    const rightCounts = new Uint32Array(rightLen);
    for (let i = 0; i < rightLen; i++) {
      const si = indicesArr[split + i];
      rightColors[i] = target.colors[si];
      rightCounts[i] = target.counts[si];
    }

    boxes[bestBoxIdx] = {colors: leftColors, counts: leftCounts, len: split};
    boxes.push({colors: rightColors, counts: rightCounts, len: rightLen});
  }

  // 256-entry RGB palette (768 bytes)
  const palette = new Uint8Array(256 * 3);
  const palCount = Math.min(256, boxes.length);
  for (let i = 0; i < palCount; i++) {
    const box = boxes[i];
    let sumR = 0,
      sumG = 0,
      sumB = 0,
      sumW = 0;
    for (let j = 0; j < box.len; j++) {
      const col = box.colors[j];
      const w = box.counts[j];
      sumR += ((col >> 16) & 255) * w;
      sumG += ((col >> 8) & 255) * w;
      sumB += (col & 255) * w;
      sumW += w;
    }
    const inv = sumW > 0 ? 1 / sumW : 1;
    palette[i * 3] = Math.round(sumR * inv);
    palette[i * 3 + 1] = Math.round(sumG * inv);
    palette[i * 3 + 2] = Math.round(sumB * inv);
  }

  // Fast 15-bit cached nearest-palette lookup
  const lut = new Int16Array(32768).fill(-1);
  const indices = new Uint8Array(pixelCount);

  for (let i = 0; i < pixelCount; i++) {
    const p = i * 4;
    const r = rgba[p];
    const g = rgba[p + 1];
    const b = rgba[p + 2];
    const key = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);
    let mapped = lut[key];
    if (mapped === -1) {
      let bestIdx = 0;
      let bestDist = Infinity;
      for (let c = 0; c < palCount; c++) {
        const dr = r - palette[c * 3];
        const dg = g - palette[c * 3 + 1];
        const db = b - palette[c * 3 + 2];
        const d = dr * dr * 2 + dg * dg * 4 + db * db;
        if (d < bestDist) {
          bestDist = d;
          bestIdx = c;
          if (d === 0) break;
        }
      }
      mapped = bestIdx;
      lut[key] = mapped;
    }
    indices[i] = mapped;
  }

  return {palette, indices};
}

function lzwEncodeGif(indices: Uint8Array, minCodeSize = 8): Uint8Array {
  const clearCode = 1 << minCodeSize; // 256
  const eoiCode = clearCode + 1; // 257

  const outBytes: number[] = [];
  let bitBuf = 0;
  let bitCount = 0;
  let currentSubBlock: number[] = [];

  const flushSubBlock = () => {
    if (currentSubBlock.length === 0) return;
    outBytes.push(currentSubBlock.length);
    for (let i = 0; i < currentSubBlock.length; i++) {
      outBytes.push(currentSubBlock[i]);
    }
    currentSubBlock = [];
  };

  const writeByte = (b: number) => {
    currentSubBlock.push(b & 0xff);
    if (currentSubBlock.length === 255) {
      flushSubBlock();
    }
  };

  const writeBits = (code: number, bits: number) => {
    bitBuf |= code << bitCount;
    bitCount += bits;
    while (bitCount >= 8) {
      writeByte(bitBuf & 0xff);
      bitBuf >>>= 8;
      bitCount -= 8;
    }
  };

  let codeSize = minCodeSize + 1; // 9
  let nextCode = eoiCode + 1; // 258
  // Flat hash table for speed (size 8192)
  const TABLE_SIZE = 8192;
  const keys = new Int32Array(TABLE_SIZE).fill(-1);
  const vals = new Int16Array(TABLE_SIZE);

  const resetTable = () => {
    keys.fill(-1);
    codeSize = minCodeSize + 1;
    nextCode = eoiCode + 1;
  };

  writeBits(clearCode, codeSize);

  if (indices.length === 0) {
    writeBits(eoiCode, codeSize);
    if (bitCount > 0) writeByte(bitBuf & 0xff);
    flushSubBlock();
    outBytes.push(0); // block terminator
    return new Uint8Array(outBytes);
  }

  let prefix = indices[0];
  for (let i = 1; i < indices.length; i++) {
    const suffix = indices[i];
    const key = (prefix << 8) | suffix;
    let hash = ((key * 2654435761) >>> 19) & (TABLE_SIZE - 1);
    while (keys[hash] !== -1 && keys[hash] !== key) {
      hash = (hash + 1) & (TABLE_SIZE - 1);
    }

    if (keys[hash] === key) {
      prefix = vals[hash];
    } else {
      writeBits(prefix, codeSize);
      if (nextCode < 4096) {
        keys[hash] = key;
        vals[hash] = nextCode++;
        if (nextCode > 1 << codeSize && codeSize < 12) {
          codeSize++;
        }
      } else {
        writeBits(clearCode, codeSize);
        resetTable();
      }
      prefix = suffix;
    }
  }

  writeBits(prefix, codeSize);
  writeBits(eoiCode, codeSize);
  if (bitCount > 0) {
    writeByte(bitBuf & 0xff);
  }
  flushSubBlock();
  outBytes.push(0); // GIF Data Sub-block terminator

  return new Uint8Array(outBytes);
}

export interface GifEncodeOptions {
  loop?: boolean;
  frameDurationsMs?: number[];
  onProgress?: (pct: number) => void;
}

/**
 * Encodes an array of RGBA ImageData frames into an animated GIF89a Uint8Array.
 */
export async function encodeAnimatedGif(
  frames: ImageData[],
  fps: number,
  options?: GifEncodeOptions
): Promise<Uint8Array> {
  if (frames.length === 0) {
    return new Uint8Array(0);
  }

  const width = frames[0].width;
  const height = frames[0].height;
  const loop = options?.loop ?? true;
  const defaultDelayCs = Math.max(2, Math.round(100 / Math.max(1, fps)));
  const frameDurationsMs = options?.frameDurationsMs;

  const chunks: Uint8Array[] = [];
  const pushBytes = (bytes: number[] | Uint8Array) => {
    chunks.push(bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes));
  };
  const pushAscii = (str: string) => {
    const arr = new Uint8Array(str.length);
    for (let i = 0; i < str.length; i++) arr[i] = str.charCodeAt(i);
    chunks.push(arr);
  };

  // GIF89a Header
  pushAscii('GIF89a');

  // Logical Screen Descriptor (Global Color Table flag = 0; each frame supplies an optimized 256-color Local Color Table)
  pushBytes([
    width & 0xff,
    (width >> 8) & 0xff,
    height & 0xff,
    (height >> 8) & 0xff,
    0x70, // GCT=0, Color Res = 7 (8-bit), Sort = 0, GCT size = 0
    0x00, // background color index
    0x00, // pixel aspect ratio
  ]);

  // NETSCAPE2.0 Application Extension for looping flipbooks
  if (loop) {
    pushBytes([
      0x21, // Extension Introducer
      0xff, // Application Extension Label
      0x0b, // Block Size = 11
    ]);
    pushAscii('NETSCAPE2.0');
    pushBytes([
      0x03, // Sub-block data size
      0x01, // Sub-block ID = 1
      0x00,
      0x00, // Loop forever (0 = infinite)
      0x00, // Block terminator
    ]);
  }

  for (let i = 0; i < frames.length; i++) {
    const frame = frames[i];
    const delayCs = frameDurationsMs
      ? Math.max(2, Math.round((frameDurationsMs[i] ?? defaultDelayCs * 10) / 10))
      : defaultDelayCs;

    const {palette, indices} = quantizeFrameMedianCut(
      frame.data,
      width,
      height
    );
    const lzw = lzwEncodeGif(indices, 8);

    // Graphic Control Extension
    pushBytes([
      0x21, // Extension Introducer
      0xf9, // Graphic Control Label
      0x04, // Block Size
      0x04, // Disposal method = 1 (do not dispose), no transparency
      delayCs & 0xff,
      (delayCs >> 8) & 0xff,
      0x00, // Transparent color index
      0x00, // Block terminator
    ]);

    // Image Descriptor with Local Color Table (256 colors: 0x87)
    pushBytes([
      0x2c, // Image Separator
      0x00,
      0x00, // Left
      0x00,
      0x00, // Top
      width & 0xff,
      (width >> 8) & 0xff,
      height & 0xff,
      (height >> 8) & 0xff,
      0x87, // Local Color Table flag=1, Interlace=0, Sort=0, LCT size=7 (2^(7+1)=256)
    ]);

    // 256 * 3-byte Local Color Table
    pushBytes(palette);

    // LZW Minimum Code Size = 8
    pushBytes([0x08]);
    pushBytes(lzw);

    options?.onProgress?.(Math.round(((i + 1) / frames.length) * 100));
    if (i % 2 === 0) {
      await new Promise((r) => setTimeout(r, 0));
    }
  }

  // GIF Trailer
  pushBytes([0x3b]);

  let totalLen = 0;
  for (const c of chunks) totalLen += c.length;
  const result = new Uint8Array(totalLen);
  let offset = 0;
  for (const c of chunks) {
    result.set(c, offset);
    offset += c.length;
  }
  return result;
}
