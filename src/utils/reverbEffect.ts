export type ReverbPresetId =
  | 'off'
  | 'room'
  | 'plate'
  | 'hall'
  | 'cathedral'
  | 'cave';

export interface ReverbConfig {
  preset: ReverbPresetId;
  wetMix: number; // 0 .. 1
  decaySec: number; // 0.3 .. 5.0
}

export interface ReverbPresetMeta {
  id: ReverbPresetId;
  label: string;
  description: string;
  defaultWet: number;
  defaultDecaySec: number;
  preDelayMs: number;
  damping: number; // 0..1 low-pass damping strength on tail
  echoDensity: number;
}

export const REVERB_PRESETS: readonly ReverbPresetMeta[] = [
  {
    id: 'off',
    label: 'Dry (Off)',
    description: 'No reverb effect (pure direct audio)',
    defaultWet: 0,
    defaultDecaySec: 0.8,
    preDelayMs: 0,
    damping: 0.4,
    echoDensity: 0.5,
  },
  {
    id: 'room',
    label: 'Warm Room',
    description: 'Cozy art studio room ambiance with soft early reflections',
    defaultWet: 0.28,
    defaultDecaySec: 0.75,
    preDelayMs: 8,
    damping: 0.55,
    echoDensity: 0.65,
  },
  {
    id: 'plate',
    label: 'Studio Plate',
    description: 'Smooth bright vintage metal plate shimmer',
    defaultWet: 0.35,
    defaultDecaySec: 1.25,
    preDelayMs: 4,
    damping: 0.24,
    echoDensity: 0.92,
  },
  {
    id: 'hall',
    label: 'Concert Hall',
    description: 'Spacious wooden recital hall with lush stereo tail',
    defaultWet: 0.42,
    defaultDecaySec: 2.1,
    preDelayMs: 22,
    damping: 0.42,
    echoDensity: 0.8,
  },
  {
    id: 'cathedral',
    label: 'Cathedral',
    description: 'Grand stone vault with long, soaring decay',
    defaultWet: 0.55,
    defaultDecaySec: 3.6,
    preDelayMs: 36,
    damping: 0.36,
    echoDensity: 0.88,
  },
  {
    id: 'cave',
    label: 'Echo Cave',
    description: 'Deep cavern with distinct slapback echoes and warm tail',
    defaultWet: 0.5,
    defaultDecaySec: 2.8,
    preDelayMs: 54,
    damping: 0.62,
    echoDensity: 0.5,
  },
] as const;

export const DEFAULT_REVERB_CONFIG: ReverbConfig = {
  preset: 'off',
  wetMix: 0.35,
  decaySec: 1.4,
};

export function getReverbPresetMeta(id: ReverbPresetId): ReverbPresetMeta {
  return REVERB_PRESETS.find((p) => p.id === id) ?? REVERB_PRESETS[0];
}

export function normalizeReverbConfig(
  partial: Partial<ReverbConfig> | null | undefined
): ReverbConfig {
  if (!partial) return {...DEFAULT_REVERB_CONFIG};
  const validIds = REVERB_PRESETS.map((p) => p.id);
  const preset: ReverbPresetId =
    partial.preset && validIds.includes(partial.preset) ? partial.preset : 'off';
  const wetMix =
    typeof partial.wetMix === 'number' && Number.isFinite(partial.wetMix)
      ? Math.max(0, Math.min(1, partial.wetMix))
      : DEFAULT_REVERB_CONFIG.wetMix;
  const decaySec =
    typeof partial.decaySec === 'number' && Number.isFinite(partial.decaySec)
      ? Math.max(0.3, Math.min(5.0, partial.decaySec))
      : DEFAULT_REVERB_CONFIG.decaySec;
  return {preset, wetMix, decaySec};
}

/**
 * Generates a realistic stereo impulse response AudioBuffer for Web Audio ConvolverNode.
 * Combines pre-delay, discrete early reflections, and damped diffuse exponential decay.
 */
