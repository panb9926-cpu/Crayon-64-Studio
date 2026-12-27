/**
 * Pure-TypeScript RIFF/WAVE (.wav), Apple AIFF (.aiff), and WebAssembly LAME
 * MP3 (.mp3) audio encoders with resampling to standard sampling rates
 * (8 kHz – 96 kHz for PCM, up to 48 kHz for MP3), selectable bit depth / bitrate,
 * and mono/stereo channels.
 */
import {createMp3Encoder} from 'wasm-media-encoders';

export type AudioExportFormat = 'wav' | 'aiff' | 'mp3';
export type AudioBitDepth = 8 | 16 | 24;
export type AudioChannels = 1 | 2;
export type Mp3BitrateKbps = 64 | 96 | 128 | 192 | 256 | 320;
export type Mp3OutputSampleRate =
  | 8000
  | 11025
  | 16000
  | 22050
  | 32000
  | 44100
  | 48000;

export const MP3_BITRATES: readonly {
  kbps: Mp3BitrateKbps;
  label: string;
  note: string;
}[] = [
  {kbps: 64, label: '64k', note: 'Compact Voice'},
  {kbps: 96, label: '96k', note: 'Light Web'},
  {kbps: 128, label: '128k', note: 'Standard'},
  {kbps: 192, label: '192k', note: 'High Quality'},
  {kbps: 256, label: '256k', note: 'Near Transparent'},
  {kbps: 320, label: '320k', note: 'Max Studio'},
] as const;

export const AUDIO_SAMPLE_RATES = [
  {rate: 8000, label: '8 kHz', note: 'Telephone / Retro Mac'},
  {rate: 11025, label: '11.025 kHz', note: 'Classic Voice / 90s PC'},
  {rate: 16000, label: '16 kHz', note: 'Clear Speech'},
  {rate: 22050, label: '22.05 kHz', note: 'Classic Multimedia'},
  {rate: 32000, label: '32 kHz', note: 'Broadcast / MiniDV'},
  {rate: 44100, label: '44.1 kHz', note: 'CD Quality'},
  {rate: 48000, label: '48 kHz', note: 'Studio Video Standard'},
  {rate: 96000, label: '96 kHz', note: 'Hi-Res PCM (48k MP3)'},
] as const;

export interface AudioEncodeConfig {
  format: AudioExportFormat;
  sampleRate: number;
  bitDepth: AudioBitDepth;
  channels: AudioChannels;
  mp3Bitrate?: Mp3BitrateKbps;
}

export const DEFAULT_AUDIO_RECORD_CONFIG: AudioEncodeConfig = {
  format: 'wav',
  sampleRate: 44100,
  bitDepth: 16,
  channels: 1,
  mp3Bitrate: 192,
};

/**
 * Resamples a Float32Array mono channel using linear interpolation.
 */
export function resampleLinear(
  input: Float32Array,
  fromRate: number,
  toRate: number
): Float32Array {
  if (fromRate === toRate || input.length === 0) {
    return input;
  }
  const ratio = fromRate / toRate;
  const outLength = Math.max(1, Math.round(input.length / ratio));
  const out = new Float32Array(outLength);
  for (let i = 0; i < outLength; i++) {
    const srcIdx = i * ratio;
    const i0 = Math.floor(srcIdx);
    const i1 = Math.min(input.length - 1, i0 + 1);
    const frac = srcIdx - i0;
    out[i] = input[i0] * (1 - frac) + input[i1] * frac;
  }
  return out;
}

/**
 * Encodes an IEEE 754 80-bit extended-precision floating-point number (big-endian)
 * as required by Apple AIFF COMM chunk sampleRate field.
 */
