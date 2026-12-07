'use client';

import {
  CheckCircle2,
  KeyRound,
  Loader2,
  Sparkles,
  Swords,
  X,
  XCircle,
} from 'lucide-react';
import Link from 'next/link';
import React, { useState } from 'react';
import { usePrepPulse } from '@/context/PrepPulseContext';

export function AiStatusModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const { aiEnabled } = usePrepPulse();
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);

  if (!open) return null;

  const handleTestAi = async () => {
    setTesting(true);
    setTestResult(null);
    try {
      const res = await fetch('/api/generate-questions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          divisionId: 'dsa',
          topic: 'Arrays',
          difficulty: 'Easy',
          mode: 'MCQ',
          count: 1,
          seenHashes: [],
          seenSummaries: [],
        }),
      });
      const data = (await res.json()) as {
        source?: string;
        fallbackReason?: string;
      };
      if (data.source === 'ai') {
        setTestResult({
          ok: true,
          message: 'Gemini AI responded with a live generated question!',
        });
      } else {
        setTestResult({
          ok: false,
          message:
            data.fallbackReason ||
            'Fell back to Seed Bank. Check GEMINI_API_KEY in .env.local.',
        });
      }
    } catch {
      setTestResult({
        ok: false,
        message: 'Could not reach /api/generate-questions.',
      });
    } finally {
      setTesting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-black/75 backdrop-blur-sm"
        onClick={onClose}
      />

      <div className="relative z-10 w-full max-w-md animate-pop rounded-2xl border border-zinc-800 bg-zinc-950 p-6 shadow-2xl">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-lg font-bold text-white">
            <Sparkles className="h-5 w-5 text-emerald-400" />
            Gemini AI Status
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close AI status modal"
            className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 rounded-xl border border-zinc-800 bg-zinc-900/70 p-4">
          <div className="flex items-center gap-2.5 text-sm font-medium">
            {aiEnabled ? (
              <>
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                <span className="text-emerald-300">
                  GEMINI_API_KEY detected (.env.local)
                </span>
              </>
            ) : (
              <>
                <KeyRound className="h-4 w-4 text-amber-400" />
                <span className="text-amber-300">
                  Running in Seed Bank Fallback Mode
                </span>
              </>
            )}
          </div>
          <p className="mt-2 text-xs leading-relaxed text-zinc-400">
            {aiEnabled
              ? 'Practice Arena and Analytics AI Reviews automatically call Gemini (gemini-3.5-flash-lite) for unlimited non-repeating questions and personalized 3-day study plans.'
              : 'Add GEMINI_API_KEY=your_key to .env.local and restart the dev server to unlock unlimited AI questions.'}
          </p>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => void handleTestAi()}
            disabled={testing}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-emerald-500/35 bg-emerald-500/15 px-4 py-2.5 text-xs font-semibold text-emerald-200 transition hover:bg-emerald-500/25 disabled:opacity-60"
          >
            {testing ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Testing Gemini...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                Test Live AI
              </>
            )}
          </button>

          <Link
            href="/practice"
            onClick={onClose}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-indigo-500 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-indigo-400"
          >
            <Swords className="h-4 w-4" />
            Practice Arena
          </Link>
        </div>

        {testResult && (
          <div
            className={`mt-4 flex items-start gap-2 rounded-xl border p-3 text-xs ${
              testResult.ok
                ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-200'
                : 'border-rose-500/30 bg-rose-500/10 text-rose-200'
            }`}
          >
            {testResult.ok ? (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
            ) : (
              <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
            )}
            <span>{testResult.message}</span>
          </div>
        )}
      </div>
    </div>
  );
}
