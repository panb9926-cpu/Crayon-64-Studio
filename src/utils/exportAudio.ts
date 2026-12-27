export interface FrameAudioActivity {
  strokeDistance: number;
  avgSpeed: number; // 0..1
  avgPressure: number; // 0..1
  isSide: boolean;
  isEndTap?: boolean;
  isPageFlip?: boolean;
}

export interface Mp4AudioChunk {
  data: Uint8Array;
  sampleCount: number; // in audio timescale (sampleRate)
}

export interface Mp4AudioTrackData {
  sampleRate: number;
  numberOfChannels: number;
  asc: Uint8Array;
  chunks: Mp4AudioChunk[];
}

/**
 * Deterministic Xorshift32 PRNG so synthesized audio is pure and reproducible.
 */
function createRng(seed = 0x517cc1b7): () => number {
  let s = seed >>> 0 || 1;
  return () => {
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    return ((s >>> 0) / 0x100000000) * 2 - 1;
  };
}

/**
 * Synthesizes mono Float32 PCM audio (-1..1) matching wax-on-paper drawing strokes,
 * end-of-stroke crayon taps, and cel flipbook page transitions.
 */
export function synthesizeCrayonAudioSamples(
  activities: FrameAudioActivity[],
  fps: number,
  sampleRate: number
): Float32Array {
  if (activities.length === 0 || fps <= 0 || sampleRate <= 0) {
    return new Float32Array(0);
  }

  const samplesPerFrame = sampleRate / fps;
  const totalSamples = Math.max(1, Math.round(activities.length * samplesPerFrame));
  const out = new Float32Array(totalSamples);
  const rand = createRng(0x64c9a713);

  // Pink-ish paper grain filter state + bandpass-like resonator state
  let b0 = 0;
  let b1 = 0;
  let b2 = 0;
  let lp = 0;
  let hpPrevX = 0;
  let hpPrevY = 0;

  let smoothedAmp = 0;
  let smoothedCutoff = 0.25;
  let tapEnv = 0;
  let flipEnv = 0;
  let prevFrameIdx = -1;

  const invSr = 1 / sampleRate;

  for (let i = 0; i < totalSamples; i++) {
    const fFloat = i / samplesPerFrame;
    const fIdx = Math.min(activities.length - 1, Math.floor(fFloat));
    const act = activities[fIdx];

    if (fIdx !== prevFrameIdx) {
      prevFrameIdx = fIdx;
      if (act.isEndTap) {
        tapEnv = Math.max(tapEnv, 0.34);
      }
      if (act.isPageFlip) {
        flipEnv = Math.max(flipEnv, 0.28);
      }
    }

    // Target stroke scrub energy from distance covered during this frame
    const clampedPressure = Math.max(0, Math.min(1, act.avgPressure));
    const clampedSpeed = Math.max(0, Math.min(1, act.avgSpeed));
    const distFactor = Math.min(1, Math.sqrt(Math.max(0, act.strokeDistance) / 140));
    const pressureGain = 0.55 + 0.45 * clampedPressure;
    const speedGain = 0.65 + 0.35 * clampedSpeed;
    const sideGain = act.isSide ? 1.18 : 1.0;

    // Gentle tactile micro-oscillation mimicking tooth-bump friction inside a frame
    const phase =
      i * invSr * (18 + clampedSpeed * 26 + clampedPressure * 14) * Math.PI * 2;
    const toothRipple = act.strokeDistance > 0 ? 0.84 + 0.16 * Math.sin(phase) : 1;

    const targetAmp =
      act.strokeDistance > 0.5
        ? Math.min(0.42, 0.16 * distFactor * pressureGain * speedGain * sideGain * toothRipple)
        : 0;

    // Base cutoff for low-pass (scaled by speed and hand pressure)
    const centerHz = act.isSide
      ? 840 + clampedSpeed * 520 + clampedPressure * 260
      : 1120 + clampedSpeed * 1120 + clampedPressure * 420;
    const targetAlpha = Math.min(0.75, (2 * Math.PI * centerHz) * invSr);

    // Smooth gain envelope (~12ms attack / release) to avoid frame boundary clicks
    const envRate = targetAmp > smoothedAmp ? 0.008 : 0.0045;
    smoothedAmp += (targetAmp - smoothedAmp) * envRate;
    smoothedCutoff += (targetAlpha - smoothedCutoff) * 0.01;

    const white = rand();
    b0 = 0.99765 * b0 + white * 0.099046;
    b1 = 0.963 * b1 + white * 0.2965164;
    b2 = 0.57 * b2 + white * 1.0526913;
    const pink = (b0 + b1 + b2 + white * 0.1848) * 0.22;

    // Band-shape wax grain: low-pass follow + high-pass remove sub-rumble (<180Hz)
    lp += (pink - lp) * smoothedCutoff;
    const hpOut = 0.96 * (hpPrevY + lp - hpPrevX);
    hpPrevX = lp;
    hpPrevY = hpOut;

    let sample = hpOut * smoothedAmp * 2.2;

    // Soft crayon-lift wood/wax tap right as strokes conclude
    if (tapEnv > 0.001) {
      const tapTone = Math.sin(2 * Math.PI * 390 * (i * invSr));
      sample += (tapTone * 0.55 + white * 0.25) * tapEnv * 0.35;
      tapEnv *= Math.exp(-38 * invSr);
    }

    // Crisp dry paper flutter when turning a flipbook page
    if (flipEnv > 0.001) {
      const flutterNoise = white * 0.45 + pink * 0.65;
      sample += flutterNoise * flipEnv * 0.32;
      flipEnv *= Math.exp(-26 * invSr);
    }

    // Gentle soft-clip limiter
    if (sample > 0.92) sample = 0.92 + Math.tanh(sample - 0.92) * 0.07;
    else if (sample < -0.92) sample = -0.92 + Math.tanh(sample + 0.92) * 0.07;

    out[i] = sample;
  }

  // Short 10ms fade-in/out at boundaries for clean loop/file ends
  const fadeSamples = Math.min(Math.floor(sampleRate * 0.01), Math.floor(totalSamples / 4));
  for (let i = 0; i < fadeSamples; i++) {
    const g = i / fadeSamples;
    out[i] *= g;
    out[totalSamples - 1 - i] *= g;
  }

  return out;
}

