import React, {useEffect, useState} from 'react';
import {
  Check,
  Palette,
  Pencil,
  Plus,
  RotateCcw,
  Shuffle,
  Trash2,
  X,
} from 'lucide-react';
import {
  BUILT_IN_THEMES,
  CLASSIC_LIGHT_THEME_ID,
  DEFAULT_DARK_THEME_ID,
  isDarkColor,
  normalizeHex,
  pickReadableTextOn,
  RANDOM_THEME_SEEDS,
  StudioTheme,
  StudioThemePalette,
} from '../data/studioThemes';

export interface ThemeManagerModalProps {
  open: boolean;
  activeThemeId: string;
  customThemes: StudioTheme[];
  onSelectTheme: (themeId: string) => void;
  onSaveCustomTheme: (theme: StudioTheme) => void;
  onDeleteCustomTheme: (themeId: string) => void;
  onClose: () => void;
}

const COLOR_FIELDS: {
  key: keyof StudioThemePalette;
  label: string;
}[] = [
  {key: 'deskBg', label: 'Desk Background'},
  {key: 'barBg', label: 'Menu & Header Bar'},
  {key: 'surface', label: 'Panel & Modal Surface'},
  {key: 'surfaceAlt', label: 'Secondary Well'},
  {key: 'border', label: 'Borders'},
  {key: 'text', label: 'Text Color'},
  {key: 'accent', label: 'Accent Color'},
];

const LIGHT_STARTER = BUILT_IN_THEMES[0].palette;
const DARK_STARTER = BUILT_IN_THEMES[1].palette;

