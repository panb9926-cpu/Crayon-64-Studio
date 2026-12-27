export type SmoothJazzTrackKey =
  | 'midnight-lounge-jazz'
  | 'sunset-bossa-jazz'
  | 'rainy-cafe-jazz';

const SAMPLE_RATE = 32000;
const cachedUrlMap = new Map<SmoothJazzTrackKey, string>();

export function isSmoothJazzTrack(id: string): id is SmoothJazzTrackKey {
  return (
    id === 'midnight-lounge-jazz' ||
    id === 'sunset-bossa-jazz' ||
    id === 'rainy-cafe-jazz'
  );
}

function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

function createRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface ChordBar {
  voicing: number[];
  bassNotes: {beatOffset: number; midi: number; durBeats: number; vel: number}[];
  melodyNotes: {beatOffset: number; midi: number; durBeats: number; vel: number}[];
}

interface JazzTrackSpec {
  seed: number;
  bpm: number;
  groove: 'swing' | 'bossa' | 'ballad';
  bars: ChordBar[];
}

const JAZZ_SPECS: Record<SmoothJazzTrackKey, JazzTrackSpec> = {
  'midnight-lounge-jazz': {
    seed: 104729,
    bpm: 84,
    groove: 'swing',
    bars: [
      {
        voicing: [53, 57, 60, 64, 67], // Fmaj9
        bassNotes: [
          {beatOffset: 0, midi: 41, durBeats: 0.95, vel: 0.9},
          {beatOffset: 1, midi: 43, durBeats: 0.9, vel: 0.72},
          {beatOffset: 2, midi: 45, durBeats: 0.9, vel: 0.8},
          {beatOffset: 3, midi: 48, durBeats: 0.9, vel: 0.74},
        ],
        melodyNotes: [
          {beatOffset: 0.5, midi: 72, durBeats: 1.2, vel: 0.72},
          {beatOffset: 2.0, midi: 74, durBeats: 0.6, vel: 0.65},
          {beatOffset: 2.66, midi: 76, durBeats: 1.2, vel: 0.78},
        ],
      },
      {
        voicing: [50, 56, 60, 64, 69], // D7alt / Dm9color
        bassNotes: [
          {beatOffset: 0, midi: 38, durBeats: 0.95, vel: 0.88},
          {beatOffset: 1, midi: 40, durBeats: 0.9, vel: 0.7},
          {beatOffset: 2, midi: 41, durBeats: 0.9, vel: 0.78},
          {beatOffset: 3, midi: 42, durBeats: 0.9, vel: 0.74},
        ],
        melodyNotes: [
          {beatOffset: 0.33, midi: 77, durBeats: 1.1, vel: 0.74},
          {beatOffset: 1.66, midi: 76, durBeats: 0.85, vel: 0.68},
          {beatOffset: 2.66, midi: 72, durBeats: 1.1, vel: 0.64},
        ],
      },
      {
        voicing: [55, 58, 62, 65, 69], // Gm9
        bassNotes: [
          {beatOffset: 0, midi: 43, durBeats: 0.95, vel: 0.9},
          {beatOffset: 1, midi: 45, durBeats: 0.9, vel: 0.72},
          {beatOffset: 2, midi: 46, durBeats: 0.9, vel: 0.8},
          {beatOffset: 3, midi: 49, durBeats: 0.9, vel: 0.75},
        ],
        melodyNotes: [
          {beatOffset: 0.0, midi: 74, durBeats: 1.5, vel: 0.74},
          {beatOffset: 2.0, midi: 70, durBeats: 0.7, vel: 0.66},
          {beatOffset: 2.66, midi: 72, durBeats: 1.1, vel: 0.72},
        ],
      },
      {
        voicing: [52, 58, 62, 64, 69], // C13
        bassNotes: [
          {beatOffset: 0, midi: 36, durBeats: 0.95, vel: 0.9},
          {beatOffset: 1, midi: 40, durBeats: 0.9, vel: 0.74},
          {beatOffset: 2, midi: 43, durBeats: 0.9, vel: 0.82},
          {beatOffset: 3, midi: 46, durBeats: 0.9, vel: 0.72},
        ],
        melodyNotes: [
          {beatOffset: 0.5, midi: 76, durBeats: 1.2, vel: 0.7},
          {beatOffset: 2.0, midi: 74, durBeats: 1.6, vel: 0.68},
        ],
      },
      {
        voicing: [55, 60, 64, 67, 71], // Am9
        bassNotes: [
          {beatOffset: 0, midi: 45, durBeats: 0.95, vel: 0.88},
          {beatOffset: 1, midi: 43, durBeats: 0.9, vel: 0.72},
          {beatOffset: 2, midi: 41, durBeats: 0.9, vel: 0.78},
          {beatOffset: 3, midi: 40, durBeats: 0.9, vel: 0.72},
        ],
        melodyNotes: [
          {beatOffset: 0.0, midi: 76, durBeats: 1.1, vel: 0.76},
          {beatOffset: 1.33, midi: 79, durBeats: 1.2, vel: 0.78},
          {beatOffset: 2.66, midi: 76, durBeats: 1.0, vel: 0.68},
        ],
      },
      {
        voicing: [50, 57, 60, 63, 66], // D7b9
        bassNotes: [
          {beatOffset: 0, midi: 38, durBeats: 0.95, vel: 0.88},
          {beatOffset: 1, midi: 42, durBeats: 0.9, vel: 0.74},
          {beatOffset: 2, midi: 45, durBeats: 0.9, vel: 0.8},
          {beatOffset: 3, midi: 44, durBeats: 0.9, vel: 0.72},
        ],
        melodyNotes: [
          {beatOffset: 0.5, midi: 75, durBeats: 1.2, vel: 0.72},
          {beatOffset: 2.0, midi: 74, durBeats: 0.8, vel: 0.68},
          {beatOffset: 3.0, midi: 72, durBeats: 0.85, vel: 0.66},
        ],
      },
      {
        voicing: [53, 58, 62, 65, 69], // Gm11
        bassNotes: [
          {beatOffset: 0, midi: 43, durBeats: 0.95, vel: 0.9},
          {beatOffset: 1, midi: 41, durBeats: 0.9, vel: 0.72},
          {beatOffset: 2, midi: 40, durBeats: 0.9, vel: 0.78},
          {beatOffset: 3, midi: 39, durBeats: 0.9, vel: 0.75},
        ],
        melodyNotes: [
          {beatOffset: 0.0, midi: 70, durBeats: 1.4, vel: 0.72},
          {beatOffset: 1.66, midi: 74, durBeats: 1.1, vel: 0.74},
          {beatOffset: 3.0, midi: 72, durBeats: 0.85, vel: 0.66},
        ],
      },
      {
        voicing: [52, 58, 62, 65, 69], // C13sus4 -> resolve
        bassNotes: [
          {beatOffset: 0, midi: 36, durBeats: 0.95, vel: 0.9},
          {beatOffset: 1, midi: 38, durBeats: 0.9, vel: 0.72},
          {beatOffset: 2, midi: 40, durBeats: 0.9, vel: 0.8},
          {beatOffset: 3, midi: 42, durBeats: 0.9, vel: 0.75},
        ],
        melodyNotes: [
          {beatOffset: 0.33, midi: 69, durBeats: 1.4, vel: 0.72},
          {beatOffset: 2.0, midi: 70, durBeats: 0.75, vel: 0.65},
          {beatOffset: 2.75, midi: 69, durBeats: 1.1, vel: 0.68},
        ],
      },
    ],
  },
  'sunset-bossa-jazz': {
    seed: 228913,
    bpm: 96,
    groove: 'bossa',
    bars: [
      {
        voicing: [52, 55, 59, 62, 67], // Cmaj9
        bassNotes: [
          {beatOffset: 0, midi: 36, durBeats: 1.4, vel: 0.92},
          {beatOffset: 1.5, midi: 43, durBeats: 0.45, vel: 0.65},
          {beatOffset: 2.0, midi: 43, durBeats: 1.4, vel: 0.82},
          {beatOffset: 3.5, midi: 40, durBeats: 0.45, vel: 0.64},
        ],
        melodyNotes: [
          {beatOffset: 0.5, midi: 76, durBeats: 1.2, vel: 0.72},
          {beatOffset: 2.0, midi: 74, durBeats: 0.8, vel: 0.68},
          {beatOffset: 3.0, midi: 72, durBeats: 0.85, vel: 0.66},
        ],
      },
      {
        voicing: [55, 58, 61, 64, 69], // A7b9 / A13
        bassNotes: [
          {beatOffset: 0, midi: 45, durBeats: 1.4, vel: 0.9},
          {beatOffset: 1.5, midi: 40, durBeats: 0.45, vel: 0.64},
          {beatOffset: 2.0, midi: 40, durBeats: 1.4, vel: 0.8},
          {beatOffset: 3.5, midi: 45, durBeats: 0.45, vel: 0.68},
        ],
        melodyNotes: [
          {beatOffset: 0.5, midi: 73, durBeats: 1.3, vel: 0.72},
          {beatOffset: 2.5, midi: 71, durBeats: 1.2, vel: 0.68},
        ],
      },
      {
        voicing: [53, 57, 60, 64, 69], // Dm9
        bassNotes: [
          {beatOffset: 0, midi: 38, durBeats: 1.4, vel: 0.92},
          {beatOffset: 1.5, midi: 45, durBeats: 0.45, vel: 0.65},
          {beatOffset: 2.0, midi: 45, durBeats: 1.4, vel: 0.82},
          {beatOffset: 3.5, midi: 41, durBeats: 0.45, vel: 0.64},
        ],
        melodyNotes: [
          {beatOffset: 0.0, midi: 72, durBeats: 1.0, vel: 0.74},
          {beatOffset: 1.5, midi: 74, durBeats: 1.0, vel: 0.72},
          {beatOffset: 2.75, midi: 77, durBeats: 1.1, vel: 0.76},
        ],
      },
      {
        voicing: [53, 59, 62, 64, 69], // G13
        bassNotes: [
          {beatOffset: 0, midi: 43, durBeats: 1.4, vel: 0.9},
          {beatOffset: 1.5, midi: 38, durBeats: 0.45, vel: 0.66},
          {beatOffset: 2.0, midi: 38, durBeats: 1.4, vel: 0.8},
          {beatOffset: 3.5, midi: 43, durBeats: 0.45, vel: 0.68},
        ],
        melodyNotes: [
          {beatOffset: 0.5, midi: 76, durBeats: 1.4, vel: 0.74},
          {beatOffset: 2.5, midi: 74, durBeats: 1.2, vel: 0.68},
        ],
      },
      {
        voicing: [55, 59, 62, 66, 71], // Em9
        bassNotes: [
          {beatOffset: 0, midi: 40, durBeats: 1.4, vel: 0.9},
          {beatOffset: 1.5, midi: 47, durBeats: 0.45, vel: 0.64},
          {beatOffset: 2.0, midi: 47, durBeats: 1.4, vel: 0.8},
          {beatOffset: 3.5, midi: 43, durBeats: 0.45, vel: 0.65},
        ],
        melodyNotes: [
          {beatOffset: 0.0, midi: 79, durBeats: 1.2, vel: 0.76},
          {beatOffset: 1.5, midi: 76, durBeats: 1.1, vel: 0.7},
          {beatOffset: 2.75, midi: 74, durBeats: 1.0, vel: 0.66},
        ],
      },
      {
        voicing: [55, 58, 61, 65, 69], // A7b13
        bassNotes: [
          {beatOffset: 0, midi: 45, durBeats: 1.4, vel: 0.88},
          {beatOffset: 1.5, midi: 40, durBeats: 0.45, vel: 0.64},
          {beatOffset: 2.0, midi: 40, durBeats: 1.4, vel: 0.8},
          {beatOffset: 3.5, midi: 44, durBeats: 0.45, vel: 0.66},
        ],
        melodyNotes: [
          {beatOffset: 0.5, midi: 72, durBeats: 1.2, vel: 0.72},
          {beatOffset: 2.0, midi: 73, durBeats: 1.4, vel: 0.72},
        ],
      },
      {
        voicing: [53, 57, 60, 64, 69], // Dm9
        bassNotes: [
          {beatOffset: 0, midi: 38, durBeats: 1.4, vel: 0.9},
          {beatOffset: 1.5, midi: 45, durBeats: 0.45, vel: 0.64},
          {beatOffset: 2.0, midi: 45, durBeats: 1.4, vel: 0.8},
          {beatOffset: 3.5, midi: 41, durBeats: 0.45, vel: 0.65},
        ],
        melodyNotes: [
          {beatOffset: 0.0, midi: 77, durBeats: 1.1, vel: 0.76},
          {beatOffset: 1.5, midi: 76, durBeats: 1.0, vel: 0.7},
          {beatOffset: 2.75, midi: 74, durBeats: 1.0, vel: 0.66},
        ],
      },
      {
        voicing: [53, 57, 60, 62, 67], // G9sus4 -> resolve
        bassNotes: [
          {beatOffset: 0, midi: 43, durBeats: 1.4, vel: 0.9},
          {beatOffset: 1.5, midi: 38, durBeats: 0.45, vel: 0.64},
          {beatOffset: 2.0, midi: 38, durBeats: 1.4, vel: 0.8},
          {beatOffset: 3.5, midi: 41, durBeats: 0.45, vel: 0.68},
        ],
        melodyNotes: [
          {beatOffset: 0.5, midi: 74, durBeats: 1.3, vel: 0.72},
          {beatOffset: 2.5, midi: 71, durBeats: 1.2, vel: 0.68},
        ],
      },
    ],
  },
  'rainy-cafe-jazz': {
    seed: 519283,
    bpm: 74,
    groove: 'ballad',
    bars: [
      {
        voicing: [51, 55, 58, 62, 65], // Ebmaj9
        bassNotes: [
          {beatOffset: 0, midi: 39, durBeats: 1.8, vel: 0.9},
          {beatOffset: 2.0, midi: 46, durBeats: 1.8, vel: 0.76},
        ],
        melodyNotes: [
          {beatOffset: 0.5, midi: 74, durBeats: 1.4, vel: 0.72},
          {beatOffset: 2.5, midi: 75, durBeats: 1.3, vel: 0.7},
        ],
      },
      {
        voicing: [53, 58, 62, 63, 67], // Cm11
        bassNotes: [
          {beatOffset: 0, midi: 36, durBeats: 1.8, vel: 0.9},
          {beatOffset: 2.0, midi: 43, durBeats: 0.9, vel: 0.74},
          {beatOffset: 3.0, midi: 46, durBeats: 0.9, vel: 0.72},
        ],
        melodyNotes: [
          {beatOffset: 0.0, midi: 79, durBeats: 1.6, vel: 0.76},
          {beatOffset: 2.0, midi: 77, durBeats: 0.85, vel: 0.7},
          {beatOffset: 3.0, midi: 75, durBeats: 0.85, vel: 0.66},
        ],
      },
      {
        voicing: [51, 56, 60, 63, 67], // Abmaj9
        bassNotes: [
          {beatOffset: 0, midi: 44, durBeats: 1.8, vel: 0.88},
          {beatOffset: 2.0, midi: 39, durBeats: 1.8, vel: 0.76},
        ],
        melodyNotes: [
          {beatOffset: 0.5, midi: 72, durBeats: 1.5, vel: 0.72},
          {beatOffset: 2.5, midi: 74, durBeats: 1.3, vel: 0.7},
        ],
      },
      {
        voicing: [53, 59, 62, 64, 68], // G7alt
        bassNotes: [
          {beatOffset: 0, midi: 43, durBeats: 1.8, vel: 0.9},
          {beatOffset: 2.0, midi: 41, durBeats: 0.9, vel: 0.75},
          {beatOffset: 3.0, midi: 38, durBeats: 0.9, vel: 0.74},
        ],
        melodyNotes: [
          {beatOffset: 0.0, midi: 75, durBeats: 1.4, vel: 0.74},
          {beatOffset: 2.0, midi: 74, durBeats: 1.6, vel: 0.68},
        ],
      },
      {
        voicing: [51, 55, 58, 62, 67], // Cm9
        bassNotes: [
          {beatOffset: 0, midi: 36, durBeats: 1.8, vel: 0.9},
          {beatOffset: 2.0, midi: 43, durBeats: 1.8, vel: 0.78},
        ],
        melodyNotes: [
          {beatOffset: 0.5, midi: 75, durBeats: 1.3, vel: 0.74},
          {beatOffset: 2.25, midi: 74, durBeats: 0.75, vel: 0.68},
          {beatOffset: 3.0, midi: 72, durBeats: 0.9, vel: 0.66},
        ],
      },
      {
        voicing: [52, 57, 60, 62, 69], // F13
        bassNotes: [
          {beatOffset: 0, midi: 41, durBeats: 1.8, vel: 0.9},
          {beatOffset: 2.0, midi: 45, durBeats: 0.9, vel: 0.76},
          {beatOffset: 3.0, midi: 48, durBeats: 0.9, vel: 0.74},
        ],
        melodyNotes: [
          {beatOffset: 0.0, midi: 74, durBeats: 1.5, vel: 0.74},
          {beatOffset: 2.0, midi: 72, durBeats: 1.6, vel: 0.68},
        ],
      },
      {
        voicing: [51, 56, 60, 63, 67], // Fm9
        bassNotes: [
          {beatOffset: 0, midi: 41, durBeats: 1.8, vel: 0.9},
          {beatOffset: 2.0, midi: 44, durBeats: 1.8, vel: 0.76},
        ],
        melodyNotes: [
          {beatOffset: 0.5, midi: 70, durBeats: 1.4, vel: 0.72},
          {beatOffset: 2.5, midi: 72, durBeats: 1.3, vel: 0.7},
        ],
      },
      {
        voicing: [51, 56, 58, 60, 65], // Bb13sus4
        bassNotes: [
          {beatOffset: 0, midi: 46, durBeats: 1.8, vel: 0.9},
          {beatOffset: 2.0, midi: 41, durBeats: 0.9, vel: 0.76},
          {beatOffset: 3.0, midi: 44, durBeats: 0.9, vel: 0.74},
        ],
        melodyNotes: [
          {beatOffset: 0.0, midi: 74, durBeats: 1.6, vel: 0.72},
          {beatOffset: 2.25, midi: 70, durBeats: 1.4, vel: 0.66},
        ],
      },
    ],
  },
};

