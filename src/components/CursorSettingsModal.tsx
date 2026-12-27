import React, {useEffect, useState} from 'react';
import {
  Crosshair,
  Hand,
  MousePointer,
  PenTool,
  RotateCcw,
  Target,
  X,
} from 'lucide-react';
import {CrayonColor, CrayonTipMode, getCrayonSwatchBackground} from '../data/crayons64';
import {
  CURSOR_MODE_OPTIONS,
  CursorMode,
  CursorSettingsConfig,
  DEFAULT_CURSOR_SETTINGS,
  DrawingCrayonHandCursor,
  HAND_CURSOR_TONES,
} from './DrawingHandCursor';

export interface CursorSettingsModalProps {
  open: boolean;
  settings: CursorSettingsConfig;
  selectedCrayon: CrayonColor;
  tipMode: CrayonTipMode;
  tiltAngleDeg: number;
  crayonWear: number;
  crayonPeel: number;
  onChangeSettings: (next: CursorSettingsConfig) => void;
  onResetDefaults: () => void;
  onClose: () => void;
}

const MODE_ICON: Record<CursorMode, React.ReactNode> = {
  hand: <Hand className="w-4 h-4" />,
  'tool-only': <PenTool className="w-4 h-4" />,
  crosshair: <Crosshair className="w-4 h-4" />,
  dot: <Target className="w-4 h-4" />,
  system: <MousePointer className="w-4 h-4" />,
};

