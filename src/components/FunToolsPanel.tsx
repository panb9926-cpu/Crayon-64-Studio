import React from 'react';
import {
  AudioLines,
  CircleDot,
  Droplet,
  Feather,
  Flame,
  FlipHorizontal2,
  Flower2,
  Gem,
  Heart,
  LayoutGrid,
  Music,
  PartyPopper,
  PawPrint,
  Pencil,
  Rainbow,
  RotateCcw,
  Shuffle,
  Snowflake,
  Sparkle,
  Sparkles,
  Star,
  Volume2,
  VolumeX,
  Wand2,
  X,
  Zap,
} from 'lucide-react';
import {
  DEFAULT_FUN_TOOLS_CONFIG,
  FunBrushMode,
  FunToolsConfig,
  GlitterPaletteMode,
  SymmetryMode,
} from '../utils/funTools';
import {crayonAudio} from '../utils/crayonAudio';
import {
  REVERB_PRESETS,
  type ReverbConfig,
} from '../utils/reverbEffect';

interface FunToolsPanelProps {
  open: boolean;
  config: FunToolsConfig;
  activeCrayonHex: string;
  cartoonSfxEnabled?: boolean;
  onToggleCartoonSfx?: () => void;
  reverbConfig?: ReverbConfig;
  onChangeReverbConfig?: (next: ReverbConfig) => void;
  onChangeConfig: (next: FunToolsConfig) => void;
  onConfettiBlast: () => void;
  onGlitterBlast: () => void;
  onFireworksBlast: () => void;
  onBubbleBlast: () => void;
  onFlowerBlast: () => void;
  onStarBlast: () => void;
  onClose: () => void;
}

const SYMMETRY_OPTIONS: {id: SymmetryMode; label: string}[] = [
  {id: 'off', label: 'Off'},
  {id: 'mirror-h', label: 'Mirror H'},
  {id: 'mirror-v', label: 'Mirror V'},
  {id: 'mirror-diag', label: 'X-Mirror'},
  {id: 'quad', label: 'Quad'},
  {id: 'radial-6', label: '6× Mandala'},
  {id: 'radial-8', label: '8× Star'},
  {id: 'radial-12', label: '12× Mandala'},
  {id: 'kaleido-12', label: '12× Kaleido'},
];

const FUN_BRUSH_OPTIONS: {
  id: FunBrushMode;
  label: string;
  icon: React.ReactNode;
}[] = [
  {id: 'crayon', label: 'Crayon', icon: <Pencil className="w-3.5 h-3.5" />},
  {id: 'confetti', label: 'Confetti', icon: <PartyPopper className="w-3.5 h-3.5" />},
  {id: 'stars', label: 'Stars', icon: <Star className="w-3.5 h-3.5" />},
  {id: 'star-sparkle', label: 'Sparkle Trail', icon: <Sparkles className="w-3.5 h-3.5" />},
  {id: 'point-star-trail', label: 'Point Stars', icon: <Star className="w-3.5 h-3.5 fill-current" />},
  {id: 'glitter-glue', label: 'Glitter Glue', icon: <Sparkle className="w-3.5 h-3.5" />},
  {id: 'gem-glitter', label: 'Gem Sequins', icon: <Gem className="w-3.5 h-3.5" />},
  {id: 'fairy-dust', label: 'Fairy Dust', icon: <Wand2 className="w-3.5 h-3.5" />},
  {id: 'bubbles', label: 'Bubbles', icon: <CircleDot className="w-3.5 h-3.5" />},
  {id: 'splatter', label: 'Splatter', icon: <Droplet className="w-3.5 h-3.5" />},
  {id: 'hearts', label: 'Hearts', icon: <Heart className="w-3.5 h-3.5" />},
  {id: 'rainbow-ribbon', label: 'Rainbow Ribbon', icon: <Rainbow className="w-3.5 h-3.5" />},
  {id: 'fireworks', label: 'Fireworks', icon: <Flame className="w-3.5 h-3.5" />},
  {id: 'neon-glow', label: 'Neon Glow', icon: <Zap className="w-3.5 h-3.5" />},
  {id: 'music-notes', label: 'Music Notes', icon: <Music className="w-3.5 h-3.5" />},
  {id: 'paw-prints', label: 'Paw Prints', icon: <PawPrint className="w-3.5 h-3.5" />},
  {id: 'flower-petals', label: 'Flowers', icon: <Flower2 className="w-3.5 h-3.5" />},
  {id: 'butterflies', label: 'Butterflies', icon: <Feather className="w-3.5 h-3.5" />},
  {id: 'lightning', label: 'Lightning', icon: <Zap className="w-3.5 h-3.5 fill-current" />},
  {id: 'snowflakes', label: 'Snowflakes', icon: <Snowflake className="w-3.5 h-3.5" />},
  {id: 'pixel-blocks', label: 'Pixel Blocks', icon: <LayoutGrid className="w-3.5 h-3.5" />},
];

