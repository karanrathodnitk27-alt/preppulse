import {
  BarChart3,
  Flame,
  Repeat2,
  RotateCcw,
  Trophy,
  Zap,
} from 'lucide-react';
import Link from 'next/link';
import React from 'react';
import { QuizSessionResult } from './QuizRunner';

interface QuizSummaryProps {
  result: QuizSessionResult;
  title?: string;
  onRestart?: () => void;
  restartLabel?: string;
}

export function QuizSummary({
  result,
  title = 'Session Complete!',
  onRestart,
  restartLabel = 'Start Another Quiz',
}: QuizSummaryProps) {
  const accuracy =
    result.total > 0 ? Math.round((result.correct / result.total) * 100) : 0;

  return (
    <div className="mx-auto max-w-2xl animate-pop rounded-2xl border border-zinc-800 bg-zinc-900/70 p-6 sm:p-8 text-center shadow-xl">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500/20 to-indigo-500/20 border border-emerald-500/30 text-emerald-300">
        <Trophy className="h-7 w-7" />
      </div>

      <h2 className="mt-4 text-2xl font-bold text-white">{title}</h2>
      <p className="mt-1 text-sm text-zinc-400">
        You answered {result.correct} out of {result.total} questions correctly.
      </p>

      <div className="mt-6 grid grid-cols-3 gap-3">
        <div className="rounded-xl border border-zinc-800 bg-zinc-950/70 p-4">
          <p className="text-xs text-zinc-400">Accuracy</p>
          <p className="mt-1 text-2xl font-bold text-emerald-400">{accuracy}%</p>
        </div>
        <div className="rounded-xl border border-zinc-800 bg-zinc-950/70 p-4">
          <p className="flex items-center justify-center gap-1 text-xs text-zinc-400">
            <Zap className="h-3.5 w-3.5 text-indigo-400" />
            XP Earned
          </p>
          <p className="mt-1 text-2xl font-bold text-indigo-300">
            +{result.xpEarned}
          </p>
        </div>
        <div className="rounded-xl border border-zinc-800 bg-zinc-950/70 p-4">
          <p className="flex items-center justify-center gap-1 text-xs text-zinc-400">
            <Flame className="h-3.5 w-3.5 text-amber-400" />
            Best Streak
          </p>
          <p className="mt-1 text-2xl font-bold text-amber-300">
            {result.maxStreak}
          </p>
        </div>
      </div>

      {result.mistakesCount > 0 && (
        <div className="mt-5 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3.5 text-xs text-amber-200">
          {result.mistakesCount} missed{' '}
          {result.mistakesCount === 1 ? 'question was' : 'questions were'} saved
          to your <strong>Revision Queue</strong> for spaced-repetition review (1d → 3d → 7d → 14d).
        </div>
      )}

      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        {onRestart && (
          <button
            type="button"
            onClick={onRestart}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-500 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-400"
          >
            <RotateCcw className="h-4 w-4" />
            {restartLabel}
          </button>
        )}
        <Link
          href="/revision"
          className="inline-flex items-center gap-2 rounded-xl border border-zinc-700 bg-zinc-800 px-4 py-2.5 text-sm font-medium text-zinc-100 transition hover:bg-zinc-700"
        >
          <Repeat2 className="h-4 w-4 text-amber-400" />
          View Revision Queue
        </Link>
        <Link
          href="/analytics"
          className="inline-flex items-center gap-2 rounded-xl border border-zinc-800 bg-zinc-950 px-4 py-2.5 text-sm font-medium text-zinc-300 transition hover:border-zinc-700 hover:text-white"
        >
          <BarChart3 className="h-4 w-4 text-emerald-400" />
          Analytics & AI Review
        </Link>
      </div>
    </div>
  );
}