export const ThemeManagerModal: React.FC<ThemeManagerModalProps> = ({
  open,
  activeThemeId,
  customThemes,
  onSelectTheme,
  onSaveCustomTheme,
  onDeleteCustomTheme,
  onClose,
}) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftName, setDraftName] = useState<string>('My Studio Theme');
  const [draftPalette, setDraftPalette] = useState<StudioThemePalette>(
    () => ({...LIGHT_STARTER})
  );
  const [hexDrafts, setHexDrafts] = useState<StudioThemePalette>(() => ({
    ...LIGHT_STARTER,
  }));
  const [randomIdx, setRandomIdx] = useState<number>(0);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const setStarterPalette = (palette: StudioThemePalette) => {
    setDraftPalette({...palette});
    setHexDrafts({...palette});
  };

  const handleEditTheme = (theme: StudioTheme) => {
    setEditingId(theme.id);
    setDraftName(theme.name);
    setDraftPalette({...theme.palette});
    setHexDrafts({...theme.palette});
  };

  const handleStartNew = () => {
    setEditingId(null);
    setDraftName(`Custom Theme ${customThemes.length + 1}`);
    const base =
      activeThemeId === DEFAULT_DARK_THEME_ID ? DARK_STARTER : LIGHT_STARTER;
    setStarterPalette(base);
  };

  const handleShuffle = () => {
    const next = RANDOM_THEME_SEEDS[randomIdx % RANDOM_THEME_SEEDS.length];
    setRandomIdx((i) => i + 1);
    setStarterPalette(next);
  };

  const handleColorPick = (key: keyof StudioThemePalette, value: string) => {
    const upper = value.toUpperCase();
    setDraftPalette((prev) => ({...prev, [key]: upper}));
    setHexDrafts((prev) => ({...prev, [key]: upper}));
  };

  const handleHexInput = (key: keyof StudioThemePalette, value: string) => {
    setHexDrafts((prev) => ({...prev, [key]: value}));
    if (/^#?[0-9a-fA-F]{6}$/.test(value.trim())) {
      const normalized = normalizeHex(value, draftPalette[key]);
      setDraftPalette((prev) => ({...prev, [key]: normalized}));
    }
  };

  const handleHexBlur = (key: keyof StudioThemePalette) => {
    const normalized = normalizeHex(hexDrafts[key], draftPalette[key]);
    setDraftPalette((prev) => ({...prev, [key]: normalized}));
    setHexDrafts((prev) => ({...prev, [key]: normalized}));
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = draftName.trim() || `Custom Theme ${customThemes.length + 1}`;
    const id = editingId ?? `custom-${Date.now()}`;
    const theme: StudioTheme = {
      id,
      name: trimmed.slice(0, 32),
      isBuiltIn: false,
      palette: {
        deskBg: normalizeHex(draftPalette.deskBg, '#E8E1D3'),
        barBg: normalizeHex(draftPalette.barBg, '#F5F0E6'),
        surface: normalizeHex(draftPalette.surface, '#FCF9F2'),
        surfaceAlt: normalizeHex(draftPalette.surfaceAlt, '#EAE2D3'),
        border: normalizeHex(draftPalette.border, '#D4C9B4'),
        text: normalizeHex(draftPalette.text, '#1F1B16'),
        accent: normalizeHex(draftPalette.accent, '#007A33'),
      },
    };
    onSaveCustomTheme(theme);
    setEditingId(theme.id);
  };

  const previewAccentText = pickReadableTextOn(draftPalette.accent);
  const previewIsDark = isDarkColor(draftPalette.surface);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Studio Color Themes"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-[2px]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-3xl rounded-2xl bg-[#FCF9F2] border border-[#D4C9B4] shadow-[0_24px_48px_-12px_rgba(20,16,10,0.42)] overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-5 py-3.5 border-b border-[#EAE1D0] bg-[#F5F0E6]">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-[#007A33] text-white flex items-center justify-center shrink-0">
              <Palette className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h2 className="font-display text-base font-bold text-[#1F1B16] truncate">
                Studio Color Themes
              </h2>
              <p className="text-[11px] text-[#6B5F4E] truncate">
                Switch presets or craft your own saved desk &amp; UI palette
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => onSelectTheme(CLASSIC_LIGHT_THEME_ID)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold text-[#4A4033] bg-[#EAE2D3] hover:bg-[#DFD5C2] transition-colors cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Classic</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close color themes dialog"
              className="p-1.5 rounded-lg text-[#5C5141] hover:text-[#1F1B16] hover:bg-[#E7DFCE] transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="p-5 overflow-y-auto space-y-5">
          {/* Built-in Presets */}
          <section className="space-y-2.5">
            <h3 className="text-xs font-bold text-[#1F1B16]">Preset Themes</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {BUILT_IN_THEMES.map((theme) => {
                const active = activeThemeId === theme.id;
                const p = theme.palette;
                return (
                  <button
                    key={theme.id}
                    type="button"
                    onClick={() => onSelectTheme(theme.id)}
                    aria-pressed={active}
                    className={`group rounded-xl border p-2 text-left transition-all cursor-pointer ${
                      active
                        ? 'border-[#007A33] ring-2 ring-[#007A33]/35 bg-[#EFE8D8]'
                        : 'border-[#D4C9B4] bg-[#FAF6EC] hover:bg-[#EFE8D8]'
                    }`}
                  >
                    <div
                      className="h-10 rounded-lg border overflow-hidden flex mb-2"
                      style={{borderColor: p.border, backgroundColor: p.deskBg}}
                    >
                      <span
                        className="flex-1 h-full"
                        style={{backgroundColor: p.deskBg}}
                      />
                      <span
                        className="flex-1 h-full"
                        style={{backgroundColor: p.barBg}}
                      />
                      <span
                        className="flex-1 h-full"
                        style={{backgroundColor: p.surface}}
                      />
                      <span
                        className="w-5 h-full"
                        style={{backgroundColor: p.accent}}
                      />
                    </div>
                    <div className="flex items-center justify-between gap-1.5">
                      <span className="text-xs font-semibold text-[#1F1B16] truncate">
                        {theme.name}
                      </span>
                      {active && (
                        <Check className="w-3.5 h-3.5 text-[#007A33] shrink-0" />
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Saved Custom Themes */}
          {customThemes.length > 0 && (
            <section className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-[#1F1B16]">
                  Your Custom Themes ({customThemes.length})
                </h3>
                <button
                  type="button"
                  onClick={handleStartNew}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-semibold text-[#007A33] bg-[#007A33]/10 hover:opacity-85 transition-opacity cursor-pointer"
                >
                  <Plus className="w-3 h-3" />
                  <span>New Theme</span>
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
                {customThemes.map((theme) => {
                  const active = activeThemeId === theme.id;
                  const p = theme.palette;
                  return (
                    <div
                      key={theme.id}
                      className={`rounded-xl border p-2 transition-all ${
                        active
                          ? 'border-[#007A33] ring-2 ring-[#007A33]/35 bg-[#EFE8D8]'
                          : 'border-[#D4C9B4] bg-[#FAF6EC]'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => onSelectTheme(theme.id)}
                        className="w-full text-left cursor-pointer"
                      >
                        <div
                          className="h-9 rounded-lg border overflow-hidden flex mb-2"
                          style={{
                            borderColor: p.border,
                            backgroundColor: p.deskBg,
                          }}
                        >
                          <span
                            className="flex-1 h-full"
                            style={{backgroundColor: p.deskBg}}
                          />
                          <span
                            className="flex-1 h-full"
                            style={{backgroundColor: p.barBg}}
                          />
                          <span
                            className="flex-1 h-full"
                            style={{backgroundColor: p.surface}}
                          />
                          <span
                            className="w-5 h-full"
                            style={{backgroundColor: p.accent}}
                          />
                        </div>
                      </button>
                      <div className="flex items-center justify-between gap-1">
                        <button
                          type="button"
                          onClick={() => onSelectTheme(theme.id)}
                          className="text-xs font-semibold text-[#1F1B16] truncate cursor-pointer flex items-center gap-1 min-w-0"
                        >
                          {active && (
                            <Check className="w-3 h-3 text-[#007A33] shrink-0" />
                          )}
                          <span className="truncate">{theme.name}</span>
                        </button>
                        <div className="flex items-center gap-0.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleEditTheme(theme)}
                            title={`Edit ${theme.name}`}
                            aria-label={`Edit ${theme.name}`}
                            className="p-1 rounded-md text-[#5C5141] hover:text-[#1F1B16] hover:bg-[#DFD5C2] transition-colors cursor-pointer"
                          >
                            <Pencil className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              if (editingId === theme.id) setEditingId(null);
                              onDeleteCustomTheme(theme.id);
                            }}
                            title={`Delete ${theme.name}`}
                            aria-label={`Delete ${theme.name}`}
                            className="p-1 rounded-md text-[#991B1B] hover:bg-[#DFD5C2] transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* Custom Theme Builder */}
          <form
            onSubmit={handleSave}
            className="rounded-xl border border-[#D4C9B4] bg-[#F5F0E6] p-4 space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-xs font-bold text-[#1F1B16]">
                {editingId ? 'Edit Custom Theme' : 'Create Custom Color Theme'}
              </h3>
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setStarterPalette(LIGHT_STARTER)}
                  className="px-2 py-1 rounded-md text-[10.5px] font-semibold bg-[#EAE2D3] hover:bg-[#DFD5C2] text-[#3D352A] transition-colors cursor-pointer"
                >
                  Light Base
                </button>
                <button
                  type="button"
                  onClick={() => setStarterPalette(DARK_STARTER)}
                  className="px-2 py-1 rounded-md text-[10.5px] font-semibold bg-[#EAE2D3] hover:bg-[#DFD5C2] text-[#3D352A] transition-colors cursor-pointer"
                >
                  Dark Base
                </button>
                <button
                  type="button"
                  onClick={handleShuffle}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[10.5px] font-semibold bg-[#EAE2D3] hover:bg-[#DFD5C2] text-[#3D352A] transition-colors cursor-pointer"
                >
                  <Shuffle className="w-3 h-3" />
                  <span>Inspire</span>
                </button>
              </div>
            </div>

            {/* Name + Live Preview Row */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 items-stretch">
              <div className="space-y-2">
                <label className="block space-y-1">
                  <span className="text-[11px] font-semibold text-[#5C5141]">
                    Theme Name
                  </span>
                  <input
                    type="text"
                    maxLength={32}
                    value={draftName}
                    onChange={(e) => setDraftName(e.target.value)}
                    placeholder="e.g., Lavender Dusk"
                    className="w-full px-3 py-1.5 rounded-lg bg-white border border-[#D4C9B4] text-xs font-medium text-[#1F1B16] focus:outline-none focus:ring-2 focus:ring-[#007A33]"
                  />
                </label>
                <p className="text-[11px] text-[#6B5F4E] leading-relaxed">
                  Detected style:{' '}
                  <strong>{previewIsDark ? 'Dark Studio' : 'Light Studio'}</strong>
                  . Hover states, readable button text, and accent contrast are
                  balanced automatically. Your paper canvas and crayon colors
                  stay true to life.
                </p>
              </div>

              {/* Miniature Live Studio Preview */}
              <div
                className="rounded-xl border overflow-hidden flex flex-col justify-between p-2.5"
                style={{
                  backgroundColor: draftPalette.deskBg,
                  borderColor: draftPalette.border,
                }}
              >
                <div
                  className="rounded-md border px-2.5 py-1.5 flex items-center justify-between gap-2"
                  style={{
                    backgroundColor: draftPalette.barBg,
                    borderColor: draftPalette.border,
                  }}
                >
                  <span
                    className="text-[11px] font-bold truncate"
                    style={{color: draftPalette.text}}
                  >
                    {draftName.trim() || 'Crayon 64 Studio'}
                  </span>
                  <span
                    className="px-2 py-0.5 rounded text-[10px] font-semibold shrink-0"
                    style={{
                      backgroundColor: draftPalette.accent,
                      color: previewAccentText,
                    }}
                  >
                    Export
                  </span>
                </div>
                <div
                  className="mt-2 rounded-md border px-2.5 py-2 flex items-center justify-between gap-2"
                  style={{
                    backgroundColor: draftPalette.surface,
                    borderColor: draftPalette.border,
                  }}
                >
                  <span
                    className="text-[10.5px] font-medium truncate"
                    style={{color: draftPalette.text}}
                  >
                    Panel preview
                  </span>
                  <span
                    className="px-2 py-0.5 rounded text-[10px] font-medium shrink-0"
                    style={{
                      backgroundColor: draftPalette.surfaceAlt,
                      color: draftPalette.text,
                    }}
                  >
                    Button
                  </span>
                </div>
              </div>
            </div>

            {/* 7 Color Pickers */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
              {COLOR_FIELDS.map(({key, label}) => (
                <label
                  key={key}
                  className="flex items-center gap-2 p-2 rounded-lg border border-[#DDD3BE] bg-[#FCF9F2]"
                >
                  <input
                    type="color"
                    value={draftPalette[key]}
                    onChange={(e) => handleColorPick(key, e.target.value)}
                    aria-label={label}
                    className="w-8 h-8 rounded-md border border-black/15 cursor-pointer bg-transparent p-0 shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <span className="block text-[10.5px] font-semibold text-[#4A4033] truncate">
                      {label}
                    </span>
                    <input
                      type="text"
                      value={hexDrafts[key]}
                      onChange={(e) => handleHexInput(key, e.target.value)}
                      onBlur={() => handleHexBlur(key)}
                      aria-label={`${label} hex code`}
                      className="w-full text-[11px] font-mono uppercase bg-transparent text-[#1F1B16] focus:outline-none"
                    />
                  </div>
                </label>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
              {editingId && (
                <button
                  type="button"
                  onClick={handleStartNew}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold text-[#4A4033] bg-[#EAE2D3] hover:bg-[#DFD5C2] transition-colors cursor-pointer"
                >
                  Cancel Edit
                </button>
              )}
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-semibold text-white bg-[#007A33] hover:bg-[#006329] transition-colors cursor-pointer shadow-xs"
              >
                <Check className="w-3.5 h-3.5" />
                <span>
                  {editingId ? 'Update & Apply Theme' : 'Save & Apply Theme'}
                </span>
              </button>
            </div>
          </form>
        </div>

        {/* Footer */}
        <div className="px-5 py-3 border-t border-[#EAE1D0] bg-[#F5F0E6] flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg text-xs font-semibold text-[#2E271E] bg-[#EAE2D3] hover:bg-[#DFD5C2] transition-colors cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
