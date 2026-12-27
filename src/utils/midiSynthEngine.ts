import {Midi} from '@tonejs/midi';
import {Sequencer, WorkletSynthesizer} from 'spessasynth_lib';

export type MidiEngineKind = 'soundfont' | 'builtin-synth';

export interface MidiTrackPlayer {
  engine: MidiEngineKind;
  stop: () => void;
  isPlaying: () => boolean;
}

export interface PlayMidiOptions {
  midiBuffer: ArrayBuffer;
  midiFileName?: string;
  soundFontBuffer?: ArrayBuffer | null;
  soundFontId?: string | null;
  audioContext: AudioContext;
  gainNode: GainNode;
  loop?: boolean;
  isCancelled?: () => boolean;
  onEngineResolved?: (engine: MidiEngineKind) => void;
  onWarning?: (message: string) => void;
  onEnded?: () => void;
}

export interface ParsedMidiContainer {
  midiBuffer: ArrayBuffer;
  embeddedDlsBuffer: ArrayBuffer | null;
  isRmi: boolean;
}

function readFourCC(bytes: Uint8Array, offset: number): string {
  if (offset + 4 > bytes.length) return '';
  return String.fromCharCode(
    bytes[offset],
    bytes[offset + 1],
    bytes[offset + 2],
    bytes[offset + 3]
  );
}

/**
 * Unwraps RIFF-wrapped .RMI (RMID) files into standard MIDI bytes (SMF) and
 * extracts any embedded DLS SoundFont bank if present. Plain .mid/.midi/.kar
 * files pass through untouched as a copy.
 */
export function parseRmiOrMidiBuffer(rawBuffer: ArrayBuffer): ParsedMidiContainer {
  const bytes = new Uint8Array(rawBuffer);
  const view = new DataView(rawBuffer);

  // Standard RIFF RMID container: "RIFF" <uint32 LE size> "RMID" <sub-chunks>
  if (
    bytes.length >= 12 &&
    readFourCC(bytes, 0) === 'RIFF' &&
    readFourCC(bytes, 8) === 'RMID'
  ) {
    let midiBuffer: ArrayBuffer | null = null;
    let embeddedDlsBuffer: ArrayBuffer | null = null;
    let offset = 12;

    while (offset + 8 <= bytes.length) {
      const chunkId = readFourCC(bytes, offset);
      const chunkSize = view.getUint32(offset + 4, true);
      const dataStart = offset + 8;
      const dataEnd = Math.min(bytes.length, dataStart + chunkSize);

      if (chunkId === 'data' && dataEnd > dataStart && !midiBuffer) {
        midiBuffer = rawBuffer.slice(dataStart, dataEnd);
      } else if (
        chunkId === 'RIFF' &&
        dataEnd - dataStart >= 4 &&
        readFourCC(bytes, dataStart) === 'DLS ' &&
        !embeddedDlsBuffer
      ) {
        embeddedDlsBuffer = rawBuffer.slice(offset, dataEnd);
      }

      // RIFF chunks are word-aligned (pad byte if chunkSize is odd)
      const nextOffset = dataStart + chunkSize + (chunkSize & 1);
      if (nextOffset <= offset) break;
      offset = nextOffset;
    }

    if (midiBuffer) {
      return {
        midiBuffer,
        embeddedDlsBuffer,
        isRmi: true,
      };
    }
  }

  // Handle plain SMF or files with a small header/junk before "MThd"
  const mthdOffset = findMThdOffset(bytes);
  if (mthdOffset > 0) {
    return {
      midiBuffer: rawBuffer.slice(mthdOffset),
      embeddedDlsBuffer: null,
      isRmi: readFourCC(bytes, 0) === 'RIFF',
    };
  }

  return {
    midiBuffer: rawBuffer.slice(0),
    embeddedDlsBuffer: null,
    isRmi: false,
  };
}

function findMThdOffset(bytes: Uint8Array): number {
  const limit = Math.min(bytes.length - 4, 1024 * 64);
  for (let i = 0; i <= limit; i++) {
    if (
      bytes[i] === 0x4d && // 'M'
      bytes[i + 1] === 0x54 && // 'T'
      bytes[i + 2] === 0x68 && // 'h'
      bytes[i + 3] === 0x64 // 'd'
    ) {
      return i;
    }
  }
  return -1;
}

