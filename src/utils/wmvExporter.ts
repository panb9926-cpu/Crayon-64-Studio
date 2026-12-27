/**
 * Pure-TypeScript Microsoft ASF / WMV (.wmv) binary encoder tuned for
 * Xbox 360 playback (WMV7 / WMV1 video + WMAv2 audio).
 *
 * Replaces the previous MJPG + raw PCM payloads (which triggered Xbox 360
 * error 80-C00DF242 "unsupported codec") with native Windows Media streams:
 *  - Video: Windows Media Video 7 ('WMV1', YUV420p I-frames, qscale = 4)
 *  - Audio: Windows Media Audio 2 (0x0161, 22050 Hz mono, 32 kbps CBR)
 *           with ASF_Audio_Spread error correction (omitted when silent/disabled)
 *  - Container: ASF Header (File Properties, Content Description, Header
 *               Extension, Extended Content Description / AspectRatio 1:1,
 *               Stream Properties, Codec List), Data Object (4096-byte fixed
 *               packets, replicated data headers, 100-ns timing), Simple Index
 */

const ASF_PACKET_SIZE = 4096;
const ASF_GUID_HEADER = '75B22630-668E-11CF-A6D9-00AA0062CE6C';
const ASF_GUID_FILE_PROPERTIES = '8CABDCA1-A947-11CF-8EE4-00C00C205365';
const ASF_GUID_CONTENT_DESCRIPTION = '75B22633-668E-11CF-A6D9-00AA0062CE6C';
const ASF_GUID_EXTENDED_CONTENT_DESCRIPTION = 'D2D0A440-E307-11D2-97F0-00A0C95EA850';
const ASF_GUID_HEADER_EXTENSION = '5FBF03B5-A92E-11CF-8EE3-00C00C205365';
const ASF_GUID_HEADER_EXTENSION_RESERVED1 = 'ABD3D211-A9BA-11CF-8EE6-00C00C205365';
const ASF_GUID_STREAM_PROPERTIES = 'B7DC0791-A9B7-11CF-8EE6-00C00C205365';
const ASF_GUID_CODEC_LIST = '86D15240-311D-11D0-A3A4-00A0C90348F6';
const ASF_GUID_CODEC_LIST_RESERVED = '86D15241-311D-11D0-A3A4-00A0C90348F6';
const ASF_GUID_VIDEO_MEDIA = 'BC19EFC0-5B4D-11CF-A8FD-00805F5C442B';
const ASF_GUID_AUDIO_MEDIA = 'F8699E40-5B4D-11CF-A8FD-00805F5C442B';
const ASF_GUID_NO_ERROR_CORRECTION = '20FB5700-5B55-11CF-A8FD-00805F5C442B';
const ASF_GUID_AUDIO_SPREAD = 'BFC3CD50-618F-11CF-8BB2-00AA00B4E220';
const ASF_GUID_DATA = '75B22636-668E-11CF-A6D9-00AA0062CE6C';
const ASF_GUID_SIMPLE_INDEX = '33000890-E5B1-11CF-89F4-00A0C90349CB';

// Fixed single-payload packet header overhead:
//   ECC (3) + LengthTypeFlags (1) + PropertyFlags (1) + PaddingLen uint16 (2) +
//   SendTime uint32 (4) + Duration uint16 (2) +
//   Payload: StreamNum (1) + MediaObjNum (1) + OffsetIntoObj uint32 (4) +
//   ReplicatedDataLen (1) + MediaObjSize uint32 (4) + PresentationTime uint32 (4)
//   Total = 28 bytes
const SINGLE_PAYLOAD_HEADER_BYTES = 28;
const MAX_PAYLOAD_BYTES = ASF_PACKET_SIZE - SINGLE_PAYLOAD_HEADER_BYTES;

// ---------------------------------------------------------------------------
// Fast bit writer (MSB-first)
// ---------------------------------------------------------------------------
class BitWriter {
  private buf: number[] = [];
  private acc = 0;
  private bitsInAcc = 0;

  writeBits(val: number, len: number): void {
    let v = val >>> 0;
    for (let i = len - 1; i >= 0; i--) {
      this.acc = (this.acc << 1) | ((v >>> i) & 1);
      this.bitsInAcc++;
      if (this.bitsInAcc === 8) {
        this.buf.push(this.acc);
        this.acc = 0;
        this.bitsInAcc = 0;
      }
    }
  }

  writeBitString(s: string): void {
    for (let i = 0; i < s.length; i++) {
      this.acc = (this.acc << 1) | (s.charCodeAt(i) === 49 ? 1 : 0);
      this.bitsInAcc++;
      if (this.bitsInAcc === 8) {
        this.buf.push(this.acc);
        this.acc = 0;
        this.bitsInAcc = 0;
      }
    }
  }

  get bitLength(): number {
    return this.buf.length * 8 + this.bitsInAcc;
  }

  finish(padByte?: number, exactBytes?: number): Uint8Array {
    if (this.bitsInAcc > 0) {
      this.buf.push((this.acc << (8 - this.bitsInAcc)) & 0xff);
      this.acc = 0;
      this.bitsInAcc = 0;
    }
    if (exactBytes !== undefined) {
      const fill = padByte ?? 0;
      while (this.buf.length < exactBytes) this.buf.push(fill);
      if (this.buf.length > exactBytes) this.buf.length = exactBytes;
    }
    return Uint8Array.from(this.buf);
  }
}

function precomputeCode(s: string): { code: number; len: number } {
  let code = 0;
  for (let i = 0; i < s.length; i++) {
    code = (code << 1) | (s.charCodeAt(i) === 49 ? 1 : 0);
  }
  return { code, len: s.length };
}

// ---------------------------------------------------------------------------
// WMV1 (Windows Media Video 7) pure-TypeScript I-frame encoder
// ---------------------------------------------------------------------------

export type WmvVideoCodec = 'wmv1' | 'wmv2';

// Intra picture header (qscale = 4, 35 bits)
const WMV1_INTRA_HDR_BITS = '00001001011100001000110000111010111';
// WMV2 (Windows Media Video 8) intra picture header (qscale = 4, 18 bits)
const WMV2_INTRA_HDR_BITS = '000000000010000001';
// WMV2 ASF BITMAPINFOHEADER extradata (4 bytes)
const WMV2_EXTRADATA = new Uint8Array([0x50, 0xc3, 0xb4, 0x80]);

// All 64 intra CBP VLC codes (bit 5=Y0, bit 4=Y1, bit 3=Y2, bit 2=Y3, bit 1=U, bit 0=V)
const WMV1_CBP_STR: readonly string[] = [
  '1', '010111', '01001', '00101', '00110', '001000111', '0100000', '0010000',
  '000010', '011101100', '01110111', '00000000', '00010', '001111100', '0111010', '0011101',
  '000001', '0101101000', '01000110', '00111111', '00011', '010110111', '0101100', '0010011',
  '0100010', '00111000101', '0100011110', '010000111', '011110', '0011100010010', '010110101', '01000010',
  '010101', '0111011011', '000000010', '001000110', '00001101', '0011100010011', '0111011010', '0101101001',
  '010100', '01000111111', '001111101', '000011000', '0000111', '00111000111', '010000110', '000011001',
  '011111', '01000111110', '00111001', '010001110', '0000001', '00111000110', '010110110', '001000101',
  '0010010', '001110001000', '001000100', '001110000', '0110', '000000011', '0011110', '011100',
];
const WMV1_CBP = WMV1_CBP_STR.map(precomputeCode);

