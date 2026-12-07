'use client';

import { ArrowLeft, Swords } from 'lucide-react';
import { useSearchParams } from 'next/navigation';
import React, { Suspense, useMemo, useState } from 'react';
import { QuizRunner, QuizSessionResult } from '@/components/quiz/QuizRunner';
import { QuizConfig, QuizSetup } from '@/components/quiz/QuizSetup';
import { QuizSummary } from '@/components/quiz/QuizSummary';
import { usePrepPulse } from '@/context/PrepPulseContext';
import { DIVISION_MAP } from '@/data/taxonomy';
import { getWeakAndUntestedTopics } from '@/lib/scoring';
import { DivisionId, GenerateQuestionsResponse, Question } from '@/types';

function PracticeArenaInner({
  initialDivision,
}: {
  initialDivision: DivisionId | 'all';
}) {
  const { state, aiEnabled } = usePrepPulse();
  const [config, setConfig] = useState<QuizConfig>({
    divisionId: initialDivision,
    topic: 'all',
    difficulty: 'Medium',
    mode: 'MCQ',
    count: 5,
    focusWeakAreas: true,
  });

  const { weakTopics, untestedTopics } = useMemo(
    () => getWeakAndUntestedTopics(state.attempts),
    [state.attempts],
  );

  const [phase, setPhase] = useState<'setup' | 'running' | 'summary'>('setup');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [fallbackNote, setFallbackNote] = useState<string | null>(null);
  const [result, setResult] = useState<QuizSessionResult | null>(null);

  const handleStartQuiz = async () => {
    setLoading(true);
    setError(null);
    setFallbackNote(null);

    try {
      const seenHashes = Array.from(
        new Set(state.attempts.map((a) => a.contentHash)),
      );
      const seenSummaries = state.attempts
        .slice(0, 60)
        .map((a) => a.promptSummary);
      const missedConcepts = state.attempts
        .filter((a) => !a.isCorrect)
        .slice(0, 10)
        .map((a) => `${a.topic}: ${a.promptSummary}`);

      const res = await fetch('/api/generate-questions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...config,
          seenHashes,
          seenSummaries,
          weakTopics,
          untestedTopics,
          missedConcepts,
        }),
      });

      if (!res.ok) {
        throw new Error('Failed to fetch questions');
      }

      const data = (await res.json()) as GenerateQuestionsResponse;
      if (!data.questions || data.questions.length === 0) {
        throw new Error('No questions returned for this configuration.');
      }

      if (data.fallbackReason && aiEnabled) {
        setFallbackNote(data.fallbackReason);
      }

      setQuestions(data.questions);
      setPhase('running');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to start quiz.');
    } finally {
      setLoading(false);
    }
  };

  const sessionLabel = `${
    config.divisionId === 'all'
      ? 'All Divisions'
      : DIVISION_MAP[config.divisionId].shortName
  } • ${config.topic === 'all' ? 'Mixed Topics' : config.topic} (${config.difficulty})`;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2.5 text-2xl font-bold tracking-tight text-white">
            <Swords className="h-6 w-6 text-indigo-400" />
            Practice Arena
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Configure your division, topic, difficulty, and mode for non-repeating placement drills.
          </p>
        </div>

        {phase !== 'setup' && (
          <button
            type="button"
            onClick={() => {
              setPhase('setup');
              setResult(null);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-800 bg-zinc-900 px-3.5 py-2 text-xs font-medium text-zinc-300 hover:bg-zinc-800 hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Change Settings
          </button>
        )}
      </div>

      {error && (
        <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-200">
          {error}
        </div>
      )}

      {fallbackNote && phase === 'running' && (
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-200">
          {fallbackNote}
        </div>
      )}

      {phase === 'setup' && (
        <QuizSetup
          config={config}
          onChange={setConfig}
          onStart={handleStartQuiz}
          loading={loading}
          aiEnabled={aiEnabled}
          weakTopics={weakTopics}
        />
      )}

      {phase === 'running' && (
        <QuizRunner
          key={questions[0]?.id ?? 'quiz'}
          questions={questions}
          sessionLabel={sessionLabel}
          onComplete={(res) => {
            setResult(res);
            setPhase('summary');
          }}
        />
      )}

      {phase === 'summary' && result && (
        <QuizSummary
          result={result}
          onRestart={() => {
            setPhase('setup');
            setResult(null);
          }}
        />
      )}
    </div>
  );
}

function PracticeArenaContent() {
  const searchParams = useSearchParams();
  const initialDivParam = searchParams.get('division');
  const validInitialDiv: DivisionId | 'all' =
    initialDivParam && initialDivParam in DIVISION_MAP
      ? (initialDivParam as DivisionId)
      : 'all';

  return <PracticeArenaInner key={validInitialDiv} initialDivision={validInitialDiv} />;
}

export default function PracticeArenaPage() {
  return (
    <Suspense
      fallback={
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-8 text-center text-sm text-zinc-400">
          Loading Practice Arena...
        </div>
      }
    >
      <PracticeArenaContent />
    </Suspense>
  );
}
