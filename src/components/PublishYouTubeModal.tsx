import React, {useEffect, useRef, useState} from 'react';
import {User} from 'firebase/auth';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Film,
  LogOut,
  RefreshCw,
  Upload,
  X,
} from 'lucide-react';
import {
  clearYouTubeToken,
  fetchMyYouTubeChannel,
  formatYouTubeAuthError,
  getYouTubeAccessToken,
  initYouTubeAuth,
  signInForYouTube,
  signOutYouTube,
  uploadVideoToYouTube,
  YouTubeApiError,
  YouTubeChannelInfo,
  YouTubePrivacyStatus,
  YouTubeUploadResult,
} from '../utils/youtubeAuth';
import {
  VIDEO_RESOLUTION_GROUPS,
  VIDEO_RESOLUTION_PRESETS,
  VideoResolutionId,
} from '../utils/exportFormats';

export interface RenderedVideoArtifact {
  blob: Blob;
  mimeType: string;
  extension: 'mp4' | 'webm';
}

export interface PublishYouTubeModalProps {
  open: boolean;
  defaultTitle: string;
  hasAnimationFrames: boolean;
  animationFrameCount: number;
  videoResolution?: VideoResolutionId;
  customVideoResolution?: {width: number; height: number} | null;
  onChangeVideoResolution?: (res: VideoResolutionId) => void;
  onRenderVideo: (
    format: 'mp4' | 'webm',
    onStatus: (pct: number, stage: string) => void
  ) => Promise<RenderedVideoArtifact | null>;
  onClose: () => void;
}

