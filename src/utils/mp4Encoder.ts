// MP4 / M4V / MOV (ISO-BMFF: H.264 avc1 & H.265/HEVC hvc1) encoder for Crayon 64.
// Uses hardware/browser WebCodecs VideoEncoder when available (including H.265/HEVC
// hvc1 + hvcC and H.264 avc1 + avcC), and falls back to a deterministic pure-TypeScript
// H.264 Constrained Baseline I_PCM encoder so export works in every browser environment.

import {Mp4AudioTrackData} from './exportAudio';

export type Mp4VideoCodec = 'h264' | 'hevc';

export interface EncodedVideoSample {
  data: Uint8Array;
  isKeyFrame: boolean;
}

class BitWriter {
  private bytes: number[] = [];
  private curByte = 0;
  private bitPos = 0; // 0..7 bits filled in curByte (MSB first)

  writeBits(val: number, numBits: number): void {
    for (let i = numBits - 1; i >= 0; i--) {
      const bit = (val >>> i) & 1;
      this.curByte = (this.curByte << 1) | bit;
      this.bitPos++;
      if (this.bitPos === 8) {
        this.bytes.push(this.curByte);
        this.curByte = 0;
        this.bitPos = 0;
      }
    }
  }

  writeUE(val: number): void {
    if (val === 0) {
      this.writeBits(1, 1);
      return;
    }
    const code = val + 1;
    let len = 0;
    let tmp = code;
    while (tmp > 1) {
      tmp >>>= 1;
      len++;
    }
    this.writeBits(0, len);
    this.writeBits(code, len + 1);
  }

  writeSE(val: number): void {
    const mapped = val <= 0 ? -2 * val : 2 * val - 1;
    this.writeUE(mapped);
  }

  alignToByteWithZero(): void {
    if (this.bitPos > 0) {
      this.writeBits(0, 8 - this.bitPos);
    }
  }

  writeAlignedBytes(src: Uint8Array): void {
    this.alignToByteWithZero();
    for (let i = 0; i < src.length; i++) {
      this.bytes.push(src[i]);
    }
  }

  finishRbsp(): Uint8Array {
    // rbsp_trailing_bits(): one '1' bit followed by zero bits to byte boundary
    this.writeBits(1, 1);
    this.alignToByteWithZero();
    return new Uint8Array(this.bytes);
  }
}

/**
 * Wraps an RBSP payload into an H.264 NAL unit with 1-byte NAL header and
 * emulation_prevention_three_byte (0x03) escaping for 0x000000..0x000003.
 */
function buildNalUnit(
  nalRefIdc: number,
  nalUnitType: number,
  rbsp: Uint8Array
): Uint8Array {
  const nalHeader = ((nalRefIdc & 0x03) << 5) | (nalUnitType & 0x1f);
  // Worst-case growth is 1.5x, pre-allocate safely
  const out = new Uint8Array(1 + rbsp.length + Math.ceil(rbsp.length / 2) + 4);
  let pos = 0;
  out[pos++] = nalHeader;

  let zeroCount = 0;
  for (let i = 0; i < rbsp.length; i++) {
    const b = rbsp[i];
    if (zeroCount === 2 && b <= 3) {
      out[pos++] = 0x03;
      zeroCount = 0;
    }
    out[pos++] = b;
    if (b === 0) {
      zeroCount++;
    } else {
      zeroCount = 0;
    }
  }

  return out.subarray(0, pos);
}

function pickH264Level(width: number, height: number, fps = 24): number {
  const mbW = Math.ceil(width / 16);
  const mbH = Math.ceil(height / 16);
  const frameMbs = mbW * mbH;
  const mbPerSec = frameMbs * Math.max(1, fps);

  if (frameMbs <= 1620 && mbPerSec <= 40500) return 30; // Level 3.0 (SD / 10:7 up to ~720x576)
  if (frameMbs <= 3600 && mbPerSec <= 108000) return 31; // Level 3.1 (720p HD)
  if (frameMbs <= 5120 && mbPerSec <= 216000) return 32; // Level 3.2
  if (frameMbs <= 8192 && mbPerSec <= 245760) return 40; // Level 4.0 (1080p Full HD)
  if (frameMbs <= 8704 && mbPerSec <= 522240) return 42; // Level 4.2
  if (frameMbs <= 22080 && mbPerSec <= 589824) return 50; // Level 5.0 (1440p 2K)
  if (frameMbs <= 36864 && mbPerSec <= 983040) return 51; // Level 5.1 (4K UHD)
  return 52; // Level 5.2
}

function buildBaselineSpsNalu(width: number, height: number, fps = 24): Uint8Array {
  const mbWidth = Math.ceil(width / 16);
  const mbHeight = Math.ceil(height / 16);
  const codedWidth = mbWidth * 16;
  const codedHeight = mbHeight * 16;
  const cropRight = Math.max(0, (codedWidth - width) >> 1);
  const cropBottom = Math.max(0, (codedHeight - height) >> 1);
  const needsCrop = cropRight > 0 || cropBottom > 0;
  const levelIdc = pickH264Level(width, height, fps);

  const bw = new BitWriter();
  bw.writeBits(66, 8); // profile_idc = 66 (Baseline)
  bw.writeBits(0xc0, 8); // constraint_set0_flag=1, constraint_set1_flag=1 (Constrained Baseline)
  bw.writeBits(levelIdc, 8); // level_idc scaled dynamically for HD/2K/4K
  bw.writeUE(0); // seq_parameter_set_id = 0
  bw.writeUE(0); // log2_max_frame_num_minus4 = 0 (4-bit frame_num)
  bw.writeUE(2); // pic_order_cnt_type = 2 (no POC fields needed in slice header)
  bw.writeUE(0); // max_num_ref_frames = 0 (I-frame only)
  bw.writeBits(0, 1); // gaps_in_frame_num_value_allowed_flag = 0
  bw.writeUE(mbWidth - 1); // pic_width_in_mbs_minus1
  bw.writeUE(mbHeight - 1); // pic_height_in_map_units_minus1
  bw.writeBits(1, 1); // frame_mbs_only_flag = 1
  bw.writeBits(0, 1); // direct_8x8_inference_flag = 0
  bw.writeBits(needsCrop ? 1 : 0, 1); // frame_cropping_flag
  if (needsCrop) {
    bw.writeUE(0); // frame_crop_left_offset
    bw.writeUE(cropRight); // frame_crop_right_offset (in 2-px units for 4:2:0)
    bw.writeUE(0); // frame_crop_top_offset
    bw.writeUE(cropBottom); // frame_crop_bottom_offset (in 2-px units for 4:2:0)
  }
  bw.writeBits(0, 1); // vui_parameters_present_flag = 0

  return buildNalUnit(3, 7, bw.finishRbsp());
}

