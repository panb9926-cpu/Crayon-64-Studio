import React, {useEffect, useRef, useState} from 'react';
import {
  Check,
  ChevronDown,
  Loader2,
  Music,
  Pause,
  Play,
  Trash2,
  Upload,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  getSmoothJazzTrackUrl,
  isSmoothJazzTrack,
} from '../utils/smoothJazzSynth';
import {
  formatFileSize,
  formatMidiDisplayName,
  isRmiFileName,
  type StoredMidiMeta,
  type StoredSoundFontMeta,
} from '../utils/midiStorage';
import type {MidiEngineKind} from '../utils/midiSynthEngine';

export type BackgroundMusicTrackId =
  | 'going-home-live'
  | 'starlight-chimes'
  | 'midnight-lounge-jazz'
  | 'sunset-bossa-jazz'
  | 'rainy-cafe-jazz'
  | 'dreamy-chimes'
  | 'sunny-piano'
  | 'pallet-town'
  | 'gallery'
  | 'super-mario-bros-remix'
  | 'underground'
  | 'friend-like-me'
  | 'midi-custom';

export interface BackgroundMusicTrack {
  id: BackgroundMusicTrackId;
  title: string;
  subtitle: string;
  src: string;
}

export const BACKGROUND_MUSIC_TRACKS: BackgroundMusicTrack[] = [
  {
    id: 'going-home-live',
    title: 'Going Home (Live)',
    subtitle: 'Warm live smooth-jazz saxophone',
    src: '/assets/aistudio/Going_Home__Live__85addb9c.mp3',
  },
  {
    id: 'starlight-chimes',
    title: 'Starlight Chimes',
    subtitle: 'Ambient music-box loop',
    src: '/assets/aistudio/videoplayback__2__b92638fa.m4a',
  },
  {
    id: 'midnight-lounge-jazz',
    title: 'Midnight Lounge Jazz',
    subtitle: 'Velvet Rhodes, walking bass & brushes',
    src: '',
  },
  {
    id: 'sunset-bossa-jazz',
    title: 'Sunset Bossa Jazz',
    subtitle: 'Warm bossa-nova groove & flügelhorn',
    src: '',
  },
  {
    id: 'rainy-cafe-jazz',
    title: 'Rainy Café Smooth Jazz',
    subtitle: 'Mellow late-night electric piano ballad',
    src: '',
  },
  {
    id: 'dreamy-chimes',
    title: 'Dreamy Chimes',
    subtitle: 'Soft music-box & flute loop',
    src: '/assets/aistudio/592a83e4-e42c-4d8e-8e31-d8a02c4c34a8_06d815e6.mp3',
  },
  {
    id: 'sunny-piano',
    title: 'Sunny Piano',
    subtitle: 'Upbeat piano loop',
    src: '/assets/aistudio/6dfaf534-58e5-4f79-83f3-ea1fa0f1c5e1_11c51695.mp3',
  },
  {
    id: 'pallet-town',
    title: 'Pallet Town',
    subtitle: 'Gentle hometown theme',
    src: '/assets/aistudio/03._Pallet_Town_24017e10.mp3',
  },
  {
    id: 'gallery',
    title: 'Gallery',
    subtitle: 'Retro art gallery theme',
    src: '/assets/aistudio/2-26._Gallery_d4d26489.mp3',
  },
  {
    id: 'super-mario-bros-remix',
    title: 'Super Mario Bros. Remix',
    subtitle: 'Upbeat retro chiptune remix',
    src: '/assets/aistudio/10b_Super_Mario_Bros._Remix_fd4d248e.mp3',
  },
  {
    id: 'underground',
    title: 'Underground',
    subtitle: 'Classic underground chiptune theme',
    src: '/assets/aistudio/13a_Underground_11f8b41e.mp3',
  },
  {
    id: 'friend-like-me',
    title: 'Friend Like Me (Inside the Lamp)',
    subtitle: 'Playful brassy chiptune level theme',
    src: '/assets/aistudio/15._Friend_Like_Me__Level_8_-_Inside_the_Lamp__83702a51.mp3',
  },
  {
    id: 'midi-custom',
    title: 'Custom MIDI / .RMI Song',
    subtitle: 'Uploaded .mid, .midi, .rmi or .kar',
    src: '',
  },
];

