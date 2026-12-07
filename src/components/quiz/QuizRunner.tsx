'use client';

import {
  ArrowRight,
  Bookmark,
  CheckCircle2,
  Flame,
  Sparkles,
  XCircle,
  Zap,
} from 'lucide-react';
import React, { useState } from 'react';
import { CodeBlock } from '@/components/ui/CodeBlock';
import { FormattedText } from '@/components/ui/FormattedText';
import { usePrepPulse } from '@/context/PrepPulseContext';
import { DIVISION_MAP } from '@/data/taxonomy';
import { calculateQuestionXp } from '@/lib/scoring';
import { cn } from '@/lib/utils';
import { Question } from '@/types';
import { ExplanationPanel } from './ExplanationPanel';

export interface QuizSessionResult {
  total: number;
  correct: number;
  xpEarned: number;
  maxStreak: number;
  mistakesCount: number;
}

interface QuizRunnerProps {
  questions: Question[];
  sessionLabel: string;
  isRevisionReview?: boolean;
  onComplete: (result: QuizSessionResult) => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

export function QuizRunner({
  questions,
  sessionLabel,
  isRevisionReview = false,
  onComplete,
}: QuizRunnerProps) {
  const { state, recordAttempt, toggleBookmark } = usePrepPulse();
  const [index, setIndex] = useState(0);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [inSessionStreak, setInSessionStreak] = useState(0);
  const [maxStreak, setMaxStreak] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [sessionXp, setSessionXp] = useState(0);
  const [mistakesCount, setMistakesCount] = useState(0);
  const [lastXpPopup, setLastXpPopup] = useState<number | null>(null);

  const current = questions[index];
  if (!current) return null;

  const isAnswered = selectedIndex !== null;
  const isCorrect = isAnswered && selectedIndex === current.correctIndex;
  const divMeta = DIVISION_MAP[current.divisionId];
  const isBookmarked = Boolean(state.revisionQueue[current.id]?.bookmarked);
  const progressPct = Math.round(((index + (isAnswered ? 1 : 0)) / questions.length) * 100);

  const handleSelect = (optIdx: number) => {
    if (isAnswered) return;
    setSelectedIndex(optIdx);

    const right = optIdx === current.correctIndex;
    const nextStreak = right ? inSessionStreak + 1 : 0;
    const earned = calculateQuestionXp(current.difficulty, right, inSessionStreak);

    setInSessionStreak(nextStreak);
    setMaxStreak((prev) => Math.max(prev, nextStreak));
    if (right) {
      setCorrectCount((c) => c + 1);
    } else {
      setMistakesCount((m) => m + 1);
    }
    setSessionXp((x) => x + earned);
    setLastXpPopup(earned);

    recordAttempt({
      question: current,
      selectedIndex: optIdx,
      isCorrect: right,
      xpEarned: earned,
      isRevisionReview,
    });
  };

  const handleNext = () => {
    if (index + 1 >= questions.length) {
      onComplete({
        total: questions.length,
        correct: correctCount,
        xpEarned: sessionXp,
        maxStreak,
        mistakesCount,
      });
      return;
    }
    setIndex((i) => i + 1);
    setSelectedIndex(null);
    setLastXpPopup(null);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      {/* Header status & progress */}
      <div className="rounded-2xl border border-zinc-800/90 bg-zinc-900/60 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-zinc-200">{sessionLabel}</span>
            <span className="text-zinc-500">•</span>
            <span className="text-zinc-400">
              Question {index + 1} of {questions.length}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-0.5 font-semibold text-amber-300">
              <Flame className="h-3.5 w-3.5" />
              {inSessionStreak} Streak
            </span>
            <span className="inline-flex items-center gap-1 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-2.5 py-0.5 font-semibold text-indigo-200">
              <Zap className="h-3.5 w-3.5 text-indigo-400" />
              +{sessionXp} XP
            </span>
            {lastXpPopup !== null && (
              <span
                className={cn(
                  'animate-pop rounded-full px-2 py-0.5 font-bold',
                  isCorrect
                    ? 'bg-emerald-500/20 text-emerald-300'
                    : 'bg-zinc-800 text-zinc-300',
                )}
              >
                +{lastXpPopup}
              </span>
            )}
          </div>
        </div>

        <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-zinc-800">
          <div
            className="h-full rounded-full bg-gradient-to-r from-indigo-500 via-emerald-400 to-emerald-500 transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* Question Card */}
      <div className="rounded-2xl border border-zinc-800/90 bg-zinc-900/70 p-6 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span
              className={cn(
                'rounded-full px-2.5 py-0.5 font-medium',
                divMeta.badgeBg,
                divMeta.badgeText,
              )}
            >
              {divMeta.shortName} • {current.topic}
            </span>
            <span
              className={cn(
                'rounded-full border px-2.5 py-0.5 font-medium',
                current.difficulty === 'Easy'
                  ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                  : current.difficulty === 'Medium'
                    ? 'border-amber-500/30 bg-amber-500/10 text-amber-300'
                    : 'border-rose-500/30 bg-rose-500/10 text-rose-300',
              )}
            >
              {current.difficulty}
            </span>
            <span className="rounded-full border border-zinc-700 bg-zinc-800/80 px-2.5 py-0.5 text-zinc-300">
              {current.mode}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full border border-zinc-800 bg-zinc-950 px-2 py-0.5 text-[11px] text-zinc-400">
              <Sparkles className="h-3 w-3 text-indigo-400" />
              {current.source === 'ai' ? 'AI Generated' : 'Seed Bank'}
            </span>
          </div>

          <button
            type="button"
            onClick={() => toggleBookmark(current)}
            title={isBookmarked ? 'Remove bookmark' : 'Bookmark for revision'}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition',
              isBookmarked
                ? 'border-amber-500/40 bg-amber-500/15 text-amber-300'
                : 'border-zinc-800 bg-zinc-950 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200',
            )}
          >
            <Bookmark
              className={cn('h-3.5 w-3.5', isBookmarked && 'fill-current')}
            />
            {isBookmarked ? 'Saved' : 'Bookmark'}
          </button>
        </div>