function buildBaselinePpsNalu(): Uint8Array {
  const bw = new BitWriter();
  bw.writeUE(0); // pic_parameter_set_id = 0
  bw.writeUE(0); // seq_parameter_set_id = 0
  bw.writeBits(0, 1); // entropy_coding_mode_flag = 0 (CAVLC)
  bw.writeBits(0, 1); // bottom_field_pic_order_in_frame_present_flag = 0
  bw.writeUE(0); // num_slice_groups_minus1 = 0
  bw.writeUE(0); // num_ref_idx_l0_default_active_minus1 = 0
  bw.writeUE(0); // num_ref_idx_l1_default_active_minus1 = 0
  bw.writeBits(0, 1); // weighted_pred_flag = 0
  bw.writeBits(0, 2); // weighted_bipred_idc = 0
  bw.writeSE(0); // pic_init_qp_minus26 = 0
  bw.writeSE(0); // pic_init_qs_minus26 = 0
  bw.writeSE(0); // chroma_qp_index_offset = 0
  bw.writeBits(0, 1); // deblocking_filter_control_present_flag = 0
  bw.writeBits(0, 1); // constrained_intra_pred_flag = 0
  bw.writeBits(0, 1); // redundant_pic_cnt_present_flag = 0

  return buildNalUnit(3, 8, bw.finishRbsp());
}

function buildAvcCBoxPayload(sps: Uint8Array, pps: Uint8Array): Uint8Array {
  const out = new Uint8Array(11 + sps.length + pps.length);
  let pos = 0;
  out[pos++] = 1; // configurationVersion
  out[pos++] = sps[1]; // AVCProfileIndication
  out[pos++] = sps[2]; // profile_compatibility
  out[pos++] = sps[3]; // AVCLevelIndication
  out[pos++] = 0xff; // 6 reserved '1' bits + lengthSizeMinusOne = 3 (4-byte NALU lengths)
  out[pos++] = 0xe1; // 3 reserved '1' bits + numOfSequenceParameterSets = 1
  out[pos++] = (sps.length >>> 8) & 0xff;
  out[pos++] = sps.length & 0xff;
  out.set(sps, pos);
  pos += sps.length;
  out[pos++] = 1; // numOfPictureParameterSets = 1
  out[pos++] = (pps.length >>> 8) & 0xff;
  out[pos++] = pps.length & 0xff;
  out.set(pps, pos);
  return out;
}

function writeLengthPrefixedNalu(nalu: Uint8Array): Uint8Array {
  const out = new Uint8Array(4 + nalu.length);
  const len = nalu.length;
  out[0] = (len >>> 24) & 0xff;
  out[1] = (len >>> 16) & 0xff;
  out[2] = (len >>> 8) & 0xff;
  out[3] = len & 0xff;
  out.set(nalu, 4);
  return out;
}

/**
 * Encodes one RGBA ImageData frame as a single H.264 IDR frame using I_PCM
 * macroblocks (mb_type = 25), returning an AVCC length-prefixed sample.
 */
function encodeIpcmIdrSample(
  frame: ImageData,
  frameIndex: number
): Uint8Array {
  const {width, height, data} = frame;
  const mbW = Math.ceil(width / 16);
  const mbH = Math.ceil(height / 16);

  // Compute BT.601 studio-swing YCbCr planes (clamped to [16..235]/[16..240],
  // which guarantees zero 0x00 bytes in PCM samples and prevents start-code emulation).
  const totalPixels = width * height;
  const yPlane = new Uint8Array(totalPixels);
  for (let i = 0, p = 0; i < data.length; i += 4, p++) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const y = (16 + ((66 * r + 129 * g + 25 * b + 128) >> 8)) | 0;
    yPlane[p] = y < 16 ? 16 : y > 235 ? 235 : y;
  }

  const cw = Math.ceil(width / 2);
  const ch = Math.ceil(height / 2);
  const cbPlane = new Uint8Array(cw * ch);
  const crPlane = new Uint8Array(cw * ch);
  for (let cy = 0; cy < ch; cy++) {
    const sy0 = Math.min(height - 1, cy << 1);
    const sy1 = Math.min(height - 1, sy0 + 1);
    const row0 = sy0 * width;
    const row1 = sy1 * width;
    for (let cx = 0; cx < cw; cx++) {
      const sx0 = Math.min(width - 1, cx << 1);
      const sx1 = Math.min(width - 1, sx0 + 1);
      const p00 = (row0 + sx0) << 2;
      const p01 = (row0 + sx1) << 2;
      const p10 = (row1 + sx0) << 2;
      const p11 = (row1 + sx1) << 2;
      const r = (data[p00] + data[p01] + data[p10] + data[p11] + 2) >> 2;
      const g =
        (data[p00 + 1] + data[p01 + 1] + data[p10 + 1] + data[p11 + 1] + 2) >>
        2;
      const b =
        (data[p00 + 2] + data[p01 + 2] + data[p10 + 2] + data[p11 + 2] + 2) >>
        2;
      const cb = (128 + ((-38 * r - 74 * g + 112 * b + 128) >> 8)) | 0;
      const cr = (128 + ((112 * r - 94 * g - 18 * b + 128) >> 8)) | 0;
      const idx = cy * cw + cx;
      cbPlane[idx] = cb < 16 ? 16 : cb > 240 ? 240 : cb;
      crPlane[idx] = cr < 16 ? 16 : cr > 240 ? 240 : cr;
    }
  }

  const bw = new BitWriter();
  // Slice header (IDR, slice_type = 7 (I))
  bw.writeUE(0); // first_mb_in_slice = 0
  bw.writeUE(7); // slice_type = 7 (I-slice)
  bw.writeUE(0); // pic_parameter_set_id = 0
  bw.writeBits(0, 4); // frame_num = 0 (required 0 for IDR; 4 bits)
  bw.writeUE(frameIndex & 1); // idr_pic_id alternates per consecutive IDR
  bw.writeBits(0, 1); // no_output_of_prior_pics_flag = 0
  bw.writeBits(0, 1); // long_term_reference_flag = 0
  bw.writeSE(0); // slice_qp_delta = 0

  const lumaBlock = new Uint8Array(256);
  const cbBlock = new Uint8Array(64);
  const crBlock = new Uint8Array(64);

  for (let mby = 0; mby < mbH; mby++) {
    const baseY = mby << 4;
    const baseCY = mby << 3;
    for (let mbx = 0; mbx < mbW; mbx++) {
      const baseX = mbx << 4;
      const baseCX = mbx << 3;

      // mb_type = 25 (I_PCM) -> ue(25)
      bw.writeUE(25);
      bw.alignToByteWithZero();

      // Copy 16x16 luma block (edge-clamped for non-multiple-of-16 heights/widths)
      let outIdx = 0;
      for (let py = 0; py < 16; py++) {
        const sy = Math.min(height - 1, baseY + py) * width;
        for (let px = 0; px < 16; px++) {
          const sx = Math.min(width - 1, baseX + px);
          lumaBlock[outIdx++] = yPlane[sy + sx];
        }
      }
      bw.writeAlignedBytes(lumaBlock);

      // Copy 8x8 Cb & Cr blocks (edge-clamped)
      let cOutIdx = 0;
      for (let py = 0; py < 8; py++) {
        const sy = Math.min(ch - 1, baseCY + py) * cw;
        for (let px = 0; px < 8; px++) {
          const sx = Math.min(cw - 1, baseCX + px);
          cbBlock[cOutIdx] = cbPlane[sy + sx];
          crBlock[cOutIdx] = crPlane[sy + sx];
          cOutIdx++;
        }
      }
      bw.writeAlignedBytes(cbBlock);
      bw.writeAlignedBytes(crBlock);
    }
  }

  const nalu = buildNalUnit(3, 5, bw.finishRbsp());
  return writeLengthPrefixedNalu(nalu);
}

