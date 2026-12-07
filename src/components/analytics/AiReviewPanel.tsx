'use client';

import {
  AlertTriangle,
  Calendar,
  Loader2,
  Sparkles,
  Target,
} from 'lucide-react';
import React, { useState } from 'react';
import { usePrepPulse } from '@/context/PrepPulseContext';
import { formatShortDate } from '@/lib/utils';
import { AiPerformanceReview, TopicStats } from '@/types';

interface AiReviewPanelProps {
  topicStats: TopicStats[];
  overallAccuracy: number;
  totalAttempted: number;
}

export function AiReviewPanel({
  topicStats,
  overallAccuracy,
  totalAttempted,
}: AiReviewPanelProps) {
  const { state, saveAiReview } = usePrepPulse();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerateReview = async () => {
    setLoading(true);
    setError(null);

    try {
      const recentMistakes = state.attempts
        .filter((a) => !a.isCorrect)
        .slice(0, 10)
        .map((a) => {
          const cached = state.questionBankCache[a.questionId];
          return {
            topic: a.topic,
            divisionId: a.divisionId,
            difficulty: a.difficulty,
            prompt: a.promptSummary,
            keyTakeaway:
              cached?.explanation.keyTakeaway ??
              `Review fundamentals in ${a.topic}.`,
          };
        });

      const res = await fetch('/api/review-performance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topicStats,
          recentMistakes,
          overallAccuracy,
          totalAttempted,
        }),
      });

      if (!res.ok) {
        throw new Error('Failed to generate performance review');
      }

      const data = (await res.json()) as AiPerformanceReview;
      saveAiReview(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to generate review right now.',
      );
    } finally {
      setLoading(false);
    }
  };

  const review = state.latestAiReview;

  return (
    <section className="rounded-2xl border border-indigo-500/30 bg-gradient-to-br from-indigo-950/40 via-zinc-900/90 to-zinc-900 p-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="flex items-center gap-2 text-lg font-bold text-white">
            <Sparkles className="h-5 w-5 text-indigo-400" />
            AI Performance Mentor & 3-Day Study Plan
          </h2>
          <p className="mt-1 text-xs text-zinc-400">
            Analyzes your topic accuracy, difficulty efficiency, and missed questions to pinpoint high-ROI fixes.
          </p>
        </div>

        <button
          type="button"
          onClick={handleGenerateReview}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-500 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/20 transition hover:bg-indigo-400 disabled:opacity-60"
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Analyzing Performance...
            </>
          ) : (
            <>
              <Sparkles className="h-4 w-4" />
              Get AI Review
            </>
          )}
        </button>
      </div>

      {error && (
        <div className="mt-4 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-200">
          {error}
        </div>
      )}

      {review ? (
        <div className="mt-6 space-y-5 animate-pop">
          <div className="rounded-xl border border-zinc-800 bg-zinc-950/70 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-400">
              <span className="font-semibold uppercase tracking-wider text-indigo-300">
                Readiness Summary
              </span>
              <span>
                Generated {formatShortDate(review.generatedAt)} •{' '}
                {review.source === 'ai' ? 'Gemini AI' : 'Smart Heuristic Fallback'}
              </span>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-zinc-200">
              {review.overallReadinessSummary}
            </p>
          </div>

          {/* Weak Areas */}
          <div>
            <h3 className="mb-3 flex items-center gap-1.5 text-sm font-semibold text-amber-300">
              <AlertTriangle className="h-4 w-4" />
              Weak-Area Highlights
            </h3>
            <div className="grid gap-3 md:grid-cols-3">
              {review.weakAreas.map((area, idx) => (
                <div
                  key={`${area.topic}-${idx}`}
                  className="rounded-xl border border-amber-500/25 bg-amber-500/5 p-4"
                >
                  <p className="text-sm font-semibold text-white">{area.topic}</p>
                  <p className="mt-1.5 text-xs leading-relaxed text-zinc-300">
                    {area.diagnosis}
                  </p>
                  <p className="mt-2.5 flex items-start gap-1.5 text-xs font-medium text-emerald-300">
                    <Target className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    <span>{area.focusAction}</span>
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* 3-Day Plan */}
          <div>
            <h3 className="mb-3 flex items-center gap-1.5 text-sm font-semibold text-emerald-300">
              <Calendar className="h-4 w-4" />
              Recommended 3-Day Action Plan
            </h3>
            <div className="grid gap-3 md:grid-cols-3">
              {review.threeDayPlan.map((dayPlan) => (
                <div
                  key={dayPlan.day}
                  className="rounded-xl border border-zinc-800 bg-zinc-950/70 p-4"
                >
                  <span className="text-xs font-bold uppercase tracking-wider text-indigo-400">
                    {dayPlan.day}
                  </span>
                  <h4 className="mt-1 text-sm font-semibold text-white">
                    {dayPlan.theme}
                  </h4>
                  <ul className="mt-2.5 space-y-1.5 text-xs text-zinc-300">
                    {dayPlan.tasks.map((task, tIdx) => (
                      <li key={tIdx} className="flex items-start gap-2">
                        <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" />
                        <span>{task}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="mt-5 rounded-xl border border-dashed border-zinc-800 bg-zinc-950/40 p-5 text-center text-xs text-zinc-400">
          Click <strong>Get AI Review</strong> above to generate personalized weak-area diagnostics and a tailored 3-day placement study plan.
        </div>
      )}
    </section>
  );
}