type VideoSourceMode = 'render' | 'file';

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export const PublishYouTubeModal: React.FC<PublishYouTubeModalProps> = ({
  open,
  defaultTitle,
  hasAnimationFrames,
  animationFrameCount,
  videoResolution = '1280x720',
  customVideoResolution = null,
  onChangeVideoResolution,
  onRenderVideo,
  onClose,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [isSigningIn, setIsSigningIn] = useState(false);

  const [channel, setChannel] = useState<YouTubeChannelInfo | null>(null);
  const [isLoadingChannel, setIsLoadingChannel] = useState(false);
  const [channelError, setChannelError] = useState<string | null>(null);

  const [sourceMode, setSourceMode] = useState<VideoSourceMode>('render');
  const [renderFormat, setRenderFormat] = useState<'mp4' | 'webm'>('mp4');
  const [localFile, setLocalFile] = useState<File | null>(null);

  const [title, setTitle] = useState<string>(defaultTitle);
  const [description, setDescription] = useState<string>(
    'Drawn with wax crayons in Crayon 64 Studio.'
  );
  const [tagsInput, setTagsInput] = useState<string>(
    'crayon art, drawing timelapse, crayon 64 studio'
  );
  const [privacyStatus, setPrivacyStatus] =
    useState<YouTubePrivacyStatus>('unlisted');
  const [madeForKids, setMadeForKids] = useState<boolean>(false);

  const [preparedArtifact, setPreparedArtifact] =
    useState<RenderedVideoArtifact | null>(null);
  const [confirming, setConfirming] = useState(false);

  const [busyStage, setBusyStage] = useState<string | null>(null);
  const [busyPct, setBusyPct] = useState<number>(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<YouTubeUploadResult | null>(null);
  const [copied, setCopied] = useState(false);

  const isBusy = Boolean(busyStage);

  // Sync default title whenever modal opens freshly
  useEffect(() => {
    if (open && !result && !isBusy) {
      setTitle((curr) => (curr.trim() ? curr : defaultTitle));
      setErrorMsg(null);
      setConfirming(false);
    }
  }, [open, defaultTitle, result, isBusy]);

  useEffect(() => {
    const unsub = initYouTubeAuth(
      (signedInUser, token) => {
        setUser(signedInUser);
        setAccessToken(token);
        setIsCheckingAuth(false);
      },
      () => {
        setUser(null);
        setAccessToken(null);
        setChannel(null);
        setIsCheckingAuth(false);
      }
    );
    return unsub;
  }, []);

  // Load real YouTube channel details when modal opens & user has token
  useEffect(() => {
    if (!open || !accessToken) return;
    let cancelled = false;
    setIsLoadingChannel(true);
    setChannelError(null);
    fetchMyYouTubeChannel(accessToken)
      .then((info) => {
        if (!cancelled) {
          setChannel(info);
        }
      })
      .catch((err) => {
        if (cancelled) return;
        if (err instanceof YouTubeApiError && err.status === 401) {
          clearYouTubeToken();
          setAccessToken(null);
          setChannel(null);
          setErrorMsg(err.message);
        } else {
          setChannelError(
            err instanceof Error
              ? err.message
              : 'Unable to load your YouTube channel.'
          );
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoadingChannel(false);
      });
    return () => {
      cancelled = true;
    };
  }, [open, accessToken]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isBusy) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, isBusy, onClose]);

  if (!open) return null;

  const handleSignIn = async () => {
    setIsSigningIn(true);
    setErrorMsg(null);
    setChannelError(null);
    try {
      const authRes = await signInForYouTube();
      setUser(authRes.user);
      setAccessToken(authRes.accessToken);
    } catch (err) {
      setErrorMsg(formatYouTubeAuthError(err));
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    await signOutYouTube();
    setUser(null);
    setAccessToken(null);
    setChannel(null);
    setChannelError(null);
    setConfirming(false);
    setPreparedArtifact(null);
  };

  const handlePrepareReview = async () => {
    setErrorMsg(null);
    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setErrorMsg('Please enter a video title before publishing.');
      return;
    }

    if (sourceMode === 'file') {
      if (!localFile) {
        setErrorMsg('Please choose a video file to upload.');
        return;
      }
      const ext = localFile.name.toLowerCase().endsWith('.webm') ? 'webm' : 'mp4';
      setPreparedArtifact({
        blob: localFile,
        mimeType: localFile.type || (ext === 'webm' ? 'video/webm' : 'video/mp4'),
        extension: ext,
      });
      setConfirming(true);
      return;
    }

    // Render video from current canvas / flipbook
    setBusyStage(`Rendering ${renderFormat.toUpperCase()} video...`);
    setBusyPct(5);
    try {
      const rendered = await onRenderVideo(renderFormat, (pct, stage) => {
        setBusyPct(pct);
        setBusyStage(stage);
      });
      if (!rendered) {
        setErrorMsg('Could not render video from the current canvas.');
        return;
      }
      setPreparedArtifact(rendered);
      setConfirming(true);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Video rendering failed.'
      );
    } finally {
      setBusyStage(null);
      setBusyPct(0);
    }
  };

  const handleConfirmUpload = async () => {
    const token = accessToken ?? getYouTubeAccessToken();
    if (!token || !preparedArtifact) {
      setErrorMsg('Please sign in with Google first.');
      setConfirming(false);
      return;
    }

    setErrorMsg(null);
    setBusyStage('Connecting to YouTube...');
    setBusyPct(2);

    try {
      const tags = tagsInput
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);

      const uploadRes = await uploadVideoToYouTube({
        accessToken: token,
        videoBlob: preparedArtifact.blob,
        metadata: {
          title: title.trim(),
          description,
          tags,
          privacyStatus,
          selfDeclaredMadeForKids: madeForKids,
        },
        onProgress: (pct) => {
          setBusyPct(pct);
          setBusyStage(
            pct >= 100
              ? 'Finalizing on YouTube...'
              : `Uploading to YouTube (${pct}%)...`
          );
        },
      });
      setResult(uploadRes);
      setConfirming(false);
      setPreparedArtifact(null);
    } catch (err) {
      if (err instanceof YouTubeApiError && err.status === 401) {
        setAccessToken(null);
        setChannel(null);
      }
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Failed to publish video to YouTube.'
      );
      setConfirming(false);
    } finally {
      setBusyStage(null);
      setBusyPct(0);
    }
  };

  const handleCopyLink = () => {
    if (!result) return;
    void navigator.clipboard?.writeText(result.watchUrl).then(() => {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    });
  };

  const needsAuth = !accessToken;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="publish-yt-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-[2px]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !isBusy) onClose();
      }}
    >
      <div className="w-full max-w-xl rounded-2xl bg-[#FCF9F2] border border-[#D4C9B4] shadow-[0_24px_48px_-12px_rgba(20,16,10,0.42)] overflow-hidden flex flex-col max-h-[90vh] text-[#1F1B16]">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-5 py-3.5 border-b border-[#EAE1D0] bg-[#F5F0E6]">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-[#CC0000] text-white flex items-center justify-center shrink-0">
              <Upload className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h2
                id="publish-yt-title"
                className="font-display text-base font-bold text-[#1F1B16] truncate"
              >
                Publish to YouTube
              </h2>
              <p className="text-[11px] text-[#6B5F4E] truncate">
                Render your crayon drawing time-lapse or upload a saved video directly to YouTube
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={isBusy}
            onClick={onClose}
            aria-label="Close Publish to YouTube dialog"
            className="p-1.5 rounded-lg text-[#5C5141] hover:text-[#1F1B16] hover:bg-[#E7DFCE] disabled:opacity-40 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 overflow-y-auto space-y-4">
          {errorMsg && (
            <div
              role="alert"
              className="flex items-start gap-2.5 p-3 rounded-xl border border-[#DC2626]/35 bg-[#FEE2E2]/60 text-xs text-[#991B1B]"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <div className="flex-1">{errorMsg}</div>
            </div>
          )}

          {isCheckingAuth ? (
            <div className="py-10 flex flex-col items-center justify-center gap-2 text-xs text-[#6B5F4E]">
              <RefreshCw className="w-5 h-5 animate-spin text-[#007A33]" />
              <span>Checking Google sign-in status...</span>
            </div>
          ) : needsAuth ? (
            /* Signed-out Connect Screen */
            <div className="py-6 px-4 text-center space-y-4">
              <div className="mx-auto w-12 h-12 rounded-xl bg-[#CC0000]/12 text-[#CC0000] flex items-center justify-center">
                <Film className="w-6 h-6" />
              </div>
              <div className="space-y-1.5 max-w-sm mx-auto">
                <h3 className="text-sm font-bold text-[#1F1B16]">
                  Connect your YouTube account
                </h3>
                <p className="text-xs leading-relaxed text-[#5C5141]">
                  Sign in with Google to view your YouTube channel and publish
                  your Crayon 64 Studio videos directly from your browser.
                </p>
              </div>

              <div className="pt-1 flex justify-center">
                <button
                  type="button"
                  disabled={isSigningIn}
                  onClick={() => void handleSignIn()}
                  className="inline-flex items-center gap-3 px-4 py-2.5 rounded-md border border-[#747775]/45 bg-white hover:bg-[#F8F9FA] text-[#1F1F1F] text-sm font-medium shadow-xs disabled:opacity-60 transition-colors cursor-pointer"
                >
                  <svg
                    viewBox="0 0 48 48"
                    className="w-4 h-4 shrink-0"
                    aria-hidden="true"
                  >
                    <path
                      fill="#EA4335"
                      d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
                    />
                    <path
                      fill="#4285F4"
                      d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
                    />
                    <path
                      fill="#34A853"
                      d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
                    />
                  </svg>
                  <span>
                    {isSigningIn ? 'Signing in...' : 'Sign in with Google'}
                  </span>
                </button>
              </div>
              <p className="text-[11px] text-[#6B5F4E]">
                You will always confirm before any video is uploaded.
              </p>
            </div>
          ) : result ? (
            /* Success Screen */
            <div className="py-5 px-2 text-center space-y-4">
              <div className="mx-auto w-12 h-12 rounded-full bg-[#007A33]/12 text-[#007A33] flex items-center justify-center">
                <CheckCircle2 className="w-7 h-7" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-bold text-[#1F1B16]">
                  Published to YouTube
                </h3>
                <p className="text-xs text-[#5C5141]">
                  {result.title} · Visibility: {result.privacyStatus}
                </p>
              </div>

              <div className="p-3 rounded-xl bg-[#EFE8D8] border border-[#D4C9B4] flex items-center justify-between gap-2 text-left">
                <span className="text-xs font-mono text-[#1F1B16] truncate">
                  {result.watchUrl}
                </span>
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold bg-white border border-[#D4C9B4] text-[#2E271E] hover:bg-[#FAF6EC] shrink-0 cursor-pointer"
                >
                  {copied ? (
                    <Check className="w-3.5 h-3.5 text-[#007A33]" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  <span>{copied ? 'Copied' : 'Copy'}</span>
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                <a
                  href={result.watchUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold text-white bg-[#CC0000] hover:bg-[#A60000] transition-colors"
                >
                  <span>Watch on YouTube</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
                <a
                  href={result.studioUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold text-[#2E271E] bg-[#EAE2D3] hover:bg-[#DFD5C2] transition-colors"
                >
                  <span>Edit in YouTube Studio</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
              <p className="text-[11px] text-[#6B5F4E]">
                YouTube may take a moment to finish processing HD playback.
              </p>
            </div>
          ) : (
            /* Authenticated Publish Form or Confirmation */
            <>
              {/* Connected Channel Row */}
              <div className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[#F5F0E6] border border-[#E2D9C7]">
                <div className="flex items-center gap-2.5 min-w-0">
                  {channel?.thumbnailUrl ? (
                    <img
                      src={channel.thumbnailUrl}
                      alt={channel.title}
                      referrerPolicy="no-referrer"
                      className="w-9 h-9 rounded-full object-cover border border-[#D4C9B4] shrink-0"
                    />
                  ) : (
                    <div className="w-9 h-9 rounded-full bg-[#EAE2D3] text-[#4A4033] flex items-center justify-center text-xs font-bold shrink-0">
                      {(user?.displayName || user?.email || 'Y')
                        .slice(0, 1)
                        .toUpperCase()}
                    </div>
                  )}
                  <div className="min-w-0">
                    {isLoadingChannel ? (
                      <div className="text-xs text-[#6B5F4E]">
                        Loading YouTube channel...
                      </div>
                    ) : channel ? (
                      <>
                        <div className="text-xs font-bold text-[#1F1B16] truncate">
                          {channel.title}
                        </div>
                        <div className="text-[11px] text-[#6B5F4E] truncate">
                          {channel.customUrl ?? user?.email ?? 'Connected'}
                        </div>
                      </>
                    ) : channelError ? (
                      <div className="space-y-1">
                        <div className="text-xs text-[#991B1B] leading-snug">
                          {channelError}
                        </div>
                        <button
                          type="button"
                          disabled={isSigningIn || isBusy}
                          onClick={() => void handleSignIn()}
                          className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#CC0000] hover:underline cursor-pointer"
                        >
                          <RefreshCw className="w-3 h-3" />
                          <span>Reconnect YouTube account</span>
                        </button>
                      </div>
                    ) : (
                      <>
                        <div className="text-xs font-semibold text-[#1F1B16] truncate">
                          {user?.displayName ?? user?.email ?? 'Google Account'}
                        </div>
                        <div className="text-[11px] text-[#6B5F4E]">
                          No YouTube channel found on this account yet
                        </div>
                      </>
                    )}
                  </div>
                </div>
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => void handleSignOut()}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold text-[#4A4033] bg-[#EAE2D3] hover:bg-[#DFD5C2] disabled:opacity-40 transition-colors cursor-pointer shrink-0 whitespace-nowrap"
                >
                  <LogOut className="w-3 h-3" />
                  <span>Sign Out</span>
                </button>
              </div>

              {confirming && preparedArtifact ? (
                /* Explicit Confirmation Screen */
                <div className="rounded-xl border border-[#D4C9B4] bg-[#FAF6EC] p-4 space-y-3">
                  <h3 className="text-sm font-bold text-[#1F1B16]">
                    Confirm upload to YouTube
                  </h3>
                  <p className="text-xs text-[#4A4033] leading-relaxed">
                    You are about to publish this video to{' '}
                    <strong>
                      {channel?.title ?? user?.email ?? 'your YouTube channel'}
                    </strong>
                    . Please double-check the details below before proceeding.
                  </p>
                  <dl className="divide-y divide-[#EAE1D0] border border-[#E2D9C7] rounded-lg bg-white text-xs">
                    <div className="px-3 py-2 flex justify-between gap-3">
                      <dt className="text-[#6B5F4E]">Title</dt>
                      <dd className="font-semibold text-[#1F1B16] truncate">
                        {title.trim()}
                      </dd>
                    </div>
                    <div className="px-3 py-2 flex justify-between gap-3">
                      <dt className="text-[#6B5F4E]">Visibility</dt>
                      <dd className="font-semibold text-[#1F1B16] capitalize">
                        {privacyStatus}
                      </dd>
                    </div>
                    <div className="px-3 py-2 flex justify-between gap-3">
                      <dt className="text-[#6B5F4E]">Video File</dt>
                      <dd className="font-mono text-[#1F1B16] tabular-nums">
                        {preparedArtifact.extension.toUpperCase()}
                        {sourceMode === 'render'
                          ? customVideoResolution
                            ? ` · ${customVideoResolution.width}×${customVideoResolution.height}`
                            : VIDEO_RESOLUTION_PRESETS[videoResolution]
                              ? ` · ${VIDEO_RESOLUTION_PRESETS[videoResolution].width}×${VIDEO_RESOLUTION_PRESETS[videoResolution].height}`
                              : ''
                          : ''}{' '}
                        · {formatFileSize(preparedArtifact.blob.size)}
                      </dd>
                    </div>
                    <div className="px-3 py-2 flex justify-between gap-3">
                      <dt className="text-[#6B5F4E]">Audience</dt>
                      <dd className="text-[#1F1B16]">
                        {madeForKids ? 'Made for kids' : 'Not made for kids'}
                      </dd>
                    </div>
                  </dl>
                </div>
              ) : (
                /* Video Source & Metadata Form */
                <div className="space-y-4">
                  {/* Source Picker */}
                  <div>
                    <span className="block text-xs font-semibold text-[#3D352A] mb-1.5">
                      Video Source
                    </span>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => setSourceMode('render')}
                        className={`p-2.5 rounded-xl border text-left transition-colors cursor-pointer ${
                          sourceMode === 'render'
                            ? 'bg-[#007A33]/10 border-[#007A33] text-[#005E27]'
                            : 'bg-white border-[#DDD3BE] text-[#4A4033] hover:bg-[#F5F0E6]'
                        }`}
                      >
                        <div className="text-xs font-bold">
                          Current Canvas Video
                        </div>
                        <div className="text-[11px] opacity-80">
                          {hasAnimationFrames
                            ? `Flipbook (${animationFrameCount} cels)`
                            : 'Stroke time-lapse'}
                        </div>
                      </button>

                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => setSourceMode('file')}
                        className={`p-2.5 rounded-xl border text-left transition-colors cursor-pointer ${
                          sourceMode === 'file'
                            ? 'bg-[#007A33]/10 border-[#007A33] text-[#005E27]'
                            : 'bg-white border-[#DDD3BE] text-[#4A4033] hover:bg-[#F5F0E6]'
                        }`}
                      >
                        <div className="text-xs font-bold">
                          Choose Saved Video
                        </div>
                        <div className="text-[11px] opacity-80">
                          Upload an MP4, WebM, or MOV
                        </div>
                      </button>
                    </div>

                    {sourceMode === 'render' ? (
                      <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="text-[11px] font-medium text-[#6B5F4E]">
                            Format:
                          </span>
                          {(['mp4', 'webm'] as const).map((fmt) => (
                            <button
                              key={fmt}
                              type="button"
                              disabled={isBusy}
                              onClick={() => setRenderFormat(fmt)}
                              className={`px-2.5 py-1 rounded-md border text-[11px] font-mono font-semibold cursor-pointer transition-colors ${
                                renderFormat === fmt
                                  ? 'bg-[#007A33] text-white border-[#007A33]'
                                  : 'bg-white border-[#D4C9B4] text-[#4A4033] hover:bg-[#EFE8D8]'
                              }`}
                            >
                              .{fmt}
                            </button>
                          ))}
                        </div>
                        {onChangeVideoResolution && (
                          <label className="flex items-center gap-1.5 min-w-0">
                            <span className="text-[11px] font-medium text-[#6B5F4E] shrink-0">
                              Resolution:
                            </span>
                            <select
                              disabled={isBusy}
                              value={customVideoResolution ? '__custom__' : videoResolution}
                              onChange={(e) => {
                                if (e.target.value === '__custom__') return;
                                onChangeVideoResolution(
                                  e.target.value as VideoResolutionId
                                );
                              }}
                              aria-label="YouTube video resolution"
                              className="px-2 py-1 rounded-md border border-[#D4C9B4] bg-white text-[11px] font-medium text-[#1F1B16] focus:outline-none focus:ring-2 focus:ring-[#007A33] cursor-pointer"
                            >
                              {customVideoResolution && (
                                <option value="__custom__">
                                  {customVideoResolution.width}×{customVideoResolution.height} (Custom)
                                </option>
                              )}
                              {VIDEO_RESOLUTION_GROUPS.map((group) => (
                                <optgroup key={group.id} label={group.label}>
                                  {group.ids.map((id) => {
                                    const preset = VIDEO_RESOLUTION_PRESETS[id];
                                    return (
                                      <option key={id} value={id}>
                                        {preset.width}×{preset.height} ({preset.tag})
                                      </option>
                                    );
                                  })}
                                </optgroup>
                              ))}
                            </select>
                          </label>
                        )}
                      </div>
                    ) : (
                      <div className="mt-2 flex items-center justify-between gap-2 p-2.5 rounded-lg border border-[#D4C9B4] bg-white">
                        <input
                          ref={fileInputRef}
                          type="file"
                          accept="video/*"
                          onChange={(e) =>
                            setLocalFile(e.target.files?.[0] ?? null)
                          }
                          className="hidden"
                        />
                        <span className="text-xs text-[#4A4033] truncate">
                          {localFile
                            ? `${localFile.name} (${formatFileSize(localFile.size)})`
                            : 'No video selected'}
                        </span>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => fileInputRef.current?.click()}
                          className="px-3 py-1 rounded-md text-xs font-semibold bg-[#EAE2D3] hover:bg-[#DFD5C2] text-[#2E271E] cursor-pointer shrink-0 whitespace-nowrap"
                        >
                          Browse
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Metadata */}
                  <div className="space-y-3 pt-2 border-t border-[#EAE1D0]">
                    <label className="block space-y-1">
                      <span className="text-xs font-semibold text-[#3D352A]">
                        Title
                      </span>
                      <input
                        type="text"
                        maxLength={100}
                        disabled={isBusy}
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="My Crayon 64 Studio Drawing"
                        className="w-full px-3 py-1.5 rounded-lg bg-white border border-[#D4C9B4] text-xs text-[#1F1B16] focus:outline-none focus:ring-2 focus:ring-[#007A33]"
                      />
                    </label>

                    <label className="block space-y-1">
                      <span className="text-xs font-semibold text-[#3D352A]">
                        Description
                      </span>
                      <textarea
                        rows={2}
                        maxLength={5000}
                        disabled={isBusy}
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        className="w-full px-3 py-1.5 rounded-lg bg-white border border-[#D4C9B4] text-xs text-[#1F1B16] focus:outline-none focus:ring-2 focus:ring-[#007A33] resize-none"
                      />
                    </label>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <label className="block space-y-1">
                        <span className="text-xs font-semibold text-[#3D352A]">
                          Tags (comma-separated)
                        </span>
                        <input
                          type="text"
                          disabled={isBusy}
                          value={tagsInput}
                          onChange={(e) => setTagsInput(e.target.value)}
                          className="w-full px-3 py-1.5 rounded-lg bg-white border border-[#D4C9B4] text-xs text-[#1F1B16] focus:outline-none focus:ring-2 focus:ring-[#007A33]"
                        />
                      </label>

                      <label className="block space-y-1">
                        <span className="text-xs font-semibold text-[#3D352A]">
                          Visibility
                        </span>
                        <select
                          disabled={isBusy}
                          value={privacyStatus}
                          onChange={(e) =>
                            setPrivacyStatus(
                              e.target.value as YouTubePrivacyStatus
                            )
                          }
                          className="w-full px-3 py-1.5 rounded-lg bg-white border border-[#D4C9B4] text-xs text-[#1F1B16] focus:outline-none focus:ring-2 focus:ring-[#007A33]"
                        >
                          <option value="unlisted">Unlisted (link only)</option>
                          <option value="private">Private (only you)</option>
                          <option value="public">Public (everyone)</option>
                        </select>
                      </label>
                    </div>

                    <label className="flex items-center gap-2 text-xs text-[#3D352A] cursor-pointer select-none">
                      <input
                        type="checkbox"
                        disabled={isBusy}
                        checked={madeForKids}
                        onChange={(e) => setMadeForKids(e.target.checked)}
                        className="w-4 h-4 rounded accent-[#007A33] cursor-pointer"
                      />
                      <span>This video is made for kids</span>
                    </label>
                  </div>
                </div>
              )}

              {/* Progress Bar */}
              {isBusy && (
                <div className="p-3 rounded-xl bg-[#EFE8D8] border border-[#D4C9B4]">
                  <div className="flex items-center justify-between text-xs font-semibold text-[#1F1B16] mb-1.5">
                    <span className="truncate pr-2">{busyStage}</span>
                    <span className="font-mono tabular-nums shrink-0">
                      {busyPct}%
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-[#DED4BE] overflow-hidden">
                    <div
                      className="h-full bg-[#CC0000] transition-all duration-150"
                      style={{width: `${busyPct}%`}}
                    />
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3 border-t border-[#EAE1D0] bg-[#F5F0E6] flex items-center justify-end gap-2">
          {confirming ? (
            <>
              <button
                type="button"
                disabled={isBusy}
                onClick={() => setConfirming(false)}
                className="px-3.5 py-1.5 rounded-lg text-xs font-semibold text-[#332B21] bg-[#EAE2D3] hover:bg-[#DFD5C2] disabled:opacity-40 transition-colors cursor-pointer whitespace-nowrap"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isBusy}
                onClick={() => void handleConfirmUpload()}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-semibold text-white bg-[#CC0000] hover:bg-[#A60000] disabled:opacity-50 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>
                  {isBusy ? `Uploading ${busyPct}%` : 'Confirm & Upload'}
                </span>
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                disabled={isBusy}
                onClick={onClose}
                className="px-3.5 py-1.5 rounded-lg text-xs font-semibold text-[#332B21] bg-[#EAE2D3] hover:bg-[#DFD5C2] disabled:opacity-40 transition-colors cursor-pointer whitespace-nowrap"
              >
                {result ? 'Done' : 'Cancel'}
              </button>
              {!needsAuth && !result && (
                <button
                  type="button"
                  disabled={isBusy || isCheckingAuth}
                  onClick={() => void handlePrepareReview()}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-semibold text-white bg-[#CC0000] hover:bg-[#A60000] disabled:opacity-50 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>
                    {isBusy
                      ? `Preparing ${busyPct}%`
                      : 'Review & Publish'}
                  </span>
                </button>
              )}
              {result && (
                <button
                  type="button"
                  onClick={() => {
                    setResult(null);
                    setErrorMsg(null);
                  }}
                  className="px-3.5 py-1.5 rounded-lg text-xs font-semibold text-white bg-[#007A33] hover:bg-[#006329] transition-colors cursor-pointer whitespace-nowrap"
                >
                  Publish Another
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