// ---------- ISO-BMFF (MP4) Box Writer ----------

class Mp4ByteBuffer {
  private chunks: Uint8Array[] = [];
  private len = 0;

  writeU8(v: number): void {
    this.chunks.push(new Uint8Array([v & 0xff]));
    this.len += 1;
  }

  writeU16(v: number): void {
    this.chunks.push(new Uint8Array([(v >>> 8) & 0xff, v & 0xff]));
    this.len += 2;
  }

  writeU32(v: number): void {
    this.chunks.push(
      new Uint8Array([
        (v >>> 24) & 0xff,
        (v >>> 16) & 0xff,
        (v >>> 8) & 0xff,
        v & 0xff,
      ])
    );
    this.len += 4;
  }

  writeFourCC(str: string): void {
    const b = new Uint8Array(4);
    for (let i = 0; i < 4; i++) {
      b[i] = str.charCodeAt(i) & 0xff;
    }
    this.chunks.push(b);
    this.len += 4;
  }

  writeZeros(count: number): void {
    if (count <= 0) return;
    this.chunks.push(new Uint8Array(count));
    this.len += count;
  }

  writeBytes(data: Uint8Array): void {
    if (data.length === 0) return;
    this.chunks.push(data);
    this.len += data.length;
  }

  writeIdentityMatrix(): void {
    // 3x3 fixed-point matrix: [0x00010000, 0, 0, 0, 0x00010000, 0, 0, 0, 0x40000000]
    this.writeU32(0x00010000);
    this.writeU32(0);
    this.writeU32(0);
    this.writeU32(0);
    this.writeU32(0x00010000);
    this.writeU32(0);
    this.writeU32(0);
    this.writeU32(0);
    this.writeU32(0x40000000);
  }

  get length(): number {
    return this.len;
  }

  toUint8Array(): Uint8Array {
    const out = new Uint8Array(this.len);
    let offset = 0;
    for (const c of this.chunks) {
      out.set(c, offset);
      offset += c.length;
    }
    return out;
  }
}

function makeBox(type: string, buildContent: (w: Mp4ByteBuffer) => void): Uint8Array {
  const body = new Mp4ByteBuffer();
  buildContent(body);
  const bodyBytes = body.toUint8Array();
  const box = new Uint8Array(8 + bodyBytes.length);
  const totalSize = box.length;
  box[0] = (totalSize >>> 24) & 0xff;
  box[1] = (totalSize >>> 16) & 0xff;
  box[2] = (totalSize >>> 8) & 0xff;
  box[3] = totalSize & 0xff;
  for (let i = 0; i < 4; i++) {
    box[4 + i] = type.charCodeAt(i) & 0xff;
  }
  box.set(bodyBytes, 8);
  return box;
}

