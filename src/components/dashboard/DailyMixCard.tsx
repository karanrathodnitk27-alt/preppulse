'use client';

import { ArrowRight, CheckCircle2, Flame, Sparkles } from 'lucide-react';
import Link from 'next/link';
import React, { useMemo } from 'react';
import { usePrepPulse } from '@/context/PrepPulseContext';
import { buildDailyMix } from '@/lib/daily-mix';
import { toLocalDateKey } from '@/lib/utils';

export function DailyMixCard() {
  const { state, now } = usePrepPulse();
  const mix = useMemo(() => (now ? buildDailyMix(state, now) : null), [state, now]);
  const completedToday = now
    ? state.dailyChallengeCompletedDate === toLocalDateKey(now)
    : false;

  if (!mix) {
    return (
      <div className="h-56 animate-pulse rounded-2xl border border-indigo-500/20 bg-zinc-900/60 p-5" />
    );
  }

  return (
    <div className="relative overflow-hidden rounded-2xl border border-indigo-500/30 bg-gradient-to-br from-indigo-950/60 via-zinc-900/90 to-zinc-900 p-5 shadow-lg shadow-indigo-950/20">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-400/30 bg-indigo-500/15 px-2.5 py-0.5 text-xs font-medium text-indigo-200">
            <Sparkles className="h-3.5 w-3.5 text-indigo-300" />
            Daily Mix • 5 + 1 Curated
          </span>
          <h2 className="mt-3 text-xl font-bold text-white">
            Today&apos;s Placement Workout
          </h2>
          <p className="mt-1 text-sm text-zinc-300">
            5 targeted questions across your weakest topics + 1{' '}
            {mix.includesDueRevision ? 'due spaced-repetition card' : 'bonus retention check'}.
          </p>
        </div>

        {completedToday ? (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-300">
            <CheckCircle2 className="h-4 w-4" />
            Completed Today
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-xs font-semibold text-amber-300">
            <Flame className="h-3.5 w-3.5" />
            +150 XP Potential
          </span>
        )}
      </div>

      <div className="mt-4 flex flex-wrap gap-1.5">
        {mix.weakTopicsTargeted.map((topic) => (
          <span
            key={topic}
            className="rounded-md border border-zinc-700/80 bg-zinc-900/80 px-2 py-0.5 text-xs text-zinc-300"
          >
            {topic}
          </span>
        ))}
      </div>

      <div className="mt-5 flex items-center justify-between">
        <span className="text-xs text-zinc-400">
          {mix.questions.length} questions • ~5 min sprint
        </span>
        <Link
          href="/daily"
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-400"
        >
          {completedToday ? 'Replay Daily Mix' : 'Start Daily Mix'}
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
