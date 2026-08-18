'use client';

import { useState } from 'react';

type Source = { label: string; href: string };

export function extractSources(text: string): Source[] {
  const found: Source[] = [];
  const re = /\[([^\]]+)\]\((https?:[^)\s]+)\)/g;
  let match: RegExpExecArray | null;
  while ((match = re.exec(text))) {
    found.push({ label: match[1], href: match[2] });
  }
  const unique = new Map<string, Source>();
  for (const item of found) {
    if (!unique.has(item.href)) unique.set(item.href, item);
  }
  return [...unique.values()].slice(0, 8);
}

/** Beautiful UI context cards — retrieved sources under a streamed answer. */
export function SourceList({ sources }: { sources: Source[] }) {
  const [open, setOpen] = useState(false);
  if (sources.length === 0) return null;

  return (
    <div className="mt-3 max-w-xl">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(value => !value)}
        className="-mx-1.5 flex w-fit items-center gap-2 rounded-[8px] px-1.5 py-1 text-[12.5px] font-medium text-fg-subtle transition-colors hover:bg-[var(--row-hover)] hover:text-fg"
      >
        {sources.length} {sources.length === 1 ? 'source' : 'sources'}
        <svg
          viewBox="0 0 12 12"
          className={`size-2.5 transition-transform ${open ? 'rotate-180' : ''}`}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
        >
          <path d="m2.4 4.2 3.6 3.6 3.6-3.6" />
        </svg>
      </button>
      {open && (
        <ul className="mt-1.5 space-y-1">
          {sources.map(source => (
            <li key={source.href}>
              <a
                href={source.href}
                target="_blank"
                rel="noreferrer"
                className="flex items-start gap-2 rounded-[10px] bg-raised px-2.5 py-2 shadow-[var(--shadow-hairline)] transition-colors hover:bg-overlay"
              >
                <span className="mt-0.5 size-1.5 shrink-0 rounded-full bg-accent" />
                <span className="min-w-0">
                  <span className="block truncate text-[13px] text-fg">
                    {source.label}
                  </span>
                  <span className="block truncate text-[11.5px] text-fg-faint">
                    {prettyHost(source.href)}
                  </span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function prettyHost(href: string) {
  try {
    return new URL(href).hostname.replace(/^www\./, '');
  } catch {
    return href;
  }
}