function addRhodesVoice(
  left: Float32Array,
  right: Float32Array,
  totalSamples: number,
  startSample: number,
  durSamples: number,
  freq: number,
  gain: number,
  pan: number // -1 .. +1
): void {
  const twoPiF = (Math.PI * 2 * freq) / SAMPLE_RATE;
  const bellFreq = twoPiF * 4.01;
  const warm2 = twoPiF * 2;
  const panL = Math.cos(((pan + 1) * Math.PI) / 4);
  const panR = Math.sin(((pan + 1) * Math.PI) / 4);
  const attackSamples = Math.max(1, Math.round(0.012 * SAMPLE_RATE));
  const releaseSamples = Math.max(1, Math.round(0.18 * SAMPLE_RATE));
  const decayRate = 2.1 / SAMPLE_RATE;
  const bellDecay = 22 / SAMPLE_RATE;

  for (let n = 0; n < durSamples; n++) {
    const idx = (startSample + n) % totalSamples;
    const attack = n < attackSamples ? n / attackSamples : 1;
    const relRemain = durSamples - n;
    const release = relRemain < releaseSamples ? relRemain / releaseSamples : 1;
    const env = attack * release * Math.exp(-n * decayRate);
    if (env < 0.0005) continue;

    // Warm electric piano: rounded fundamental + gentle 2nd + fading bell tine
    const tine = Math.sin(bellFreq * n) * Math.exp(-n * bellDecay) * 0.16;
    const sample =
      (Math.sin(twoPiF * n) * 0.78 + Math.sin(warm2 * n) * 0.14 + tine) *
      env *
      gain;
    left[idx] += sample * panL;
    right[idx] += sample * panR;
  }
}