// Track persistent SpessaSynth AudioWorklet state per AudioContext
const workletLoadedContexts = new WeakSet<AudioContext>();

interface SharedSpessaState {
  ctx: AudioContext;
  gainNode: GainNode;
  synth: WorkletSynthesizer;
  sequencer: Sequencer;
  loadedBankId: string | null;
  lastSoundBankError: string | null;
}

let sharedSpessa: SharedSpessaState | null = null;
let sharedSpessaInitPromise: Promise<SharedSpessaState> | null = null;

function disposeSharedSpessa(): void {
  if (!sharedSpessa) return;
  try {
    sharedSpessa.sequencer.pause();
  } catch {
    // Ignore pause errors
  }
  try {
    sharedSpessa.synth.disconnect(sharedSpessa.gainNode);
  } catch {
    // Ignore disconnect errors
  }
  try {
    sharedSpessa.synth.destroy();
  } catch {
    // Ignore destroy errors
  }
  sharedSpessa = null;
  sharedSpessaInitPromise = null;
}

async function ensureSpessaState(
  ctx: AudioContext,
  gainNode: GainNode
): Promise<SharedSpessaState> {
  if (sharedSpessa && sharedSpessa.ctx === ctx && ctx.state !== 'closed') {
    if (sharedSpessa.gainNode !== gainNode) {
      try {
        sharedSpessa.synth.disconnect(sharedSpessa.gainNode);
      } catch {
        // Ignore
      }
      sharedSpessa.synth.connect(gainNode);
      sharedSpessa.gainNode = gainNode;
    }
    return sharedSpessa;
  }

  if (sharedSpessa && (sharedSpessa.ctx !== ctx || sharedSpessa.ctx.state === 'closed')) {
    disposeSharedSpessa();
  }

  if (sharedSpessaInitPromise) {
    return sharedSpessaInitPromise;
  }

  sharedSpessaInitPromise = (async () => {
    if (!ctx.audioWorklet) {
      throw new Error('AudioWorklet is not supported in this browser.');
    }

    if (!workletLoadedContexts.has(ctx)) {
      await ctx.audioWorklet.addModule('/spessasynth_processor.min.js');
      workletLoadedContexts.add(ctx);
    }

    const synth = new WorkletSynthesizer(ctx);
    synth.connect(gainNode);
    await synth.isReady;

    const sequencer = new Sequencer(synth);
    const state: SharedSpessaState = {
      ctx,
      gainNode,
      synth,
      sequencer,
      loadedBankId: null,
      lastSoundBankError: null,
    };

    synth.eventHandler.addEvent('soundBankError', 'midi-player-sf-err', (err) => {
      state.lastSoundBankError =
        err instanceof Error ? err.message : String(err ?? 'Invalid SoundFont file.');
    });

    sharedSpessa = state;
    sharedSpessaInitPromise = null;
    return state;
  })().catch((err) => {
    sharedSpessaInitPromise = null;
    throw err;
  });

  return sharedSpessaInitPromise;
}

