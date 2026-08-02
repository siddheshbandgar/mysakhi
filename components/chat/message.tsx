'use client';

import type { UIMessage } from 'ai';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Mark } from '@/components/mark';
import { ToolStatus } from './tool-status';

// Pull OAuth/connect links out of MANAGE_CONNECTIONS output so the user
// gets a proper "Connect app" card instead of hunting through JSON.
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

function ConnectCard({ url }: { url: string }) {
  return (
    <a
      href={url}
      target="_blank"
      rel="noreferrer"
      className="group flex w-fit items-center gap-3 rounded-xl border border-[var(--accent-line)] bg-[var(--accent-wash)] py-2.5 pl-4 pr-3 text-base font-medium text-accent transition-colors hover:border-[var(--accent-line-hover)] hover:bg-[var(--accent-wash-hover)]"
    >
      <span>Connect app</span>
      <span className="text-sm font-normal text-fg-subtle">
        authorize in a new tab
      </span>
      <svg viewBox="0 0 12 12" aria-hidden="true" className="h-3.5 w-3.5">
        <path
          d="M4.2 2.4h5.4v5.4M9.6 2.4 2.4 9.6"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </a>
  );
}

export function Message({ message }: { message: UIMessage }) {
  const isUser = message.role === 'user';

  if (isUser) {
    const text = message.parts
      .filter(p => p.type === 'text')
      .map(p => (p as { text: string }).text)
      .join('');
    return (
      <div className="rise flex justify-end pl-10">
        <div className="max-w-[85%] rounded-2xl rounded-br-md border border-line bg-raised px-4 py-3 text-md leading-relaxed text-fg sm:max-w-[78%]">
          <p className="whitespace-pre-wrap">{text}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="rise flex items-start gap-4">
      <span
        aria-hidden="true"
        className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-line bg-raised text-fg-subtle"
      >
        <Mark className="h-4 w-4" mono />
      </span>
      <div className="min-w-0 flex-1 space-y-3.5">
        {message.parts.map((part, i) => {
          if (part.type === 'text') {
            return (
              <div key={i} className="md">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                  {part.text}
                </ReactMarkdown>
              </div>
            );
          }
          if (part.type === 'reasoning') {
            return (
              <div key={i} className="border-l-[3px] border-line-strong pl-4">
                <p className="mb-1.5 text-sm font-medium text-fg-subtle">
                  Reasoning
                </p>
                <p className="text-base leading-7 text-fg-muted">{part.text}</p>
              </div>
            );
          }
          const isToolPart =
            part.type === 'dynamic-tool' || part.type.startsWith('tool-');
          if (isToolPart) {
            const toolPart = part as unknown as {
              type: string;
              toolName?: string;
              state: string;
              input?: unknown;
              output?: unknown;
              errorText?: string;
            };
            const toolName =
              toolPart.toolName ?? toolPart.type.replace(/^tool-/, '');
            const connectUrls =
              toolName.toUpperCase() === 'COMPOSIO_MANAGE_CONNECTIONS' &&
              toolPart.state === 'output-available'
                ? extractConnectUrls(toolPart.output)
                : [];
            return (
              <div key={i} className="space-y-2.5">
                <ToolStatus part={{ ...toolPart, toolName }} />
                {connectUrls.map(url => (
                  <ConnectCard key={url} url={url} />
                ))}
              </div>
            );
          }
          return null;
        })}
      </div>
    </div>
  );
}