function addUprightBassNote(
  left: Float32Array,
  right: Float32Array,
  totalSamples: number,
  startSample: number,
  durSamples: number,
  freq: number,
  gain: number
): void {
  const twoPiF = (Math.PI * 2 * freq) / SAMPLE_RATE;
  const attackSamples = Math.max(1, Math.round(0.01 * SAMPLE_RATE));
  const releaseSamples = Math.max(1, Math.round(0.08 * SAMPLE_RATE));
  const decayRate = 2.8 / SAMPLE_RATE;
  const pluckDecay = 16 / SAMPLE_RATE;

  for (let n = 0; n < durSamples; n++) {
    const idx = (startSample + n) % totalSamples;
    const attack = n < attackSamples ? n / attackSamples : 1;
    const relRemain = durSamples - n;
    const release = relRemain < releaseSamples ? relRemain / releaseSamples : 1;
    const env = attack * release * Math.exp(-n * decayRate);
    if (env < 0.0005) continue;

    const pluck =
      (Math.sin(twoPiF * 2 * n) * 0.34 + Math.sin(twoPiF * 3 * n) * 0.14) *
      Math.exp(-n * pluckDecay);
    const body = Math.sin(twoPiF * n) * 0.88 + pluck;
    const sample = body * env * gain;
    left[idx] += sample * 0.72;
    right[idx] += sample * 0.72;
  }
}

