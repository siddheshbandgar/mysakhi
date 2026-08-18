'use client';

import { useState } from 'react';
import { logoUrl } from '@/lib/tool-display';

/** Beautiful UI recommendation card — an invitation, not a tile. */
export function RecommendationCard({
  text,
  hint,
  app,
  onAccept,
}: {
  text: string;
  hint: string;
  app: string;
  onAccept: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onAccept}
      aria-label={text}
      className="group flex w-full items-start gap-3 rounded-[12px] bg-raised px-3.5 py-3 text-left shadow-[var(--shadow-hairline)] transition-[background-color,box-shadow] hover:bg-overlay hover:shadow-[var(--shadow-raised)]"
    >
      <AppGlyph slug={app} name={hint} />
      <span className="min-w-0 flex-1">
        <span className="block text-[14px] leading-[1.45] text-fg-muted transition-colors group-hover:text-fg">
          {text}
        </span>
        <span className="mt-1 block text-[11.5px] text-fg-faint">{hint}</span>
      </span>
      <span className="mt-0.5 hidden text-[12px] font-medium text-accent sm:inline">
        Ask
      </span>
    </button>
  );
}

function AppGlyph({ slug, name }: { slug: string; name: string }) {
  const url = logoUrl(slug);
  const [failed, setFailed] = useState(false);
  const base =
    'size-8 shrink-0 rounded-[8px] ring-1 ring-line bg-canvas object-contain';
  if (!url || failed) {
    return (
      <span
        className={`${base} flex items-center justify-center text-[11px] font-semibold uppercase text-fg-muted`}
      >
        {name.charAt(0)}
      </span>
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element -- remote CDN logos
    <img
      src={url}
      alt=""
      className={base}
      onError={() => setFailed(true)}
    />
  );
}