function buildEsdsPayload(asc: Uint8Array, numberOfChannels: number): Uint8Array {
  // FullBox version + flags (4 zero bytes) + ES_Descriptor (0x03)
  // Using expandable 1-byte lengths (< 128 bytes total)
  const decSpecificLen = asc.length;
  const decSpecificSize = 2 + decSpecificLen;
  const slConfigSize = 3; // tag 0x06, len 1, value 0x02
  const decConfigSize = 2 + 13 + decSpecificSize;
  const esDescBodyLen = 3 + decConfigSize + slConfigSize;

  const out = new Uint8Array(4 + 2 + esDescBodyLen);
  let p = 0;
  // FullBox version=0, flags=0
  out[p++] = 0;
  out[p++] = 0;
  out[p++] = 0;
  out[p++] = 0;

  // ES_Descriptor (tag 0x03)
  out[p++] = 0x03;
  out[p++] = esDescBodyLen & 0x7f;
  out[p++] = 0x00; // ES_ID MSB
  out[p++] = 0x02; // ES_ID LSB (track 2)
  out[p++] = 0x00; // flags

  // DecoderConfigDescriptor (tag 0x04)
  out[p++] = 0x04;
  out[p++] = (13 + decSpecificSize) & 0x7f;
  out[p++] = 0x40; // objectTypeIndication: Audio ISO/IEC 14496-3
  out[p++] = 0x15; // streamType = 0x05 (audio) << 2 | 1 (upstream=0, reserved=1)
  out[p++] = 0x00; // bufferSizeDB (24-bit)
  out[p++] = 0x03;
  out[p++] = 0x00;
  // maxBitrate = 96000
  out[p++] = (96000 >>> 24) & 0xff;
  out[p++] = (96000 >>> 16) & 0xff;
  out[p++] = (96000 >>> 8) & 0xff;
  out[p++] = 96000 & 0xff;
  // avgBitrate = 96000
  out[p++] = (96000 >>> 24) & 0xff;
  out[p++] = (96000 >>> 16) & 0xff;
  out[p++] = (96000 >>> 8) & 0xff;
  out[p++] = 96000 & 0xff;

  // DecoderSpecificInfo (tag 0x05)
  out[p++] = 0x05;
  out[p++] = decSpecificLen & 0x7f;
  out.set(asc, p);
  p += decSpecificLen;

  // SLConfigDescriptor (tag 0x06)
  out[p++] = 0x06;
  out[p++] = 0x01;
  out[p++] = 0x02; // predefined = 2 (MP4)

  // Keep unused-param lint happy cleanly
  void numberOfChannels;
  return out;
}