export const DEFAULT_BGM_TRACK_ID: BackgroundMusicTrackId = 'going-home-live';

export function getBackgroundMusicTrack(
  id: BackgroundMusicTrackId
): BackgroundMusicTrack {
  return (
    BACKGROUND_MUSIC_TRACKS.find((t) => t.id === id) ??
    BACKGROUND_MUSIC_TRACKS[0]
  );
}

export function resolveBackgroundMusicTrackSrc(
  id: BackgroundMusicTrackId
): string {
  if (isSmoothJazzTrack(id)) {
    return getSmoothJazzTrackUrl(id);
  }
  return getBackgroundMusicTrack(id).src;
}

interface BackgroundMusicControlProps {
  enabled: boolean;
  trackId: BackgroundMusicTrackId;
  volume: number;
  isPlaying: boolean;
  waitingForGesture: boolean;
  onToggleEnabled: () => void;
  onSelectTrack: (trackId: BackgroundMusicTrackId) => void;
  onChangeVolume: (volume: number) => void;
  midiFiles?: StoredMidiMeta[];
  activeMidiId?: string | null;
  soundFontFiles?: StoredSoundFontMeta[];
  activeSoundFontId?: string | null;
  midiEngine?: MidiEngineKind;
  midiLoading?: boolean;
  midiStatusMsg?: string | null;
  midiError?: string | null;
  onUploadMidiFile?: (file: File) => void;
  onSelectMidiFile?: (id: string) => void;
  onDeleteMidiFile?: (id: string) => void;
  onUploadSoundFontFile?: (file: File) => void;
  onSelectSoundFontFile?: (id: string | null) => void;
  onDeleteSoundFontFile?: (id: string) => void;
}

