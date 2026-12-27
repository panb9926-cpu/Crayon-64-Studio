import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import {db, handleFirestoreError, OperationType} from './firebase';
import {
  sanitizeStudioSettingsBundle,
  SETTINGS_SCHEMA_VERSION,
  stripUndefinedDeep,
  type SavedSettingsProfile,
  type StudioSettingsBundle,
} from './studioSettingsBundle';

const MAX_PROFILES_LIST = 30;
const MAX_SERIALIZED_BYTES = 180_000;

function toMillis(ts: unknown): number {
  if (ts instanceof Timestamp) return ts.toMillis();
  if (typeof ts === 'number' && Number.isFinite(ts)) return ts;
  if (
    ts &&
    typeof ts === 'object' &&
    'toMillis' in ts &&
    typeof (ts as {toMillis: unknown}).toMillis === 'function'
  ) {
    return (ts as {toMillis: () => number}).toMillis();
  }
  return Date.now();
}

function makeProfileId(): string {
  const rand =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().replace(/-/g, '').slice(0, 12)
      : Math.random().toString(36).slice(2, 14);
  return `prof_${Date.now().toString(36)}_${rand}`;
}

function profilesCollectionPath(userId: string): string {
  return `users/${userId}/settingsProfiles`;
}

export async function listSettingsProfiles(
  userId: string
): Promise<SavedSettingsProfile[]> {
  const path = profilesCollectionPath(userId);
  try {
    // Filter by ownerId to satisfy security rule resource.data.ownerId check
    // without requiring a composite index; sort descending client-side.
    const q = query(
      collection(db, 'users', userId, 'settingsProfiles'),
      where('ownerId', '==', userId),
      limit(MAX_PROFILES_LIST)
    );
    const snap = await getDocs(q);
    const items: SavedSettingsProfile[] = snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        ownerId: String(data.ownerId ?? userId),
        name: String(data.name ?? 'Untitled Profile'),
        description: typeof data.description === 'string' ? data.description : '',
        schemaVersion:
          typeof data.schemaVersion === 'number'
            ? data.schemaVersion
            : SETTINGS_SCHEMA_VERSION,
        settings: sanitizeStudioSettingsBundle(data.settings),
        createdAtMs: toMillis(data.createdAt),
        updatedAtMs: toMillis(data.updatedAt),
      };
    });
    items.sort((a, b) => b.updatedAtMs - a.updatedAtMs);
    return items;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export interface SaveSettingsProfileParams {
  userId: string;
  profileId?: string;
  name: string;
  description?: string;
  bundle: StudioSettingsBundle;
}

export async function saveSettingsProfile(
  params: SaveSettingsProfileParams
): Promise<SavedSettingsProfile> {
  const {userId, bundle} = params;
  const trimmedName = params.name.trim().slice(0, 64);
  if (!trimmedName) {
    throw new Error('Please enter a name for your settings profile.');
  }
  const trimmedDescription = (params.description ?? '').trim().slice(0, 160);
  const cleanSettings = stripUndefinedDeep(sanitizeStudioSettingsBundle(bundle));

  const approxBytes = new TextEncoder().encode(JSON.stringify(cleanSettings)).length;
  if (approxBytes > MAX_SERIALIZED_BYTES) {
    throw new Error(
      'This settings profile is too large to save to the cloud. Try removing extra custom colors or themes.'
    );
  }

  const isUpdate = Boolean(params.profileId);
  const profileId = params.profileId ?? makeProfileId();
  const path = `${profilesCollectionPath(userId)}/${profileId}`;
  const docRef = doc(db, 'users', userId, 'settingsProfiles', profileId);

  try {
    if (isUpdate) {
      await updateDoc(docRef, {
        name: trimmedName,
        description: trimmedDescription,
        schemaVersion: SETTINGS_SCHEMA_VERSION,
        settings: cleanSettings,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(docRef, {
        ownerId: userId,
        name: trimmedName,
        description: trimmedDescription,
        schemaVersion: SETTINGS_SCHEMA_VERSION,
        settings: cleanSettings,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    const now = Date.now();
    return {
      id: profileId,
      ownerId: userId,
      name: trimmedName,
      description: trimmedDescription,
      schemaVersion: SETTINGS_SCHEMA_VERSION,
      settings: cleanSettings,
      createdAtMs: now,
      updatedAtMs: now,
    };
  } catch (error) {
    handleFirestoreError(
      error,
      isUpdate ? OperationType.UPDATE : OperationType.CREATE,
      path
    );
  }
}

export async function deleteSettingsProfile(
  userId: string,
  profileId: string
): Promise<void> {
  const path = `${profilesCollectionPath(userId)}/${profileId}`;
  try {
    await deleteDoc(doc(db, 'users', userId, 'settingsProfiles', profileId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