function buildMp4Container(
  width: number,
  height: number,
  fps: number,
  codecConfigRecord: Uint8Array,
  samples: EncodedVideoSample[],
  audioTrack?: Mp4AudioTrackData | null,
  brand: 'mp4' | 'm4v' | 'mov' = 'mp4',
  videoCodec: Mp4VideoCodec = 'h264',
  sampleEntryFourCC?: 'avc1' | 'hvc1' | 'hev1'
): Uint8Array {
  const hasAudio = Boolean(audioTrack && audioTrack.chunks.length > 0);
  const mvhdTimescale = 1000;
  const mediaTimescale = fps * 1000;
  const sampleDelta = 1000;
  const mediaDuration = samples.length * sampleDelta;
  const videoMovieDuration = Math.round((samples.length / fps) * mvhdTimescale);

  let audioMediaDuration = 0;
  if (audioTrack) {
    for (const c of audioTrack.chunks) {
      audioMediaDuration += c.sampleCount;
    }
  }
  const audioMovieDuration =
    audioTrack && audioTrack.sampleRate > 0
      ? Math.round((audioMediaDuration / audioTrack.sampleRate) * mvhdTimescale)
      : 0;
  const movieDuration = Math.max(videoMovieDuration, audioMovieDuration);

  const codecBrand = videoCodec === 'hevc' ? 'hvc1' : 'avc1';
  const entryFourCC =
    sampleEntryFourCC ?? (videoCodec === 'hevc' ? 'hvc1' : 'avc1');
  const configBoxFourCC = videoCodec === 'hevc' ? 'hvcC' : 'avcC';

  const ftypBox = makeBox('ftyp', (w) => {
    if (brand === 'mov') {
      w.writeFourCC('qt  ');
      w.writeU32(0x00000200);
      w.writeFourCC('qt  ');
      w.writeFourCC(codecBrand);
    } else if (brand === 'm4v') {
      w.writeFourCC('M4V ');
      w.writeU32(0x00000001);
      w.writeFourCC('M4V ');
      w.writeFourCC('mp42');
      w.writeFourCC('isom');
      w.writeFourCC(codecBrand);
    } else {
      w.writeFourCC('isom');
      w.writeU32(0x00000200);
      w.writeFourCC('isom');
      w.writeFourCC('iso2');
      w.writeFourCC(codecBrand);
      w.writeFourCC('mp41');
    }
  });

  const keyFrameIndices: number[] = [];
  for (let i = 0; i < samples.length; i++) {
    if (samples[i].isKeyFrame) {
      keyFrameIndices.push(i + 1); // 1-based sample numbers
    }
  }
  if (keyFrameIndices.length === 0 && samples.length > 0) {
    keyFrameIndices.push(1);
  }

  const buildMoov = (mdatPayloadOffset: number): Uint8Array => {
    const mvhd = makeBox('mvhd', (w) => {
      w.writeU8(0); // version
      w.writeZeros(3); // flags
      w.writeU32(0); // creation_time
      w.writeU32(0); // modification_time
      w.writeU32(mvhdTimescale);
      w.writeU32(movieDuration);
      w.writeU32(0x00010000); // rate 1.0
      w.writeU16(0x0100); // volume 1.0
      w.writeZeros(10); // reserved
      w.writeIdentityMatrix();
      w.writeZeros(24); // pre_defined (6 uint32)
      w.writeU32(hasAudio ? 3 : 2); // next_track_ID
    });

    const tkhd = makeBox('tkhd', (w) => {
      w.writeU8(0); // version
      w.writeU8(0);
      w.writeU8(0);
      w.writeU8(0x03); // flags: track_enabled | track_in_movie
      w.writeU32(0); // creation_time
      w.writeU32(0); // modification_time
      w.writeU32(1); // track_ID
      w.writeU32(0); // reserved
      w.writeU32(movieDuration);
      w.writeZeros(8); // reserved
      w.writeU16(0); // layer
      w.writeU16(0); // alternate_group
      w.writeU16(0); // volume
      w.writeU16(0); // reserved
      w.writeIdentityMatrix();
      w.writeU32((width & 0xffff) << 16);
      w.writeU32((height & 0xffff) << 16);
    });

    const elst = makeBox('elst', (w) => {
      w.writeU8(0); // version
      w.writeZeros(3); // flags
      w.writeU32(1); // entry_count
      w.writeU32(movieDuration);
      w.writeU32(0); // media_time
      w.writeU16(1); // media_rate_integer
      w.writeU16(0); // media_rate_fraction
    });
    const edts = makeBox('edts', (w) => w.writeBytes(elst));

    const mdhd = makeBox('mdhd', (w) => {
      w.writeU8(0); // version
      w.writeZeros(3); // flags
      w.writeU32(0); // creation_time
      w.writeU32(0); // modification_time
      w.writeU32(mediaTimescale);
      w.writeU32(mediaDuration);
      w.writeU16(0x55c4); // 'und'
      w.writeU16(0); // pre_defined
    });

    const hdlr = makeBox('hdlr', (w) => {
      w.writeU8(0); // version
      w.writeZeros(3); // flags
      w.writeU32(0); // pre_defined
      w.writeFourCC('vide');
      w.writeZeros(12); // reserved
      const name = 'VideoHandler';
      for (let i = 0; i < name.length; i++) {
        w.writeU8(name.charCodeAt(i));
      }
      w.writeU8(0); // null terminator
    });

    const vmhd = makeBox('vmhd', (w) => {
      w.writeU8(0); // version
      w.writeU8(0);
      w.writeU8(0);
      w.writeU8(1); // flags = 1
      w.writeU16(0); // graphicsmode
      w.writeU16(0);
      w.writeU16(0);
      w.writeU16(0); // opcolor
    });

    const urlBox = makeBox('url ', (w) => {
      w.writeU8(0);
      w.writeU8(0);
      w.writeU8(0);
      w.writeU8(1); // self-contained
    });
    const dref = makeBox('dref', (w) => {
      w.writeU8(0);
      w.writeZeros(3);
      w.writeU32(1);
      w.writeBytes(urlBox);
    });
    const dinf = makeBox('dinf', (w) => w.writeBytes(dref));

    const configBox = makeBox(configBoxFourCC, (w) =>
      w.writeBytes(codecConfigRecord)
    );
    const visualSampleEntry = makeBox(entryFourCC, (w) => {
      w.writeZeros(6); // reserved
      w.writeU16(1); // data_reference_index
      w.writeU16(0); // pre_defined
      w.writeU16(0); // reserved
      w.writeZeros(12); // pre_defined
      w.writeU16(width);
      w.writeU16(height);
      w.writeU32(0x00480000); // horizresolution 72 dpi
      w.writeU32(0x00480000); // vertresolution 72 dpi
      w.writeU32(0); // reserved
      w.writeU16(1); // frame_count
      if (videoCodec === 'hevc') {
        const comp = 'HEVC';
        w.writeU8(comp.length);
        for (let i = 0; i < comp.length; i++) w.writeU8(comp.charCodeAt(i));
        w.writeZeros(31 - comp.length);
      } else {
        w.writeZeros(32); // compressorname
      }
      w.writeU16(0x0018); // depth 24
      w.writeU16(0xffff); // pre_defined -1
      w.writeBytes(configBox);
    });
    const stsd = makeBox('stsd', (w) => {
      w.writeU8(0);
      w.writeZeros(3);
      w.writeU32(1); // entry_count
      w.writeBytes(visualSampleEntry);
    });

    const stts = makeBox('stts', (w) => {
      w.writeU8(0);
      w.writeZeros(3);
      w.writeU32(1); // entry_count
      w.writeU32(samples.length);
      w.writeU32(sampleDelta);
    });

    const stss = makeBox('stss', (w) => {
      w.writeU8(0);
      w.writeZeros(3);
      w.writeU32(keyFrameIndices.length);
      for (const idx of keyFrameIndices) {
        w.writeU32(idx);
      }
    });

    const stsc = makeBox('stsc', (w) => {
      w.writeU8(0);
      w.writeZeros(3);
      w.writeU32(1); // entry_count
      w.writeU32(1); // first_chunk
      w.writeU32(1); // samples_per_chunk
      w.writeU32(1); // sample_description_index
    });

    const stsz = makeBox('stsz', (w) => {
      w.writeU8(0);
      w.writeZeros(3);
      w.writeU32(0); // sample_size = 0 (variable)
      w.writeU32(samples.length);
      for (const s of samples) {
        w.writeU32(s.data.length);
      }
    });

    const stco = makeBox('stco', (w) => {
      w.writeU8(0);
      w.writeZeros(3);
      w.writeU32(samples.length);
      let cursor = mdatPayloadOffset;
      for (const s of samples) {
        w.writeU32(cursor);
        cursor += s.data.length;
      }
    });

    const stbl = makeBox('stbl', (w) => {
      w.writeBytes(stsd);
      w.writeBytes(stts);
      w.writeBytes(stss);
      w.writeBytes(stsc);
      w.writeBytes(stsz);
      w.writeBytes(stco);
    });

    const minf = makeBox('minf', (w) => {
      w.writeBytes(vmhd);
      w.writeBytes(dinf);
      w.writeBytes(stbl);
    });

    const mdia = makeBox('mdia', (w) => {
      w.writeBytes(mdhd);
      w.writeBytes(hdlr);
      w.writeBytes(minf);
    });

    const trak = makeBox('trak', (w) => {
      w.writeBytes(tkhd);
      w.writeBytes(edts);
      w.writeBytes(mdia);
    });

    let totalVideoBytes = 0;
    for (const s of samples) totalVideoBytes += s.data.length;

    let audioTrak: Uint8Array | null = null;
    if (hasAudio && audioTrack) {
      const aTkhd = makeBox('tkhd', (w) => {
        w.writeU8(0);
        w.writeU8(0);
        w.writeU8(0);
        w.writeU8(0x03); // enabled | in_movie
        w.writeU32(0);
        w.writeU32(0);
        w.writeU32(2); // track_ID = 2
        w.writeU32(0);
        w.writeU32(audioMovieDuration);
        w.writeZeros(8);
        w.writeU16(0);
        w.writeU16(0);
        w.writeU16(0x0100); // volume 1.0
        w.writeU16(0);
        w.writeIdentityMatrix();
        w.writeU32(0);
        w.writeU32(0);
      });

      const aElst = makeBox('elst', (w) => {
        w.writeU8(0);
        w.writeZeros(3);
        w.writeU32(1);
        w.writeU32(audioMovieDuration);
        w.writeU32(0);
        w.writeU16(1);
        w.writeU16(0);
      });
      const aEdts = makeBox('edts', (w) => w.writeBytes(aElst));

      const aMdhd = makeBox('mdhd', (w) => {
        w.writeU8(0);
        w.writeZeros(3);
        w.writeU32(0);
        w.writeU32(0);
        w.writeU32(audioTrack.sampleRate);
        w.writeU32(audioMediaDuration);
        w.writeU16(0x55c4); // 'und'
        w.writeU16(0);
      });

      const aHdlr = makeBox('hdlr', (w) => {
        w.writeU8(0);
        w.writeZeros(3);
        w.writeU32(0);
        w.writeFourCC('soun');
        w.writeZeros(12);
        const name = 'SoundHandler';
        for (let i = 0; i < name.length; i++) w.writeU8(name.charCodeAt(i));
        w.writeU8(0);
      });

      const smhd = makeBox('smhd', (w) => {
        w.writeU8(0);
        w.writeZeros(3);
        w.writeU16(0); // balance
        w.writeU16(0); // reserved
      });

      const esdsBox = makeBox('esds', (w) => {
        w.writeBytes(buildEsdsPayload(audioTrack.asc, audioTrack.numberOfChannels));
      });
      const mp4a = makeBox('mp4a', (w) => {
        w.writeZeros(6);
        w.writeU16(1); // data_reference_index
        w.writeZeros(8); // reserved
        w.writeU16(audioTrack.numberOfChannels);
        w.writeU16(16); // sampleSize
        w.writeU16(0);
        w.writeU16(0);
        w.writeU32((audioTrack.sampleRate & 0xffff) << 16);
        w.writeBytes(esdsBox);
      });
      const aStsd = makeBox('stsd', (w) => {
        w.writeU8(0);
        w.writeZeros(3);
        w.writeU32(1);
        w.writeBytes(mp4a);
      });

      // Run-length encode stts entries for AAC frames
      const sttsRuns: {count: number; delta: number}[] = [];
      for (const c of audioTrack.chunks) {
        const last = sttsRuns[sttsRuns.length - 1];
        if (last && last.delta === c.sampleCount) {
          last.count++;
        } else {
          sttsRuns.push({count: 1, delta: c.sampleCount});
        }
      }
      const aStts = makeBox('stts', (w) => {
        w.writeU8(0);
        w.writeZeros(3);
        w.writeU32(sttsRuns.length);
        for (const r of sttsRuns) {
          w.writeU32(r.count);
          w.writeU32(r.delta);
        }
      });

      const aStsc = makeBox('stsc', (w) => {
        w.writeU8(0);
        w.writeZeros(3);
        w.writeU32(1);
        w.writeU32(1);
        w.writeU32(1);
        w.writeU32(1);
      });

      const aStsz = makeBox('stsz', (w) => {
        w.writeU8(0);
        w.writeZeros(3);
        w.writeU32(0);
        w.writeU32(audioTrack.chunks.length);
        for (const c of audioTrack.chunks) {
          w.writeU32(c.data.length);
        }
      });

      const aStco = makeBox('stco', (w) => {
        w.writeU8(0);
        w.writeZeros(3);
        w.writeU32(audioTrack.chunks.length);
        let cursor = mdatPayloadOffset + totalVideoBytes;
        for (const c of audioTrack.chunks) {
          w.writeU32(cursor);
          cursor += c.data.length;
        }
      });

      const aStbl = makeBox('stbl', (w) => {
        w.writeBytes(aStsd);
        w.writeBytes(aStts);
        w.writeBytes(aStsc);
        w.writeBytes(aStsz);
        w.writeBytes(aStco);
      });

      const aMinf = makeBox('minf', (w) => {
        w.writeBytes(smhd);
        w.writeBytes(dinf);
        w.writeBytes(aStbl);
      });

      const aMdia = makeBox('mdia', (w) => {
        w.writeBytes(aMdhd);
        w.writeBytes(aHdlr);
        w.writeBytes(aMinf);
      });

      audioTrak = makeBox('trak', (w) => {
        w.writeBytes(aTkhd);
        w.writeBytes(aEdts);
        w.writeBytes(aMdia);
      });
    }

    return makeBox('moov', (w) => {
      w.writeBytes(mvhd);
      w.writeBytes(trak);
      if (audioTrak) {
        w.writeBytes(audioTrak);
      }
    });
  };

  // First pass measures exact moov size so mdat payload offsets are exact (faststart).
  const measuredMoov = buildMoov(0);
  const mdatPayloadOffset = ftypBox.length + measuredMoov.length + 8;
  const moovBox = buildMoov(mdatPayloadOffset);

  let totalSampleBytes = 0;
  for (const s of samples) {
    totalSampleBytes += s.data.length;
  }
  if (audioTrack) {
    for (const c of audioTrack.chunks) {
      totalSampleBytes += c.data.length;
    }
  }

  const mdatSize = 8 + totalSampleBytes;
  const totalBytes = ftypBox.length + moovBox.length + mdatSize;
  const out = new Uint8Array(totalBytes);

  let offset = 0;
  out.set(ftypBox, offset);
  offset += ftypBox.length;
  out.set(moovBox, offset);
  offset += moovBox.length;

  // mdat header
  out[offset++] = (mdatSize >>> 24) & 0xff;
  out[offset++] = (mdatSize >>> 16) & 0xff;
  out[offset++] = (mdatSize >>> 8) & 0xff;
  out[offset++] = mdatSize & 0xff;
  out[offset++] = 0x6d; // 'm'
  out[offset++] = 0x64; // 'd'
  out[offset++] = 0x61; // 'a'
  out[offset++] = 0x74; // 't'

  for (const s of samples) {
    out.set(s.data, offset);
    offset += s.data.length;
  }
  if (audioTrack) {
    for (const c of audioTrack.chunks) {
      out.set(c.data, offset);
      offset += c.data.length;
    }
  }

  return out;
}