const GLITTER_PALETTES: {
  id: GlitterPaletteMode;
  label: string;
  swatch: string;
}[] = [
  {id: 'holo', label: 'Holo', swatch: 'linear-gradient(90deg,#F472B6,#C084FC,#22D3EE,#FDE047)'},
  {id: 'gold', label: 'Gold', swatch: 'linear-gradient(90deg,#B45309,#FACC15,#FEF08A)'},
  {id: 'silver', label: 'Silver', swatch: 'linear-gradient(90deg,#64748B,#CBD5E1,#FFFFFF)'},
  {id: 'rose', label: 'Rose Gold', swatch: 'linear-gradient(90deg,#BE185D,#F472B6,#FDBA74)'},
  {id: 'crayon', label: 'Crayon', swatch: ''},
];

const CARTOON_SFX_BUTTONS: {id: string; label: string; play: () => void}[] = [
  {id: 'boing', label: 'Boing!', play: () => crayonAudio.playCartoonBoing()},
  {id: 'pop', label: 'Pop!', play: () => crayonAudio.playCartoonPop()},
  {id: 'boop', label: 'Boop!', play: () => crayonAudio.playCartoonBoop()},
  {id: 'splash', label: 'Splash!', play: () => crayonAudio.playCartoonSplash()},
  {id: 'sparkle', label: 'Sparkle!', play: () => crayonAudio.playCartoonSparkle()},
  {id: 'zap', label: 'Zap!', play: () => crayonAudio.playCartoonZap()},
  {id: 'note', label: 'Note!', play: () => crayonAudio.playCartoonNote()},
  {id: 'horn', label: 'Party Horn!', play: () => crayonAudio.playCartoonPartyHorn()},
  {id: 'splat', label: 'Splat!', play: () => crayonAudio.playCartoonSplat()},
  {id: 'whistle', label: 'Whistle!', play: () => crayonAudio.playCartoonSlideWhistle('up')},
  {id: 'tada', label: 'Ta-Da!', play: () => crayonAudio.playCartoonTaDa()},
];

