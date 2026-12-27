import {
  createReverbImpulseBuffer,
  DEFAULT_REVERB_CONFIG,
  normalizeReverbConfig,
  ReverbConfig,
} from './reverbEffect';

import {
  deleteCustomMenuSound,
  loadAllCustomMenuSounds,
  type MenuSoundSlot,
  saveCustomMenuSound,
} from './menuSoundStorage';

export type {MenuSoundSlot};

export type MenuSoundEffectId =
  | 'coin'
  | 'fireball'
  | 'sword-shine'
  | 'cursor'
  | 'soft-tick'
  | 'woodblock'
  | 'chime'
  | 'bubble'
  | 'arcade'
  | 'whoosh'
  | 'wax-tap'
  | 'custom'
  | 'none';

export interface MenuSoundConfig {
  hover: MenuSoundEffectId;
  select: MenuSoundEffectId;
  open: MenuSoundEffectId;
  close: MenuSoundEffectId;
  volume: number; // 0.0 .. 1.5
}

export interface MenuSoundOptionMeta {
  id: MenuSoundEffectId;
  label: string;
  shortLabel: string;
  sampleUrl?: string;
}

export const MENU_SOUND_OPTIONS: MenuSoundOptionMeta[] = [
  {
    id: 'coin',
    label: 'Coin (Uploaded)',
    shortLabel: 'Coin',
    sampleUrl: '/assets/aistudio/smw_coin_23c103bc.wav',
  },
  {
    id: 'fireball',
    label: 'Fireball (Uploaded)',
    shortLabel: 'Fireball',
    sampleUrl: '/assets/aistudio/fireball_e5a8ad7a.wav',
  },
  {
    id: 'sword-shine',
    label: 'Sword Shine (Uploaded)',
    shortLabel: 'Sword Shine',
    sampleUrl: '/assets/aistudio/sword_shine_1_b8342a17.wav',
  },
  {
    id: 'cursor',
    label: 'Classic Cursor (WAV)',
    shortLabel: 'Cursor',
    sampleUrl: '/assets/aistudio/cursor_971bec20.wav',
  },
  {id: 'soft-tick', label: 'Soft Tick', shortLabel: 'Soft Tick'},
  {id: 'woodblock', label: 'Warm Woodblock', shortLabel: 'Woodblock'},
  {id: 'chime', label: 'Crystal Chime', shortLabel: 'Chime'},
  {id: 'bubble', label: 'Bubble Pop', shortLabel: 'Bubble'},
  {id: 'arcade', label: 'Retro Arcade Blip', shortLabel: 'Arcade'},
  {id: 'whoosh', label: 'Airy Whoosh', shortLabel: 'Whoosh'},
  {id: 'wax-tap', label: 'Studio Wax Tap', shortLabel: 'Wax Tap'},
  {id: 'none', label: 'Silent (Off)', shortLabel: 'Off'},
];

export interface MenuSoundPack {
  id: string;
  label: string;
  config: Omit<MenuSoundConfig, 'volume'>;
}

export const MENU_SOUND_PACKS: MenuSoundPack[] = [
  {
    id: 'fireball-coin',
    label: 'Fireball & Coin',
    config: {
      hover: 'fireball',
      select: 'coin',
      open: 'soft-tick',
      close: 'none',
    },
  },
  {
    id: 'fireball-sword',
    label: 'Fireball & Sword',
    config: {
      hover: 'fireball',
      select: 'sword-shine',
      open: 'soft-tick',
      close: 'none',
    },
  },
  {
    id: 'classic-cursor',
    label: 'Classic Cursor',
    config: {
      hover: 'cursor',
      select: 'cursor',
      open: 'soft-tick',
      close: 'none',
    },
  },
  {
    id: 'arcade',
    label: 'Retro Arcade',
    config: {
      hover: 'arcade',
      select: 'bubble',
      open: 'whoosh',
      close: 'soft-tick',
    },
  },
  {
    id: 'cozy-chime',
    label: 'Cozy Chime',
    config: {
      hover: 'soft-tick',
      select: 'chime',
      open: 'wax-tap',
      close: 'none',
    },
  },
  {
    id: 'woodshop',
    label: 'Warm Woodblock',
    config: {
      hover: 'woodblock',
      select: 'wax-tap',
      open: 'whoosh',
      close: 'soft-tick',
    },
  },
  {
    id: 'silent',
    label: 'Silent',
    config: {
      hover: 'none',
      select: 'none',
      open: 'none',
      close: 'none',
    },
  },
];

export const DEFAULT_MENU_SOUND_CONFIG: MenuSoundConfig = {
  hover: 'fireball',
  select: 'coin',
  open: 'soft-tick',
  close: 'none',
  volume: 0.65,
};

const MENU_SOUND_CONFIG_LEGACY_KEY = 'crayon64_menu_sound_config_v1';
const MENU_SOUND_CONFIG_STORAGE_KEY = 'crayon64_menu_sound_config_v2';

const VALID_MENU_SOUND_IDS = new Set<string>([
  ...MENU_SOUND_OPTIONS.map((o) => o.id),
  'custom',
]);

function normalizeMenuSoundId(
  value: unknown,
  fallback: MenuSoundEffectId
): MenuSoundEffectId {
  return typeof value === 'string' && VALID_MENU_SOUND_IDS.has(value)
    ? (value as MenuSoundEffectId)
    : fallback;
}

function loadMenuSoundConfig(): MenuSoundConfig {
  if (typeof window === 'undefined') return {...DEFAULT_MENU_SOUND_CONFIG};
  try {
    const rawV2 = window.localStorage.getItem(MENU_SOUND_CONFIG_STORAGE_KEY);
    if (rawV2) {
      const parsed = JSON.parse(rawV2) as Partial<MenuSoundConfig>;
      const volume =
        typeof parsed.volume === 'number' && Number.isFinite(parsed.volume)
          ? Math.max(0, Math.min(1.5, parsed.volume))
          : DEFAULT_MENU_SOUND_CONFIG.volume;
      return {
        hover: normalizeMenuSoundId(parsed.hover, DEFAULT_MENU_SOUND_CONFIG.hover),
        select: normalizeMenuSoundId(
          parsed.select,
          DEFAULT_MENU_SOUND_CONFIG.select
        ),
        open: normalizeMenuSoundId(parsed.open, DEFAULT_MENU_SOUND_CONFIG.open),
        close: normalizeMenuSoundId(parsed.close, DEFAULT_MENU_SOUND_CONFIG.close),
        volume,
      };
    }

    const rawV1 = window.localStorage.getItem(MENU_SOUND_CONFIG_LEGACY_KEY);
    if (rawV1) {
      const parsed = JSON.parse(rawV1) as Partial<MenuSoundConfig>;
      const volume =
        typeof parsed.volume === 'number' && Number.isFinite(parsed.volume)
          ? Math.max(0, Math.min(1.5, parsed.volume))
          : DEFAULT_MENU_SOUND_CONFIG.volume;
      const migrated: MenuSoundConfig = {
        hover: normalizeMenuSoundId(parsed.hover, DEFAULT_MENU_SOUND_CONFIG.hover),
        select: DEFAULT_MENU_SOUND_CONFIG.select,
        open: normalizeMenuSoundId(parsed.open, DEFAULT_MENU_SOUND_CONFIG.open),
        close: normalizeMenuSoundId(parsed.close, DEFAULT_MENU_SOUND_CONFIG.close),
        volume,
      };
      window.localStorage.setItem(
        MENU_SOUND_CONFIG_STORAGE_KEY,
        JSON.stringify(migrated)
      );
      return migrated;
    }

    return {...DEFAULT_MENU_SOUND_CONFIG};
  } catch {
    return {...DEFAULT_MENU_SOUND_CONFIG};
  }
}