function writeIeee754Extended80(
  view: DataView,
  offset: number,
  value: number
): void {
  if (value === 0) {
    for (let i = 0; i < 10; i++) view.setUint8(offset + i, 0);
    return;
  }
  const sign = value < 0 ? 0x8000 : 0;
  const abs = Math.abs(value);
  let exp = Math.floor(Math.log2(abs));
  if (exp < -16382) {
    exp = -16382;
  } else if (exp > 16383) {
    exp = 16383;
  }
  const mantissa = abs * Math.pow(2, -exp); // [1, 2)
  const hi = Math.floor(mantissa * 0x80000000); // top 32 bits
  const lo = Math.floor((mantissa * 0x80000000 - hi) * 0x100000000); // low 32 bits

  view.setUint16(offset, sign | (exp + 16383), false);
  view.setUint32(offset + 2, hi >>> 0, false);
  view.setUint32(offset + 6, lo >>> 0, false);
}

function writeAscii(bytes: Uint8Array, offset: number, text: string): void {
  for (let i = 0; i < text.length; i++) {
    bytes[offset + i] = text.charCodeAt(i);
  }
}

function clampSample(s: number): number {
  if (s > 1) return 1;
  if (s < -1) return -1;
  return s;
}

/**
 * Maps any UI sample rate to a valid MPEG-1 / MPEG-2 / MPEG-2.5 Layer III sample rate.
 */
export function resolveMp3SampleRate(sampleRate: number): Mp3OutputSampleRate {
  const supported: readonly Mp3OutputSampleRate[] = [
    8000, 11025, 16000, 22050, 32000, 44100, 48000,
  ];
  let best: Mp3OutputSampleRate = 44100;
  let bestDiff = Infinity;
  for (const r of supported) {
    const diff = Math.abs(sampleRate - r);
    if (diff < bestDiff) {
      bestDiff = diff;
      best = r;
    }
  }
  return best;
}

/**
 * Mixes or duplicates input channel arrays to match requested channel count.
 */
function prepareChannels(
  rawChannels: Float32Array[],
  fromRate: number,
  targetRate: number,
  targetChannels: AudioChannels
): Float32Array[] {
  if (rawChannels.length === 0) {
    return targetChannels === 2
      ? [new Float32Array(0), new Float32Array(0)]
      : [new Float32Array(0)];
  }
  if (targetChannels === 1) {
    if (rawChannels.length === 1) {
      return [resampleLinear(rawChannels[0], fromRate, targetRate)];
    }
    const len = rawChannels[0].length;
    const mono = new Float32Array(len);
    for (let i = 0; i < len; i++) {
      let sum = 0;
      for (let c = 0; c < rawChannels.length; c++) {
        sum += rawChannels[c][i] ?? 0;
      }
      mono[i] = sum / rawChannels.length;
    }
    return [resampleLinear(mono, fromRate, targetRate)];
  }
  const left = resampleLinear(rawChannels[0], fromRate, targetRate);
  const right =
    rawChannels.length > 1
      ? resampleLinear(rawChannels[1], fromRate, targetRate)
      : left;
  return [left, right];
}

/**
 * Encodes Float32 PCM channel arrays into a standard RIFF/WAVE (.wav) file.
 * Supports 8-bit unsigned PCM, 16-bit signed LE PCM, and 24-bit signed LE PCM.
 */
