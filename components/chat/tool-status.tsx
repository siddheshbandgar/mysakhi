'use client';

import { useState } from 'react';
import {
  appsFromExecuteInput,
  logoUrl,
  toolDisplay,
} from '@/lib/tool-display';

type ToolPartLike = {
  toolName: string;
  state:
    | 'input-streaming'
    | 'input-available'
    | 'output-available'
    | 'output-error'
    | string;
  input?: unknown;
  output?: unknown;
  errorText?: string;
};

function AppLogo({ slug, name }: { slug: string; name: string }) {
  const url = logoUrl(slug);
  const [failed, setFailed] = useState(false);
  const ring =
    'h-3.5 w-3.5 shrink-0 rounded-[4px] ring-1 ring-line bg-raised object-contain';
  if (!url || failed) {
    return (
      <span
        className={`${ring} flex items-center justify-center text-[9px] font-semibold uppercase text-fg-muted`}
      >
        {name.charAt(0)}
      </span>
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element -- remote CDN logos
    <img
      src={url}
      alt={name}
      className={ring}
      onError={() => setFailed(true)}
    />
  );
}

/** Compact tool chip — Beautiful UI Tool Chips density. */
export function ToolStatus({ part }: { part: ToolPartLike }) {
  const [open, setOpen] = useState(false);
  const display = toolDisplay(part.toolName);
  const running =
    part.state === 'input-streaming' || part.state === 'input-available';
  const errored = part.state === 'output-error';

  let apps = [display.appSlug];
  let label = running ? display.loading : display.done;
  let chip = display.appName;
  if (part.toolName.toUpperCase() === 'COMPOSIO_MULTI_EXECUTE_TOOL') {
    const found = appsFromExecuteInput(part.input);
    if (found.length > 0) {
      apps = found;
      chip = found.map(s => toolDisplay(`${s}_X`).appName).join(', ');
      label = running ? 'Working' : 'Used';
    }
  }
  if (errored) {
    label = 'Failed';
    chip = display.appName;
  }

  return (
    <div className="rise" style={{ animation: 'fade-up 300ms var(--ease-swift) both' }}>
      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        aria-expanded={open}
        aria-label={`${label} ${chip}`}
        className="group/row -mx-[3px] flex h-7 w-[calc(100%+6px)] min-w-0 max-w-xl items-center gap-2 rounded-lg px-[3px] text-left transition-colors duration-100 hover:bg-[var(--row-hover)]"
      >
        <span className="relative flex size-4 shrink-0 items-center justify-center">
          <span className="flex -space-x-1">
            {apps.slice(0, 3).map(slug => (
              <AppLogo
                key={slug}
                slug={slug}
                name={toolDisplay(`${slug}_X`).appName}
              />
            ))}
          </span>
        </span>

        <span
          className={`shrink-0 text-[12.5px] font-medium ${
            errored ? 'text-danger' : 'text-fg'
          }`}
        >
          {label}
        </span>

        <span
          className={`min-w-0 truncate rounded-md px-1.5 py-0.5 text-[12px] ${
            running
              ? 'bg-[var(--accent-wash)] text-accent'
              : errored
                ? 'bg-[var(--danger-wash)] text-danger'
                : 'bg-overlay text-fg-muted'
          }`}
        >
          {chip}
        </span>

        {running && (
          <span
            aria-hidden="true"
            className="breathe ml-auto h-[5px] w-[5px] shrink-0 rounded-full bg-accent"
          />
        )}

        <svg
          width="12"
          height="12"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className={`shrink-0 text-fg-faint transition-transform duration-200 ${
            running ? '' : 'ml-auto opacity-0 group-hover/row:opacity-100'
          } ${open ? 'rotate-0 opacity-100' : '-rotate-90'}`}
        >
          <path d="M6 9l6 6 6-6" />
        </svg>
      </button>

      {open && (
        <div className="rise mt-1 overflow-hidden rounded-[10px] border border-line bg-panel shadow-[var(--shadow-hairline)]">
          <div className="max-h-64 overflow-auto">
            <Section title={part.toolName} kicker="input">
              {JSON.stringify(part.input, null, 2)}
            </Section>
            {part.output !== undefined && (
              <Section title="Result" kicker="output">
                {JSON.stringify(part.output, null, 2)?.slice(0, 4000)}
              </Section>
            )}
            {part.errorText && (
              <div className="border-t border-line px-3 py-2 text-[12px] text-danger">
                {part.errorText}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function Section({
  title,
  kicker,
  children,
}: {
  title: string;
  kicker: string;
  children: React.ReactNode;
}) {
  return (
    <div className="border-b border-line last:border-b-0">
      <div className="flex items-baseline gap-2 border-b border-line bg-[var(--section-head)] px-3 py-1.5">
        <span className="truncate font-mono text-[11px] text-fg-subtle">
          {title}
        </span>
        <span className="ml-auto shrink-0 text-[11px] text-fg-faint">
          {kicker}
        </span>
      </div>
      <pre className="payload px-3 py-2.5 text-[11.5px]">{children}</pre>
    </div>
  );
}