export function getMenuSoundLabel(
  id: MenuSoundEffectId,
  customName?: string | null
): string {
  if (id === 'custom') {
    return customName ? `Custom: ${customName}` : 'Custom File';
  }
  return (
    MENU_SOUND_OPTIONS.find((o) => o.id === id)?.shortLabel ??
    MENU_SOUND_OPTIONS[0].shortLabel
  );
}

const MENU_SAMPLE_URLS: Partial<Record<MenuSoundEffectId, string>> = {
  coin: '/assets/aistudio/smw_coin_23c103bc.wav',
  fireball: '/assets/aistudio/fireball_e5a8ad7a.wav',
  'sword-shine': '/assets/aistudio/sword_shine_1_b8342a17.wav',
  cursor: '/assets/aistudio/cursor_971bec20.wav',
};

class CrayonAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGainNode: GainNode | null = null;
  private reverbDryGainNode: GainNode | null = null;
  private reverbWetGainNode: GainNode | null = null;
  private reverbConvolverNode: ConvolverNode | null = null;
  private reverbBufferKey = '';
  private reverbConfig: ReverbConfig = {...DEFAULT_REVERB_CONFIG};
  private gainNode: GainNode | null = null;
  private filterNode: BiquadFilterNode | null = null;
  private noiseSource: AudioBufferSourceNode | null = null;
  private scrapeOscNode: OscillatorNode | null = null;
  private scrapeFilterNode: BiquadFilterNode | null = null;
  private scrapeToneGainNode: GainNode | null = null;
  private enabled = false;
  private cartoonSfxEnabled = true;
  private menuHoverSoundEnabled = true;
  private menuSelectSoundEnabled = true;
  private menuSoundConfig: MenuSoundConfig = loadMenuSoundConfig();
  private menuSampleBuffers = new Map<string, AudioBuffer>();
  private menuSampleLoadPromises = new Map<string, Promise<AudioBuffer | null>>();
  private customMenuBuffers: Partial<Record<MenuSoundSlot, AudioBuffer>> = {};
  private customMenuNames: Partial<Record<MenuSoundSlot, string>> = {};
  private customMenuData: Partial<Record<MenuSoundSlot, ArrayBuffer>> = {};
  private customMenuSoundsHydrated = false;
  private customMenuSoundsPromise: Promise<void> | null = null;
  private volumeGain = 1.0; // 0.0 .. 4.0 (0% .. 400%)
  private isInitialized = false;
  private lastFunBrushSfxMs = 0;
  private lastMenuHoverSfxMs = 0;
  private lastMenuSelectSfxMs = 0;
  private lastMenuOpenSfxMs = 0;
  private lastMenuCloseSfxMs = 0;

  setEnabled(value: boolean): void {
    this.enabled = value;
    if (!value && this.ctx) {
      if (this.gainNode) {
        this.gainNode.gain.setTargetAtTime(0, this.ctx.currentTime, 0.03);
      }
      if (this.scrapeToneGainNode) {
        this.scrapeToneGainNode.gain.setTargetAtTime(
          0,
          this.ctx.currentTime,
          0.025
        );
      }
    }
  }

  getCartoonSfxEnabled(): boolean {
    return this.cartoonSfxEnabled;
  }

  setCartoonSfxEnabled(value: boolean): void {
    this.cartoonSfxEnabled = value;
  }

  getMenuSoundConfig(): MenuSoundConfig {
    return {...this.menuSoundConfig};
  }

  private persistMenuSoundConfig(): void {
    try {
      window.localStorage.setItem(
        MENU_SOUND_CONFIG_STORAGE_KEY,
        JSON.stringify(this.menuSoundConfig)
      );
    } catch {
      // Ignore storage errors
    }
  }

  setMenuSoundConfig(next: Partial<MenuSoundConfig>): MenuSoundConfig {
    const merged: MenuSoundConfig = {
      hover: normalizeMenuSoundId(next.hover, this.menuSoundConfig.hover),
      select: normalizeMenuSoundId(next.select, this.menuSoundConfig.select),
      open: normalizeMenuSoundId(next.open, this.menuSoundConfig.open),
      close: normalizeMenuSoundId(next.close, this.menuSoundConfig.close),
      volume:
        typeof next.volume === 'number' && Number.isFinite(next.volume)
          ? Math.max(0, Math.min(1.5, next.volume))
          : this.menuSoundConfig.volume,
    };
    this.menuSoundConfig = merged;
    this.persistMenuSoundConfig();
    this.preloadConfiguredMenuSounds();
    return {...merged};
  }

  applyMenuSoundPack(packId: string): MenuSoundConfig | null {
    const pack = MENU_SOUND_PACKS.find((p) => p.id === packId);
    if (!pack) return null;
    return this.setMenuSoundConfig(pack.config);
  }

  getCustomMenuSoundNames(): Partial<Record<MenuSoundSlot, string>> {
    return {...this.customMenuNames};
  }

  hydrateCustomMenuSounds(): Promise<void> {
    if (this.customMenuSoundsHydrated) {
      return Promise.resolve();
    }
    if (this.customMenuSoundsPromise) {
      return this.customMenuSoundsPromise;
    }
    this.customMenuSoundsPromise = loadAllCustomMenuSounds()
      .then((records) => {
        for (const rec of records) {
          this.customMenuNames[rec.slot] = rec.name;
          this.customMenuData[rec.slot] = rec.data.slice(0);
          if (this.ctx) {
            void this.decodeCustomMenuBuffer(rec.slot);
          }
        }
        this.customMenuSoundsHydrated = true;
      })
      .catch(() => {
        this.customMenuSoundsHydrated = true;
      });
    return this.customMenuSoundsPromise;
  }

  private async decodeCustomMenuBuffer(
    slot: MenuSoundSlot
  ): Promise<AudioBuffer | null> {
    const existing = this.customMenuBuffers[slot];
    if (existing) return existing;
    const raw = this.customMenuData[slot];
    if (!raw) return null;
    this.ensureInit();
    const ctx = this.ctx;
    if (!ctx) return null;
    try {
      const decoded = await ctx.decodeAudioData(raw.slice(0));
      this.customMenuBuffers[slot] = decoded;
      return decoded;
    } catch {
      return null;
    }
  }

  async setCustomMenuSoundFile(
    slot: MenuSoundSlot,
    file: File
  ): Promise<string> {
    const saved = await saveCustomMenuSound(slot, file);
    this.customMenuNames[slot] = saved.name;
    this.customMenuData[slot] = saved.data.slice(0);
    delete this.customMenuBuffers[slot];
    await this.decodeCustomMenuBuffer(slot);
    this.setMenuSoundConfig({[slot]: 'custom'});
    this.previewMenuSound(slot, 'custom');
    return saved.name;
  }

  async clearCustomMenuSound(slot: MenuSoundSlot): Promise<void> {
    await deleteCustomMenuSound(slot);
    delete this.customMenuNames[slot];
    delete this.customMenuData[slot];
    delete this.customMenuBuffers[slot];
    if (this.menuSoundConfig[slot] === 'custom') {
      this.setMenuSoundConfig({[slot]: DEFAULT_MENU_SOUND_CONFIG[slot]});
    }
  }

  private loadMenuSampleBuffer(url: string): Promise<AudioBuffer | null> {
    const cached = this.menuSampleBuffers.get(url);
    if (cached) return Promise.resolve(cached);
    const inflight = this.menuSampleLoadPromises.get(url);
    if (inflight) return inflight;
    if (typeof window === 'undefined' || typeof fetch === 'undefined') {
      return Promise.resolve(null);
    }
    this.ensureInit();
    const ctx = this.ctx;
    if (!ctx) return Promise.resolve(null);

    const promise = fetch(url)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.arrayBuffer();
      })
      .then((data) => ctx.decodeAudioData(data.slice(0)))
      .then((decoded) => {
        this.menuSampleBuffers.set(url, decoded);
        return decoded;
      })
      .catch(() => {
        this.menuSampleLoadPromises.delete(url);
        return null;
      });
    this.menuSampleLoadPromises.set(url, promise);
    return promise;
  }

  private playAudioBuffer(
    ctx: AudioContext,
    buf: AudioBuffer,
    volume: number,
    playbackRate = 1
  ): void {
    try {
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.playbackRate.value = playbackRate;
      const gain = ctx.createGain();
      gain.gain.value = volume;
      src.connect(gain);
      gain.connect(this.getOutputNode() ?? ctx.destination);
      src.start(ctx.currentTime);
    } catch {
      // Ignore playback errors
    }
  }

  private playSynthMenuEffect(
    ctx: AudioContext,
    effectId: MenuSoundEffectId,
    slot: MenuSoundSlot,
    volume: number
  ): void {
    if (volume <= 0.001) return;
    const now = ctx.currentTime;
    const out = this.getOutputNode() ?? ctx.destination;
    const slotPitch =
      slot === 'select'
        ? 1.18
        : slot === 'open'
          ? 1.06
          : slot === 'close'
            ? 0.82
            : 1.0;

    switch (effectId) {
      case 'soft-tick': {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        const fStart = 760 * slotPitch;
        const fEnd = slot === 'close' ? fStart * 0.65 : fStart * 1.24;
        osc.frequency.setValueAtTime(fStart, now);
        osc.frequency.exponentialRampToValueAtTime(fEnd, now + 0.032);
        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(0.11 * volume, now + 0.004);
        g.gain.exponentialRampToValueAtTime(0.0008, now + 0.045);
        osc.connect(g);
        g.connect(out);
        osc.start(now);
        osc.stop(now + 0.05);
        return;
      }
      case 'woodblock': {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'triangle';
        const base = 540 * slotPitch;
        osc.frequency.setValueAtTime(base, now);
        osc.frequency.exponentialRampToValueAtTime(base * 0.72, now + 0.055);
        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(0.18 * volume, now + 0.005);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.075);
        osc.connect(g);
        g.connect(out);
        osc.start(now);
        osc.stop(now + 0.085);
        return;
      }
      case 'chime': {
        const notes =
          slot === 'select'
            ? [783.99, 1174.66]
            : slot === 'close'
              ? [659.25, 493.88]
              : slot === 'open'
                ? [587.33, 880.0]
                : [987.77];
        notes.forEach((freq, idx) => {
          const t0 = now + idx * 0.032;
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, t0);
          g.gain.setValueAtTime(0.001, t0);
          g.gain.linearRampToValueAtTime(0.11 * volume, t0 + 0.008);
          g.gain.exponentialRampToValueAtTime(0.0008, t0 + 0.16);
          osc.connect(g);
          g.connect(out);
          osc.start(t0);
          osc.stop(t0 + 0.17);
        });
        return;
      }
      case 'bubble': {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        const f0 = (slot === 'close' ? 580 : 250) * slotPitch;
        const f1 = (slot === 'close' ? 220 : 690) * slotPitch;
        osc.frequency.setValueAtTime(f0, now);
        osc.frequency.exponentialRampToValueAtTime(f1, now + 0.06);
        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(0.17 * volume, now + 0.007);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.085);
        osc.connect(g);
        g.connect(out);
        osc.start(now);
        osc.stop(now + 0.095);
        return;
      }
      case 'arcade': {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'square';
        const f0 = (slot === 'close' ? 520 : 440) * slotPitch;
        osc.frequency.setValueAtTime(f0, now);
        if (slot === 'select') {
          osc.frequency.setValueAtTime(f0 * 1.33, now + 0.032);
        } else {
          osc.frequency.exponentialRampToValueAtTime(
            slot === 'close' ? f0 * 0.65 : f0 * 1.25,
            now + 0.048
          );
        }
        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(0.065 * volume, now + 0.005);
        g.gain.exponentialRampToValueAtTime(0.0008, now + 0.075);
        osc.connect(g);
        g.connect(out);
        osc.start(now);
        osc.stop(now + 0.085);
        return;
      }
      case 'whoosh': {
        const dur = slot === 'select' ? 0.11 : 0.085;
        const samples = Math.floor(ctx.sampleRate * dur);
        const buf = ctx.createBuffer(1, samples, ctx.sampleRate);
        const ch = buf.getChannelData(0);
        for (let i = 0; i < samples; i++) {
          const t = i / samples;
          ch[i] = (Math.random() * 2 - 1) * Math.sin(t * Math.PI) * 0.38;
        }
        const src = ctx.createBufferSource();
        src.buffer = buf;
        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(slot === 'close' ? 1900 : 580, now);
        filter.frequency.exponentialRampToValueAtTime(
          slot === 'close' ? 540 : 2100,
          now + dur
        );
        filter.Q.value = 1.6;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.14 * volume, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + dur);
        src.connect(filter);
        filter.connect(g);
        g.connect(out);
        src.start(now);
        src.stop(now + dur + 0.01);
        return;
      }
      case 'wax-tap': {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'triangle';
        const f0 = 320 * slotPitch;
        osc.frequency.setValueAtTime(f0, now);
        osc.frequency.exponentialRampToValueAtTime(f0 * 0.52, now + 0.055);
        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(0.16 * volume, now + 0.006);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.075);
        osc.connect(g);
        g.connect(out);
        osc.start(now);
        osc.stop(now + 0.085);
        return;
      }
      default:
        return;
    }
  }

  private playMenuEffect(
    slot: MenuSoundSlot,
    effectId: MenuSoundEffectId,
    bypassEnabled = false
  ): void {
    if (effectId === 'none') return;
    if (this.volumeGain <= 0 || this.menuSoundConfig.volume <= 0) return;
    if (!bypassEnabled) {
      if (slot === 'hover' && !this.menuHoverSoundEnabled) return;
      if (slot === 'select' && !this.menuSelectSoundEnabled) return;
    }

    this.ensureInit();
    const ctx = this.ctx;
    if (!ctx) return;

    if (ctx.state === 'suspended') {
      void ctx.resume().catch(() => {});
    }

    const level = this.menuSoundConfig.volume;

    if (effectId === 'custom') {
      const existing = this.customMenuBuffers[slot];
      if (existing) {
        this.playAudioBuffer(ctx, existing, level);
        return;
      }
      const requestedAt = performance.now();
      void this.decodeCustomMenuBuffer(slot).then((buf) => {
        if (buf && performance.now() - requestedAt < 500) {
          this.playAudioBuffer(ctx, buf, level);
        }
      });
      return;
    }

    const sampleUrl = MENU_SAMPLE_URLS[effectId];
    if (sampleUrl) {
      const rate =
        slot === 'close' ? 0.86 : slot === 'open' ? 1.06 : 1.0;
      const cached = this.menuSampleBuffers.get(sampleUrl);
      if (cached) {
        this.playAudioBuffer(ctx, cached, level, rate);
        return;
      }
      const requestedAt = performance.now();
      void this.loadMenuSampleBuffer(sampleUrl).then((buf) => {
        if (buf && performance.now() - requestedAt < 450) {
          this.playAudioBuffer(ctx, buf, level, rate);
        }
      });
      return;
    }

    this.playSynthMenuEffect(ctx, effectId, slot, level);
  }

  previewMenuSound(slot: MenuSoundSlot, effectId?: MenuSoundEffectId): void {
    this.playMenuEffect(slot, effectId ?? this.menuSoundConfig[slot], true);
  }

  preloadConfiguredMenuSounds(): void {
    const cfg = this.menuSoundConfig;
    const ids: MenuSoundEffectId[] = [cfg.hover, cfg.select, cfg.open, cfg.close];
    for (const id of ids) {
      const url = MENU_SAMPLE_URLS[id];
      if (url) void this.loadMenuSampleBuffer(url);
    }
    if (ids.includes('custom')) {
      void this.hydrateCustomMenuSounds();
    }
  }

  getMenuHoverSoundEnabled(): boolean {
    return this.menuHoverSoundEnabled;
  }

  setMenuHoverSoundEnabled(value: boolean): void {
    this.menuHoverSoundEnabled = value;
  }

  /** Plays the configured menu hover/highlight sound. */
  playMenuHover(): void {
    if (!this.menuHoverSoundEnabled || this.menuSoundConfig.hover === 'none') {
      return;
    }
    const nowMs = performance.now();
    if (nowMs - this.lastMenuHoverSfxMs < 35) return;
    this.lastMenuHoverSfxMs = nowMs;
    this.playMenuEffect('hover', this.menuSoundConfig.hover);
  }

  preloadMenuHoverSound(): void {
    if (!this.menuHoverSoundEnabled) return;
    const url = MENU_SAMPLE_URLS[this.menuSoundConfig.hover];
    if (url) void this.loadMenuSampleBuffer(url);
    if (this.menuSoundConfig.hover === 'custom') {
      void this.hydrateCustomMenuSounds();
    }
  }

  getMenuSelectSoundEnabled(): boolean {
    return this.menuSelectSoundEnabled;
  }

  setMenuSelectSoundEnabled(value: boolean): void {
    this.menuSelectSoundEnabled = value;
  }

  /** Plays the configured menu selected sound. */
  playMenuSelect(): void {
    if (!this.menuSelectSoundEnabled || this.menuSoundConfig.select === 'none') {
      return;
    }
    const nowMs = performance.now();
    if (nowMs - this.lastMenuSelectSfxMs < 50) return;
    this.lastMenuSelectSfxMs = nowMs;
    this.playMenuEffect('select', this.menuSoundConfig.select);
  }

  /** Plays the configured menu open sound (dropdowns & submenus). */
  playMenuOpen(): void {
    if (this.menuSoundConfig.open === 'none') return;
    const nowMs = performance.now();
    if (nowMs - this.lastMenuOpenSfxMs < 55) return;
    this.lastMenuOpenSfxMs = nowMs;
    this.playMenuEffect('open', this.menuSoundConfig.open, true);
  }

  /** Plays the configured menu close sound. */
  playMenuClose(): void {
    if (this.menuSoundConfig.close === 'none') return;
    const nowMs = performance.now();
    if (nowMs - this.lastMenuCloseSfxMs < 55) return;
    this.lastMenuCloseSfxMs = nowMs;
    this.playMenuEffect('close', this.menuSoundConfig.close, true);
  }

  preloadMenuSelectSound(): void {
    if (!this.menuSelectSoundEnabled) return;
    const url = MENU_SAMPLE_URLS[this.menuSoundConfig.select];
    if (url) void this.loadMenuSampleBuffer(url);
    if (this.menuSoundConfig.select === 'custom') {
      void this.hydrateCustomMenuSounds();
    }
  }

  private ensureCartoonCtx(): AudioContext | null {
    if (!this.cartoonSfxEnabled) return null;
    this.ensureInit();
    if (!this.ctx) return null;
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  getVolumeGain(): number {
    return this.volumeGain;
  }

  setVolumeGain(value: number): void {
    const clamped = Number.isFinite(value)
      ? Math.max(0, Math.min(4, value))
      : 1;
    this.volumeGain = clamped;
    if (this.masterGainNode && this.ctx) {
      this.masterGainNode.gain.setTargetAtTime(
        clamped,
        this.ctx.currentTime,
        0.02
      );
    }
  }

  getReverbConfig(): ReverbConfig {
    return {...this.reverbConfig};
  }

  private applyReverbNodes(smooth: boolean): void {
    const ctx = this.ctx;
    const dryGain = this.reverbDryGainNode;
    const wetGain = this.reverbWetGainNode;
    const convolver = this.reverbConvolverNode;
    if (!ctx || !dryGain || !wetGain || !convolver) return;

    const cfg = this.reverbConfig;
    const isOff = cfg.preset === 'off' || cfg.wetMix <= 0.005;
    if (!isOff) {
      const nextKey = `${cfg.preset}:${cfg.decaySec.toFixed(2)}`;
      if (this.reverbBufferKey !== nextKey) {
        convolver.buffer = createReverbImpulseBuffer(ctx, cfg);
        this.reverbBufferKey = nextKey;
      }
    }

    const targetDry = isOff ? 1.0 : 1 - cfg.wetMix * 0.34;
    const targetWet = isOff ? 0.0 : cfg.wetMix * 1.18;
    const now = ctx.currentTime;
    if (smooth) {
      dryGain.gain.setTargetAtTime(targetDry, now, 0.03);
      wetGain.gain.setTargetAtTime(targetWet, now, 0.03);
    } else {
      dryGain.gain.setValueAtTime(targetDry, now);
      wetGain.gain.setValueAtTime(targetWet, now);
    }
  }

  setReverbConfig(next: Partial<ReverbConfig>): void {
    this.reverbConfig = normalizeReverbConfig({
      ...this.reverbConfig,
      ...next,
    });
    if (this.ctx) {
      this.applyReverbNodes(true);
    }
  }

  private getOutputNode(): AudioNode | null {
    return this.masterGainNode ?? this.ctx?.destination ?? null;
  }

  private ensureInit(): void {
    if (this.isInitialized || typeof window === 'undefined') return;
    const AudioCtx = window.AudioContext || (window as unknown as {webkitAudioContext: typeof AudioContext}).webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    const bufferSize = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = buffer.getChannelData(0);

    // Pink-ish warm paper grain noise
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99765 * b0 + white * 0.099046;
      b1 = 0.963 * b1 + white * 0.2965164;
      b2 = 0.57 * b2 + white * 1.0526913;
      output[i] = (b0 + b1 + b2 + white * 0.1848) * 0.12;
    }

    const masterGain = ctx.createGain();
    masterGain.gain.value = this.volumeGain;

    // Gentle limiter so boosted gain (up to 400%) + reverb tail stays punchy without harsh clipping
    const limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -4;
    limiter.knee.value = 10;
    limiter.ratio.value = 6;
    limiter.attack.value = 0.004;
    limiter.release.value = 0.08;

    // Real-time stereo convolution reverb wet/dry send-return bus
    const reverbDryGain = ctx.createGain();
    const reverbWetGain = ctx.createGain();
    const reverbConvolver = ctx.createConvolver();
    reverbConvolver.normalize = true;

    masterGain.connect(reverbDryGain);
    reverbDryGain.connect(limiter);

    masterGain.connect(reverbConvolver);
    reverbConvolver.connect(reverbWetGain);
    reverbWetGain.connect(limiter);

    limiter.connect(ctx.destination);

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1450;
    filter.Q.value = 1.4;

    const gain = ctx.createGain();
    gain.gain.value = 0;

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(masterGain);
    noise.start();

    // Layer B: subtle wax stick-slip harmonic resonance oscillator for tactile pitch modulation
    const scrapeOsc = ctx.createOscillator();
    scrapeOsc.type = 'triangle';
    scrapeOsc.frequency.value = 260;

    const scrapeFilter = ctx.createBiquadFilter();
    scrapeFilter.type = 'bandpass';
    scrapeFilter.frequency.value = 420;
    scrapeFilter.Q.value = 1.8;

    const scrapeToneGain = ctx.createGain();
    scrapeToneGain.gain.value = 0;

    scrapeOsc.connect(scrapeFilter);
    scrapeFilter.connect(scrapeToneGain);
    scrapeToneGain.connect(masterGain);
    scrapeOsc.start();

    this.ctx = ctx;
    this.masterGainNode = masterGain;
    this.reverbDryGainNode = reverbDryGain;
    this.reverbWetGainNode = reverbWetGain;
    this.reverbConvolverNode = reverbConvolver;
    this.applyReverbNodes(false);
    this.noiseSource = noise;
    this.filterNode = filter;
    this.gainNode = gain;
    this.scrapeOscNode = scrapeOsc;
    this.scrapeFilterNode = scrapeFilter;
    this.scrapeToneGainNode = scrapeToneGain;
    this.isInitialized = true;
  }

  strokeMove(
    speedPx: number,
    pressure = 0.75,
    speedNormOverride?: number,
    tipMode: 'sharp' | 'classic' | 'side' = 'classic'
  ): void {
    if (!this.enabled) return;
    this.ensureInit();
    if (!this.ctx || !this.gainNode || !this.filterNode) return;
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    const now = this.ctx.currentTime;
    const distNorm = Math.max(0, Math.min(1, speedPx / 28));
    const speedNorm =
      typeof speedNormOverride === 'number' && Number.isFinite(speedNormOverride)
        ? Math.max(0, Math.min(1, speedNormOverride * 0.75 + distNorm * 0.25))
        : distNorm;

    const clampedPress = Math.max(0.01, Math.min(8.0, pressure));
    const pressureNorm = Math.max(0, Math.min(1, (clampedPress - 0.01) / 7.5));
    const pressGain = 0.45 + pressureNorm * 1.25;

    const tipPitchMult =
      tipMode === 'sharp' ? 1.16 : tipMode === 'side' ? 0.78 : 1.0;

    // 1. Shift paper-grain playback rate upward with speed + hand pressure
    if (this.noiseSource) {
      const targetRate =
        (0.72 + speedNorm * 0.78 + pressureNorm * 0.44) * tipPitchMult;
      this.noiseSource.playbackRate.setTargetAtTime(
        Math.max(0.55, Math.min(2.3, targetRate)),
        now,
        0.024
      );
    }

    // 2. Modulate primary scrape bandpass pitch & Q sharpness
    const targetGain = (0.014 + speedNorm * 0.044) * pressGain;
    const targetFreq =
      (740 + speedNorm * 1320 + pressureNorm * 580) * tipPitchMult;
    const targetQ = 1.25 + pressureNorm * 1.95;
    this.gainNode.gain.setTargetAtTime(targetGain, now, 0.02);
    this.filterNode.frequency.setTargetAtTime(
      Math.max(420, Math.min(3800, targetFreq)),
      now,
      0.025
    );
    this.filterNode.Q.setTargetAtTime(targetQ, now, 0.03);

    // 3. Modulate subtle wax stick-slip harmonic pitch
    if (this.scrapeOscNode && this.scrapeFilterNode && this.scrapeToneGainNode) {
      const scrapePitch =
        (195 + speedNorm * 245 + pressureNorm * 175) * tipPitchMult;
      const scrapeHarmonicFreq = scrapePitch * 1.65;
      const scrapeAmp =
        speedNorm > 0.02
          ? (0.0025 + speedNorm * 0.009) * (0.45 + pressureNorm * 1.1)
          : 0;
      this.scrapeOscNode.frequency.setTargetAtTime(scrapePitch, now, 0.025);
      this.scrapeFilterNode.frequency.setTargetAtTime(
        scrapeHarmonicFreq,
        now,
        0.025
      );
      this.scrapeToneGainNode.gain.setTargetAtTime(scrapeAmp, now, 0.025);
    }
  }

  strokeEnd(): void {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    if (this.gainNode) {
      this.gainNode.gain.setTargetAtTime(0, now, 0.025);
    }
    if (this.scrapeToneGainNode) {
      this.scrapeToneGainNode.gain.setTargetAtTime(0, now, 0.02);
    }
  }

  playSharpenerClick(): void {
    if (this.cartoonSfxEnabled) {
      this.playCartoonSqueak(1.05);
      return;
    }
    if (!this.enabled) return;
    this.ensureInit();
    if (!this.ctx) return;
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(320, now);
    osc.frequency.exponentialRampToValueAtTime(620, now + 0.11);
    osc.frequency.exponentialRampToValueAtTime(440, now + 0.18);
    g.gain.setValueAtTime(0.06, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.2);

    osc.connect(g);
    g.connect(this.getOutputNode() ?? this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.21);
  }

  playPaperPeel(intensity = 1): void {
    if (!this.enabled) return;
    this.ensureInit();
    if (!this.ctx) return;
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }

    const ctx = this.ctx;
    const clamped = Math.max(0.55, Math.min(1.35, intensity));
    const duration = 0.11 + clamped * 0.05;
    const sampleCount = Math.floor(ctx.sampleRate * duration);
    const buf = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < sampleCount; i++) {
      const t = i / sampleCount;
      const flutter = 0.5 + 0.5 * Math.sin(t * Math.PI * (6 + clamped * 3));
      const env = Math.sin(t * Math.PI) * flutter;
      ch[i] = (Math.random() * 2 - 1) * env * 0.44;
    }

    const src = ctx.createBufferSource();
    src.buffer = buf;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(2150 + clamped * 380, ctx.currentTime);
    filter.frequency.exponentialRampToValueAtTime(
      1100 + clamped * 160,
      ctx.currentTime + duration
    );
    filter.Q.value = 1.35;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.14 * clamped, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.002, ctx.currentTime + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.getOutputNode() ?? this.ctx.destination);
    src.start(ctx.currentTime);
    src.stop(ctx.currentTime + duration + 0.01);
  }

  exportStrokeSweep(speedNorm: number, pressureNorm: number): void {
    if (!this.enabled) return;
    this.ensureInit();
    if (!this.ctx) return;
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }

    const ctx = this.ctx;
    const now = ctx.currentTime;
    const duration = 0.08;
    const sampleCount = Math.floor(ctx.sampleRate * duration);
    const buf = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < sampleCount; i++) {
      const t = i / sampleCount;
      const env = Math.sin(t * Math.PI);
      ch[i] = (Math.random() * 2 - 1) * env * 0.35;
    }

    const src = ctx.createBufferSource();
    src.buffer = buf;

    const sNorm = Math.max(0, Math.min(1, speedNorm));
    const pNorm = Math.max(0, Math.min(1, pressureNorm));
    const baseFreq = 820 + sNorm * 1240 + pNorm * 520;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(baseFreq, now);
    filter.frequency.exponentialRampToValueAtTime(
      Math.max(480, baseFreq * (1.08 + sNorm * 0.14)),
      now + duration
    );
    filter.Q.value = 1.35 + pNorm * 1.4;

    const gain = ctx.createGain();
    const peak = 0.04 + pNorm * 0.065;
    gain.gain.setValueAtTime(peak, now);
    gain.gain.exponentialRampToValueAtTime(0.002, now + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.getOutputNode() ?? ctx.destination);
    src.start(now);
    src.stop(now + duration + 0.01);
  }

  private lastScrapeSfxMs = 0;

  /** Crisp stylus-on-wax scraping sound when carving scratchboard highlights. */
  playWaxScrape(
    speedNorm = 0.45,
    mode: 'etch' | 'chisel' | 'comb' | 'reveal' = 'etch'
  ): void {
    if (!this.enabled) return;
    const nowMs = performance.now();
    if (nowMs - this.lastScrapeSfxMs < 62) return;
    this.lastScrapeSfxMs = nowMs;

    this.ensureInit();
    if (!this.ctx) return;
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }

    const ctx = this.ctx;
    const now = ctx.currentTime;
    const duration = mode === 'chisel' ? 0.085 : 0.06;
    const sampleCount = Math.floor(ctx.sampleRate * duration);
    const buf = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < sampleCount; i++) {
      const t = i / sampleCount;
      const env = Math.sin(t * Math.PI) * (1 - t * 0.35);
      // Gritty crystalline micro-chatter for blade-on-wax carving
      const chatter = Math.sin(i * (mode === 'comb' ? 0.52 : 0.28)) * 0.3 + 0.7;
      ch[i] = (Math.random() * 2 - 1) * env * chatter * 0.34;
    }

    const src = ctx.createBufferSource();
    src.buffer = buf;

    const sNorm = Math.max(0, Math.min(1, speedNorm));
    const baseFreq =
      mode === 'chisel'
        ? 1450 + sNorm * 1100
        : mode === 'reveal'
          ? 1100 + sNorm * 850
          : 2350 + sNorm * 1650;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(baseFreq, now);
    filter.frequency.exponentialRampToValueAtTime(
      Math.max(700, baseFreq * 1.18),
      now + duration
    );
    filter.Q.value = mode === 'etch' ? 3.1 : mode === 'comb' ? 2.6 : 1.7;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.036 + sNorm * 0.042, now);
    gain.gain.exponentialRampToValueAtTime(0.0015, now + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.getOutputNode() ?? ctx.destination);
    src.start(now);
    src.stop(now + duration + 0.01);
  }

  playPageFlip(): void {
    if (this.cartoonSfxEnabled) {
      this.playCartoonPop(1.15);
      return;
    }
    if (!this.enabled) return;
    this.ensureInit();
    if (!this.ctx) return;
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }

    const ctx = this.ctx;
    const now = ctx.currentTime;
    const duration = 0.075;
    const sampleCount = Math.floor(ctx.sampleRate * duration);
    const buf = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < sampleCount; i++) {
      const t = i / sampleCount;
      const env = Math.sin(t * Math.PI) * (1 - t * 0.4);
      ch[i] = (Math.random() * 2 - 1) * env * 0.32;
    }

    const src = ctx.createBufferSource();
    src.buffer = buf;

    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(1400, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.002, now + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.getOutputNode() ?? ctx.destination);
    src.start(now);
    src.stop(now + duration + 0.01);
  }

  playWaxStamp(): void {
    if (!this.enabled) return;
    this.ensureInit();
    if (!this.ctx) return;
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }

    const ctx = this.ctx;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(145, now);
    osc.frequency.exponentialRampToValueAtTime(52, now + 0.095);
    g.gain.setValueAtTime(0.14, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
    osc.connect(g);
    g.connect(this.getOutputNode() ?? ctx.destination);
    osc.start(now);
    osc.stop(now + 0.12);
  }

  playWashBrushSwish(wetness = 0.65, isBlend = false): void {
    if (!this.enabled) return;
    this.ensureInit();
    if (!this.ctx) return;
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }

    const ctx = this.ctx;
    const now = ctx.currentTime;
    const duration = 0.085;
    const sampleCount = Math.floor(ctx.sampleRate * duration);
    const buf = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < sampleCount; i++) {
      const t = i / sampleCount;
      const env = Math.sin(t * Math.PI);
      ch[i] = (Math.random() * 2 - 1) * env * 0.22;
    }

    const src = ctx.createBufferSource();
    src.buffer = buf;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(
      isBlend ? 620 + wetness * 320 : 480 + wetness * 440,
      now
    );
    filter.Q.value = 0.9;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.032 + wetness * 0.025, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.getOutputNode() ?? ctx.destination);
    src.start(now);
    src.stop(now + duration + 0.01);
  }

  playChalkStroke(
    speedFactor = 0.5,
    mode: 'stick' | 'side' | 'pastel' | 'eraser' = 'stick'
  ): void {
    if (!this.enabled) return;
    this.ensureInit();
    if (!this.ctx) return;
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }

    const ctx = this.ctx;
    const now = ctx.currentTime;
    const duration = mode === 'eraser' ? 0.095 : 0.07;
    const sampleCount = Math.floor(ctx.sampleRate * duration);
    const buf = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < sampleCount; i++) {
      const t = i / sampleCount;
      const env = Math.sin(t * Math.PI);
      // Slight gritty powdery amplitude flicker for authentic slate tooth chatter
      const grit = mode === 'eraser' ? 1 : 0.65 + 0.35 * Math.sin(i * 0.19);
      ch[i] = (Math.random() * 2 - 1) * env * grit * 0.25;
    }

    const src = ctx.createBufferSource();
    src.buffer = buf;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    const baseFreq =
      mode === 'eraser'
        ? 360 + speedFactor * 160
        : mode === 'side'
          ? 1150 + speedFactor * 600
          : mode === 'pastel'
            ? 920 + speedFactor * 520
            : 1850 + speedFactor * 950;
    filter.frequency.setValueAtTime(baseFreq, now);
    filter.Q.value = mode === 'eraser' ? 0.75 : mode === 'stick' ? 1.85 : 1.15;

    const gain = ctx.createGain();
    const vol =
      mode === 'eraser' ? 0.036 : mode === 'pastel' ? 0.03 : 0.034 + speedFactor * 0.022;
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.getOutputNode() ?? ctx.destination);
    src.start(now);
    src.stop(now + duration + 0.01);
  }

  playExportComplete(): void {
    if (this.cartoonSfxEnabled) {
      this.playCartoonTaDa();
      return;
    }
    if (!this.enabled) return;
    this.ensureInit();
    if (!this.ctx) return;
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }

    const ctx = this.ctx;
    const now = ctx.currentTime;
    const notes = [523.25, 659.25];
    notes.forEach((freq, idx) => {
      const start = now + idx * 0.09;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);
      g.gain.setValueAtTime(0.001, start);
      g.gain.linearRampToValueAtTime(0.07, start + 0.015);
      g.gain.exponentialRampToValueAtTime(0.001, start + 0.18);
      osc.connect(g);
      g.connect(this.getOutputNode() ?? ctx.destination);
      osc.start(start);
      osc.stop(start + 0.19);
    });
  }

  /** Plays a short wax-tap preview so users can hear the current tool gain level. */
  playToolGainPreview(): void {
    this.ensureInit();
    if (!this.ctx) return;
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const out = this.getOutputNode() ?? ctx.destination;

    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(420, now);
    osc.frequency.exponentialRampToValueAtTime(660, now + 0.08);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.09, now + 0.01);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    osc.connect(g);
    g.connect(out);
    osc.start(now);
    osc.stop(now + 0.15);
  }

  /** Soft drafting bristle sweep sound across the shavings tray. */
  playBrushSweep(intensity = 0.7): void {
    if (!this.enabled) return;
    this.ensureInit();
    if (!this.ctx) return;
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }

    const ctx = this.ctx;
    const now = ctx.currentTime;
    const clamped = Math.max(0.25, Math.min(1.4, intensity));
    const duration = 0.085 + clamped * 0.035;
    const sampleCount = Math.floor(ctx.sampleRate * duration);
    const buf = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < sampleCount; i++) {
      const t = i / sampleCount;
      const env = Math.sin(t * Math.PI) * (0.82 - t * 0.28);
      ch[i] = (Math.random() * 2 - 1) * env * 0.34;
    }

    const src = ctx.createBufferSource();
    src.buffer = buf;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1650 + clamped * 520, now);
    filter.frequency.exponentialRampToValueAtTime(980, now + duration);
    filter.Q.value = 1.05;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.055 * clamped, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.getOutputNode() ?? ctx.destination);
    src.start(now);
    src.stop(now + duration + 0.01);
  }

  /** Soft dry patter when crumbs or sharpener curls drop into the collector tray. */
  playTrayDrop(count = 4): void {
    if (!this.enabled) return;
    this.ensureInit();
    if (!this.ctx) return;
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }

    const ctx = this.ctx;
    const now = ctx.currentTime;
    const taps = Math.max(2, Math.min(6, Math.round(count / 2)));
    const out = this.getOutputNode() ?? ctx.destination;

    for (let i = 0; i < taps; i++) {
      const t0 = now + i * 0.022 + Math.random() * 0.012;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      const f = 310 + Math.random() * 260;
      osc.frequency.setValueAtTime(f, t0);
      osc.frequency.exponentialRampToValueAtTime(f * 0.58, t0 + 0.032);
      g.gain.setValueAtTime(0.024, t0);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.035);
      osc.connect(g);
      g.connect(out);
      osc.start(t0);
      osc.stop(t0 + 0.04);
    }
  }

  /** Delicate glass clink + chime when shavings tumble into the keepsake jar. */
  playJarClink(fillRatio = 0.25): void {
    if (!this.enabled) return;
    this.ensureInit();
    if (!this.ctx) return;
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }

    const ctx = this.ctx;
    const now = ctx.currentTime;
    const out = this.getOutputNode() ?? ctx.destination;
    const baseFreq = 1480 - Math.max(0, Math.min(1, fillRatio)) * 320;
    const harmonics = [baseFreq, baseFreq * 1.49];

    harmonics.forEach((freq, idx) => {
      const t0 = now + idx * 0.018;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t0);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.96, t0 + 0.14);
      g.gain.setValueAtTime(idx === 0 ? 0.045 : 0.028, t0);
      g.gain.exponentialRampToValueAtTime(0.0008, t0 + 0.15);
      osc.connect(g);
      g.connect(out);
      osc.start(t0);
      osc.stop(t0 + 0.16);
    });
  }

  // ==================== REAL CARTOON SOUND EFFECTS ====================

  /** Classic springy rubber "BOING!" with FM pitch wobble (great for sticker bounce). */
  playCartoonBoing(pitchMult = 1): void {
    const ctx = this.ensureCartoonCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const out = this.getOutputNode() ?? ctx.destination;

    const osc = ctx.createOscillator();
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    const f0 = 175 * pitchMult;
    osc.frequency.setValueAtTime(f0, now);
    osc.frequency.exponentialRampToValueAtTime(510 * pitchMult, now + 0.085);
    osc.frequency.exponentialRampToValueAtTime(240 * pitchMult, now + 0.21);
    osc.frequency.exponentialRampToValueAtTime(340 * pitchMult, now + 0.34);

    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(24, now);
    lfoGain.gain.setValueAtTime(75 * pitchMult, now);
    lfoGain.gain.exponentialRampToValueAtTime(4, now + 0.36);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.16, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);

    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);
    osc.connect(gain);
    gain.connect(out);

    lfo.start(now);
    osc.start(now);
    lfo.stop(now + 0.39);
    osc.stop(now + 0.39);
  }

  /** Crisp cartoon cork "POP!" / bubble bloop. */
  playCartoonPop(pitchMult = 1): void {
    const ctx = this.ensureCartoonCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const out = this.getOutputNode() ?? ctx.destination;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(165 * pitchMult, now);
    osc.frequency.exponentialRampToValueAtTime(740 * pitchMult, now + 0.055);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.18, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.085);
    osc.connect(gain);
    gain.connect(out);
    osc.start(now);
    osc.stop(now + 0.09);
  }

  /** Juicy liquid splash-bloop for Fill Bucket pours. */
  playCartoonSplash(): void {
    const ctx = this.ensureCartoonCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const out = this.getOutputNode() ?? ctx.destination;

    // 1. Resonant water drop bloop
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(250, now);
    osc.frequency.exponentialRampToValueAtTime(790, now + 0.11);
    osc.frequency.exponentialRampToValueAtTime(340, now + 0.2);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.14, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    osc.connect(gain);
    gain.connect(out);
    osc.start(now);
    osc.stop(now + 0.23);

    // 2. Splash noise puff
    const dur = 0.16;
    const samples = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, samples, ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < samples; i++) {
      const t = i / samples;
      ch[i] = (Math.random() * 2 - 1) * Math.pow(1 - t, 1.4) * 0.4;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1100, now);
    filter.frequency.exponentialRampToValueAtTime(2400, now + dur);
    filter.Q.value = 1.6;
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(0.11, now);
    ng.gain.exponentialRampToValueAtTime(0.001, now + dur);
    src.connect(filter);
    filter.connect(ng);
    ng.connect(out);
    src.start(now);
    src.stop(now + dur + 0.01);
  }

  /** Shimmering cartoon magic sparkle / pixie-dust chime cascade. */
  playCartoonSparkle(): void {
    const ctx = this.ensureCartoonCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const out = this.getOutputNode() ?? ctx.destination;

    const chimeNotes = [1046.5, 1318.5, 1567.98, 2093.0, 2637.0];
    chimeNotes.forEach((freq, idx) => {
      const t0 = now + idx * 0.036;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, t0);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.03, t0 + 0.14);
      gain.gain.setValueAtTime(0.001, t0);
      gain.gain.linearRampToValueAtTime(0.075, t0 + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0008, t0 + 0.22);
      osc.connect(gain);
      gain.connect(out);
      osc.start(t0);
      osc.stop(t0 + 0.23);
    });
  }

  /** Playful cartoon party horn + confetti burst pop. */
  playCartoonPartyHorn(): void {
    const ctx = this.ensureCartoonCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const out = this.getOutputNode() ?? ctx.destination;

    const freqs = [392, 523.25];
    freqs.forEach((f, idx) => {
      const t0 = now + idx * 0.06;
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(f * 0.92, t0);
      osc.frequency.linearRampToValueAtTime(f, t0 + 0.03);
      osc.frequency.linearRampToValueAtTime(f * 1.04, t0 + 0.18);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(2200, t0);
      filter.Q.value = 3.2;
      gain.gain.setValueAtTime(0.001, t0);
      gain.gain.linearRampToValueAtTime(0.075, t0 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.24);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(out);
      osc.start(t0);
      osc.stop(t0 + 0.25);
    });

    // Crisp pop burst
    this.playCartoonPop(0.88);
  }

  /** Classic cartoon slide whistle up or down (great for Undo / Redo). */
  playCartoonSlideWhistle(direction: 'up' | 'down' = 'up'): void {
    const ctx = this.ensureCartoonCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const out = this.getOutputNode() ?? ctx.destination;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    if (direction === 'up') {
      osc.frequency.setValueAtTime(420, now);
      osc.frequency.exponentialRampToValueAtTime(1420, now + 0.2);
    } else {
      osc.frequency.setValueAtTime(1280, now);
      osc.frequency.exponentialRampToValueAtTime(360, now + 0.2);
    }
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.09, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    osc.connect(gain);
    gain.connect(out);
    osc.start(now);
    osc.stop(now + 0.23);
  }

  /** Goofy wet cartoon squish-splat for paint splatter & stamps. */
  playCartoonSplat(): void {
    const ctx = this.ensureCartoonCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const out = this.getOutputNode() ?? ctx.destination;

    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(360, now);
    osc.frequency.exponentialRampToValueAtTime(75, now + 0.14);
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1500, now);
    filter.frequency.exponentialRampToValueAtTime(340, now + 0.14);
    filter.Q.value = 5.5;
    gain.gain.setValueAtTime(0.11, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(out);
    osc.start(now);
    osc.stop(now + 0.17);
  }

  /** Expressive cartoon zip / whoosh for Fresh Sheet or quick clears. */
  playCartoonWhoosh(): void {
    const ctx = this.ensureCartoonCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const out = this.getOutputNode() ?? ctx.destination;

    const dur = 0.22;
    const samples = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, samples, ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < samples; i++) {
      const t = i / samples;
      ch[i] = (Math.random() * 2 - 1) * Math.sin(t * Math.PI) * 0.45;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(320, now);
    filter.frequency.exponentialRampToValueAtTime(2200, now + dur * 0.5);
    filter.frequency.exponentialRampToValueAtTime(380, now + dur);
    filter.Q.value = 2.0;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(out);
    src.start(now);
    src.stop(now + dur + 0.01);
  }

  /** Bright cartoon "Ta-Da!" fanfare triad. */
  playCartoonTaDa(): void {
    const ctx = this.ensureCartoonCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const out = this.getOutputNode() ?? ctx.destination;

    const sequence = [
      {freq: 523.25, delay: 0, dur: 0.1},
      {freq: 659.25, delay: 0.075, dur: 0.1},
      {freq: 783.99, delay: 0.15, dur: 0.11},
      {freq: 1046.5, delay: 0.225, dur: 0.28},
    ];
    for (const n of sequence) {
      const t0 = now + n.delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(n.freq, t0);
      gain.gain.setValueAtTime(0.001, t0);
      gain.gain.linearRampToValueAtTime(0.095, t0 + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + n.dur);
      osc.connect(gain);
      gain.connect(out);
      osc.start(t0);
      osc.stop(t0 + n.dur + 0.01);
    }
  }

  /** Cute rubber-toy squeak for text stamps, hearts, and sharpening. */
  playCartoonSqueak(pitchMult = 1): void {
    const ctx = this.ensureCartoonCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const out = this.getOutputNode() ?? ctx.destination;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(760 * pitchMult, now);
    osc.frequency.exponentialRampToValueAtTime(1180 * pitchMult, now + 0.045);
    osc.frequency.exponentialRampToValueAtTime(840 * pitchMult, now + 0.095);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.095, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
    osc.connect(gain);
    gain.connect(out);
    osc.start(now);
    osc.stop(now + 0.12);
  }

  /** Retro electric laser zap for Lightning & Neon brushes. */
  playCartoonZap(pitchMult = 1): void {
    const ctx = this.ensureCartoonCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const out = this.getOutputNode() ?? ctx.destination;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(1480 * pitchMult, now);
    osc.frequency.exponentialRampToValueAtTime(190 * pitchMult, now + 0.12);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.08, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
    osc.connect(gain);
    gain.connect(out);
    osc.start(now);
    osc.stop(now + 0.14);
  }

  /** Playful pentatonic bell/marimba note for Music Notes brush & soundboard. */
  playCartoonNote(): void {
    const ctx = this.ensureCartoonCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const out = this.getOutputNode() ?? ctx.destination;

    const scale = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
    const freq = scale[Math.floor(Math.random() * scale.length)];
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.11, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.22);
    osc.connect(gain);
    gain.connect(out);
    osc.start(now);
    osc.stop(now + 0.23);
  }

  /** Bouncy arcade boop for Paw Prints & Pixel Blocks brushes. */
  playCartoonBoop(pitchMult = 1): void {
    const ctx = this.ensureCartoonCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const out = this.getOutputNode() ?? ctx.destination;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(340 * pitchMult, now);
    osc.frequency.exponentialRampToValueAtTime(520 * pitchMult, now + 0.055);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.055, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.085);
    osc.connect(gain);
    gain.connect(out);
    osc.start(now);
    osc.stop(now + 0.09);
  }

  /** Throttled cartoon brush sound triggered while painting Fun Brushes. */
  playFunBrushSfx(
    mode:
      | 'confetti'
      | 'stars'
      | 'star-sparkle'
      | 'point-star-trail'
      | 'glitter-glue'
      | 'gem-glitter'
      | 'fairy-dust'
      | 'bubbles'
      | 'splatter'
      | 'hearts'
      | 'rainbow-ribbon'
      | 'fireworks'
      | 'neon-glow'
      | 'music-notes'
      | 'paw-prints'
      | 'flower-petals'
      | 'butterflies'
      | 'lightning'
      | 'snowflakes'
      | 'pixel-blocks'
  ): void {
    if (!this.cartoonSfxEnabled) return;
    const nowMs = performance.now();
    const minInterval =
      mode === 'bubbles' || mode === 'splatter' || mode === 'music-notes'
        ? 115
        : 145;
    if (nowMs - this.lastFunBrushSfxMs < minInterval) return;
    this.lastFunBrushSfxMs = nowMs;

    if (mode === 'bubbles') {
      this.playCartoonPop(0.85 + Math.random() * 0.5);
    } else if (mode === 'splatter') {
      this.playCartoonSplat();
    } else if (mode === 'hearts') {
      this.playCartoonSqueak(0.92 + Math.random() * 0.25);
    } else if (mode === 'confetti' || mode === 'fireworks') {
      this.playCartoonPop(1.0 + Math.random() * 0.35);
    } else if (mode === 'lightning') {
      this.playCartoonZap(0.9 + Math.random() * 0.28);
    } else if (mode === 'music-notes') {
      this.playCartoonNote();
    } else if (mode === 'paw-prints' || mode === 'pixel-blocks') {
      this.playCartoonBoop(0.9 + Math.random() * 0.35);
    } else if (mode === 'neon-glow') {
      this.playCartoonZap(1.25 + Math.random() * 0.2);
    } else {
      this.playCartoonSparkle();
    }
  }

  dispose(): void {
    try {
      this.noiseSource?.stop();
      this.scrapeOscNode?.stop();
      void this.ctx?.close();
    } catch {
      // Ignore cleanup errors
    }
  }
}

export const crayonAudio = new CrayonAudioEngine();