export function float32ToInt16LE(samples: Float32Array): Uint8Array {
  const bytes = new Uint8Array(samples.length * 2);
  const view = new DataView(bytes.buffer);
  for (let i = 0; i < samples.length; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    const pcm = s < 0 ? Math.round(s * 32768) : Math.round(s * 32767);
    view.setInt16(i * 2, pcm, true);
  }
  return bytes;
}

export function float32ToInt16BE(samples: Float32Array): Uint8Array {
  const bytes = new Uint8Array(samples.length * 2);
  const view = new DataView(bytes.buffer);
  for (let i = 0; i < samples.length; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    const pcm = s < 0 ? Math.round(s * 32768) : Math.round(s * 32767);
    view.setInt16(i * 2, pcm, false);
  }
  return bytes;
}

/**
 * Fallback standard AAC-LC 44.1 kHz Mono AudioSpecificConfig (0x12 0x08).
 */
function buildDefaultAacLcAsc(sampleRate: number, channels: number): Uint8Array {
  const srTable = [
    96000, 88200, 64000, 48000, 44100, 32000, 24000, 22050, 16000, 12000, 11025, 8000, 7350,
  ];
  let srIdx = srTable.indexOf(sampleRate);
  if (srIdx < 0) srIdx = 4; // 44100
  const aot = 2; // AAC-LC
  const chCfg = Math.max(1, Math.min(7, channels));
  const b0 = ((aot & 0x1f) << 3) | ((srIdx >>> 1) & 0x07);
  const b1 = ((srIdx & 0x01) << 7) | ((chCfg & 0x0f) << 3);
  return new Uint8Array([b0, b1]);
}

/**
 * Attempts hardware/browser AAC-LC encoding via WebCodecs AudioEncoder for MP4 export.
 * Returns null cleanly if AudioEncoder or AAC encoding is unsupported in the environment.
 */
export async function tryEncodeAacForMp4(
  samples: Float32Array,
  sampleRate = 44100
): Promise<Mp4AudioTrackData | null> {
  if (
    samples.length === 0 ||
    typeof AudioEncoder === 'undefined' ||
    typeof AudioData === 'undefined'
  ) {
    return null;
  }

  const numberOfChannels = 1;
  const config: AudioEncoderConfig = {
    codec: 'mp4a.40.2',
    sampleRate,
    numberOfChannels,
    bitrate: 96_000,
  };

  try {
    const support = await AudioEncoder.isConfigSupported(config);
    if (!support.supported) {
      return null;
    }
  } catch {
    return null;
  }

  let asc: Uint8Array | null = null;
  const chunks: Mp4AudioChunk[] = [];
  let encoderError: unknown = null;

  const encoder = new AudioEncoder({
    output: (chunk, meta) => {
      const desc = meta?.decoderConfig?.description;
      if (desc && !asc) {
        if (desc instanceof ArrayBuffer) {
          asc = new Uint8Array(desc.slice(0));
        } else if (ArrayBuffer.isView(desc)) {
          asc = new Uint8Array(
            desc.buffer.slice(desc.byteOffset, desc.byteOffset + desc.byteLength)
          );
        }
      }
      const data = new Uint8Array(chunk.byteLength);
      chunk.copyTo(data);
      const durationUs = chunk.duration ?? Math.round((1024 / sampleRate) * 1_000_000);
      const sampleCount = Math.max(
        1,
        Math.round((durationUs * sampleRate) / 1_000_000)
      );
      chunks.push({data, sampleCount});
    },
    error: (err) => {
      encoderError = err;
    },
  });

  try {
    encoder.configure(config);
    const frameBlockSize = 1024;
    for (let offset = 0; offset < samples.length; offset += frameBlockSize) {
      if (encoderError) throw encoderError;
      const count = Math.min(frameBlockSize, samples.length - offset);
      const slice = samples.slice(offset, offset + count);
      const timestampUs = Math.round((offset / sampleRate) * 1_000_000);
      const audioData = new AudioData({
        format: 'f32',
        sampleRate,
        numberOfFrames: count,
        numberOfChannels,
        timestamp: timestampUs,
        data: slice,
      });
      try {
        encoder.encode(audioData);
      } finally {
        audioData.close();
      }
      if ((offset / frameBlockSize) % 16 === 0) {
        await new Promise((r) => setTimeout(r, 0));
      }
    }

    await encoder.flush();
    if (encoderError || chunks.length === 0) {
      return null;
    }

    return {
      sampleRate,
      numberOfChannels,
      asc: asc ?? buildDefaultAacLcAsc(sampleRate, numberOfChannels),
      chunks,
    };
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
