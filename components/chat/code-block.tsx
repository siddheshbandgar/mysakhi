'use client';

import { useState } from 'react';

const LANGUAGE_LABELS: Record<string, string> = {
  ts: 'TypeScript',
  tsx: 'TSX',
  js: 'JavaScript',
  jsx: 'JSX',
  py: 'Python',
  python: 'Python',
  rb: 'Ruby',
  go: 'Go',
  rs: 'Rust',
  rust: 'Rust',
  java: 'Java',
  kt: 'Kotlin',
  swift: 'Swift',
  sh: 'Shell',
  bash: 'Shell',
  zsh: 'Shell',
  json: 'JSON',
  yaml: 'YAML',
  yml: 'YAML',
  toml: 'TOML',
  md: 'Markdown',
  markdown: 'Markdown',
  css: 'CSS',
  html: 'HTML',
  sql: 'SQL',
  graphql: 'GraphQL',
};

/** Beautiful UI Code Block — streamed lines, language, copy. */
export function CodeBlock({
  code,
  language,
  filename,
  writing = false,
}: {
  code: string;
  language?: string;
  filename?: string;
  writing?: boolean;
}) {
  const [copied, setCopied] = useState(false);
  const lines = code.split('\n');
  const lang = language?.toLowerCase() ?? '';
  const label =
    filename || LANGUAGE_LABELS[lang] || (lang ? lang.toUpperCase() : 'Code');

  return (
    <div className="code-block my-3 overflow-hidden rounded-[12px] bg-[var(--code-bg)] shadow-[var(--shadow-hairline)]">
      <div className="flex h-9 items-center gap-2 border-b border-line px-3">
        <span className="min-w-0 truncate font-mono text-[11.5px] text-fg-subtle">
          {label}
        </span>
        {language && filename && (
          <span className="hidden text-[11px] text-fg-faint sm:inline">
            {LANGUAGE_LABELS[lang] ?? lang}
          </span>
        )}
        <span className="ml-auto flex items-center gap-2">
          {writing && (
            <span className="flex items-center gap-1.5 text-[11px] text-accent">
              <span className="breathe size-1.5 rounded-full bg-accent" />
              Writing
            </span>
          )}
          <button
            type="button"
            onClick={async () => {
              await navigator.clipboard.writeText(code);
              setCopied(true);
              window.setTimeout(() => setCopied(false), 1200);
            }}
            className="rounded-[6px] px-1.5 py-0.5 text-[11.5px] text-fg-faint transition-colors hover:bg-[var(--row-hover)] hover:text-fg"
          >
            {copied ? 'Copied' : 'Copy'}
          </button>
        </span>
      </div>
      <pre className="code-block-body m-0 overflow-x-auto px-0 py-2.5 text-[12.5px] leading-[1.65] text-[var(--code-fg)]">
        <code>
          {lines.map((line, index) => (
            <span
              key={index}
              className={`flex min-h-[1.65em] ${
                writing && index === lines.length - 1 ? 'code-line-live' : ''
              }`}
            >
              <span className="w-10 shrink-0 select-none pr-3 text-right font-mono text-[11px] text-fg-faint/70">
                {index + 1}
              </span>
              <span className="flex-1 whitespace-pre pr-4">
                {line.length === 0 ? ' ' : line}
              </span>
            </span>
          ))}
        </code>
      </pre>
    </div>
  );
}
