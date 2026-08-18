'use client';

import { useState } from 'react';

/* Beautiful UI Thinking — expandable reasoning, no sparkle glyph. */

export function ThinkingTrace({ text }: { text: string }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="max-w-xl">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(o => !o)}
        className="-mx-1.5 flex w-fit max-w-full items-center gap-2 rounded-[8px] px-1.5 py-1 text-left transition-colors duration-100 hover:bg-[var(--row-hover)]"
      >
        <span
          aria-hidden="true"
          className="size-[7px] shrink-0 rounded-[2px] bg-fg-faint"
          style={{ borderRadius: '70% 30% 60% 40% / 40% 60% 30% 70%' }}
        />
        <span className="text-[12.5px] font-medium text-fg-muted">
          Thought through the request
        </span>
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
          className="shrink-0 text-fg-faint transition-transform duration-200"
          style={{ transform: open ? 'rotate(180deg)' : 'rotate(0deg)' }}
        >
          <path d="M6 9l6 6 6-6" />
        </svg>
      </button>
      <div
        className="grid transition-[grid-template-rows,opacity] duration-300"
        style={{
          gridTemplateRows: open ? '1fr' : '0fr',
          opacity: open ? 1 : 0,
        }}
      >
        <div className="overflow-hidden">
          <div className="relative ml-[5px] mt-1 border-l border-line py-1 pl-[21px]">
            <p className="text-[12.5px] leading-[1.7] text-fg-muted">{text}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
