export interface StoredMidiMeta {
  id: string;
  name: string;
  size: number;
  updatedAt: number;
}

export interface StoredMidiFile extends StoredMidiMeta {
  data: ArrayBuffer;
}

export interface StoredSoundFontMeta {
  id: string;
  name: string;
  size: number;
  updatedAt: number;
}

export interface StoredSoundFontFile extends StoredSoundFontMeta {
  data: ArrayBuffer;
}

const DB_NAME = 'crayon64_midi_library_v1';
const DB_VERSION = 1;
const MIDI_STORE = 'midi_files';
const SOUNDFONT_STORE = 'soundfont_files';

function makeId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function openMidiDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !('indexedDB' in window)) {
      reject(new Error('IndexedDB is unavailable in this browser.'));
      return;
    }
    const req = window.indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(MIDI_STORE)) {
        db.createObjectStore(MIDI_STORE, {keyPath: 'id'});
      }
      if (!db.objectStoreNames.contains(SOUNDFONT_STORE)) {
        db.createObjectStore(SOUNDFONT_STORE, {keyPath: 'id'});
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () =>
      reject(req.error ?? new Error('Failed to open MIDI library database.'));
  });
}

export function formatMidiDisplayName(fileName: string): string {
  const cleaned = fileName.replace(/\.(mid|midi|rmi|kar)$/i, '').trim();
  return cleaned || 'Custom MIDI Song';
}

export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 1024) return `${Math.max(0, Math.round(bytes))} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function isValidMidiFileName(fileName: string): boolean {
  return /\.(mid|midi|rmi|kar)$/i.test(fileName.trim());
}

export function isRmiFileName(fileName: string): boolean {
  return /\.rmi$/i.test(fileName.trim());
}

export function isValidSoundFontFileName(fileName: string): boolean {
  return /\.(sf2|sf3|dls)$/i.test(fileName.trim());
}

export async function saveMidiFile(file: File): Promise<StoredMidiFile> {
  const data = await file.arrayBuffer();
  const record: StoredMidiFile = {
    id: makeId('mid'),
    name: file.name || 'custom.mid',
    size: data.byteLength,
    data,
    updatedAt: Date.now(),
  };
  const db = await openMidiDb();
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(MIDI_STORE, 'readwrite');
      tx.objectStore(MIDI_STORE).put(record);
      tx.oncomplete = () => resolve();
      tx.onerror = () =>
        reject(tx.error ?? new Error('Failed to save MIDI file.'));
    });
  } finally {
    db.close();
  }
  return record;
}

export async function listMidiFiles(): Promise<StoredMidiMeta[]> {
  try {
    const db = await openMidiDb();
    try {
      const rows = await new Promise<StoredMidiFile[]>((resolve, reject) => {
        const tx = db.transaction(MIDI_STORE, 'readonly');
        const req = tx.objectStore(MIDI_STORE).getAll();
        req.onsuccess = () => resolve((req.result as StoredMidiFile[]) ?? []);
        req.onerror = () =>
          reject(req.error ?? new Error('Failed to list MIDI files.'));
      });
      return rows
        .map(({id, name, size, updatedAt}) => ({id, name, size, updatedAt}))
        .sort((a, b) => b.updatedAt - a.updatedAt);
    } finally {
      db.close();
    }
  } catch {
    return [];
  }
}

export async function loadMidiFile(id: string): Promise<StoredMidiFile | null> {
  try {
    const db = await openMidiDb();
    try {
      const row = await new Promise<StoredMidiFile | undefined>((resolve, reject) => {
        const tx = db.transaction(MIDI_STORE, 'readonly');
        const req = tx.objectStore(MIDI_STORE).get(id);
        req.onsuccess = () => resolve(req.result as StoredMidiFile | undefined);
        req.onerror = () =>
          reject(req.error ?? new Error('Failed to load MIDI file.'));
      });
      return row ?? null;
    } finally {
      db.close();
    }
  } catch {
    return null;
  }
}

export async function deleteMidiFile(id: string): Promise<void> {
  try {
    const db = await openMidiDb();
    try {
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(MIDI_STORE, 'readwrite');
        tx.objectStore(MIDI_STORE).delete(id);
        tx.oncomplete = () => resolve();
        tx.onerror = () =>
          reject(tx.error ?? new Error('Failed to delete MIDI file.'));
      });
    } finally {
      db.close();
    }
  } catch {
    // Ignore storage cleanup errors
  }
}

export async function saveSoundFontFile(file: File): Promise<StoredSoundFontFile> {
  const data = await file.arrayBuffer();
  const record: StoredSoundFontFile = {
    id: makeId('sf'),
    name: file.name || 'custom.sf2',
    size: data.byteLength,
    data,
    updatedAt: Date.now(),
  };
  const db = await openMidiDb();
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(SOUNDFONT_STORE, 'readwrite');
      tx.objectStore(SOUNDFONT_STORE).put(record);
      tx.oncomplete = () => resolve();
      tx.onerror = () =>
        reject(tx.error ?? new Error('Failed to save SoundFont file.'));
    });
  } finally {
    db.close();
  }
  return record;
}

export async function listSoundFontFiles(): Promise<StoredSoundFontMeta[]> {
  try {
    const db = await openMidiDb();
    try {
      const rows = await new Promise<StoredSoundFontFile[]>((resolve, reject) => {
        const tx = db.transaction(SOUNDFONT_STORE, 'readonly');
        const req = tx.objectStore(SOUNDFONT_STORE).getAll();
        req.onsuccess = () => resolve((req.result as StoredSoundFontFile[]) ?? []);
        req.onerror = () =>
          reject(req.error ?? new Error('Failed to list SoundFont files.'));
      });
      return rows
        .map(({id, name, size, updatedAt}) => ({id, name, size, updatedAt}))
        .sort((a, b) => b.updatedAt - a.updatedAt);
    } finally {
      db.close();
    }
  } catch {
    return [];
  }
}

export async function loadSoundFontFile(
  id: string
): Promise<StoredSoundFontFile | null> {
  try {
    const db = await openMidiDb();
    try {
      const row = await new Promise<StoredSoundFontFile | undefined>(
        (resolve, reject) => {
          const tx = db.transaction(SOUNDFONT_STORE, 'readonly');
          const req = tx.objectStore(SOUNDFONT_STORE).get(id);
          req.onsuccess = () =>
            resolve(req.result as StoredSoundFontFile | undefined);
          req.onerror = () =>
            reject(req.error ?? new Error('Failed to load SoundFont file.'));
        }
      );
      return row ?? null;
    } finally {
      db.close();
    }
  } catch {
    return null;
  }
}

export async function deleteSoundFontFile(id: string): Promise<void> {
  try {
    const db = await openMidiDb();
    try {
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(SOUNDFONT_STORE, 'readwrite');
        tx.objectStore(SOUNDFONT_STORE).delete(id);
        tx.oncomplete = () => resolve();
        tx.onerror = () =>
          reject(tx.error ?? new Error('Failed to delete SoundFont file.'));
      });
    } finally {
      db.close();
    }
  } catch {
    // Ignore storage cleanup errors
  }
}