const WMV1_DC_LUM = [
  '10', '11', '011', '0010', '0101', '00001', '00011', '01000',
  '000000', '000101', '001101', '001111', '010011', '0001000', '0011000', '0011100',
  '0100100', '00000100', '00000110', '00010010', '00110010', '00111011', '01001010', '01001011',
  '000001011', '000100110', '000100111', '001100110', '001110100', '001110101', '0000010100', '0000011100',
  '0000011111',
].map(precomputeCode);

const WMV1_DC_CHR = [
  '00', '01', '100', '111', '1011', '1101', '10101', '101000',
  '110000', '110010', '1010010', '1100010', '1100110', '10100110', '11000110', '11001111',
  '101001111', '110001110', '110011100', '1010011101', '1100111010', '10100111000', '11000111100', '11000111110',
  '11000111111', '11001110110', '101001110011', '110001111010', '110011101111', '1010011100101', '1100111011101', '10100111001000',
  '10100111001001',
].map(precomputeCode);

const WMV1_DC_Y_ESC = precomputeCode('00000111100110100101100111'); // 26 bits
const WMV1_DC_C_ESC = precomputeCode('1100011110110010010001111');  // 25 bits
const WMV1_AC_ESC3_Y = precomputeCode('000001100');                 // 9 bits
const WMV1_AC_ESC3_C = precomputeCode('10110100100');               // 11 bits
const WMV2_AC_ESC3_Y = precomputeCode('001011000');                 // 9 bits
const WMV2_AC_ESC3_C = precomputeCode('00000110100');               // 11 bits

// WMV1 alternate scan table (64 unique indices)
const WMV1_SCAN = new Uint8Array([
  0, 8, 1, 2, 9, 16, 24, 17, 10, 3, 4, 11, 18, 25, 32, 40,
  33, 48, 26, 19, 12, 5, 6, 13, 20, 27, 34, 41, 56, 49, 57, 42,
  35, 28, 21, 14, 7, 15, 22, 29, 36, 43, 50, 58, 51, 59, 44, 37,
  30, 23, 31, 38, 45, 52, 60, 53, 61, 46, 39, 47, 54, 62, 55, 63,
]);

// Precomputed 8x8 orthonormal DCT cosine table
const DCT_COS = new Float64Array(64);
for (let k = 0; k < 8; k++) {
  const alpha = k === 0 ? Math.SQRT1_2 * 0.5 : 0.5;
  for (let n = 0; n < 8; n++) {
    DCT_COS[k * 8 + n] = alpha * Math.cos(((2 * n + 1) * k * Math.PI) / 16);
  }
}

const dctTmp = new Float64Array(64);
const dctOut = new Float64Array(64);

function forwardDct8x8(block: Float64Array): Float64Array {
  for (let r = 0; r < 8; r++) {
    const rOff = r * 8;
    for (let k = 0; k < 8; k++) {
      const kOff = k * 8;
      let s = 0;
      for (let n = 0; n < 8; n++) {
        s += block[rOff + n] * DCT_COS[kOff + n];
      }
      dctTmp[rOff + k] = s;
    }
  }
  for (let c = 0; c < 8; c++) {
    for (let k = 0; k < 8; k++) {
      const kOff = k * 8;
      let s = 0;
      for (let n = 0; n < 8; n++) {
        s += dctTmp[n * 8 + c] * DCT_COS[kOff + n];
      }
      dctOut[kOff + c] = s;
    }
  }
  return dctOut;
}

function writeWmv1Dc(bw: BitWriter, diff: number, isChroma: boolean): void {
  if (diff === 0) {
    const entry = isChroma ? WMV1_DC_CHR[0] : WMV1_DC_LUM[0];
    bw.writeBits(entry.code, entry.len);
    return;
  }
  const sign = diff > 0 ? 0 : 1;
  const ad = Math.min(255, Math.abs(diff));
  if (ad <= 32) {
    const entry = isChroma ? WMV1_DC_CHR[ad] : WMV1_DC_LUM[ad];
    bw.writeBits(entry.code, entry.len);
    bw.writeBits(sign, 1);
  } else {
    const esc = isChroma ? WMV1_DC_C_ESC : WMV1_DC_Y_ESC;
    bw.writeBits(esc.code, esc.len);
    bw.writeBits(ad, 8);
    bw.writeBits(sign, 1);
  }
}

function rgbaToYuv420Padded(
  img: ImageData,
  encW: number,
  encH: number
): { y: Uint8Array; u: Uint8Array; v: Uint8Array } {
  const srcW = img.width;
  const srcH = img.height;
  const data = img.data;
  const yPlane = new Uint8Array(encW * encH);
  const uvW = encW >> 1;
  const uvH = encH >> 1;
  const uPlane = new Uint8Array(uvW * uvH);
  const vPlane = new Uint8Array(uvW * uvH);

  for (let py = 0; py < encH; py++) {
    const sy = py < srcH ? py : srcH - 1;
    const srcRow = sy * srcW * 4;
    const dstRow = py * encW;
    for (let px = 0; px < encW; px++) {
      const sx = px < srcW ? px : srcW - 1;
      const i = srcRow + sx * 4;
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      const yVal = Math.round(16 + 0.256788 * r + 0.504129 * g + 0.097906 * b);
      yPlane[dstRow + px] = yVal < 16 ? 16 : yVal > 235 ? 235 : yVal;
    }
  }

  for (let uy = 0; uy < uvH; uy++) {
    const sy0 = uy * 2 < srcH ? uy * 2 : srcH - 1;
    const sy1 = uy * 2 + 1 < srcH ? uy * 2 + 1 : srcH - 1;
    for (let ux = 0; ux < uvW; ux++) {
      const sx0 = ux * 2 < srcW ? ux * 2 : srcW - 1;
      const sx1 = ux * 2 + 1 < srcW ? ux * 2 + 1 : srcW - 1;
      const i00 = (sy0 * srcW + sx0) * 4;
      const i01 = (sy0 * srcW + sx1) * 4;
      const i10 = (sy1 * srcW + sx0) * 4;
      const i11 = (sy1 * srcW + sx1) * 4;
      const r = (data[i00] + data[i01] + data[i10] + data[i11]) * 0.25;
      const g = (data[i00 + 1] + data[i01 + 1] + data[i10 + 1] + data[i11 + 1]) * 0.25;
      const b = (data[i00 + 2] + data[i01 + 2] + data[i10 + 2] + data[i11 + 2]) * 0.25;
      const uVal = Math.round(128 - 0.148223 * r - 0.290993 * g + 0.439216 * b);
      const vVal = Math.round(128 + 0.439216 * r - 0.367788 * g - 0.071427 * b);
      const dst = uy * uvW + ux;
      uPlane[dst] = uVal < 16 ? 16 : uVal > 240 ? 240 : uVal;
      vPlane[dst] = vVal < 16 ? 16 : vVal > 240 ? 240 : vVal;
    }
  }

  return { y: yPlane, u: uPlane, v: vPlane };
}

