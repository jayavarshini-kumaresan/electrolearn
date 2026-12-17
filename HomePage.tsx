import { ArrowRight, BookOpen, Cpu, FlaskConical, Play, Scale, Search, Sparkles, Trophy, Wrench } from 'lucide-react';
import { useMemo, useState } from 'react';
import { COMPONENTS_DATA } from '../data/componentsData';
import { EXPLORE_CATEGORIES } from '../data/knowledgeCategories';
import { LAWS_AND_THEOREMS } from '../data/lawsData';
import { LEARNING_PATHS, LESSONS } from '../data/lessons';
import { PROJECTS_DATA } from '../data/projectsData';
import { VIRTUAL_LAB_EXPERIMENTS } from '../data/virtualLabPresets';
import { searchElectoLearn, type SearchResultItem } from '../lib/searchEngine';
import { useStudent } from '../context/StudentContext';
import type { NavRoute } from '../types/electolearn';

interface HomePageProps {
  onNavigate: (route: NavRoute, targetId?: string) => void;
  onSelectSearchResult: (item: SearchResultItem) => void;
}

const QUICK_SEARCH_CHIPS = [
  'What is a capacitor?',
  'How does a transistor work?',
  "What is Ohm's Law?",
  'Difference between AC and DC',
  "What is Thevenin's theorem?",
];

