import { AlertCircle, CheckCircle2, Lightbulb, Repeat2 } from 'lucide-react';
import React from 'react';
import { FormattedText } from '@/components/ui/FormattedText';
import { Question } from '@/types';

interface ExplanationPanelProps {
  question: Question;
  selectedIndex: number;
  isCorrect: boolean;
}

const LETTERS = ['A', 'B', 'C', 'D'];

export function ExplanationPanel({
  question,
  selectedIndex,
  isCorrect,
}: ExplanationPanelProps) {
  const { explanation, correctIndex } = question;
  const selectedWrongReason =
    !isCorrect ? explanation.whyWrongByOption[selectedIndex] : null;

  return (
    <div className="animate-pop mt-5 space-y-4 rounded-2xl border border-zinc-800 bg-zinc-950/90 p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          {isCorrect ? (
            <>
              <CheckCircle2 className="h-5 w-5 text-emerald-400" />
              <span className="text-sm font-semibold text-emerald-300">
                Spot on! Option {LETTERS[correctIndex]} is correct.
              </span>
            </>
          ) : (
            <>
              <AlertCircle className="h-5 w-5 text-rose-400" />
              <span className="text-sm font-semibold text-rose-300">
                Not quite — Option {LETTERS[correctIndex]} is correct (you chose{' '}
                {LETTERS[selectedIndex]}).
              </span>
            </>
          )}
        </div>

        {!isCorrect && (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-0.5 text-xs font-medium text-amber-300">
            <Repeat2 className="h-3.5 w-3.5" />
            Added to Revision Queue (1d)
          </span>
        )}
      </div>

      {/* Why Correct */}
      <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-3.5">
        <p className="text-xs font-semibold uppercase tracking-wider text-emerald-300">
          Why {LETTERS[correctIndex]} is Right
        </p>
        <p className="mt-1 text-sm leading-relaxed text-zinc-200">
          <FormattedText text={explanation.whyCorrect} />
        </p>
      </div>

      {/* Why Selected Was Wrong */}
      {selectedWrongReason && (
        <div className="rounded-xl border border-rose-500/20 bg-rose-500/5 p-3.5">
          <p className="text-xs font-semibold uppercase tracking-wider text-rose-300">
            Why Your Choice ({LETTERS[selectedIndex]}) Was Wrong
          </p>
          <p className="mt-1 text-sm leading-relaxed text-zinc-200">
            <FormattedText text={selectedWrongReason} />
          </p>
        </div>
      )}

      {/* Key Takeaway */}
      <div className="rounded-xl border border-indigo-500/25 bg-indigo-500/10 p-3.5">
        <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-indigo-300">
          <Lightbulb className="h-3.5 w-3.5" />
          Key Takeaway
        </p>
        <p className="mt-1 text-sm font-medium text-indigo-100">
          <FormattedText text={explanation.keyTakeaway} />
        </p>
      </div>
    </div>
  );
}