export const CursorSettingsModal: React.FC<CursorSettingsModalProps> = ({
  open,
  settings,
  selectedCrayon,
  tipMode,
  tiltAngleDeg,
  crayonWear,
  crayonPeel,
  onChangeSettings,
  onResetDefaults,
  onClose,
}) => {
  const [previewPressed, setPreviewPressed] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const isHandOrTool = settings.mode === 'hand' || settings.mode === 'tool-only';
  const isHandMode = settings.mode === 'hand';
  const scalePct = Math.round(settings.scale * 100);
  const opacityPct = Math.round(settings.opacity * 100);

  const previewRingSize =
    tipMode === 'sharp' ? 14 : tipMode === 'side' ? 38 : 22;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Cursor Settings"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-[2px] p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-[#FCF9F2] border border-[#D4C9B4] shadow-[0_24px_60px_-14px_rgba(20,15,5,0.42)] text-[#1F1B16]"
      >
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between gap-3 px-5 py-4 bg-[#FCF9F2] border-b border-[#EAE1D0]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#007A33]/10 text-[#007A33] flex items-center justify-center">
              <Hand className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-[#1F1B16] leading-tight">
                Cursor Settings
              </h2>
              <p className="text-xs text-[#6B5F4E]">
                Customize your drawing hand, precision pointer, size, and tip guides
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close cursor settings"
            className="p-1.5 rounded-lg text-[#6B5F4E] hover:text-[#1F1B16] hover:bg-[#EFE8D8] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-5">
          {/* Live Paper Preview Strip */}
          <div
            onPointerDown={() => setPreviewPressed(true)}
            onPointerUp={() => setPreviewPressed(false)}
            onPointerLeave={() => setPreviewPressed(false)}
            className="relative h-36 rounded-xl border border-[#D4C9B4] bg-[#FAF6EC] overflow-hidden flex items-center justify-center select-none cursor-pointer"
            title="Click and hold here to preview drawing press motion"
          >
            {/* Faint drafting guide lines on preview sheet */}
            <svg
              aria-hidden="true"
              className="absolute inset-0 w-full h-full opacity-25 pointer-events-none"
            >
              <line
                x1="0"
                y1="72"
                x2="100%"
                y2="72"
                stroke="#B6A891"
                strokeDasharray="4 4"
              />
              <line
                x1="50%"
                y1="0"
                x2="50%"
                y2="100%"
                stroke="#B6A891"
                strokeDasharray="4 4"
              />
            </svg>

            {/* Sample wax stroke leading into exact cursor contact point */}
            <svg
              aria-hidden="true"
              viewBox="0 0 320 120"
              className="w-80 h-28 pointer-events-none"
            >
              <path
                d="M 44,86 C 85,54 124,94 160,68"
                fill="none"
                stroke={selectedCrayon.hex}
                strokeWidth={tipMode === 'sharp' ? 4 : tipMode === 'side' ? 14 : 7}
                strokeLinecap="round"
                strokeOpacity="0.72"
              />
            </svg>

            {/* Cursor graphic pinned at exact tip center */}
            <div className="absolute left-1/2 top-[56%] pointer-events-none">
              {settings.showSizeRing && settings.mode !== 'system' && (
                <div
                  className="-translate-x-1/2 -translate-y-1/2 rounded-full border border-[#1F1B16]/55 shadow-[0_0_0_1px_rgba(255,255,255,0.75)] transition-all duration-75"
                  style={{
                    width: `${previewRingSize}px`,
                    height: `${previewRingSize}px`,
                  }}
                />
              )}

              {settings.showTipDot && settings.mode !== 'system' && (
                <div
                  className="absolute top-0 left-0 w-1.5 h-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full ring-1 ring-white/85"
                  style={{background: getCrayonSwatchBackground(selectedCrayon)}}
                />
              )}

              {(settings.mode === 'crosshair' || settings.mode === 'dot') && (
                <div
                  style={{
                    opacity: settings.opacity,
                    transform: `scale(${settings.scale})`,
                  }}
                  className="absolute top-0 left-0"
                >
                  {settings.mode === 'crosshair' ? (
                    <>
                      <div className="w-5 h-[1.5px] bg-[#1F1B16]/85 -translate-x-1/2 -translate-y-1/2 shadow-[0_0_2px_rgba(255,255,255,0.9)]" />
                      <div className="w-[1.5px] h-5 bg-[#1F1B16]/85 -translate-x-1/2 -translate-y-1/2 shadow-[0_0_2px_rgba(255,255,255,0.9)]" />
                    </>
                  ) : (
                    <div
                      className="w-3 h-3 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#1F1B16]/80 shadow-[0_0_0_1.5px_rgba(255,255,255,0.85)]"
                      style={{background: selectedCrayon.hex}}
                    />
                  )}
                </div>
              )}

              {isHandOrTool && (
                <DrawingCrayonHandCursor
                  selectedCrayon={selectedCrayon}
                  tipMode={tipMode}
                  tiltAngleDeg={tiltAngleDeg}
                  crayonWear={crayonWear}
                  crayonPeel={crayonPeel}
                  showHand={isHandMode}
                  toneId={settings.handTone}
                  isDrawing={previewPressed}
                  scale={settings.scale}
                  opacity={settings.opacity}
                  handedness={settings.handedness}
                  pressMotion={settings.pressMotion}
                  followTilt={settings.followTilt}
                />
              )}

              {settings.mode === 'system' && (
                <div className="absolute top-0 left-0 -translate-x-1/2 -translate-y-1/2 px-2 py-0.5 rounded bg-[#1F1B16]/85 text-white text-[10px] font-medium whitespace-nowrap">
                  System Crosshair
                </div>
              )}
            </div>

            <span className="absolute bottom-2 right-3 text-[10.5px] font-medium text-[#6B5F4E]">
              Live preview · Press & hold to test stroke motion
            </span>
          </div>

          {/* Cursor Style Mode */}
          <div>
            <div className="text-xs font-semibold text-[#3D352A] mb-2">
              Cursor Style
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {CURSOR_MODE_OPTIONS.map((opt) => {
                const active = settings.mode === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onChangeSettings({...settings, mode: opt.id})}
                    className={`flex items-start gap-2.5 p-2.5 rounded-xl border text-left transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#007A33]/10 border-[#007A33] text-[#1F1B16]'
                        : 'bg-white border-[#DED4BE] hover:bg-[#EFE8D8]'
                    }`}
                  >
                    <span
                      className={`mt-0.5 shrink-0 ${
                        active ? 'text-[#007A33]' : 'text-[#6B5F4E]'
                      }`}
                    >
                      {MODE_ICON[opt.id]}
                    </span>
                    <span className="min-w-0">
                      <span className="block text-xs font-semibold text-[#1F1B16]">
                        {opt.label}
                      </span>
                      <span className="block text-[11px] text-[#6B5F4E] leading-snug mt-0.5">
                        {opt.description}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Hand Skin Tone & Handedness */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <div className="text-xs font-semibold text-[#3D352A] mb-2">
                Hand & Glove Style
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {HAND_CURSOR_TONES.map((tone) => {
                  const active = settings.handTone === tone.id;
                  return (
                    <button
                      key={tone.id}
                      type="button"
                      disabled={!isHandMode}
                      onClick={() =>
                        onChangeSettings({...settings, handTone: tone.id})
                      }
                      className={`flex items-center gap-2 px-2.5 py-2 rounded-lg border text-xs font-medium transition-colors cursor-pointer disabled:opacity-45 disabled:pointer-events-none ${
                        active
                          ? 'bg-[#007A33] text-white border-[#007A33]'
                          : 'bg-white text-[#2E271E] border-[#DED4BE] hover:bg-[#EFE8D8]'
                      }`}
                    >
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-black/25 shrink-0"
                        style={{backgroundColor: tone.base}}
                      />
                      <span className="truncate">{tone.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="text-xs font-semibold text-[#3D352A] mb-2">
                Hand Orientation
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  disabled={!isHandOrTool}
                  onClick={() =>
                    onChangeSettings({...settings, handedness: 'right'})
                  }
                  className={`px-3 py-2.5 rounded-lg border text-xs font-semibold transition-colors cursor-pointer disabled:opacity-45 disabled:pointer-events-none ${
                    settings.handedness === 'right'
                      ? 'bg-[#007A33] text-white border-[#007A33]'
                      : 'bg-white text-[#2E271E] border-[#DED4BE] hover:bg-[#EFE8D8]'
                  }`}
                >
                  Right-Handed
                </button>
                <button
                  type="button"
                  disabled={!isHandOrTool}
                  onClick={() =>
                    onChangeSettings({...settings, handedness: 'left'})
                  }
                  className={`px-3 py-2.5 rounded-lg border text-xs font-semibold transition-colors cursor-pointer disabled:opacity-45 disabled:pointer-events-none ${
                    settings.handedness === 'left'
                      ? 'bg-[#007A33] text-white border-[#007A33]'
                      : 'bg-white text-[#2E271E] border-[#DED4BE] hover:bg-[#EFE8D8]'
                  }`}
                >
                  Left-Handed
                </button>
              </div>
              <p className="mt-2 text-[11px] text-[#6B5F4E]">
                Mirrors the grip cleanly around the exact contact tip so left-handed artists never feel blocked.
              </p>
            </div>
          </div>

          {/* Size & Opacity Sliders */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-3 rounded-xl bg-[#EFE8D8] border border-[#DED4BE] space-y-1.5">
              <div className="flex items-center justify-between text-xs font-semibold text-[#1F1B16]">
                <span>Cursor Size</span>
                <span className="font-mono tabular-nums text-[#007A33]">
                  {scalePct}%
                </span>
              </div>
              <input
                type="range"
                min={65}
                max={150}
                step={5}
                disabled={settings.mode === 'system'}
                value={scalePct}
                aria-label="Cursor size percentage"
                onChange={(e) =>
                  onChangeSettings({
                    ...settings,
                    scale: parseInt(e.target.value, 10) / 100,
                  })
                }
                className="w-full accent-[#007A33] cursor-pointer disabled:opacity-45"
              />
              <div className="flex justify-between text-[10px] text-[#6B5F4E]">
                <span>65%</span>
                <span>100%</span>
                <span>150%</span>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-[#EFE8D8] border border-[#DED4BE] space-y-1.5">
              <div className="flex items-center justify-between text-xs font-semibold text-[#1F1B16]">
                <span>Cursor Opacity</span>
                <span className="font-mono tabular-nums text-[#007A33]">
                  {opacityPct}%
                </span>
              </div>
              <input
                type="range"
                min={30}
                max={100}
                step={5}
                disabled={settings.mode === 'system'}
                value={opacityPct}
                aria-label="Cursor opacity percentage"
                onChange={(e) =>
                  onChangeSettings({
                    ...settings,
                    opacity: parseInt(e.target.value, 10) / 100,
                  })
                }
                className="w-full accent-[#007A33] cursor-pointer disabled:opacity-45"
              />
              <div className="flex justify-between text-[10px] text-[#6B5F4E]">
                <span>30%</span>
                <span>65%</span>
                <span>100%</span>
              </div>
            </div>
          </div>

          {/* Tip Guides & Behavior Checkboxes */}
          <div>
            <div className="text-xs font-semibold text-[#3D352A] mb-2">
              Tip Guides & Motion
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <label className="flex items-center gap-2.5 px-3 py-2 rounded-lg bg-white border border-[#DED4BE] text-xs font-medium text-[#1F1B16] cursor-pointer hover:bg-[#EFE8D8]">
                <input
                  type="checkbox"
                  checked={settings.showTipDot}
                  disabled={settings.mode === 'system'}
                  onChange={(e) =>
                    onChangeSettings({...settings, showTipDot: e.target.checked})
                  }
                  className="accent-[#007A33] w-4 h-4 rounded cursor-pointer"
                />
                <span>Show exact contact tip dot</span>
              </label>

              <label className="flex items-center gap-2.5 px-3 py-2 rounded-lg bg-white border border-[#DED4BE] text-xs font-medium text-[#1F1B16] cursor-pointer hover:bg-[#EFE8D8]">
                <input
                  type="checkbox"
                  checked={settings.showSizeRing}
                  disabled={settings.mode === 'system'}
                  onChange={(e) =>
                    onChangeSettings({
                      ...settings,
                      showSizeRing: e.target.checked,
                    })
                  }
                  className="accent-[#007A33] w-4 h-4 rounded cursor-pointer"
                />
                <span>Show crayon stroke size ring</span>
              </label>

              <label className="flex items-center gap-2.5 px-3 py-2 rounded-lg bg-white border border-[#DED4BE] text-xs font-medium text-[#1F1B16] cursor-pointer hover:bg-[#EFE8D8]">
                <input
                  type="checkbox"
                  checked={settings.pressMotion}
                  disabled={!isHandOrTool}
                  onChange={(e) =>
                    onChangeSettings({
                      ...settings,
                      pressMotion: e.target.checked,
                    })
                  }
                  className="accent-[#007A33] w-4 h-4 rounded cursor-pointer"
                />
                <span>Animate press-down while drawing</span>
              </label>

              <label className="flex items-center gap-2.5 px-3 py-2 rounded-lg bg-white border border-[#DED4BE] text-xs font-medium text-[#1F1B16] cursor-pointer hover:bg-[#EFE8D8]">
                <input
                  type="checkbox"
                  checked={settings.followTilt}
                  disabled={!isHandOrTool}
                  onChange={(e) =>
                    onChangeSettings({
                      ...settings,
                      followTilt: e.target.checked,
                    })
                  }
                  className="accent-[#007A33] w-4 h-4 rounded cursor-pointer"
                />
                <span>Follow active crayon tilt angle</span>
              </label>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="sticky bottom-0 z-10 flex items-center justify-between gap-3 px-5 py-3.5 bg-[#FCF9F2] border-t border-[#EAE1D0]">
          <button
            type="button"
            onClick={onResetDefaults}
            disabled={
              JSON.stringify(settings) === JSON.stringify(DEFAULT_CURSOR_SETTINGS)
            }
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-[#5C5141] hover:text-[#1F1B16] hover:bg-[#EFE8D8] disabled:opacity-40 disabled:pointer-events-none transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Defaults</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg text-xs font-semibold text-white bg-[#007A33] hover:bg-[#006329] shadow-xs transition-colors cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