type HevcAwareVideoEncoderConfig = VideoEncoderConfig & {
  hevc?: {format: 'hevc' | 'annexb'};
};

function pickHevcLevel(width: number, height: number, fps: number): number {
  const pixels = width * height;
  const pixelsPerSec = pixels * Math.max(1, fps);
  if (pixels <= 552_960 && pixelsPerSec <= 16_588_800) return 90; // Level 3.0
  if (pixels <= 983_040 && pixelsPerSec <= 33_423_360) return 93; // Level 3.1
  if (pixels <= 2_228_224 && pixelsPerSec <= 66_846_720) return 120; // Level 4.0
  if (pixels <= 2_228_224 && pixelsPerSec <= 133_693_440) return 123; // Level 4.1
  if (pixels <= 8_912_896 && pixelsPerSec <= 267_386_880) return 150; // Level 5.0
  if (pixels <= 8_912_896 && pixelsPerSec <= 534_773_760) return 153; // Level 5.1
  return 156; // Level 5.2
}

async function findSupportedHevcConfig(
  width: number,
  height: number,
  fps: number,
  bitrate: number
): Promise<HevcAwareVideoEncoderConfig | null> {
  if (
    typeof VideoEncoder === 'undefined' ||
    typeof VideoFrame === 'undefined'
  ) {
    return null;
  }

  const safeW = Math.max(2, width & ~1);
  const safeH = Math.max(2, height & ~1);
  const minLevel = pickHevcLevel(safeW, safeH, fps);
  const candidateLevels = Array.from(
    new Set([minLevel, 93, 120, 123, 150, 153].filter((l) => l >= minLevel))
  );
  const candidateCodecs: string[] = [];
  for (const lvl of candidateLevels) {
    candidateCodecs.push(
      `hvc1.1.6.L${lvl}.B0`,
      `hev1.1.6.L${lvl}.B0`,
      `hvc1.1.6.L${lvl}.90`,
      `hvc1.1.4.L${lvl}.B0`,
      `hvc1.1.2.L${lvl}.B0`,
      `hvc1.1.0.L${lvl}.0`
    );
  }

  const latencyModes: Array<'realtime' | 'quality' | undefined> = [
    'realtime',
    'quality',
    undefined,
  ];

  for (const latencyMode of latencyModes) {
    for (const codec of candidateCodecs) {
      const cfg: HevcAwareVideoEncoderConfig = {
        codec,
        width: safeW,
        height: safeH,
        bitrate,
        framerate: fps,
        ...(latencyMode ? {latencyMode} : {}),
        hevc: {format: 'hevc'},
      };
      try {
        const support = await VideoEncoder.isConfigSupported(cfg);
        if (support.supported) {
          return {
            ...(support.config ?? cfg),
            hevc: {format: 'hevc'},
          };
        }
      } catch {
        // Try next HEVC profile/level
      }
    }
  }
  return null;
}