function addMutedHornNote(
  left: Float32Array,
  right: Float32Array,
  totalSamples: number,
  startSample: number,
  durSamples: number,
  freq: number,
  gain: number
): void {
  const twoPiF = (Math.PI * 2 * freq) / SAMPLE_RATE;
  const vibRate = (Math.PI * 2 * 4.8) / SAMPLE_RATE;
  const attackSamples = Math.max(1, Math.round(0.055 * SAMPLE_RATE));
  const releaseSamples = Math.max(1, Math.round(0.14 * SAMPLE_RATE));

  let phase = 0;
  for (let n = 0; n < durSamples; n++) {
    const idx = (startSample + n) % totalSamples;
    const attack = n < attackSamples ? n / attackSamples : 1;
    const relRemain = durSamples - n;
    const release = relRemain < releaseSamples ? relRemain / releaseSamples : 1;
    const vibDepth = Math.min(1, n / (0.18 * SAMPLE_RATE)) * 0.0045;
    phase += twoPiF * (1 + Math.sin(vibRate * n) * vibDepth);
    const env = attack * release * (0.75 + 0.25 * Math.exp(-n / (0.6 * SAMPLE_RATE)));
    // Mellow flugelhorn / warm sax timbre
    const sig =
      (Math.sin(phase) * 0.72 +
        Math.sin(phase * 2) * 0.24 +
        Math.sin(phase * 3) * 0.07) *
      env *
      gain;
    left[idx] += sig * 0.65;
    right[idx] += sig * 0.76;
  }
}

