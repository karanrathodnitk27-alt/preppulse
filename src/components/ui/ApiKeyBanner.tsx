'use client';

import { KeyRound, Sparkles, X } from 'lucide-react';
import React from 'react';
import { usePrepPulse } from '@/context/PrepPulseContext';

export function ApiKeyBanner() {
  const { aiEnabled, bannerDismissed, dismissBanner } = usePrepPulse();

  if (aiEnabled !== false || bannerDismissed) return null;

  return (
    <div className="mb-5 flex items-start justify-between gap-3 rounded-xl border border-amber-500/25 bg-amber-500/10 px-4 py-3 text-sm text-amber-100">
      <div className="flex items-start gap-3">
        <div className="mt-0.5 rounded-lg bg-amber-500/20 p-1.5 text-amber-300">
          <KeyRound className="h-4 w-4" />
        </div>
        <div>
          <p className="font-medium text-amber-200 flex items-center gap-1.5">
            Running in Seed Bank Fallback Mode
            <Sparkles className="h-3.5 w-3.5 text-amber-300" />
          </p>
          <p className="mt-0.5 text-xs text-amber-200/80">
            All 32 curated placement questions, spaced repetition, and analytics work right out of the box. Add{' '}
            <code className="rounded bg-zinc-900/80 px-1.5 py-0.5 font-mono text-[11px] text-amber-200">
              GEMINI_API_KEY
            </code>{' '}
            in <code className="rounded bg-zinc-900/80 px-1.5 py-0.5 font-mono text-[11px] text-amber-200">.env.local</code>{' '}
            to unlock unlimited AI-generated questions and Gemini performance reviews.
          </p>
        </div>
      </div>
      <button
        type="button"
        onClick={dismissBanner}
        aria-label="Dismiss API key banner"
        className="rounded-lg p-1 text-amber-300/70 transition hover:bg-amber-500/20 hover:text-amber-100"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
