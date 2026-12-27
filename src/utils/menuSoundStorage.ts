export type MenuSoundSlot = 'hover' | 'select' | 'open' | 'close';

export interface StoredCustomMenuSound {
  slot: MenuSoundSlot;
  name: string;
  mimeType: string;
  data: ArrayBuffer;
  updatedAt: number;
}

const DB_NAME = 'crayon64_menu_sounds_v1';
const DB_VERSION = 1;
const STORE_NAME = 'custom_sounds';

function openMenuSoundDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !('indexedDB' in window)) {
      reject(new Error('IndexedDB is unavailable in this browser.'));
      return;
    }
    const req = window.indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, {keyPath: 'slot'});
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error('Failed to open sound database.'));
  });
}

export async function saveCustomMenuSound(
  slot: MenuSoundSlot,
  file: File
): Promise<StoredCustomMenuSound> {
  const data = await file.arrayBuffer();
  const record: StoredCustomMenuSound = {
    slot,
    name: file.name || `custom-${slot}.wav`,
    mimeType: file.type || 'audio/wav',
    data,
    updatedAt: Date.now(),
  };
  const db = await openMenuSoundDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(record);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error('Failed to save custom menu sound.'));
  });
  db.close();
  return record;
}

export async function loadAllCustomMenuSounds(): Promise<StoredCustomMenuSound[]> {
  try {
    const db = await openMenuSoundDb();
    const rows = await new Promise<StoredCustomMenuSound[]>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).getAll();
      req.onsuccess = () => resolve((req.result as StoredCustomMenuSound[]) ?? []);
      req.onerror = () => reject(req.error ?? new Error('Failed to load custom menu sounds.'));
    });
    db.close();
    return rows;
  } catch {
    return [];
  }
}

export async function deleteCustomMenuSound(slot: MenuSoundSlot): Promise<void> {
  try {
    const db = await openMenuSoundDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(slot);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error ?? new Error('Failed to delete custom menu sound.'));
    });
    db.close();
  } catch {
    // Ignore storage cleanup errors
  }
}
