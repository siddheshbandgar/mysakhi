'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';

const ACTIONS = [
  { id: 'explain', label: 'Explain' },
  { id: 'improve', label: 'Improve' },
  { id: 'shorten', label: 'Shorten' },
  { id: 'tone', label: 'Tone' },
  { id: 'grammar', label: 'Grammar' },
] as const;

function promptFor(id: (typeof ACTIONS)[number]['id'], passage: string) {
  const quoted = passage.trim();
  switch (id) {
    case 'explain':
      return `Explain this simply:\n\n${quoted}`;
    case 'improve':
      return `Improve this, keep the meaning:\n\n${quoted}`;
    case 'shorten':
      return `Shorten this, keep the meaning:\n\n${quoted}`;
    case 'tone':
      return `Rewrite this in a warmer, more natural tone:\n\n${quoted}`;
    case 'grammar':
      return `Fix grammar and keep the meaning:\n\n${quoted}`;
  }
}

/** Beautiful UI Selection Actions — highlight a passage, hand it to Sakhi. */
export function SelectionActions({
  enabled,
  onAction,
  children,
}: {
  enabled: boolean;
  onAction?: (prompt: string) => void;
  children: ReactNode;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [bar, setBar] = useState<{
    text: string;
    top: number;
    left: number;
  } | null>(null);

  useEffect(() => {
    if (!enabled || !onAction) return;

    const hide = () => setBar(null);

    const update = () => {
      const root = rootRef.current;
      const selection = window.getSelection();
      if (!root || !selection || selection.rangeCount === 0 || selection.isCollapsed) {
        hide();
        return;
      }
      const node = selection.anchorNode;
      if (!node || !root.contains(node) || !root.contains(selection.focusNode)) {
        hide();
        return;
      }
      const text = selection.toString().replace(/\s+/g, ' ').trim();
      if (text.length < 8) {
        hide();
        return;
      }
      const range = selection.getRangeAt(0);
      const rect = range.getBoundingClientRect();
      const rootRect = root.getBoundingClientRect();
      const width = 288;
      const left = Math.min(
        Math.max(rect.left - rootRect.left + rect.width / 2 - width / 2, 0),
        Math.max(rootRect.width - width, 0),
      );
      setBar({
        text,
        top: Math.max(rect.top - rootRect.top - 44, 0),
        left,
      });
    };

    const onScroll = () => hide();
    document.addEventListener('mouseup', update);
    document.addEventListener('keyup', update);
    document.addEventListener('selectionchange', update);
    window.addEventListener('scroll', onScroll, true);
    return () => {
      document.removeEventListener('mouseup', update);
      document.removeEventListener('keyup', update);
      document.removeEventListener('selectionchange', update);
      window.removeEventListener('scroll', onScroll, true);
    };
  }, [enabled, onAction]);

  if (!enabled || !onAction) {
    return <>{children}</>;
  }

  return (
    <div ref={rootRef} className="relative">
      {children}
      {bar && (
        <div
          role="toolbar"
          aria-label="Selection actions"
          className="absolute z-30 flex h-9 items-center gap-0.5 rounded-[10px] bg-raised px-1 shadow-[var(--shadow-card)]"
          style={{ top: bar.top, left: bar.left, width: 'max-content' }}
          onMouseDown={event => event.preventDefault()}
        >
          {ACTIONS.map(action => (
            <button
              key={action.id}
              type="button"
              onClick={() => {
                onAction(promptFor(action.id, bar.text));
                window.getSelection()?.removeAllRanges();
                setBar(null);
              }}
              className="rounded-[7px] px-2 py-1 text-[12.5px] text-fg-muted transition-colors hover:bg-[var(--row-hover)] hover:text-fg"
            >
              {action.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
