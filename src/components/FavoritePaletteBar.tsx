import React, {useState} from 'react';
import {Pin, PinOff, RotateCcw, X} from 'lucide-react';
import {
  type CrayonColor,
  getCrayonSwatchBackground,
} from '../data/crayons64';

interface FavoritePaletteBarProps {
  favorites: CrayonColor[];
  selectedCrayon: CrayonColor;
  maxFavorites?: number;
  onSelectCrayon: (crayon: CrayonColor) => void;
  onTogglePin: (crayonId: string) => void;
  onClearFavorites: () => void;
  onRestoreDefaultFavorites: () => void;
}

export const FavoritePaletteBar: React.FC<FavoritePaletteBarProps> = ({
  favorites,
  selectedCrayon,
  maxFavorites = 16,
  onSelectCrayon,
  onTogglePin,
  onClearFavorites,
  onRestoreDefaultFavorites,
}) => {
  const [hoveredName, setHoveredName] = useState<string | null>(null);
  const isActivePinned = favorites.some((c) => c.id === selectedCrayon.id);
  const isAtLimit = !isActivePinned && favorites.length >= maxFavorites;

  return (
    <div
      aria-label="Favorite crayon palette bar"
      className="w-full max-w-[1440px] mb-2.5 rounded-xl bg-[#FCF9F2]/92 border border-[#D4C9B4] px-3 py-2 shadow-[0_2px_10px_rgba(30,22,10,0.06)] flex flex-wrap items-center justify-between gap-2.5"
    >
      {/* Left: Label + Pinned Crayon Swatches */}
      <div className="flex flex-wrap items-center gap-2.5 min-w-0 flex-1">
        <div className="flex items-center gap-1.5 shrink-0">
          <Pin className="w-3.5 h-3.5 text-[#007A33]" aria-hidden="true" />
          <span className="text-xs font-bold text-[#1F1B16] whitespace-nowrap">
            Favorites
          </span>
          <span className="text-[11px] font-mono tabular-nums text-[#6B5F4E] whitespace-nowrap">
            · {favorites.length}/{maxFavorites}
          </span>
        </div>

        {favorites.length === 0 ? (
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#6B5F4E]">
            <span>No pinned crayons yet.</span>
            <button
              type="button"
              onClick={onRestoreDefaultFavorites}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#007A33] hover:underline cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Load Classic 6</span>
            </button>
          </div>
        ) : (
          <div
            role="list"
            aria-label="Pinned favorite crayons"
            className="flex flex-wrap items-center gap-1.5"
          >
            {favorites.map((crayon) => {
              const active = crayon.id === selectedCrayon.id;
              const isWhite = crayon.hex.toUpperCase() === '#FFFFFF';
              return (
                <div
                  key={crayon.id}
                  role="listitem"
                  className="relative group"
                  onMouseEnter={() => setHoveredName(crayon.name)}
                  onMouseLeave={() => setHoveredName(null)}
                >
                  <button
                    type="button"
                    onClick={() => onSelectCrayon(crayon)}
                    aria-pressed={active}
                    aria-label={`Select favorite crayon ${crayon.name} (${crayon.hex})`}
                    title={
                      crayon.rainbowStops?.length
                        ? `${crayon.name} (Multicolor)`
                        : `${crayon.name} (${crayon.hex})`
                    }
                    className={`relative w-7 h-7 rounded-md border overflow-hidden transition-transform cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#007A33] ${
                      active
                        ? 'ring-2 ring-[#007A33] ring-offset-1 ring-offset-[#FCF9F2] scale-105 border-black/40'
                        : isWhite
                          ? 'border-[#C5BEB2] hover:scale-105'
                          : 'border-black/25 hover:scale-105'
                    }`}
                    style={{background: getCrayonSwatchBackground(crayon)}}
                  >
                    {/* Subtle wax paper wrapper band detail */}
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-0 h-2 bg-black/22 border-t border-black/25"
                    />
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 top-0 h-1 bg-white/25"
                    />
                  </button>

                  {/* Hover / Focus Unpin Control */}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onTogglePin(crayon.id);
                    }}
                    aria-label={`Unpin ${crayon.name}`}
                    title={`Unpin ${crayon.name}`}
                    className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-[#1F1B16] text-white flex items-center justify-center shadow-xs opacity-0 group-hover:opacity-100 focus-visible:opacity-100 hover:bg-[#9A3412] transition-opacity cursor-pointer"
                  >
                    <X className="w-2.5 h-2.5" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Right: Inspected Name + Pin / Clear Actions */}
      <div className="flex items-center gap-2 shrink-0">
        <span className="hidden sm:inline-block text-[11px] font-medium text-[#5C5141] max-w-[140px] truncate whitespace-nowrap">
          {hoveredName ?? selectedCrayon.name}
        </span>

        <button
          type="button"
          disabled={isAtLimit}
          onClick={() => onTogglePin(selectedCrayon.id)}
          title={
            isActivePinned
              ? `Unpin ${selectedCrayon.name} from favorites`
              : isAtLimit
                ? `Maximum of ${maxFavorites} favorite crayons reached`
                : `Pin ${selectedCrayon.name} to favorites`
          }
          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap disabled:opacity-45 disabled:pointer-events-none focus-visible:outline-2 focus-visible:outline-[#007A33] ${
            isActivePinned
              ? 'bg-[#EFE8D8] hover:bg-[#E4DAC4] text-[#332B21] border border-[#D4C9B4]'
              : 'bg-[#007A33] hover:bg-[#006329] text-white shadow-2xs'
          }`}
        >
          {isActivePinned ? (
            <>
              <PinOff className="w-3 h-3 text-[#6B5F4E]" />
              <span>Unpin</span>
            </>
          ) : (
            <>
              <Pin className="w-3 h-3" />
              <span>Pin Active</span>
            </>
          )}
        </button>

        {favorites.length > 0 && (
          <button
            type="button"
            onClick={onClearFavorites}
            title="Clear all pinned crayons"
            className="px-2 py-1 rounded-md text-[11px] font-semibold text-[#6B5F4E] hover:text-[#1F1B16] hover:bg-[#EFE8D8] transition-colors cursor-pointer whitespace-nowrap"
          >
            Clear
          </button>
        )}
      </div>
    </div>
  );
};
