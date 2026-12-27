/**
 * Shared Web Audio amplifier stage for both HTMLAudioElement background music
 * playback (MP3/M4A) and MIDI / SoundFont synthesizer output.
 * Allows smooth gain control from 0% (0.0) up to 300% (3.0) with a gentle
 * safety limiter so boosted tracks never harshly clip.
 */
class MusicGainController {
  private ctx: AudioContext | null = null;
  private sourceNode: MediaElementAudioSourceNode | null = null;
  private gainNode: GainNode | null = null;
  private limiterNode: DynamicsCompressorNode | null = null;
  private boundAudioEl: HTMLAudioElement | null = null;
  private currentGain = 0.38;

  private ensureContextGraph(): {ctx: AudioContext; gainNode: GainNode} | null {
    if (typeof window === 'undefined') return null;

    if (!this.ctx || this.ctx.state === 'closed') {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as {webkitAudioContext?: typeof AudioContext})
          .webkitAudioContext;
      if (!AudioCtx) return null;

      try {
        const ctx = new AudioCtx();
        const gain = ctx.createGain();
        gain.gain.value = this.currentGain;

        const limiter = ctx.createDynamicsCompressor();
        limiter.threshold.value = -3;
        limiter.knee.value = 10;
        limiter.ratio.value = 6;
        limiter.attack.value = 0.005;
        limiter.release.value = 0.1;

        gain.connect(limiter);
        limiter.connect(ctx.destination);

        this.ctx = ctx;
        this.gainNode = gain;
        this.limiterNode = limiter;
        this.sourceNode = null;
        this.boundAudioEl = null;
      } catch {
        return null;
      }
    }

    if (!this.gainNode) return null;
    return {ctx: this.ctx, gainNode: this.gainNode};
  }

  attachAndResume(audio: HTMLAudioElement | null): void {
    if (!audio || typeof window === 'undefined') return;
    const graph = this.ensureContextGraph();
    if (!graph) return;
    const {ctx, gainNode} = graph;

    if (this.boundAudioEl !== audio) {
      try {
        this.sourceNode?.disconnect();
      } catch {
        // Ignore disconnect errors
      }
      try {
        const source = ctx.createMediaElementSource(audio);
        source.connect(gainNode);
        this.sourceNode = source;
        this.boundAudioEl = audio;
        // Keep element at unity once Web Audio gain controls full 0..3.0 range
        audio.volume = 1;
      } catch {
        // Fallback cleanly to HTMLAudioElement.volume (0..1) if Web Audio attach fails
      }
    }

    if (ctx.state === 'suspended') {
      void ctx.resume().catch(() => {});
    }
  }

  ensureMidiOutput(): {ctx: AudioContext; gainNode: GainNode} | null {
    const graph = this.ensureContextGraph();
    if (!graph) return null;
    if (graph.ctx.state === 'suspended') {
      void graph.ctx.resume().catch(() => {});
    }
    return graph;
  }

  getCtx(): AudioContext | null {
    return this.ensureMidiOutput()?.ctx ?? null;
  }

  getGainNode(): GainNode | null {
    return this.ensureMidiOutput()?.gainNode ?? null;
  }

  applyGain(audio: HTMLAudioElement | null, gainValue: number): void {
    const clamped = Number.isFinite(gainValue)
      ? Math.max(0, Math.min(3, gainValue))
      : 0.38;
    this.currentGain = clamped;

    // Always update the shared Web Audio gain stage so MIDI / SoundFont volume
    // responds live right alongside MP3/M4A tracks.
    if (this.gainNode && this.ctx && this.ctx.state !== 'closed') {
      this.gainNode.gain.setTargetAtTime(clamped, this.ctx.currentTime, 0.025);
    }

    if (!audio) return;
    if (this.boundAudioEl === audio && this.gainNode && this.ctx) {
      audio.volume = 1;
      if (clamped > 0 && this.ctx.state === 'suspended') {
        void this.ctx.resume().catch(() => {});
      }
      return;
    }

    audio.volume = Math.max(0, Math.min(1, clamped));
  }

  dispose(): void {
    try {
      this.sourceNode?.disconnect();
      this.gainNode?.disconnect();
      this.limiterNode?.disconnect();
      if (this.ctx && this.ctx.state !== 'closed') {
        void this.ctx.close().catch(() => {});
      }
    } catch {
      // Ignore cleanup errors
    }
    this.sourceNode = null;
    this.gainNode = null;
    this.limiterNode = null;
    this.ctx = null;
    this.boundAudioEl = null;
  }
}

export const musicGainController = new MusicGainController();