export async function isHevcWebCodecsSupported(
  width = 1280,
  height = 720,
  fps = 12,
  bitrate = 1_800_000
): Promise<boolean> {
  const cfg = await findSupportedHevcConfig(width, height, fps, bitrate);
  return cfg !== null;
}

async function tryEncodeHevcWithWebCodecs(
  frames: ImageData[],
  fps: number,
  onProgress?: (pct: number) => void,
  bitrate = 1_800_000,
  audioTrack?: Mp4AudioTrackData | null,
  brand: 'mp4' | 'm4v' | 'mov' = 'mp4'
): Promise<Uint8Array | null> {
  const srcWidth = frames[0].width;
  const srcHeight = frames[0].height;
  const supportedConfig = await findSupportedHevcConfig(
    srcWidth,
    srcHeight,
    fps,
    bitrate
  );
  if (!supportedConfig) {
    return null;
  }

  const encW = supportedConfig.width;
  const encH = supportedConfig.height;
  const canvas = document.createElement('canvas');
  canvas.width = encW;
  canvas.height = encH;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  let hvcCRecord: Uint8Array | null = null;
  const samples: EncodedVideoSample[] = [];
  let encoderError: unknown = null;

  const encoder = new VideoEncoder({
    output: (chunk, meta) => {
      const desc = meta?.decoderConfig?.description;
      if (desc && !hvcCRecord) {
        if (desc instanceof ArrayBuffer) {
          hvcCRecord = new Uint8Array(desc.slice(0));
        } else if (ArrayBuffer.isView(desc)) {
          hvcCRecord = new Uint8Array(
            desc.buffer.slice(desc.byteOffset, desc.byteOffset + desc.byteLength)
          );
        }
      }
      const buf = new Uint8Array(chunk.byteLength);
      chunk.copyTo(buf);
      samples.push({
        data: buf,
        isKeyFrame: chunk.type === 'key',
      });
    },
    error: (err) => {
      encoderError = err;
    },
  });

  try {
    encoder.configure(supportedConfig);
    const frameDurationUs = Math.round(1_000_000 / fps);

    for (let i = 0; i < frames.length; i++) {
      if (encoderError) throw encoderError;
      ctx.putImageData(frames[i], 0, 0);
      const vf = new VideoFrame(canvas, {
        timestamp: i * frameDurationUs,
        duration: frameDurationUs,
      });
      try {
        encoder.encode(vf, {keyFrame: i === 0 || i % fps === 0});
      } finally {
        vf.close();
      }
      onProgress?.(Math.round(((i + 1) / frames.length) * 90));
      if (i % 6 === 0) {
        await new Promise((r) => setTimeout(r, 0));
      }
    }

    await encoder.flush();
    if (encoderError) throw encoderError;
    if (!hvcCRecord || samples.length !== frames.length) {
      return null;
    }

    const entryFourCC: 'hvc1' | 'hev1' = supportedConfig.codec.startsWith('hev1')
      ? 'hev1'
      : 'hvc1';

    onProgress?.(96);
    const mp4 = buildMp4Container(
      encW,
      encH,
      fps,
      hvcCRecord,
      samples,
      audioTrack,
      brand,
      'hevc',
      entryFourCC
    );
    onProgress?.(100);
    return mp4;
  } catch {
    return null;
  } finally {
    try {
      if (encoder.state !== 'closed') {
        encoder.close();
      }
    } catch {
      // Ignore cleanup errors
    }
  }
}

