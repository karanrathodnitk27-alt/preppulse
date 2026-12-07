'use client';

import {
  CalendarCheck2,
  CheckCircle2,
  Loader2,
  Play,
  Repeat2,
  Sparkles,
} from 'lucide-react';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { QuizRunner, QuizSessionResult } from '@/components/quiz/QuizRunner';
import { QuizSummary } from '@/components/quiz/QuizSummary';
import { FormattedText } from '@/components/ui/FormattedText';
import { usePrepPulse } from '@/context/PrepPulseContext';
import { DIVISION_MAP } from '@/data/taxonomy';
import { buildDailyMix } from '@/lib/daily-mix';
import { getWeakAndUntestedTopics } from '@/lib/scoring';
import { toLocalDateKey } from '@/lib/utils';
import { GenerateQuestionsResponse, Question } from '@/types';

export default function DailyChallengePage() {
  const { state, now, aiEnabled, markDailyChallengeCompleted } = usePrepPulse();
  const mix = useMemo(() => (now ? buildDailyMix(state, now) : null), [state, now]);
  const { weakTopics, untestedTopics } = useMemo(
    () => getWeakAndUntestedTopics(state.attempts),
    [state.attempts],
  );

  const [aiQuestions, setAiQuestions] = useState<Question[] | null>(null);
  const [loadingAi, setLoadingAi] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [phase, setPhase] = useState<'ready' | 'running' | 'summary'>('ready');
  const [sessionQuestions, setSessionQuestions] = useState<Question[]>([]);
  const [result, setResult] = useState<QuizSessionResult | null>(null);

  const stateRef = useRef(state);
  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  const autoLoadedRef = useRef(false);

  const generateAiDailyMix = useCallback(async () => {
    setLoadingAi(true);
    setAiError(null);
    try {
      const current = stateRef.current;
      const seenHashes = Array.from(
        new Set(current.attempts.map((a) => a.contentHash)),
      );
      const seenSummaries = current.attempts
        .slice(0, 60)
        .map((a) => a.promptSummary);
      const missedConcepts = current.attempts
        .filter((a) => !a.isCorrect)
        .slice(0, 10)
        .map((a) => `${a.topic}: ${a.promptSummary}`);

      const { weakTopics: weak, untestedTopics: untested } =
        getWeakAndUntestedTopics(current.attempts);

      const res = await fetch('/api/generate-questions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          divisionId: 'all',
          topic: 'all',
          difficulty: 'Medium',
          mode: 'MCQ',
          count: 5,
          seenHashes,
          seenSummaries,
          weakTopics: weak,
          untestedTopics: untested,
          missedConcepts,
          focusWeakAreas: true,
        }),
      });
      if (!res.ok) throw new Error('Failed to generate AI Daily Mix');
      const data = (await res.json()) as GenerateQuestionsResponse;
      if (data.source !== 'ai' || !data.questions.length) {
        setAiError(data.fallbackReason || 'Using curated seed mix.');
        return;
      }

      const currentMix = buildDailyMix(current, new Date());
      const revisionSlot = currentMix.questions[currentMix.questions.length - 1];
      const combined = revisionSlot
        ? [...data.questions.slice(0, 5), revisionSlot]
        : data.questions.slice(0, 6);
      setAiQuestions(combined);
      try {
        window.sessionStorage.setItem(
          `preppulse_daily_ai_${toLocalDateKey()}`,
          JSON.stringify(combined),
        );
      } catch {
        // ignore storage errors
      }
    } catch (err) {
      setAiError(
        err instanceof Error ? err.message : 'Unable to generate AI mix.',
      );
    } finally {
      setLoadingAi(false);
    }
  }, []);

  useEffect(() => {
    if (aiEnabled === true && mix && !autoLoadedRef.current && phase === 'ready') {
      autoLoadedRef.current = true;
      void (async () => {
        await Promise.resolve();
        try {
          const cached = window.sessionStorage.getItem(
            `preppulse_daily_ai_${toLocalDateKey()}`,
          );
          if (cached) {
            const parsed = JSON.parse(cached) as Question[];
            if (Array.isArray(parsed) && parsed.length > 0) {
              setAiQuestions(parsed);
              return;
            }
          }
        } catch {
          // ignore
        }
        await generateAiDailyMix();
      })();
    }
  }, [aiEnabled, mix, phase, generateAiDailyMix]);

  const completedToday = now
    ? state.dailyChallengeCompletedDate === toLocalDateKey(now)
    : false;

  if (!mix) {
    return (
      <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-8 text-center text-sm text-zinc-400">
        Preparing your Daily Mix...
      </div>
    );
  }

  const displayedQuestions = aiQuestions ?? mix.questions;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="flex items-center gap-2.5 text-2xl font-bold tracking-tight text-white">
          <CalendarCheck2 className="h-6 w-6 text-indigo-400" />
          Daily Challenge (5 + 1 Mix)
        </h1>
        <p className="mt-1 text-sm text-zinc-400">
          5 non-repeating questions prioritized around your weak areas ({weakTopics.slice(0, 3).join(', ') || untestedTopics.slice(0, 3).join(', ')}) plus 1 spaced-repetition revision check.
        </p>
      </div>

      {phase === 'ready' && (
        <div className="rounded-2xl border border-indigo-500/30 bg-zinc-900/70 p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-400/30 bg-indigo-500/15 px-3 py-1 text-xs font-medium text-indigo-200">
                {loadingAi ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    Curating fresh Gemini AI Daily Mix...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-3.5 w-3.5" />
                    {displayedQuestions.length} Curated Questions Ready{' '}
                    {aiQuestions ? '• Gemini AI' : '• Seed Fallback'}
                  </>
                )}
              </span>
              <h2 className="mt-3 text-xl font-bold text-white">
                Today&apos;s Daily Mix Breakdown
              </h2>
            </div>

            {completedToday && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-300">
                <CheckCircle2 className="h-4 w-4" />
                Completed Today
              </span>
            )}
          </div>

          {aiError && (
            <div className="mt-4 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-200">
              {aiError}
            </div>
          )}

          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {displayedQuestions.map((q, idx) => {
              const divMeta = DIVISION_MAP[q.divisionId];
              const isRevisionSlot = idx === displayedQuestions.length - 1;
              return (
                <div
                  key={q.id}
                  className="rounded-xl border border-zinc-800 bg-zinc-950/70 p-3.5"
                >
                  <div className="flex items-center justify-between text-[11px]">
                    <span
                      className={`rounded px-1.5 py-0.5 font-medium ${divMeta.badgeBg} ${divMeta.badgeText}`}
                    >
                      {q.topic}
                    </span>
                    {isRevisionSlot ? (
                      <span className="inline-flex items-center gap-1 text-amber-300">
                        <Repeat2 className="h-3 w-3" />
                        {mix.includesDueRevision ? 'Due Revision' : 'Bonus Check'}
                      </span>
                    ) : (
                      <span className="text-zinc-500">
                        Slot #{idx + 1} {q.source === 'ai' ? '• AI' : ''}
                      </span>
                    )}
                  </div>
                  <p className="mt-2 line-clamp-2 text-xs text-zinc-300">
                    <FormattedText text={q.prompt} />
                  </p>
                </div>
              );
            })}
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-end gap-3">
            {aiEnabled && (
              <button
                type="button"
                disabled={loadingAi}
                onClick={() => void generateAiDailyMix()}
                className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/35 bg-emerald-500/15 px-4 py-3 text-sm font-semibold text-emerald-200 transition hover:bg-emerald-500/25 disabled:opacity-60"
              >
                {loadingAi ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Generating AI Mix...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" />
                    Regenerate Fresh AI Mix
                  </>
                )}
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                setSessionQuestions(displayedQuestions);
                setPhase('running');
              }}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-emerald-500 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-500/20 transition hover:opacity-95"
            >
              <Play className="h-4 w-4 fill-current" />
              {completedToday ? 'Practice Daily Mix Again' : 'Start Daily Challenge'}
            </button>
          </div>
        </div>
      )}

      {phase === 'running' && (
        <QuizRunner
          key={sessionQuestions[0]?.id ?? 'daily'}
          questions={sessionQuestions}
          sessionLabel="Daily Challenge (5 + 1 Mix)"
          onComplete={(res) => {
            markDailyChallengeCompleted();
            setResult(res);
            setPhase('summary');
          }}
        />
      )}

      {phase === 'summary' && result && (
        <QuizSummary
          result={result}
          title="Daily Challenge Complete!"
          restartLabel="Generate New Daily Mix"
          onRestart={() => {
            setPhase('ready');
            setResult(null);
            if (aiEnabled) {
              void generateAiDailyMix();
            }
          }}
        />
      )}
    </div>
  );
}
