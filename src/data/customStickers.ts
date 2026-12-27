import {
  setRegisteredCustomStickers,
  StickerStampItem,
} from './stickerStampLibrary';

export const CUSTOM_STICKERS_STORAGE_KEY = 'crayon64.customStickers.v1';
export const MAX_CUSTOM_STICKERS = 36;

export function loadCustomStickers(): StickerStampItem[] {
  try {
    const raw = window.localStorage.getItem(CUSTOM_STICKERS_STORAGE_KEY);
    if (!raw) {
      setRegisteredCustomStickers([]);
      return [];
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      setRegisteredCustomStickers([]);
      return [];
    }
    const valid = parsed.filter(
      (item): item is StickerStampItem =>
        Boolean(item) &&
        typeof item.id === 'string' &&
        typeof item.name === 'string' &&
        item.category === 'custom' &&
        (Array.isArray(item.layers) || typeof item.imageDataUrl === 'string')
    );
    const cleaned = valid.slice(0, MAX_CUSTOM_STICKERS).map((item) => ({
      ...item,
      layers: Array.isArray(item.layers) ? item.layers : [],
      isCustom: true,
    }));
    setRegisteredCustomStickers(cleaned);
    return cleaned;
  } catch {
    setRegisteredCustomStickers([]);
    return [];
  }
}

export function saveCustomStickers(items: StickerStampItem[]): void {
  const clamped = items.slice(0, MAX_CUSTOM_STICKERS);
  setRegisteredCustomStickers(clamped);
  try {
    window.localStorage.setItem(
      CUSTOM_STICKERS_STORAGE_KEY,
      JSON.stringify(clamped)
    );
  } catch {
    // Storage quota exceeded — keep in-memory cache active for this session
  }
}

// Pre-warm cache on module import so any code reading getStickerStampById immediately sees saved stickers
if (typeof window !== 'undefined') {
  loadCustomStickers();
}
