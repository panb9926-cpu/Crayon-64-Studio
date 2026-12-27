export interface CustomFontRecord {
  id: string;
  label: string;
  fileName: string;
  familyName: string;
  cssFamily: string;
  addedAtMs: number;
  sizeBytes: number;
}

interface StoredFontEntry {
  id: string;
  label: string;
  fileName: string;
  familyName: string;
  addedAtMs: number;
  sizeBytes: number;
  buffer: ArrayBuffer;
}

const DB_NAME = 'crayon64_custom_fonts_db';
const DB_VERSION = 1;
const STORE_NAME = 'fonts';
const MAX_FONT_BYTES = 10 * 1024 * 1024; // 10 MB per font
const MAX_CUSTOM_FONTS = 30;
const ALLOWED_EXTENSIONS = ['.ttf', '.otf', '.woff', '.woff2'];

const loadedFaces = new Map<string, FontFace>();
let cachedFonts: CustomFontRecord[] = [];
let loadPromise: Promise<CustomFontRecord[]> | null = null;
const listeners = new Set<(fonts: CustomFontRecord[]) => void>();

function notifyListeners(): void {
  const snapshot = [...cachedFonts];
  listeners.forEach((cb) => cb(snapshot));
}

function toRecord(entry: {
  id: string;
  label: string;
  fileName: string;
  familyName: string;
  addedAtMs: number;
  sizeBytes: number;
}): CustomFontRecord {
  return {
    id: entry.id,
    label: entry.label,
    fileName: entry.fileName,
    familyName: entry.familyName,
    cssFamily: `"${entry.familyName}", system-ui, sans-serif`,
    addedAtMs: entry.addedAtMs,
    sizeBytes: entry.sizeBytes,
  };
}

function openFontDb(): Promise<IDBDatabase | null> {
  return new Promise((resolve) => {
    if (typeof indexedDB === 'undefined') {
      resolve(null);
      return;
    }
    try {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, {keyPath: 'id'});
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
      req.onblocked = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function readAllFromDb(): Promise<StoredFontEntry[]> {
  const db = await openFontDb();
  if (!db) return [];
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.getAll();
      req.onsuccess = () => {
        const rows = Array.isArray(req.result) ? req.result : [];
        resolve(rows as StoredFontEntry[]);
      };
      req.onerror = () => resolve([]);
    } catch {
      resolve([]);
    } finally {
      db.close();
    }
  });
}

async function writeToDb(entry: StoredFontEntry): Promise<void> {
  const db = await openFontDb();
  if (!db) return;
  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      store.put(entry);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
      tx.onabort = () => resolve();
    } catch {
      resolve();
    } finally {
      db.close();
    }
  });
}

async function deleteFromDb(id: string): Promise<void> {
  const db = await openFontDb();
  if (!db) return;
  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      store.delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
      tx.onabort = () => resolve();
    } catch {
      resolve();
    } finally {
      db.close();
    }
  });
}

async function registerFontFace(
  id: string,
  familyName: string,
  buffer: ArrayBuffer
): Promise<void> {
  if (typeof FontFace === 'undefined' || typeof document === 'undefined') {
    throw new Error('This browser does not support dynamic font loading.');
  }
  // Clone buffer since some engines detach ArrayBuffer when passing to FontFace
  const copy = buffer.slice(0);
  const face = new FontFace(familyName, copy, {display: 'swap'});
  const loaded = await face.load();
  document.fonts.add(loaded);
  loadedFaces.set(id, loaded);
}

function makeFontLabel(fileName: string): string {
  const stripped = fileName.replace(/\.(ttf|otf|woff2?)$/i, '');
  const spaced = stripped
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return (spaced || 'Custom Font').slice(0, 32);
}

function makeFontId(): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `custom_${Date.now().toString(36)}_${rand}`;
}

export function getCustomFontsSnapshot(): CustomFontRecord[] {
  return [...cachedFonts];
}

export function getCustomFontById(id: string): CustomFontRecord | undefined {
  return cachedFonts.find((f) => f.id === id);
}

export function subscribeCustomFonts(
  listener: (fonts: CustomFontRecord[]) => void
): () => void {
  listeners.add(listener);
  listener([...cachedFonts]);
  return () => {
    listeners.delete(listener);
  };
}

export async function loadAllSavedCustomFonts(): Promise<CustomFontRecord[]> {
  if (loadPromise) return loadPromise;
  loadPromise = (async () => {
    const entries = await readAllFromDb();
    entries.sort((a, b) => a.addedAtMs - b.addedAtMs);
    const records: CustomFontRecord[] = [];
    for (const entry of entries) {
      if (!entry?.id || !entry?.familyName || !entry?.buffer) continue;
      if (loadedFaces.has(entry.id)) {
        records.push(toRecord(entry));
        continue;
      }
      try {
        await registerFontFace(entry.id, entry.familyName, entry.buffer);
        records.push(toRecord(entry));
      } catch {
        // Skip corrupted font entry cleanly
      }
    }
    cachedFonts = records;
    notifyListeners();
    return [...cachedFonts];
  })();
  return loadPromise;
}

export async function importCustomFontFile(file: File): Promise<CustomFontRecord> {
  await loadAllSavedCustomFonts();

  if (cachedFonts.length >= MAX_CUSTOM_FONTS) {
    throw new Error(
      `You can import up to ${MAX_CUSTOM_FONTS} fonts. Remove one to add another.`
    );
  }

  const lowerName = file.name.toLowerCase();
  const hasValidExt = ALLOWED_EXTENSIONS.some((ext) => lowerName.endsWith(ext));
  if (!hasValidExt) {
    throw new Error('Please choose a .ttf, .otf, .woff, or .woff2 font file.');
  }

  if (file.size <= 0) {
    throw new Error('That font file appears to be empty.');
  }

  if (file.size > MAX_FONT_BYTES) {
    throw new Error('Font files must be 10 MB or smaller.');
  }

  const buffer = await file.arrayBuffer();
  const id = makeFontId();
  const familyName = `CrayonCustom_${id.replace(/[^a-zA-Z0-9_]/g, '')}`;
  const label = makeFontLabel(file.name);

  try {
    await registerFontFace(id, familyName, buffer);
  } catch {
    throw new Error(
      `Could not read "${file.name}". Make sure it is a valid .ttf, .otf, .woff, or .woff2 font.`
    );
  }

  const entry: StoredFontEntry = {
    id,
    label,
    fileName: file.name,
    familyName,
    addedAtMs: Date.now(),
    sizeBytes: file.size,
    buffer,
  };

  await writeToDb(entry);
  const record = toRecord(entry);
  cachedFonts = [...cachedFonts, record];
  notifyListeners();
  return record;
}

export async function deleteCustomFont(id: string): Promise<void> {
  const face = loadedFaces.get(id);
  if (face && typeof document !== 'undefined') {
    try {
      document.fonts.delete(face);
    } catch {
      // Ignore FontFace removal errors
    }
    loadedFaces.delete(id);
  }
  cachedFonts = cachedFonts.filter((f) => f.id !== id);
  await deleteFromDb(id);
  notifyListeners();
}