function addBrushHit(
  left: Float32Array,
  right: Float32Array,
  totalSamples: number,
  startSample: number,
  durSec: number,
  gain: number,
  mode: 'ride' | 'snare' | 'kick',
  rng: () => number
): void {
  const durSamples = Math.max(1, Math.round(durSec * SAMPLE_RATE));
  if (mode === 'kick') {
    let phase = 0;
    const decay = 18 / SAMPLE_RATE;
    for (let n = 0; n < durSamples; n++) {
      const idx = (startSample + n) % totalSamples;
      const tSec = n / SAMPLE_RATE;
      const f = 54 + 52 * Math.exp(-tSec * 48);
      phase += (Math.PI * 2 * f) / SAMPLE_RATE;
      const s = Math.sin(phase) * Math.exp(-n * decay) * gain;
      left[idx] += s * 0.7;
      right[idx] += s * 0.7;
    }
    return;
  }

  let lp = 0;
  let hpPrev = 0;
  let lastRaw = 0;
  const decay = (mode === 'ride' ? 16 : 9.5) / SAMPLE_RATE;
  const attack = Math.max(1, Math.round((mode === 'ride' ? 0.004 : 0.014) * SAMPLE_RATE));
  const panL = mode === 'ride' ? 0.56 : 0.78;
  const panR = mode === 'ride' ? 0.82 : 0.62;

  for (let n = 0; n < durSamples; n++) {
    const idx = (startSample + n) % totalSamples;
    const white = rng() * 2 - 1;
    // Softly band-shaped brush noise
    hpPrev = 0.82 * (hpPrev + white - lastRaw);
    lastRaw = white;
    lp = lp * (mode === 'ride' ? 0.35 : 0.62) + hpPrev * (mode === 'ride' ? 0.65 : 0.38);

    const att = n < attack ? n / attack : 1;
    const env = att * Math.exp(-n * decay) * gain;
    const ping =
      mode === 'ride'
        ? Math.sin((Math.PI * 2 * 1180 * n) / SAMPLE_RATE) *
          Math.exp(-n * (28 / SAMPLE_RATE)) *
          0.18 *
          gain
        : 0;
    const s = lp * env + ping;
    left[idx] += s * panL;
    right[idx] += s * panR;
  }
}