export function encodeWavFile(
  rawChannels: Float32Array[],
  fromSampleRate: number,
  config: AudioEncodeConfig
): Uint8Array {
  const {sampleRate, bitDepth, channels} = config;
  const chData = prepareChannels(rawChannels, fromSampleRate, sampleRate, channels);
  const numFrames = chData[0].length;
  const bytesPerSample = bitDepth / 8;
  const blockAlign = channels * bytesPerSample;
  const byteRate = sampleRate * blockAlign;
  const dataSize = numFrames * blockAlign;
  const padByte = dataSize % 2;
  const riffChunkSize = 36 + dataSize + padByte;

  const buf = new ArrayBuffer(8 + riffChunkSize);
  const view = new DataView(buf);
  const bytes = new Uint8Array(buf);

  writeAscii(bytes, 0, 'RIFF');
  view.setUint32(4, riffChunkSize, true);
  writeAscii(bytes, 8, 'WAVE');

  // fmt chunk
  writeAscii(bytes, 12, 'fmt ');
  view.setUint32(16, 16, true); // PCM fmt size
  view.setUint16(20, 1, true); // AudioFormat = 1 (PCM)
  view.setUint16(22, channels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, byteRate, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, bitDepth, true);

  // data chunk
  writeAscii(bytes, 36, 'data');
  view.setUint32(40, dataSize, true);

  let pos = 44;
  for (let i = 0; i < numFrames; i++) {
    for (let c = 0; c < channels; c++) {
      const s = clampSample(chData[c][i]);
      if (bitDepth === 8) {
        // WAV 8-bit PCM is unsigned [0..255]
        bytes[pos++] = Math.round((s + 1) * 127.5);
      } else if (bitDepth === 16) {
        const v = s < 0 ? Math.round(s * 0x8000) : Math.round(s * 0x7fff);
        view.setInt16(pos, v, true);
        pos += 2;
      } else {
        // 24-bit signed little-endian PCM
        const v = s < 0 ? Math.round(s * 0x800000) : Math.round(s * 0x7fffff);
        bytes[pos++] = v & 0xff;
        bytes[pos++] = (v >>> 8) & 0xff;
        bytes[pos++] = (v >>> 16) & 0xff;
      }
    }
  }

  return bytes;
}

/**
 * Encodes Float32 PCM channel arrays into a standard Apple FORM/AIFF (.aiff) file.
 * Supports 8-bit signed PCM, 16-bit signed BE PCM, and 24-bit signed BE PCM.
 */
export function encodeAiffFile(
  rawChannels: Float32Array[],
  fromSampleRate: number,
  config: AudioEncodeConfig
): Uint8Array {
  const {sampleRate, bitDepth, channels} = config;
  const chData = prepareChannels(rawChannels, fromSampleRate, sampleRate, channels);
  const numFrames = chData[0].length;
  const bytesPerSample = bitDepth / 8;
  const soundDataSize = numFrames * channels * bytesPerSample;
  const ssndChunkPayload = 8 + soundDataSize; // offset (4) + blockSize (4) + PCM
  const padByte = ssndChunkPayload % 2;

  // FORM (12) + COMM (26) + SSND header (8) + ssndChunkPayload + pad
  const formBodySize = 4 + (8 + 18) + (8 + ssndChunkPayload + padByte);
  const buf = new ArrayBuffer(8 + formBodySize);
  const view = new DataView(buf);
  const bytes = new Uint8Array(buf);

  writeAscii(bytes, 0, 'FORM');
  view.setUint32(4, formBodySize, false);
  writeAscii(bytes, 8, 'AIFF');

  // COMM chunk (18-byte payload)
  writeAscii(bytes, 12, 'COMM');
  view.setUint32(16, 18, false);
  view.setUint16(20, channels, false); // numChannels
  view.setUint32(22, numFrames, false); // numSampleFrames
  view.setUint16(26, bitDepth, false); // sampleSize
  writeIeee754Extended80(view, 28, sampleRate); // sampleRate (80-bit IEEE 754)

  // SSND chunk
  writeAscii(bytes, 38, 'SSND');
  view.setUint32(42, ssndChunkPayload, false);
  view.setUint32(46, 0, false); // offset
  view.setUint32(50, 0, false); // blockSize

  let pos = 54;
  for (let i = 0; i < numFrames; i++) {
    for (let c = 0; c < channels; c++) {
      const s = clampSample(chData[c][i]);
      if (bitDepth === 8) {
        // AIFF 8-bit PCM is signed [-128..127]
        const v = s < 0 ? Math.round(s * 128) : Math.round(s * 127);
        view.setInt8(pos++, Math.max(-128, Math.min(127, v)));
      } else if (bitDepth === 16) {
        const v = s < 0 ? Math.round(s * 0x8000) : Math.round(s * 0x7fff);
        view.setInt16(pos, v, false);
        pos += 2;
      } else {
        // 24-bit signed big-endian PCM
        const v = s < 0 ? Math.round(s * 0x800000) : Math.round(s * 0x7fffff);
        bytes[pos++] = (v >>> 16) & 0xff;
        bytes[pos++] = (v >>> 8) & 0xff;
        bytes[pos++] = v & 0xff;
      }
    }
  }

  return bytes;
}

