'use client';

import type { Components } from 'react-markdown';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { CodeBlock } from './code-block';
import { extractSources, SourceList } from './source-list';

function languageFrom(className?: string) {
  return /language-([^\s]+)/.exec(className ?? '')?.[1];
}

/** Beautiful UI-inspired streamed answer with a quiet live caret and sources. */
export function StreamingText({
  text,
  streaming = false,
}: {
  text: string;
  streaming?: boolean;
}) {
  const sources = streaming ? [] : extractSources(text);
  const writingCode =
    streaming && ((text.match(/```/g)?.length ?? 0) % 2 === 1);

  const components: Components = {
    pre({ children }) {
      return <>{children}</>;
    },
    code({ className, children }) {
      const value = String(children).replace(/\n$/, '');
      const language = languageFrom(className);
      const isBlock = Boolean(language) || value.includes('\n');
      if (!isBlock) {
        return <code className={className}>{children}</code>;
      }
      const filename = language?.includes(':')
        ? language.split(':').slice(1).join(':')
        : undefined;
      const lang = language?.split(':')[0];
      return (
        <CodeBlock
          code={value}
          language={lang}
          filename={filename}
          writing={writingCode && text.trimEnd().endsWith(value)}
        />
      );
    },
  };

  return (
    <div>
      <div className={`md text-[15.5px] leading-[1.7] ${streaming ? 'is-streaming' : ''}`}>
        <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
          {text}
        </ReactMarkdown>
        {streaming && <span className="stream-caret is-streaming" aria-hidden="true" />}
      </div>
      <SourceList sources={sources} />
    </div>
  );
}