        <h3 className="mt-4 text-base sm:text-lg font-medium leading-relaxed text-white">
          <FormattedText text={current.prompt} />
        </h3>

        {current.codeSnippet && (
          <CodeBlock
            code={current.codeSnippet.code}
            language={current.codeSnippet.language}
          />
        )}

        {/* Options */}
        <div className="mt-5 space-y-2.5">
          {current.options.map((opt, idx) => {
            const isSelected = selectedIndex === idx;
            const isCorrectOption = idx === current.correctIndex;

            let cardStyle =
              'border-zinc-800 bg-zinc-950/70 text-zinc-200 hover:border-indigo-500/50 hover:bg-zinc-900';

            if (isAnswered) {
              if (isCorrectOption) {
                cardStyle =
                  'border-emerald-500/70 bg-emerald-500/15 text-emerald-100 shadow-sm shadow-emerald-500/10';
              } else if (isSelected) {
                cardStyle =
                  'border-rose-500/70 bg-rose-500/15 text-rose-100';
              } else {
                cardStyle = 'border-zinc-800/60 bg-zinc-950/40 text-zinc-500';
              }
            }

            return (
              <button
                key={idx}
                type="button"
                disabled={isAnswered}
                onClick={() => handleSelect(idx)}
                className={cn(
                  'flex w-full items-center justify-between gap-3 rounded-xl border px-4 py-3.5 text-left text-sm transition-all',
                  cardStyle,
                  !isAnswered && 'cursor-pointer active:scale-[0.995]',
                )}
              >
                <div className="flex items-start gap-3">
                  <span
                    className={cn(
                      'mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border text-xs font-bold',
                      isAnswered && isCorrectOption
                        ? 'border-emerald-400 bg-emerald-500 text-zinc-950'
                        : isAnswered && isSelected
                          ? 'border-rose-400 bg-rose-500 text-white'
                          : 'border-zinc-700 bg-zinc-900 text-zinc-300',
                    )}
                  >
                    {OPTION_LETTERS[idx]}
                  </span>
                  <span className="leading-relaxed">
                    <FormattedText text={opt} />
                  </span>
                </div>

                {isAnswered && isCorrectOption && (
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400" />
                )}
                {isAnswered && isSelected && !isCorrectOption && (
                  <XCircle className="h-5 w-5 shrink-0 text-rose-400" />
                )}
              </button>
            );
          })}
        </div>

        {/* Instant Explanation */}
        {isAnswered && (
          <>
            <ExplanationPanel
              question={current}
              selectedIndex={selectedIndex!}
              isCorrect={isCorrect}
            />

            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={handleNext}
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-400"
              >
                {index + 1 >= questions.length ? 'Finish Session' : 'Next Question'}
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
