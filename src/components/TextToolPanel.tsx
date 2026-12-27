import React, {useEffect, useRef, useState} from 'react';
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  Italic,
  Loader2,
  RotateCcw,
  Stamp,
  Type,
  Upload,
  X,
} from 'lucide-react';
import {
  deleteCustomFont,
  importCustomFontFile,
  loadAllSavedCustomFonts,
  subscribeCustomFonts,
  type CustomFontRecord,
} from '../utils/customFonts';
import {
  DEFAULT_TEXT_TOOL_CONFIG,
  TEXT_FONT_PRESETS,
  TextAlignMode,
  TextFillMode,
  TextToolConfig,
} from '../utils/textTool';
import {formatGradientCss} from '../utils/gradientConfig';

interface TextToolPanelProps {
  open: boolean;
  config: TextToolConfig;
  activeCrayonHex: string;
  activeGradientStops: string[];
  onChangeConfig: (next: TextToolConfig) => void;
  onStampCenter: () => void;
  onClose: () => void;
}

const OUTLINE_COLORS = [
  {hex: '#FFFFFF', label: 'White'},
  {hex: '#1F1B16', label: 'Ink Dark'},
  {hex: '#DC2626', label: 'Crimson Red'},
  {hex: '#FACC15', label: 'Gold'},
];

