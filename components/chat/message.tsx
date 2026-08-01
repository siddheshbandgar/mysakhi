'use client';

import type { UIMessage } from 'ai';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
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
      className="my-2 flex w-fit items-center gap-2 rounded-xl border border-violet-400/30 bg-violet-400/10 px-4 py-2.5 text-sm font-medium text-violet-200 transition hover:bg-violet-400/15"
    >
      <span>🔗</span>
      <span>Connect app — opens authorization page</span>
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
      <div className="flex items-end justify-end gap-2.5">
        <div className="max-w-[85%] rounded-2xl rounded-br-md bg-gradient-to-br from-violet-500 to-indigo-600 px-4 py-2.5 text-sm leading-6 text-white shadow-md shadow-indigo-950/20 sm:max-w-[80%]">
          <p className="whitespace-pre-wrap">{text}</p>
        </div>
        <span className="mb-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-zinc-800 text-[10px] font-semibold text-zinc-300">You</span>
      </div>
    );
  }

  return (
    <div className="flex items-start gap-3">
      <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-violet-400 to-indigo-600 text-[11px] font-bold text-white shadow-lg shadow-violet-950/30">S</span>
      <div className="min-w-0 flex-1 space-y-1">
        {message.parts.map((part, i) => {
        if (part.type === 'text') {
          return (
            <div
              key={i}
              className="prose prose-invert prose-sm max-w-none text-sm leading-7 text-zinc-200 [&_a]:font-medium [&_a]:text-violet-300 [&_a]:no-underline hover:[&_a]:text-violet-200 [&_blockquote]:border-violet-400/50 [&_code]:rounded-md [&_code]:bg-zinc-800 [&_code]:px-1.5 [&_code]:py-0.5 [&_pre]:overflow-x-auto [&_pre]:rounded-xl [&_pre]:border [&_pre]:border-zinc-800 [&_pre]:bg-zinc-900 [&_pre]:p-3"
            >
              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {part.text}
              </ReactMarkdown>
            </div>
          );
        }
        if (part.type === 'reasoning') {
          return (
            <p key={i} className="text-xs italic text-zinc-500">
              {part.text}
            </p>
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
            <div key={i}>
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
