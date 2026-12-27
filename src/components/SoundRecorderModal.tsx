import React, {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {
  AudioLines,
  Circle,
  Download,
  Mic,
  MicOff,
  Music2,
  RotateCcw,
  Square,
  X,
} from 'lucide-react';
import {
  AUDIO_SAMPLE_RATES,
  AudioBitDepth,
  AudioChannels,
  AudioEncodeConfig,
  AudioExportFormat,
  DEFAULT_AUDIO_RECORD_CONFIG,
  MP3_BITRATES,
  Mp3BitrateKbps,
  encodeRecordedAudioBlob,
  encodeRecordedAudioBlobAsync,
  estimateAudioFileBytes,
  formatFileSize,
  resolveMp3SampleRate,
} from '../utils/audioRecorderFormats';
import {
  applyReverbToAudioChannels,
  DEFAULT_REVERB_CONFIG,
  getReverbPresetMeta,
  normalizeReverbConfig,
  REVERB_PRESETS,
  ReverbConfig,
} from '../utils/reverbEffect';

const SOUND_RECORDER_STORAGE_KEY = 'crayon64_sound_recorder_v1';
const SOUND_RECORDER_REVERB_KEY = 'crayon64_sound_recorder_reverb_v1';

function loadSavedRecorderReverb(): ReverbConfig {
  try {
    const raw = window.localStorage.getItem(SOUND_RECORDER_REVERB_KEY);
    if (!raw) return {...DEFAULT_REVERB_CONFIG};
    return normalizeReverbConfig(JSON.parse(raw) as Partial<ReverbConfig>);
  } catch {
    return {...DEFAULT_REVERB_CONFIG};
  }
}

function saveRecorderReverb(reverb: ReverbConfig): void {
  try {
    window.localStorage.setItem(
      SOUND_RECORDER_REVERB_KEY,
      JSON.stringify(reverb)
    );
  } catch {
    // Ignore storage quota errors
  }
}

function loadSavedRecorderConfig(): AudioEncodeConfig {
  try {
    const raw = window.localStorage.getItem(SOUND_RECORDER_STORAGE_KEY);
    if (!raw) return DEFAULT_AUDIO_RECORD_CONFIG;
    const p = JSON.parse(raw) as Partial<AudioEncodeConfig>;
    const format: AudioExportFormat =
      p.format === 'aiff' ? 'aiff' : p.format === 'mp3' ? 'mp3' : 'wav';
    const validRates = AUDIO_SAMPLE_RATES.map((r) => r.rate);
    const sampleRate =
      typeof p.sampleRate === 'number' &&
      validRates.includes(p.sampleRate as (typeof validRates)[number])
        ? p.sampleRate
        : DEFAULT_AUDIO_RECORD_CONFIG.sampleRate;
    const bitDepth: AudioBitDepth =
      p.bitDepth === 8 || p.bitDepth === 24 ? p.bitDepth : 16;
    const channels: AudioChannels = p.channels === 2 ? 2 : 1;
    const validBitrates = MP3_BITRATES.map((b) => b.kbps);
    const mp3Bitrate: Mp3BitrateKbps =
      typeof p.mp3Bitrate === 'number' &&
      validBitrates.includes(p.mp3Bitrate as Mp3BitrateKbps)
        ? (p.mp3Bitrate as Mp3BitrateKbps)
        : 192;
    return {format, sampleRate, bitDepth, channels, mp3Bitrate};
  } catch {
    return DEFAULT_AUDIO_RECORD_CONFIG;
  }
}

function saveRecorderConfig(config: AudioEncodeConfig): void {
  try {
    window.localStorage.setItem(
      SOUND_RECORDER_STORAGE_KEY,
      JSON.stringify(config)
    );
  } catch {
    // Ignore storage quota errors
  }
}

function formatDuration(sec: number): string {
  const safe = Math.max(0, sec);
  const mins = Math.floor(safe / 60);
  const rem = Math.floor(safe % 60);
  const tenths = Math.floor((safe * 10) % 10);
  return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}.${tenths}`;
}

function mergeFloatChunks(chunks: Float32Array[]): Float32Array {
  let total = 0;
  for (const c of chunks) total += c.length;
  const out = new Float32Array(total);
  let offset = 0;
  for (const c of chunks) {
    out.set(c, offset);
    offset += c.length;
  }
  return out;
}

interface SoundRecorderModalProps {
  open: boolean;
  onClose: () => void;
}

export const SoundRecorderModal: React.FC<SoundRecorderModalProps> = ({
  open,
  onClose,
}) => {
  const [config, setConfig] = useState<AudioEncodeConfig>(() =>
    loadSavedRecorderConfig()
  );
  const [reverb, setReverb] = useState<ReverbConfig>(() =>
    loadSavedRecorderReverb()
  );
  const [fileName, setFileName] = useState<string>('crayon64-recording');
  const [status, setStatus] = useState<'idle' | 'recording' | 'ready'>('idle');
  const [elapsedSec, setElapsedSec] = useState<number>(0);
  const [recordedDurationSec, setRecordedDurationSec] = useState<number>(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [encodedPreviewUrl, setEncodedPreviewUrl] = useState<string | null>(
    null
  );
  const [encodedSizeBytes, setEncodedSizeBytes] = useState<number>(0);
  const [encodingBusy, setEncodingBusy] = useState<boolean>(false);
  const [waveformRevision, setWaveformRevision] = useState<number>(0);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const sourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const rafRef = useRef<number | null>(null);
  const timerRef = useRef<number | null>(null);
  const startMsRef = useRef<number>(0);

  const leftChunksRef = useRef<Float32Array[]>([]);
  const rightChunksRef = useRef<Float32Array[]>([]);
  const capturedChannelsRef = useRef<Float32Array[]>([]);
  const processedChannelsRef = useRef<Float32Array[]>([]);
  const capturedSampleRateRef = useRef<number>(44100);
  const encodedBlobRef = useRef<Blob | null>(null);

  useEffect(() => {
    saveRecorderConfig(config);
  }, [config]);

  useEffect(() => {
    saveRecorderReverb(reverb);
  }, [reverb]);

  const teardownCapture = useCallback(() => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (processorRef.current) {
      try {
        processorRef.current.disconnect();
      } catch {
        // Ignore disconnect error
      }
      processorRef.current.onaudioprocess = null;
      processorRef.current = null;
    }
    if (sourceRef.current) {
      try {
        sourceRef.current.disconnect();
      } catch {
        // Ignore disconnect error
      }
      sourceRef.current = null;
    }
    if (analyserRef.current) {
      try {
        analyserRef.current.disconnect();
      } catch {
        // Ignore disconnect error
      }
      analyserRef.current = null;
    }
    if (streamRef.current) {
      for (const track of streamRef.current.getTracks()) {
        track.stop();
      }
      streamRef.current = null;
    }
    if (audioCtxRef.current) {
      void audioCtxRef.current.close().catch(() => undefined);
      audioCtxRef.current = null;
    }
  }, []);

  // Apply reverb & re-encode preview blob whenever config or reverb changes on an existing recording
  useEffect(() => {
    if (status !== 'ready' || capturedChannelsRef.current.length === 0) return;
    let active = true;
    let createdUrl: string | null = null;
    setEncodingBusy(true);

    void (async () => {
      try {
        const sr = capturedSampleRateRef.current;
        const processed = await applyReverbToAudioChannels(
          capturedChannelsRef.current,
          sr,
          reverb
        );
        if (!active) return;
        processedChannelsRef.current = processed;
        setWaveformRevision((r) => r + 1);

        const {blob, byteLength} = await encodeRecordedAudioBlobAsync(
          processed,
          sr,
          config
        );
        if (!active) return;
        encodedBlobRef.current = blob;
        setEncodedSizeBytes(byteLength);
        // Use WAV preview fallback for AIFF in browsers that do not decode AIFF in <audio>;
        // MP3 and WAV play natively in <audio>.
        const previewBlob =
          config.format === 'aiff'
            ? encodeRecordedAudioBlob(
                processed,
                sr,
                {...config, format: 'wav'}
              ).blob
            : blob;
        createdUrl = URL.createObjectURL(previewBlob);
        setEncodedPreviewUrl((prev) => {
          if (prev) URL.revokeObjectURL(prev);
          return createdUrl;
        });
      } catch (err) {
        if (!active) return;
        setErrorMsg(
          err instanceof Error
            ? `Audio encoding failed: ${err.message}`
            : 'Audio encoding failed.'
        );
      } finally {
        if (active) setEncodingBusy(false);
      }
    })();

    return () => {
      active = false;
      if (createdUrl) URL.revokeObjectURL(createdUrl);
    };
  }, [config, reverb, status]);

  // Draw waveform of recorded buffer when idle/ready
  useEffect(() => {
    if (!open || status === 'recording') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const w = canvas.width;
    const h = canvas.height;
    ctx.fillStyle = '#1E1912';
    ctx.fillRect(0, 0, w, h);

    // Center baseline
    ctx.strokeStyle = 'rgba(255,255,255,0.14)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, h / 2);
    ctx.lineTo(w, h / 2);
    ctx.stroke();

    const mono =
      (processedChannelsRef.current.length > 0
        ? processedChannelsRef.current[0]
        : capturedChannelsRef.current[0]) ?? null;
    if (!mono || mono.length === 0) return;

    const step = Math.max(1, Math.floor(mono.length / w));
    ctx.strokeStyle =
      config.format === 'aiff'
        ? '#38BDF8'
        : config.format === 'mp3'
          ? '#F59E0B'
          : '#34D399';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    for (let x = 0; x < w; x++) {
      const start = x * step;
      let peak = 0;
      for (let j = 0; j < step; j++) {
        const idx = start + j;
        if (idx >= mono.length) break;
        const abs = Math.abs(mono[idx]);
        if (abs > peak) peak = abs;
      }
      const amp = peak * (h * 0.44);
      ctx.moveTo(x, h / 2 - amp);
      ctx.lineTo(x, h / 2 + amp);
    }
    ctx.stroke();
  }, [open, status, recordedDurationSec, config.format, waveformRevision]);

  // Stop streams if modal closes or Escape is pressed
  useEffect(() => {
    if (!open) {
      teardownCapture();
      return;
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        teardownCapture();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose, teardownCapture]);

  useEffect(() => {
    return () => {
      teardownCapture();
    };
  }, [teardownCapture]);

  const drawLiveWaveform = useCallback(() => {
    const analyser = analyserRef.current;
    const canvas = canvasRef.current;
    if (!analyser || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const data = new Uint8Array(analyser.fftSize);
    const tick = () => {
      if (!analyserRef.current) return;
      analyserRef.current.getByteTimeDomainData(data);
      const w = canvas.width;
      const h = canvas.height;
      ctx.fillStyle = '#1E1912';
      ctx.fillRect(0, 0, w, h);

      ctx.strokeStyle = 'rgba(255,255,255,0.12)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, h / 2);
      ctx.lineTo(w, h / 2);
      ctx.stroke();

      ctx.strokeStyle = '#F87171';
      ctx.lineWidth = 2;
      ctx.beginPath();
      const sliceW = w / data.length;
      for (let i = 0; i < data.length; i++) {
        const v = (data[i] - 128) / 128;
        const y = h / 2 + v * (h * 0.44);
        if (i === 0) ctx.moveTo(0, y);
        else ctx.lineTo(i * sliceW, y);
      }
      ctx.stroke();
      rafRef.current = window.requestAnimationFrame(tick);
    };
    rafRef.current = window.requestAnimationFrame(tick);
  }, []);

  const handleStartRecording = async () => {
    setErrorMsg(null);
    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices?.getUserMedia
    ) {
      setErrorMsg(
        'Microphone recording is not available in this browser. Try "Generate Test Chime" to test MP3/AIFF/WAV export.'
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          channelCount: config.channels,
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
        },
      });
      streamRef.current = stream;

      const AudioCtxCtor =
        window.AudioContext ||
        (window as unknown as {webkitAudioContext?: typeof AudioContext})
          .webkitAudioContext;
      const audioCtx = new AudioCtxCtor();
      audioCtxRef.current = audioCtx;
      if (audioCtx.state === 'suspended') {
        await audioCtx.resume();
      }
      capturedSampleRateRef.current = audioCtx.sampleRate;

      const source = audioCtx.createMediaStreamSource(stream);
      sourceRef.current = source;

      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 1024;
      analyserRef.current = analyser;

      const processor = audioCtx.createScriptProcessor(4096, 2, 2);
      processorRef.current = processor;

      leftChunksRef.current = [];
      rightChunksRef.current = [];

      processor.onaudioprocess = (event) => {
        const input = event.inputBuffer;
        const l = input.getChannelData(0);
        leftChunksRef.current.push(new Float32Array(l));
        if (input.numberOfChannels > 1) {
          const r = input.getChannelData(1);
          rightChunksRef.current.push(new Float32Array(r));
        } else {
          rightChunksRef.current.push(new Float32Array(l));
        }
      };

      // Mute monitor output so there is no speaker feedback loop
      const silentGain = audioCtx.createGain();
      silentGain.gain.value = 0;

      source.connect(analyser);
      source.connect(processor);
      processor.connect(silentGain);
      silentGain.connect(audioCtx.destination);

      startMsRef.current = performance.now();
      setElapsedSec(0);
      setStatus('recording');
      drawLiveWaveform();
      timerRef.current = window.setInterval(() => {
        setElapsedSec((performance.now() - startMsRef.current) / 1000);
      }, 100);
    } catch (err) {
      teardownCapture();
      const message =
        err instanceof Error && err.name === 'NotAllowedError'
          ? 'Microphone access was denied. Allow microphone permission in your browser settings, or use "Generate Test Chime".'
          : 'Could not start microphone recording. Check your audio input device or use "Generate Test Chime".';
      setErrorMsg(message);
    }
  };

  const handleStopRecording = () => {
    const left = mergeFloatChunks(leftChunksRef.current);
    const right = mergeFloatChunks(rightChunksRef.current);
    const sr = capturedSampleRateRef.current;
    teardownCapture();

    if (left.length === 0) {
      setStatus('idle');
      setErrorMsg('No audio samples were captured. Please try again.');
      return;
    }

    capturedChannelsRef.current = [left, right];
    processedChannelsRef.current = [left, right];
    const dur = left.length / sr;
    setRecordedDurationSec(dur);
    setElapsedSec(dur);
    setStatus('ready');
  };

  const handleGenerateTestChime = () => {
    teardownCapture();
    setErrorMsg(null);
    const sr = 48000;
    const dur = 2.4;
    const total = Math.floor(sr * dur);
    const left = new Float32Array(total);
    const right = new Float32Array(total);
    // Warm Cmaj7 arpeggiated studio chime
    const notes = [
      {t: 0.0, freq: 523.25},
      {t: 0.28, freq: 659.25},
      {t: 0.56, freq: 783.99},
      {t: 0.84, freq: 987.77},
      {t: 1.12, freq: 1046.5},
    ];
    for (let i = 0; i < total; i++) {
      const time = i / sr;
      let sampleL = 0;
      let sampleR = 0;
      for (let n = 0; n < notes.length; n++) {
        const dt = time - notes[n].t;
        if (dt < 0) continue;
        const env = Math.min(1, dt * 80) * Math.exp(-dt * 2.6);
        const tone =
          0.32 * Math.sin(2 * Math.PI * notes[n].freq * dt) +
          0.1 * Math.sin(2 * Math.PI * notes[n].freq * 2 * dt);
        const pan = (n / (notes.length - 1)) * 0.6 + 0.2; // stereo sweep
        sampleL += tone * env * (1 - pan * 0.5);
        sampleR += tone * env * (0.5 + pan * 0.5);
      }
      left[i] = Math.max(-1, Math.min(1, sampleL));
      right[i] = Math.max(-1, Math.min(1, sampleR));
    }
    capturedSampleRateRef.current = sr;
    capturedChannelsRef.current = [left, right];
    processedChannelsRef.current = [left, right];
    setRecordedDurationSec(dur);
    setElapsedSec(dur);
    setStatus('ready');
  };

  const handleDiscard = () => {
    teardownCapture();
    leftChunksRef.current = [];
    rightChunksRef.current = [];
    capturedChannelsRef.current = [];
    processedChannelsRef.current = [];
    encodedBlobRef.current = null;
    setRecordedDurationSec(0);
    setElapsedSec(0);
    setEncodedSizeBytes(0);
    setEncodedPreviewUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
    setErrorMsg(null);
    setStatus('idle');
  };

  const handleDownload = () => {
    const blob = encodedBlobRef.current;
    if (!blob) return;
    const clean =
      fileName
        .trim()
        .replace(/[^a-zA-Z0-9._-]+/g, '-')
        .replace(/^-+|-+$/g, '') || 'crayon64-recording';
    const ext = config.format;
    const effectiveSr =
      config.format === 'mp3'
        ? resolveMp3SampleRate(config.sampleRate)
        : config.sampleRate;
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${clean}-${Math.round(effectiveSr)}Hz.${ext}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const estimatedBytesPerMin = useMemo(
    () => estimateAudioFileBytes(60, config),
    [config]
  );

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="sound-recorder-title"
      className="fixed inset-0 z-[95] flex items-center justify-center p-4 bg-black/50 backdrop-blur-[2px]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) {
          teardownCapture();
          onClose();
        }
      }}
    >
      <div className="w-full max-w-xl rounded-2xl bg-[#FCF9F2] border border-[#D4C9B4] shadow-[0_28px_64px_-16px_rgba(20,14,6,0.45)] overflow-hidden text-[#1F1B16]">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3.5 bg-[#EFE8D8] border-b border-[#DDD3BE]">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center justify-center w-8 h-8 rounded-xl bg-[#007A33]/12 text-[#007A33]">
              <Mic className="w-4 h-4" />
            </span>
            <div>
              <h2
                id="sound-recorder-title"
                className="text-sm font-bold leading-tight"
              >
                Sound Recorder (MP3 / WAV / AIFF)
              </h2>
              <p className="text-[11px] text-[#6B5F4E]">
                Compressed MP3 or uncompressed PCM audio with custom sample rates.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              teardownCapture();
              onClose();
            }}
            aria-label="Close Sound Recorder"
            className="p-1.5 rounded-lg text-[#5C5141] hover:bg-[#E2D8C3] cursor-pointer transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4 max-h-[78vh] overflow-y-auto">
          {/* Waveform Monitor */}
          <div className="rounded-xl overflow-hidden border border-[#3B3124] bg-[#1E1912] shadow-inner">
            <div className="flex items-center justify-between px-3 py-1.5 bg-black/35 text-[11px] font-mono text-white/80">
              <span className="inline-flex items-center gap-1.5">
                {status === 'recording' ? (
                  <>
                    <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                    <span className="text-red-300 font-bold">RECORDING</span>
                  </>
                ) : status === 'ready' ? (
                  <span className="text-emerald-300 font-semibold">
                    READY ({config.format.toUpperCase()})
                  </span>
                ) : (
                  <span className="text-white/60">STANDBY</span>
                )}
              </span>
              <span className="tabular-nums font-bold">
                {formatDuration(elapsedSec)}
              </span>
            </div>
            <canvas
              ref={canvasRef}
              width={520}
              height={96}
              className="block w-full h-24"
            />
          </div>

          {errorMsg && (
            <div className="flex items-start gap-2 p-2.5 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-[#991B1B] text-[11.5px]">
              <MicOff className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Transport Controls */}
          <div className="flex flex-wrap items-center gap-2">
            {status === 'recording' ? (
              <button
                type="button"
                onClick={handleStopRecording}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#B91C1C] hover:bg-[#991B1B] text-white text-xs font-bold shadow-xs cursor-pointer transition-colors"
              >
                <Square className="w-3.5 h-3.5 fill-current" />
                <span>Stop Recording</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => void handleStartRecording()}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#B91C1C] hover:bg-[#991B1B] text-white text-xs font-bold shadow-xs cursor-pointer transition-colors"
              >
                <Circle className="w-3.5 h-3.5 fill-current" />
                <span>{status === 'ready' ? 'Record New' : 'Start Recording'}</span>
              </button>
            )}

            <button
              type="button"
              disabled={status === 'recording'}
              onClick={handleGenerateTestChime}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#CFC3AD] bg-white hover:bg-[#F5EFE2] disabled:opacity-45 text-xs font-semibold text-[#2E271E] cursor-pointer transition-colors"
            >
              <Music2 className="w-3.5 h-3.5 text-[#007A33]" />
              <span>Generate Test Chime</span>
            </button>

            {status === 'ready' && (
              <button
                type="button"
                onClick={handleDiscard}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#CFC3AD] bg-white hover:bg-[#F5EFE2] text-xs font-semibold text-[#5C5141] cursor-pointer transition-colors ml-auto"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Clear</span>
              </button>
            )}
          </div>

          {/* Preview Player */}
          {status === 'ready' && encodedPreviewUrl && (() => {
            const displaySr =
              config.format === 'mp3'
                ? resolveMp3SampleRate(config.sampleRate)
                : config.sampleRate;
            const srText = `${(displaySr / 1000).toFixed(displaySr % 1000 === 0 ? 0 : 2)} kHz`;
            const detailText =
              config.format === 'mp3'
                ? `${config.mp3Bitrate ?? 192} kbps`
                : `${config.bitDepth}-bit`;
            const reverbActive = reverb.preset !== 'off' && reverb.wetMix > 0.005;
            const reverbText = reverbActive
              ? ` · ${getReverbPresetMeta(reverb.preset).label} ${Math.round(reverb.wetMix * 100)}%`
              : '';
            return (
              <div className="p-3 rounded-xl bg-[#F5F0E6] border border-[#E2D9C7] space-y-2">
                <div className="flex items-center justify-between text-[11px] text-[#5C5141]">
                  <span className="font-semibold text-[#1F1B16]">
                    Playback Preview ({srText} · {detailText} ·{' '}
                    {config.channels === 2 ? 'Stereo' : 'Mono'}
                    {reverbText})
                  </span>
                  <span className="font-mono font-bold text-[#007A33] tabular-nums">
                    {formatFileSize(encodedSizeBytes)}
                  </span>
                </div>
                <audio
                  controls
                  src={encodedPreviewUrl}
                  className="w-full h-9"
                />
              </div>
            );
          })()}

          {/* Reverb Effect Controls */}
          <div className="space-y-2 pt-2 border-t border-[#EAE1D0]">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#6B5F4E]">
                <AudioLines className="w-3.5 h-3.5 text-[#007A33]" />
                <span>Reverb Effect</span>
              </span>
              <span className="text-[11px] text-[#6B5F4E]">
                {getReverbPresetMeta(reverb.preset).description}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
              {REVERB_PRESETS.map((preset) => {
                const active = reverb.preset === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() =>
                      setReverb({
                        preset: preset.id,
                        wetMix:
                          preset.id === 'off'
                            ? 0
                            : preset.defaultWet,
                        decaySec: preset.defaultDecaySec,
                      })
                    }
                    className={`px-2.5 py-1.5 rounded-lg border text-left text-[11.5px] font-semibold cursor-pointer transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-[#007A33]/10 border-[#007A33] text-[#005E27]'
                        : 'bg-white border-[#DDD3BE] text-[#3D352A] hover:bg-[#FAF6EE]'
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>

            {reverb.preset !== 'off' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 text-[11px]">
                <label className="flex flex-col gap-1">
                  <div className="flex justify-between font-semibold text-[#4A4033]">
                    <span>Reverb Wet Mix</span>
                    <span className="font-mono text-[#007A33] tabular-nums">
                      {Math.round(reverb.wetMix * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={2}
                    value={Math.round(reverb.wetMix * 100)}
                    onChange={(e) =>
                      setReverb((prev) => ({
                        ...prev,
                        wetMix: parseInt(e.target.value, 10) / 100,
                      }))
                    }
                    className="w-full accent-[#007A33] cursor-pointer"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <div className="flex justify-between font-semibold text-[#4A4033]">
                    <span>Decay Time</span>
                    <span className="font-mono text-[#007A33] tabular-nums">
                      {reverb.decaySec.toFixed(1)}s
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0.3}
                    max={5.0}
                    step={0.1}
                    value={reverb.decaySec}
                    onChange={(e) =>
                      setReverb((prev) => ({
                        ...prev,
                        decaySec: parseFloat(e.target.value),
                      }))
                    }
                    className="w-full accent-[#007A33] cursor-pointer"
                  />
                </label>
              </div>
            )}
          </div>

          {/* Output Format & Sampling Rate Controls */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 border-t border-[#EAE1D0]">
            {/* Format: WAV vs AIFF vs MP3 */}
            <div className="space-y-1.5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#6B5F4E]">
                Audio Format
              </span>
              <div className="grid grid-cols-3 gap-1.5">
                {(['wav', 'aiff', 'mp3'] as AudioExportFormat[]).map((fmt) => {
                  const active = config.format === fmt;
                  return (
                    <button
                      key={fmt}
                      type="button"
                      onClick={() => setConfig((prev) => ({...prev, format: fmt}))}
                      className={`px-2.5 py-2 rounded-xl border text-left cursor-pointer transition-colors ${
                        active
                          ? 'bg-[#007A33]/10 border-[#007A33] text-[#005E27]'
                          : 'bg-white border-[#DDD3BE] text-[#3D352A] hover:bg-[#FAF6EE]'
                      }`}
                    >
                      <div className="text-xs font-bold uppercase">.{fmt}</div>
                      <div className="text-[10px] opacity-80 truncate">
                        {fmt === 'wav'
                          ? 'RIFF/WAVE LE'
                          : fmt === 'aiff'
                            ? 'Apple AIFF BE'
                            : 'MPEG Layer-3'}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Bit Depth / MP3 Bitrate & Channels */}
            <div className="space-y-1.5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#6B5F4E]">
                {config.format === 'mp3'
                  ? 'MP3 Bitrate & Channels'
                  : 'Bit Depth & Channels'}
              </span>
              <div className="flex flex-wrap gap-1.5">
                {config.format === 'mp3'
                  ? MP3_BITRATES.map((b) => (
                      <button
                        key={b.kbps}
                        type="button"
                        title={b.note}
                        onClick={() =>
                          setConfig((prev) => ({...prev, mp3Bitrate: b.kbps}))
                        }
                        className={`px-2 py-1.5 rounded-lg border text-[11px] font-semibold cursor-pointer transition-colors ${
                          (config.mp3Bitrate ?? 192) === b.kbps
                            ? 'bg-[#007A33]/10 border-[#007A33] text-[#005E27]'
                            : 'bg-white border-[#DDD3BE] text-[#3D352A] hover:bg-[#FAF6EE]'
                        }`}
                      >
                        {b.label}
                      </button>
                    ))
                  : ([8, 16, 24] as AudioBitDepth[]).map((bits) => (
                      <button
                        key={bits}
                        type="button"
                        onClick={() =>
                          setConfig((prev) => ({...prev, bitDepth: bits}))
                        }
                        className={`px-2.5 py-1.5 rounded-lg border text-[11.5px] font-semibold cursor-pointer transition-colors ${
                          config.bitDepth === bits
                            ? 'bg-[#007A33]/10 border-[#007A33] text-[#005E27]'
                            : 'bg-white border-[#DDD3BE] text-[#3D352A] hover:bg-[#FAF6EE]'
                        }`}
                      >
                        {bits}-bit
                      </button>
                    ))}
                {([1, 2] as AudioChannels[]).map((ch) => (
                  <button
                    key={ch}
                    type="button"
                    onClick={() => setConfig((prev) => ({...prev, channels: ch}))}
                    className={`px-2.5 py-1.5 rounded-lg border text-[11.5px] font-semibold cursor-pointer transition-colors ${
                      config.channels === ch
                        ? 'bg-[#007A33]/10 border-[#007A33] text-[#005E27]'
                        : 'bg-white border-[#DDD3BE] text-[#3D352A] hover:bg-[#FAF6EE]'
                    }`}
                  >
                    {ch === 1 ? 'Mono' : 'Stereo'}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Sampling Rate Selector */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#6B5F4E]">
                Sampling Rate
              </span>
              <span className="text-[11px] font-mono text-[#6B5F4E] tabular-nums">
                ~{formatFileSize(estimatedBytesPerMin)} / min
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
              {AUDIO_SAMPLE_RATES.map((sr) => {
                const active = config.sampleRate === sr.rate;
                return (
                  <button
                    key={sr.rate}
                    type="button"
                    onClick={() =>
                      setConfig((prev) => ({...prev, sampleRate: sr.rate}))
                    }
                    className={`px-2.5 py-1.5 rounded-lg border text-left cursor-pointer transition-colors ${
                      active
                        ? 'bg-[#007A33]/10 border-[#007A33] text-[#005E27]'
                        : 'bg-white border-[#DDD3BE] text-[#3D352A] hover:bg-[#FAF6EE]'
                    }`}
                  >
                    <div className="text-xs font-bold tabular-nums">
                      {sr.label}
                    </div>
                    <div className="text-[9.5px] opacity-75 truncate">
                      {sr.note}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Filename & Save */}
          <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-[#EAE1D0]">
            <input
              type="text"
              value={fileName}
              onChange={(e) => setFileName(e.target.value)}
              placeholder="crayon64-recording"
              aria-label="Audio file name"
              className="flex-1 min-w-[160px] px-3 py-2 rounded-xl border border-[#D4C9B4] bg-white text-xs font-mono text-[#1F1B16] focus:outline-none focus:border-[#007A33]"
            />
            <button
              type="button"
              disabled={status !== 'ready' || encodingBusy || !encodedBlobRef.current}
              onClick={handleDownload}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#007A33] hover:bg-[#006129] disabled:opacity-40 disabled:pointer-events-none text-white text-xs font-bold shadow-xs cursor-pointer transition-colors whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              <span>
                {encodingBusy
                  ? `Encoding .${config.format.toUpperCase()}...`
                  : `Save .${config.format.toUpperCase()}`}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
