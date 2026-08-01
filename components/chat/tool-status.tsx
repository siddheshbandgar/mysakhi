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
  const ring = 'h-[15px] w-[15px] shrink-0 rounded-[4px] ring-1 ring-line';
  if (!url || failed) {
    return (
      <span
        className={`${ring} flex items-center justify-center bg-overlay text-[8px] font-semibold uppercase text-fg-muted`}
      >
        {name.charAt(0)}
      </span>
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element -- remote CDN logos, next/image needs domain config
    <img
      src={url}
      alt={name}
      className={`${ring} object-contain`}
      onError={() => setFailed(true)}
    />
  );
}

function Chevron({ open }: { open: boolean }) {
  return (
    <svg
      viewBox="0 0 12 12"
      aria-hidden="true"
      className={`h-3 w-3 shrink-0 text-fg-faint transition-transform duration-200 ease-swift ${
        open ? 'rotate-180' : ''
      }`}
    >
      <path
        d="M3 4.75 6 7.75l3-3"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function ToolStatus({ part }: { part: ToolPartLike }) {
  const [open, setOpen] = useState(false);
  const display = toolDisplay(part.toolName);
  const running =
    part.state === 'input-streaming' || part.state === 'input-available';
  const errored = part.state === 'output-error';

  // For the generic execute meta-tool, try to surface the real app(s).
  let apps = [display.appSlug];
  let label = running ? display.loading : display.done;
  if (part.toolName.toUpperCase() === 'COMPOSIO_MULTI_EXECUTE_TOOL') {
    const found = appsFromExecuteInput(part.input);
    if (found.length > 0) {
      apps = found;
      const names = found.map(s => toolDisplay(s + '_X').appName).join(', ');
      label = running ? `Working with ${names}` : `Used ${names}`;
    }
  }
  if (errored) label = `Failed: ${display.appName}`;

  const tone = errored
    ? 'border-[var(--danger-line)] bg-[var(--danger-wash)] hover:bg-[var(--danger-wash-hover)]'
    : running
      ? 'border-[var(--accent-line)] bg-[var(--accent-wash)]'
      : 'border-line bg-raised hover:border-line-strong hover:bg-overlay';

  return (
    <div className="rise">
      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        aria-expanded={open}
        aria-label={`${label} — show raw tool call`}
        className={`flex max-w-full items-center gap-2 rounded-lg border py-1.5 pl-2 pr-2.5 text-xs transition-colors duration-200 ${tone}`}
      >
        <span className="flex shrink-0 -space-x-1">
          {apps.map(slug => (
            <AppLogo
              key={slug}
              slug={slug}
              name={toolDisplay(slug + '_X').appName}
            />
          ))}
        </span>

        <span
          className={`truncate ${
            errored
              ? 'text-danger'
              : running
                ? 'sweep font-medium'
                : 'text-fg-muted'
          }`}
        >
          {label}
        </span>

        {running ? (
          <span
            aria-hidden="true"
            className="breathe h-[5px] w-[5px] shrink-0 rounded-full bg-accent"
          />
        ) : errored ? (
          <svg
            viewBox="0 0 12 12"
            aria-hidden="true"
            className="h-3 w-3 shrink-0 text-danger"
          >
            <path
              d="M6 3.2v3.1M6 8.6h.01"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinecap="round"
            />
          </svg>
        ) : (
          <svg
            viewBox="0 0 12 12"
            aria-hidden="true"
            className="h-3 w-3 shrink-0 text-fg-faint"
          >
            <path
              d="M2.6 6.3 4.9 8.6 9.4 4"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        )}

        <span className="ml-0.5 border-l border-line-strong pl-1.5">
          <Chevron open={open} />
        </span>
      </button>

      {open && (
        <div className="rise mt-1.5 overflow-hidden rounded-lg border border-line bg-panel">
          <div className="max-h-72 overflow-auto">
            <Section title={part.toolName} kicker="input">
              {JSON.stringify(part.input, null, 2)}
            </Section>
            {part.output !== undefined && (
              <Section title="Result" kicker="output">
                {JSON.stringify(part.output, null, 2)?.slice(0, 4000)}
              </Section>
            )}
            {part.errorText && (
              <div className="border-t border-line px-3 py-2.5 text-xs text-danger">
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
        <span className="truncate font-mono text-2xs text-fg-subtle">
          {title}
        </span>
        <span className="ml-auto shrink-0 text-2xs uppercase tracking-[0.14em] text-fg-faint">
          {kicker}
        </span>
      </div>
      <pre className="payload px-3 py-2.5">{children}</pre>
    </div>
  );
}