function encodeWmv1IFrame(
  img: ImageData,
  encW: number,
  encH: number,
  acDeadzone: number,
  codec: WmvVideoCodec = 'wmv1'
): Uint8Array {
  const { y, u, v } = rgbaToYuv420Padded(img, encW, encH);
  const mbW = encW >> 4;
  const mbH = encH >> 4;
  const cwY = mbW * 2 + 1;
  const chY = mbH * 2 + 1;
  const cwC = mbW + 1;
  const chC = mbH + 1;
  const uvW = encW >> 1;

  const dcY = new Int16Array(cwY * chY).fill(128);
  const dcU = new Int16Array(cwC * chC).fill(128);
  const dcV = new Int16Array(cwC * chC).fill(128);
  const cbY = new Uint8Array(cwY * chY);

  const blockBuf = new Float64Array(64);
  const blkDc = new Int16Array(6);
  const blkHas = new Uint8Array(6);
  const blkAcRun: number[][] = [[], [], [], [], [], []];
  const blkAcLvl: number[][] = [[], [], [], [], [], []];

  const bw = new BitWriter();
  bw.writeBitString(codec === 'wmv2' ? WMV2_INTRA_HDR_BITS : WMV1_INTRA_HDR_BITS);
  let firstEsc = true;

  for (let my = 0; my < mbH; my++) {
    for (let mx = 0; mx < mbW; mx++) {
      // Transform & quantize all 6 blocks (Y0, Y1, Y2, Y3, U, V)
      for (let bi = 0; bi < 6; bi++) {
        if (bi < 4) {
          const x0 = mx * 16 + (bi & 1) * 8;
          const y0 = my * 16 + (bi >> 1) * 8;
          for (let ry = 0; ry < 8; ry++) {
            const srcRow = (y0 + ry) * encW + x0;
            const dstRow = ry * 8;
            for (let rx = 0; rx < 8; rx++) {
              blockBuf[dstRow + rx] = y[srcRow + rx];
            }
          }
        } else {
          const plane = bi === 4 ? u : v;
          const x0 = mx * 8;
          const y0 = my * 8;
          for (let ry = 0; ry < 8; ry++) {
            const srcRow = (y0 + ry) * uvW + x0;
            const dstRow = ry * 8;
            for (let rx = 0; rx < 8; rx++) {
              blockBuf[dstRow + rx] = plane[srcRow + rx];
            }
          }
        }

        const coef = forwardDct8x8(blockBuf);
        const qdc = Math.max(0, Math.min(255, Math.round(coef[0] / 8)));
        blkDc[bi] = qdc;

        const runs = blkAcRun[bi];
        const lvls = blkAcLvl[bi];
        runs.length = 0;
        lvls.length = 0;
        let run = 0;
        for (let si = 1; si < 64; si++) {
          const cval = coef[WMV1_SCAN[si]];
          const acval = Math.abs(cval);
          if (acval < acDeadzone) {
            run++;
          } else {
            const mag = Math.max(1, Math.min(255, Math.round((acval - 2) / 8)));
            runs.push(run);
            lvls.push(cval < 0 ? -mag : mag);
            run = 0;
          }
        }
        blkHas[bi] = runs.length > 0 ? 1 : 0;
      }

      // Predict Y0..Y3 CBP bits using exact WMV1 coded_block_pred rule
      const bx0 = mx * 2 + 1;
      const by0 = my * 2 + 1;
      const L0 = cbY[by0 * cwY + (bx0 - 1)];
      const L1 = cbY[(by0 + 1) * cwY + (bx0 - 1)];
      const TL = cbY[(by0 - 1) * cwY + (bx0 - 1)];
      const T0 = cbY[(by0 - 1) * cwY + bx0];
      const T1 = cbY[(by0 - 1) * cwY + (bx0 + 1)];
      const h0 = blkHas[0];
      const h1 = blkHas[1];
      const h2 = blkHas[2];
      const h3 = blkHas[3];

      const p0 = TL === T0 ? L0 : T0;
      const p1 = T0 === T1 ? p0 : h0 ^ p0 ^ T1;
      const p2 = L0 === L1 ? p0 : h0 ^ p0 ^ L1;
      let p3: number;
      if (p0 === p1 && p1 === p2) {
        p3 = p0;
      } else if (p0 === p1) {
        p3 = p2 ^ h0 ^ h1;
      } else if (p0 === p2) {
        p3 = p1 ^ h0 ^ h2;
      } else {
        p3 = p2 ^ h1 ^ h2;
      }

      cbY[by0 * cwY + bx0] = h0;
      cbY[by0 * cwY + bx0 + 1] = h1;
      cbY[(by0 + 1) * cwY + bx0] = h2;
      cbY[(by0 + 1) * cwY + bx0 + 1] = h3;

      const cbp =
        ((h0 ^ p0) << 5) |
        ((h1 ^ p1) << 4) |
        ((h2 ^ p2) << 3) |
        ((h3 ^ p3) << 2) |
        (blkHas[4] << 1) |
        blkHas[5];

      const cbpCode = WMV1_CBP[cbp];
      bw.writeBits(cbpCode.code, cbpCode.len);
      bw.writeBits(0, 1); // ac_pred = 0

      // Emit DC diffs and AC coefficients for all 6 blocks
      for (let bi = 0; bi < 6; bi++) {
        let isChroma = false;
        if (bi < 4) {
          const bx = bx0 + (bi & 1);
          const by = by0 + (bi >> 1);
          const a = dcY[by * cwY + bx - 1];
          const b = dcY[(by - 1) * cwY + bx - 1];
          const c = dcY[(by - 1) * cwY + bx];
          const pred = Math.abs(a - b) < Math.abs(b - c) ? c : a;
          dcY[by * cwY + bx] = blkDc[bi];
          writeWmv1Dc(bw, blkDc[bi] - pred, false);
        } else {
          isChroma = true;
          const arr = bi === 4 ? dcU : dcV;
          const cx = mx + 1;
          const cy = my + 1;
          const a = arr[cy * cwC + cx - 1];
          const b = arr[(cy - 1) * cwC + cx - 1];
          const c = arr[(cy - 1) * cwC + cx];
          const pred = Math.abs(a - b) < Math.abs(b - c) ? c : a;
          arr[cy * cwC + cx] = blkDc[bi];
          writeWmv1Dc(bw, blkDc[bi] - pred, true);
        }

        const runs = blkAcRun[bi];
        const lvls = blkAcLvl[bi];
        const esc =
          codec === 'wmv2'
            ? isChroma
              ? WMV2_AC_ESC3_C
              : WMV2_AC_ESC3_Y
            : isChroma
              ? WMV1_AC_ESC3_C
              : WMV1_AC_ESC3_Y;
        const count = runs.length;
        for (let ai = 0; ai < count; ai++) {
          const lvl = lvls[ai];
          bw.writeBits(esc.code, esc.len);
          bw.writeBits(ai === count - 1 ? 1 : 0, 1);
          if (firstEsc) {
            bw.writeBits(0b000011, 6);
            firstEsc = false;
          }
          bw.writeBits(runs[ai], 6);
          bw.writeBits(lvl > 0 ? 0 : 1, 1);
          bw.writeBits(Math.abs(lvl), 8);
        }
      }
    }
  }

  return bw.finish();
}