async function tryEncodeWithWebCodecs(
  frames: ImageData[],
  fps: number,
  onProgress?: (pct: number) => void,
  bitrate = 1_800_000,
  audioTrack?: Mp4AudioTrackData | null,
  brand: 'mp4' | 'm4v' | 'mov' = 'mp4'
): Promise<Uint8Array | null> {
  if (
    typeof VideoEncoder === 'undefined' ||
    typeof VideoFrame === 'undefined'
  ) {
    return null;
  }

  const width = frames[0].width;
  const height = frames[0].height;
  const minLevel = pickH264Level(width, height, fps);
  const candidateLevels = Array.from(
    new Set([minLevel, 40, 42, 50, 51, 52].filter((l) => l >= minLevel))
  ).map((l) => l.toString(16).toUpperCase().padStart(2, '0'));
  const profiles = ['6400', '4D00', '42E0', '4200'];
  const candidateCodecs: string[] = [];
  for (const lvlHex of candidateLevels) {
    for (const prof of profiles) {
      candidateCodecs.push(`avc1.${prof}${lvlHex}`);
    }
  }

  let supportedConfig: VideoEncoderConfig | null = null;
  for (const codec of candidateCodecs) {
    const cfg: VideoEncoderConfig = {
      codec,
      width,
      height,
      bitrate,
      framerate: fps,
      latencyMode: 'realtime',
      avc: {format: 'avc'},
    };
    try {
      const support = await VideoEncoder.isConfigSupported(cfg);
      if (support.supported) {
        supportedConfig = {
          ...(support.config ?? cfg),
          latencyMode: 'realtime',
          avc: {format: 'avc'},
        };
        break;
      }
    } catch {
      // Try next profile
    }
  }

  if (!supportedConfig) {
    return null;
  }

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  let avcCRecord: Uint8Array | null = null;
  const samples: EncodedVideoSample[] = [];
  let encoderError: unknown = null;

  const encoder = new VideoEncoder({
    output: (chunk, meta) => {
      const desc = meta?.decoderConfig?.description;
      if (desc && !avcCRecord) {
        if (desc instanceof ArrayBuffer) {
          avcCRecord = new Uint8Array(desc.slice(0));
        } else if (ArrayBuffer.isView(desc)) {
          avcCRecord = new Uint8Array(
            desc.buffer.slice(desc.byteOffset, desc.byteOffset + desc.byteLength)
          );
        }
      }
      const buf = new Uint8Array(chunk.byteLength);
      chunk.copyTo(buf);
      samples.push({
        data: buf,
        isKeyFrame: chunk.type === 'key',
      });
    },
    error: (err) => {
      encoderError = err;
    },
  });

  try {
    encoder.configure(supportedConfig);
    const frameDurationUs = Math.round(1_000_000 / fps);

    for (let i = 0; i < frames.length; i++) {
      if (encoderError) throw encoderError;
      ctx.putImageData(frames[i], 0, 0);
      const vf = new VideoFrame(canvas, {
        timestamp: i * frameDurationUs,
        duration: frameDurationUs,
      });
      try {
        encoder.encode(vf, {keyFrame: i === 0 || i % fps === 0});
      } finally {
        vf.close();
      }
      onProgress?.(Math.round(((i + 1) / frames.length) * 90));
      if (i % 6 === 0) {
        await new Promise((r) => setTimeout(r, 0));
      }
    }

    await encoder.flush();
    if (encoderError) throw encoderError;
    if (!avcCRecord || samples.length !== frames.length) {
      return null;
    }

    onProgress?.(96);
    const mp4 = buildMp4Container(
      width,
      height,
      fps,
      avcCRecord,
      samples,
      audioTrack,
      brand,
      'h264',
      'avc1'
    );
    onProgress?.(100);
    return mp4;
  } catch {
    return null;
  } finally {
    try {
      if (encoder.state !== 'closed') {
        encoder.close();
      }
    } catch {
      // Ignore cleanup errors
    }
  }
}

async function encodeWithPureTsH264Ipcm(
  frames: ImageData[],
  fps: number,
  onProgress?: (pct: number) => void,
  audioTrack?: Mp4AudioTrackData | null,
  brand: 'mp4' | 'm4v' | 'mov' = 'mp4'
): Promise<Uint8Array> {
  const width = frames[0].width;
  const height = frames[0].height;
  const sps = buildBaselineSpsNalu(width, height, fps);
  const pps = buildBaselinePpsNalu();
  const avcC = buildAvcCBoxPayload(sps, pps);

  const samples: EncodedVideoSample[] = [];
  for (let i = 0; i < frames.length; i++) {
    samples.push({
      data: encodeIpcmIdrSample(frames[i], i),
      isKeyFrame: true,
    });
    onProgress?.(Math.round(((i + 1) / frames.length) * 92));
    if (i % 4 === 0) {
      await new Promise((r) => setTimeout(r, 0));
    }
  }

  const mp4 = buildMp4Container(
    width,
    height,
    fps,
    avcC,
    samples,
    audioTrack,
    brand,
    'h264',
    'avc1'
  );
  onProgress?.(100);
  return mp4;
}

export async function encodeMp4Video(
  frames: ImageData[],
  fps: number,
  onProgress?: (pct: number) => void,
  options?: {
    bitrate?: number;
    audioTrack?: Mp4AudioTrackData | null;
    brand?: 'mp4' | 'm4v' | 'mov';
    codec?: Mp4VideoCodec;
    onCodecFallback?: (actualCodec: Mp4VideoCodec) => void;
  }
): Promise<Uint8Array> {
  if (frames.length === 0) {
    return new Uint8Array(0);
  }

  const brand = options?.brand ?? 'mp4';
  const requestedCodec = options?.codec ?? 'h264';
  const bitrate = options?.bitrate ?? 1_800_000;

  if (requestedCodec === 'hevc') {
    const hevcResult = await tryEncodeHevcWithWebCodecs(
      frames,
      fps,
      onProgress,
      bitrate,
      options?.audioTrack,
      brand
    );
    if (hevcResult) {
      return hevcResult;
    }
    options?.onCodecFallback?.('h264');
  }

  const webCodecsResult = await tryEncodeWithWebCodecs(
    frames,
    fps,
    onProgress,
    bitrate,
    options?.audioTrack,
    brand
  );
  if (webCodecsResult) {
    return webCodecsResult;
  }

  return encodeWithPureTsH264Ipcm(
    frames,
    fps,
    onProgress,
    options?.audioTrack,
    brand
  );
}