async function playWithSoundFont(
  opts: PlayMidiOptions
): Promise<MidiTrackPlayer> {
  const {
    midiBuffer,
    midiFileName = 'custom.mid',
    soundFontBuffer,
    soundFontId,
    audioContext,
    gainNode,
    loop = true,
    isCancelled,
    onEnded,
  } = opts;

  if (!soundFontBuffer || soundFontBuffer.byteLength === 0) {
    throw new Error('No SoundFont buffer provided.');
  }

  const state = await ensureSpessaState(audioContext, gainNode);
  if (isCancelled?.()) {
    return {
      engine: 'soundfont',
      stop: () => {},
      isPlaying: () => false,
    };
  }

  const bankKey = soundFontId || `sf-${soundFontBuffer.byteLength}`;
  if (state.loadedBankId !== bankKey) {
    state.lastSoundBankError = null;
    const prevBankId = state.loadedBankId;
    // Always pass a fresh copy so the IndexedDB/cached ArrayBuffer is never detached
    await state.synth.soundBankManager.addSoundBank(
      soundFontBuffer.slice(0),
      bankKey
    );
    if (state.lastSoundBankError) {
      throw new Error(state.lastSoundBankError);
    }
    state.loadedBankId = bankKey;
    if (prevBankId && prevBankId !== bankKey) {
      try {
        await state.synth.soundBankManager.deleteSoundBank(prevBankId);
      } catch {
        // Ignore if previous bank was already removed
      }
    }
  }

  if (isCancelled?.()) {
    return {
      engine: 'soundfont',
      stop: () => {},
      isPlaying: () => false,
    };
  }

  let stopped = false;
  const endHandlerId = `midi-ended-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

  state.sequencer.eventHandler.addEvent('songEnded', endHandlerId, () => {
    if (!stopped && !loop) {
      stopped = true;
      onEnded?.();
    }
  });

  state.sequencer.loopCount = loop ? Infinity : 0;
  // Pass a fresh copy of MIDI binary so caller's buffer stays reusable
  state.sequencer.loadNewSongList([
    {
      binary: midiBuffer.slice(0),
      fileName: midiFileName,
    },
  ]);

  if (audioContext.state === 'suspended') {
    void audioContext.resume().catch(() => {});
  }

  state.sequencer.currentTime = 0;
  state.sequencer.play();

  return {
    engine: 'soundfont',
    stop: () => {
      if (stopped) return;
      stopped = true;
      try {
        state.sequencer.eventHandler.removeEvent('songEnded', endHandlerId);
      } catch {
        // Ignore
      }
      try {
        state.sequencer.pause();
        state.synth.stopAll(true);
      } catch {
        // Ignore cleanup errors
      }
    },
    isPlaying: () => !stopped && !state.sequencer.paused,
  };
}

// ---------------------------------------------------------------------------
// Built-in GM-aware lookahead Web Audio synthesizer fallback (when no SF2/SF3/DLS
// is uploaded or if a SoundFont fails to load).
// ---------------------------------------------------------------------------

interface ScheduledNote {
  time: number; // seconds relative to song start
  duration: number;
  midi: number;
  velocity: number;
  program: number;
  isDrum: boolean;
}

interface SynthVoiceProfile {
  wave: OscillatorType;
  attack: number;
  decay: number;
  sustain: number;
  release: number;
  gain: number;
  detuneCents?: number;
  secondWave?: OscillatorType;
}

function getGmVoiceProfile(program: number): SynthVoiceProfile {
  // General MIDI program groups (0..127)
  if (program <= 7) {
    // Piano / Keys
    return {
      wave: 'triangle',
      secondWave: 'sine',
      attack: 0.008,
      decay: 0.22,
      sustain: 0.35,
      release: 0.22,
      gain: 0.22,
      detuneCents: 3,
    };
  }
  if (program <= 15) {
    // Chromatic percussion (music box, marimba, vibes)
    return {
      wave: 'sine',
      attack: 0.004,
      decay: 0.28,
      sustain: 0.12,
      release: 0.28,
      gain: 0.24,
    };
  }
  if (program <= 23) {
    // Organ
    return {
      wave: 'square',
      secondWave: 'sine',
      attack: 0.015,
      decay: 0.08,
      sustain: 0.78,
      release: 0.09,
      gain: 0.1,
      detuneCents: 4,
    };
  }
  if (program <= 31) {
    // Guitar
    return {
      wave: 'sawtooth',
      attack: 0.008,
      decay: 0.2,
      sustain: 0.22,
      release: 0.18,
      gain: 0.11,
    };
  }
  if (program <= 39) {
    // Bass
    return {
      wave: 'sawtooth',
      secondWave: 'sine',
      attack: 0.01,
      decay: 0.16,
      sustain: 0.55,
      release: 0.12,
      gain: 0.18,
    };
  }
  if (program <= 55) {
    // Strings / Choir / Ensemble
    return {
      wave: 'sawtooth',
      secondWave: 'triangle',
      attack: 0.09,
      decay: 0.18,
      sustain: 0.65,
      release: 0.3,
      gain: 0.09,
      detuneCents: 6,
    };
  }
  if (program <= 71) {
    // Brass / Reed
    return {
      wave: 'sawtooth',
      attack: 0.03,
      decay: 0.12,
      sustain: 0.62,
      release: 0.14,
      gain: 0.11,
    };
  }
  if (program <= 79) {
    // Pipe / Flute
    return {
      wave: 'sine',
      secondWave: 'triangle',
      attack: 0.045,
      decay: 0.1,
      sustain: 0.68,
      release: 0.16,
      gain: 0.18,
    };
  }
  if (program <= 95) {
    // Synth Lead / Pad
    return {
      wave: 'square',
      attack: 0.02,
      decay: 0.14,
      sustain: 0.52,
      release: 0.22,
      gain: 0.09,
      detuneCents: 5,
    };
  }
  // Default / FX / Ethnic
  return {
    wave: 'triangle',
    attack: 0.012,
    decay: 0.18,
    sustain: 0.4,
    release: 0.2,
    gain: 0.18,
  };
}

let cachedNoiseBuffer: AudioBuffer | null = null;

function getNoiseBuffer(ctx: AudioContext): AudioBuffer {
  if (cachedNoiseBuffer && cachedNoiseBuffer.sampleRate === ctx.sampleRate) {
    return cachedNoiseBuffer;
  }
  const len = Math.floor(ctx.sampleRate * 0.4);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const ch = buf.getChannelData(0);
  for (let i = 0; i < len; i++) {
    ch[i] = Math.random() * 2 - 1;
  }
  cachedNoiseBuffer = buf;
  return buf;
}

function scheduleDrumHit(
  ctx: AudioContext,
  dest: AudioNode,
  midiNote: number,
  when: number,
  velocity: number,
  trackNode: (node: AudioScheduledSourceNode) => void
): void {
  const v = Math.max(0.05, Math.min(1, velocity));

  // Kick (35, 36)
  if (midiNote === 35 || midiNote === 36) {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(145, when);
    osc.frequency.exponentialRampToValueAtTime(42, when + 0.11);
    g.gain.setValueAtTime(v * 0.42, when);
    g.gain.exponentialRampToValueAtTime(0.0008, when + 0.18);
    osc.connect(g);
    g.connect(dest);
    osc.start(when);
    osc.stop(when + 0.2);
    trackNode(osc);
    return;
  }

  // Snare / Clap / Rim (37..40)
  if (midiNote >= 37 && midiNote <= 40) {
    const noise = ctx.createBufferSource();
    noise.buffer = getNoiseBuffer(ctx);
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = midiNote === 39 ? 1600 : 2100;
    filter.Q.value = 0.9;
    const g = ctx.createGain();
    g.gain.setValueAtTime(v * 0.26, when);
    g.gain.exponentialRampToValueAtTime(0.0008, when + 0.14);
    noise.connect(filter);
    filter.connect(g);
    g.connect(dest);
    noise.start(when);
    noise.stop(when + 0.16);
    trackNode(noise);
    return;
  }

  // Hi-hat / Cymbal (42, 44, 46, 49, 51, 52, 53, 55, 57, 59)
  if (
    midiNote === 42 ||
    midiNote === 44 ||
    midiNote === 46 ||
    midiNote >= 49
  ) {
    const isOpen = midiNote === 46 || midiNote === 49 || midiNote === 57;
    const dur = isOpen ? 0.26 : 0.065;
    const noise = ctx.createBufferSource();
    noise.buffer = getNoiseBuffer(ctx);
    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = 6800;
    const g = ctx.createGain();
    g.gain.setValueAtTime(v * 0.14, when);
    g.gain.exponentialRampToValueAtTime(0.0008, when + dur);
    noise.connect(filter);
    filter.connect(g);
    g.connect(dest);
    noise.start(when);
    noise.stop(when + dur + 0.02);
    trackNode(noise);
    return;
  }

  // Toms / Congas / Percussion fallback
  const baseHz = 95 + Math.max(0, Math.min(30, midiNote - 40)) * 12;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(baseHz * 1.4, when);
  osc.frequency.exponentialRampToValueAtTime(baseHz, when + 0.1);
  g.gain.setValueAtTime(v * 0.24, when);
  g.gain.exponentialRampToValueAtTime(0.0008, when + 0.15);
  osc.connect(g);
  g.connect(dest);
  osc.start(when);
  osc.stop(when + 0.17);
  trackNode(osc);
}

function playWithBuiltinSynth(opts: PlayMidiOptions): MidiTrackPlayer {
  const {midiBuffer, audioContext, gainNode, loop = true, onEnded} = opts;

  const midi = new Midi(midiBuffer.slice(0));
  const notes: ScheduledNote[] = [];
  let maxEnd = midi.duration || 0;

  for (const track of midi.tracks) {
    const isDrum = track.channel === 9 || track.instrument.percussion === true;
    const program = track.instrument.number ?? 0;
    for (const n of track.notes) {
      const duration = Math.max(0.045, Math.min(6, n.duration));
      notes.push({
        time: Math.max(0, n.time),
        duration,
        midi: n.midi,
        velocity: Math.max(0.05, Math.min(1, n.velocity)),
        program,
        isDrum,
      });
      const end = n.time + duration;
      if (end > maxEnd) maxEnd = end;
    }
  }

  notes.sort((a, b) => a.time - b.time);
  const songDuration = Math.max(0.5, maxEnd);

  // Soft lowpass filter bus keeps raw oscillator fallback warm & pleasant
  const warmBus = audioContext.createBiquadFilter();
  warmBus.type = 'lowpass';
  warmBus.frequency.value = 3400;
  warmBus.Q.value = 0.5;
  warmBus.connect(gainNode);

  const activeSources = new Set<AudioScheduledSourceNode>();
  let stopped = false;
  let noteIndex = 0;
  let loopStartCtxTime = audioContext.currentTime + 0.08;
  const LOOKAHEAD_SEC = 0.22;
  const TICK_MS = 40;
  const MAX_POLYPHONY = 32;

  const trackNode = (node: AudioScheduledSourceNode) => {
    activeSources.add(node);
    node.onended = () => {
      activeSources.delete(node);
    };
  };

  const scheduleNotes = () => {
    if (stopped || audioContext.state !== 'running') return;
    const now = audioContext.currentTime;
    const horizon = now + LOOKAHEAD_SEC;

    while (noteIndex < notes.length) {
      const note = notes[noteIndex];
      const when = loopStartCtxTime + note.time;
      if (when > horizon) break;
      noteIndex++;

      // Skip notes that are already well in the past (e.g. tab backgrounded)
      if (when < now - 0.12) continue;
      if (activeSources.size >= MAX_POLYPHONY) continue;

      const safeWhen = Math.max(now + 0.005, when);

      if (note.isDrum) {
        scheduleDrumHit(
          audioContext,
          warmBus,
          note.midi,
          safeWhen,
          note.velocity,
          trackNode
        );
        continue;
      }

      const profile = getGmVoiceProfile(note.program);
      const freq = 440 * Math.pow(2, (note.midi - 69) / 12);
      const noteEnd = safeWhen + note.duration;
      const stopAt = noteEnd + profile.release + 0.02;

      const env = audioContext.createGain();
      const peak = profile.gain * note.velocity;
      const attackEnd = safeWhen + Math.min(profile.attack, note.duration * 0.4);
      const decayEnd = Math.min(noteEnd, attackEnd + profile.decay);
      const sustainLvl = Math.max(0.0008, peak * profile.sustain);

      env.gain.setValueAtTime(0.0001, safeWhen);
      env.gain.linearRampToValueAtTime(peak, attackEnd);
      env.gain.linearRampToValueAtTime(sustainLvl, decayEnd);
      env.gain.setValueAtTime(sustainLvl, noteEnd);
      env.gain.exponentialRampToValueAtTime(0.0001, noteEnd + profile.release);
      env.connect(warmBus);

      const osc1 = audioContext.createOscillator();
      osc1.type = profile.wave;
      osc1.frequency.setValueAtTime(freq, safeWhen);
      osc1.connect(env);
      osc1.start(safeWhen);
      osc1.stop(stopAt);
      trackNode(osc1);

      if (profile.secondWave) {
        const osc2 = audioContext.createOscillator();
        const subGain = audioContext.createGain();
        subGain.gain.value = 0.42;
        osc2.type = profile.secondWave;
        osc2.frequency.setValueAtTime(freq, safeWhen);
        if (profile.detuneCents) {
          osc2.detune.setValueAtTime(profile.detuneCents, safeWhen);
        }
        osc2.connect(subGain);
        subGain.connect(env);
        osc2.start(safeWhen);
        osc2.stop(stopAt);
        trackNode(osc2);
      }
    }

    // Handle end of song / seamless loop
    if (noteIndex >= notes.length && now >= loopStartCtxTime + songDuration) {
      if (loop) {
        loopStartCtxTime = now + 0.12;
        noteIndex = 0;
      } else {
        stop();
        onEnded?.();
      }
    }
  };

  const timerId = window.setInterval(scheduleNotes, TICK_MS);
  scheduleNotes();

  const stop = () => {
    if (stopped) return;
    stopped = true;
    window.clearInterval(timerId);
    for (const src of activeSources) {
      try {
        src.stop();
        src.disconnect();
      } catch {
        // Ignore already-stopped nodes
      }
    }
    activeSources.clear();
    try {
      warmBus.disconnect();
    } catch {
      // Ignore
    }
  };

  return {
    engine: 'builtin-synth',
    stop,
    isPlaying: () => !stopped,
  };
}

/**
 * Plays a MIDI or RIFF MIDI (.rmi) file using an uploaded SoundFont
 * (.sf2 / .sf3 / .dls) or an embedded .rmi DLS bank via SpessaSynth
 * AudioWorklet when available, or gracefully falls back to the built-in
 * GM-aware lookahead Web Audio synthesizer.
 */
export async function playMidiTrack(
  opts: PlayMidiOptions
): Promise<MidiTrackPlayer> {
  const parsed = parseRmiOrMidiBuffer(opts.midiBuffer);
  const effectiveOpts: PlayMidiOptions = {
    ...opts,
    midiBuffer: parsed.midiBuffer,
    midiFileName: parsed.isRmi
      ? (opts.midiFileName ?? 'custom.rmi').replace(/\.rmi$/i, '.mid')
      : opts.midiFileName,
  };

  const externalSf =
    opts.soundFontBuffer && opts.soundFontBuffer.byteLength > 0
      ? {buffer: opts.soundFontBuffer, id: opts.soundFontId}
      : null;
  const embeddedDls =
    !externalSf &&
    parsed.embeddedDlsBuffer &&
    parsed.embeddedDlsBuffer.byteLength > 0
      ? {
          buffer: parsed.embeddedDlsBuffer,
          id: `embedded-dls-${opts.midiFileName ?? 'rmi'}-${parsed.embeddedDlsBuffer.byteLength}`,
        }
      : null;
  const chosenBank = externalSf ?? embeddedDls;

  if (chosenBank) {
    try {
      const player = await playWithSoundFont({
        ...effectiveOpts,
        soundFontBuffer: chosenBank.buffer,
        soundFontId: chosenBank.id,
      });
      opts.onEngineResolved?.('soundfont');
      return player;
    } catch (err) {
      const reason =
        err instanceof Error ? err.message : 'Failed to load SoundFont file.';
      opts.onWarning?.(
        externalSf
          ? `SoundFont failed (${reason}). Using built-in synth instead.`
          : `Embedded RMI DLS bank failed (${reason}). Using built-in synth instead.`
      );
      if (opts.isCancelled?.()) {
        return {
          engine: 'builtin-synth',
          stop: () => {},
          isPlaying: () => false,
        };
      }
    }
  }

  const fallback = playWithBuiltinSynth(effectiveOpts);
  opts.onEngineResolved?.('builtin-synth');
  return fallback;
}

export function disposeMidiSynthEngine(): void {
  disposeSharedSpessa();
}
