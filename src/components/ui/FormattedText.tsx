import React from 'react';

/**
 * Renders inline backtick-wrapped code spans (`code`) as styled monospace pills
 * instead of literal backtick characters.
 */
export function FormattedText({ text }: { text: string }) {
  const parts = text.split(/(`[^`]+`)/g);
  return (
    <>
      {parts.map((part, idx) => {
        if (part.startsWith('`') && part.endsWith('`') && part.length >= 2) {
          return (
            <code
              key={idx}
              className="mx-0.5 rounded bg-zinc-800/90 px-1.5 py-0.5 font-mono text-[0.9em] text-indigo-200 border border-zinc-700/60"
            >
              {part.slice(1, -1)}
            </code>
          );
        }
        return <React.Fragment key={idx}>{part}</React.Fragment>;
      })}
    </>
  );
}
