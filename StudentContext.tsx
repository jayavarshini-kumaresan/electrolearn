import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  addCloudBookmark,
  addCloudQuizAttempt,
  auth,
  createInitialGuestProgress,
  deleteCloudBookmark,
  deleteCloudCircuit,
  deleteCloudNote,
  loadOrCreateCloudProfile,
  logoutStudent,
  saveCloudCircuit,
  saveCloudNote,
  signInWithGoogle,
  syncProfileFields,
  upsertCloudActivityDay,
} from '../lib/firebase';
import { computeStreaksFromActivity } from '../lib/theveninMath';
import type {
  DifficultyLevel,
  QuizAttemptRecord,
  SavedCircuitRecord,
  StudentBookmark,
  StudentNote,
  StudentProgressState,
} from '../types/electolearn';

const GUEST_STORAGE_KEY = 'electolearn_guest_progress_v1';

function todayDateKey(): string {
  return new Date().toISOString().slice(0, 10);
}

function loadGuestProgress(): StudentProgressState {
  try {
    const raw = window.localStorage.getItem(GUEST_STORAGE_KEY);
    if (!raw) return createInitialGuestProgress();
    const parsed = JSON.parse(raw) as Partial<StudentProgressState>;
    return { ...createInitialGuestProgress(), ...parsed };
  } catch {
    return createInitialGuestProgress();
  }
}

interface StudentContextValue {
  user: User | null;
  authReady: boolean;
  isSyncing: boolean;
  authError: string | null;
  progress: StudentProgressState;
  loginWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  clearAuthError: () => void;
  enrollPath: (pathId: string) => void;
  completeLesson: (lessonId: string, durationMinutes?: number) => void;
  markTopicViewed: (topicId: string) => void;
  toggleBookmark: (item: Omit<StudentBookmark, 'id' | 'createdAt'>) => void;
  isBookmarked: (itemId: string) => boolean;
  saveNote: (topicId: string, topicTitle: string, content: string, existingNoteId?: string) => void;
  deleteNote: (noteId: string) => void;
  recordQuizAttempt: (attempt: Omit<QuizAttemptRecord, 'id' | 'createdAt'>) => void;
  toggleProjectStatus: (projectId: string, status: 'started' | 'completed') => void;
  completeLabExperiment: (experimentId: string) => void;
  saveBreadboardCircuit: (circuit: Omit<SavedCircuitRecord, 'id' | 'updatedAt'> & { id?: string }) => void;
  deleteBreadboardCircuit: (circuitId: string) => void;
  updatePreferences: (updates: { displayName?: string; level?: DifficultyLevel; dailyGoalMinutes?: number }) => void;
}

const StudentContext = createContext<StudentContextValue | null>(null);