// ---------------------------------------------------------------------------
// WMAv2 (Windows Media Audio 2, 0x0161) pure-TypeScript MDCT audio encoder
//   22050 Hz, mono, 32 kbps CBR, blockAlign = 185 bytes, frameLen = 1024
//   extradata (10 bytes): 00 00 00 00 01 00 00 00 00 00 (use_exp_vlc = 1)
// ---------------------------------------------------------------------------

const WMA_SAMPLE_RATE = 22050;
const WMA_BITRATE = 32000;
const WMA_BLOCK_ALIGN = 185;
const WMA_FRAME_LEN = 1024;
const WMA_WINDOW_LEN = 2048;
const WMA_COEFS_END = 932;
const WMA_MAX_BITS = WMA_BLOCK_ALIGN * 8;
const WMA_ESC_CODE = precomputeCode('111100000001'); // 12 bits
const WMA_EOB_CODE = precomputeCode('011110');       // 6 bits
const WMA_EXP_FLAT = '1111111101000000000000000000000000'; // 34 bits (25 flat bands)
const WMA_HEADER_AND_EOB_BITS = 1 + 7 + WMA_EXP_FLAT.length + WMA_EOB_CODE.len; // 48 bits
const WMA_MAX_COEFS_PER_FRAME = Math.floor(
  (WMA_MAX_BITS - WMA_HEADER_AND_EOB_BITS) / (WMA_ESC_CODE.len + 9 + 10 + 1)
); // 44 top MDCT bins per frame

const WMA_SINE_WINDOW = new Float64Array(WMA_WINDOW_LEN);
for (let n = 0; n < WMA_WINDOW_LEN; n++) {
  WMA_SINE_WINDOW[n] = Math.sin((Math.PI * (n + 0.5)) / WMA_WINDOW_LEN);
}

// Precomputed 512-pt FFT twiddle tables for fast O(N log N) forward MDCT
const MDCT_FFT_N = WMA_FRAME_LEN >> 1; // 512
const MDCT_TWIDDLE_RE = new Float64Array(MDCT_FFT_N);
const MDCT_TWIDDLE_IM = new Float64Array(MDCT_FFT_N);
for (let n = 0; n < MDCT_FFT_N; n++) {
  const angle = (-Math.PI * (2 * n + 0.5)) / WMA_WINDOW_LEN;
  MDCT_TWIDDLE_RE[n] = Math.cos(angle);
  MDCT_TWIDDLE_IM[n] = Math.sin(angle);
}

const mdctBitRev = new Uint16Array(MDCT_FFT_N);
for (let i = 0; i < MDCT_FFT_N; i++) {
  let x = i;
  let r = 0;
  for (let b = 0; b < 9; b++) {
    r = (r << 1) | (x & 1);
    x >>= 1;
  }
  mdctBitRev[i] = r;
}

const mdctFolded = new Float64Array(WMA_FRAME_LEN);
const mdctRe = new Float64Array(MDCT_FFT_N);
const mdctIm = new Float64Array(MDCT_FFT_N);

function computeWmaMdct1024(windowed: Float64Array, out: Float64Array): void {
  const N = WMA_FRAME_LEN;
  const N4 = N >> 1; // 512
  // TDAC folding matching standard cosine MDCT
  for (let n = 0; n < N4; n++) {
    mdctFolded[n] = -windowed[n + 3 * N4] - windowed[3 * N4 - 1 - n];
  }
  for (let n = N4; n < N; n++) {
    mdctFolded[n] = windowed[n - N4] - windowed[3 * N4 - 1 - n];
  }
  // Pre-twiddle + bit-reversal permutation into 512-pt complex FFT
  for (let n = 0; n < N4; n++) {
    const a = mdctFolded[2 * n];
    const b = mdctFolded[N - 1 - 2 * n];
    const tr = MDCT_TWIDDLE_RE[n];
    const ti = MDCT_TWIDDLE_IM[n];
    const idx = mdctBitRev[n];
    mdctRe[idx] = a * tr - b * ti;
    mdctIm[idx] = a * ti + b * tr;
  }
  // Iterative radix-2 Cooley-Tukey FFT
  for (let size = 2; size <= N4; size <<= 1) {
    const half = size >> 1;
    const step = (-2 * Math.PI) / size;
    const wStepRe = Math.cos(step);
    const wStepIm = Math.sin(step);
    for (let start = 0; start < N4; start += size) {
      let wRe = 1;
      let wIm = 0;
      for (let k = 0; k < half; k++) {
        const i = start + k;
        const j = i + half;
        const rj = mdctRe[j];
        const ij = mdctIm[j];
        const tRe = rj * wRe - ij * wIm;
        const tIm = rj * wIm + ij * wRe;
        mdctRe[j] = mdctRe[i] - tRe;
        mdctIm[j] = mdctIm[i] - tIm;
        mdctRe[i] += tRe;
        mdctIm[i] += tIm;
        const nextWRe = wRe * wStepRe - wIm * wStepIm;
        wIm = wRe * wStepIm + wIm * wStepRe;
        wRe = nextWRe;
      }
    }
  }
  // Post-twiddle into 1024 MDCT bins
  for (let k = 0; k < N4; k++) {
    const tr = MDCT_TWIDDLE_RE[k];
    const ti = MDCT_TWIDDLE_IM[k];
    const zr = mdctRe[k];
    const zi = mdctIm[k];
    out[2 * k] = zr * tr - zi * ti;
    out[N - 1 - 2 * k] = -(zr * ti + zi * tr);
  }
}

function resampleMonoLinear(src: Float32Array, srcRate: number, dstRate: number): Float32Array {
  if (srcRate === dstRate || src.length === 0) return src;
  const ratio = srcRate / dstRate;
  const dstLen = Math.max(1, Math.round(src.length / ratio));
  const out = new Float32Array(dstLen);
  for (let i = 0; i < dstLen; i++) {
    const pos = i * ratio;
    const i0 = Math.floor(pos);
    const i1 = i0 + 1 < src.length ? i0 + 1 : i0;
    const frac = pos - i0;
    out[i] = src[i0] * (1 - frac) + src[i1] * frac;
  }
  return out;
}