export const TextToolPanel: React.FC<TextToolPanelProps> = ({
  open,
  config,
  activeCrayonHex,
  activeGradientStops,
  onChangeConfig,
  onStampCenter,
  onClose,
}) => {
  const fontInputRef = useRef<HTMLInputElement | null>(null);
  const [customFonts, setCustomFonts] = useState<CustomFontRecord[]>([]);
  const [importingFont, setImportingFont] = useState(false);
  const [fontNotice, setFontNotice] = useState<{
    kind: 'success' | 'error';
    message: string;
  } | null>(null);

  useEffect(() => {
    const unsub = subscribeCustomFonts(setCustomFonts);
    void loadAllSavedCustomFonts();
    return unsub;
  }, []);

  if (!open) return null;

  const handleImportFontsChange = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const files = Array.from(e.target.files ?? []);
    e.target.value = '';
    if (files.length === 0) return;
    setImportingFont(true);
    setFontNotice(null);
    let lastLoaded: CustomFontRecord | null = null;
    let importedCount = 0;
    let lastError: string | null = null;
    try {
      for (const file of files) {
        try {
          const rec = await importCustomFontFile(file);
          lastLoaded = rec;
          importedCount += 1;
        } catch (err) {
          lastError =
            err instanceof Error
              ? err.message
              : `Could not import "${file.name}".`;
        }
      }
      if (lastLoaded) {
        onChangeConfig({...config, fontId: lastLoaded.id});
      }
      if (importedCount > 0 && !lastError) {
        setFontNotice({
          kind: 'success',
          message:
            importedCount === 1 && lastLoaded
              ? `Imported font "${lastLoaded.label}".`
              : `Imported ${importedCount} fonts.`,
        });
      } else if (lastError) {
        setFontNotice({kind: 'error', message: lastError});
      }
    } finally {
      setImportingFont(false);
    }
  };

  const handleRemoveCustomFont = async (font: CustomFontRecord) => {
    setFontNotice(null);
    await deleteCustomFont(font.id);
    if (config.fontId === font.id) {
      onChangeConfig({...config, fontId: 'rounded'});
    }
    setFontNotice({
      kind: 'success',
      message: `Removed font "${font.label}".`,
    });
  };

  return (
    <div
      role="region"
      aria-label="Text Tool Controls"
      className="w-full max-w-[1440px] mb-2.5 px-3.5 py-2.5 rounded-xl bg-[#FCF9F2]/96 border border-[#D4C4E8] shadow-[0_10px_24px_-12px_rgba(91,33,182,0.2)] backdrop-blur-[2px] text-[#1F1B16]"
    >
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 mb-2 border-b border-[#E7DFF2]">
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#5B21B6]">
            <Type className="w-4 h-4 text-[#7C3AED]" />
            <span>Text Tool</span>
          </div>

          <button
            type="button"
            aria-pressed={config.enabled}
            onClick={() => onChangeConfig({...config, enabled: !config.enabled})}
            className={`px-2 py-0.5 rounded-md text-[11px] font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
              config.enabled
                ? 'bg-[#7C3AED] text-white border-[#7C3AED]'
                : 'bg-white text-[#334155] border-[#CBD5E1] hover:bg-[#F1F5F9]'
            }`}
          >
            {config.enabled ? 'Active · Click Canvas to Stamp' : 'Paused · Drawing Wax'}
          </button>

          <button
            type="button"
            disabled={!config.text.trim()}
            onClick={onStampCenter}
            className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-[11px] font-semibold bg-[#DC2626] hover:bg-[#B91C1C] disabled:opacity-40 text-white cursor-pointer transition-colors shadow-2xs"
          >
            <Stamp className="w-3 h-3" />
            <span>Stamp Center</span>
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() =>
              onChangeConfig({
                ...DEFAULT_TEXT_TOOL_CONFIG,
                enabled: config.enabled,
                text: config.text,
              })
            }
            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10.5px] font-semibold text-[#5B21B6] hover:bg-[#F3E8FF] cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Reset</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Text Tool panel"
            className="p-1 rounded-md text-[#5C5141] hover:bg-[#E7DFCE] transition-colors cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Main Editor Row */}
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(220px,1.2fr)_2fr] gap-3 text-[11px]">
        <div className="space-y-1.5">
          <label className="block text-[10.5px] font-semibold text-[#4A4033]">
            Text (multi-line supported)
          </label>
          <textarea
            rows={2}
            value={config.text}
            onChange={(e) => onChangeConfig({...config, text: e.target.value})}
            placeholder="Type your message…"
            aria-label="Canvas text input"
            className="w-full rounded-lg border border-[#D4C4E8] bg-white px-2.5 py-1.5 text-xs font-medium text-[#1F1B16] placeholder:text-[#8E816E] focus:outline-none focus:ring-2 focus:ring-[#7C3AED]/30 focus:border-[#7C3AED] resize-none"
          />
          <div className="flex flex-wrap items-center gap-1.5">
            {TEXT_FONT_PRESETS.map((preset) => {
              const active = config.fontId === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onChangeConfig({...config, fontId: preset.id})}
                  className={`px-2 py-0.5 rounded-md border text-[10.5px] font-semibold cursor-pointer transition-colors ${
                    active
                      ? 'bg-[#7C3AED] text-white border-[#7C3AED]'
                      : 'bg-white text-[#3D352A] border-[#E2D9C7] hover:bg-[#F5F0FF]'
                  }`}
                  style={{fontFamily: preset.cssFamily}}
                >
                  {preset.label}
                </button>
              );
            })}

            {customFonts.map((font) => {
              const active = config.fontId === font.id;
              return (
                <div
                  key={font.id}
                  className={`inline-flex items-center rounded-md border transition-colors ${
                    active
                      ? 'bg-[#7C3AED] text-white border-[#7C3AED]'
                      : 'bg-white text-[#3D352A] border-[#C9B6E4] hover:bg-[#F5F0FF]'
                  }`}
                >
                  <button
                    type="button"
                    aria-pressed={active}
                    title={`Imported font: ${font.fileName}`}
                    onClick={() => onChangeConfig({...config, fontId: font.id})}
                    className="pl-2 pr-1 py-0.5 text-[10.5px] font-semibold cursor-pointer max-w-[130px] truncate"
                    style={{fontFamily: font.cssFamily}}
                  >
                    {font.label}
                  </button>
                  <button
                    type="button"
                    aria-label={`Remove imported font ${font.label}`}
                    title={`Remove ${font.label}`}
                    onClick={() => void handleRemoveCustomFont(font)}
                    className={`pr-1.5 pl-0.5 py-0.5 cursor-pointer transition-opacity ${
                      active
                        ? 'text-white/80 hover:text-white'
                        : 'text-[#7C6F8E] hover:text-[#DC2626]'
                    }`}
                  >
                    <X className="w-2.5 h-2.5" />
                  </button>
                </div>
              );
            })}

            <input
              ref={fontInputRef}
              type="file"
              accept=".ttf,.otf,.woff,.woff2,font/ttf,font/otf,font/woff,font/woff2"
              multiple
              onChange={(e) => void handleImportFontsChange(e)}
              className="hidden"
            />
            <button
              type="button"
              disabled={importingFont}
              onClick={() => fontInputRef.current?.click()}
              title="Import local .ttf, .otf, .woff, or .woff2 fonts"
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md border border-dashed border-[#7C3AED]/60 bg-[#F5F0FF] hover:bg-[#EDE4FF] disabled:opacity-50 text-[10.5px] font-semibold text-[#5B21B6] cursor-pointer whitespace-nowrap shrink-0"
            >
              {importingFont ? (
                <Loader2 className="w-3 h-3 animate-spin" />
              ) : (
                <Upload className="w-3 h-3" />
              )}
              <span>Import Font...</span>
            </button>
          </div>
          {fontNotice && (
            <div
              role="status"
              className={`flex items-center justify-between gap-2 px-2 py-1 rounded-md text-[10.5px] font-medium border ${
                fontNotice.kind === 'success'
                  ? 'bg-[#E9F6EE] border-[#A7DFBA] text-[#0E5E2D]'
                  : 'bg-[#FEF2F2] border-[#FECACA] text-[#991B1B]'
              }`}
            >
              <span className="truncate">{fontNotice.message}</span>
              <button
                type="button"
                onClick={() => setFontNotice(null)}
                aria-label="Dismiss font message"
                className="opacity-70 hover:opacity-100 cursor-pointer shrink-0"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          )}
        </div>

        {/* Style, Fill & Sliders */}
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center gap-2">
            {/* Bold / Italic */}
            <div className="inline-flex rounded-lg bg-[#EFE8F6] p-0.5 border border-[#DDD1EB]">
              <button
                type="button"
                aria-pressed={config.bold}
                title="Bold"
                onClick={() => onChangeConfig({...config, bold: !config.bold})}
                className={`p-1 rounded-md cursor-pointer transition-colors ${
                  config.bold ? 'bg-white text-[#7C3AED] shadow-2xs' : 'text-[#5C5141]'
                }`}
              >
                <Bold className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                aria-pressed={config.italic}
                title="Italic"
                onClick={() => onChangeConfig({...config, italic: !config.italic})}
                className={`p-1 rounded-md cursor-pointer transition-colors ${
                  config.italic ? 'bg-white text-[#7C3AED] shadow-2xs' : 'text-[#5C5141]'
                }`}
              >
                <Italic className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Alignment */}
            <div className="inline-flex rounded-lg bg-[#EFE8F6] p-0.5 border border-[#DDD1EB]">
              {(
                [
                  {id: 'left', icon: <AlignLeft className="w-3.5 h-3.5" />},
                  {id: 'center', icon: <AlignCenter className="w-3.5 h-3.5" />},
                  {id: 'right', icon: <AlignRight className="w-3.5 h-3.5" />},
                ] as {id: TextAlignMode; icon: React.ReactNode}[]
              ).map((a) => (
                <button
                  key={a.id}
                  type="button"
                  aria-pressed={config.align === a.id}
                  title={`Align ${a.id}`}
                  onClick={() => onChangeConfig({...config, align: a.id})}
                  className={`p-1 rounded-md cursor-pointer transition-colors ${
                    config.align === a.id
                      ? 'bg-white text-[#7C3AED] shadow-2xs'
                      : 'text-[#5C5141]'
                  }`}
                >
                  {a.icon}
                </button>
              ))}
            </div>

            {/* Fill Mode */}
            <div className="inline-flex rounded-lg bg-[#EFE8F6] p-0.5 border border-[#DDD1EB]">
              {(
                [
                  {id: 'crayon', label: 'Crayon'},
                  {id: 'gradient', label: 'Gradient'},
                  {id: 'outline', label: 'Hollow'},
                ] as {id: TextFillMode; label: string}[]
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  aria-pressed={config.fillMode === m.id}
                  onClick={() => onChangeConfig({...config, fillMode: m.id})}
                  className={`px-2 py-0.5 rounded-md text-[10.5px] font-semibold cursor-pointer transition-colors inline-flex items-center gap-1 ${
                    config.fillMode === m.id
                      ? 'bg-white text-[#7C3AED] shadow-2xs'
                      : 'text-[#5C5141]'
                  }`}
                >
                  {m.id === 'crayon' && (
                    <span
                      className="w-2.5 h-2.5 rounded-full border border-black/20"
                      style={{backgroundColor: activeCrayonHex}}
                    />
                  )}
                  {m.id === 'gradient' && (
                    <span
                      className="w-2.5 h-2.5 rounded-full border border-black/20"
                      style={{
                        backgroundImage: formatGradientCss(activeGradientStops, 90),
                      }}
                    />
                  )}
                  <span>{m.label}</span>
                </button>
              ))}
            </div>

            {/* Toggles */}
            <button
              type="button"
              aria-pressed={config.waxTexture}
              onClick={() =>
                onChangeConfig({...config, waxTexture: !config.waxTexture})
              }
              className={`px-2 py-0.5 rounded-md border text-[10.5px] font-semibold cursor-pointer ${
                config.waxTexture
                  ? 'bg-[#7C3AED]/10 border-[#7C3AED] text-[#5B21B6]'
                  : 'bg-white border-[#D4C9B4] text-[#5C5141]'
              }`}
            >
              Wax Grain
            </button>

            <button
              type="button"
              aria-pressed={config.shadowEnabled}
              onClick={() =>
                onChangeConfig({...config, shadowEnabled: !config.shadowEnabled})
              }
              className={`px-2 py-0.5 rounded-md border text-[10.5px] font-semibold cursor-pointer ${
                config.shadowEnabled
                  ? 'bg-[#7C3AED]/10 border-[#7C3AED] text-[#5B21B6]'
                  : 'bg-white border-[#D4C9B4] text-[#5C5141]'
              }`}
            >
              Shadow
            </button>

            <button
              type="button"
              aria-pressed={config.outlineEnabled}
              onClick={() =>
                onChangeConfig({
                  ...config,
                  outlineEnabled: !config.outlineEnabled,
                })
              }
              className={`px-2 py-0.5 rounded-md border text-[10.5px] font-semibold cursor-pointer ${
                config.outlineEnabled
                  ? 'bg-[#7C3AED]/10 border-[#7C3AED] text-[#5B21B6]'
                  : 'bg-white border-[#D4C9B4] text-[#5C5141]'
              }`}
            >
              Border
            </button>

            {config.outlineEnabled && config.fillMode !== 'outline' && (
              <div className="inline-flex items-center gap-1">
                {OUTLINE_COLORS.map((c) => (
                  <button
                    key={c.hex}
                    type="button"
                    title={`Border color ${c.label}`}
                    aria-label={`Border color ${c.label}`}
                    onClick={() =>
                      onChangeConfig({...config, outlineColor: c.hex})
                    }
                    className={`w-4 h-4 rounded-full border cursor-pointer transition-transform ${
                      config.outlineColor.toLowerCase() === c.hex.toLowerCase()
                        ? 'ring-2 ring-[#7C3AED] ring-offset-1 scale-110 border-black/30'
                        : 'border-black/25 hover:scale-105'
                    }`}
                    style={{backgroundColor: c.hex}}
                  />
                ))}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="flex flex-col gap-1">
              <div className="flex justify-between font-semibold text-[#4A4033]">
                <span>Text Size</span>
                <span className="font-mono text-[#7C3AED] tabular-nums">
                  {config.fontSize}px
                </span>
              </div>
              <input
                type="range"
                min={24}
                max={180}
                step={2}
                value={config.fontSize}
                onChange={(e) =>
                  onChangeConfig({
                    ...config,
                    fontSize: parseInt(e.target.value, 10),
                  })
                }
                className="w-full accent-[#7C3AED] cursor-pointer"
              />
            </label>

            <label className="flex flex-col gap-1">
              <div className="flex justify-between font-semibold text-[#4A4033]">
                <span>Rotation</span>
                <span className="font-mono text-[#7C3AED] tabular-nums">
                  {config.rotationDeg}°
                </span>
              </div>
              <input
                type="range"
                min={-45}
                max={45}
                step={1}
                value={config.rotationDeg}
                onChange={(e) =>
                  onChangeConfig({
                    ...config,
                    rotationDeg: parseInt(e.target.value, 10),
                  })
                }
                className="w-full accent-[#7C3AED] cursor-pointer"
              />
            </label>
          </div>
        </div>
      </div>
    </div>
  );
};
