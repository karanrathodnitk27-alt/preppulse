'use client';

import { Brain, Layers, Play, Sparkles, Target } from 'lucide-react';
import React from 'react';
import { DIVISION_MAP, DIVISIONS } from '@/data/taxonomy';
import { cn } from '@/lib/utils';
import { Difficulty, DivisionId, QuestionMode } from '@/types';

export interface QuizConfig {
  divisionId: DivisionId | 'all';
  topic: string | 'all';
  difficulty: Difficulty;
  mode: QuestionMode;
  count: number;
  focusWeakAreas: boolean;
}

interface QuizSetupProps {
  config: QuizConfig;
  onChange: (next: QuizConfig) => void;
  onStart: () => void;
  loading: boolean;
  aiEnabled: boolean | null;
  weakTopics?: string[];
}

const DIFFICULTIES: Difficulty[] = ['Easy', 'Medium', 'Hard'];
const MODES: Array<{ value: QuestionMode; desc: string }> = [
  { value: 'MCQ', desc: 'Fast conceptual & syntax checks' },
  { value: 'OA Style', desc: 'Code dry-runs, SQL & edge cases' },
  { value: 'Interview Concept', desc: 'Tradeoffs, internals & architecture' },
];
const COUNTS = [3, 5, 8];

export function QuizSetup({
  config,
  onChange,
  onStart,
  loading,
  aiEnabled,
  weakTopics = [],
}: QuizSetupProps) {
  const selectedDiv =
    config.divisionId !== 'all' ? DIVISION_MAP[config.divisionId] : null;

  const handleDivisionChange = (divisionId: DivisionId | 'all') => {
    onChange({
      ...config,
      divisionId,
      topic: 'all',
    });
  };

  return (
    <div className="space-y-6">
      {/* Division Picker */}
      <section className="rounded-2xl border border-zinc-800/90 bg-zinc-900/50 p-5">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-white">
            <Layers className="h-4 w-4 text-indigo-400" />
            1. Select Topic Division
          </h2>
          <span className="text-xs text-zinc-400">
            {aiEnabled ? 'AI Unlimited Mode' : 'Seed Bank Fallback'}
          </span>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <button
            type="button"
            onClick={() => handleDivisionChange('all')}
            className={cn(
              'rounded-xl border p-3.5 text-left transition',
              config.divisionId === 'all'
                ? 'border-indigo-500/60 bg-indigo-500/15 text-white'
                : 'border-zinc-800 bg-zinc-950/60 text-zinc-300 hover:border-zinc-700',
            )}
          >
            <p className="text-sm font-semibold">All Divisions</p>
            <p className="mt-1 text-xs text-zinc-400">Mixed full-stack & CS</p>
          </button>

          {DIVISIONS.map((div) => {
            const active = config.divisionId === div.id;
            return (
              <button
                key={div.id}
                type="button"
                onClick={() => handleDivisionChange(div.id)}
                className={cn(
                  'rounded-xl border p-3.5 text-left transition',
                  active
                    ? 'border-indigo-500/60 bg-indigo-500/15 text-white'
                    : 'border-zinc-800 bg-zinc-950/60 text-zinc-300 hover:border-zinc-700',
                )}
              >
                <p className="text-sm font-semibold">{div.shortName}</p>
                <p className="mt-1 text-xs text-zinc-400">
                  {div.topics.length} sub-topics
                </p>
              </button>
            );
          })}
        </div>

        {/* Sub-topic Picker */}
        <div className="mt-4 border-t border-zinc-800/80 pt-4">
          <p className="mb-2.5 text-xs font-medium uppercase tracking-wider text-zinc-400">
            Specific Sub-topic
          </p>
          {selectedDiv?.groups ? (
            <div className="space-y-3">
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => onChange({ ...config, topic: 'all' })}
                  className={cn(
                    'rounded-lg border px-3 py-1.5 text-xs font-medium transition',
                    config.topic === 'all'
                      ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-200'
                      : 'border-zinc-800 bg-zinc-950 text-zinc-400 hover:text-zinc-200',
                  )}
                >
                  All {selectedDiv.shortName}
                </button>
              </div>
              {selectedDiv.groups.map((grp) => (
                <div key={grp.label} className="flex flex-wrap items-center gap-2">
                  <span className="w-20 text-xs font-semibold text-zinc-400">
                    {grp.label}:
                  </span>
                  {grp.topics.map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => onChange({ ...config, topic: t })}
                      className={cn(
                        'rounded-lg border px-3 py-1.5 text-xs font-medium transition',
                        config.topic === t
                          ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-200'
                          : 'border-zinc-800 bg-zinc-950 text-zinc-300 hover:border-zinc-700',
                      )}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onChange({ ...config, topic: 'all' })}
                className={cn(
                  'rounded-lg border px-3 py-1.5 text-xs font-medium transition',
                  config.topic === 'all'
                    ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-200'
                    : 'border-zinc-800 bg-zinc-950 text-zinc-400 hover:text-zinc-200',
                )}
              >
                All Topics
              </button>
              {(selectedDiv ? selectedDiv.topics : DIVISIONS.flatMap((d) => d.topics)).map(
                (t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => onChange({ ...config, topic: t })}
                    className={cn(
                      'rounded-lg border px-3 py-1.5 text-xs font-medium transition',
                      config.topic === t
                        ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-200'
                        : 'border-zinc-800 bg-zinc-950 text-zinc-300 hover:border-zinc-700',
                    )}
                  >
                    {t}
                  </button>
                ),
              )}
            </div>
          )}
        </div>
      </section>

      {/* Difficulty, Mode, Count */}
      <div className="grid gap-5 lg:grid-cols-3">
        <section className="rounded-2xl border border-zinc-800/90 bg-zinc-900/50 p-5">
          <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-white">
            <Target className="h-4 w-4 text-amber-400" />
            2. Difficulty
          </h2>
          <div className="grid grid-cols-3 gap-2">
            {DIFFICULTIES.map((diff) => (
              <button
                key={diff}
                type="button"
                onClick={() => onChange({ ...config, difficulty: diff })}
                className={cn(
                  'rounded-xl border px-3 py-2.5 text-xs font-semibold transition',
                  config.difficulty === diff
                    ? diff === 'Easy'
                      ? 'border-emerald-500/60 bg-emerald-500/15 text-emerald-200'
                      : diff === 'Medium'
                        ? 'border-amber-500/60 bg-amber-500/15 text-amber-200'
                        : 'border-rose-500/60 bg-rose-500/15 text-rose-200'
                    : 'border-zinc-800 bg-zinc-950 text-zinc-400 hover:text-zinc-200',
                )}
              >
                {diff}
              </button>
            ))}
          </div>
          <p className="mt-3 text-xs text-zinc-400">
            Base XP: Easy (15) • Medium (25) • Hard (40) + Streak bonus
          </p>
        </section>

        <section className="rounded-2xl border border-zinc-800/90 bg-zinc-900/50 p-5">
          <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-white">
            <Brain className="h-4 w-4 text-emerald-400" />
            3. Question Mode
          </h2>
          <div className="space-y-2">
            {MODES.map((m) => (
              <button
                key={m.value}
                type="button"
                onClick={() => onChange({ ...config, mode: m.value })}
                className={cn(
                  'flex w-full items-center justify-between rounded-xl border px-3 py-2 text-left transition',
                  config.mode === m.value
                    ? 'border-indigo-500/60 bg-indigo-500/15 text-white'
                    : 'border-zinc-800 bg-zinc-950 text-zinc-300 hover:border-zinc-700',
                )}
              >
                <span className="text-xs font-semibold">{m.value}</span>
                <span className="text-[11px] text-zinc-400">{m.desc}</span>
              </button>
            ))}
          </div>
        </section>

        <section className="flex flex-col justify-between rounded-2xl border border-zinc-800/90 bg-zinc-900/50 p-5">
          <div>
            <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-white">
              <Sparkles className="h-4 w-4 text-indigo-400" />
              4. Session Length
            </h2>
            <div className="grid grid-cols-3 gap-2">
              {COUNTS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => onChange({ ...config, count: c })}
                  className={cn(
                    'rounded-xl border py-2.5 text-xs font-semibold transition',
                    config.count === c
                      ? 'border-indigo-500/60 bg-indigo-500/15 text-indigo-200'
                      : 'border-zinc-800 bg-zinc-950 text-zinc-400 hover:text-zinc-200',
                  )}
                >
                  {c} Qs
                </button>
              ))}
            </div>

            {config.topic === 'all' && (
              <label className="mt-4 flex cursor-pointer items-start gap-2.5 rounded-xl border border-zinc-800 bg-zinc-950/70 p-3 text-xs">
                <input
                  type="checkbox"
                  checked={config.focusWeakAreas}
                  onChange={(e) =>
                    onChange({ ...config, focusWeakAreas: e.target.checked })
                  }
                  className="mt-0.5 h-4 w-4 rounded border-zinc-700 bg-zinc-900 accent-emerald-500"
                />
                <div>
                  <span className="font-semibold text-zinc-200">
                    Prioritize Weak Areas
                  </span>
                  <p className="mt-0.5 text-[11px] text-zinc-400">
                    {weakTopics.length > 0
                      ? `Emphasizes ${weakTopics.slice(0, 3).join(', ')} + fresh concepts`
                      : 'Emphasizes untested topics & fresh concepts'}
                  </p>
                </div>
              </label>
            )}
          </div>

          <button
            type="button"
            disabled={loading}
            onClick={onStart}
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-emerald-500 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-500/20 transition hover:opacity-95 disabled:opacity-60"
          >
            <Play className="h-4 w-4 fill-current" />
            {loading ? 'Generating Session...' : 'Launch Practice Quiz'}
          </button>
        </section>
      </div>
    </div>
  );
}
