import React, {useCallback, useEffect, useRef, useState} from 'react';
import type {User} from 'firebase/auth';
import {
  Bookmark,
  Check,
  Cloud,
  CloudDownload,
  CloudUpload,
  Download,
  FolderOpen,
  HardDrive,
  Loader2,
  LogOut,
  RefreshCw,
  RotateCcw,
  Save,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  parseFriendlyFirestoreError,
  signInForSettingsSync,
  signOutSettingsSync,
  subscribeSettingsAuth,
} from '../utils/firebase';
import {
  deleteSettingsProfile,
  listSettingsProfiles,
  saveSettingsProfile,
} from '../utils/settingsCloudService';
import {
  clearQuickLocalSnapshot,
  downloadSettingsJsonFile,
  getQuickLocalSnapshotMeta,
  loadQuickLocalSnapshot,
  parseSettingsJsonFile,
  saveQuickLocalSnapshot,
  summarizeSettingsBundle,
  type SavedSettingsProfile,
  type StudioSettingsBundle,
} from '../utils/studioSettingsBundle';

export interface SettingsProfilesModalProps {
  open: boolean;
  onClose: () => void;
  getCurrentBundle: () => StudioSettingsBundle;
  onApplyBundle: (bundle: StudioSettingsBundle, label: string) => void;
  onResetAllDefaults: () => void;
}

type ActiveTab = 'cloud' | 'local';

type StatusNotice = {
  kind: 'success' | 'error';
  message: string;
} | null;

