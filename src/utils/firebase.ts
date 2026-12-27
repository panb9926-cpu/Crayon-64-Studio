import {getApps, initializeApp} from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  doc,
  getDocFromServer,
  getFirestore,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

// Reuse existing Firebase app instance so auth state is shared across the studio
export const firebaseApp =
  getApps().length > 0 ? getApps()[0] : initializeApp(firebaseConfig);

export const auth = getAuth(firebaseApp);

// Always bind Firestore explicitly to the provisioned named database
export const db = getFirestore(firebaseApp, firebaseConfig.firestoreDatabaseId);

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId: string | undefined;
    email: string | null | undefined;
    emailVerified: boolean | undefined;
    isAnonymous: boolean | undefined;
    tenantId: string | null | undefined;
    providerInfo: {
      providerId: string;
      displayName: string | null;
      email: string | null;
      photoUrl: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData.map((provider) => ({
          providerId: provider.providerId,
          displayName: provider.displayName,
          email: provider.email,
          photoUrl: provider.photoURL,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error:', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export function parseFriendlyFirestoreError(err: unknown): string {
  const raw = err instanceof Error ? err.message : String(err ?? '');
  let message = raw;
  try {
    const parsed = JSON.parse(raw) as Partial<FirestoreErrorInfo>;
    if (typeof parsed.error === 'string') {
      message = parsed.error;
    }
  } catch {
    // Not a JSON-wrapped error
  }

  const lower = message.toLowerCase();
  if (lower.includes('permission-denied') || lower.includes('missing or insufficient permissions')) {
    return 'You do not have permission to access these settings profiles. Please make sure you are signed in with a verified Google account.';
  }
  if (lower.includes('offline') || lower.includes('unavailable') || lower.includes('network')) {
    return 'Could not reach cloud storage right now. Check your internet connection or use Local File / Quick Snapshot below.';
  }
  if (lower.includes('quota') || lower.includes('resource-exhausted')) {
    return 'Cloud storage quota was reached temporarily. Try again later or download a .json settings file.';
  }
  if (lower.includes('too large') || lower.includes('exceeds')) {
    return 'This settings profile is too large to save to the cloud. Try removing extra custom colors or themes.';
  }
  return message || 'Could not complete the cloud settings request. Please try again.';
}

let connectionTestStarted = false;

export async function testConnection(): Promise<void> {
  if (connectionTestStarted) return;
  connectionTestStarted = true;
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (
      error instanceof Error &&
      error.message.includes('the client is offline')
    ) {
      console.error('Please check your Firebase configuration.');
    }
    // Expected permission-denied on default-deny test path confirms Firestore is reachable
  }
}

export function subscribeSettingsAuth(
  onUserChange: (user: User | null) => void
): () => void {
  return onAuthStateChanged(auth, onUserChange);
}

export function formatSettingsAuthError(err: unknown): string {
  const code =
    err && typeof err === 'object' && 'code' in err
      ? String((err as {code?: unknown}).code ?? '')
      : '';
  switch (code) {
    case 'auth/popup-blocked':
      return 'Your browser blocked the Google sign-in pop-up. Please allow pop-ups for this site and try again.';
    case 'auth/popup-closed-by-user':
      return 'Google sign-in was closed before finishing. Please try again to sync settings.';
    case 'auth/cancelled-popup-request':
      return 'Another sign-in window is already open. Please finish or close it first.';
    case 'auth/unauthorized-domain':
      return `This domain (${window.location.hostname}) is not authorized for Google Sign-In yet. You can still save and load settings locally with .json files.`;
    case 'auth/operation-not-allowed':
      return 'Google Sign-In is not enabled for this Firebase project yet.';
    case 'auth/network-request-failed':
      return 'Could not reach Google Sign-In. Check your internet connection and try again.';
    default:
      return err instanceof Error && err.message
        ? err.message
        : 'Could not sign in with Google right now.';
  }
}

export async function signInForSettingsSync(): Promise<User> {
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({prompt: 'select_account'});
  try {
    const result = await signInWithPopup(auth, provider);
    return result.user;
  } catch (err) {
    throw new Error(formatSettingsAuthError(err));
  }
}

export async function signOutSettingsSync(): Promise<void> {
  await signOut(auth);
}