export function createReverbImpulseBuffer(
  ctx: BaseAudioContext,
  config: ReverbConfig
): AudioBuffer {
  const meta = getReverbPresetMeta(config.preset);
  const sr = ctx.sampleRate || 44100;
  const decaySec = Math.max(0.25, Math.min(5.5, config.decaySec));
  const totalSec = Math.min(6.0, decaySec + meta.preDelayMs / 1000);
  const length = Math.max(128, Math.floor(sr * totalSec));
  const buffer = ctx.createBuffer(2, length, sr);

  const preDelaySamples = Math.floor((meta.preDelayMs / 1000) * sr);
  // Subtle early reflections in first 12..85ms
  const tapRatios = [0.11, 0.19, 0.29, 0.43, 0.61, 0.79];

  // Deterministic pseudo-random generator for consistent impulse sheen
  let seedL = 1337;
  let seedR = 7919;
  const nextRandL = () => {
    seedL = (seedL * 1664525 + 1013904223) >>> 0;
    return (seedL / 0xffffffff) * 2 - 1;
  };
  const nextRandR = () => {
    seedR = (seedR * 1664525 + 1013904223) >>> 0;
    return (seedR / 0xffffffff) * 2 - 1;
  };

  for (let ch = 0; ch < 2; ch++) {
    const data = buffer.getChannelData(ch);
    const nextRand = ch === 0 ? nextRandL : nextRandR;
    let lpState = 0;
    // Higher damping => heavier high-frequency rolloff over time
    const alpha = Math.max(0.08, Math.min(0.95, 1 - meta.damping * 0.72));

    for (let i = preDelaySamples; i < length; i++) {
      const tNorm = (i - preDelaySamples) / Math.max(1, length - preDelaySamples);
      // Exponential RT60-style envelope (~-60dB at end => exp(-6.9 * tNorm))
      const env = Math.pow(1 - tNorm, 1.35) * Math.exp(-5.4 * tNorm);
      // Fade in smoothly over first 4ms after predelay to prevent clicks
      const attackSamples = Math.max(1, Math.floor(sr * 0.004));
      const attack = Math.min(1, (i - preDelaySamples) / attackSamples);

      const raw = nextRand();
      // Progressive low-pass filter softens tail highs like real room air absorption
      const dynAlpha = Math.max(0.05, alpha * (1 - tNorm * meta.damping * 0.65));
      lpState = lpState + dynAlpha * (raw - lpState);

      data[i] = lpState * env * attack * (0.42 + meta.echoDensity * 0.25);
    }

    // Add early reflection spikes for spatial room realism
    for (let t = 0; t < tapRatios.length; t++) {
      const stereoOffset = ch === 0 ? 0 : Math.floor(sr * 0.0035 * ((t % 2) + 1));
      const idx =
        preDelaySamples +
        Math.floor(sr * (0.014 + tapRatios[t] * 0.075)) +
        stereoOffset;
      if (idx >= 0 && idx < length) {
        const amp = (0.36 - t * 0.045) * (ch === 0 ? 1 : -0.92);
        data[idx] += amp;
      }
    }

    // Extra distinct cavern slapback echoes for cave preset
    if (config.preset === 'cave') {
      const caveTaps = [0.14, 0.27, 0.41];
      for (let k = 0; k < caveTaps.length; k++) {
        const idx =
          Math.floor(sr * (caveTaps[k] + (ch === 1 ? 0.012 : 0)));
        if (idx >= 0 && idx < length) {
          data[idx] += 0.28 * Math.pow(0.58, k);
        }
      }
    }
  }

  return buffer;
}

/**
 * Pure-TypeScript fallback stereo comb/allpass reverb in case OfflineAudioContext is unavailable.
 */
