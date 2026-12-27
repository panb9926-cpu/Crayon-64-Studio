export interface WebmEncodeOptions {
  bitrate?: number;
  pcmSamples?: Float32Array | null;
  sampleRate?: number;
}

function pickSupportedWebmMimeType(hasAudio: boolean): string | null {
  if (typeof MediaRecorder === 'undefined') return null;
  const candidates = hasAudio
    ? [
        'video/webm;codecs=vp9,opus',
        'video/webm;codecs=vp8,opus',
        'video/webm;codecs=vp9',
        'video/webm;codecs=vp8',
        'video/webm',
      ]
    : [
        'video/webm;codecs=vp9',
        'video/webm;codecs=vp8',
        'video/webm',
      ];
  for (const mime of candidates) {
    if (MediaRecorder.isTypeSupported(mime)) {
      return mime;
    }
  }
  return null;
}

/**
 * Encodes an array of ImageData frames (plus optional mono PCM audio) into a
 * browser-native WebM (.webm) video Blob via MediaRecorder.
 */
export async function encodeWebmVideo(
  frames: ImageData[],
  fps: number,
  onProgress?: (pct: number) => void,
  options: WebmEncodeOptions = {}
): Promise<Blob> {
  if (frames.length === 0) {
    return new Blob([], {type: 'video/webm'});
  }

  const width = frames[0].width;
  const height = frames[0].height;
  const safeFps = Math.max(1, fps);
  const frameDelayMs = Math.max(16, Math.round(1000 / safeFps));

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not initialize 2D canvas for WebM encoding.');
  }
  ctx.putImageData(frames[0], 0, 0);

  const canCaptureManual =
    typeof canvas.captureStream === 'function';
  if (!canCaptureManual) {
    throw new Error('WebM video recording is not supported in this browser.');
  }

  const videoStream = canvas.captureStream(0);
  const videoTrack = videoStream.getVideoTracks()[0] as
    | (MediaStreamTrack & {requestFrame?: () => void})
    | undefined;
  const hasManualFrame = typeof videoTrack?.requestFrame === 'function';

  // Fallback to automatic fps capture if requestFrame() isn't supported
  const baseStream = hasManualFrame
    ? videoStream
    : canvas.captureStream(safeFps);

  const combinedStream = new MediaStream();
  for (const t of baseStream.getVideoTracks()) {
    combinedStream.addTrack(t);
  }

  // Optional synthesized wax crayon audio track
  let audioCtx: AudioContext | null = null;
  let audioSource: AudioBufferSourceNode | null = null;
  const pcm = options.pcmSamples;
  const hasAudioInput = Boolean(pcm && pcm.length > 0);
  const audioSampleRate = options.sampleRate ?? 44100;

  if (hasAudioInput && pcm) {
    try {
      const AudioCtxCtor =
        window.AudioContext ||
        (window as unknown as {webkitAudioContext?: typeof AudioContext})
          .webkitAudioContext;
      if (AudioCtxCtor) {
        audioCtx = new AudioCtxCtor({sampleRate: audioSampleRate});
        if (audioCtx.state === 'suspended') {
          await audioCtx.resume().catch(() => undefined);
        }
        const buffer = audioCtx.createBuffer(1, pcm.length, audioSampleRate);
        buffer.getChannelData(0).set(pcm);
        audioSource = audioCtx.createBufferSource();
        audioSource.buffer = buffer;
        const dest = audioCtx.createMediaStreamDestination();
        audioSource.connect(dest);
        for (const t of dest.stream.getAudioTracks()) {
          combinedStream.addTrack(t);
        }
      }
    } catch {
      if (audioCtx) {
        void audioCtx.close().catch(() => undefined);
        audioCtx = null;
      }
      audioSource = null;
    }
  }

  const mimeType = pickSupportedWebmMimeType(
    combinedStream.getAudioTracks().length > 0
  );
  if (!mimeType) {
    if (audioCtx) {
      void audioCtx.close().catch(() => undefined);
    }
    throw new Error('This browser does not support WebM MediaRecorder encoding.');
  }

  const chunks: BlobPart[] = [];
  const recorder = new MediaRecorder(combinedStream, {
    mimeType,
    videoBitsPerSecond: options.bitrate ?? 1_800_000,
  });

  const finished = new Promise<Blob>((resolve, reject) => {
    recorder.ondataavailable = (e) => {
      if (e.data && e.data.size > 0) {
        chunks.push(e.data);
      }
    };
    recorder.onerror = () => {
      reject(new Error('WebM encoding encountered a MediaRecorder error.'));
    };
    recorder.onstop = () => {
      resolve(new Blob(chunks, {type: 'video/webm'}));
    };
  });

  recorder.start();
  if (audioSource) {
    try {
      audioSource.start();
    } catch {
      // Continue silently without audio if start fails
    }
  }

  try {
    for (let i = 0; i < frames.length; i++) {
      ctx.putImageData(frames[i], 0, 0);
      if (hasManualFrame && videoTrack?.requestFrame) {
        videoTrack.requestFrame();
      }
      onProgress?.(Math.round(((i + 1) / frames.length) * 96));
      await new Promise((r) => window.setTimeout(r, frameDelayMs));
    }

    // Small tail pause so the final frame & audio buffer flush cleanly
    await new Promise((r) => window.setTimeout(r, Math.max(80, frameDelayMs)));
    if (recorder.state !== 'inactive') {
      recorder.stop();
    }
    const blob = await finished;
    onProgress?.(100);
    return blob;
  } finally {
    if (audioSource) {
      try {
        audioSource.stop();
      } catch {
        // Ignore already-stopped errors
      }
    }
    if (audioCtx) {
      void audioCtx.close().catch(() => undefined);
    }
    for (const track of combinedStream.getTracks()) {
      track.stop();
    }
  }
}
