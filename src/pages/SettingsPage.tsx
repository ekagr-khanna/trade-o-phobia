import { useState } from 'react';
import { ArrowRight, CheckCircle2, CreditCard, Loader2, LogOut, RotateCcw, Shield, Trash2 } from 'lucide-react';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { useAuth } from '../contexts/AuthContext';
import { mapAuthError } from '../lib/auth';
import type { GameSettings } from '../types/market';

interface SettingsPageProps {
  settings: GameSettings;
  cloudSynced: boolean;
  onUpdateSettings: (partial: Partial<GameSettings>) => void;
  onResetSimulation: () => void;
  onDeleteGuestData: () => void;
  onOpenAuth: () => void;
  onOpenPlans: () => void;
}

export function SettingsPage({
  settings,
  cloudSynced,
  onUpdateSettings,
  onResetSimulation,
  onDeleteGuestData,
  onOpenAuth,
  onOpenPlans,
}: SettingsPageProps) {
  const { user, profile, saveProfileUpdates, logout, deleteAccount } = useAuth();

  const [displayName, setDisplayName] = useState(profile?.displayName ?? user?.displayName ?? '');
  const [savingName, setSavingName] = useState(false);
  const [nameSaved, setNameSaved] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const handleSaveName = async () => {
    setActionError(null);
    setNameSaved(false);
    if (!displayName.trim()) {
      setActionError('Display name cannot be empty.');
      return;
    }
    setSavingName(true);
    try {
      await saveProfileUpdates({ displayName: displayName.trim() });
      setNameSaved(true);
      window.setTimeout(() => setNameSaved(false), 2600);
    } catch (err) {
      setActionError(mapAuthError(err));
    } finally {
      setSavingName(false);
    }
  };

  const handleDeleteAccount = async () => {
    setDeleting(true);
    setActionError(null);
    try {
      if (user) {
        await deleteAccount();
      } else {
        onDeleteGuestData();
      }
      setConfirmDelete(false);
    } catch (err) {
      setActionError(mapAuthError(err));
      setConfirmDelete(false);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-8 max-w-3xl animate-rise">
      <section className="space-y-1.5 pt-2">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted">
          Account & reading comfort
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-ink tracking-tight">
          Preferences & security
        </h1>
      </section>

      {actionError && (
        <div role="alert" className="p-4 rounded-2xl bg-[#FCEEEF] border border-loss/25 text-loss text-sm">
          {actionError}
        </div>
      )}

      {/* Account Profile */}
      <section className="rounded-[24px] border border-line bg-card p-6 sm:p-7 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="font-display text-xl font-semibold text-ink">Profile</h2>
            <p className="text-sm text-muted">
              {user
                ? cloudSynced
                  ? 'Synced to your private Google-linked Firebase account.'
                  : 'Signed in with Google.'
                : 'Exploring in guest mode on this device.'}
            </p>
          </div>
          {user && (
            <button
              type="button"
              onClick={() => void logout()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-surface text-ink text-xs font-semibold hover:bg-line/70 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign out
            </button>
          )}
        </div>

        {user ? (
          <div className="space-y-4">
            <div className="grid sm:grid-cols-[1fr_auto] gap-3 items-end">
              <div className="space-y-1.5">
                <label htmlFor="pref-name" className="block text-sm font-medium text-ink">
                  Display name
                </label>
                <input
                  id="pref-name"
                  type="text"
                  maxLength={80}
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-app border border-line text-sm text-ink focus:border-accent focus:outline-none"
                />
              </div>
              <button
                type="button"
                onClick={() => void handleSaveName()}
                disabled={savingName}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-accent text-white text-sm font-semibold hover:bg-accent/92 cursor-pointer disabled:opacity-60"
              >
                {savingName && <Loader2 className="w-4 h-4 animate-spin" />}
                Save name
              </button>
            </div>

            {nameSaved && (
              <p className="inline-flex items-center gap-1.5 text-xs font-medium text-gain">
                <CheckCircle2 className="w-4 h-4" />
                Display name updated.
              </p>
            )}

            <div className="pt-4 border-t border-line flex flex-wrap items-center justify-between gap-4 text-sm">
              <div>
                <p className="font-medium text-ink">{user.email}</p>
                <p className="text-xs text-muted mt-0.5">
                  Sign-in method: Google · Verified account
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-2xl bg-accent-soft/60 border border-accent/20">
            <p className="text-sm text-ink/85">
              Sign in with Google to save your virtual portfolio, scenarios, and Academy progress
              across devices.
            </p>
            <button
              type="button"
              onClick={onOpenAuth}
              className="px-4 py-2 rounded-full bg-accent text-white text-xs font-semibold hover:bg-accent/92 cursor-pointer"
            >
              Sign in with Google
            </button>
          </div>
        )}
      </section>

      {/* Subscription / Call-to-subscribe shortcut */}
      <section className="rounded-[24px] border border-line bg-card p-6 sm:p-7 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-accent">
            <CreditCard className="w-3.5 h-3.5" />
            Subscription
          </div>
          <h2 className="font-display text-xl font-semibold text-ink">
            ₹49 Subscription
          </h2>
          <p className="text-sm text-muted">
            Call or message the SOUEL team directly—no payment details are collected online.
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenPlans}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-surface text-ink text-sm font-semibold hover:bg-line/70 transition-colors cursor-pointer"
        >
          Subscribe (₹49)
          <ArrowRight className="w-4 h-4" />
        </button>
      </section>

      {/* Long-Session Comfort Settings */}
      <section className="rounded-[24px] border border-line bg-card p-6 sm:p-7 space-y-5">
        <h2 className="font-display text-xl font-semibold text-ink">Reading & comfort</h2>

        <div className="space-y-4">
          <ToggleRow
            label="Reduced motion"
            description="Minimize subtle fade and hover transitions during longer sessions."
            checked={settings.reducedMotion}
            onChange={(val) => onUpdateSettings({ reducedMotion: val })}
          />
          <ToggleRow
            label="Interface sound cues"
            description="Play gentle audio feedback when advancing rounds or completing lessons."
            checked={settings.soundEnabled}
            onChange={(val) => onUpdateSettings({ soundEnabled: val })}
          />

          <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-line">
            <div>
              <p className="text-sm font-semibold text-ink">Text size</p>
              <p className="text-xs text-muted">Adjust reading scale across lessons and profiles.</p>
            </div>
            <div className="inline-flex rounded-full bg-surface p-1 border border-line">
              {(['standard', 'large'] as const).map((size) => (
                <button
                  key={size}
                  type="button"
                  onClick={() => onUpdateSettings({ fontSize: size })}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold capitalize cursor-pointer transition-colors ${
                    settings.fontSize === size ? 'bg-card text-ink soft-shadow' : 'text-muted'
                  }`}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-line">
            <div>
              <p className="text-sm font-semibold text-ink">Interface density</p>
              <p className="text-xs text-muted">Switch between airy spacing and tighter layout.</p>
            </div>
            <div className="inline-flex rounded-full bg-surface p-1 border border-line">
              {(['comfortable', 'compact'] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => onUpdateSettings({ density: mode })}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold capitalize cursor-pointer transition-colors ${
                    settings.density === mode ? 'bg-card text-ink soft-shadow' : 'text-muted'
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Data & Simulation Controls */}
      <section className="rounded-[24px] border border-line bg-card p-6 sm:p-7 space-y-5">
        <div className="flex items-center gap-2">
          <Shield className="w-5 h-5 text-muted" />
          <h2 className="font-display text-xl font-semibold text-ink">Simulation & privacy</h2>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-line">
          <div>
            <p className="text-sm font-semibold text-ink">Reset virtual simulation</p>
            <p className="text-xs text-muted">
              Restart at Round 1 with 50,000 SIM CREDITS. Keeps Academy progress saved.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-line text-sm font-medium text-ink hover:bg-surface cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            Reset simulation
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-loss">
              {user ? 'Delete account & cloud data' : 'Clear local guest data'}
            </p>
            <p className="text-xs text-muted">
              {user
                ? 'Permanently removes your profile, virtual holdings, activity log, and progress.'
                : 'Clears locally stored simulation progress from this browser.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setConfirmDelete(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#FCEEEF] border border-loss/25 text-sm font-semibold text-loss hover:bg-loss hover:text-white transition-colors cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
            {user ? 'Delete account' : 'Clear data'}
          </button>
        </div>

        <p className="text-xs text-muted pt-3 border-t border-line leading-relaxed">
          TRADE-O-PHOBIA is an educational market simulation created by SOUEL. All companies,
          values, and events are fictional. Virtual SIM CREDITS have zero real-world monetary
          value and cannot be purchased, withdrawn, transferred, or redeemed.
        </p>
      </section>

      <ConfirmDialog
        open={confirmReset}
        title="Reset virtual simulation?"
        description="Your sandbox will return to Round 1 with 50,000 SIM CREDITS and clear active positions."
        confirmLabel="Reset simulation"
        destructive
        onCancel={() => setConfirmReset(false)}
        onConfirm={() => {
          setConfirmReset(false);
          onResetSimulation();
        }}
      />

      <ConfirmDialog
        open={confirmDelete}
        title={user ? 'Delete your account permanently?' : 'Clear local guest data?'}
        description={
          user
            ? 'This permanently removes your Firebase Authentication account and all saved Firestore simulation data. This action cannot be undone.'
            : 'This clears your local browser simulation state.'
        }
        confirmLabel={deleting ? 'Deleting…' : user ? 'Delete permanently' : 'Clear data'}
        destructive
        onCancel={() => setConfirmDelete(false)}
        onConfirm={() => void handleDeleteAccount()}
      />
    </div>
  );
}

function ToggleRow({
  label,
  description,
  checked,
  onChange,
}: {
  label: string;
  description: string;
  checked: boolean;
  onChange: (next: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div>
        <p className="text-sm font-semibold text-ink">{label}</p>
        <p className="text-xs text-muted">{description}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative w-11 h-6 rounded-full transition-colors shrink-0 cursor-pointer ${
          checked ? 'bg-accent' : 'bg-line'
        }`}
      >
        <span
          className={`block w-4 h-4 rounded-full bg-white shadow-sm transition-transform absolute top-1 ${
            checked ? 'translate-x-6' : 'translate-x-1'
          }`}
        />
      </button>
    </div>
  );
}