function encodeWmaV2Packets(pcmInput: Float32Array, inputRate: number): Uint8Array[] {
  const pcm = resampleMonoLinear(pcmInput, inputRate, WMA_SAMPLE_RATE);
  const numFrames = Math.ceil(pcm.length / WMA_FRAME_LEN);
  if (numFrames === 0) return [];

  const packets: Uint8Array[] = [];
  const winBuf = new Float64Array(WMA_WINDOW_LEN);
  const spec = new Float64Array(WMA_FRAME_LEN);
  const indices: number[] = new Array(WMA_COEFS_END);
  for (let i = 0; i < WMA_COEFS_END; i++) indices[i] = i;

  // Empirically calibrated from FFmpeg WMAv2 decoder:
  //   At gain = 90, quantized level = 10 produces s16le peak = 693 (0.02115 full scale).
  //   MDCT of a unit cosine yields X[k] ~= 512, so step(gain) ~= 1.0828 * 10^((gain - 90) / 20).
  const baseStepAt90 = 1.0828;

  for (let f = 0; f < numFrames; f++) {
    const startSample = f * WMA_FRAME_LEN - (WMA_FRAME_LEN >> 1);
    for (let n = 0; n < WMA_WINDOW_LEN; n++) {
      const idx = startSample + n;
      const sample = idx >= 0 && idx < pcm.length ? Math.max(-1, Math.min(1, pcm[idx])) : 0;
      winBuf[n] = sample * WMA_SINE_WINDOW[n];
    }

    computeWmaMdct1024(winBuf, spec);

    // Find peak spectral bin below WMA_COEFS_END
    let maxMag = 0;
    for (let k = 0; k < WMA_COEFS_END; k++) {
      const m = Math.abs(spec[k]);
      if (m > maxMag) maxMag = m;
    }

    // Pure silence frame (channel_coded = 0)
    if (maxMag < 0.05) {
      const silent = new Uint8Array(WMA_BLOCK_ALIGN);
      silent.fill(0x4e);
      silent[0] = 0x00;
      packets.push(silent);
      continue;
    }

    // Select gain (0..126) so peak quantized level lands cleanly around ~380 (fits in 1..511)
    const rawGain = 90 + 20 * Math.log10(maxMag / (baseStepAt90 * 380));
    const gain = Math.max(0, Math.min(126, Math.ceil(rawGain)));
    const step = baseStepAt90 * Math.pow(10, (gain - 90) / 20);

    // Keep top energy bins that quantize to >= 1
    const selected: Array<{ k: number; lvl: number; mag: number }> = [];
    for (let k = 0; k < WMA_COEFS_END; k++) {
      const val = spec[k];
      const mag = Math.abs(val);
      const q = Math.min(511, Math.round(mag / step));
      if (q >= 1) {
        selected.push({ k, lvl: val >= 0 ? q : -q, mag });
      }
    }

    if (selected.length === 0) {
      const silent = new Uint8Array(WMA_BLOCK_ALIGN);
      silent.fill(0x4e);
      silent[0] = 0x00;
      packets.push(silent);
      continue;
    }

    if (selected.length > WMA_MAX_COEFS_PER_FRAME) {
      selected.sort((a, b) => b.mag - a.mag);
      selected.length = WMA_MAX_COEFS_PER_FRAME;
    }
    selected.sort((a, b) => a.k - b.k);

    const bw = new BitWriter();
    bw.writeBits(1, 1);    // channel_coded[0] = 1
    bw.writeBits(gain, 7); // total_gain
    bw.writeBitString(WMA_EXP_FLAT);

    let prevK = -1;
    for (let i = 0; i < selected.length; i++) {
      const item = selected[i];
      const run = item.k - prevK - 1;
      const sign = item.lvl >= 0 ? 0 : 1;
      bw.writeBits(WMA_ESC_CODE.code, WMA_ESC_CODE.len);
      bw.writeBits(Math.abs(item.lvl), 9);
      bw.writeBits(run, 10);
      bw.writeBits(sign, 1);
      prevK = item.k;
    }
    bw.writeBits(WMA_EOB_CODE.code, WMA_EOB_CODE.len);
    packets.push(bw.finish(0x4e, WMA_BLOCK_ALIGN));
  }

  return packets;
}

// ---------------------------------------------------------------------------
// ASF Container Helpers
// ---------------------------------------------------------------------------

