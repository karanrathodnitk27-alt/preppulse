'use client';

import {
  ArrowRight,
  Award,
  Flame,
  Repeat2,
  Swords,
  Target,
  Zap,
} from 'lucide-react';
import Link from 'next/link';
import React, { useMemo } from 'react';
import { ActivityHeatmap } from '@/components/dashboard/ActivityHeatmap';
import { DailyMixCard } from '@/components/dashboard/DailyMixCard';
import { DueRevisionCard } from '@/components/dashboard/DueRevisionCard';
import { TierBadge } from '@/components/ui/TierBadge';
import { usePrepPulse } from '@/context/PrepPulseContext';
import { DIVISIONS } from '@/data/taxonomy';
import { computeDivisionStats, getXpProgressInLevel } from '@/lib/scoring';

export default function DashboardPage() {
  const { state, dueRevisionItems } = usePrepPulse();
  const divisionStats = useMemo(
    () => computeDivisionStats(state.attempts),
    [state.attempts],
  );

  const totalAttempted = state.attempts.length;
  const totalCorrect = state.attempts.filter((a) => a.isCorrect).length;
  const overallAccuracy =
    totalAttempted > 0 ? Math.round((totalCorrect / totalAttempted) * 100) : 0;
  const xpInfo = getXpProgressInLevel(state.xp);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Placement Command Center
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Build long-term technical recall with AI quizzes, mastery tiers, and spaced repetition.
          </p>
        </div>

        <Link
          href="/practice"
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-zinc-950 shadow-lg shadow-emerald-500/20 transition hover:bg-emerald-400"
        >
          <Swords className="h-4 w-4" />
          Quick Practice
        </Link>
      </div>

      {/* Top KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-zinc-800/90 bg-zinc-900/60 p-4">
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span>Experience & Level</span>
            <Zap className="h-4 w-4 text-indigo-400" />
          </div>
          <p className="mt-2 text-2xl font-bold text-white">
            Level {xpInfo.level}
          </p>
          <p className="mt-1 text-xs text-zinc-400">
            {state.xp} total XP ({250 - xpInfo.currentLevelXp} XP to next)
          </p>
        </div>

        <div className="rounded-2xl border border-zinc-800/90 bg-zinc-900/60 p-4">
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span>Daily Streak</span>
            <Flame className="h-4 w-4 text-amber-400" />
          </div>
          <p className="mt-2 text-2xl font-bold text-amber-300">
            {state.currentStreakDays} {state.currentStreakDays === 1 ? 'Day' : 'Days'}
          </p>
          <p className="mt-1 text-xs text-zinc-400">
            Best streak: {state.longestStreakDays} days
          </p>
        </div>

        <div className="rounded-2xl border border-zinc-800/90 bg-zinc-900/60 p-4">
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span>Overall Accuracy</span>
            <Target className="h-4 w-4 text-emerald-400" />
          </div>
          <p className="mt-2 text-2xl font-bold text-emerald-400">
            {totalAttempted > 0 ? `${overallAccuracy}%` : '—'}
          </p>
          <p className="mt-1 text-xs text-zinc-400">
            {totalCorrect}/{totalAttempted} questions solved correctly
          </p>
        </div>

        <div className="rounded-2xl border border-zinc-800/90 bg-zinc-900/60 p-4">
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span>Due for Revision</span>
            <Repeat2 className="h-4 w-4 text-amber-400" />
          </div>
          <p className="mt-2 text-2xl font-bold text-white">
            {dueRevisionItems.length}
          </p>
          <p className="mt-1 text-xs text-zinc-400">
            {Object.keys(state.revisionQueue).length} total in SRS queue
          </p>
        </div>
      </div>

      {/* Daily Mix + Due Revision */}
      <div className="grid gap-6 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <DailyMixCard />
        </div>
        <div className="lg:col-span-2">
          <DueRevisionCard />
        </div>
      </div>

      {/* 4 Divisions Overview */}
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-base font-semibold text-white">
            <Award className="h-4 w-4 text-indigo-400" />
            Placement Divisions
          </h2>
          <Link
            href="/analytics"
            className="text-xs font-medium text-indigo-300 hover:text-indigo-200"
          >
            Full Topic Breakdown →
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {DIVISIONS.map((div) => {
            const stats = divisionStats.find((s) => s.divisionId === div.id)!;
            return (
              <div
                key={div.id}
                className="flex flex-col justify-between rounded-2xl border border-zinc-800/90 bg-zinc-900/50 p-5 transition hover:border-zinc-700"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-base font-semibold text-white">
                      {div.name}
                    </h3>
                    <TierBadge tier={stats.tier} compact />
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">
                    {div.description}
                  </p>

                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {div.topics.map((t) => (
                      <span
                        key={t}
                        className="rounded-md border border-zinc-800 bg-zinc-950/70 px-2 py-0.5 text-[11px] text-zinc-300"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-zinc-800/80 pt-3 text-xs">
                  <span className="text-zinc-400">
                    {stats.attempted > 0
                      ? `${stats.accuracy}% accuracy (${stats.attempted} ${
                          stats.attempted === 1 ? 'attempt' : 'attempts'
                        })`
                      : 'Not practiced yet'}
                  </span>
                  <Link
                    href={`/practice?division=${div.id}`}
                    className="inline-flex items-center gap-1 font-semibold text-indigo-300 hover:text-indigo-200"
                  >
                    Practice
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 30-day Consistency Heatmap */}
      <ActivityHeatmap />
    </div>
  );
}
