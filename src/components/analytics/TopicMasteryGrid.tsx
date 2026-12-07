import React from 'react';
import { TierBadge } from '@/components/ui/TierBadge';
import { DIVISIONS } from '@/data/taxonomy';
import { TopicStats } from '@/types';

export function TopicMasteryGrid({ topicStats }: { topicStats: TopicStats[] }) {
  return (
    <div className="space-y-6">
      {DIVISIONS.map((div) => {
        const topics = topicStats.filter((t) => t.divisionId === div.id);
        return (
          <section
            key={div.id}
            className="rounded-2xl border border-zinc-800/90 bg-zinc-900/50 p-5"
          >
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-base font-semibold text-white">{div.name}</h3>
                <p className="text-xs text-zinc-400">{div.description}</p>
              </div>
              <span
                className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${div.badgeBg} ${div.badgeText}`}
              >
                {topics.filter((t) => t.attempted > 0).length}/{topics.length} practiced
              </span>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {topics.map((t) => (
                <div
                  key={t.topic}
                  className="rounded-xl border border-zinc-800 bg-zinc-950/70 p-3.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-sm font-medium text-zinc-100">
                      {t.topic}
                    </span>
                    <TierBadge tier={t.tier} compact />
                  </div>

                  <div className="mt-3 flex items-center justify-between text-xs text-zinc-400">
                    <span>
                      {t.correct}/{t.attempted} correct
                    </span>
                    <span className="font-mono text-zinc-200">
                      {t.attempted > 0 ? `${t.accuracy}%` : '—'}
                    </span>
                  </div>

                  <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-zinc-800">
                    <div
                      className={`h-full rounded-full transition-all ${
                        t.accuracy >= 90
                          ? 'bg-emerald-400'
                          : t.accuracy >= 70
                            ? 'bg-indigo-400'
                            : t.accuracy >= 40
                              ? 'bg-amber-400'
                              : 'bg-rose-400'
                      }`}
                      style={{ width: `${t.attempted > 0 ? t.accuracy : 0}%` }}
                    />
                  </div>

                  <div className="mt-2 flex items-center justify-between text-[11px] text-zinc-500">
                    <span>Difficulty-weighted efficiency</span>
                    <span className="font-mono text-zinc-300">
                      {t.attempted > 0 ? `${t.weightedEfficiency}%` : '—'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
