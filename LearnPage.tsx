import { ArrowLeft, ArrowRight, Bookmark, CheckCircle2, Clock, FlaskConical, StickyNote, Wrench } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { ConceptAnimation } from '../components/animations/ConceptAnimation';
import { useStudent } from '../context/StudentContext';
import { LEARNING_PATHS, LESSONS } from '../data/lessons';
import { PROJECTS_DATA } from '../data/projectsData';
import type { DifficultyLevel, NavRoute } from '../types/electolearn';

interface LearnPageProps {
  initialTarget?: string;
  onNavigate: (route: NavRoute, targetId?: string) => void;
}

export function LearnPage({ initialTarget, onNavigate }: LearnPageProps) {
  const {
    progress,
    enrollPath,
    completeLesson,
    toggleBookmark,
    isBookmarked,
    saveNote,
    markTopicViewed,
    toggleProjectStatus,
    recordQuizAttempt,
  } = useStudent();

  const [sectionTab, setSectionTab] = useState<'lessons' | 'projects'>(() =>
    initialTarget === 'projects' || initialTarget?.startsWith('project:') ? 'projects' : 'lessons',
  );
  const [difficultyFilter, setDifficultyFilter] = useState<'All' | DifficultyLevel>('All');
  const [selectedLessonId, setSelectedLessonId] = useState<string>(() => {
    if (initialTarget && LESSONS.some((l) => l.id === initialTarget)) return initialTarget;
    return LESSONS[0].id;
  });
  const [selectedProjectId, setSelectedProjectId] = useState<string>(() => {
    if (initialTarget?.startsWith('project:')) return initialTarget.replace('project:', '');
    return PROJECTS_DATA[0].id;
  });

  const [noteDraft, setNoteDraft] = useState('');
  const [noteSavedFeedback, setNoteSavedFeedback] = useState(false);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  useEffect(() => {
    if (!initialTarget) return;
    if (initialTarget === 'projects') {
      setSectionTab('projects');
    } else if (initialTarget.startsWith('project:')) {
      setSectionTab('projects');
      setSelectedProjectId(initialTarget.replace('project:', ''));
    } else if (LESSONS.some((l) => l.id === initialTarget)) {
      setSectionTab('lessons');
      setSelectedLessonId(initialTarget);
    }
  }, [initialTarget]);

  const currentLesson = useMemo(
    () => LESSONS.find((l) => l.id === selectedLessonId) ?? LESSONS[0],
    [selectedLessonId],
  );
  const currentProject = useMemo(
    () => PROJECTS_DATA.find((p) => p.id === selectedProjectId) ?? PROJECTS_DATA[0],
    [selectedProjectId],
  );

  useEffect(() => {
    markTopicViewed(currentLesson.id);
    setQuizAnswers({});
    setQuizSubmitted(false);
  }, [currentLesson.id, markTopicViewed]);

  const filteredPaths = useMemo(() => {
    if (difficultyFilter === 'All') return LEARNING_PATHS;
    return LEARNING_PATHS.filter((p) => p.difficulty === difficultyFilter);
  }, [difficultyFilter]);

  const lessonIdx = LESSONS.findIndex((l) => l.id === currentLesson.id);
  const prevLesson = lessonIdx > 0 ? LESSONS[lessonIdx - 1] : null;
  const nextLesson = lessonIdx < LESSONS.length - 1 ? LESSONS[lessonIdx + 1] : null;
  const isCompleted = progress.completedLessonIds.includes(currentLesson.id);
  const overallProgress = Math.round((progress.completedLessonIds.length / LESSONS.length) * 100);

  const handleSubmitLessonQuiz = () => {
    setQuizSubmitted(true);
    let score = 0;
    currentLesson.quiz.forEach((q) => {
      if (quizAnswers[q.id] === q.correctIndex) score += 1;
    });
    const total = currentLesson.quiz.length;
    const accuracy = total > 0 ? Math.round((score / total) * 100) : 100;
    recordQuizAttempt({
      mode: 'Lesson Check',
      topicId: currentLesson.id,
      topicTitle: currentLesson.title,
      score,
      totalQuestions: total,
      accuracy,
      durationSeconds: 45,
      weakTopics: accuracy < 80 ? [currentLesson.category] : [],
    });
  };

  return (
    <div className="mx-auto max-w-[1400px] px-4 py-8 lg:px-6">
      {/* Header & Top Switcher */}
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-slate-800 pb-6">
        <div>
          <p className="text-xs font-medium text-cyan-300">Structured Engineering Curriculum</p>
          <h1 className="mt-1 font-display text-3xl font-bold text-white">
            {sectionTab === 'lessons' ? 'Learn — Structured Paths & Lessons' : 'Projects — Learn by Building'}
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            {progress.completedLessonIds.length} of {LESSONS.length} lessons completed ({overallProgress}% overall)
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex rounded-xl border border-slate-700 bg-slate-900 p-1">
            <button
              type="button"
              onClick={() => setSectionTab('lessons')}
              className={`rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
                sectionTab === 'lessons' ? 'bg-cyan-500 text-slate-950' : 'text-slate-300 hover:text-white'
              }`}
            >
              Structured Lessons
            </button>
            <button
              type="button"
              onClick={() => setSectionTab('projects')}
              className={`rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
                sectionTab === 'projects' ? 'bg-cyan-500 text-slate-950' : 'text-slate-300 hover:text-white'
              }`}
            >
              Practical Projects ({PROJECTS_DATA.length})
            </button>
          </div>
        </div>
      </div>

      {sectionTab === 'lessons' ? (
        <div className="grid gap-8 lg:grid-cols-12">
          {/* Sidebar: Learning Paths & Lesson Sequence */}
          <aside className="space-y-5 lg:col-span-4">
            <div className="flex items-center gap-1 rounded-xl border border-slate-800 bg-slate-900/60 p-1">
              {(['All', 'Beginner', 'Intermediate', 'Advanced'] as const).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setDifficultyFilter(lvl)}
                  className={`flex-1 rounded-lg px-2 py-1.5 text-xs font-medium transition-colors ${
                    difficultyFilter === lvl ? 'bg-slate-800 text-cyan-300' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>

            {filteredPaths.map((path) => {
              const pathLessons = LESSONS.filter((l) => l.pathId === path.id);
              const doneCount = pathLessons.filter((l) => progress.completedLessonIds.includes(l.id)).length;
              const enrolled = progress.enrolledPathIds.includes(path.id);

              return (
                <div key={path.id} className="rounded-2xl border border-slate-800 bg-[#0A142D] p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-xs text-slate-400">
                        {path.difficulty} · {path.estimatedHours} hrs
                      </div>
                      <h2 className="mt-0.5 font-display text-base font-bold text-white">{path.title}</h2>
                    </div>
                    {!enrolled ? (
                      <button
                        type="button"
                        onClick={() => enrollPath(path.id)}
                        className="rounded-lg border border-cyan-400/50 px-2.5 py-1 text-xs font-medium text-cyan-300 hover:bg-cyan-500/10"
                      >
                        Enroll
                      </button>
                    ) : (
                      <span className="font-mono text-xs text-emerald-300 tabular-nums">
                        {doneCount}/{pathLessons.length}
                      </span>
                    )}
                  </div>
                  <p className="mt-1.5 text-xs text-slate-400">{path.subtitle}</p>

                  <div className="mt-3 space-y-1.5">
                    {pathLessons.map((lesson) => {
                      const active = lesson.id === currentLesson.id;
                      const done = progress.completedLessonIds.includes(lesson.id);
                      return (
                        <button
                          key={lesson.id}
                          type="button"
                          onClick={() => setSelectedLessonId(lesson.id)}
                          className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-xs transition-colors ${
                            active
                              ? 'bg-cyan-500/15 text-cyan-200 border border-cyan-400/40'
                              : 'text-slate-300 hover:bg-slate-800/60 border border-transparent'
                          }`}
                        >
                          <span className="truncate font-medium">
                            {lesson.order}. {lesson.title}
                          </span>
                          {done && <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" aria-label="Completed" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </aside>

          {/* Main Reading Area: 10-Part Lesson Template */}
          <article className="space-y-6 rounded-2xl border border-slate-200/10 bg-[#F8FAFC] p-6 text-slate-900 sm:p-8 lg:col-span-8">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-5">
              <div>
                <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
                  <span>{currentLesson.category}</span>
                  <span aria-hidden="true">·</span>
                  <span>{currentLesson.difficulty}</span>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                    {currentLesson.durationMinutes} min
                  </span>
                </div>
                <h2 className="mt-2 font-display text-2xl font-bold text-slate-900 sm:text-3xl">
                  {currentLesson.title}
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    toggleBookmark({
                      itemId: currentLesson.id,
                      itemType: 'lesson',
                      title: currentLesson.title,
                      category: currentLesson.category,
                    })
                  }
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${
                    isBookmarked(currentLesson.id)
                      ? 'border-cyan-600 bg-cyan-50 text-cyan-800'
                      : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
                  {isBookmarked(currentLesson.id) ? 'Bookmarked' : 'Bookmark'}
                </button>

                <button
                  type="button"
                  onClick={() => completeLesson(currentLesson.id, currentLesson.durationMinutes)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
                    isCompleted
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-900 text-white hover:bg-slate-800'
                  }`}
                >
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  {isCompleted ? 'Completed' : 'Mark Lesson Complete'}
                </button>
              </div>
            </div>

            {/* 1. Introduction & 2. Clear Definition */}
            <section className="space-y-3">
              <h3 className="font-display text-lg font-bold text-slate-900">1. Introduction</h3>
              <p className="text-sm leading-relaxed text-slate-700 sm:text-base">{currentLesson.introduction}</p>
              <div className="rounded-xl border border-sky-200 bg-sky-50/70 p-4">
                <div className="text-xs font-semibold text-sky-900">Core Definition</div>
                <p className="mt-1 text-sm font-medium text-slate-800">{currentLesson.definition}</p>
              </div>
            </section>

            {/* 3. Detailed Explanation */}
            <section className="space-y-2.5">
              <h3 className="font-display text-lg font-bold text-slate-900">2. How It Works (Step by Step)</h3>
              <ul className="space-y-2 text-sm leading-relaxed text-slate-700 sm:text-base">
                {currentLesson.explanation.map((para, i) => (
                  <li key={i} className="flex gap-2.5">
                    <span className="font-mono text-xs font-semibold text-sky-700 mt-1">0{i + 1}.</span>
                    <span>{para}</span>
                  </li>
                ))}
              </ul>
            </section>

            {/* 4 & 5. Concept-Specific Interactive Animation */}
            <section className="space-y-2">
              <h3 className="font-display text-lg font-bold text-slate-900">3. Interactive Visual Simulation</h3>
              <ConceptAnimation kind={currentLesson.animationKind} caption={currentLesson.animationCaption} />
            </section>

            {/* 6. Formulas, Units & Symbols */}
            <section className="space-y-3">
              <h3 className="font-display text-lg font-bold text-slate-900">4. Important Formulas &amp; Units</h3>
              <div className="grid gap-3 sm:grid-cols-2">
                {currentLesson.formulas.map((f, i) => (
                  <div key={i} className="rounded-xl border border-slate-200 bg-white p-4">
                    <div className="font-mono text-base font-semibold text-slate-900">{f.expression}</div>
                    <div className="mt-1 text-xs font-medium text-sky-700">Unit: {f.units}</div>
                    <p className="mt-1.5 text-xs text-slate-600">{f.description}</p>
                  </div>
                ))}
              </div>
            </section>

            {/* 7 & 8. Real-World Examples & Practical Applications */}
            <section className="grid gap-5 sm:grid-cols-2">
              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <h3 className="font-display text-sm font-bold text-slate-900">5. Real-World Examples</h3>
                <ul className="mt-2 space-y-2 text-xs leading-relaxed text-slate-700">
                  {currentLesson.realWorldExamples.map((ex, i) => (
                    <li key={i}>• {ex}</li>
                  ))}
                </ul>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <h3 className="font-display text-sm font-bold text-slate-900">6. Practical Engineering Applications</h3>
                <ul className="mt-2 space-y-2 text-xs leading-relaxed text-slate-700">
                  {currentLesson.practicalApplications.map((app, i) => (
                    <li key={i}>• {app}</li>
                  ))}
                </ul>
              </div>
            </section>

            {/* 9. Common Beginner Doubts */}
            <section className="space-y-3">
              <h3 className="font-display text-lg font-bold text-slate-900">7. Common Beginner Doubts</h3>
              <div className="space-y-3">
                {currentLesson.commonDoubts.map((doubt, i) => (
                  <div key={i} className="rounded-xl border border-slate-200 bg-white p-4">
                    <div className="text-sm font-semibold text-slate-900">Q: {doubt.question}</div>
                    <p className="mt-1.5 text-sm text-slate-700">{doubt.answer}</p>
                  </div>
                ))}
              </div>
            </section>

            {/* 10. Short Knowledge-Check Quiz */}
            <section className="rounded-2xl border border-slate-200 bg-white p-5">
              <h3 className="font-display text-lg font-bold text-slate-900">8. Knowledge Check</h3>
              <div className="mt-3 space-y-5">
                {currentLesson.quiz.map((q, qIdx) => (
                  <div key={q.id} className="space-y-2">
                    <p className="text-sm font-semibold text-slate-900">
                      {qIdx + 1}. {q.question}
                    </p>
                    <div className="grid gap-2 sm:grid-cols-2">
                      {q.options.map((opt, optIdx) => {
                        const selected = quizAnswers[q.id] === optIdx;
                        const isRight = q.correctIndex === optIdx;
                        let style = 'border-slate-200 bg-slate-50 text-slate-800 hover:border-sky-400';
                        if (quizSubmitted) {
                          if (isRight) style = 'border-emerald-500 bg-emerald-50 text-emerald-900 font-semibold';
                          else if (selected) style = 'border-rose-400 bg-rose-50 text-rose-900';
                        } else if (selected) {
                          style = 'border-sky-600 bg-sky-50 text-sky-900 font-semibold';
                        }
                        return (
                          <button
                            key={opt}
                            type="button"
                            disabled={quizSubmitted}
                            onClick={() => setQuizAnswers((prev) => ({ ...prev, [q.id]: optIdx }))}
                            className={`rounded-xl border px-3.5 py-2.5 text-left text-xs transition-colors ${style}`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                    {quizSubmitted && (
                      <p className="text-xs text-slate-600">
                        <strong className="text-slate-900">Explanation:</strong> {q.explanation}
                      </p>
                    )}
                  </div>
                ))}
                {!quizSubmitted && (
                  <button
                    type="button"
                    onClick={handleSubmitLessonQuiz}
                    className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
                  >
                    Submit Knowledge Check
                  </button>
                )}
              </div>
            </section>

            {/* Quick Personal Note */}
            <section className="rounded-xl border border-slate-200 bg-white p-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-900">
                <StickyNote className="h-4 w-4 text-sky-700" aria-hidden="true" />
                <span>Save a Personal Note for This Lesson</span>
              </div>
              <div className="mt-2 flex gap-2">
                <input
                  type="text"
                  value={noteDraft}
                  onChange={(e) => {
                    setNoteDraft(e.target.value);
                    setNoteSavedFeedback(false);
                  }}
                  placeholder="Write a formula reminder or key takeaway..."
                  className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-sky-500 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!noteDraft.trim()) return;
                    saveNote(currentLesson.id, currentLesson.title, noteDraft);
                    setNoteDraft('');
                    setNoteSavedFeedback(true);
                  }}
                  className="rounded-lg bg-sky-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-sky-700"
                >
                  Save Note
                </button>
              </div>
              {noteSavedFeedback && <p className="mt-1.5 text-xs text-emerald-700">Saved to My Learning notes.</p>}
            </section>

            {/* Related & Previous / Next Lesson Navigation */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-5">
              {prevLesson ? (
                <button
                  type="button"
                  onClick={() => setSelectedLessonId(prevLesson.id)}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50"
                >
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  Previous: {prevLesson.title}
                </button>
              ) : (
                <div />
              )}

              {nextLesson && (
                <button
                  type="button"
                  onClick={() => setSelectedLessonId(nextLesson.id)}
                  className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
                >
                  Next: {nextLesson.title}
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
            </div>
          </article>
        </div>
      ) : (
        /* Projects — Learn by Building View */
        <div className="grid gap-8 lg:grid-cols-12">
          <aside className="space-y-3 lg:col-span-4">
            {PROJECTS_DATA.map((proj) => {
              const active = proj.id === currentProject.id;
              const done = progress.completedProjectIds.includes(proj.id);
              const started = progress.startedProjectIds.includes(proj.id);
              return (
                <button
                  key={proj.id}
                  type="button"
                  onClick={() => setSelectedProjectId(proj.id)}
                  className={`w-full rounded-2xl border p-4 text-left transition-colors ${
                    active
                      ? 'border-cyan-400/60 bg-cyan-500/10'
                      : 'border-slate-800 bg-[#0A142D] hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span>{proj.difficulty} · {proj.estimatedTime}</span>
                    {done ? (
                      <span className="text-emerald-300 font-semibold">Completed</span>
                    ) : started ? (
                      <span className="text-amber-300 font-semibold">In Progress</span>
                    ) : null}
                  </div>
                  <div className="mt-1 font-display text-base font-semibold text-white">{proj.title}</div>
                </button>
              );
            })}
          </aside>

          <article className="space-y-6 rounded-2xl border border-slate-200/10 bg-[#F8FAFC] p-6 text-slate-900 sm:p-8 lg:col-span-8">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-5">
              <div>
                <div className="text-xs font-medium text-slate-500">
                  {currentProject.difficulty} Project · {currentProject.estimatedTime}
                </div>
                <h2 className="mt-1 font-display text-2xl font-bold text-slate-900">{currentProject.title}</h2>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => toggleProjectStatus(currentProject.id, 'started')}
                  className={`rounded-lg border px-3 py-2 text-xs font-semibold ${
                    progress.startedProjectIds.includes(currentProject.id)
                      ? 'border-amber-500 bg-amber-50 text-amber-800'
                      : 'border-slate-300 bg-white text-slate-700'
                  }`}
                >
                  {progress.startedProjectIds.includes(currentProject.id) ? 'Started' : 'Mark Started'}
                </button>
                <button
                  type="button"
                  onClick={() => toggleProjectStatus(currentProject.id, 'completed')}
                  className={`rounded-lg px-3.5 py-2 text-xs font-semibold ${
                    progress.completedProjectIds.includes(currentProject.id)
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-900 text-white hover:bg-slate-800'
                  }`}
                >
                  {progress.completedProjectIds.includes(currentProject.id) ? 'Completed' : 'Mark Completed'}
                </button>
              </div>
            </div>

            <p className="text-sm leading-relaxed text-slate-700">{currentProject.introduction}</p>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <h3 className="flex items-center gap-2 font-display text-sm font-bold text-slate-900">
                  <Wrench className="h-4 w-4 text-sky-700" aria-hidden="true" />
                  Components Required
                </h3>
                <ul className="mt-2 space-y-1.5 text-xs text-slate-700">
                  {currentProject.componentsRequired.map((c, i) => (
                    <li key={i}>• {c}</li>
                  ))}
                </ul>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <h3 className="font-display text-sm font-bold text-slate-900">Circuit Signal Flow</h3>
                <p className="mt-2 font-mono text-xs leading-relaxed text-sky-800">{currentProject.circuitOverview}</p>
                <p className="mt-2 text-xs text-slate-600">{currentProject.workingPrinciple}</p>
              </div>
            </div>

            <div>
              <h3 className="font-display text-base font-bold text-slate-900">Step-by-Step Building Instructions</h3>
              <ol className="mt-2 space-y-2 text-sm text-slate-700">
                {currentProject.buildingSteps.map((step, i) => (
                  <li key={i} className="flex gap-2.5">
                    <span className="font-mono text-xs font-semibold text-sky-700 mt-0.5">0{i + 1}.</span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </div>

            <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4">
              <div className="text-xs font-semibold text-emerald-900">Expected Output</div>
              <p className="mt-1 text-sm text-slate-800">{currentProject.expectedOutput}</p>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <h4 className="font-display text-xs font-bold text-slate-900">Applications</h4>
                <ul className="mt-2 space-y-1 text-xs text-slate-600">
                  {currentProject.applications.map((a, i) => <li key={i}>• {a}</li>)}
                </ul>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <h4 className="font-display text-xs font-bold text-slate-900">Common Mistakes</h4>
                <ul className="mt-2 space-y-1 text-xs text-slate-600">
                  {currentProject.commonMistakes.map((m, i) => <li key={i}>• {m}</li>)}
                </ul>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <h4 className="font-display text-xs font-bold text-slate-900">Extension Challenges</h4>
                <ul className="mt-2 space-y-1 text-xs text-slate-600">
                  {currentProject.extensionChallenges.map((e, i) => <li key={i}>• {e}</li>)}
                </ul>
              </div>
            </div>

            {currentProject.virtualLabPresetId && (
              <button
                type="button"
                onClick={() => onNavigate('virtual-lab', currentProject.virtualLabPresetId)}
                className="inline-flex items-center gap-2 rounded-xl bg-cyan-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-cyan-700"
              >
                <FlaskConical className="h-4 w-4" aria-hidden="true" />
                Open This Circuit in Virtual Breadboard Lab
              </button>
            )}
          </article>
        </div>
      )}
    </div>
  );
}
