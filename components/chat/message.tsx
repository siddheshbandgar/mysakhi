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
      className="my-1 flex w-fit items-center gap-2 rounded-lg border border-blue-800 bg-blue-950/40 px-4 py-2 text-sm text-blue-300 hover:bg-blue-950"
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
      <div className="flex justify-end">
        <div className="max-w-[80%] rounded-2xl rounded-br-sm bg-blue-600 px-4 py-2 text-sm text-white">
          <p className="whitespace-pre-wrap">{text}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-1">
      {message.parts.map((part, i) => {
        if (part.type === 'text') {
          return (
            <div
              key={i}
              className="prose prose-invert prose-sm max-w-none text-sm leading-relaxed text-zinc-200 [&_a]:text-blue-400 [&_code]:rounded [&_code]:bg-zinc-800 [&_code]:px-1 [&_pre]:overflow-x-auto [&_pre]:rounded-lg [&_pre]:bg-zinc-900 [&_pre]:p-3"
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
  );
}
