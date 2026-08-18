'use client';

import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { extractSources, SourceList } from './source-list';

/** Beautiful UI-inspired streamed answer with a quiet live caret and sources. */
export function StreamingText({
  text,
  streaming = false,
}: {
  text: string;
  streaming?: boolean;
}) {
  const sources = streaming ? [] : extractSources(text);

  return (
    <div>
      <div className={`md text-[15.5px] leading-[1.7] ${streaming ? 'is-streaming' : ''}`}>
        <ReactMarkdown remarkPlugins={[remarkGfm]}>{text}</ReactMarkdown>
        {streaming && <span className="stream-caret is-streaming" aria-hidden="true" />}
      </div>
      <SourceList sources={sources} />
    </div>
  );
}
