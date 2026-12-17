import { ArrowRight, BookOpen, Cpu, Scale, Search } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { COMPONENTS_DATA } from '../data/componentsData';
import {
  BASIC_ELECTRICAL_QUANTITIES,
  EXPLORE_CATEGORIES,
  FORMULAS_REFERENCE,
} from '../data/knowledgeCategories';
import { LAWS_AND_THEOREMS } from '../data/lawsData';
import { LESSONS } from '../data/lessons';
import { searchElectoLearn, type SearchResultItem } from '../lib/searchEngine';
import type { NavRoute } from '../types/electolearn';

interface ExplorePageProps {
  initialCategoryId?: string;
  onNavigate: (route: NavRoute, targetId?: string) => void;
  onSelectSearchResult: (item: SearchResultItem) => void;
}

export function ExplorePage({ initialCategoryId, onNavigate, onSelectSearchResult }: ExplorePageProps) {
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>(
    initialCategoryId && EXPLORE_CATEGORIES.some((c) => c.id === initialCategoryId)
      ? initialCategoryId
      : EXPLORE_CATEGORIES[0].id,
  );
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (initialCategoryId && EXPLORE_CATEGORIES.some((c) => c.id === initialCategoryId)) {
      setSelectedCategoryId(initialCategoryId);
    }
  }, [initialCategoryId]);

  const activeCategory = useMemo(
    () => EXPLORE_CATEGORIES.find((c) => c.id === selectedCategoryId) ?? EXPLORE_CATEGORIES[0],
    [selectedCategoryId],
  );

  const searchResults = useMemo(() => searchElectoLearn(query), [query]);

  return (
    <div className="mx-auto max-w-[1400px] space-y-8 px-4 py-8 lg:px-6">
      <div className="border-b border-slate-800 pb-6">
        <p className="text-xs font-medium text-cyan-300">Searchable Electrical Knowledge Library</p>
        <h1 className="mt-1 font-display text-3xl font-bold text-white">Explore 14 Engineering Knowledge Domains</h1>
        <p className="mt-1 text-sm text-slate-400">
          Search by topic, keyword, formula, or law to jump straight into lessons, components, and equations.
        </p>

        {/* Live Search Box */}
        <div className="mt-5 rounded-2xl border border-cyan-500/30 bg-[#0A142D] p-3.5">
          <div className="flex items-center gap-3">
            <Search className="h-5 w-5 text-cyan-400 shrink-0" aria-hidden="true" />
            <input
              type="search"
              aria-label="Search electrical knowledge library"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search topics, formulas, components, or theorems (e.g. Transistor, RMS, Thevenin)..."
              className="w-full bg-transparent text-sm text-white placeholder:text-slate-400 focus:outline-none"
            />
          </div>

          {query.trim() && (
            <div className="mt-3 max-h-72 overflow-y-auto rounded-xl border border-slate-800 bg-[#050C1D] divide-y divide-slate-800">
              {searchResults.length === 0 ? (
                <p className="p-4 text-xs text-slate-400">No matches found for &ldquo;{query}&rdquo;.</p>
              ) : (
                searchResults.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelectSearchResult(item)}
                    className="flex w-full items-center justify-between gap-4 px-4 py-3 text-left hover:bg-cyan-500/10"
                  >
                    <div className="min-w-0">
                      <div className="truncate text-sm font-medium text-white">{item.title}</div>
                      <div className="truncate text-xs text-slate-400">{item.group} · {item.subtitle}</div>
                    </div>
                    <ArrowRight className="h-4 w-4 text-cyan-400 shrink-0" aria-hidden="true" />
                  </button>
                ))
              )}
            </div>
          )}
        </div>
      </div>

      {/* 14 Categories Grid */}
      <div className="grid gap-6 lg:grid-cols-12">
        <aside className="space-y-2 lg:col-span-4">
          {EXPLORE_CATEGORIES.map((cat, idx) => {
            const active = cat.id === activeCategory.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategoryId(cat.id)}
                className={`flex w-full items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-left text-sm transition-colors ${
                  active
                    ? 'border-cyan-400/60 bg-cyan-500/15 text-white font-semibold'
                    : 'border-slate-800 bg-[#0A142D] text-slate-300 hover:border-slate-700 hover:text-white'
                }`}
              >
                <span className="truncate">
                  {String(idx + 1).padStart(2, '0')}. {cat.title}
                </span>
                <span className="font-mono text-xs text-slate-400 shrink-0">{cat.subtopics.length}</span>
              </button>
            );
          })}
        </aside>

        {/* Active Category Page */}
        <section className="space-y-6 rounded-2xl border border-slate-800 bg-[#0A142D] p-6 lg:col-span-8">
          <div className="border-b border-slate-800 pb-4">
            <div className="text-xs font-medium text-cyan-300">{activeCategory.partReference}</div>
            <h2 className="mt-1 font-display text-2xl font-bold text-white">{activeCategory.title}</h2>
            <p className="mt-1.5 text-sm text-slate-300">{activeCategory.summary}</p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {activeCategory.subtopics.map((group) => (
              <div key={group.groupTitle} className="rounded-xl border border-slate-800 bg-slate-900/50 p-4">
                <h3 className="font-display text-sm font-semibold text-cyan-300">{group.groupTitle}</h3>
                <ul className="mt-2.5 space-y-1.5 text-xs text-slate-300">
                  {group.items.map((topic) => (
                    <li key={topic} className="flex items-start gap-2">
                      <span className="text-cyan-400">•</span>
                      <span>{topic}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          {/* Special Embedded Reference Tables for Quantities & Formulas */}
          {activeCategory.id === 'electrical-quantities' && (
            <div className="overflow-x-auto rounded-xl border border-slate-800">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-900 text-slate-300">
                  <tr>
                    <th className="px-3 py-2.5 font-mono">#</th>
                    <th className="px-3 py-2.5">Electrical Quantity</th>
                    <th className="px-3 py-2.5 font-mono">Symbol</th>
                    <th className="px-3 py-2.5">SI Unit</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80 bg-[#060E22] text-slate-200">
                  {BASIC_ELECTRICAL_QUANTITIES.map((row) => (
                    <tr key={row.no} className="hover:bg-slate-900/60">
                      <td className="px-3 py-2 font-mono text-slate-400 tabular-nums">{row.no}</td>
                      <td className="px-3 py-2 font-medium">{row.quantity}</td>
                      <td className="px-3 py-2 font-mono text-cyan-300">{row.symbol}</td>
                      <td className="px-3 py-2 text-slate-300">{row.unit}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {activeCategory.id === 'formulas-equations' && (
            <div className="grid gap-3 sm:grid-cols-2">
              {FORMULAS_REFERENCE.map((f) => (
                <div key={f.id} className="rounded-xl border border-slate-800 bg-[#060E22] p-4">
                  <div className="text-xs text-slate-400">{f.category}</div>
                  <div className="mt-0.5 font-semibold text-white">{f.topic}</div>
                  <div className="mt-2 font-mono text-sm font-semibold text-cyan-300">{f.formula}</div>
                  <div className="mt-1 text-xs text-slate-400">{f.plainNotation} · Unit: {f.unit}</div>
                </div>
              ))}
            </div>
          )}

          {/* Cross-linked Lessons, Components & Laws */}
          <div className="grid gap-4 border-t border-slate-800 pt-5 sm:grid-cols-3">
            <div>
              <h4 className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-slate-300">
                <BookOpen className="h-3.5 w-3.5 text-cyan-400" aria-hidden="true" />
                Related Lessons
              </h4>
              <div className="space-y-1.5">
                {activeCategory.relatedLessonIds.map((id) => {
                  const l = LESSONS.find((item) => item.id === id);
                  if (!l) return null;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => onNavigate('learn', id)}
                      className="block w-full truncate rounded-lg border border-slate-800 bg-slate-900/50 px-2.5 py-1.5 text-left text-xs text-cyan-300 hover:border-cyan-400/50"
                    >
                      {l.title}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <h4 className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-slate-300">
                <Cpu className="h-3.5 w-3.5 text-cyan-400" aria-hidden="true" />
                Matching Components
              </h4>
              <div className="space-y-1.5">
                {activeCategory.relatedComponentIds.map((id) => {
                  const c = COMPONENTS_DATA.find((item) => item.id === id);
                  if (!c) return null;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => onNavigate('components', id)}
                      className="block w-full truncate rounded-lg border border-slate-800 bg-slate-900/50 px-2.5 py-1.5 text-left text-xs text-cyan-300 hover:border-cyan-400/50"
                    >
                      {c.name}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <h4 className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-slate-300">
                <Scale className="h-3.5 w-3.5 text-cyan-400" aria-hidden="true" />
                Related Laws
              </h4>
              <div className="space-y-1.5">
                {activeCategory.relatedLawIds.map((id) => {
                  const law = LAWS_AND_THEOREMS.find((item) => item.id === id);
                  if (!law) return null;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => onNavigate('laws', id)}
                      className="block w-full truncate rounded-lg border border-slate-800 bg-slate-900/50 px-2.5 py-1.5 text-left text-xs text-cyan-300 hover:border-cyan-400/50"
                    >
                      {law.name}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
