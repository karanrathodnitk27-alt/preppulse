'use client';

import { BarChart3, RotateCcw } from 'lucide-react';
import React, { useMemo } from 'react';
import { AiReviewPanel } from '@/components/analytics/AiReviewPanel';
import { ProficiencyCharts } from '@/components/analytics/ProficiencyCharts';
import { TopicMasteryGrid } from '@/components/analytics/TopicMasteryGrid';
import { usePrepPulse } from '@/context/PrepPulseContext';
import { computeDivisionStats, computeTopicStats } from '@/lib/scoring';

export default function AnalyticsPage() {
  const { state, resetAllProgress } = usePrepPulse();

  const divisionStats = useMemo(
    () => computeDivisionStats(state.attempts),
    [state.attempts],
  );
  const topicStats = useMemo(
    () => computeTopicStats(state.attempts),
    [state.attempts],
  );

  const totalAttempted = state.attempts.length;
  const totalCorrect = state.attempts.filter((a) => a.isCorrect).length;
  const overallAccuracy =
    totalAttempted > 0 ? Math.round((totalCorrect / totalAttempted) * 100) : 0;

  const proficientOrHigher = topicStats.filter(
    (t) => t.attempted > 0 && (t.tier === 'Proficient' || t.tier === 'Excellent'),
  ).length;

  const handleReset = () => {
    if (
      window.confirm(
        'Reset all local XP, streaks, quiz history, and spaced-repetition items?',
      )
    ) {
      resetAllProgress();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-2.5 text-2xl font-bold tracking-tight text-white">
            <BarChart3 className="h-6 w-6 text-emerald-400" />
            Analytics & AI Performance Reviews
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Track topic accuracy, difficulty-weighted efficiency, proficiency tiers, and personalized Gemini study plans.
          </p>
        </div>

        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-800 bg-zinc-900 px-3.5 py-2 text-xs font-medium text-zinc-400 transition hover:border-rose-500/40 hover:text-rose-300"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset Local Data
        </button>
      </div>

      {/* Tier Legend + Summary */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-zinc-800/90 bg-zinc-900/60 p-4">
          <p className="text-xs text-zinc-400">Questions Solved</p>
          <p className="mt-1 text-2xl font-bold text-white">{totalAttempted}</p>
        </div>
        <div className="rounded-2xl border border-zinc-800/90 bg-zinc-900/60 p-4">
          <p className="text-xs text-zinc-400">Overall Accuracy</p>
          <p className="mt-1 text-2xl font-bold text-emerald-400">
            {totalAttempted > 0 ? `${overallAccuracy}%` : '—'}
          </p>
        </div>
        <div className="rounded-2xl border border-zinc-800/90 bg-zinc-900/60 p-4">
          <p className="text-xs text-zinc-400">Proficient+ Topics</p>
          <p className="mt-1 text-2xl font-bold text-indigo-300">
            {proficientOrHigher} / {topicStats.length}
          </p>
        </div>
        <div className="rounded-2xl border border-zinc-800/90 bg-zinc-900/60 p-4">
          <p className="text-xs text-zinc-400">Tier Scale</p>
          <p className="mt-1.5 text-[11px] leading-relaxed text-zinc-300">
            <span className="text-rose-300">0–39%</span> Beginner •{' '}
            <span className="text-amber-300">40–69%</span> Mid •{' '}
            <span className="text-indigo-300">70–89%</span> Proficient •{' '}
            <span className="text-emerald-300">90–100%</span> Excellent
          </p>
        </div>
      </div>

      {/* Charts */}
      <ProficiencyCharts
        divisionStats={divisionStats}
        topicStats={topicStats}
      />

      {/* AI Review Panel */}
      <AiReviewPanel
        topicStats={topicStats}
        overallAccuracy={overallAccuracy}
        totalAttempted={totalAttempted}
      />

      {/* Per-Topic Mastery Cards */}
      <div>
        <h2 className="mb-4 text-lg font-bold text-white">
          Topic-by-Topic Proficiency Tiers
        </h2>
        <TopicMasteryGrid topicStats={topicStats} />
      </div>
    </div>
  );
}
