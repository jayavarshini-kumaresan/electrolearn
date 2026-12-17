import { CheckCircle2, RotateCcw, Shuffle, Timer, Trophy, Wrench, XCircle } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useStudent } from '../context/StudentContext';
import { PRACTICE_QUESTION_BANK } from '../data/practiceData';
import { calculateQuizAccuracy } from '../lib/theveninMath';
import type { DifficultyLevel, NavRoute, QuizQuestion } from '../types/electolearn';

const PRACTICE_MODES: QuizQuestion['mode'][] = [
  'Topic-wise MCQs',
  'Numerical Problems',
  'Identify the Component',
  'Find the Mistake',
  'Formula Challenges',
  'Mixed Tests',
  'Semester Preparation',
];

interface PracticePageProps {
  initialMode?: string;
  onNavigate: (route: NavRoute, targetId?: string) => void;
}

export function PracticePage({ initialMode, onNavigate }: PracticePageProps) {
  const { progress, recordQuizAttempt } = useStudent();
  const [selectedMode, setSelectedMode] = useState<QuizQuestion['mode']>(() => {
    const match = PRACTICE_MODES.find((m) => m === initialMode);
    return match ?? 'Topic-wise MCQs';
  });
  const [difficultyFilter, setDifficultyFilter] = useState<'All' | DifficultyLevel>('All');
  const [timedMode, setTimedMode] = useState(false);
  const [secondsElapsed, setSecondsElapsed] = useState(0);
  const [randomOrderSeed, setRandomOrderSeed] = useState(0);

  const [sessionQuestions, setSessionQuestions] = useState<QuizQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [submittedCurrent, setSubmittedCurrent] = useState(false);
  const [answersMap, setAnswersMap] = useState<Record<string, number>>({});
  const [finished, setFinished] = useState(false);

  const buildQuestions = useMemo(() => {
    return (mode: QuizQuestion['mode'], diff: 'All' | DifficultyLevel, seed: number) => {
      let pool =
        mode === 'Mixed Tests'
          ? [...PRACTICE_QUESTION_BANK]
          : PRACTICE_QUESTION_BANK.filter((q) => q.mode === mode || (mode === 'Semester Preparation' && q.difficulty !== 'Beginner'));
      if (diff !== 'All') {
        const byDiff = pool.filter((q) => q.difficulty === diff);
        if (byDiff.length > 0) pool = byDiff;
      }
      if (seed > 0) {
        pool = [...pool].sort((a, b) => ((a.id.charCodeAt(3) + seed) % 7) - ((b.id.charCodeAt(3) + seed) % 7));
      }
      return pool;
    };
  }, []);

  useEffect(() => {
    const list = buildQuestions(selectedMode, difficultyFilter, randomOrderSeed);
    setSessionQuestions(list);
    setCurrentIndex(0);
    setSelectedOption(null);
    setSubmittedCurrent(false);
    setAnswersMap({});
    setFinished(false);
    setSecondsElapsed(0);
  }, [buildQuestions, difficultyFilter, randomOrderSeed, selectedMode]);

  useEffect(() => {
    if (!timedMode || finished) return;
    const id = window.setInterval(() => setSecondsElapsed((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [timedMode, finished]);

  const currentQuestion = sessionQuestions[currentIndex];

  const handleSubmitQuestion = () => {
    if (selectedOption === null || !currentQuestion) return;
    setAnswersMap((prev) => ({ ...prev, [currentQuestion.id]: selectedOption }));
    setSubmittedCurrent(true);
  };

  const handleNext = () => {
    if (currentIndex + 1 < sessionQuestions.length) {
      setCurrentIndex((i) => i + 1);
      setSelectedOption(null);
      setSubmittedCurrent(false);
    } else {
      // Finish quiz & record score
      const total = sessionQuestions.length;
      let score = 0;
      const weak = new Set<string>();
      sessionQuestions.forEach((q) => {
        if (answersMap[q.id] === q.correctIndex) score += 1;
        else weak.add(q.topicTitle);
      });
      const accuracy = calculateQuizAccuracy(score, total);
      recordQuizAttempt({
        mode: selectedMode,
        topicId: selectedMode.toLowerCase().replace(/\s+/g, '-'),
        topicTitle: selectedMode,
        score,
        totalQuestions: total,
        accuracy,
        durationSeconds: Math.max(15, secondsElapsed),
        weakTopics: Array.from(weak),
      });
      setFinished(true);
    }
  };

  const handleRetryIncorrect = () => {
    const wrong = sessionQuestions.filter((q) => answersMap[q.id] !== q.correctIndex);
    if (wrong.length === 0) return;
    setSessionQuestions(wrong);
    setCurrentIndex(0);
    setSelectedOption(null);
    setSubmittedCurrent(false);
    setAnswersMap({});
    setFinished(false);
    setSecondsElapsed(0);
  };

  const totalScore = sessionQuestions.filter((q) => answersMap[q.id] === q.correctIndex).length;
  const accuracyPct = calculateQuizAccuracy(totalScore, sessionQuestions.length);

  return (
    <div className="mx-auto max-w-[1400px] space-y-6 px-4 py-8 lg:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-800 pb-6">
        <div>
          <p className="text-xs font-medium text-cyan-300">Assessment &amp; Exam Studio</p>
          <h1 className="mt-1 font-display text-3xl font-bold text-white">Practice — Test Your Engineering Knowledge</h1>
          <p className="mt-1 text-sm text-slate-400">
            Immediate feedback, detailed explanations, timed challenges, and automatic weak-topic tracking.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('learn', 'projects')}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-4 py-2 text-xs font-semibold text-slate-200 hover:border-cyan-400/50 hover:text-white"
        >
          <Wrench className="h-3.5 w-3.5 text-cyan-300" aria-hidden="true" />
          Apply Knowledge in Projects
        </button>
      </div>

      {/* Mode Selection Bar */}
      <div className="flex flex-wrap gap-1.5 rounded-xl border border-slate-800 bg-[#0A142D] p-1.5">
        {PRACTICE_MODES.map((mode) => (
          <button
            key={mode}
            type="button"
            onClick={() => setSelectedMode(mode)}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
              selectedMode === mode ? 'bg-cyan-500 text-slate-950 font-semibold' : 'text-slate-300 hover:text-white'
            }`}
          >
            {mode}
          </button>
        ))}
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Quiz Stage */}
        <section className="space-y-5 rounded-2xl border border-slate-800 bg-[#0A142D] p-6 lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
            <div className="flex flex-wrap items-center gap-2">
              {(['All', 'Beginner', 'Intermediate', 'Advanced'] as const).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setDifficultyFilter(lvl)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-medium ${
                    difficultyFilter === lvl ? 'bg-slate-800 text-cyan-300' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setTimedMode((v) => !v)}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium ${
                  timedMode ? 'border-amber-400/60 bg-amber-500/15 text-amber-200' : 'border-slate-700 text-slate-300'
                }`}
              >
                <Timer className="h-3.5 w-3.5" aria-hidden="true" />
                {timedMode ? `Timer: ${secondsElapsed}s` : 'Timed Mode'}
              </button>
              <button
                type="button"
                onClick={() => setRandomOrderSeed((s) => s + 1)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-300 hover:text-white"
              >
                <Shuffle className="h-3.5 w-3.5" aria-hidden="true" />
                Shuffle
              </button>
            </div>
          </div>

          {finished ? (
            <div className="space-y-5 py-4 text-center">
              <Trophy className="mx-auto h-10 w-10 text-amber-300" aria-hidden="true" />
              <h2 className="font-display text-2xl font-bold text-white">Practice Session Complete</h2>
              <div className="mx-auto grid max-w-md grid-cols-3 gap-3">
                <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3">
                  <div className="font-mono text-xl font-bold text-cyan-300 tabular-nums">
                    {totalScore}/{sessionQuestions.length}
                  </div>
                  <div className="text-xs text-slate-400">Score</div>
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3">
                  <div className="font-mono text-xl font-bold text-emerald-300 tabular-nums">{accuracyPct}%</div>
                  <div className="text-xs text-slate-400">Accuracy</div>
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3">
                  <div className="font-mono text-xl font-bold text-white tabular-nums">{secondsElapsed}s</div>
                  <div className="text-xs text-slate-400">Time</div>
                </div>
              </div>
              <div className="flex flex-wrap justify-center gap-3">
                {totalScore < sessionQuestions.length && (
                  <button
                    type="button"
                    onClick={handleRetryIncorrect}
                    className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-4 py-2.5 text-xs font-semibold text-slate-950 hover:bg-amber-300"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    Retry Incorrect Questions
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setRandomOrderSeed((s) => s + 1)}
                  className="rounded-xl bg-cyan-500 px-4 py-2.5 text-xs font-semibold text-slate-950 hover:bg-cyan-400"
                >
                  Start Fresh Round
                </button>
              </div>
            </div>
          ) : currentQuestion ? (
            <div className="space-y-5">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>
                  Question <strong className="font-mono text-white tabular-nums">{currentIndex + 1}</strong> of{' '}
                  <strong className="font-mono text-white tabular-nums">{sessionQuestions.length}</strong> ·{' '}
                  {currentQuestion.topicTitle} · {currentQuestion.difficulty}
                </span>
              </div>

              {currentQuestion.visualHint && (
                <div className="rounded-xl border border-cyan-500/30 bg-cyan-500/10 p-3 font-mono text-xs text-cyan-200">
                  Visual Cue: {currentQuestion.visualHint}
                </div>
              )}

              <h2 className="font-display text-lg font-semibold leading-snug text-white">
                {currentQuestion.question}
              </h2>

              <div className="grid gap-3">
                {currentQuestion.options.map((opt, idx) => {
                  const chosen = selectedOption === idx;
                  const isCorrect = idx === currentQuestion.correctIndex;
                  let cls = 'border-slate-800 bg-slate-900/60 text-slate-200 hover:border-cyan-400/50';
                  if (submittedCurrent) {
                    if (isCorrect) cls = 'border-emerald-500 bg-emerald-500/15 text-emerald-200 font-semibold';
                    else if (chosen) cls = 'border-rose-500 bg-rose-500/15 text-rose-200';
                  } else if (chosen) {
                    cls = 'border-cyan-400 bg-cyan-500/15 text-white font-semibold';
                  }
                  return (
                    <button
                      key={opt}
                      type="button"
                      disabled={submittedCurrent}
                      onClick={() => setSelectedOption(idx)}
                      className={`flex items-center justify-between rounded-xl border px-4 py-3 text-left text-sm transition-colors ${cls}`}
                    >
                      <span>{opt}</span>
                      {submittedCurrent && isCorrect && <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />}
                      {submittedCurrent && chosen && !isCorrect && <XCircle className="h-4 w-4 text-rose-400 shrink-0" />}
                    </button>
                  );
                })}
              </div>

              {submittedCurrent && (
                <div className="rounded-xl border border-slate-700 bg-slate-900/80 p-4 text-xs leading-relaxed text-slate-200">
                  <strong className="text-cyan-300">Explanation:</strong> {currentQuestion.explanation}
                </div>
              )}

              <div className="flex justify-end gap-3 pt-2">
                {!submittedCurrent ? (
                  <button
                    type="button"
                    disabled={selectedOption === null}
                    onClick={handleSubmitQuestion}
                    className="rounded-xl bg-cyan-500 px-5 py-2.5 text-xs font-semibold text-slate-950 disabled:opacity-40 hover:bg-cyan-400"
                  >
                    Submit Answer
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleNext}
                    className="rounded-xl bg-cyan-500 px-5 py-2.5 text-xs font-semibold text-slate-950 hover:bg-cyan-400"
                  >
                    {currentIndex + 1 < sessionQuestions.length ? 'Next Question' : 'View Results'}
                  </button>
                )}
              </div>
            </div>
          ) : null}
        </section>

        {/* Attempt History & Daily Challenge */}
        <aside className="space-y-5 lg:col-span-4">
          <div className="rounded-2xl border border-indigo-500/30 bg-[#0A142D] p-5">
            <h3 className="font-display text-base font-bold text-white">Daily Engineering Challenge</h3>
            <p className="mt-1 text-xs text-slate-300">
              Complete any quiz round today with ≥ 80% accuracy to unlock the Analytical Ace badge and extend your study streak.
            </p>
            <button
              type="button"
              onClick={() => setSelectedMode('Mixed Tests')}
              className="mt-3 rounded-lg bg-indigo-500 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-400"
            >
              Launch Daily Mixed Test
            </button>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-[#0A142D] p-5">
            <h3 className="font-display text-base font-bold text-white">Recent Attempt History</h3>
            {progress.quizAttempts.length === 0 ? (
              <p className="mt-2 text-xs text-slate-400">
                No quiz attempts recorded yet. Finish your first round to see scores and accuracy here.
              </p>
            ) : (
              <div className="mt-3 space-y-2.5">
                {progress.quizAttempts.slice(0, 6).map((att) => (
                  <div key={att.id} className="rounded-xl border border-slate-800 bg-slate-900/60 p-3 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-white">{att.topicTitle}</span>
                      <span className="font-mono font-semibold text-cyan-300 tabular-nums">{att.accuracy}%</span>
                    </div>
                    <div className="mt-1 text-slate-400 tabular-nums">
                      {att.score}/{att.totalQuestions} correct · {att.durationSeconds}s
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
