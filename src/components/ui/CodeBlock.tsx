'use client';

import { Check, Code2, Copy } from 'lucide-react';
import React, { useMemo, useState } from 'react';
import { CodeLanguage } from '@/types';

interface Token {
  text: string;
  className: string;
}

const KEYWORDS_BY_LANG: Record<CodeLanguage, Set<string>> = {
  javascript: new Set([
    'const', 'let', 'var', 'function', 'return', 'if', 'else', 'for', 'while',
    'async', 'await', 'new', 'class', 'import', 'export', 'from', 'true', 'false',
    'null', 'undefined', 'console', 'Promise', 'setTimeout',
  ]),
  typescript: new Set([
    'const', 'let', 'var', 'function', 'return', 'if', 'else', 'for', 'while',
    'async', 'await', 'new', 'class', 'interface', 'type', 'import', 'export',
    'from', 'true', 'false', 'null', 'undefined', 'string', 'number', 'boolean',
  ]),
  python: new Set([
    'def', 'return', 'if', 'elif', 'else', 'for', 'in', 'while', 'import',
    'from', 'as', 'class', 'True', 'False', 'None', 'and', 'or', 'not',
    'print', 'enumerate', 'range', 'len', 'max', 'min', 'append',
  ]),
  sql: new Set([
    'SELECT', 'FROM', 'WHERE', 'GROUP', 'BY', 'HAVING', 'ORDER', 'ASC', 'DESC',
    'AS', 'JOIN', 'LEFT', 'RIGHT', 'INNER', 'ON', 'COUNT', 'SUM', 'AVG', 'MAX',
    'MIN', 'OVER', 'PARTITION', 'RANK', 'DENSE_RANK', 'ROW_NUMBER', 'LIMIT',
    'AND', 'OR', 'NOT', 'IN', 'BETWEEN',
  ]),
  cpp: new Set([
    'int', 'long', 'double', 'bool', 'char', 'void', 'for', 'while', 'if',
    'else', 'return', 'class', 'struct', 'virtual', 'public', 'private', 'max',
    'min', 'vector', 'const', 'auto', 'true', 'false', 'nullptr',
  ]),
  html: new Set(['script', 'defer', 'async', 'div', 'span', 'header', 'nav', 'src']),
  css: new Set(['display', 'flex', 'grid', 'color', 'background', 'hover', 'before']),
};

function tokenizeLine(line: string, language: CodeLanguage): Token[] {
  const keywords = KEYWORDS_BY_LANG[language] ?? KEYWORDS_BY_LANG.javascript;
  const isSql = language === 'sql';
  const commentRegex = language === 'python' ? /#.*$/ : language === 'sql' ? /--.*$/ : /\/\/.*$/;

  const commentMatch = line.match(commentRegex);
  const codePart = commentMatch ? line.slice(0, commentMatch.index) : line;
  const commentPart = commentMatch ? commentMatch[0] : '';

  const tokens: Token[] = [];
  const regex = /("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`|\b\d+(?:\.\d+)?\b|\b[A-Za-z_][A-Za-z0-9_]*\b)/g;

  let lastIndex = 0;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(codePart)) !== null) {
    if (match.index > lastIndex) {
      tokens.push({
        text: codePart.slice(lastIndex, match.index),
        className: 'text-zinc-300',
      });
    }

    const word = match[0];
    if (
      word.startsWith('"') ||
      word.startsWith("'") ||
      word.startsWith('`')
    ) {
      tokens.push({ text: word, className: 'text-emerald-300' });
    } else if (/^\d/.test(word)) {
      tokens.push({ text: word, className: 'text-amber-300' });
    } else if (
      keywords.has(word) ||
      (isSql && keywords.has(word.toUpperCase()))
    ) {
      tokens.push({ text: word, className: 'text-indigo-300 font-medium' });
    } else {
      tokens.push({ text: word, className: 'text-zinc-100' });
    }

    lastIndex = regex.lastIndex;
  }

  if (lastIndex < codePart.length) {
    tokens.push({
      text: codePart.slice(lastIndex),
      className: 'text-zinc-400',
    });
  }

  if (commentPart) {
    tokens.push({ text: commentPart, className: 'text-zinc-500 italic' });
  }

  return tokens.length > 0 ? tokens : [{ text: ' ', className: 'text-zinc-400' }];
}

export function CodeBlock({
  code,
  language,
}: {
  code: string;
  language: CodeLanguage;
}) {
  const [copied, setCopied] = useState(false);
  const lines = useMemo(() => code.split('\n'), [code]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div className="my-3 overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950/90 shadow-inner">
      <div className="flex items-center justify-between border-b border-zinc-800/80 bg-zinc-900/70 px-3.5 py-2 text-xs text-zinc-400">
        <span className="flex items-center gap-1.5 font-mono uppercase tracking-wider text-zinc-300">
          <Code2 className="h-3.5 w-3.5 text-indigo-400" />
          {language}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          className="flex items-center gap-1 rounded-md px-2 py-0.5 text-zinc-400 transition hover:bg-zinc-800 hover:text-zinc-200"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-emerald-400" />
              <span className="text-emerald-400">Copied</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <pre className="overflow-x-auto p-3.5 text-xs sm:text-sm leading-relaxed font-mono">
        <code>
          {lines.map((line, i) => (
            <div key={i} className="flex">
              <span className="mr-4 inline-block w-5 select-none text-right text-zinc-600">
                {i + 1}
              </span>
              <span className="whitespace-pre">
                {tokenizeLine(line, language).map((tok, j) => (
                  <span key={j} className={tok.className}>
                    {tok.text}
                  </span>
                ))}
              </span>
            </div>
          ))}
        </code>
      </pre>
    </div>
  );
}