export function StudentProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [progress, setProgress] = useState<StudentProgressState>(() => loadGuestProgress());

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (nextUser) {
        setIsSyncing(true);
        try {
          const cloudState = await loadOrCreateCloudProfile(nextUser);
          setProgress(cloudState);
        } catch (err) {
          console.error('Failed to load cloud student profile:', err);
          setAuthError('Signed in, but cloud profile sync encountered an error.');
        } finally {
          setIsSyncing(false);
          setAuthReady(true);
        }
      } else {
        setProgress(loadGuestProgress());
        setAuthReady(true);
      }
    });
    return unsubscribe;
  }, []);

  const persistGuest = useCallback((next: StudentProgressState) => {
    try {
      window.localStorage.setItem(GUEST_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota errors
    }
  }, []);

  const applyActivityAndBadges = useCallback(
    (base: StudentProgressState, addedMinutes: number): StudentProgressState => {
      const today = todayDateKey();
      const prevDay = base.activityDays[today] ?? { dateKey: today, minutes: 0, actionsCount: 0 };
      const updatedDay = {
        dateKey: today,
        minutes: prevDay.minutes + addedMinutes,
        actionsCount: prevDay.actionsCount + 1,
      };
      const activityDays = { ...base.activityDays, [today]: updatedDay };
      const streaks = computeStreaksFromActivity(activityDays, today);

      const badges = new Set(base.unlockedBadgeIds);
      if (base.completedLessonIds.length >= 1) badges.add('badge-first-lesson');
      if (base.quizAttempts.some((a) => a.accuracy >= 80)) badges.add('badge-quiz-master');
      if (base.completedExperimentIds.length >= 1 || base.savedCircuits.length >= 1) badges.add('badge-lab-builder');
      if (base.completedProjectIds.length >= 1) badges.add('badge-project-maker');
      if (streaks.currentStreak >= 3) badges.add('badge-streak-3');

      return {
        ...base,
        totalLearningMinutes: base.totalLearningMinutes + addedMinutes,
        currentStreak: streaks.currentStreak,
        longestStreak: Math.max(base.longestStreak, streaks.longestStreak),
        lastActiveDate: today,
        unlockedBadgeIds: Array.from(badges),
        activityDays,
      };
    },
    [],
  );

  const loginWithGoogle = useCallback(async () => {
    setAuthError(null);
    try {
      await signInWithGoogle();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Google Sign-In failed.';
      setAuthError(msg);
    }
  }, []);

  const logout = useCallback(async () => {
    setAuthError(null);
    await logoutStudent();
  }, []);

  const clearAuthError = useCallback(() => setAuthError(null), []);

  const enrollPath = useCallback(
    (pathId: string) => {
      setProgress((prev) => {
        if (prev.enrolledPathIds.includes(pathId)) return prev;
        const next = { ...prev, enrolledPathIds: [...prev.enrolledPathIds, pathId] };
        if (!user) persistGuest(next);
        else void syncProfileFields(user.uid, { enrolledPathIds: next.enrolledPathIds });
        return next;
      });
    },
    [persistGuest, user],
  );

  const completeLesson = useCallback(
    (lessonId: string, durationMinutes = 10) => {
      setProgress((prev) => {
        const completed = prev.completedLessonIds.includes(lessonId)
          ? prev.completedLessonIds
          : [...prev.completedLessonIds, lessonId];
        const withLesson = { ...prev, completedLessonIds: completed };
        const next = applyActivityAndBadges(withLesson, durationMinutes);
        const today = todayDateKey();
        if (!user) {
          persistGuest(next);
        } else {
          void syncProfileFields(user.uid, {
            completedLessonIds: next.completedLessonIds,
            totalLearningMinutes: next.totalLearningMinutes,
            currentStreak: next.currentStreak,
            longestStreak: next.longestStreak,
            lastActiveDate: today,
            unlockedBadgeIds: next.unlockedBadgeIds,
          });
          const day = next.activityDays[today];
          if (day) void upsertCloudActivityDay(user.uid, today, day.minutes, day.actionsCount);
        }
        return next;
      });
    },
    [applyActivityAndBadges, persistGuest, user],
  );

  const markTopicViewed = useCallback(
    (topicId: string) => {
      setProgress((prev) => {
        const deduped = [topicId, ...prev.recentTopicIds.filter((id) => id !== topicId)].slice(0, 12);
        const next = { ...prev, recentTopicIds: deduped };
        if (!user) persistGuest(next);
        else void syncProfileFields(user.uid, { recentTopicIds: deduped });
        return next;
      });
    },
    [persistGuest, user],
  );

  const toggleBookmark = useCallback(
    (item: Omit<StudentBookmark, 'id' | 'createdAt'>) => {
      setProgress((prev) => {
        const existing = prev.bookmarks.find((b) => b.itemId === item.itemId);
        let nextBookmarks: StudentBookmark[];
        if (existing) {
          nextBookmarks = prev.bookmarks.filter((b) => b.id !== existing.id);
          if (user) void deleteCloudBookmark(user.uid, existing.id);
        } else {
          const created: StudentBookmark = {
            ...item,
            id: `bm_${item.itemType}_${item.itemId}`,
            createdAt: new Date().toISOString(),
          };
          nextBookmarks = [created, ...prev.bookmarks];
          if (user) void addCloudBookmark(user.uid, created);
        }
        const next = { ...prev, bookmarks: nextBookmarks };
        if (!user) persistGuest(next);
        return next;
      });
    },
    [persistGuest, user],
  );

  const isBookmarked = useCallback(
    (itemId: string) => progress.bookmarks.some((b) => b.itemId === itemId),
    [progress.bookmarks],
  );

  const saveNote = useCallback(
    (topicId: string, topicTitle: string, content: string, existingNoteId?: string) => {
      const trimmed = content.trim();
      if (!trimmed) return;
      const nowIso = new Date().toISOString();
      setProgress((prev) => {
        let nextNotes: StudentNote[];
        if (existingNoteId) {
          const updatedNote: StudentNote = {
            id: existingNoteId,
            topicId,
            topicTitle,
            content: trimmed.slice(0, 2000),
            createdAt: prev.notes.find((n) => n.id === existingNoteId)?.createdAt ?? nowIso,
            updatedAt: nowIso,
          };
          nextNotes = prev.notes.map((n) => (n.id === existingNoteId ? updatedNote : n));
          if (user) void saveCloudNote(user.uid, updatedNote, false);
        } else {
          const created: StudentNote = {
            id: `note_${Date.now()}`,
            topicId,
            topicTitle,
            content: trimmed.slice(0, 2000),
            createdAt: nowIso,
            updatedAt: nowIso,
          };
          nextNotes = [created, ...prev.notes];
          if (user) void saveCloudNote(user.uid, created, true);
        }
        const next = applyActivityAndBadges({ ...prev, notes: nextNotes }, 2);
        if (!user) persistGuest(next);
        return next;
      });
    },
    [applyActivityAndBadges, persistGuest, user],
  );

  const deleteNote = useCallback(
    (noteId: string) => {
      setProgress((prev) => {
        const next = { ...prev, notes: prev.notes.filter((n) => n.id !== noteId) };
        if (!user) persistGuest(next);
        else void deleteCloudNote(user.uid, noteId);
        return next;
      });
    },
    [persistGuest, user],
  );

  const recordQuizAttempt = useCallback(
    (attempt: Omit<QuizAttemptRecord, 'id' | 'createdAt'>) => {
      const fullAttempt: QuizAttemptRecord = {
        ...attempt,
        id: `quiz_${Date.now()}`,
        createdAt: new Date().toISOString(),
      };
      setProgress((prev) => {
        const withQuiz = { ...prev, quizAttempts: [fullAttempt, ...prev.quizAttempts].slice(0, 50) };
        const mins = Math.max(2, Math.round(attempt.durationSeconds / 60));
        const next = applyActivityAndBadges(withQuiz, mins);
        const today = todayDateKey();
        if (!user) {
          persistGuest(next);
        } else {
          void addCloudQuizAttempt(user.uid, fullAttempt);
          void syncProfileFields(user.uid, {
            totalLearningMinutes: next.totalLearningMinutes,
            currentStreak: next.currentStreak,
            longestStreak: next.longestStreak,
            lastActiveDate: today,
            unlockedBadgeIds: next.unlockedBadgeIds,
          });
          const day = next.activityDays[today];
          if (day) void upsertCloudActivityDay(user.uid, today, day.minutes, day.actionsCount);
        }
        return next;
      });
    },
    [applyActivityAndBadges, persistGuest, user],
  );

  const toggleProjectStatus = useCallback(
    (projectId: string, status: 'started' | 'completed') => {
      setProgress((prev) => {
        const started = new Set(prev.startedProjectIds);
        const completed = new Set(prev.completedProjectIds);
        if (status === 'started') {
          if (started.has(projectId)) started.delete(projectId);
          else started.add(projectId);
        } else {
          if (completed.has(projectId)) {
            completed.delete(projectId);
          } else {
            completed.add(projectId);
            started.add(projectId);
          }
        }
        const updated = {
          ...prev,
          startedProjectIds: Array.from(started),
          completedProjectIds: Array.from(completed),
        };
        const next = applyActivityAndBadges(updated, status === 'completed' ? 15 : 2);
        const today = todayDateKey();
        if (!user) {
          persistGuest(next);
        } else {
          void syncProfileFields(user.uid, {
            startedProjectIds: next.startedProjectIds,
            completedProjectIds: next.completedProjectIds,
            totalLearningMinutes: next.totalLearningMinutes,
            currentStreak: next.currentStreak,
            longestStreak: next.longestStreak,
            lastActiveDate: today,
            unlockedBadgeIds: next.unlockedBadgeIds,
          });
          const day = next.activityDays[today];
          if (day) void upsertCloudActivityDay(user.uid, today, day.minutes, day.actionsCount);
        }
        return next;
      });
    },
    [applyActivityAndBadges, persistGuest, user],
  );

  const completeLabExperiment = useCallback(
    (experimentId: string) => {
      setProgress((prev) => {
        const nextExp = prev.completedExperimentIds.includes(experimentId)
          ? prev.completedExperimentIds
          : [...prev.completedExperimentIds, experimentId];
        const next = applyActivityAndBadges({ ...prev, completedExperimentIds: nextExp }, 5);
        const today = todayDateKey();
        if (!user) {
          persistGuest(next);
        } else {
          void syncProfileFields(user.uid, {
            completedExperimentIds: nextExp,
            totalLearningMinutes: next.totalLearningMinutes,
            currentStreak: next.currentStreak,
            longestStreak: next.longestStreak,
            lastActiveDate: today,
            unlockedBadgeIds: next.unlockedBadgeIds,
          });
          const day = next.activityDays[today];
          if (day) void upsertCloudActivityDay(user.uid, today, day.minutes, day.actionsCount);
        }
        return next;
      });
    },
    [applyActivityAndBadges, persistGuest, user],
  );

  const saveBreadboardCircuit = useCallback(
    (circuit: Omit<SavedCircuitRecord, 'id' | 'updatedAt'> & { id?: string }) => {
      const record: SavedCircuitRecord = {
        id: circuit.id ?? `circ_${Date.now()}`,
        name: circuit.name.trim().slice(0, 100) || 'Untitled Circuit',
        description: circuit.description.trim().slice(0, 400),
        supplyVoltage: circuit.supplyVoltage,
        components: circuit.components,
        wires: circuit.wires,
        updatedAt: new Date().toISOString(),
      };
      setProgress((prev) => {
        const exists = prev.savedCircuits.some((c) => c.id === record.id);
        const nextCircuits = exists
          ? prev.savedCircuits.map((c) => (c.id === record.id ? record : c))
          : [record, ...prev.savedCircuits];
        const next = applyActivityAndBadges({ ...prev, savedCircuits: nextCircuits }, 5);
        const today = todayDateKey();
        if (!user) {
          persistGuest(next);
        } else {
          void saveCloudCircuit(user.uid, record);
          void syncProfileFields(user.uid, {
            totalLearningMinutes: next.totalLearningMinutes,
            currentStreak: next.currentStreak,
            longestStreak: next.longestStreak,
            lastActiveDate: today,
            unlockedBadgeIds: next.unlockedBadgeIds,
          });
        }
        return next;
      });
    },
    [applyActivityAndBadges, persistGuest, user],
  );

  const deleteBreadboardCircuit = useCallback(
    (circuitId: string) => {
      setProgress((prev) => {
        const next = { ...prev, savedCircuits: prev.savedCircuits.filter((c) => c.id !== circuitId) };
        if (!user) persistGuest(next);
        else void deleteCloudCircuit(user.uid, circuitId);
        return next;
      });
    },
    [persistGuest, user],
  );

  const updatePreferences = useCallback(
    (updates: { displayName?: string; level?: DifficultyLevel; dailyGoalMinutes?: number }) => {
      setProgress((prev) => {
        const next = {
          ...prev,
          ...(updates.displayName ? { displayName: updates.displayName.trim().slice(0, 80) } : {}),
          ...(updates.level ? { level: updates.level } : {}),
          ...(updates.dailyGoalMinutes ? { dailyGoalMinutes: updates.dailyGoalMinutes } : {}),
        };
        if (!user) persistGuest(next);
        else {
          void syncProfileFields(user.uid, {
            displayName: next.displayName,
            level: next.level,
            dailyGoalMinutes: next.dailyGoalMinutes,
          });
        }
        return next;
      });
    },
    [persistGuest, user],
  );

  return (
    <StudentContext.Provider
      value={{
        user,
        authReady,
        isSyncing,
        authError,
        progress,
        loginWithGoogle,
        logout,
        clearAuthError,
        enrollPath,
        completeLesson,
        markTopicViewed,
        toggleBookmark,
        isBookmarked,
        saveNote,
        deleteNote,
        recordQuizAttempt,
        toggleProjectStatus,
        completeLabExperiment,
        saveBreadboardCircuit,
        deleteBreadboardCircuit,
        updatePreferences,
      }}
    >
      {children}
    </StudentContext.Provider>
  );
}

export function useStudent(): StudentContextValue {
  const ctx = useContext(StudentContext);
  if (!ctx) throw new Error('useStudent must be used inside StudentProvider');
  return ctx;
}
