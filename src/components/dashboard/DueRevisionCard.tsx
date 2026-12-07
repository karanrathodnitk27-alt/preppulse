'use client';

import { ArrowRight, Clock, Repeat2 } from 'lucide-react';
import Link from 'next/link';
import React from 'react';
import { usePrepPulse } from '@/context/PrepPulseContext';
import { DIVISION_MAP } from '@/data/taxonomy';
import { getDaysUntilDue } from '@/lib/srs';

export function DueRevisionCard() {
  const { dueRevisionItems, allRevisionItems, now } = usePrepPulse();
  const preview =
    dueRevisionItems.length > 0
      ? dueRevisionItems.slice(0, 3)
      : allRevisionItems.slice(0, 3);

  return (
    <div className="flex flex-col justify-between rounded-2xl border border-zinc-800/90 bg-zinc-900/60 p-5">
      <div>
        <div className="flex items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-base font-semibold text-white">
            <Repeat2 className="h-4 w-4 text-amber-400" />
            Due for Revision
          </h2>
          <span
            className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
              dueRevisionItems.length > 0
                ? 'border-amber-500/35 bg-amber-500/15 text-amber-300'
                : 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
            }`}
          >
            {dueRevisionItems.length} Due Today
          </span>
        </div>

        <p className="mt-1 text-xs text-zinc-400">
          {allRevisionItems.length === 0
            ? 'Mistakes and bookmarked questions automatically enter your spaced-repetition queue.'
            : `${allRevisionItems.length} total cards scheduled across 1d → 3d → 7d → 14d intervals.`}
        </p>

        {preview.length > 0 ? (
          <ul className="mt-4 space-y-2.5">
            {preview.map((item) => {
              const daysUntil = now ? getDaysUntilDue(item, now) : 1;
              const divMeta = DIVISION_MAP[item.question.divisionId];
              return (
                <li
                  key={item.question.id}
                  className="rounded-xl border border-zinc-800 bg-zinc-950/70 p-3"
                >
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span
                      className={`rounded px-1.5 py-0.5 font-medium ${divMeta.badgeBg} ${divMeta.badgeText}`}
                    >
                      {item.question.topic}
                    </span>
                    <span className="flex items-center gap-1 text-zinc-400">
                      <Clock className="h-3 w-3" />
                      {daysUntil <= 0 ? 'Due now' : `In ${daysUntil}d`} •{' '}
                      {item.intervalDays}d cycle
                    </span>
                  </div>
                  <p className="mt-1.5 line-clamp-1 text-xs text-zinc-200">
                    {item.question.prompt}
                  </p>
                </li>
              );
            })}
          </ul>
        ) : (
          <div className="mt-4 rounded-xl border border-dashed border-zinc-800 bg-zinc-950/40 p-4 text-center text-xs text-zinc-400">
            Zero pending mistakes! Bookmark tricky questions during practice or miss one to see spaced repetition in action.
          </div>
        )}
      </div>

      <div className="mt-4 flex justify-end">
        <Link
          href="/revision"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-300 transition hover:text-amber-200"
        >
          Open Revision Queue
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </div>
  );
}
