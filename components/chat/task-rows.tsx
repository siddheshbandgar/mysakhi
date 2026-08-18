'use client';

import { useState } from 'react';
import {
  appsFromExecuteInput,
  toolDisplay,
} from '@/lib/tool-display';
import { ToolStatus } from './tool-status';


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

type Row = {
  part: ToolPartLike;
  title: string;
  meta: string;
  status: 'running' | 'failed' | 'completed';
  nested: { title: string; meta: string }[];
};

/** Beautiful UI Task Rows — numbered live work, not a spinner stack. */
export function TaskRows({ parts }: { parts: ToolPartLike[] }) {
  if (parts.length === 0) return null;
  if (parts.length === 1) {
    return <ToolStatus part={parts[0]} />;
  }

  const rows = parts.map(toRow);

  return (
    <ol className="max-w-xl divide-y divide-line overflow-hidden rounded-[12px] bg-raised shadow-[var(--shadow-hairline)]">
      {rows.map((row, index) => (
        <TaskRow key={`${row.part.toolName}-${index}`} index={index + 1} row={row} />
      ))}
    </ol>
  );
}

function TaskRow({ index, row }: { index: number; row: Row }) {
  const [open, setOpen] = useState(row.status === 'failed');

  return (
    <li>
      <button
        type="button"
        onClick={() => setOpen(value => !value)}
        aria-expanded={open}
        className="flex w-full items-start gap-3 px-3 py-2.5 text-left transition-colors hover:bg-[var(--row-hover)]"
      >
        <span className="mt-0.5 w-4 shrink-0 font-mono text-[11px] text-fg-faint">
          {index}
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex items-baseline gap-2">
            <span className="text-[13.5px] font-medium text-fg">{row.title}</span>
            <span className="truncate text-[12px] text-fg-faint">{row.meta}</span>
          </span>
          {row.nested.length > 0 && (
            <span className="mt-1.5 flex flex-col gap-1">
              {row.nested.map(child => (
                <span
                  key={child.title}
                  className="flex items-baseline gap-2 pl-0.5 text-[12.5px] text-fg-muted"
                >
                  <span className="size-1 shrink-0 rounded-full bg-fg-faint" />
                  <span className="truncate">{child.title}</span>
                  {child.meta && (
                    <span className="ml-auto shrink-0 text-[11px] text-fg-faint">
                      {child.meta}
                    </span>
                  )}
                </span>
              ))}
            </span>
          )}
        </span>
        <StatusMark status={row.status} />
      </button>
      {open && (
        <div className="border-t border-line bg-panel">
          <pre className="payload max-h-48 overflow-auto px-3 py-2.5 text-[11.5px]">
            {JSON.stringify(
              {
                input: row.part.input,
                output: row.part.output,
                error: row.part.errorText,
              },
              null,
              2,
            )?.slice(0, 4000)}
          </pre>
        </div>
      )}
    </li>
  );
}

function StatusMark({ status }: { status: Row['status'] }) {
  if (status === 'running') {
    return (
      <span className="mt-1 flex shrink-0 items-center gap-1.5 text-[11px] text-accent">
        <span className="breathe size-1.5 rounded-full bg-accent" />
        Running
      </span>
    );
  }
  if (status === 'failed') {
    return (
      <span className="mt-1 shrink-0 text-[11px] font-medium text-danger">
        Failed
      </span>
    );
  }
  return (
    <span className="mt-1 shrink-0 text-[11px] text-fg-faint">Completed</span>
  );
}

function toRow(part: ToolPartLike): Row {
  const display = toolDisplay(part.toolName);
  const running =
    part.state === 'input-streaming' || part.state === 'input-available';
  const failed = part.state === 'output-error';
  const nested = nestedFrom(part);
  return {
    part,
    title: running ? display.loading : failed ? display.done : display.done,
    meta: metaFrom(part, display.appName),
    status: failed ? 'failed' : running ? 'running' : 'completed',
    nested,
  };
}

function nestedFrom(part: ToolPartLike): { title: string; meta: string }[] {
  if (part.toolName.toUpperCase() !== 'COMPOSIO_MULTI_EXECUTE_TOOL') return [];
  const slugs = appsFromExecuteInput(part.input);
  return slugs.map(slug => {
    const display = toolDisplay(`${slug}_X`);
    return { title: display.appName, meta: display.done };
  });
}

function metaFrom(part: ToolPartLike, fallback: string): string {
  const fromInput = shortField(part.input);
  if (fromInput) return fromInput;
  const fromOutput = countish(part.output);
  if (fromOutput) return fromOutput;
  return fallback;
}

function shortField(value: unknown): string | null {
  if (!value || typeof value !== 'object') return null;
  const record = value as Record<string, unknown>;
  for (const key of [
    'query',
    'q',
    'subject',
    'title',
    'to',
    'path',
    'url',
    'name',
  ]) {
    const item = record[key];
    if (typeof item === 'string' && item.trim()) {
      return item.trim().slice(0, 42);
    }
  }
  return null;
}

function countish(value: unknown): string | null {
  if (Array.isArray(value)) return `${value.length}`;
  if (value && typeof value === 'object') {
    const record = value as Record<string, unknown>;
    for (const key of ['count', 'total', 'length', 'n']) {
      if (typeof record[key] === 'number') return String(record[key]);
    }
    if (Array.isArray(record.data)) return `${record.data.length}`;
    if (Array.isArray(record.items)) return `${record.items.length}`;
  }
  return null;
}
