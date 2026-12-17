import { Cloud, LogOut, ShieldCheck, X } from 'lucide-react';
import { useStudent } from '../context/StudentContext';

interface AuthModalProps {
  open: boolean;
  onClose: () => void;
}

export function AuthModal({ open, onClose }: AuthModalProps) {
  const { user, progress, authError, isSyncing, loginWithGoogle, logout, clearAuthError } = useStudent();

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Student Account"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 px-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-slate-800 bg-[#0A142D] p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="font-display text-xl font-bold text-white">
              {user ? 'Student Account' : 'Sign In to ElectoLearn'}
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              {user
                ? 'Your progress, notes, circuits, and streaks sync automatically to the cloud.'
                : 'Explore lessons freely as a guest, or sign in with Google to sync progress across devices.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close account modal"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {authError && (
          <div className="mt-4 rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-200">
            <p>{authError}</p>
            <button
              type="button"
              onClick={clearAuthError}
              className="mt-1 font-medium underline hover:text-white"
            >
              Dismiss
            </button>
          </div>
        )}

        {user ? (
          <div className="mt-6 space-y-4">
            <div className="flex items-center gap-3.5 rounded-xl border border-slate-800 bg-slate-900/60 p-4">
              {progress.photoURL ? (
                <img
                  src={progress.photoURL}
                  alt={progress.displayName}
                  referrerPolicy="no-referrer"
                  className="h-12 w-12 rounded-full object-cover"
                />
              ) : (
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-cyan-500/20 font-display text-lg font-bold text-cyan-300">
                  {progress.displayName.charAt(0).toUpperCase()}
                </div>
              )}
              <div className="min-w-0">
                <p className="truncate font-semibold text-white">{progress.displayName}</p>
                <p className="truncate text-xs text-slate-400">{progress.email}</p>
                <p className="mt-0.5 text-xs text-cyan-300">
                  {isSyncing ? 'Syncing cloud profile...' : 'Cloud sync active'}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-3">
                <div className="font-mono text-lg font-semibold text-white tabular-nums">
                  {progress.completedLessonIds.length}
                </div>
                <div className="text-xs text-slate-400">Lessons</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-3">
                <div className="font-mono text-lg font-semibold text-white tabular-nums">
                  {progress.currentStreak}d
                </div>
                <div className="text-xs text-slate-400">Streak</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-3">
                <div className="font-mono text-lg font-semibold text-white tabular-nums">
                  {progress.savedCircuits.length}
                </div>
                <div className="text-xs text-slate-400">Circuits</div>
              </div>
            </div>

            <button
              type="button"
              onClick={async () => {
                await logout();
                onClose();
              }}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-sm font-medium text-slate-200 hover:bg-slate-800 hover:text-white transition-colors"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              Sign Out
            </button>
          </div>
        ) : (
          <div className="mt-6 space-y-4">
            <div className="space-y-2.5 rounded-xl border border-slate-800 bg-slate-900/50 p-4 text-xs text-slate-300">
              <div className="flex items-center gap-2">
                <Cloud className="h-4 w-4 text-cyan-400 shrink-0" aria-hidden="true" />
                <span>Sync completed lessons, quiz accuracy, bookmarks &amp; notes across devices.</span>
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-cyan-400 shrink-0" aria-hidden="true" />
                <span>Save custom Virtual Lab breadboard circuits securely to your account.</span>
              </div>
            </div>

            <button
              type="button"
              onClick={loginWithGoogle}
              className="flex w-full items-center justify-center gap-2.5 rounded-xl bg-cyan-500 px-4 py-3 text-sm font-semibold text-slate-950 hover:bg-cyan-400 transition-colors"
            >
              Continue with Google
            </button>

            <p className="text-center text-xs text-slate-400">
              Without signing in, your progress stays saved locally in this browser.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
