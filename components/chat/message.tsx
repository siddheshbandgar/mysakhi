'use client';

import type { UIMessage } from 'ai';
import { useState, type ReactNode } from 'react';
import { Mark } from '@/components/mark';
import { ApprovalCard } from './approval-card';
import { FollowUps, suggestFollowUps } from './follow-ups';
import { SelectionActions } from './selection-actions';
import { StreamingText } from './streaming-text';
import { TaskRows } from './task-rows';
import { ThinkingTrace } from './thinking-trace';

type ToolPart = {
  type: string;
  toolName?: string;
  state: string;
  input?: unknown;
  output?: unknown;
  errorText?: string;
};

function isToolPart(part: { type: string }) {
  return part.type === 'dynamic-tool' || part.type.startsWith('tool-');
}

function asTool(part: ToolPart) {
  return {
    toolName: part.toolName ?? part.type.replace(/^tool-/, ''),
    state: part.state,
    input: part.input,
    output: part.output,
    errorText: part.errorText,
  };
}

function extractConnectUrls(output: unknown): string[] {
  const urls: string[] = [];
  const scan = (v: unknown) => {
    if (
      typeof v === 'string' &&
      /^https:\/\/\S+/.test(v) &&
      /connect|auth|link/i.test(v)
    ) {
      urls.push(v);
    } else if (Array.isArray(v)) v.forEach(scan);
    else if (v && typeof v === 'object') Object.values(v).forEach(scan);
  };
  scan(output);
  return [...new Set(urls)].slice(0, 3);
}

export function Message({
  message,
  streaming = false,
  showFollowUps = false,
  userText = '',
  onFollowUp,
}: {
  message: UIMessage;
  streaming?: boolean;
  showFollowUps?: boolean;
  userText?: string;
  onFollowUp?: (text: string) => void;
}) {
  const isUser = message.role === 'user';
  const [copied, setCopied] = useState(false);
  const allText = message.parts
    .filter(part => part.type === 'text')
    .map(part => (part as { text: string }).text)
    .join('\n');
  const lastTextIndex = message.parts.reduce(
    (last, part, index) => (part.type === 'text' ? index : last),
    -1,
  );
  const toolNames = message.parts.flatMap(part => {
    if (isToolPart(part)) {
      const toolPart = part as unknown as ToolPart;
      return [toolPart.toolName ?? toolPart.type.replace(/^tool-/, '')];
    }
    return [];
  });

  if (isUser) {
    return (
      <div
        className="flex justify-end pl-10 sm:pl-24"
        style={{ animation: 'fade-up 400ms var(--ease-swift) both' }}
      >
        <p className="max-w-[88%] text-[15px] leading-[1.55] text-fg sm:max-w-[70%]">
          {allText}
        </p>
      </div>
    );
  }

  const nodes: ReactNode[] = [];
  for (let i = 0; i < message.parts.length; i++) {
    const part = message.parts[i];
    if (part.type === 'text') {
      nodes.push(
        <StreamingText
          key={i}
          text={part.text}
          streaming={streaming && i === lastTextIndex}
        />,
      );
      continue;
    }
    if (part.type === 'reasoning') {
      nodes.push(<ThinkingTrace key={i} text={part.text} />);
      continue;
    }
    if (isToolPart(part)) {
      const start = i;
      const batch: ReturnType<typeof asTool>[] = [];
      while (i < message.parts.length && isToolPart(message.parts[i])) {
        batch.push(asTool(message.parts[i] as unknown as ToolPart));
        i++;
      }
      i--;
      const connectUrls = batch.flatMap(tool =>
        tool.toolName.toUpperCase() === 'COMPOSIO_MANAGE_CONNECTIONS' &&
        tool.state === 'output-available'
          ? extractConnectUrls(tool.output)
          : [],
      );
      nodes.push(
        <div key={start} className="space-y-2">
          <TaskRows parts={batch} />
          {connectUrls.map(url => (
            <ApprovalCard
              key={url}
              title="Connect this app before I can continue."
              body="Sakhi will only use what you authorise, and every step stays visible."
              confirmLabel="Connect app"
              href={url}
            />
          ))}
        </div>,
      );
    }
  }

  return (
    <div
      className="group/message"
      style={{ animation: 'fade-up 400ms var(--ease-swift) both' }}
    >
      <div className="mb-2.5 flex items-center gap-2 text-[12px] text-fg-faint">
        <Mark className="size-3.5" />
        <span className="font-display text-[13px] tracking-tight text-fg-subtle">
          Sakhi
        </span>
      </div>
      <SelectionActions enabled={!streaming} onAction={onFollowUp}>
        <div className="min-w-0 space-y-3">{nodes}</div>
      </SelectionActions>
      {!streaming && allText && (
        <div className="mt-2 flex h-7 items-center gap-0.5 opacity-0 transition-opacity group-hover/message:opacity-100 focus-within:opacity-100">
          <button
            type="button"
            aria-label="Copy response"
            onClick={async () => {
              await navigator.clipboard.writeText(allText);
              setCopied(true);
              window.setTimeout(() => setCopied(false), 1200);
            }}
            className="flex h-7 items-center gap-1.5 rounded-[7px] px-2 text-[11.5px] text-fg-faint transition-colors hover:bg-[var(--row-hover)] hover:text-fg-muted"
          >
            {copied ? <CheckIcon /> : <CopyIcon />}
            {copied ? 'Copied' : 'Copy'}
          </button>
        </div>
      )}
      {showFollowUps && !streaming && onFollowUp && (
        <FollowUps
          items={suggestFollowUps(userText, toolNames)}
          onPick={onFollowUp}
        />
      )}
    </div>
  );
}

function CopyIcon() {
  return (
    <svg viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="1.3">
      <rect x="5.5" y="5.5" width="7" height="7" rx="1.5" />
      <path d="M10.5 5.5V4A1.5 1.5 0 0 0 9 2.5H4A1.5 1.5 0 0 0 2.5 4v5A1.5 1.5 0 0 0 4 10.5h1.5" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="m3 8.2 3.1 3.1L13 4.7" />
    </svg>
  );
}
