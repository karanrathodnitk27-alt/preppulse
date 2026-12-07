'use client';

import {
  BarChart3,
  CalendarCheck2,
  Flame,
  LayoutDashboard,
  Repeat2,
  Swords,
  Zap,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import React from 'react';
import { usePrepPulse } from '@/context/PrepPulseContext';
import { getXpProgressInLevel } from '@/lib/scoring';
import { cn } from '@/lib/utils';

const NAV_ITEMS = [
  { href: '/', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/practice', label: 'Practice Arena', icon: Swords },
  { href: '/revision', label: 'Revision Queue', icon: Repeat2 },
  { href: '/analytics', label: 'Analytics & Reviews', icon: BarChart3 },
  { href: '/daily', label: 'Daily Challenge', icon: CalendarCheck2 },
];

export function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const { state, dueRevisionItems, allRevisionItems } = usePrepPulse();
  const xpInfo = getXpProgressInLevel(state.xp);

  return (
    <aside className="flex h-full w-64 flex-col overflow-y-auto border-r border-zinc-800/80 bg-zinc-950/95 px-4 py-4">
      {/* Brand */}
      <Link
        href="/"
        onClick={onNavigate}
        className="mb-4 flex items-center gap-3 px-2"
      >
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-emerald-500 text-white shadow-lg shadow-indigo-500/20">
          <Zap className="h-5 w-5" />
        </div>
        <div>
          <span className="text-lg font-bold tracking-tight text-white">
            Prep<span className="text-emerald-400">Pulse</span>
          </span>
          <p className="text-[11px] text-zinc-400">Placement & SRS Arena</p>
        </div>
      </Link>

      {/* Level & XP card */}
      <div className="mb-4 rounded-xl border border-zinc-800/90 bg-zinc-900/70 p-3.5">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-indigo-300">
            Level {xpInfo.level}
          </span>
          <span className="font-mono text-zinc-400">{state.xp} XP</span>
        </div>
        <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-zinc-800">
          <div
            className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-emerald-400 transition-all duration-500"
            style={{ width: `${xpInfo.percent}%` }}
          />
        </div>
        <div className="mt-2.5 flex items-center justify-between text-[11px] text-zinc-400">
          <span className="flex items-center gap-1 text-amber-300 font-medium">
            <Flame className="h-3.5 w-3.5" />
            {state.currentStreakDays}d streak
          </span>
          <span>
            {xpInfo.currentLevelXp}/{xpInfo.nextLevelThreshold} XP
          </span>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1.5">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href;
          const showRevisionBadge =
            item.href === '/revision' &&
            (dueRevisionItems.length > 0 || allRevisionItems.length > 0);

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              className={cn(
                'flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition-all',
                active
                  ? 'bg-indigo-500/15 text-indigo-200 border border-indigo-500/30 shadow-sm'
                  : 'text-zinc-400 hover:bg-zinc-900 hover:text-zinc-100 border border-transparent',
              )}
            >
              <span className="flex items-center gap-3">
                <Icon
                  className={cn(
                    'h-4 w-4',
                    active ? 'text-indigo-400' : 'text-zinc-500',
                  )}
                />
                {item.label}
              </span>
              {showRevisionBadge && (
                <span
                  className={cn(
                    'rounded-full px-2 py-0.5 text-[11px] font-semibold',
                    dueRevisionItems.length > 0
                      ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                      : 'bg-zinc-800 text-zinc-300',
                  )}
                >
                  {dueRevisionItems.length > 0
                    ? `${dueRevisionItems.length} due`
                    : allRevisionItems.length}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Footer note */}
      <div className="mt-6 mb-6 rounded-xl border border-zinc-800/70 bg-zinc-900/40 p-3 text-[11px] text-zinc-400">
        <p className="font-medium text-zinc-300">Spaced Repetition Ladder</p>
        <p className="mt-0.5">1d → 3d → 7d → 14d retention loop</p>
      </div>
    </aside>
  );
}
