'use client';

import { CalendarDays } from 'lucide-react';
import React from 'react';
import { usePrepPulse } from '@/context/PrepPulseContext';
import { formatShortDate, getLastNDaysKeys } from '@/lib/utils';

export function ActivityHeatmap() {
  const { state, now } = usePrepPulse();
  const days = now ? getLastNDaysKeys(30, now) : [];

  const getCellStyle = (count: number) => {
    if (count === 0) return 'bg-zinc-900 border-zinc-800/80 text-zinc-600';
    if (count <= 3) return 'bg-emerald-950/90 border-emerald-700/60 text-emerald-300';
    if (count <= 6) return 'bg-emerald-700/70 border-emerald-500/60 text-emerald-100';
    return 'bg-emerald-500 border-emerald-300 text-zinc-950 font-semibold';
  };

  const totalLast30 = days.reduce(
    (sum, key) => sum + (state.activityByDate[key]?.questionsAnswered ?? 0),
    0,
  );
  const activeDaysCount = days.filter(
    (key) => (state.activityByDate[key]?.questionsAnswered ?? 0) > 0,
  ).length;

  return (
    <div className="rounded-2xl border border-zinc-800/90 bg-zinc-900/50 p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="flex items-center gap-2 text-base font-semibold text-white">
            <CalendarDays className="h-4 w-4 text-emerald-400" />
            30-Day Consistency Heatmap
          </h2>
          <p className="mt-0.5 text-xs text-zinc-400">
            {totalLast30} questions answered across {activeDaysCount} active days in the last 30 days
          </p>
        </div>
        <div className="flex items-center gap-1.5 text-[11px] text-zinc-400">
          <span>Less</span>
          <span className="h-3 w-3 rounded-sm border border-zinc-800 bg-zinc-900" />
          <span className="h-3 w-3 rounded-sm border border-emerald-700/60 bg-emerald-950/90" />
          <span className="h-3 w-3 rounded-sm border border-emerald-500/60 bg-emerald-700/70" />
          <span className="h-3 w-3 rounded-sm border border-emerald-300 bg-emerald-500" />
          <span>More</span>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-10 gap-2 sm:grid-cols-15">
        {days.length === 0
          ? Array.from({ length: 30 }).map((_, idx) => (
              <div
                key={idx}
                className="h-8 animate-pulse rounded-lg border border-zinc-800/80 bg-zinc-900"
              />
            ))
          : days.map((dateKey) => {
              const entry = state.activityByDate[dateKey];
              const count = entry?.questionsAnswered ?? 0;
              const correct = entry?.correctCount ?? 0;
              return (
                <div
                  key={dateKey}
                  title={`${formatShortDate(dateKey)}: ${count} answered (${correct} correct)`}
                  className={`group relative flex h-8 items-center justify-center rounded-lg border text-[10px] transition hover:scale-105 ${getCellStyle(
                    count,
                  )}`}
                >
                  {count > 0 ? count : ''}
                </div>
              );
            })}
      </div>

      {days.length > 0 && (
        <div className="mt-3 flex items-center justify-between text-[11px] text-zinc-500">
          <span>{formatShortDate(days[0])}</span>
          <span>Today ({formatShortDate(days[days.length - 1])})</span>
        </div>
      )}
    </div>
  );
}
