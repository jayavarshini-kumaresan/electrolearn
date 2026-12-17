import { COMPONENTS_DATA } from '../data/componentsData';
import { EXPLORE_CATEGORIES, FORMULAS_REFERENCE } from '../data/knowledgeCategories';
import { LAWS_AND_THEOREMS } from '../data/lawsData';
import { LESSONS } from '../data/lessons';
import { PRACTICE_QUESTION_BANK } from '../data/practiceData';
import { PROJECTS_DATA } from '../data/projectsData';
import type { NavRoute } from '../types/electolearn';

export interface SearchResultItem {
  id: string;
  title: string;
  subtitle: string;
  group: 'Lessons' | 'Components' | 'Laws & Theorems' | 'Knowledge Topics' | 'Formulas' | 'Projects' | 'Practice';
  route: NavRoute;
  targetId?: string;
  keywords: string[];
}

/**
 * Normalizes natural student queries such as "What is a capacitor?",
 * "How does a transistor work?", or "Difference between AC and DC".
 */
function extractQueryTerms(raw: string): string[] {
  const stopWords = new Set([
    'what', 'is', 'a', 'an', 'the', 'how', 'does', 'do', 'work', 'works',
    'between', 'difference', 'explain', 'about', 'of', 'in', 'to', 'and', 'for',
  ]);
  return raw
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 2 && !stopWords.has(w));
}

export function searchElectoLearn(query: string): SearchResultItem[] {
  const trimmed = query.trim();
  if (!trimmed) return [];
  const terms = extractQueryTerms(trimmed);
  const rawLower = trimmed.toLowerCase();

  const index: SearchResultItem[] = [];

  for (const lesson of LESSONS) {
    index.push({
      id: `res-lesson-${lesson.id}`,
      title: lesson.title,
      subtitle: `${lesson.category} · ${lesson.difficulty} · ${lesson.durationMinutes} min`,
      group: 'Lessons',
      route: 'learn',
      targetId: lesson.id,
      keywords: [lesson.title, lesson.category, lesson.definition, ...lesson.keywords],
    });
  }

  for (const comp of COMPONENTS_DATA) {
    index.push({
      id: `res-comp-${comp.id}`,
      title: `${comp.name} — Construction, Working & Testing`,
      subtitle: `${comp.category} · ${comp.summary}`,
      group: 'Components',
      route: 'components',
      targetId: comp.id,
      keywords: [comp.name, comp.category, comp.subcategory, comp.summary, ...comp.keywords],
    });
  }

  for (const law of LAWS_AND_THEOREMS) {
    index.push({
      id: `res-law-${law.id}`,
      title: law.name,
      subtitle: `${law.category} · ${law.formula}`,
      group: 'Laws & Theorems',
      route: 'laws',
      targetId: law.id,
      keywords: [law.name, law.category, law.shortIdea, law.formula, ...law.keywords],
    });
  }

  for (const cat of EXPLORE_CATEGORIES) {
    index.push({
      id: `res-cat-${cat.id}`,
      title: cat.title,
      subtitle: `${cat.partReference} · ${cat.summary}`,
      group: 'Knowledge Topics',
      route: 'explore',
      targetId: cat.id,
      keywords: [
        cat.title,
        cat.summary,
        ...cat.subtopics.flatMap((s) => [s.groupTitle, ...s.items]),
      ],
    });
  }

  for (const f of FORMULAS_REFERENCE) {
    index.push({
      id: `res-formula-${f.id}`,
      title: `${f.topic}: ${f.formula}`,
      subtitle: `${f.category} · Unit: ${f.unit}`,
      group: 'Formulas',
      route: 'explore',
      targetId: 'formulas-equations',
      keywords: [f.topic, f.formula, f.plainNotation, f.category],
    });
  }

  for (const proj of PROJECTS_DATA) {
    index.push({
      id: `res-proj-${proj.id}`,
      title: proj.title,
      subtitle: `Project · ${proj.difficulty} · ${proj.estimatedTime}`,
      group: 'Projects',
      route: 'learn',
      targetId: `project:${proj.id}`,
      keywords: [proj.title, proj.introduction, ...proj.componentsRequired],
    });
  }

  for (const q of PRACTICE_QUESTION_BANK) {
    index.push({
      id: `res-quiz-${q.id}`,
      title: q.question,
      subtitle: `${q.mode} · ${q.topicTitle}`,
      group: 'Practice',
      route: 'practice',
      targetId: q.mode,
      keywords: [q.question, q.topicTitle, q.mode, q.explanation],
    });
  }

  const scored = index
    .map((item) => {
      const hayTitle = item.title.toLowerCase();
      const hayAll = item.keywords.join(' ').toLowerCase();
      let score = 0;

      if (hayTitle.includes(rawLower)) score += 12;
      else if (hayAll.includes(rawLower)) score += 6;

      for (const term of terms) {
        if (hayTitle.includes(term)) score += 5;
        else if (hayAll.includes(term)) score += 2;
      }

      return { item, score };
    })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 14)
    .map((entry) => entry.item);

  return scored;
}
