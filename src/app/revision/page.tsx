'use client';

import {
  ArrowLeft,
  Bookmark,
  CheckCircle2,
  Clock,
  Play,
  Repeat2,
  Trash2,
} from 'lucide-react';
import Link from 'next/link';
import React, { useMemo, useState } from 'react';
import { QuizRunner, QuizSessionResult } from '@/components/quiz/QuizRunner';
import { QuizSummary } from '@/components/quiz/QuizSummary';
import { FormattedText } from '@/components/ui/FormattedText';
import { usePrepPulse } from '@/context/PrepPulseContext';
import { DIVISION_MAP } from '@/data/taxonomy';
import { getDaysUntilDue } from '@/lib/srs';
import { cn, formatShortDate } from '@/lib/utils';
import { Question } from '@/types';

export default function RevisionQueuePage() {
  const { dueRevisionItems, allRevisionItems, removeRevisionItem, now } =
    usePrepPulse();

  const [filter, setFilter] = useState<'all' | 'due' | 'bookmarked'>('all');
  const [activeQuestions, setActiveQuestions] = useState<Question[] | null>(
    null,
  );
  const [sessionLabel, setSessionLabel] = useState('Spaced Repetition Review');
  const [result, setResult] = useState<QuizSessionResult | null>(null);

  const filteredItems = useMemo(() => {
    if (filter === 'due') return dueRevisionItems;
    if (filter === 'bookmarked') {
      return allRevisionItems.filter((item) => item.bookmarked);
    }
    return allRevisionItems;
  }, [allRevisionItems, dueRevisionItems, filter]);

  const masteredCount = allRevisionItems.filter(
    (item) => item.intervalDays === 14 && item.consecutiveCorrect >= 3,
  ).length;

  const startReview = (items: typeof allRevisionItems, label: string) => {
    if (items.length === 0) return;
    setActiveQuestions(items.map((i) => i.question));
    setSessionLabel(label);
    setResult(null);
  };

  if (result) {
    return (
      <div className="space-y-6">
        <QuizSummary
          result={result}
          title="Revision Review Complete!"
          restartLabel="Back to Revision Queue"
          onRestart={() => {
            setResult(null);
            setActiveQuestions(null);
          }}
        />
      </div>
    );
  }

  if (activeQuestions) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="flex items-center gap-2 text-xl font-bold text-white">
            <Repeat2 className="h-5 w-5 text-amber-400" />
            {sessionLabel}
          </h1>
          <button
            type="button"
            onClick={() => setActiveQuestions(null)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-800 bg-zinc-900 px-3.5 py-2 text-xs font-medium text-zinc-300 hover:bg-zinc-800 hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Exit Review
          </button>
        </div>

        <QuizRunner
          key={activeQuestions[0]?.id ?? 'revision'}
          questions={activeQuestions}
          sessionLabel={sessionLabel}
          isRevisionReview
          onComplete={(res) => setResult(res)}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-2.5 text-2xl font-bold tracking-tight text-white">
            <Repeat2 className="h-6 w-6 text-amber-400" />
            Spaced Repetition & Mistake Queue
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Missed or bookmarked questions follow a 1d → 3d → 7d → 14d schedule. Answering right advances the interval; missing resets it to 1 day.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          {dueRevisionItems.length > 0 && (
            <button
              type="button"
              onClick={() =>
                startReview(dueRevisionItems, 'Due Revision Sprint')
              }
              className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-4 py-2.5 text-sm font-semibold text-zinc-950 transition hover:bg-amber-400"
            >
              <Play className="h-4 w-4 fill-current" />
              Review Due ({dueRevisionItems.length})
            </button>
          )}
          {allRevisionItems.length > 0 && (
            <button
              type="button"
              onClick={() =>
                startReview(allRevisionItems, 'Full Queue Practice')
              }
              className="inline-flex items-center gap-2 rounded-xl border border-indigo-500/40 bg-indigo-500/15 px-4 py-2.5 text-sm font-semibold text-indigo-200 transition hover:bg-indigo-500/25"
            >
              <Play className="h-4 w-4" />
              Practice All Queued ({allRevisionItems.length})
            </button>
          )}
        </div>
      </div>

      {/* Queue Stats */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-zinc-800/90 bg-zinc-900/60 p-4">
          <p className="text-xs text-zinc-400">Due Today</p>
          <p className="mt-1 text-2xl font-bold text-amber-300">
            {dueRevisionItems.length}
          </p>
        </div>
        <div className="rounded-2xl border border-zinc-800/90 bg-zinc-900/60 p-4">
          <p className="text-xs text-zinc-400">Total Queued Cards</p>
          <p className="mt-1 text-2xl font-bold text-white">
            {allRevisionItems.length}
          </p>
        </div>
        <div className="rounded-2xl border border-zinc-800/90 bg-zinc-900/60 p-4">
          <p className="text-xs text-zinc-400">14-Day Long-Term Mastered</p>
          <p className="mt-1 text-2xl font-bold text-emerald-400">
            {masteredCount}
          </p>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {(
          [
            { key: 'all', label: `All Queued (${allRevisionItems.length})` },
            { key: 'due', label: `Due Today (${dueRevisionItems.length})` },
            {
              key: 'bookmarked',
              label: `Bookmarked (${
                allRevisionItems.filter((i) => i.bookmarked).length
              })`,
            },
          ] as const
        ).map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setFilter(tab.key)}
            className={cn(
              'rounded-xl border px-3.5 py-1.5 text-xs font-medium transition',
              filter === tab.key
                ? 'border-indigo-500/50 bg-indigo-500/15 text-indigo-200'
                : 'border-zinc-800 bg-zinc-900 text-zinc-400 hover:text-zinc-200',
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* List */}
      {filteredItems.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-zinc-800 bg-zinc-900/30 p-10 text-center">
          <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-400/80" />
          <h2 className="mt-3 text-base font-semibold text-white">
            {filter === 'due'
              ? 'All caught up for today!'
              : 'Your Revision Queue is empty'}
          </h2>
          <p className="mt-1 text-xs text-zinc-400">
            Answer questions in Practice Arena or Daily Challenge — any mistake or bookmarked card is scheduled here automatically.
          </p>
          <Link
            href="/practice"
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-indigo-500 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-400"
          >
            Go to Practice Arena
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredItems.map((item) => {
            const divMeta = DIVISION_MAP[item.question.divisionId];
            const daysUntil = now ? getDaysUntilDue(item, now) : 1;
            return (
              <div
                key={item.question.id}
                className="rounded-2xl border border-zinc-800/90 bg-zinc-900/60 p-4 sm:p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span
                      className={cn(
                        'rounded-full px-2.5 py-0.5 font-medium',
                        divMeta.badgeBg,
                        divMeta.badgeText,
                      )}
                    >
                      {divMeta.shortName} • {item.question.topic}
                    </span>
                    <span className="rounded-full border border-zinc-700 bg-zinc-800 px-2.5 py-0.5 text-zinc-300">
                      {item.question.difficulty}
                    </span>
                    <span className="rounded-full border border-indigo-500/30 bg-indigo-500/10 px-2.5 py-0.5 text-indigo-200">
                      Interval: {item.intervalDays}d
                    </span>
                    {item.bookmarked && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-amber-300">
                        <Bookmark className="h-3 w-3 fill-current" />
                        Bookmarked
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-3 text-xs">
                    <span
                      className={cn(
                        'inline-flex items-center gap-1 font-medium',
                        daysUntil <= 0 ? 'text-amber-300' : 'text-zinc-400',
                      )}
                    >
                      <Clock className="h-3.5 w-3.5" />
                      {daysUntil <= 0
                        ? 'Due Today'
                        : `Next review: ${formatShortDate(item.nextReviewAt)} (${daysUntil}d)`}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeRevisionItem(item.question.id)}
                      title="Remove from Revision Queue"
                      className="rounded-lg p-1.5 text-zinc-500 transition hover:bg-zinc-800 hover:text-rose-400"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <p className="mt-3 text-sm font-medium text-zinc-100">
                  <FormattedText text={item.question.prompt} />
                </p>

                <p className="mt-2 rounded-lg border border-zinc-800 bg-zinc-950/70 px-3 py-2 text-xs text-zinc-400">
                  <strong className="text-indigo-300">Key Takeaway:</strong>{' '}
                  <FormattedText text={item.question.explanation.keyTakeaway} />
                </p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