export const FunToolsPanel: React.FC<FunToolsPanelProps> = ({
  open,
  config,
  activeCrayonHex,
  cartoonSfxEnabled = true,
  onToggleCartoonSfx,
  reverbConfig,
  onChangeReverbConfig,
  onChangeConfig,
  onConfettiBlast,
  onGlitterBlast,
  onFireworksBlast,
  onBubbleBlast,
  onFlowerBlast,
  onStarBlast,
  onClose,
}) => {
  if (!open) return null;

  const isCustomBrush = config.brushMode !== 'crayon';
  const isGlitterBrush =
    config.brushMode === 'point-star-trail' ||
    config.brushMode === 'glitter-glue' ||
    config.brushMode === 'gem-glitter' ||
    config.brushMode === 'fairy-dust';

  const handleMagicCombo = () => {
    const activeSymmetries = SYMMETRY_OPTIONS.filter((s) => s.id !== 'off');
    const activeBrushes = FUN_BRUSH_OPTIONS.filter((b) => b.id !== 'crayon');
    const randomSym =
      activeSymmetries[Math.floor(Math.random() * activeSymmetries.length)].id;
    const randomBrush =
      activeBrushes[Math.floor(Math.random() * activeBrushes.length)].id;
    const randomPalette =
      GLITTER_PALETTES[Math.floor(Math.random() * GLITTER_PALETTES.length)].id;

    onChangeConfig({
      ...config,
      symmetryMode: randomSym,
      brushMode: randomBrush,
      glitterPalette: randomPalette,
      partyColors: true,
    });
    crayonAudio.playCartoonTaDa();
  };

  return (
    <div
      role="region"
      aria-label="Fun Drawing Tools"
      className="w-full max-w-[1440px] mb-2.5 px-3.5 py-2.5 rounded-xl bg-[#FCF9F2]/96 border border-[#F0C7D7] shadow-[0_10px_24px_-12px_rgba(190,24,93,0.2)] backdrop-blur-[2px] text-[#1F1B16]"
    >
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 mb-2 border-b border-[#F3DCE5]">
        <div className="flex flex-wrap items-center gap-1.5">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#9D174D] mr-1 whitespace-nowrap">
            <Wand2 className="w-4 h-4 text-[#DB2777]" />
            <span>Fun Tools</span>
          </div>

          <button
            type="button"
            onClick={handleMagicCombo}
            title="Pick a surprise symmetry mode, fun brush, and color combo"
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold bg-[#7C3AED] hover:bg-[#6D28D9] text-white cursor-pointer transition-colors shadow-2xs whitespace-nowrap shrink-0"
          >
            <Shuffle className="w-3 h-3" />
            <span>Magic Combo</span>
          </button>

          <button
            type="button"
            onClick={onConfettiBlast}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold bg-[#DC2626] hover:bg-[#B91C1C] text-white cursor-pointer transition-colors shadow-2xs whitespace-nowrap shrink-0"
          >
            <PartyPopper className="w-3 h-3" />
            <span>Confetti Blast!</span>
          </button>

          <button
            type="button"
            onClick={onGlitterBlast}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold bg-gradient-to-r from-[#DB2777] via-[#9333EA] to-[#0284C7] hover:brightness-105 text-white cursor-pointer transition-all shadow-2xs whitespace-nowrap shrink-0"
          >
            <Sparkles className="w-3 h-3" />
            <span>Glitter Burst!</span>
          </button>

          <button
            type="button"
            onClick={onFireworksBlast}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold bg-[#EA580C] hover:bg-[#C2410C] text-white cursor-pointer transition-colors shadow-2xs whitespace-nowrap shrink-0"
          >
            <Flame className="w-3 h-3" />
            <span>Fireworks Show!</span>
          </button>

          <button
            type="button"
            onClick={onBubbleBlast}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold bg-[#0284C7] hover:bg-[#0369A1] text-white cursor-pointer transition-colors shadow-2xs whitespace-nowrap shrink-0"
          >
            <CircleDot className="w-3 h-3" />
            <span>Bubble Shower!</span>
          </button>

          <button
            type="button"
            onClick={onFlowerBlast}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold bg-[#DB2777] hover:bg-[#BE185D] text-white cursor-pointer transition-colors shadow-2xs whitespace-nowrap shrink-0"
          >
            <Flower2 className="w-3 h-3" />
            <span>Flower Meadow!</span>
          </button>

          <button
            type="button"
            onClick={onStarBlast}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold bg-[#CA8A04] hover:bg-[#A16207] text-white cursor-pointer transition-colors shadow-2xs whitespace-nowrap shrink-0"
          >
            <Star className="w-3 h-3 fill-current" />
            <span>Starlight Burst!</span>
          </button>

          <button
            type="button"
            aria-pressed={config.partyColors}
            onClick={() =>
              onChangeConfig({...config, partyColors: !config.partyColors})
            }
            className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md border text-[11px] font-semibold cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
              config.partyColors
                ? 'bg-gradient-to-r from-[#DC2626] via-[#FACC15] to-[#3B82F6] text-white border-black/15 shadow-2xs'
                : 'bg-white text-[#3D352A] border-[#D4C9B4] hover:bg-[#F5F0E6]'
            }`}
          >
            {!config.partyColors && (
              <span
                className="w-2.5 h-2.5 rounded-full border border-black/20"
                style={{backgroundColor: activeCrayonHex}}
              />
            )}
            <span>{config.partyColors ? 'Party Colors' : 'Active Crayon'}</span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          {(config.symmetryMode !== 'off' || config.brushMode !== 'crayon') && (
            <button
              type="button"
              onClick={() => onChangeConfig(DEFAULT_FUN_TOOLS_CONFIG)}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10.5px] font-semibold text-[#9D174D] hover:bg-[#FCE7F3] cursor-pointer transition-colors whitespace-nowrap"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset</span>
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Fun Tools panel"
            className="p-1 rounded-md text-[#5C5141] hover:bg-[#E7DFCE] transition-colors cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Tools Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.4fr)] gap-3 text-[11px]">
        {/* Symmetry & Kaleidoscope */}
        <div className="space-y-1.5">
          <div className="flex items-center gap-1.5 font-semibold text-[#4A4033]">
            <FlipHorizontal2 className="w-3.5 h-3.5 text-[#DB2777]" />
            <span>Mirror & Kaleidoscope Symmetry</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {SYMMETRY_OPTIONS.map((opt) => {
              const active = config.symmetryMode === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() =>
                    onChangeConfig({...config, symmetryMode: opt.id})
                  }
                  className={`px-2 py-1 rounded-lg border text-[11px] font-semibold cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#DB2777] text-white border-[#DB2777] shadow-2xs'
                      : 'bg-white text-[#3D352A] border-[#E2D9C7] hover:bg-[#FDF2F8]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Fun Brush Mode */}
        <div className="space-y-1.5">
          <div className="flex items-center gap-1.5 font-semibold text-[#4A4033]">
            <Sparkles className="w-3.5 h-3.5 text-[#DC2626]" />
            <span>Fun Spray & Trail Brush</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {FUN_BRUSH_OPTIONS.map((opt) => {
              const active = config.brushMode === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onChangeConfig({...config, brushMode: opt.id})}
                  className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg border text-[11px] font-semibold cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#DC2626] text-white border-[#DC2626] shadow-2xs'
                      : 'bg-white text-[#3D352A] border-[#E2D9C7] hover:bg-[#FEF2F2]'
                  }`}
                >
                  {opt.icon}
                  <span>{opt.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Glitter Finish Picker */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-2.5 mt-2 border-t border-[#F3DCE5] text-[11px]">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="inline-flex items-center gap-1 font-semibold text-[#4A4033] mr-0.5">
            <Sparkle className="w-3 h-3 text-[#9333EA]" />
            <span>Glitter Finish:</span>
          </span>
          {GLITTER_PALETTES.map((pal) => {
            const active = config.glitterPalette === pal.id;
            return (
              <button
                key={pal.id}
                type="button"
                aria-pressed={active}
                onClick={() =>
                  onChangeConfig({...config, glitterPalette: pal.id})
                }
                className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full border text-[10.5px] font-semibold cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#9333EA] text-white border-[#9333EA] shadow-2xs'
                    : 'bg-white text-[#3D352A] border-[#E2D9C7] hover:bg-[#FAF5FF]'
                }`}
              >
                <span
                  className="w-3 h-3 rounded-full border border-black/20 shrink-0"
                  style={{
                    background:
                      pal.id === 'crayon' ? activeCrayonHex : pal.swatch,
                  }}
                />
                <span>{pal.label}</span>
              </button>
            );
          })}
        </div>
        {isGlitterBrush && (
          <span className="text-[10.5px] text-[#7E22CE] font-medium">
            Drag to paint shimmering glitter flakes · works with Symmetry!
          </span>
        )}
      </div>

      {/* Real Cartoon Sound Effects Board */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-2.5 mt-2 border-t border-[#F3DCE5] text-[11px]">
        <div className="flex flex-wrap items-center gap-1.5">
          {onToggleCartoonSfx && (
            <button
              type="button"
              aria-pressed={cartoonSfxEnabled}
              onClick={onToggleCartoonSfx}
              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md border text-[10.5px] font-bold cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
                cartoonSfxEnabled
                  ? 'bg-[#007A33] text-white border-[#006329] shadow-2xs'
                  : 'bg-white text-[#5C5141] border-[#D4C9B4] hover:bg-[#F5F0E6]'
              }`}
            >
              {cartoonSfxEnabled ? (
                <Volume2 className="w-3 h-3" />
              ) : (
                <VolumeX className="w-3 h-3" />
              )}
              <span>Cartoon SFX: {cartoonSfxEnabled ? 'On' : 'Muted'}</span>
            </button>
          )}
          <span className="text-[10.5px] font-semibold text-[#5C5141] ml-1">
            Soundboard:
          </span>
          {CARTOON_SFX_BUTTONS.map((sfx) => (
            <button
              key={sfx.id}
              type="button"
              onClick={() => {
                if (!cartoonSfxEnabled && onToggleCartoonSfx) {
                  onToggleCartoonSfx();
                  crayonAudio.setCartoonSfxEnabled(true);
                }
                sfx.play();
              }}
              className="px-2 py-0.5 rounded-md bg-white hover:bg-[#FCE7F3] border border-[#E6D4DC] text-[10.5px] font-semibold text-[#831843] cursor-pointer transition-colors active:scale-95 whitespace-nowrap shrink-0"
            >
              {sfx.label}
            </button>
          ))}
        </div>

        {reverbConfig && onChangeReverbConfig && (
          <div className="flex flex-wrap items-center gap-1.5 pt-1.5 w-full border-t border-[#F7E7EE]">
            <span className="inline-flex items-center gap-1 text-[10.5px] font-semibold text-[#4A4033] mr-0.5 whitespace-nowrap">
              <AudioLines className="w-3 h-3 text-[#0284C7]" />
              <span>Reverb:</span>
            </span>
            {REVERB_PRESETS.map((preset) => {
              const active = reverbConfig.preset === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    const next: ReverbConfig = {
                      preset: preset.id,
                      wetMix: preset.id === 'off' ? 0 : preset.defaultWet,
                      decaySec: preset.defaultDecaySec,
                    };
                    onChangeReverbConfig(next);
                    if (preset.id !== 'off') {
                      crayonAudio.setReverbConfig(next);
                      crayonAudio.playCartoonSparkle();
                    }
                  }}
                  className={`px-2 py-0.5 rounded-md border text-[10.5px] font-semibold cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#0284C7] text-white border-[#0369A1] shadow-2xs'
                      : 'bg-white text-[#3D352A] border-[#E2D9C7] hover:bg-[#F0F9FF]'
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
            {reverbConfig.preset !== 'off' && (
              <label className="inline-flex items-center gap-1.5 ml-1 text-[10.5px] font-semibold text-[#0369A1]">
                <span>Mix</span>
                <input
                  type="range"
                  min={5}
                  max={100}
                  step={5}
                  value={Math.round(reverbConfig.wetMix * 100)}
                  aria-label="Studio reverb wet mix"
                  onChange={(e) =>
                    onChangeReverbConfig({
                      ...reverbConfig,
                      wetMix: parseInt(e.target.value, 10) / 100,
                    })
                  }
                  className="w-20 accent-[#0284C7] cursor-pointer"
                />
                <span className="font-mono tabular-nums w-8">
                  {Math.round(reverbConfig.wetMix * 100)}%
                </span>
              </label>
            )}
          </div>
        )}
      </div>

      {/* Sliders for Fun Brush */}
      {isCustomBrush && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2.5 mt-2 border-t border-[#F3DCE5] text-[11px]">
          <label className="flex flex-col gap-1">
            <div className="flex justify-between font-semibold text-[#4A4033]">
              <span>Scatter Spread</span>
              <span className="font-mono text-[#DB2777] tabular-nums">
                {config.spreadPx}px
              </span>
            </div>
            <input
              type="range"
              min={12}
              max={90}
              step={2}
              value={config.spreadPx}
              onChange={(e) =>
                onChangeConfig({
                  ...config,
                  spreadPx: parseInt(e.target.value, 10),
                })
              }
              className="w-full accent-[#DB2777] cursor-pointer"
            />
          </label>

          <label className="flex flex-col gap-1">
            <div className="flex justify-between font-semibold text-[#4A4033]">
              <span>Shape Size</span>
              <span className="font-mono text-[#DB2777] tabular-nums">
                {config.itemScale.toFixed(1)}×
              </span>
            </div>
            <input
              type="range"
              min={0.6}
              max={2.4}
              step={0.1}
              value={config.itemScale}
              onChange={(e) =>
                onChangeConfig({
                  ...config,
                  itemScale: parseFloat(e.target.value),
                })
              }
              className="w-full accent-[#DB2777] cursor-pointer"
            />
          </label>
        </div>
      )}
    </div>
  );
};