function guidToBytes(guid: string): Uint8Array {
  const parts = guid.split('-');
  const out = new Uint8Array(16);
  const view = new DataView(out.buffer);
  view.setUint32(0, parseInt(parts[0], 16), true);
  view.setUint16(4, parseInt(parts[1], 16), true);
  view.setUint16(6, parseInt(parts[2], 16), true);
  const tail = parts[3] + parts[4];
  for (let i = 0; i < 8; i++) {
    out[8 + i] = parseInt(tail.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

function encodeUtf16LeNullTerm(str: string): Uint8Array {
  const len = (str.length + 1) * 2;
  const out = new Uint8Array(len);
  const view = new DataView(out.buffer);
  for (let i = 0; i < str.length; i++) {
    view.setUint16(i * 2, str.charCodeAt(i), true);
  }
  view.setUint16(str.length * 2, 0, true);
  return out;
}

function encodeUtf16LeNoNull(str: string): Uint8Array {
  const out = new Uint8Array(str.length * 2);
  const view = new DataView(out.buffer);
  for (let i = 0; i < str.length; i++) {
    view.setUint16(i * 2, str.charCodeAt(i), true);
  }
  return out;
}

function writeUint64LE(view: DataView, offset: number, val: bigint | number): void {
  const bi = typeof val === 'bigint' ? val : BigInt(Math.max(0, Math.round(val)));
  view.setUint32(offset, Number(bi & 0xffffffffn), true);
  view.setUint32(offset + 4, Number((bi >> 32n) & 0xffffffffn), true);
}

function concatBytes(chunks: Uint8Array[]): Uint8Array {
  let total = 0;
  for (const c of chunks) total += c.byteLength;
  const out = new Uint8Array(total);
  let pos = 0;
  for (const c of chunks) {
    out.set(c, pos);
    pos += c.byteLength;
  }
  return out;
}

function unixMsToFileTime(ms: number): bigint {
  return (BigInt(Math.round(ms)) + 11644473600000n) * 10000n;
}

function buildFilePropertiesObject(params: {
  fileId: Uint8Array;
  fileSize: number;
  creationDate: bigint;
  dataPacketsCount: number;
  playDuration100ns: bigint;
  sendDuration100ns: bigint;
  prerollMs: number;
  maxBitrateBps: number;
}): Uint8Array {
  const size = 104;
  const out = new Uint8Array(size);
  const v = new DataView(out.buffer);
  out.set(guidToBytes(ASF_GUID_FILE_PROPERTIES), 0);
  writeUint64LE(v, 16, size);
  out.set(params.fileId, 24);
  writeUint64LE(v, 40, params.fileSize);
  writeUint64LE(v, 48, params.creationDate);
  writeUint64LE(v, 56, params.dataPacketsCount);
  writeUint64LE(v, 64, params.playDuration100ns);
  writeUint64LE(v, 72, params.sendDuration100ns);
  writeUint64LE(v, 80, params.prerollMs);
  v.setUint32(88, 0x02, true); // Seekable flag
  v.setUint32(92, ASF_PACKET_SIZE, true);
  v.setUint32(96, ASF_PACKET_SIZE, true);
  v.setUint32(100, Math.max(64000, Math.round(params.maxBitrateBps)), true);
  return out;
}

function buildHeaderExtensionObject(): Uint8Array {
  const size = 46; // Minimal valid ASF Header Extension Object
  const out = new Uint8Array(size);
  const v = new DataView(out.buffer);
  out.set(guidToBytes(ASF_GUID_HEADER_EXTENSION), 0);
  writeUint64LE(v, 16, size);
  out.set(guidToBytes(ASF_GUID_HEADER_EXTENSION_RESERVED1), 24);
  v.setUint16(40, 6, true); // Reserved Field 2
  v.setUint32(42, 0, true); // Header Extension Data Size
  return out;
}

function buildExtendedContentDescriptionObject(): Uint8Array {
  const makeDwordEntry = (name: string, value: number): Uint8Array => {
    const nBytes = encodeUtf16LeNullTerm(name);
    const out = new Uint8Array(2 + nBytes.byteLength + 2 + 2 + 4);
    const v = new DataView(out.buffer);
    v.setUint16(0, nBytes.byteLength, true);
    out.set(nBytes, 2);
    const p = 2 + nBytes.byteLength;
    v.setUint16(p, 0x0003, true); // DWORD
    v.setUint16(p + 2, 4, true);
    v.setUint32(p + 4, value, true);
    return out;
  };

  const entries = [
    makeDwordEntry('AspectRatioX', 1),
    makeDwordEntry('AspectRatioY', 1),
  ];
  const body = concatBytes(entries);
  const totalSize = 16 + 8 + 2 + body.byteLength;
  const out = new Uint8Array(totalSize);
  const v = new DataView(out.buffer);
  out.set(guidToBytes(ASF_GUID_EXTENDED_CONTENT_DESCRIPTION), 0);
  writeUint64LE(v, 16, totalSize);
  v.setUint16(24, entries.length, true);
  out.set(body, 26);
  return out;
}

function buildContentDescriptionObject(
  title: string,
  author: string,
  description: string
): Uint8Array {
  const tBytes = encodeUtf16LeNullTerm(title);
  const aBytes = encodeUtf16LeNullTerm(author);
  const cBytes = encodeUtf16LeNullTerm('');
  const dBytes = encodeUtf16LeNullTerm(description);
  const rBytes = encodeUtf16LeNullTerm('');
  const totalSize =
    34 +
    tBytes.byteLength +
    aBytes.byteLength +
    cBytes.byteLength +
    dBytes.byteLength +
    rBytes.byteLength;
  const out = new Uint8Array(totalSize);
  const v = new DataView(out.buffer);
  out.set(guidToBytes(ASF_GUID_CONTENT_DESCRIPTION), 0);
  writeUint64LE(v, 16, totalSize);
  v.setUint16(24, tBytes.byteLength, true);
  v.setUint16(26, aBytes.byteLength, true);
  v.setUint16(28, cBytes.byteLength, true);
  v.setUint16(30, dBytes.byteLength, true);
  v.setUint16(32, rBytes.byteLength, true);
  let pos = 34;
  for (const b of [tBytes, aBytes, cBytes, dBytes, rBytes]) {
    out.set(b, pos);
    pos += b.byteLength;
  }
  return out;
}

function buildVideoStreamPropertiesObject(
  width: number,
  height: number,
  streamNumber = 1,
  codec: WmvVideoCodec = 'wmv1'
): Uint8Array {
  const isWmv2 = codec === 'wmv2';
  const extraLen = isWmv2 ? WMV2_EXTRADATA.byteLength : 0;
  const bihSize = 40 + extraLen;
  // ASF_Video_Media type-specific data:
  //   EncodedImageWidth (4) + EncodedImageHeight (4) + ReservedFlags (1=0x02) +
  //   FormatDataSize (2=bihSize) + BITMAPINFOHEADER (40) + optional extradata
  const typeSpecificLen = 11 + bihSize;
  const totalSize = 78 + typeSpecificLen;
  const out = new Uint8Array(totalSize);
  const v = new DataView(out.buffer);
  out.set(guidToBytes(ASF_GUID_STREAM_PROPERTIES), 0);
  writeUint64LE(v, 16, totalSize);
  out.set(guidToBytes(ASF_GUID_VIDEO_MEDIA), 24);
  out.set(guidToBytes(ASF_GUID_NO_ERROR_CORRECTION), 40);
  writeUint64LE(v, 56, 0);
  v.setUint32(64, typeSpecificLen, true);
  v.setUint32(68, 0, true);
  v.setUint16(72, streamNumber & 0x7f, true);
  v.setUint32(74, 0, true);

  const p = 78;
  v.setUint32(p, width, true);
  v.setUint32(p + 4, height, true);
  v.setUint8(p + 8, 0x02);
  v.setUint16(p + 9, bihSize, true);

  const b = p + 11;
  v.setUint32(b, bihSize, true);   // biSize
  v.setInt32(b + 4, width, true);
  v.setInt32(b + 8, height, true);
  v.setUint16(b + 12, 1, true);    // biPlanes
  v.setUint16(b + 14, 24, true);   // biBitCount
  // FourCC 'WMV1' (Windows Media Video 7) or 'WMV2' (Windows Media Video 8)
  out[b + 16] = 0x57; // 'W'
  out[b + 17] = 0x4d; // 'M'
  out[b + 18] = 0x56; // 'V'
  out[b + 19] = isWmv2 ? 0x32 : 0x31; // '2' or '1'
  v.setUint32(b + 20, 0, true);    // biSizeImage (0 for compressed formats)
  v.setInt32(b + 24, 0, true);
  v.setInt32(b + 28, 0, true);
  v.setUint32(b + 32, 0, true);
  v.setUint32(b + 36, 0, true);
  if (isWmv2) {
    out.set(WMV2_EXTRADATA, b + 40);
  }
  return out;
}

function buildAudioStreamPropertiesObject(streamNumber = 2): Uint8Array {
  // WAVEFORMATEX (28 bytes) for WMAv2 (0x0161) mono 22050Hz 32kbps + cbSize=10
  const typeSpecificLen = 28;
  // ASF_Audio_Spread error correction data (8 bytes)
  const errCorrLen = 8;
  const totalSize = 78 + typeSpecificLen + errCorrLen;
  const out = new Uint8Array(totalSize);
  const v = new DataView(out.buffer);
  out.set(guidToBytes(ASF_GUID_STREAM_PROPERTIES), 0);
  writeUint64LE(v, 16, totalSize);
  out.set(guidToBytes(ASF_GUID_AUDIO_MEDIA), 24);
  out.set(guidToBytes(ASF_GUID_AUDIO_SPREAD), 40);
  writeUint64LE(v, 56, 0);
  v.setUint32(64, typeSpecificLen, true);
  v.setUint32(68, errCorrLen, true);
  v.setUint16(72, streamNumber & 0x7f, true);
  v.setUint32(74, 0, true);

  const b = 78;
  v.setUint16(b, 0x0161, true);               // WMAv2
  v.setUint16(b + 2, 1, true);                // Mono
  v.setUint32(b + 4, WMA_SAMPLE_RATE, true);  // 22050 Hz
  v.setUint32(b + 8, WMA_BITRATE / 8, true);  // 4000 B/s
  v.setUint16(b + 12, WMA_BLOCK_ALIGN, true); // 185 bytes
  v.setUint16(b + 14, 16, true);              // Bits per sample
  v.setUint16(b + 16, 10, true);              // cbSize
  // Extradata (10B): samplesPerBlock(4)=0, encodeOpt(2)=0x0001, superBlockAlign(4)=0
  v.setUint32(b + 18, 0, true);
  v.setUint16(b + 22, 0x0001, true);
  v.setUint32(b + 24, 0, true);

  // ASF_Audio_Spread (span=1, virtualPacketLen=185, virtualChunkLen=185, silenceDataLen=1, silence=0)
  const ec = b + typeSpecificLen;
  v.setUint8(ec, 1);
  v.setUint16(ec + 1, WMA_BLOCK_ALIGN, true);
  v.setUint16(ec + 3, WMA_BLOCK_ALIGN, true);
  v.setUint16(ec + 5, 1, true);
  v.setUint8(ec + 7, 0);
  return out;
}

function buildCodecListObject(
  includeAudio: boolean,
  codec: WmvVideoCodec = 'wmv1'
): Uint8Array {
  const buildEntry = (
    codecType: number,
    name: string,
    desc: string,
    info: Uint8Array
  ): Uint8Array => {
    const nBytes = encodeUtf16LeNoNull(name);
    const dBytes = encodeUtf16LeNoNull(desc);
    const nChars = name.length;
    const dChars = desc.length;
    const out = new Uint8Array(
      2 + 2 + nBytes.byteLength + 2 + dBytes.byteLength + 2 + info.byteLength
    );
    const v = new DataView(out.buffer);
    let p = 0;
    v.setUint16(p, codecType, true);
    p += 2;
    v.setUint16(p, nChars, true);
    p += 2;
    out.set(nBytes, p);
    p += nBytes.byteLength;
    v.setUint16(p, dChars, true);
    p += 2;
    out.set(dBytes, p);
    p += dBytes.byteLength;
    v.setUint16(p, info.byteLength, true);
    p += 2;
    out.set(info, p);
    return out;
  };

  const isWmv2 = codec === 'wmv2';
  const entries: Uint8Array[] = [
    buildEntry(
      0x0001,
      isWmv2 ? 'Windows Media Video V8' : 'Windows Media Video V7',
      isWmv2 ? 'WMV2' : 'WMV1',
      new Uint8Array([0x57, 0x4d, 0x56, isWmv2 ? 0x32 : 0x31])
    ),
  ];
  if (includeAudio) {
    entries.push(
      buildEntry(
        0x0002,
        'Windows Media Audio 9',
        '32 kbps, 22 kHz, mono 1-pass CBR',
        new Uint8Array([0x61, 0x01])
      )
    );
  }

  const body = concatBytes(entries);
  const totalSize = 16 + 8 + 16 + 4 + body.byteLength;
  const out = new Uint8Array(totalSize);
  const v = new DataView(out.buffer);
  out.set(guidToBytes(ASF_GUID_CODEC_LIST), 0);
  writeUint64LE(v, 16, totalSize);
  out.set(guidToBytes(ASF_GUID_CODEC_LIST_RESERVED), 24);
  v.setUint32(40, entries.length, true);
  out.set(body, 44);
  return out;
}

function buildSimpleIndexObject(
  fileId: Uint8Array,
  fps: number,
  videoPacketIndices: number[]
): Uint8Array {
  const interval100ns = Math.max(1, Math.round(10_000_000 / Math.max(1, fps)));
  const entryCount = videoPacketIndices.length;
  const totalSize = 56 + entryCount * 6;
  const out = new Uint8Array(totalSize);
  const v = new DataView(out.buffer);
  out.set(guidToBytes(ASF_GUID_SIMPLE_INDEX), 0);
  writeUint64LE(v, 16, totalSize);
  out.set(fileId, 24);
  writeUint64LE(v, 40, interval100ns);
  v.setUint32(48, 1, true);
  v.setUint32(52, entryCount, true);
  let pos = 56;
  for (let i = 0; i < entryCount; i++) {
    v.setUint32(pos, videoPacketIndices[i], true);
    v.setUint16(pos + 4, 1, true);
    pos += 6;
  }
  return out;
}

function writeSinglePayloadPacket(params: {
  streamNumber: number;
  mediaObjNum: number;
  mediaObjSize: number;
  offsetIntoObj: number;
  sendTimeMs: number;
  ptsMs: number;
  durationMs: number;
  isKeyframe: boolean;
  payloadChunk: Uint8Array;
}): Uint8Array {
  const packet = new Uint8Array(ASF_PACKET_SIZE);
  const v = new DataView(packet.buffer);
  const payloadLen = params.payloadChunk.byteLength;
  const padLen = Math.max(0, MAX_PAYLOAD_BYTES - payloadLen);

  packet[0] = 0x82;
  packet[1] = 0x00;
  packet[2] = 0x00;

  packet[3] = 0x10; // Single payload, WORD padding length
  packet[4] = 0x5d; // Stream=BYTE, MediaObj=BYTE, Offset=DWORD, RepDataLen=BYTE
  v.setUint16(5, padLen, true);
  v.setUint32(7, Math.max(0, Math.round(params.sendTimeMs)), true);
  v.setUint16(11, Math.max(1, Math.round(params.durationMs)), true);

  packet[13] = (params.streamNumber & 0x7f) | (params.isKeyframe ? 0x80 : 0);
  packet[14] = params.mediaObjNum & 0xff;
  v.setUint32(15, params.offsetIntoObj, true);
  packet[19] = 8;
  v.setUint32(20, params.mediaObjSize, true);
  v.setUint32(24, Math.max(0, Math.round(params.ptsMs)), true);

  packet.set(params.payloadChunk, SINGLE_PAYLOAD_HEADER_BYTES);
  return packet;
}

export interface WmvEncodeOptions {
  title?: string;
  quality?: number; // 0.65 .. 0.96
  codec?: WmvVideoCodec; // 'wmv1' (WMV7) | 'wmv2' (WMV8)
  pcmSamples?: Float32Array | null;
  sampleRate?: number;
  onProgress?: (pct: number) => void;
}

interface QueuedMediaObj {
  streamNumber: number;
  mediaObjNum: number;
  ptsMs: number;
  durationMs: number;
  isKeyframe: boolean;
  data: Uint8Array;
}

export async function encodeXbox360Wmv(
  frames: ImageData[],
  fps: number,
  options: WmvEncodeOptions = {}
): Promise<Uint8Array> {
  if (frames.length === 0) return new Uint8Array(0);
  const safeFps = Math.max(1, fps);
  const displayWidth = frames[0].width;
  const displayHeight = frames[0].height;
  // WMV1 operates on 16x16 macroblocks
  const encW = Math.ceil(displayWidth / 16) * 16;
  const encH = Math.ceil(displayHeight / 16) * 16;

  // Map quality slider (0.65 .. 0.96) to AC deadzone threshold
  const q = Math.max(0.65, Math.min(0.96, options.quality ?? 0.87));
  const acDeadzone = 20 - ((q - 0.65) / (0.96 - 0.65)) * 14.5; // ~5.5 (high) .. 20 (compact)

  const sampleRate = options.sampleRate ?? WMA_SAMPLE_RATE;
  const pcm = options.pcmSamples ?? null;
  const frameDurationMs = 1000 / safeFps;

  const mediaQueue: QueuedMediaObj[] = [];
  let totalPayloadBytes = 0;

  const codec: WmvVideoCodec = options.codec === 'wmv2' ? 'wmv2' : 'wmv1';

  // Encode all video frames as WMV1 or WMV2 I-frames
  for (let i = 0; i < frames.length; i++) {
    const wmvFrame = encodeWmv1IFrame(frames[i], encW, encH, acDeadzone, codec);
    totalPayloadBytes += wmvFrame.byteLength;
    mediaQueue.push({
      streamNumber: 1,
      mediaObjNum: (i + 1) & 0xff,
      ptsMs: Math.round(i * frameDurationMs),
      durationMs: Math.max(1, Math.round(frameDurationMs)),
      isKeyframe: true,
      data: wmvFrame,
    });
    if (options.onProgress && (i % 2 === 0 || i === frames.length - 1)) {
      options.onProgress(Math.round(((i + 1) / frames.length) * 70));
      await new Promise((r) => setTimeout(r, 0));
    }
  }

  // Encode optional audio to WMAv2 (0x0161) packets
  let wmaPackets: Uint8Array[] = [];
  if (pcm && pcm.length > 0) {
    wmaPackets = encodeWmaV2Packets(pcm, sampleRate);
    const audioFrameDurMs = (WMA_FRAME_LEN / WMA_SAMPLE_RATE) * 1000;
    for (let i = 0; i < wmaPackets.length; i++) {
      totalPayloadBytes += wmaPackets[i].byteLength;
      mediaQueue.push({
        streamNumber: 2,
        mediaObjNum: (i + 1) & 0xff,
        ptsMs: Math.round(i * audioFrameDurMs),
        durationMs: Math.max(1, Math.round(audioFrameDurMs)),
        isKeyframe: true,
        data: wmaPackets[i],
      });
    }
  }
  const hasAudio = wmaPackets.length > 0;

  // Interleave video & audio chronologically
  mediaQueue.sort((a, b) => a.ptsMs - b.ptsMs || a.streamNumber - b.streamNumber);

  // Packetize into fixed 4096-byte ASF packets
  const packets: Uint8Array[] = [];
  const videoPacketIndices: number[] = [];

  for (let i = 0; i < mediaQueue.length; i++) {
    const obj = mediaQueue[i];
    if (obj.streamNumber === 1) {
      videoPacketIndices.push(packets.length);
    }
    let offset = 0;
    while (offset < obj.data.byteLength) {
      const end = Math.min(obj.data.byteLength, offset + MAX_PAYLOAD_BYTES);
      const chunk = obj.data.subarray(offset, end);
      packets.push(
        writeSinglePayloadPacket({
          streamNumber: obj.streamNumber,
          mediaObjNum: obj.mediaObjNum,
          mediaObjSize: obj.data.byteLength,
          offsetIntoObj: offset,
          sendTimeMs: obj.ptsMs,
          ptsMs: obj.ptsMs,
          durationMs: obj.durationMs,
          isKeyframe: obj.isKeyframe,
          payloadChunk: chunk,
        })
      );
      offset = end;
    }
  }

  options.onProgress?.(88);

  // Deterministic unique File ID GUID
  const fileId = new Uint8Array(16);
  const nowMs = Date.now();
  const fv = new DataView(fileId.buffer);
  fv.setUint32(0, (nowMs & 0xffffffff) >>> 0, true);
  fv.setUint32(4, (encW << 16) | (encH & 0xffff), true);
  fv.setUint32(8, frames.length, true);
  fv.setUint32(12, 0x36305833, true); // '3X06' marker

  const videoDurationSec = frames.length / safeFps;
  const audioDurationSec = hasAudio
    ? (wmaPackets.length * WMA_FRAME_LEN) / WMA_SAMPLE_RATE
    : 0;
  const totalDurationSec = Math.max(videoDurationSec, audioDurationSec);
  const playDuration100ns = BigInt(
    Math.max(1000, Math.round(totalDurationSec * 10_000_000))
  );
  const maxBitrateBps =
    totalDurationSec > 0
      ? Math.round(((totalPayloadBytes * 8) / totalDurationSec) * 1.15)
      : 1_500_000;

  const codecLabel = codec === 'wmv2' ? 'WMV8' : 'WMV7';
  const contentDesc = buildContentDescriptionObject(
    options.title || 'Crayon Studio Time-Lapse (Xbox 360)',
    'Crayon 64 Studio',
    `Xbox 360 Ready ${codecLabel}/WMAv2 · ${encW}x${encH} @ ${safeFps} fps`
  );
  const headerExt = buildHeaderExtensionObject();
  const extContentDesc = buildExtendedContentDescriptionObject();
  const videoStreamObj = buildVideoStreamPropertiesObject(encW, encH, 1, codec);
  const headerChildren: Uint8Array[] = [
    headerExt,
    contentDesc,
    extContentDesc,
    videoStreamObj,
  ];
  if (hasAudio) {
    headerChildren.push(buildAudioStreamPropertiesObject(2));
  }
  headerChildren.push(buildCodecListObject(hasAudio, codec));

  const dataObjectSize = 50 + packets.length * ASF_PACKET_SIZE;
  const simpleIndex = buildSimpleIndexObject(fileId, safeFps, videoPacketIndices);
  const headerPrefixSize = 30;
  const filePropsSize = 104;
  let headerBodySize = filePropsSize;
  for (const child of headerChildren) headerBodySize += child.byteLength;
  const headerTotalSize = headerPrefixSize + headerBodySize;
  const totalFileSize = headerTotalSize + dataObjectSize + simpleIndex.byteLength;

  const fileProps = buildFilePropertiesObject({
    fileId,
    fileSize: totalFileSize,
    creationDate: unixMsToFileTime(nowMs),
    dataPacketsCount: packets.length,
    playDuration100ns,
    sendDuration100ns: playDuration100ns,
    prerollMs: 0,
    maxBitrateBps,
  });

  const headerPrefix = new Uint8Array(headerPrefixSize);
  const hv = new DataView(headerPrefix.buffer);
  headerPrefix.set(guidToBytes(ASF_GUID_HEADER), 0);
  writeUint64LE(hv, 16, headerTotalSize);
  hv.setUint32(24, 1 + headerChildren.length, true);
  headerPrefix[28] = 0x01;
  headerPrefix[29] = 0x02;

  const dataHeader = new Uint8Array(50);
  const dv = new DataView(dataHeader.buffer);
  dataHeader.set(guidToBytes(ASF_GUID_DATA), 0);
  writeUint64LE(dv, 16, dataObjectSize);
  dataHeader.set(fileId, 24);
  writeUint64LE(dv, 40, packets.length);
  dv.setUint16(48, 0x0101, true);

  options.onProgress?.(98);

  return concatBytes([
    headerPrefix,
    fileProps,
    ...headerChildren,
    dataHeader,
    ...packets,
    simpleIndex,
  ]);
}
