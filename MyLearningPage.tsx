import {
  Award,
  Bookmark,
  BookOpen,
  Calendar,
  CheckCircle2,
  Cloud,
  Cpu,
  Edit3,
  Flame,
  FlaskConical,
  LogIn,
  LogOut,
  Plus,
  StickyNote,
  Target,
  Trash2,
  Trophy,
  Wrench,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { useStudent } from '../context/StudentContext';
import { COMPONENTS_DATA } from '../data/componentsData';
import { EXPLORE_CATEGORIES } from '../data/knowledgeCategories';
import { LAWS_AND_THEOREMS } from '../data/lawsData';
import { LEARNING_PATHS, LESSONS } from '../data/lessons';
import { ACHIEVEMENT_BADGES } from '../data/practiceData';
import { PROJECTS_DATA } from '../data/projectsData';
import { VIRTUAL_LAB_EXPERIMENTS } from '../data/virtualLabPresets';
import { computeStreaksFromActivity, extractWeakTopics } from '../lib/theveninMath';
import type { DifficultyLevel, NavRoute, StudentBookmark } from '../types/electolearn';

interface MyLearningPageProps {
  onNavigate: (route: NavRoute, targetId?: string) => void;
  onOpenAuth: () => void;
}

type DashboardTab = 'overview' | 'saved-notes' | 'quizzes-lab';

function buildLast84Days(): string[] {
  const days: string[] = [];
  const today = new Date();
  for (let i = 83; i >= 0; i--) {
    const dt = new Date(today);
    dt.setUTCDate(today.getUTCDate() - i);
    days.push(dt.toISOString().slice(0, 10));
  }
  return days;
}

function resolveTopicMeta(topicId: string): { title: string; route: NavRoute; targetId: string; kind: string } | null {
  const lesson = LESSONS.find((l) => l.id === topicId);
  if (lesson) return { title: lesson.title, route: 'learn', targetId: lesson.id, kind: 'Lesson' };
  const comp = COMPONENTS_DATA.find((c) => c.id === topicId);
  if (comp) return { title: comp.name, route: 'components', targetId: comp.id, kind: 'Component' };
  const law = LAWS_AND_THEOREMS.find((l) => l.id === topicId);
  if (law) return { title: law.name, route: 'laws', targetId: law.id, kind: 'Law & Theorem' };
  const cat = EXPLORE_CATEGORIES.find((c) => c.id === topicId);
  if (cat) return { title: cat.title, route: 'explore', targetId: cat.id, kind: 'Domain' };
  return null;
}

function bookmarkRoute(b: StudentBookmark): { route: NavRoute; targetId: string } {
  switch (b.itemType) {
    case 'lesson':
      return { route: 'learn', targetId: b.itemId };
    case 'project':
      return { route: 'learn', targetId: `project:${b.itemId}` };
    case 'component':
      return { route: 'components', targetId: b.itemId };
    case 'law':
      return { route: 'laws', targetId: b.itemId };
    case 'topic':
      return { route: 'explore', targetId: b.itemId };
  }
}

export function MyLearningPage({ onNavigate, onOpenAuth }: MyLearningPageProps) {
  const {
    user,
    progress,
    isSyncing,
    loginWithGoogle,
    logout,
    updatePreferences,
    toggleBookmark,
    saveNote,
    deleteNote,
    deleteBreadboardCircuit,
    toggleProjectStatus,
  } = useStudent();

  const [activeTab, setActiveTab] = useState<DashboardTab>('overview');
  const [editingName, setEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState(progress.displayName);

  // Notes editor state
  const [noteTopicId, setNoteTopicId] = useState(LESSONS[0].id);
  const [noteContent, setNoteContent] = useState('');
  const [editingNoteId, setEditingNoteId] = useState<string | undefined>(undefined);

  const todayKey = new Date().toISOString().slice(0, 10);
  const streakStats = useMemo(
    () => computeStreaksFromActivity(progress.activityDays, todayKey),
    [progress.activityDays, todayKey],
  );

  const calendarDays = useMemo(() => buildLast84Days(), []);
  const weakTopics = useMemo(() => extractWeakTopics(progress.quizAttempts), [progress.quizAttempts]);

  const avgQuizScore = useMemo(() => {
    if (progress.quizAttempts.length === 0) return 0;
    const sum = progress.quizAttempts.reduce((acc, a) => acc + a.accuracy, 0);
    return Math.round(sum / progress.quizAttempts.length);
  }, [progress.quizAttempts]);

  const recommendedLessons = useMemo(() => {
    const uncompleted = LESSONS.filter((l) => !progress.completedLessonIds.includes(l.id));
    const levelMatch = uncompleted.filter((l) => l.difficulty === progress.level);
    return (levelMatch.length > 0 ? levelMatch : uncompleted).slice(0, 4);
  }, [progress.completedLessonIds, progress.level]);

  const motivationalMessage = useMemo(() => {
    if (streakStats.currentStreak >= 7) return 'Full continuity: 7+ consecutive study days!';
    if (streakStats.currentStreak >= 3) return 'Steady current: keep your daily momentum alive.';
    if (streakStats.currentStreak >= 1) return 'Circuit energized today! Come back tomorrow to extend your streak.';
    return 'Complete a quick lesson, quiz, or breadboard experiment today to start your streak.';
  }, [streakStats.currentStreak]);

  const handleSaveName = () => {
    if (nameDraft.trim()) {
      updatePreferences({ displayName: nameDraft.trim() });
    }
    setEditingName(false);
  };

  const handleSaveNoteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteContent.trim()) return;
    const lesson = LESSONS.find((l) => l.id === noteTopicId);
    saveNote(noteTopicId, lesson?.title ?? 'General Study Note', noteContent, editingNoteId);
    setNoteContent('');
    setEditingNoteId(undefined);
  };

  return (
    <div className="mx-auto max-w-[1400px] space-y-8 px-4 py-8 lg:px-6">
      {/* Student Profile Banner */}
      <section className="rounded-2xl border border-slate-800 bg-[#0A142D] p-6">
        <div className="flex flex-wrap items-start justify-between gap-6">
          <div className="flex min-w-0 flex-1 items-start gap-4">
            {progress.photoURL ? (
              <img
                src={progress.photoURL}
                alt={progress.displayName}
                referrerPolicy="no-referrer"
                className="h-14 w-14 shrink-0 rounded-2xl border border-cyan-400/40 object-cover sm:h-16 sm:w-16"
              />
            ) : (
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-400 to-indigo-500 font-display text-2xl font-bold text-slate-950 sm:h-16 sm:w-16">
                {progress.displayName.slice(0, 1).toUpperCase()}
              </div>
            )}

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                {editingName ? (
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      aria-label="Student display name"
                      value={nameDraft}
                      onChange={(e) => setNameDraft(e.target.value)}
                      className="rounded-lg border border-cyan-400 bg-slate-950 px-2.5 py-1 text-sm text-white focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={handleSaveName}
                      className="rounded-lg bg-cyan-500 px-3 py-1 text-xs font-semibold text-slate-950"
                    >
                      Save
                    </button>
                  </div>
                ) : (
                  <>
                    <h1 className="font-display text-2xl font-bold text-white">{progress.displayName}</h1>
                    <button
                      type="button"
                      onClick={() => {
                        setNameDraft(progress.displayName);
                        setEditingName(true);
                      }}
                      aria-label="Edit display name"
                      className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-cyan-300"
                    >
                      <Edit3 className="h-4 w-4" />
                    </button>
                  </>
                )}
              </div>

              <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-400">
                <span>{user ? `Signed in (${progress.email ?? 'Google Account'})` : 'Local Guest Workspace'}</span>
                <span aria-hidden="true">·</span>
                <span>Joined {new Date(progress.joinedAt).toLocaleDateString()}</span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 text-cyan-300">
                  <Cloud className="h-3.5 w-3.5" aria-hidden="true" />
                  {user ? (isSyncing ? 'Syncing...' : 'Cloud Synced') : 'Browser Storage'}
                </span>
              </div>

              {/* Level & Daily Goal Selectors */}
              <div className="mt-3 flex flex-wrap items-center gap-4 text-xs">
                <label className="flex items-center gap-2 text-slate-300">
                  <span>Level:</span>
                  <select
                    aria-label="Target study level"
                    value={progress.level}
                    onChange={(e) => updatePreferences({ level: e.target.value as DifficultyLevel })}
                    className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 text-xs text-white focus:border-cyan-400 focus:outline-none"
                  >
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                  </select>
                </label>

                <label className="flex items-center gap-2 text-slate-300">
                  <Target className="h-3.5 w-3.5 text-cyan-400" aria-hidden="true" />
                  <span>Daily Goal:</span>
                  <select
                    aria-label="Daily learning goal minutes"
                    value={progress.dailyGoalMinutes}
                    onChange={(e) => updatePreferences({ dailyGoalMinutes: Number(e.target.value) })}
                    className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 text-xs text-white focus:border-cyan-400 focus:outline-none"
                  >
                    <option value={15}>15 min / day</option>
                    <option value={30}>30 min / day</option>
                    <option value={45}>45 min / day</option>
                    <option value={60}>60 min / day</option>
                  </select>
                </label>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {user ? (
              <button
                type="button"
                onClick={logout}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-xs font-semibold text-slate-200 hover:border-rose-400/50 hover:text-white"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                Sign Out
              </button>
            ) : (
              <button
                type="button"
                onClick={() => void loginWithGoogle()}
                className="inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-4 py-2.5 text-xs font-semibold text-slate-950 hover:bg-cyan-400"
              >
                <LogIn className="h-4 w-4" aria-hidden="true" />
                Sign In with Google to Sync
              </button>
            )}
            <button
              type="button"
              onClick={onOpenAuth}
              className="rounded-xl border border-slate-700 bg-slate-900/60 px-3.5 py-2.5 text-xs font-medium text-slate-300 hover:border-cyan-400/50 hover:text-white"
            >
              Account Status
            </button>
          </div>
        </div>

        {/* Overview KPI Grid */}
        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
          <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3.5">
            <div className="text-xs text-slate-400">Completed Lessons</div>
            <div className="mt-1 font-mono text-xl font-bold text-white tabular-nums">
              {progress.completedLessonIds.length} / {LESSONS.length}
            </div>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3.5">
            <div className="text-xs text-slate-400">Topics Explored</div>
            <div className="mt-1 font-mono text-xl font-bold text-white tabular-nums">
              {progress.recentTopicIds.length}
            </div>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3.5">
            <div className="text-xs text-slate-400">Learning Hours</div>
            <div className="mt-1 font-mono text-xl font-bold text-cyan-300 tabular-nums">
              {(progress.totalLearningMinutes / 60).toFixed(1)} hrs
            </div>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3.5">
            <div className="text-xs text-slate-400">Lab &amp; Projects</div>
            <div className="mt-1 font-mono text-xl font-bold text-white tabular-nums">
              {progress.completedExperimentIds.length + progress.completedProjectIds.length}
            </div>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3.5">
            <div className="text-xs text-slate-400">Avg Quiz Accuracy</div>
            <div className="mt-1 font-mono text-xl font-bold text-emerald-300 tabular-nums">
              {progress.quizAttempts.length > 0 ? `${avgQuizScore}%` : '—'}
            </div>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3.5">
            <div className="text-xs text-slate-400">Current Streak</div>
            <div className="mt-1 flex items-center gap-1.5 font-mono text-xl font-bold text-amber-300 tabular-nums">
              <Flame className="h-4 w-4" aria-hidden="true" />
              {streakStats.currentStreak}d
            </div>
          </div>
        </div>
      </section>

      {/* Learning Activity Heatmap Calendar & Achievement Badges */}
      <section className="grid gap-6 lg:grid-cols-12">
        <div className="min-w-0 rounded-2xl border border-slate-800 bg-[#0A142D] p-5 sm:p-6 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-cyan-400" aria-hidden="true" />
              <h2 className="font-display text-lg font-bold text-white">Learning Activity Calendar (Last 12 Weeks)</h2>
            </div>
            <div className="font-mono text-xs text-slate-400 tabular-nums">
              Active Days: {streakStats.activeDaysCount} · Best Streak: {Math.max(progress.longestStreak, streakStats.longestStreak)}d
            </div>
          </div>

          <p className="mt-1.5 text-xs text-cyan-300">{motivationalMessage}</p>

          <div className="mt-4 grid grid-cols-12 gap-1.5 sm:grid-cols-[repeat(21,minmax(0,1fr))]">
            {calendarDays.map((dayKey) => {
              const rec = progress.activityDays[dayKey];
              const mins = rec?.minutes ?? 0;
              let cellColor = 'bg-slate-900 border-slate-800';
              if (mins >= 30) cellColor = 'bg-cyan-400 border-cyan-300';
              else if (mins >= 15) cellColor = 'bg-cyan-500/75 border-cyan-400/60';
              else if (mins >= 5) cellColor = 'bg-cyan-700/70 border-cyan-600/60';
              else if (mins > 0) cellColor = 'bg-cyan-900/70 border-cyan-800/60';

              return (
                <div
                  key={dayKey}
                  title={`${dayKey}: ${mins} min`}
                  className={`aspect-square rounded border ${cellColor}`}
                />
              );
            })}
          </div>

          <div className="mt-3 flex items-center justify-between text-[11px] text-slate-400">
            <span>Daily goal: {progress.dailyGoalMinutes} min</span>
            <div className="flex items-center gap-1.5">
              <span>Less</span>
              <span className="h-3 w-3 rounded border border-slate-800 bg-slate-900" />
              <span className="h-3 w-3 rounded border border-cyan-800 bg-cyan-900/70" />
              <span className="h-3 w-3 rounded border border-cyan-600 bg-cyan-700/70" />
              <span className="h-3 w-3 rounded border border-cyan-400 bg-cyan-500/75" />
              <span className="h-3 w-3 rounded border border-cyan-300 bg-cyan-400" />
              <span>More</span>
            </div>
          </div>
        </div>

        {/* Achievement Badges */}
        <div className="min-w-0 rounded-2xl border border-slate-800 bg-[#0A142D] p-5 sm:p-6 lg:col-span-5">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold text-white">
              <Award className="h-4 w-4 text-amber-300" aria-hidden="true" />
              Achievement Badges
            </h2>
            <span className="font-mono text-xs text-slate-400 tabular-nums">
              {progress.unlockedBadgeIds.length} / {ACHIEVEMENT_BADGES.length}
            </span>
          </div>
          <div className="mt-4 space-y-2.5">
            {ACHIEVEMENT_BADGES.map((badge) => {
              const unlocked = progress.unlockedBadgeIds.includes(badge.id);
              return (
                <div
                  key={badge.id}
                  className={`flex items-start justify-between gap-3 rounded-xl border p-3 ${
                    unlocked ? 'border-amber-400/40 bg-amber-500/10' : 'border-slate-800 bg-slate-900/50 opacity-75'
                  }`}
                >
                  <div>
                    <div className="text-sm font-semibold text-white">{badge.title}</div>
                    <div className="text-xs text-slate-400">{badge.description}</div>
                  </div>
                  <span
                    className={`shrink-0 text-[11px] font-semibold ${
                      unlocked ? 'text-amber-300' : 'text-slate-500'
                    }`}
                  >
                    {unlocked ? 'Unlocked' : badge.criteriaLabel}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Dashboard Navigation Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-800 pb-3">
        <button
          type="button"
          onClick={() => setActiveTab('overview')}
          className={`rounded-xl px-4 py-2 text-xs font-semibold transition-colors ${
            activeTab === 'overview' ? 'bg-cyan-500 text-slate-950' : 'bg-slate-900 text-slate-300 hover:text-white'
          }`}
        >
          Learning Paths &amp; Lessons
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('saved-notes')}
          className={`rounded-xl px-4 py-2 text-xs font-semibold transition-colors ${
            activeTab === 'saved-notes' ? 'bg-cyan-500 text-slate-950' : 'bg-slate-900 text-slate-300 hover:text-white'
          }`}
        >
          Bookmarks &amp; Personal Notes ({progress.bookmarks.length + progress.notes.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('quizzes-lab')}
          className={`rounded-xl px-4 py-2 text-xs font-semibold transition-colors ${
            activeTab === 'quizzes-lab' ? 'bg-cyan-500 text-slate-950' : 'bg-slate-900 text-slate-300 hover:text-white'
          }`}
        >
          Quiz Analytics, Projects &amp; Saved Circuits
        </button>
      </div>

      {/* TAB 1: Enrolled Paths, Recommended Lessons, Recently Viewed, Completed */}
      {activeTab === 'overview' && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-7">
            {/* Enrolled Learning Paths */}
            <div className="rounded-2xl border border-slate-800 bg-[#0A142D] p-6">
              <h2 className="font-display text-lg font-bold text-white">Enrolled Learning Paths</h2>
              <div className="mt-4 space-y-4">
                {LEARNING_PATHS.map((path) => {
                  const doneCount = path.lessonIds.filter((id) => progress.completedLessonIds.includes(id)).length;
                  const pct = Math.round((doneCount / path.lessonIds.length) * 100);
                  const isEnrolled = progress.enrolledPathIds.includes(path.id);
                  return (
                    <div key={path.id} className="rounded-xl border border-slate-800 bg-slate-900/50 p-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <div className="text-xs text-cyan-300">
                            {path.difficulty} · {isEnrolled ? 'Enrolled' : 'Available'}
                          </div>
                          <div className="font-display text-base font-bold text-white">{path.title}</div>
                        </div>
                        <button
                          type="button"
                          onClick={() => onNavigate('learn', path.lessonIds[0])}
                          className="rounded-lg bg-cyan-500/15 px-3 py-1.5 text-xs font-semibold text-cyan-300 hover:bg-cyan-500/25"
                        >
                          Open Path
                        </button>
                      </div>
                      <div className="mt-3 flex items-center justify-between text-xs text-slate-400">
                        <span>
                          {doneCount} / {path.lessonIds.length} lessons completed
                        </span>
                        <span className="font-mono text-white tabular-nums">{pct}%</span>
                      </div>
                      <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-800">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-sky-500"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Completed Lessons */}
            <div className="rounded-2xl border border-slate-800 bg-[#0A142D] p-6">
              <h2 className="font-display text-lg font-bold text-white">Completed Lessons</h2>
              {progress.completedLessonIds.length === 0 ? (
                <p className="mt-3 text-sm text-slate-400">
                  No lessons completed yet. Finish any lesson in the Learn section to log it here.
                </p>
              ) : (
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  {progress.completedLessonIds.map((id) => {
                    const lesson = LESSONS.find((l) => l.id === id);
                    if (!lesson) return null;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => onNavigate('learn', id)}
                        className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2.5 text-left text-xs text-emerald-100 hover:border-emerald-400"
                      >
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
                        <span className="truncate font-medium">{lesson.title}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          <div className="space-y-6 lg:col-span-5">
            {/* Recommended Next Lessons */}
            <div className="rounded-2xl border border-slate-800 bg-[#0A142D] p-6">
              <h2 className="flex items-center gap-2 font-display text-lg font-bold text-white">
                <BookOpen className="h-4 w-4 text-cyan-400" aria-hidden="true" />
                Recommended Next Lessons ({progress.level})
              </h2>
              <div className="mt-3 space-y-2.5">
                {recommendedLessons.map((lesson) => (
                  <button
                    key={lesson.id}
                    type="button"
                    onClick={() => onNavigate('learn', lesson.id)}
                    className="w-full rounded-xl border border-slate-800 bg-slate-900/60 p-3.5 text-left hover:border-cyan-400/50 transition-colors"
                  >
                    <div className="text-xs text-cyan-300">
                      {lesson.category} · {lesson.durationMinutes} min
                    </div>
                    <div className="mt-0.5 font-semibold text-white">{lesson.title}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Recently Viewed Topics */}
            <div className="rounded-2xl border border-slate-800 bg-[#0A142D] p-6">
              <h2 className="font-display text-lg font-bold text-white">Recently Viewed Concepts</h2>
              {progress.recentTopicIds.length === 0 ? (
                <p className="mt-2 text-xs text-slate-400">Browse lessons, components, or laws to build your history.</p>
              ) : (
                <div className="mt-3 space-y-2">
                  {progress.recentTopicIds.slice(0, 6).map((tid) => {
                    const meta = resolveTopicMeta(tid);
                    if (!meta) return null;
                    return (
                      <button
                        key={tid}
                        type="button"
                        onClick={() => onNavigate(meta.route, meta.targetId)}
                        className="flex w-full items-center justify-between rounded-xl border border-slate-800 bg-slate-900/50 px-3.5 py-2.5 text-left text-xs hover:border-cyan-400/50"
                      >
                        <span className="truncate font-medium text-white">{meta.title}</span>
                        <span className="shrink-0 text-slate-400">{meta.kind}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Bookmarks & Personal Notes */}
      {activeTab === 'saved-notes' && (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Bookmarked Concepts */}
          <div className="rounded-2xl border border-slate-800 bg-[#0A142D] p-6 lg:col-span-5">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold text-white">
              <Bookmark className="h-4 w-4 text-cyan-400" aria-hidden="true" />
              Saved &amp; Bookmarked Concepts
            </h2>
            {progress.bookmarks.length === 0 ? (
              <p className="mt-3 text-sm text-slate-400">
                Click the Save / Bookmark button on any lesson, component, law, or project to pin it here.
              </p>
            ) : (
              <div className="mt-4 space-y-2.5">
                {progress.bookmarks.map((bm) => {
                  const dest = bookmarkRoute(bm);
                  return (
                    <div
                      key={bm.id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-900/60 p-3.5"
                    >
                      <button
                        type="button"
                        onClick={() => onNavigate(dest.route, dest.targetId)}
                        className="min-w-0 flex-1 text-left"
                      >
                        <div className="text-xs text-cyan-300">{bm.category}</div>
                        <div className="truncate text-sm font-semibold text-white hover:text-cyan-200">{bm.title}</div>
                      </button>
                      <button
                        type="button"
                        aria-label={`Remove bookmark ${bm.title}`}
                        onClick={() =>
                          toggleBookmark({
                            itemId: bm.itemId,
                            itemType: bm.itemType,
                            title: bm.title,
                            category: bm.category,
                          })
                        }
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-rose-300"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Personal Notes Manager */}
          <div className="rounded-2xl border border-slate-800 bg-[#0A142D] p-6 lg:col-span-7">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold text-white">
              <StickyNote className="h-4 w-4 text-amber-300" aria-hidden="true" />
              Personal Study Notes
            </h2>

            <form onSubmit={handleSaveNoteSubmit} className="mt-4 space-y-3 rounded-xl border border-slate-800 bg-slate-900/50 p-4">
              <div className="flex flex-wrap items-center gap-3">
                <label className="text-xs font-medium text-slate-300">
                  Topic:
                  <select
                    aria-label="Note topic"
                    value={noteTopicId}
                    onChange={(e) => setNoteTopicId(e.target.value)}
                    className="ml-2 rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-white focus:border-cyan-400 focus:outline-none"
                  >
                    {LESSONS.map((l) => (
                      <option key={l.id} value={l.id}>
                        {l.title}
                      </option>
                    ))}
                  </select>
                </label>
                {editingNoteId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingNoteId(undefined);
                      setNoteContent('');
                    }}
                    className="text-xs text-slate-400 hover:text-white"
                  >
                    Cancel Edit
                  </button>
                )}
              </div>
              <textarea
                rows={3}
                aria-label="Personal engineering study note"
                value={noteContent}
                onChange={(e) => setNoteContent(e.target.value)}
                placeholder="Write a formula reminder, lab measurement observation, or exam tip..."
                className="w-full rounded-xl border border-slate-700 bg-slate-950 p-3 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
              />
              <button
                type="submit"
                disabled={!noteContent.trim()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-cyan-400 disabled:opacity-40"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                {editingNoteId ? 'Update Note' : 'Save Note'}
              </button>
            </form>

            <div className="mt-4 space-y-3">
              {progress.notes.length === 0 ? (
                <p className="text-xs text-slate-400">No personal notes saved yet.</p>
              ) : (
                progress.notes.map((note) => (
                  <div key={note.id} className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="text-xs font-semibold text-cyan-300">{note.topicTitle}</div>
                        <div className="text-[11px] text-slate-500">
                          Updated {new Date(note.updatedAt).toLocaleString()}
                        </div>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingNoteId(note.id);
                            setNoteTopicId(note.topicId);
                            setNoteContent(note.content);
                          }}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-cyan-300"
                          aria-label="Edit note"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteNote(note.id)}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-rose-300"
                          aria-label="Delete note"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                    <p className="mt-2 whitespace-pre-wrap text-sm text-slate-200">{note.content}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: Quiz Scores, Weak Topics, Projects & Saved Virtual Lab Circuits */}
      {activeTab === 'quizzes-lab' && (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Quiz Scores & Weak Topics */}
          <div className="space-y-6 lg:col-span-6">
            <div className="rounded-2xl border border-slate-800 bg-[#0A142D] p-6">
              <h2 className="flex items-center gap-2 font-display text-lg font-bold text-white">
                <Trophy className="h-4 w-4 text-amber-300" aria-hidden="true" />
                Quiz Scores &amp; Weak Topics
              </h2>

              {weakTopics.length > 0 && (
                <div className="mt-4 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4">
                  <div className="text-xs font-semibold text-amber-200">Topics to Review (&lt; 80% accuracy)</div>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {weakTopics.map((wt) => (
                      <button
                        key={wt.topic}
                        type="button"
                        onClick={() => onNavigate('practice')}
                        className="rounded-lg border border-amber-400/30 bg-slate-950/60 px-2.5 py-1 text-xs text-amber-100 hover:border-amber-300"
                      >
                        {wt.topic} ({wt.avgAccuracy}%)
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {progress.quizAttempts.length === 0 ? (
                <p className="mt-4 text-sm text-slate-400">
                  No quiz attempts recorded yet. Visit Practice to take a Topic-wise, Numerical, or Semester Prep test.
                </p>
              ) : (
                <div className="mt-4 space-y-2.5">
                  {progress.quizAttempts.slice(0, 8).map((att) => (
                    <div
                      key={att.id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-900/60 p-3.5 text-xs"
                    >
                      <div className="min-w-0">
                        <div className="truncate font-semibold text-white">{att.topicTitle}</div>
                        <div className="text-slate-400">
                          {att.mode} · {new Date(att.createdAt).toLocaleDateString()}
                        </div>
                      </div>
                      <div className="text-right font-mono tabular-nums">
                        <div className={att.accuracy >= 80 ? 'font-bold text-emerald-300' : 'font-bold text-amber-300'}>
                          {att.accuracy}%
                        </div>
                        <div className="text-slate-400">
                          {att.score}/{att.totalQuestions}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Completed & Active Projects */}
            <div className="rounded-2xl border border-slate-800 bg-[#0A142D] p-6">
              <h2 className="flex items-center gap-2 font-display text-lg font-bold text-white">
                <Wrench className="h-4 w-4 text-cyan-400" aria-hidden="true" />
                Engineering Projects Progress
              </h2>
              <div className="mt-3 space-y-2.5">
                {PROJECTS_DATA.map((proj) => {
                  const done = progress.completedProjectIds.includes(proj.id);
                  const started = progress.startedProjectIds.includes(proj.id);
                  return (
                    <div
                      key={proj.id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-900/50 p-3.5"
                    >
                      <button
                        type="button"
                        onClick={() => onNavigate('learn', `project:${proj.id}`)}
                        className="min-w-0 flex-1 text-left"
                      >
                        <div className="truncate text-sm font-semibold text-white hover:text-cyan-300">{proj.title}</div>
                        <div className="text-xs text-slate-400">
                          {proj.difficulty} · {done ? 'Completed' : started ? 'In Progress' : 'Not Started'}
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleProjectStatus(proj.id, 'completed')}
                        className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                          done ? 'bg-emerald-500/20 text-emerald-200' : 'bg-slate-800 text-slate-300 hover:text-white'
                        }`}
                      >
                        {done ? 'Completed' : 'Mark Done'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Saved Virtual Lab Circuits & Experiments */}
          <div className="space-y-6 lg:col-span-6">
            <div className="rounded-2xl border border-slate-800 bg-[#0A142D] p-6">
              <div className="flex items-center justify-between">
                <h2 className="flex items-center gap-2 font-display text-lg font-bold text-white">
                  <Cpu className="h-4 w-4 text-cyan-400" aria-hidden="true" />
                  Saved Virtual Breadboard Circuits
                </h2>
                <button
                  type="button"
                  onClick={() => onNavigate('virtual-lab')}
                  className="text-xs font-semibold text-cyan-300 hover:text-cyan-200"
                >
                  Open Lab
                </button>
              </div>

              {progress.savedCircuits.length === 0 ? (
                <p className="mt-4 text-sm text-slate-400">
                  Build and save a circuit inside the Virtual Lab to reopen and iterate on it anytime.
                </p>
              ) : (
                <div className="mt-4 space-y-3">
                  {progress.savedCircuits.map((sc) => (
                    <div
                      key={sc.id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-900/60 p-4"
                    >
                      <div className="min-w-0">
                        <div className="truncate font-semibold text-white">{sc.name}</div>
                        <div className="truncate text-xs text-slate-400">{sc.description}</div>
                        <div className="mt-1 font-mono text-[11px] text-cyan-300">
                          {sc.supplyVoltage} V · {sc.components.length} components · {sc.wires.length} wires
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => onNavigate('virtual-lab', `saved:${sc.id}`)}
                          className="rounded-lg bg-cyan-500 px-3 py-1.5 text-xs font-semibold text-slate-950 hover:bg-cyan-400"
                        >
                          Load in Lab
                        </button>
                        <button
                          type="button"
                          aria-label={`Delete circuit ${sc.name}`}
                          onClick={() => deleteBreadboardCircuit(sc.id)}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-rose-300"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-2xl border border-slate-800 bg-[#0A142D] p-6">
              <h2 className="flex items-center gap-2 font-display text-lg font-bold text-white">
                <FlaskConical className="h-4 w-4 text-cyan-400" aria-hidden="true" />
                Guided Lab Experiments
              </h2>
              <div className="mt-3 space-y-2.5">
                {VIRTUAL_LAB_EXPERIMENTS.map((exp) => {
                  const done = progress.completedExperimentIds.includes(exp.id);
                  return (
                    <button
                      key={exp.id}
                      type="button"
                      onClick={() => onNavigate('virtual-lab', exp.id)}
                      className="flex w-full items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-900/50 p-3.5 text-left hover:border-cyan-400/50"
                    >
                      <div className="min-w-0">
                        <div className="truncate text-sm font-semibold text-white">{exp.title}</div>
                        <div className="text-xs text-slate-400">{exp.difficulty}</div>
                      </div>
                      <span className={`text-xs font-semibold ${done ? 'text-emerald-300' : 'text-cyan-300'}`}>
                        {done ? 'Completed' : 'Launch'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