function encodeStereoWav(left: Float32Array, right: Float32Array): Blob {
  const numSamples = left.length;
  const dataSize = numSamples * 4;
  const buffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(buffer);

  const writeStr = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true); // PCM
  view.setUint16(20, 1, true); // Linear PCM
  view.setUint16(22, 2, true); // Stereo
  view.setUint32(24, SAMPLE_RATE, true);
  view.setUint32(28, SAMPLE_RATE * 4, true);
  view.setUint16(32, 4, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, dataSize, true);

  let outOffset = 44;
  for (let i = 0; i < numSamples; i++) {
    // Warm analog soft saturation before 16-bit quantization
    const l = Math.tanh(left[i] * 0.92);
    const r = Math.tanh(right[i] * 0.92);
    view.setInt16(outOffset, Math.max(-32767, Math.min(32767, Math.round(l * 32767))), true);
    view.setInt16(outOffset + 2, Math.max(-32767, Math.min(32767, Math.round(r * 32767))), true);
    outOffset += 4;
  }

  return new Blob([buffer], {type: 'audio/wav'});
}

function renderSmoothJazzWavUrl(trackKey: SmoothJazzTrackKey): string {
  const spec = JAZZ_SPECS[trackKey];
  const rng = createRng(spec.seed);
  const beatSec = 60 / spec.bpm;
  const totalBeats = spec.bars.length * 4;
  const totalSamples = Math.round(totalBeats * beatSec * SAMPLE_RATE);

  const dryL = new Float32Array(totalSamples);
  const dryR = new Float32Array(totalSamples);

  const beatToSamples = (beats: number) => Math.round(beats * beatSec * SAMPLE_RATE);

  for (let barIdx = 0; barIdx < spec.bars.length; barIdx++) {
    const bar = spec.bars[barIdx];
    const barStartBeat = barIdx * 4;

    // Electric Piano Rhodes comping hits tailored to each jazz groove
    const compEvents =
      spec.groove === 'bossa'
        ? [
            {offset: 0.0, dur: 1.4, vel: 0.86},
            {offset: 1.5, dur: 1.2, vel: 0.72},
            {offset: 2.5, dur: 1.4, vel: 0.8},
          ]
        : spec.groove === 'ballad'
          ? [
              {offset: 0.0, dur: 2.6, vel: 0.84},
              {offset: 2.5, dur: 1.5, vel: 0.65},
            ]
          : [
              {offset: 0.0, dur: 1.9, vel: 0.84},
              {offset: 1.66, dur: 1.3, vel: 0.68},
              {offset: 3.0, dur: 1.1, vel: 0.64},
            ];

    for (const comp of compEvents) {
      const startSample = beatToSamples(barStartBeat + comp.offset);
      const durSamples = beatToSamples(comp.dur);
      bar.voicing.forEach((midi, vIdx) => {
        const strumDelay = Math.round(vIdx * 0.013 * SAMPLE_RATE);
        const pan = -0.35 + (vIdx / Math.max(1, bar.voicing.length - 1)) * 0.7;
        addRhodesVoice(
          dryL,
          dryR,
          totalSamples,
          startSample + strumDelay,
          durSamples,
          midiToFreq(midi),
          0.072 * comp.vel,
          pan
        );
      });
    }

    // Upright Bass
    for (const b of bar.bassNotes) {
      addUprightBassNote(
        dryL,
        dryR,
        totalSamples,
        beatToSamples(barStartBeat + b.beatOffset),
        beatToSamples(b.durBeats),
        midiToFreq(b.midi),
        0.24 * b.vel
      );
    }

    // Mellow Horn / Flügelhorn Lead Melody
    for (const m of bar.melodyNotes) {
      addMutedHornNote(
        dryL,
        dryR,
        totalSamples,
        beatToSamples(barStartBeat + m.beatOffset),
        beatToSamples(m.durBeats),
        midiToFreq(m.midi),
        0.135 * m.vel
      );
    }

    // Soft Jazz Brush Drums & Kick
    if (spec.groove === 'swing') {
      for (let beat = 0; beat < 4; beat++) {
        addBrushHit(
          dryL,
          dryR,
          totalSamples,
          beatToSamples(barStartBeat + beat),
          0.16,
          beat === 0 || beat === 2 ? 0.065 : 0.05,
          'ride',
          rng
        );
        if (beat === 1 || beat === 3) {
          addBrushHit(
            dryL,
            dryR,
            totalSamples,
            beatToSamples(barStartBeat + beat + 0.66),
            0.12,
            0.048,
            'ride',
            rng
          );
          addBrushHit(
            dryL,
            dryR,
            totalSamples,
            beatToSamples(barStartBeat + beat),
            0.22,
            0.075,
            'snare',
            rng
          );
        }
      }
      addBrushHit(
        dryL,
        dryR,
        totalSamples,
        beatToSamples(barStartBeat),
        0.14,
        0.14,
        'kick',
        rng
      );
      addBrushHit(
        dryL,
        dryR,
        totalSamples,
        beatToSamples(barStartBeat + 2.66),
        0.12,
        0.09,
        'kick',
        rng
      );
    } else if (spec.groove === 'bossa') {
      for (let eighth = 0; eighth < 8; eighth++) {
        addBrushHit(
          dryL,
          dryR,
          totalSamples,
          beatToSamples(barStartBeat + eighth * 0.5),
          0.11,
          eighth % 2 === 0 ? 0.05 : 0.032,
          'ride',
          rng
        );
      }
      for (const kickBeat of [0, 1.5, 2.0, 3.5]) {
        addBrushHit(
          dryL,
          dryR,
          totalSamples,
          beatToSamples(barStartBeat + kickBeat),
          0.14,
          kickBeat % 1 === 0 ? 0.14 : 0.095,
          'kick',
          rng
        );
      }
      for (const rimBeat of [1.0, 2.5]) {
        addBrushHit(
          dryL,
          dryR,
          totalSamples,
          beatToSamples(barStartBeat + rimBeat),
          0.16,
          0.06,
          'snare',
          rng
        );
      }
    } else {
      // Ballad brush sweep
      for (let beat = 0; beat < 4; beat++) {
        addBrushHit(
          dryL,
          dryR,
          totalSamples,
          beatToSamples(barStartBeat + beat),
          0.32,
          beat === 1 || beat === 3 ? 0.062 : 0.038,
          'snare',
          rng
        );
      }
      addBrushHit(
        dryL,
        dryR,
        totalSamples,
        beatToSamples(barStartBeat),
        0.16,
        0.12,
        'kick',
        rng
      );
    }
  }

  // Seamless wrap-around stereo lounge room ambiance (zero boundary click)
  const wetL = new Float32Array(totalSamples);
  const wetR = new Float32Array(totalSamples);
  const taps = [
    {d: Math.round(0.037 * SAMPLE_RATE), gL: 0.16, gR: 0.08},
    {d: Math.round(0.061 * SAMPLE_RATE), gL: 0.07, gR: 0.15},
    {d: Math.round(0.097 * SAMPLE_RATE), gL: 0.11, gR: 0.05},
    {d: Math.round(0.139 * SAMPLE_RATE), gL: 0.04, gR: 0.09},
  ];
  for (let i = 0; i < totalSamples; i++) {
    let l = dryL[i];
    let r = dryR[i];
    for (const tap of taps) {
      const prevIdx = (i - tap.d + totalSamples) % totalSamples;
      l += dryR[prevIdx] * tap.gL + dryL[prevIdx] * (tap.gL * 0.45);
      r += dryL[prevIdx] * tap.gR + dryR[prevIdx] * (tap.gR * 0.45);
    }
    wetL[i] = l;
    wetR[i] = r;
  }

  const blob = encodeStereoWav(wetL, wetR);
  return URL.createObjectURL(blob);
}

export function getSmoothJazzTrackUrl(trackKey: SmoothJazzTrackKey): string {
  const existing = cachedUrlMap.get(trackKey);
  if (existing) return existing;
  const url = renderSmoothJazzWavUrl(trackKey);
  cachedUrlMap.set(trackKey, url);
  return url;
}
