import {getApps, initializeApp} from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  User,
} from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';

export const YOUTUBE_SCOPES = [
  'https://www.googleapis.com/auth/youtube.upload',
  'https://www.googleapis.com/auth/youtube.readonly',
] as const;

const app = getApps().length > 0 ? getApps()[0] : initializeApp(firebaseConfig);
const auth = getAuth(app);

let isSigningIn = false;
// Keep OAuth access token strictly in memory (never localStorage/sessionStorage).
let cachedAccessToken: string | null = null;

function buildYouTubeProvider(): GoogleAuthProvider {
  const freshProvider = new GoogleAuthProvider();
  for (const scope of YOUTUBE_SCOPES) {
    freshProvider.addScope(scope);
  }
  freshProvider.setCustomParameters({
    prompt: 'select_account consent',
    include_granted_scopes: 'true',
  });
  return freshProvider;
}

export function formatYouTubeAuthError(err: unknown): string {
  const code =
    err && typeof err === 'object' && 'code' in err
      ? String((err as {code?: unknown}).code ?? '')
      : '';

  switch (code) {
    case 'auth/popup-blocked':
      return 'Your browser blocked the Google sign-in pop-up. Please allow pop-ups for this site and click "Sign in with Google" again.';
    case 'auth/popup-closed-by-user':
      return 'The Google sign-in window was closed before finishing. Please try again and complete sign-in.';
    case 'auth/cancelled-popup-request':
      return 'Another Google sign-in window is already open or was interrupted. Please close it and try again.';
    case 'auth/unauthorized-domain':
      return `This app domain (${window.location.hostname}) is not authorized for Google Sign-In yet. Please open the app from its authorized URL or enable the domain in Firebase Authentication.`;
    case 'auth/operation-not-allowed':
      return 'Google Sign-In is not enabled for this project yet. Please enable Google authentication in Firebase Authentication.';
    case 'auth/network-request-failed':
      return 'Could not reach Google Sign-In due to a network issue. Check your connection and try again.';
    case 'auth/account-exists-with-different-credential':
      return 'An account already exists with this email using a different sign-in method.';
    case 'auth/internal-error':
    case 'auth/invalid-credential':
      return 'Google sign-in ran into an authentication error. Please try again in a fresh pop-up window.';
    case 'auth/user-disabled':
      return 'This Google account has been disabled.';
    default:
      if (err instanceof Error && err.message) {
        return err.message;
      }
      return 'Sign-in was cancelled or blocked. Please allow pop-ups and try again.';
  }
}

export interface YouTubeChannelInfo {
  id: string;
  title: string;
  customUrl?: string;
  thumbnailUrl?: string;
}

export type YouTubePrivacyStatus = 'public' | 'unlisted' | 'private';

export interface YouTubeUploadMetadata {
  title: string;
  description: string;
  tags: string[];
  privacyStatus: YouTubePrivacyStatus;
  selfDeclaredMadeForKids: boolean;
}

export interface YouTubeUploadResult {
  videoId: string;
  watchUrl: string;
  studioUrl: string;
  title: string;
  privacyStatus: YouTubePrivacyStatus;
}

export class YouTubeApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = 'YouTubeApiError';
    this.status = status;
  }
}

export function initYouTubeAuth(
  onAuthSuccess?: (user: User, token: string) => void,
  onAuthFailure?: () => void
) {
  return onAuthStateChanged(auth, (user: User | null) => {
    if (user) {
      if (cachedAccessToken) {
        onAuthSuccess?.(user, cachedAccessToken);
      } else if (!isSigningIn) {
        cachedAccessToken = null;
        onAuthFailure?.();
      }
    } else if (!isSigningIn) {
      cachedAccessToken = null;
      onAuthFailure?.();
    }
  });
}

export async function signInForYouTube(): Promise<{
  user: User;
  accessToken: string;
}> {
  if (isSigningIn) {
    throw new Error('A Google sign-in window is already open. Please finish or close it first.');
  }
  try {
    isSigningIn = true;
    const freshProvider = buildYouTubeProvider();
    const result = await signInWithPopup(auth, freshProvider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (!credential?.accessToken) {
      throw new Error(
        'Google signed you in, but did not return YouTube access permission. Please try again and allow YouTube access.'
      );
    }
    cachedAccessToken = credential.accessToken;
    return {user: result.user, accessToken: cachedAccessToken};
  } catch (err) {
    throw new Error(formatYouTubeAuthError(err));
  } finally {
    isSigningIn = false;
  }
}

export function getYouTubeAccessToken(): string | null {
  return cachedAccessToken;
}

export function clearYouTubeToken(): void {
  cachedAccessToken = null;
}

export async function signOutYouTube(): Promise<void> {
  await auth.signOut();
  cachedAccessToken = null;
}

export async function fetchMyYouTubeChannel(
  accessToken: string
): Promise<YouTubeChannelInfo | null> {
  const res = await fetch(
    'https://www.googleapis.com/youtube/v3/channels?part=snippet&mine=true',
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    }
  );

  if (res.status === 401) {
    cachedAccessToken = null;
    throw new YouTubeApiError(
      'Your YouTube session expired. Please sign in again.',
      401
    );
  }

  if (!res.ok) {
    let errMsg = `Could not load YouTube channel (${res.status}).`;
    try {
      const body = await res.json();
      if (body?.error?.message) {
        errMsg = body.error.message;
      }
    } catch {
      // Ignore JSON parse failure
    }
    throw new YouTubeApiError(errMsg, res.status);
  }

  const data = await res.json();
  const item = Array.isArray(data?.items) ? data.items[0] : null;
  if (!item?.id) return null;

  return {
    id: item.id,
    title: item.snippet?.title ?? 'YouTube Channel',
    customUrl: item.snippet?.customUrl,
    thumbnailUrl:
      item.snippet?.thumbnails?.default?.url ??
      item.snippet?.thumbnails?.medium?.url,
  };
}