function formatRelativeDate(ms: number): string {
  try {
    return new Date(ms).toLocaleString(undefined, {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}

export const SettingsProfilesModal: React.FC<SettingsProfilesModalProps> = ({
  open,
  onClose,
  getCurrentBundle,
  onApplyBundle,
  onResetAllDefaults,
}) => {
  const [activeTab, setActiveTab] = useState<ActiveTab>('cloud');
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);

  const [profiles, setProfiles] = useState<SavedSettingsProfile[]>([]);
  const [loadingProfiles, setLoadingProfiles] = useState(false);
  const [savingNew, setSavingNew] = useState(false);
  const [busyProfileId, setBusyProfileId] = useState<string | null>(null);

  const [profileName, setProfileName] = useState('');
  const [profileDescription, setProfileDescription] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [confirmOverwriteId, setConfirmOverwriteId] = useState<string | null>(null);

  const [exportFileName, setExportFileName] = useState('My Crayon 64 Setup');
  const [quickMeta, setQuickMeta] = useState<{savedAtMs: number; name: string} | null>(
    null
  );
  const [confirmResetAll, setConfirmResetAll] = useState(false);
  const [notice, setNotice] = useState<StatusNotice>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const showNotice = useCallback((kind: 'success' | 'error', message: string) => {
    setNotice({kind, message});
  }, []);

  useEffect(() => {
    const unsub = subscribeSettingsAuth((nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  const refreshProfiles = useCallback(
    async (uid: string) => {
      setLoadingProfiles(true);
      try {
        const list = await listSettingsProfiles(uid);
        setProfiles(list);
      } catch (err) {
        showNotice('error', parseFriendlyFirestoreError(err));
      } finally {
        setLoadingProfiles(false);
      }
    },
    [showNotice]
  );

  useEffect(() => {
    if (!open) return;
    setNotice(null);
    setConfirmDeleteId(null);
    setConfirmOverwriteId(null);
    setConfirmResetAll(false);
    setQuickMeta(getQuickLocalSnapshotMeta());
    if (user?.uid) {
      void refreshProfiles(user.uid);
    } else {
      setProfiles([]);
    }
  }, [open, user?.uid, refreshProfiles]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const currentBundleSummary = summarizeSettingsBundle(getCurrentBundle());

  const handleSignIn = async () => {
    setAuthBusy(true);
    setNotice(null);
    try {
      const signedIn = await signInForSettingsSync();
      showNotice('success', `Signed in as ${signedIn.email ?? signedIn.displayName ?? 'Google user'}.`);
    } catch (err) {
      showNotice(
        'error',
        err instanceof Error ? err.message : 'Google sign-in failed.'
      );
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSignOut = async () => {
    setAuthBusy(true);
    setNotice(null);
    try {
      await signOutSettingsSync();
      setProfiles([]);
      showNotice('success', 'Signed out of cloud settings sync.');
    } catch (err) {
      showNotice(
        'error',
        err instanceof Error ? err.message : 'Could not sign out right now.'
      );
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSaveNewProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.uid) return;
    const trimmed = profileName.trim();
    if (!trimmed) {
      showNotice('error', 'Please enter a name for your settings profile.');
      return;
    }
    setSavingNew(true);
    setNotice(null);
    try {
      const created = await saveSettingsProfile({
        userId: user.uid,
        name: trimmed,
        description: profileDescription.trim(),
        bundle: getCurrentBundle(),
      });
      setProfiles((prev) => [created, ...prev]);
      setProfileName('');
      setProfileDescription('');
      showNotice('success', `Saved "${created.name}" to your cloud profiles.`);
    } catch (err) {
      showNotice('error', parseFriendlyFirestoreError(err));
    } finally {
      setSavingNew(false);
    }
  };

  const handleOverwriteProfile = async (target: SavedSettingsProfile) => {
    if (!user?.uid) return;
    setBusyProfileId(target.id);
    setConfirmOverwriteId(null);
    setNotice(null);
    try {
      const updated = await saveSettingsProfile({
        userId: user.uid,
        profileId: target.id,
        name: target.name,
        description: target.description,
        bundle: getCurrentBundle(),
      });
      setProfiles((prev) =>
        [updated, ...prev.filter((p) => p.id !== target.id)].sort(
          (a, b) => b.updatedAtMs - a.updatedAtMs
        )
      );
      showNotice('success', `Updated "${target.name}" with your current settings.`);
    } catch (err) {
      showNotice('error', parseFriendlyFirestoreError(err));
    } finally {
      setBusyProfileId(null);
    }
  };

  const handleDeleteProfile = async (target: SavedSettingsProfile) => {
    if (!user?.uid) return;
    setBusyProfileId(target.id);
    setConfirmDeleteId(null);
    setNotice(null);
    try {
      await deleteSettingsProfile(user.uid, target.id);
      setProfiles((prev) => prev.filter((p) => p.id !== target.id));
      showNotice('success', `Deleted "${target.name}".`);
    } catch (err) {
      showNotice('error', parseFriendlyFirestoreError(err));
    } finally {
      setBusyProfileId(null);
    }
  };

  const handleLoadCloudProfile = (target: SavedSettingsProfile) => {
    onApplyBundle(target.settings, target.name);
    showNotice('success', `Loaded "${target.name}".`);
  };

  const handleExportJson = () => {
    try {
      downloadSettingsJsonFile(getCurrentBundle(), exportFileName);
      showNotice('success', 'Downloaded your settings file (.json).');
    } catch {
      showNotice('error', 'Could not create the settings download file.');
    }
  };

  const handleImportFileChange = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setNotice(null);
    try {
      const imported = await parseSettingsJsonFile(file, getCurrentBundle());
      onApplyBundle(imported.settings, imported.name);
      showNotice('success', `Loaded settings from "${imported.name}".`);
    } catch (err) {
      showNotice(
        'error',
        err instanceof Error ? err.message : 'Could not load that settings file.'
      );
    }
  };

  const handleQuickSave = () => {
    try {
      const snap = saveQuickLocalSnapshot(getCurrentBundle(), 'Quick Local Snapshot');
      setQuickMeta({savedAtMs: snap.savedAtMs, name: snap.name});
      showNotice('success', 'Saved quick snapshot in this browser.');
    } catch {
      showNotice('error', 'Could not save to browser storage.');
    }
  };

  const handleQuickLoad = () => {
    const snap = loadQuickLocalSnapshot(getCurrentBundle());
    if (!snap) {
      showNotice('error', 'No quick snapshot is saved in this browser yet.');
      return;
    }
    onApplyBundle(snap.settings, snap.name);
    showNotice('success', 'Loaded your quick browser snapshot.');
  };

  const handleQuickClear = () => {
    clearQuickLocalSnapshot();
    setQuickMeta(null);
    showNotice('success', 'Cleared the quick browser snapshot.');
  };

  const handleConfirmResetAll = () => {
    onResetAllDefaults();
    setConfirmResetAll(false);
    showNotice('success', 'Reset studio settings back to defaults.');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-profiles-title"
    >
      <div className="w-full max-w-2xl max-h-[90vh] flex flex-col rounded-2xl bg-[#FBF8F3] border border-[#D6CCB9] shadow-2xl overflow-hidden text-[#1F1B16]">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-[#E2D9C8] bg-[#F2EADF]">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-[#007A33] text-white flex items-center justify-center shrink-0">
              <Bookmark className="w-4.5 h-4.5" />
            </div>
            <div className="min-w-0">
              <h2
                id="settings-profiles-title"
                className="font-display text-lg font-bold tracking-tight text-[#1F1B16] truncate"
              >
                Load & Save Settings
              </h2>
              <p className="text-xs text-[#6B5F4D] truncate">
                Save studio setups to your account, download .json backups, or use a quick browser slot
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Load and Save Settings"
            className="w-8 h-8 rounded-lg flex items-center justify-center text-[#5B5041] hover:bg-[#E5DCCB] hover:text-[#1F1B16] transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4.5 h-4.5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="px-5 pt-3 pb-0 border-b border-[#E2D9C8] bg-[#FBF8F3] flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setActiveTab('cloud');
              setNotice(null);
            }}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-t-lg border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'cloud'
                ? 'border-[#007A33] text-[#007A33] bg-[#F2EADF]/60'
                : 'border-transparent text-[#6B5F4D] hover:text-[#1F1B16]'
            }`}
          >
            <Cloud className="w-3.5 h-3.5" />
            Cloud Profiles
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab('local');
              setNotice(null);
            }}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-t-lg border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'local'
                ? 'border-[#007A33] text-[#007A33] bg-[#F2EADF]/60'
                : 'border-transparent text-[#6B5F4D] hover:text-[#1F1B16]'
            }`}
          >
            <HardDrive className="w-3.5 h-3.5" />
            Local File & Quick Slot
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          {/* Status notice */}
          {notice && (
            <div
              role="status"
              className={`flex items-start justify-between gap-2 px-3 py-2.5 rounded-xl text-xs font-medium border ${
                notice.kind === 'success'
                  ? 'bg-[#E9F6EE] border-[#A7DFBA] text-[#0E5E2D]'
                  : 'bg-[#FEF2F2] border-[#FECACA] text-[#991B1B]'
              }`}
            >
              <span className="inline-flex items-center gap-1.5">
                {notice.kind === 'success' && <Check className="w-3.5 h-3.5 shrink-0" />}
                <span>{notice.message}</span>
              </span>
              <button
                type="button"
                onClick={() => setNotice(null)}
                aria-label="Dismiss message"
                className="opacity-70 hover:opacity-100 cursor-pointer shrink-0"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* Current setup summary */}
          <div className="rounded-xl bg-[#F2EADF]/70 border border-[#E2D9C8] px-3.5 py-2.5">
            <div className="text-[10.5px] font-bold uppercase tracking-wider text-[#7A6C58] mb-1.5">
              Current Studio Setup
            </div>
            <div className="flex flex-wrap gap-1.5">
              {currentBundleSummary.map((tag) => (
                <span
                  key={tag}
                  className="px-2 py-0.5 rounded-md bg-white/90 border border-[#D8CEBC] text-[11px] font-medium text-[#3D352A]"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>

          {activeTab === 'cloud' ? (
            <>
              {!authReady ? (
                <div className="flex items-center justify-center py-8 text-xs text-[#6B5F4D] gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Checking sign-in status...
                </div>
              ) : !user ? (
                <div className="rounded-xl border border-[#DED2BE] bg-white p-5 text-center space-y-3">
                  <div className="w-11 h-11 rounded-full bg-[#EAF5EE] text-[#007A33] flex items-center justify-center mx-auto">
                    <Cloud className="w-5 h-5" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-sm font-bold text-[#1F1B16]">
                      Sync your settings across devices
                    </h3>
                    <p className="text-xs text-[#6B5F4D] max-w-md mx-auto">
                      Sign in with Google to save named studio setups (paper, crayon box,
                      themes, audio, reverb, canvas, and export preferences) privately to your account.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => void handleSignIn()}
                      disabled={authBusy}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#007A33] hover:bg-[#00632A] disabled:opacity-60 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {authBusy ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <CloudUpload className="w-3.5 h-3.5" />
                      )}
                      Sign in with Google
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('local')}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#F2EADF] hover:bg-[#E5DCCB] border border-[#D6CCB9] text-[#2E271E] text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <HardDrive className="w-3.5 h-3.5" />
                      Use Local File Instead
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  {/* Signed-in bar */}
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#DED2BE] bg-white px-3.5 py-2.5">
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-[#1F1B16] truncate">
                        {user.displayName || 'Google Account'}
                      </div>
                      <div className="text-[11px] text-[#6B5F4D] truncate">
                        {user.email}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => void refreshProfiles(user.uid)}
                        disabled={loadingProfiles}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#F2EADF] hover:bg-[#E5DCCB] border border-[#D6CCB9] text-[11px] font-semibold text-[#2E271E] whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
                      >
                        <RefreshCw
                          className={`w-3.5 h-3.5 ${loadingProfiles ? 'animate-spin' : ''}`}
                        />
                        Refresh
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleSignOut()}
                        disabled={authBusy}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white hover:bg-[#FEF2F2] border border-[#D6CCB9] hover:border-[#FECACA] text-[11px] font-semibold text-[#5B5041] hover:text-[#991B1B] whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        Sign Out
                      </button>
                    </div>
                  </div>

                  {/* Save new profile form */}
                  <form
                    onSubmit={(e) => void handleSaveNewProfile(e)}
                    className="rounded-xl border border-[#DED2BE] bg-white p-3.5 space-y-2.5"
                  >
                    <div className="text-xs font-bold text-[#1F1B16] flex items-center gap-1.5">
                      <Save className="w-3.5 h-3.5 text-[#007A33]" />
                      Save Current Settings as New Profile
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <input
                        type="text"
                        maxLength={64}
                        value={profileName}
                        onChange={(e) => setProfileName(e.target.value)}
                        placeholder="Profile name (e.g. Kids Evening Setup)"
                        className="w-full px-3 py-2 rounded-lg border border-[#CFC1AB] bg-[#FBF8F3] text-xs text-[#1F1B16] placeholder:text-[#8E816E] focus:outline-none focus:ring-2 focus:ring-[#007A33]/35 focus:border-[#007A33]"
                      />
                      <input
                        type="text"
                        maxLength={160}
                        value={profileDescription}
                        onChange={(e) => setProfileDescription(e.target.value)}
                        placeholder="Optional note (e.g. Dark paper + soft reverb)"
                        className="w-full px-3 py-2 rounded-lg border border-[#CFC1AB] bg-[#FBF8F3] text-xs text-[#1F1B16] placeholder:text-[#8E816E] focus:outline-none focus:ring-2 focus:ring-[#007A33]/35 focus:border-[#007A33]"
                      />
                    </div>
                    <div className="flex justify-end">
                      <button
                        type="submit"
                        disabled={savingNew || !profileName.trim()}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#007A33] hover:bg-[#00632A] disabled:opacity-50 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        {savingNew ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <CloudUpload className="w-3.5 h-3.5" />
                        )}
                        Save New Profile
                      </button>
                    </div>
                  </form>

                  {/* Saved profiles list */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xs font-bold text-[#1F1B16]">
                        Saved Cloud Profiles ({profiles.length})
                      </h3>
                      <span className="text-[11px] text-[#7A6C58]">
                        Up to 30 most recent
                      </span>
                    </div>

                    {loadingProfiles ? (
                      <div className="rounded-xl border border-[#E2D9C8] bg-white p-6 flex items-center justify-center gap-2 text-xs text-[#6B5F4D]">
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Loading your profiles...
                      </div>
                    ) : profiles.length === 0 ? (
                      <div className="rounded-xl border border-dashed border-[#CFC1AB] bg-white/70 p-6 text-center text-xs text-[#6B5F4D]">
                        No saved cloud profiles yet. Give your current setup a name above
                        and click &ldquo;Save New Profile&rdquo;.
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {profiles.map((profile) => {
                          const isBusy = busyProfileId === profile.id;
                          const isConfirmingDelete = confirmDeleteId === profile.id;
                          const isConfirmingOverwrite = confirmOverwriteId === profile.id;
                          const tags = summarizeSettingsBundle(profile.settings);
                          return (
                            <div
                              key={profile.id}
                              className="rounded-xl border border-[#DED2BE] bg-white p-3.5 space-y-2"
                            >
                              <div className="flex flex-wrap items-start justify-between gap-2">
                                <div className="min-w-0 flex-1">
                                  <div className="flex items-center gap-2 flex-wrap">
                                    <span className="text-sm font-bold text-[#1F1B16] break-words">
                                      {profile.name}
                                    </span>
                                    <span className="text-[10.5px] text-[#7A6C58] font-medium">
                                      Updated {formatRelativeDate(profile.updatedAtMs)}
                                    </span>
                                  </div>
                                  {profile.description && (
                                    <p className="text-xs text-[#6B5F4D] mt-0.5 break-words">
                                      {profile.description}
                                    </p>
                                  )}
                                </div>

                                <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                                  <button
                                    type="button"
                                    disabled={isBusy}
                                    onClick={() => handleLoadCloudProfile(profile)}
                                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#007A33] hover:bg-[#00632A] text-white text-[11px] font-semibold whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
                                  >
                                    <CloudDownload className="w-3.5 h-3.5" />
                                    Load
                                  </button>

                                  {isConfirmingOverwrite ? (
                                    <>
                                      <button
                                        type="button"
                                        disabled={isBusy}
                                        onClick={() => void handleOverwriteProfile(profile)}
                                        className="px-2.5 py-1.5 rounded-lg bg-[#B45309] hover:bg-[#92400E] text-white text-[11px] font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                                      >
                                        Confirm
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => setConfirmOverwriteId(null)}
                                        className="px-2 py-1.5 rounded-lg bg-[#F2EADF] text-[#2E271E] text-[11px] font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                                      >
                                        Cancel
                                      </button>
                                    </>
                                  ) : (
                                    <button
                                      type="button"
                                      disabled={isBusy}
                                      onClick={() => {
                                        setConfirmDeleteId(null);
                                        setConfirmOverwriteId(profile.id);
                                      }}
                                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#F2EADF] hover:bg-[#E5DCCB] border border-[#D6CCB9] text-[#2E271E] text-[11px] font-semibold whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
                                    >
                                      {isBusy ? (
                                        <Loader2 className="w-3 h-3 animate-spin" />
                                      ) : (
                                        <Save className="w-3 h-3" />
                                      )}
                                      Overwrite
                                    </button>
                                  )}

                                  {isConfirmingDelete ? (
                                    <>
                                      <button
                                        type="button"
                                        disabled={isBusy}
                                        onClick={() => void handleDeleteProfile(profile)}
                                        className="px-2.5 py-1.5 rounded-lg bg-[#DC2626] hover:bg-[#B91C1C] text-white text-[11px] font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                                      >
                                        Delete
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => setConfirmDeleteId(null)}
                                        className="px-2 py-1.5 rounded-lg bg-[#F2EADF] text-[#2E271E] text-[11px] font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                                      >
                                        Cancel
                                      </button>
                                    </>
                                  ) : (
                                    <button
                                      type="button"
                                      disabled={isBusy}
                                      onClick={() => {
                                        setConfirmOverwriteId(null);
                                        setConfirmDeleteId(profile.id);
                                      }}
                                      aria-label={`Delete ${profile.name}`}
                                      className="inline-flex items-center justify-center p-1.5 rounded-lg bg-white hover:bg-[#FEF2F2] border border-[#D6CCB9] hover:border-[#FECACA] text-[#6B5F4D] hover:text-[#DC2626] shrink-0 cursor-pointer disabled:opacity-50"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  )}
                                </div>
                              </div>

                              <div className="flex flex-wrap gap-1.5">
                                {tags.map((tag) => (
                                  <span
                                    key={tag}
                                    className="px-2 py-0.5 rounded-md bg-[#F7F2EA] border border-[#E6DCCA] text-[10.5px] font-medium text-[#4A4033]"
                                  >
                                    {tag}
                                  </span>
                                ))}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </>
              )}
            </>
          ) : (
            <div className="space-y-3">
              {/* Export .json */}
              <div className="rounded-xl border border-[#DED2BE] bg-white p-4 space-y-2.5">
                <div className="flex items-center gap-2 text-xs font-bold text-[#1F1B16]">
                  <Download className="w-4 h-4 text-[#007A33]" />
                  Download Settings File (.json)
                </div>
                <p className="text-xs text-[#6B5F4D]">
                  Export a portable backup of all your studio settings that you can keep or share between computers.
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="text"
                    maxLength={64}
                    value={exportFileName}
                    onChange={(e) => setExportFileName(e.target.value)}
                    placeholder="Settings file name"
                    className="flex-1 min-w-[180px] px-3 py-2 rounded-lg border border-[#CFC1AB] bg-[#FBF8F3] text-xs text-[#1F1B16] focus:outline-none focus:ring-2 focus:ring-[#007A33]/35 focus:border-[#007A33]"
                  />
                  <button
                    type="button"
                    onClick={handleExportJson}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#007A33] hover:bg-[#00632A] text-white text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Download .json
                  </button>
                </div>
              </div>

              {/* Import .json */}
              <div className="rounded-xl border border-[#DED2BE] bg-white p-4 space-y-2.5">
                <div className="flex items-center gap-2 text-xs font-bold text-[#1F1B16]">
                  <Upload className="w-4 h-4 text-[#007A33]" />
                  Import Settings File (.json)
                </div>
                <p className="text-xs text-[#6B5F4D]">
                  Load a previously downloaded Crayon 64 Studio settings file. Your current drawing stays on the canvas.
                </p>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="application/json,.json"
                  onChange={(e) => void handleImportFileChange(e)}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#F2EADF] hover:bg-[#E5DCCB] border border-[#D6CCB9] text-[#2E271E] text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <FolderOpen className="w-3.5 h-3.5" />
                  Choose .json File...
                </button>
              </div>

              {/* Quick Local Snapshot */}
              <div className="rounded-xl border border-[#DED2BE] bg-white p-4 space-y-2.5">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#1F1B16]">
                    <HardDrive className="w-4 h-4 text-[#007A33]" />
                    Quick Browser Snapshot
                  </div>
                  {quickMeta ? (
                    <span className="text-[11px] font-medium text-[#6B5F4D]">
                      Saved {formatRelativeDate(quickMeta.savedAtMs)}
                    </span>
                  ) : (
                    <span className="text-[11px] font-medium text-[#8E816E]">
                      Empty slot
                    </span>
                  )}
                </div>
                <p className="text-xs text-[#6B5F4D]">
                  Keep one instant restore point saved directly in this browser—no account needed.
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleQuickSave}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#007A33] hover:bg-[#00632A] text-white text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Save className="w-3.5 h-3.5" />
                    Quick Save
                  </button>
                  <button
                    type="button"
                    disabled={!quickMeta}
                    onClick={handleQuickLoad}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#F2EADF] hover:bg-[#E5DCCB] border border-[#D6CCB9] text-[#2E271E] text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-45"
                  >
                    <FolderOpen className="w-3.5 h-3.5" />
                    Quick Load
                  </button>
                  {quickMeta && (
                    <button
                      type="button"
                      onClick={handleQuickClear}
                      className="inline-flex items-center gap-1 px-2.5 py-2 rounded-lg bg-white hover:bg-[#FEF2F2] border border-[#D6CCB9] hover:border-[#FECACA] text-[#6B5F4D] hover:text-[#DC2626] text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Clear Slot
                    </button>
                  )}
                </div>
              </div>

              {/* Reset all */}
              <div className="rounded-xl border border-[#F0CACA] bg-[#FEF7F7] p-4 space-y-2.5">
                <div className="flex items-center gap-2 text-xs font-bold text-[#991B1B]">
                  <RotateCcw className="w-4 h-4" />
                  Reset All Settings to Defaults
                </div>
                <p className="text-xs text-[#7F3434]">
                  Restores paper, crayon, theme, audio, reverb, canvas, export, screensaver, and tool preferences to studio defaults. Your artwork and saved cloud profiles are not deleted.
                </p>
                {confirmResetAll ? (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleConfirmResetAll}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#DC2626] hover:bg-[#B91C1C] text-white text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      Yes, Reset Everything
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmResetAll(false)}
                      className="px-3 py-1.5 rounded-lg bg-white border border-[#D6CCB9] text-[#2E271E] text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmResetAll(true)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white hover:bg-[#FEE2E2] border border-[#F0CACA] text-[#991B1B] text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Reset to Defaults...
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3 border-t border-[#E2D9C8] bg-[#F2EADF]/60 flex items-center justify-between gap-3">
          <span className="text-[11px] text-[#6B5F4D]">
            Profiles save preferences only—your canvas drawing is never overwritten.
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-[#1F1B16] hover:bg-[#3A3229] text-white text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