export const BackgroundMusicControl: React.FC<BackgroundMusicControlProps> = ({
  enabled,
  trackId,
  volume,
  isPlaying,
  waitingForGesture,
  onToggleEnabled,
  onSelectTrack,
  onChangeVolume,
  midiFiles = [],
  activeMidiId = null,
  soundFontFiles = [],
  activeSoundFontId = null,
  midiEngine = 'builtin-synth',
  midiLoading = false,
  midiStatusMsg = null,
  midiError = null,
  onUploadMidiFile,
  onSelectMidiFile,
  onDeleteMidiFile,
  onUploadSoundFontFile,
  onSelectSoundFontFile,
  onDeleteSoundFontFile,
}) => {
  const [popoverOpen, setPopoverOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!popoverOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setPopoverOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPopoverOpen(false);
    };
    window.addEventListener('mousedown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('mousedown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [popoverOpen]);

  const activeTrack = getBackgroundMusicTrack(trackId);
  const activeMidi = midiFiles.find((m) => m.id === activeMidiId) ?? null;
  const activeSoundFont =
    soundFontFiles.find((s) => s.id === activeSoundFontId) ?? null;
  const activeTrackLabel =
    trackId === 'midi-custom' && activeMidi
      ? formatMidiDisplayName(activeMidi.name)
      : activeTrack.title;
  const activeTrackSubtitle =
    trackId === 'midi-custom'
      ? activeMidi
        ? isRmiFileName(activeMidi.name)
          ? midiEngine === 'soundfont'
            ? activeSoundFont
              ? `RMI · ${activeSoundFont.name}`
              : 'RMI · Embedded DLS'
            : 'RMI · Built-in synth'
          : midiEngine === 'soundfont' && activeSoundFont
            ? `MIDI · ${activeSoundFont.name}`
            : 'MIDI · Built-in synth'
        : 'Upload a .mid or .rmi file below'
      : activeTrack.subtitle;

  return (
    <div ref={wrapRef} className="relative flex items-center shrink-0">
      <div className="inline-flex items-center rounded-lg border border-[#CEC2AC] bg-[#FCF9F2] overflow-hidden">
        <button
          type="button"
          onClick={onToggleEnabled}
          aria-pressed={enabled}
          title={
            enabled
              ? isPlaying
                ? `Mute background music (${activeTrackLabel})`
                : waitingForGesture
                  ? `Click to start background music (${activeTrackLabel})`
                  : `Mute background music (${activeTrackLabel})`
              : `Play background music (${activeTrackLabel})`
          }
          aria-label={
            enabled ? 'Mute background music' : 'Play background music'
          }
          className={`inline-flex items-center gap-1.5 px-2 py-1 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
            enabled
              ? 'text-[#007A33] hover:bg-[#EFE8D8]'
              : 'text-[#5C5141] hover:bg-[#EFE8D8]'
          }`}
        >
          <Music className="w-3.5 h-3.5 shrink-0" />
          <span className="hidden md:inline max-w-[160px] truncate">
            {enabled ? (isPlaying ? activeTrackLabel : 'Music') : 'Music Off'}
          </span>
        </button>

        <button
          type="button"
          aria-haspopup="dialog"
          aria-expanded={popoverOpen}
          aria-label="Background music track, volume, and controls"
          title="Background music track & volume"
          onClick={() => setPopoverOpen((v) => !v)}
          className="px-1 py-1 border-l border-[#DDD3BE] text-[#5C5141] hover:bg-[#EFE8D8] transition-colors cursor-pointer"
        >
          <ChevronDown
            className={`w-3 h-3 transition-transform ${
              popoverOpen ? 'rotate-180' : ''
            }`}
          />
        </button>
      </div>

      {popoverOpen && (
        <div
          role="dialog"
          aria-label="Background Music Controls"
          className="absolute right-0 top-full mt-2 w-76 rounded-xl bg-[#FCF9F2] border border-[#D4C9B4] shadow-[0_18px_36px_-10px_rgba(30,22,10,0.28)] p-3 z-50"
        >
          <div className="flex items-center justify-between gap-2 pb-2 mb-2.5 border-b border-[#EAE1D0]">
            <div className="min-w-0">
              <div className="text-xs font-bold text-[#1F1B16] truncate">
                Background Music
              </div>
              <div className="text-[11px] text-[#6B5F4E] truncate">
                {activeTrackLabel} · Looping
              </div>
            </div>

            <button
              type="button"
              onClick={onToggleEnabled}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer shrink-0 ${
                enabled
                  ? 'bg-[#007A33] text-white hover:bg-[#006329]'
                  : 'bg-[#EAE2D3] text-[#332B21] hover:bg-[#DFD5C2]'
              }`}
            >
              {enabled ? (
                <>
                  <Pause className="w-3 h-3" />
                  <span>Mute</span>
                </>
              ) : (
                <>
                  <Play className="w-3 h-3" />
                  <span>Play</span>
                </>
              )}
            </button>
          </div>

          <div className="mb-2.5 space-y-1 max-h-48 overflow-y-auto pr-0.5">
            <span className="block text-[10.5px] font-semibold text-[#5C5141]">
              Track
            </span>
            {BACKGROUND_MUSIC_TRACKS.map((track) => {
              const selected = track.id === trackId;
              const isCustomMidi = track.id === 'midi-custom';
              const displayTitle = isCustomMidi ? activeTrackLabel : track.title;
              const displaySubtitle = isCustomMidi
                ? activeTrackSubtitle
                : track.subtitle;
              return (
                <button
                  key={track.id}
                  type="button"
                  onClick={() => onSelectTrack(track.id)}
                  className={`w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg border text-left transition-colors cursor-pointer ${
                    selected
                      ? 'bg-[#007A33]/10 border-[#007A33]/40 text-[#005E27]'
                      : 'bg-white border-[#E2D9C7] text-[#2E271E] hover:bg-[#F5F0E6]'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="text-xs font-semibold truncate">
                      {displayTitle}
                    </div>
                    <div className="text-[10.5px] opacity-75 truncate">
                      {displaySubtitle}
                    </div>
                  </div>
                  {selected && (
                    <Check className="w-3.5 h-3.5 text-[#007A33] shrink-0" />
                  )}
                </button>
              );
            })}
          </div>

          {(onUploadMidiFile || onUploadSoundFontFile) && (
            <div className="mb-2.5 pt-2 border-t border-[#EAE1D0] space-y-2">
              <div className="flex items-center justify-between gap-1">
                <span className="text-[10.5px] font-semibold text-[#5C5141]">
                  MIDI &amp; SoundFont (.sf2 / .sf3 / .dls)
                </span>
                {midiLoading && (
                  <span className="inline-flex items-center gap-1 text-[10px] font-medium text-[#007A33]">
                    <Loader2 className="w-3 h-3 animate-spin" />
                    Loading…
                  </span>
                )}
              </div>

              <div className="grid grid-cols-2 gap-1.5">
                {onUploadMidiFile && (
                  <label className="flex items-center justify-center gap-1 px-2 py-1.5 rounded-lg border border-dashed border-[#007A33]/50 bg-[#007A33]/6 text-[#005E27] hover:bg-[#007A33]/12 transition-colors cursor-pointer text-[11px] font-semibold">
                    <Upload className="w-3 h-3 shrink-0" />
                    <span className="truncate">MIDI / .RMI</span>
                    <input
                      type="file"
                      accept=".mid,.midi,.rmi,.RMI,.kar,audio/midi,audio/x-midi,audio/rmid,audio/x-rmid"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) onUploadMidiFile(file);
                        e.target.value = '';
                      }}
                    />
                  </label>
                )}

                {onUploadSoundFontFile && (
                  <label className="flex items-center justify-center gap-1 px-2 py-1.5 rounded-lg border border-dashed border-[#1D4ED8]/45 bg-[#1D4ED8]/6 text-[#1E3A8A] hover:bg-[#1D4ED8]/12 transition-colors cursor-pointer text-[11px] font-semibold">
                    <Upload className="w-3 h-3 shrink-0" />
                    <span className="truncate">SoundFont</span>
                    <input
                      type="file"
                      accept=".sf2,.sf3,.dls"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) onUploadSoundFontFile(file);
                        e.target.value = '';
                      }}
                    />
                  </label>
                )}
              </div>

              {midiError && (
                <div className="text-[10.5px] leading-snug text-[#991B1B] bg-[#FEE2E2]/80 border border-[#FECACA] rounded-md px-2 py-1">
                  {midiError}
                </div>
              )}

              {!midiError && midiStatusMsg && (
                <div className="text-[10.5px] leading-snug text-[#065F46] bg-[#D1FAE5]/70 border border-[#A7F3D0] rounded-md px-2 py-1">
                  {midiStatusMsg}
                </div>
              )}

              {midiFiles.length > 0 && (
                <div className="space-y-1 max-h-24 overflow-y-auto pr-0.5">
                  <span className="block text-[9.5px] font-semibold uppercase tracking-wide text-[#6B5F4E]">
                    Saved MIDI Songs ({midiFiles.length})
                  </span>
                  {midiFiles.map((file) => {
                    const selected =
                      trackId === 'midi-custom' && activeMidiId === file.id;
                    return (
                      <div
                        key={file.id}
                        className={`flex items-center gap-1 rounded-md border px-2 py-1 transition-colors ${
                          selected
                            ? 'bg-[#007A33]/10 border-[#007A33]/40 text-[#005E27]'
                            : 'bg-white border-[#E2D9C7] text-[#2E271E] hover:bg-[#F5F0E6]'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => onSelectMidiFile?.(file.id)}
                          className="min-w-0 flex-1 text-left cursor-pointer"
                        >
                          <div className="flex items-center gap-1 min-w-0">
                            <span className="text-[11px] font-semibold truncate">
                              {formatMidiDisplayName(file.name)}
                            </span>
                            {isRmiFileName(file.name) && (
                              <span className="shrink-0 px-1 py-px rounded bg-[#007A33]/12 text-[#005E27] text-[8.5px] font-bold uppercase tracking-wide">
                                RMI
                              </span>
                            )}
                          </div>
                          <div className="text-[9.5px] opacity-70 truncate">
                            {formatFileSize(file.size)}
                          </div>
                        </button>
                        {onDeleteMidiFile && (
                          <button
                            type="button"
                            onClick={() => onDeleteMidiFile(file.id)}
                            title={`Remove ${file.name}`}
                            aria-label={`Remove MIDI file ${file.name}`}
                            className="p-0.5 rounded text-[#6B5F4E] hover:text-[#991B1B] hover:bg-[#FEE2E2]/80 transition-colors cursor-pointer shrink-0"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              {(soundFontFiles.length > 0 || trackId === 'midi-custom') && (
                <div className="space-y-1 max-h-24 overflow-y-auto pr-0.5">
                  <span className="block text-[9.5px] font-semibold uppercase tracking-wide text-[#6B5F4E]">
                    Active SoundFont
                  </span>
                  <button
                    type="button"
                    onClick={() => onSelectSoundFontFile?.(null)}
                    className={`w-full flex items-center justify-between gap-2 rounded-md border px-2 py-1 text-left text-[11px] transition-colors cursor-pointer ${
                      !activeSoundFontId
                        ? 'bg-[#1D4ED8]/10 border-[#1D4ED8]/40 text-[#1E3A8A] font-semibold'
                        : 'bg-white border-[#E2D9C7] text-[#2E271E] hover:bg-[#F5F0E6]'
                    }`}
                  >
                    <span className="truncate">Built-in Synth (No SoundFont)</span>
                    {!activeSoundFontId && (
                      <Check className="w-3 h-3 text-[#1D4ED8] shrink-0" />
                    )}
                  </button>
                  {soundFontFiles.map((sf) => {
                    const selected = activeSoundFontId === sf.id;
                    return (
                      <div
                        key={sf.id}
                        className={`flex items-center gap-1 rounded-md border px-2 py-1 transition-colors ${
                          selected
                            ? 'bg-[#1D4ED8]/10 border-[#1D4ED8]/40 text-[#1E3A8A]'
                            : 'bg-white border-[#E2D9C7] text-[#2E271E] hover:bg-[#F5F0E6]'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => onSelectSoundFontFile?.(sf.id)}
                          className="min-w-0 flex-1 text-left cursor-pointer"
                        >
                          <div className="text-[11px] font-semibold truncate">
                            {sf.name}
                          </div>
                          <div className="text-[9.5px] opacity-70 truncate">
                            {formatFileSize(sf.size)}
                          </div>
                        </button>
                        {onDeleteSoundFontFile && (
                          <button
                            type="button"
                            onClick={() => onDeleteSoundFontFile(sf.id)}
                            title={`Remove ${sf.name}`}
                            aria-label={`Remove SoundFont ${sf.name}`}
                            className="p-0.5 rounded text-[#6B5F4E] hover:text-[#991B1B] hover:bg-[#FEE2E2]/80 transition-colors cursor-pointer shrink-0"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          <div className="pt-2 border-t border-[#EAE1D0] space-y-1.5">
            <div className="flex items-center justify-between text-[11px] font-semibold text-[#4A4033]">
              <span className="inline-flex items-center gap-1">
                {volume === 0 || !enabled ? (
                  <VolumeX className="w-3.5 h-3.5 text-[#6B5F4E]" />
                ) : (
                  <Volume2 className="w-3.5 h-3.5 text-[#007A33]" />
                )}
                <span>Music Gain</span>
              </span>
              <span className="font-mono tabular-nums text-[#007A33]">
                {Math.round(volume * 100)}%
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={3}
              step={0.05}
              value={volume}
              onChange={(e) => onChangeVolume(parseFloat(e.target.value))}
              aria-label="Background music volume gain"
              className="w-full accent-[#007A33] cursor-pointer"
            />
            <div className="flex justify-between text-[9.5px] font-medium text-[#6B5F4E]">
              <span>0%</span>
              <span>100%</span>
              <span>200%</span>
              <span>300%</span>
            </div>
            <div className="grid grid-cols-4 gap-1 pt-0.5">
              {[0.5, 1.0, 2.0, 3.0].map((preset) => {
                const active = Math.abs(volume - preset) < 0.04;
                return (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => onChangeVolume(preset)}
                    className={`py-0.5 rounded border text-[10px] font-semibold transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#007A33] text-white border-[#007A33]'
                        : 'bg-white text-[#4A4033] border-[#DDD3BE] hover:bg-[#F5F0E6]'
                    }`}
                  >
                    {Math.round(preset * 100)}%
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