function applyReverbFallback(
  channels: Float32Array[],
  sampleRate: number,
  config: ReverbConfig
): Float32Array[] {
  const dryL = channels[0];
  const dryR = channels[1] ?? channels[0];
  const tailSamples = Math.min(
    sampleRate * 3,
    Math.floor(sampleRate * config.decaySec * 0.75)
  );
  const outLen = dryL.length + tailSamples;
  const outL = new Float32Array(outLen);
  const outR = new Float32Array(outLen);

  const delays = [
    Math.floor(sampleRate * 0.0297),
    Math.floor(sampleRate * 0.0371),
    Math.floor(sampleRate * 0.0411),
    Math.floor(sampleRate * 0.0437),
  ];
  const feedback = Math.min(0.84, 0.35 + (config.decaySec / 5.0) * 0.46);
  const wet = config.wetMix;
  const dry = 1 - wet * 0.45;

  const bufsL = delays.map((d) => new Float32Array(Math.max(1, d)));
  const bufsR = delays.map((d) => new Float32Array(Math.max(1, d + 17)));
  const idxsL = new Int32Array(delays.length);
  const idxsR = new Int32Array(delays.length);

  for (let i = 0; i < outLen; i++) {
    const inL = i < dryL.length ? dryL[i] : 0;
    const inR = i < dryR.length ? dryR[i] : 0;
    let sumL = 0;
    let sumR = 0;
    for (let c = 0; c < delays.length; c++) {
      const bL = bufsL[c];
      const bR = bufsR[c];
      const idxL = idxsL[c];
      const idxR = idxsR[c];
      const yL = bL[idxL];
      const yR = bR[idxR];
      sumL += yL;
      sumR += yR;
      bL[idxL] = inL + yL * feedback;
      bR[idxR] = inR + yR * feedback;
      idxsL[c] = (idxL + 1) % bL.length;
      idxsR[c] = (idxR + 1) % bR.length;
    }
    outL[i] = Math.max(-1, Math.min(1, inL * dry + (sumL / delays.length) * wet));
    outR[i] = Math.max(-1, Math.min(1, inR * dry + (sumR / delays.length) * wet));
  }

  return channels.length > 1 ? [outL, outR] : [outL];
}

/**
 * Applies stereo convolution reverb non-destructively to recorded PCM channels.
 * Preserves dry transients while blending in natural space reflections & tail.
 */
export async function applyReverbToAudioChannels(
  channels: Float32Array[],
  sampleRate: number,
  config: ReverbConfig
): Promise<Float32Array[]> {
  if (
    channels.length === 0 ||
    channels[0].length === 0 ||
    config.preset === 'off' ||
    config.wetMix <= 0.005
  ) {
    return channels;
  }

  const dryL = channels[0];
  const dryR = channels[1] ?? channels[0];
  const tailSec = Math.min(2.8, Math.max(0.25, config.decaySec * 0.72));
  const tailSamples = Math.floor(sampleRate * tailSec);
  const outLength = dryL.length + tailSamples;

  const OfflineCtx =
    typeof window !== 'undefined'
      ? window.OfflineAudioContext ||
        (
          window as unknown as {
            webkitOfflineAudioContext?: typeof OfflineAudioContext;
          }
        ).webkitOfflineAudioContext
      : undefined;

  if (!OfflineCtx) {
    return applyReverbFallback(channels, sampleRate, config);
  }

  try {
    const offline = new OfflineCtx(2, outLength, sampleRate);
    const inputBuf = offline.createBuffer(2, dryL.length, sampleRate);
    inputBuf.getChannelData(0).set(dryL);
    inputBuf.getChannelData(1).set(dryR);

    const src = offline.createBufferSource();
    src.buffer = inputBuf;

    const dryGain = offline.createGain();
    dryGain.gain.value = 1 - config.wetMix * 0.38;

    const wetGain = offline.createGain();
    wetGain.gain.value = config.wetMix * 1.15;

    const convolver = offline.createConvolver();
    convolver.normalize = true;
    convolver.buffer = createReverbImpulseBuffer(offline, config);

    src.connect(dryGain);
    dryGain.connect(offline.destination);

    src.connect(convolver);
    convolver.connect(wetGain);
    wetGain.connect(offline.destination);

    src.start(0);
    const rendered = await offline.startRendering();

    const outL = new Float32Array(rendered.getChannelData(0));
    const outR = new Float32Array(rendered.getChannelData(1));

    // Gentle peak limiter pass so heavy cathedral reverb never digitally clips
    let maxPeak = 0;
    for (let i = 0; i < outL.length; i++) {
      const aL = Math.abs(outL[i]);
      const aR = Math.abs(outR[i]);
      if (aL > maxPeak) maxPeak = aL;
      if (aR > maxPeak) maxPeak = aR;
    }
    if (maxPeak > 0.96) {
      const norm = 0.96 / maxPeak;
      for (let i = 0; i < outL.length; i++) {
        outL[i] *= norm;
        outR[i] *= norm;
      }
    }

    return channels.length > 1 ? [outL, outR] : [outL];
  } catch {
    return applyReverbFallback(channels, sampleRate, config);
  }
}
