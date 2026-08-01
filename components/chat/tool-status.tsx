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
  if (!url || failed) {
    return (
      <span className="flex h-4 w-4 items-center justify-center rounded bg-zinc-700 text-[9px] font-bold text-zinc-300">
        {name.charAt(0)}
      </span>
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element -- remote CDN logos, next/image needs domain config
    <img
      src={url}
      alt={name}
      className="h-4 w-4 rounded"
      onError={() => setFailed(true)}
    />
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

  return (
    <div className="my-2">
      <button
        onClick={() => setOpen(o => !o)}
        aria-expanded={open}
        className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs transition-colors ${
          errored
            ? 'border-red-800 bg-red-950/50 text-red-300'
            : 'border-zinc-700 bg-zinc-900/80 text-zinc-300 hover:border-violet-400/30 hover:bg-zinc-900'
        }`}
      >
        <span className="flex -space-x-1">
          {apps.map(slug => (
            <AppLogo
              key={slug}
              slug={slug}
              name={toolDisplay(slug + '_X').appName}
            />
          ))}
        </span>
        <span>{label}</span>
        {running && (
          <span className="h-2 w-2 animate-pulse rounded-full bg-blue-400" />
        )}
      </button>
      {open && (
        <div className="mt-1 max-h-64 space-y-2 overflow-auto rounded-xl border border-zinc-800 bg-zinc-950 p-3 text-[11px] text-zinc-400">
          <div>
            <div className="mb-1 font-semibold text-zinc-500">
              {part.toolName} — input
            </div>
            <pre className="overflow-x-auto whitespace-pre-wrap break-all">
              {JSON.stringify(part.input, null, 2)}
            </pre>
          </div>
          {part.output !== undefined && (
            <div>
              <div className="mb-1 font-semibold text-zinc-500">output</div>
              <pre className="overflow-x-auto whitespace-pre-wrap break-all">
                {JSON.stringify(part.output, null, 2)?.slice(0, 4000)}
              </pre>
            </div>
          )}
          {part.errorText && (
            <div className="text-red-400">{part.errorText}</div>
          )}
        </div>
      )}
    </div>
  );
}