export async function uploadVideoToYouTube(params: {
  accessToken: string;
  videoBlob: Blob;
  metadata: YouTubeUploadMetadata;
  onProgress?: (pct: number) => void;
}): Promise<YouTubeUploadResult> {
  const {accessToken, videoBlob, metadata, onProgress} = params;
  const contentType = videoBlob.type || 'video/mp4';

  const bodyPayload = {
    snippet: {
      title: metadata.title.trim().slice(0, 100) || 'Crayon 64 Studio Drawing',
      description: metadata.description.trim().slice(0, 5000),
      tags: metadata.tags
        .map((t) => t.trim())
        .filter(Boolean)
        .slice(0, 20),
      categoryId: '24', // Entertainment / Creative showcase
    },
    status: {
      privacyStatus: metadata.privacyStatus,
      selfDeclaredMadeForKids: metadata.selfDeclaredMadeForKids,
    },
  };

  // Step 1: Initiate resumable upload session
  const initRes = await fetch(
    'https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status',
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json; charset=UTF-8',
        'X-Upload-Content-Type': contentType,
        'X-Upload-Content-Length': String(videoBlob.size),
      },
      body: JSON.stringify(bodyPayload),
    }
  );

  if (initRes.status === 401) {
    cachedAccessToken = null;
    throw new YouTubeApiError(
      'Your YouTube session expired. Please sign in again.',
      401
    );
  }

  if (!initRes.ok) {
    let errMsg = `YouTube upload initialization failed (${initRes.status}).`;
    try {
      const errBody = await initRes.json();
      if (errBody?.error?.message) {
        errMsg = errBody.error.message;
      }
    } catch {
      // Ignore parse error
    }
    throw new YouTubeApiError(errMsg, initRes.status);
  }

  const uploadUrl = initRes.headers.get('Location');
  if (!uploadUrl) {
    throw new YouTubeApiError(
      'YouTube did not return a resumable upload location.',
      500
    );
  }

  // Step 2: Stream the video bytes via XMLHttpRequest to report real progress
  const uploadedData = await new Promise<{id?: string}>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('PUT', uploadUrl, true);
    xhr.setRequestHeader('Content-Type', contentType);

    xhr.upload.onprogress = (evt) => {
      if (evt.lengthComputable && evt.total > 0) {
        const pct = Math.max(0, Math.min(99, Math.round((evt.loaded / evt.total) * 100)));
        onProgress?.(pct);
      }
    };

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        onProgress?.(100);
        try {
          resolve(JSON.parse(xhr.responseText || '{}'));
        } catch {
          resolve({});
        }
      } else if (xhr.status === 401) {
        cachedAccessToken = null;
        reject(
          new YouTubeApiError(
            'Your YouTube session expired during upload. Please sign in again.',
            401
          )
        );
      } else {
        let errMsg = `Upload failed (${xhr.status}).`;
        try {
          const parsed = JSON.parse(xhr.responseText || '{}');
          if (parsed?.error?.message) {
            errMsg = parsed.error.message;
          }
        } catch {
          // Ignore parse error
        }
        reject(new YouTubeApiError(errMsg, xhr.status));
      }
    };

    xhr.onerror = () => {
      reject(
        new YouTubeApiError(
          'Network error while uploading video to YouTube.',
          0
        )
      );
    };

    xhr.send(videoBlob);
  });

  if (!uploadedData.id) {
    throw new YouTubeApiError(
      'Upload completed, but YouTube did not return a video ID.',
      500
    );
  }

  return {
    videoId: uploadedData.id,
    watchUrl: `https://www.youtube.com/watch?v=${uploadedData.id}`,
    studioUrl: `https://studio.youtube.com/video/${uploadedData.id}/edit`,
    title: bodyPayload.snippet.title,
    privacyStatus: metadata.privacyStatus,
  };
}