export function HomePage({ onNavigate, onSelectSearchResult }: HomePageProps) {
  const { progress } = useStudent();
  const [heroQuery, setHeroQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);

  const liveResults = useMemo(() => searchElectoLearn(heroQuery), [heroQuery]);

  const nextLesson = useMemo(() => {
    return LESSONS.find((l) => !progress.completedLessonIds.includes(l.id)) ?? LESSONS[0];
  }, [progress.completedLessonIds]);

  const overallPercent = Math.round((progress.completedLessonIds.length / LESSONS.length) * 100);

  return (
    <div className="space-y-14 pb-16">
      {/* Hero Section with Aurora Backdrop */}
      <section className="relative overflow-hidden border-b border-slate-800/80 bg-[#050C1D]">
        <div
          aria-hidden="true"
          className="aurora-glow pointer-events-none absolute -top-24 left-1/4 h-96 w-[38rem] rounded-full bg-gradient-to-tr from-cyan-500/20 via-sky-400/15 to-indigo-500/20 blur-3xl"
        />
        <div className="mx-auto grid max-w-[1400px] items-stretch gap-8 px-4 py-10 sm:py-14 lg:grid-cols-12 lg:px-6">
          <div className="flex flex-col justify-center lg:col-span-7">
            <p className="font-mono text-xs font-medium tracking-wider text-cyan-300">
              ElectoLearn · Understand. Experiment. Innovate.
            </p>
            <h1 className="mt-3 max-w-2xl font-display text-3xl font-extrabold tracking-tight text-white [text-wrap:balance] sm:text-5xl">
              Explore Electrical Engineering Beyond Textbooks.
            </h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-300">
              Master electrical and electronics concepts from atomic charge to circuit theorems through
              clear explanations, interactive physics animations, real component tear-downs, and a working virtual breadboard.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('learn', nextLesson.id)}
                className="inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-5 py-3 text-sm font-semibold text-slate-950 hover:bg-cyan-400 transition-colors whitespace-nowrap"
              >
                <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                Start Learning
              </button>
              <button
                type="button"
                onClick={() => onNavigate('components')}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900/70 px-5 py-3 text-sm font-semibold text-slate-100 hover:border-cyan-400/60 hover:text-white transition-colors whitespace-nowrap"
              >
                <Cpu className="h-4 w-4 text-cyan-300" aria-hidden="true" />
                Explore Components
              </button>
            </div>
          </div>

          <div className="relative overflow-hidden rounded-2xl border border-slate-800 bg-slate-950 lg:col-span-5">
            <img
              src="/src/assets/images/hero_aurora_circuit_1797530369355.jpg"
              alt="Precision copper circuit board traces illuminated by electric blue and cyan aurora waves"
              referrerPolicy="no-referrer"
              className="h-64 w-full object-cover lg:h-full"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#050C1D]/90 via-[#050C1D]/20 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-5">
              <p className="text-xs font-medium text-cyan-300">Interactive Engineering Ecosystem</p>
              <p className="mt-1 text-sm font-semibold text-white">
                {LESSONS.length} Structured Lessons · {COMPONENTS_DATA.length} Component Guides · Live Breadboard Solver
              </p>
            </div>
          </div>
        </div>

        {/* Prominent Global Search Bar */}
        <div className="mx-auto max-w-[1400px] px-4 pb-10 lg:px-6">
          <div className="relative rounded-2xl border border-cyan-500/35 bg-[#091532]/95 p-4 shadow-xl">
            <div className="flex items-center gap-3">
              <Search className="h-5 w-5 text-cyan-400 shrink-0" aria-hidden="true" />
              <input
                type="search"
                aria-label="Search ElectoLearn concepts"
                value={heroQuery}
                onFocus={() => setSearchFocused(true)}
                onBlur={() => setTimeout(() => setSearchFocused(false), 180)}
                onChange={(e) => setHeroQuery(e.target.value)}
                placeholder="Search any concept: What is a capacitor? How does a transistor work? What is Ohm's Law?"
                className="w-full bg-transparent text-sm text-white placeholder:text-slate-400 focus:outline-none sm:text-base"
              />
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-slate-800/80 pt-3">
              <span className="text-xs text-slate-400">Try:</span>
              {QUICK_SEARCH_CHIPS.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => {
                    setHeroQuery(chip);
                    setSearchFocused(true);
                  }}
                  className="rounded-lg border border-slate-800 bg-slate-900/80 px-2.5 py-1 text-xs text-slate-300 hover:border-cyan-400/50 hover:text-cyan-200 transition-colors"
                >
                  {chip}
                </button>
              ))}
            </div>

            {heroQuery.trim() && (searchFocused || liveResults.length > 0) && (
              <div className="mt-3 max-h-80 overflow-y-auto rounded-xl border border-slate-800 bg-[#050C1D] divide-y divide-slate-800/80">
                {liveResults.length === 0 ? (
                  <p className="p-4 text-sm text-slate-400">
                    No matching topics for &ldquo;{heroQuery}&rdquo;. Try &ldquo;capacitor&rdquo;, &ldquo;transistor&rdquo;, or &ldquo;Thevenin&rdquo;.
                  </p>
                ) : (
                  liveResults.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => onSelectSearchResult(item)}
                      className="flex w-full items-center justify-between gap-4 px-4 py-3 text-left hover:bg-cyan-500/10 transition-colors"
                    >
                      <div className="min-w-0">
                        <div className="truncate text-sm font-medium text-white">{item.title}</div>
                        <div className="truncate text-xs text-slate-400">
                          {item.group} · {item.subtitle}
                        </div>
                      </div>
                      <ArrowRight className="h-4 w-4 text-cyan-400 shrink-0" aria-hidden="true" />
                    </button>
                  ))
                )}
              </div>
            )}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1400px] space-y-14 px-4 lg:px-6">
        {/* Continue Learning & Progress Preview */}
        <section className="grid gap-6 lg:grid-cols-3">
          <div className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-[#0A142D] p-6 lg:col-span-2">
            <div>
              <p className="text-xs font-medium text-cyan-300">Continue Learning</p>
              <h2 className="mt-1 font-display text-xl font-bold text-white">{nextLesson.title}</h2>
              <p className="mt-2 text-sm text-slate-300">{nextLesson.introduction}</p>
            </div>
            <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-slate-800 pt-4">
              <div className="text-xs text-slate-400">
                {nextLesson.category} · {nextLesson.difficulty} · {nextLesson.durationMinutes} min
              </div>
              <button
                type="button"
                onClick={() => onNavigate('learn', nextLesson.id)}
                className="inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-cyan-400 transition-colors"
              >
                Open Lesson
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-[#0A142D] p-6">
            <div>
              <p className="text-xs font-medium text-cyan-300">Learning Progress Preview</p>
              <div className="mt-3 flex items-baseline justify-between">
                <span className="font-mono text-3xl font-bold text-white tabular-nums">{overallPercent}%</span>
                <span className="font-mono text-xs text-slate-400 tabular-nums">
                  {progress.completedLessonIds.length} / {LESSONS.length} lessons
                </span>
              </div>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-800">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-sky-500 transition-all"
                  style={{ width: `${overallPercent}%` }}
                />
              </div>
              <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
                <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-3">
                  <div className="font-mono text-lg font-semibold text-white tabular-nums">{progress.currentStreak}d</div>
                  <div className="text-slate-400">Current Streak</div>
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-3">
                  <div className="font-mono text-lg font-semibold text-white tabular-nums">{progress.quizAttempts.length}</div>
                  <div className="text-slate-400">Quizzes Taken</div>
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('my-learning')}
              className="mt-4 flex items-center justify-between rounded-xl border border-slate-700 bg-slate-900/60 px-4 py-2.5 text-xs font-semibold text-slate-200 hover:border-cyan-400/50 hover:text-white"
            >
              <span>Open My Learning Dashboard</span>
              <ArrowRight className="h-3.5 w-3.5 text-cyan-400" aria-hidden="true" />
            </button>
          </div>
        </section>

        {/* Daily Concept + Popular Learning Categories */}
        <section className="grid gap-6 lg:grid-cols-12">
          <div className="rounded-2xl border border-indigo-500/30 bg-gradient-to-br from-[#0B1736] to-[#081128] p-6 lg:col-span-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-indigo-300">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              <span>Daily Concept</span>
            </div>
            <h3 className="mt-2 font-display text-lg font-bold text-white">RC Time Constant (τ = R × C)</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              In one time constant τ, a charging capacitor reaches 63.2% of supply voltage—and after 5τ it reaches 99.3% full charge.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('learn', 'lesson-capacitor-charging')}
              className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-300 hover:text-cyan-200"
            >
              Explore interactive RC simulation
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          <div className="lg:col-span-8">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-white">Popular Learning Categories</h2>
              <button
                type="button"
                onClick={() => onNavigate('explore')}
                className="text-xs font-semibold text-cyan-300 hover:text-cyan-200"
              >
                View all {EXPLORE_CATEGORIES.length} categories
              </button>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {EXPLORE_CATEGORIES.slice(0, 6).map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => onNavigate('explore', cat.id)}
                  className="rounded-xl border border-slate-800 bg-[#0A142D] p-4 text-left hover:border-cyan-400/50 transition-colors"
                >
                  <div className="text-xs text-slate-400">{cat.partReference}</div>
                  <div className="mt-1 font-display text-sm font-semibold text-white">{cat.title}</div>
                  <p className="mt-1 line-clamp-2 text-xs text-slate-400">{cat.summary}</p>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Explore Components */}
        <section>
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="font-display text-xl font-bold text-white">Explore Components</h2>
              <p className="text-xs text-slate-400">Physical identification, internal construction, I-V curves, and multimeter testing.</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('components')}
              className="text-xs font-semibold text-cyan-300 hover:text-cyan-200"
            >
              Open Component Explorer
            </button>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {COMPONENTS_DATA.slice(0, 4).map((comp) => (
              <button
                key={comp.id}
                type="button"
                onClick={() => onNavigate('components', comp.id)}
                className="group overflow-hidden rounded-2xl border border-slate-800 bg-[#0A142D] text-left hover:border-cyan-400/50 transition-colors"
              >
                <div className="h-36 w-full overflow-hidden bg-slate-900">
                  {comp.photoUrl ? (
                    <img
                      src={comp.photoUrl}
                      alt={comp.name}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-200"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-cyan-400">
                      <Cpu className="h-10 w-10" />
                    </div>
                  )}
                </div>
                <div className="p-4">
                  <div className="text-xs text-cyan-300">{comp.subcategory}</div>
                  <div className="mt-1 font-display text-base font-semibold text-white">{comp.name}</div>
                  <p className="mt-1 line-clamp-2 text-xs text-slate-400">{comp.summary}</p>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* Laws and Theorems Highlights + Featured Virtual Lab */}
        <section className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-slate-800 bg-[#0A142D] p-6">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Scale className="h-4 w-4 text-cyan-400" aria-hidden="true" />
                <h2 className="font-display text-lg font-bold text-white">Laws and Theorems Highlights</h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('laws')}
                className="text-xs font-semibold text-cyan-300 hover:text-cyan-200"
              >
                All laws
              </button>
            </div>
            <div className="space-y-3">
              {LAWS_AND_THEOREMS.filter((l) => ['ohms-law', 'thevenin-theorem', 'kcl', 'faradays-law'].includes(l.id)).map(
                (law) => (
                  <button
                    key={law.id}
                    type="button"
                    onClick={() => onNavigate('laws', law.id)}
                    className="flex w-full items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-900/50 p-3.5 text-left hover:border-cyan-400/50 transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="text-xs text-slate-400">{law.category}</div>
                      <div className="font-semibold text-white">{law.name}</div>
                      <div className="truncate font-mono text-xs text-cyan-300">{law.formula}</div>
                    </div>
                    <ArrowRight className="h-4 w-4 text-slate-400 shrink-0" aria-hidden="true" />
                  </button>
                ),
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-[#0A142D] p-6">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FlaskConical className="h-4 w-4 text-cyan-400" aria-hidden="true" />
                <h2 className="font-display text-lg font-bold text-white">Featured Virtual Lab Experiments</h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('virtual-lab')}
                className="text-xs font-semibold text-cyan-300 hover:text-cyan-200"
              >
                Open Breadboard Lab
              </button>
            </div>
            <div className="space-y-3">
              {VIRTUAL_LAB_EXPERIMENTS.map((exp) => (
                <button
                  key={exp.id}
                  type="button"
                  onClick={() => onNavigate('virtual-lab', exp.id)}
                  className="flex w-full items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-900/50 p-3.5 text-left hover:border-cyan-400/50 transition-colors"
                >
                  <div className="min-w-0">
                    <div className="text-xs text-slate-400">{exp.difficulty} · {exp.supplyVoltage} V Supply</div>
                    <div className="font-semibold text-white">{exp.title}</div>
                    <div className="truncate text-xs text-slate-400">{exp.objective}</div>
                  </div>
                  <ArrowRight className="h-4 w-4 text-cyan-400 shrink-0" aria-hidden="true" />
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Popular Projects + Practice Your Knowledge */}
        <section className="grid gap-6 lg:grid-cols-12">
          <div className="rounded-2xl border border-slate-800 bg-[#0A142D] p-6 lg:col-span-7">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Wrench className="h-4 w-4 text-cyan-400" aria-hidden="true" />
                <h2 className="font-display text-lg font-bold text-white">Popular Projects — Learn by Building</h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('learn', 'projects')}
                className="text-xs font-semibold text-cyan-300 hover:text-cyan-200"
              >
                All projects
              </button>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {PROJECTS_DATA.slice(0, 4).map((proj) => (
                <button
                  key={proj.id}
                  type="button"
                  onClick={() => onNavigate('learn', `project:${proj.id}`)}
                  className="rounded-xl border border-slate-800 bg-slate-900/50 p-4 text-left hover:border-cyan-400/50 transition-colors"
                >
                  <div className="text-xs text-slate-400">{proj.difficulty} · {proj.estimatedTime}</div>
                  <div className="mt-1 font-semibold text-white">{proj.title}</div>
                  <p className="mt-1 line-clamp-2 text-xs text-slate-400">{proj.introduction}</p>
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-[#0A142D] p-6 lg:col-span-5">
            <div>
              <div className="flex items-center gap-2">
                <Trophy className="h-4 w-4 text-amber-300" aria-hidden="true" />
                <h2 className="font-display text-lg font-bold text-white">Practice Your Knowledge</h2>
              </div>
              <p className="mt-2 text-sm text-slate-300">
                Test yourself across 7 specialized modes: Topic MCQs, Numericals, Component ID, Find the Mistake,
                Formula Challenges, Timed Quizzes, and Semester Exam Prep.
              </p>
              <div className="mt-4 grid grid-cols-2 gap-2 text-xs text-slate-300">
                <div className="rounded-lg border border-slate-800 bg-slate-900/60 px-3 py-2">Topic-wise MCQs</div>
                <div className="rounded-lg border border-slate-800 bg-slate-900/60 px-3 py-2">Numerical Problems</div>
                <div className="rounded-lg border border-slate-800 bg-slate-900/60 px-3 py-2">Find the Mistake</div>
                <div className="rounded-lg border border-slate-800 bg-slate-900/60 px-3 py-2">Semester Prep</div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('practice')}
              className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-cyan-500 px-4 py-3 text-sm font-semibold text-slate-950 hover:bg-cyan-400 transition-colors"
            >
              <BookOpen className="h-4 w-4" aria-hidden="true" />
              Start Practice Session
            </button>
          </div>
        </section>

        {/* Footer */}
        <footer className="border-t border-slate-800/90 pt-8 text-xs text-slate-400">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="font-display text-sm font-bold text-white">ElectoLearn</span>
              <span className="mx-2" aria-hidden="true">·</span>
              <span>Understand. Experiment. Innovate.</span>
            </div>
            <div className="flex flex-wrap gap-4">
              {LEARNING_PATHS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => onNavigate('learn', p.lessonIds[0])}
                  className="hover:text-cyan-300 transition-colors"
                >
                  {p.title}
                </button>
              ))}
              <button type="button" onClick={() => onNavigate('virtual-lab')} className="hover:text-cyan-300">
                Virtual Lab
              </button>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
