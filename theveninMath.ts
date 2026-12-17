import type { ActivityDayRecord, QuizAttemptRecord } from '../types/electolearn';

export interface TheveninCircuitParams {
  vs: number; // Source voltage (V)
  r1: number; // Series resistor (Ohms)
  r2: number; // Shunt resistor (Ohms)
  rLoad: number; // Load resistor (Ohms)
}

export interface TheveninResult {
  vTh: number;
  rTh: number;
  iLoadMa: number;
  vLoad: number;
  pLoadMw: number;
  maxPowerMw: number;
  isMaxPowerMatched: boolean;
}

/**
 * Computes exact Thevenin equivalent and load response for a voltage-divider linear network:
 * Vs in series with R1, with R2 in parallel across output terminals A-B, driving R_load.
 */
export function solveTheveninCircuit(params: TheveninCircuitParams): TheveninResult {
  const { vs, r1, r2, rLoad } = params;
  const safeR1 = Math.max(1, r1);
  const safeR2 = Math.max(1, r2);
  const safeRL = Math.max(1, rLoad);

  const vTh = vs * (safeR2 / (safeR1 + safeR2));
  const rTh = (safeR1 * safeR2) / (safeR1 + safeR2);
  const iLoadA = vTh / (rTh + safeRL);
  const vLoad = iLoadA * safeRL;
  const pLoadW = iLoadA * iLoadA * safeRL;
  const maxPowerW = (vTh * vTh) / (4 * rTh);

  return {
    vTh: Number(vTh.toFixed(2)),
    rTh: Number(rTh.toFixed(2)),
    iLoadMa: Number((iLoadA * 1000).toFixed(2)),
    vLoad: Number(vLoad.toFixed(2)),
    pLoadMw: Number((pLoadW * 1000).toFixed(2)),
    maxPowerMw: Number((maxPowerW * 1000).toFixed(2)),
    isMaxPowerMatched: Math.abs(safeRL - rTh) / rTh <= 0.05,
  };
}

export function calculateQuizAccuracy(score: number, totalQuestions: number): number {
  if (totalQuestions <= 0) return 0;
  return Math.round((score / totalQuestions) * 100);
}

/**
 * Computes current and longest streaks from recorded activity days (`actionsCount > 0`),
 * evaluated relative to `todayKey` (YYYY-MM-DD).
 */
export function computeStreaksFromActivity(
  activityDays: Record<string, ActivityDayRecord>,
  todayKey: string,
): { currentStreak: number; longestStreak: number; activeDaysCount: number } {
  const activeDates = Object.values(activityDays)
    .filter((d) => d.actionsCount > 0 || d.minutes > 0)
    .map((d) => d.dateKey)
    .sort();

  const activeSet = new Set(activeDates);
  const activeDaysCount = activeSet.size;
  if (activeDaysCount === 0) {
    return { currentStreak: 0, longestStreak: 0, activeDaysCount: 0 };
  }

  const prevDayKey = (dateStr: string): string => {
    const dt = new Date(`${dateStr}T00:00:00Z`);
    dt.setUTCDate(dt.getUTCDate() - 1);
    return dt.toISOString().slice(0, 10);
  };

  // Compute longest streak across sorted activeDates
  let longestStreak = 1;
  let run = 1;
  for (let i = 1; i < activeDates.length; i++) {
    if (prevDayKey(activeDates[i]) === activeDates[i - 1]) {
      run += 1;
      if (run > longestStreak) longestStreak = run;
    } else {
      run = 1;
    }
  }

  // Compute current streak ending today or yesterday
  let cursor = activeSet.has(todayKey)
    ? todayKey
    : activeSet.has(prevDayKey(todayKey))
    ? prevDayKey(todayKey)
    : null;

  let currentStreak = 0;
  while (cursor && activeSet.has(cursor)) {
    currentStreak += 1;
    cursor = prevDayKey(cursor);
  }

  return { currentStreak, longestStreak, activeDaysCount };
}

export function extractWeakTopics(attempts: QuizAttemptRecord[]): { topic: string; avgAccuracy: number }[] {
  const byTopic = new Map<string, { sum: number; count: number }>();
  for (const att of attempts) {
    const current = byTopic.get(att.topicTitle) ?? { sum: 0, count: 0 };
    byTopic.set(att.topicTitle, { sum: current.sum + att.accuracy, count: current.count + 1 });
    for (const wt of att.weakTopics) {
      const wCur = byTopic.get(wt) ?? { sum: 0, count: 0 };
      byTopic.set(wt, { sum: wCur.sum + att.accuracy, count: wCur.count + 1 });
    }
  }
  return Array.from(byTopic.entries())
    .map(([topic, data]) => ({
      topic,
      avgAccuracy: Math.round(data.sum / data.count),
    }))
    .filter((item) => item.avgAccuracy < 80)
    .sort((a, b) => a.avgAccuracy - b.avgAccuracy)
    .slice(0, 6);
}