/**
 * Encodes Float32 PCM channel arrays into an MPEG-1/2 Audio Layer III (.mp3) file
 * using the LAME WebAssembly encoder.
 */
export async function encodeMp3File(
  rawChannels: Float32Array[],
  fromSampleRate: number,
  config: AudioEncodeConfig
): Promise<Uint8Array> {
  const targetRate = resolveMp3SampleRate(config.sampleRate);
  const channels = config.channels;
  const bitrate = config.mp3Bitrate ?? 192;
  const chData = prepareChannels(rawChannels, fromSampleRate, targetRate, channels);
  const numFrames = chData[0]?.length ?? 0;
  if (numFrames === 0) {
    return new Uint8Array(0);
  }

  const encoder = await createMp3Encoder();
  encoder.configure({
    channels,
    sampleRate: targetRate,
    outputSampleRate: targetRate,
    bitrate,
  });

  const chunks: Uint8Array[] = [];
  let totalBytes = 0;
  const blockSize = 16384;

  for (let offset = 0; offset < numFrames; offset += blockSize) {
    const end = Math.min(numFrames, offset + blockSize);
    const slice =
      channels === 2
        ? [chData[0].subarray(offset, end), chData[1].subarray(offset, end)]
        : [chData[0].subarray(offset, end)];
    const encodedView = encoder.encode(slice);
    if (encodedView.byteLength > 0) {
      const copy = new Uint8Array(encodedView);
      chunks.push(copy);
      totalBytes += copy.byteLength;
    }
  }

  const finalView = encoder.finalize();
  if (finalView.byteLength > 0) {
    const copy = new Uint8Array(finalView);
    chunks.push(copy);
    totalBytes += copy.byteLength;
  }

  const out = new Uint8Array(totalBytes);
  let pos = 0;
  for (const chunk of chunks) {
    out.set(chunk, pos);
    pos += chunk.byteLength;
  }
  return out;
}

export function encodeRecordedAudioBlob(
  rawChannels: Float32Array[],
  fromSampleRate: number,
  config: AudioEncodeConfig
): {blob: Blob; ext: string; byteLength: number} {
  if (config.format === 'aiff') {
    const bytes = encodeAiffFile(rawChannels, fromSampleRate, config);
    return {
      blob: new Blob([bytes.buffer as ArrayBuffer], {type: 'audio/aiff'}),
      ext: 'aiff',
      byteLength: bytes.byteLength,
    };
  }
  const bytes = encodeWavFile(rawChannels, fromSampleRate, config);
  return {
    blob: new Blob([bytes.buffer as ArrayBuffer], {type: 'audio/wav'}),
    ext: 'wav',
    byteLength: bytes.byteLength,
  };
}

export async function encodeRecordedAudioBlobAsync(
  rawChannels: Float32Array[],
  fromSampleRate: number,
  config: AudioEncodeConfig
): Promise<{blob: Blob; ext: string; byteLength: number}> {
  if (config.format === 'mp3') {
    const bytes = await encodeMp3File(rawChannels, fromSampleRate, config);
    return {
      blob: new Blob([bytes.buffer as ArrayBuffer], {type: 'audio/mpeg'}),
      ext: 'mp3',
      byteLength: bytes.byteLength,
    };
  }
  return encodeRecordedAudioBlob(rawChannels, fromSampleRate, config);
}

export function estimateAudioFileBytes(
  durationSec: number,
  config: AudioEncodeConfig
): number {
  if (config.format === 'mp3') {
    const kbps = config.mp3Bitrate ?? 192;
    const effectiveSr = resolveMp3SampleRate(config.sampleRate);
    const maxKbps = effectiveSr < 16000 ? 160 : kbps;
    return Math.max(417, Math.round((durationSec * maxKbps * 1000) / 8));
  }
  const bytesPerSec = config.sampleRate * config.channels * (config.bitDepth / 8);
  return Math.max(44, Math.round(durationSec * bytesPerSec) + 54);
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
