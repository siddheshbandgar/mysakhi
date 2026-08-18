'use client';

/**
 * Beautiful UI Approval Card — a human-in-the-loop ask before acting.
 * Used when Sakhi needs an app connected before it can continue.
 */
export function ApprovalCard({
  title,
  body,
  confirmLabel,
  href,
}: {
  title: string;
  body?: string;
  confirmLabel: string;
  href: string;
}) {
  return (
    <div className="max-w-md rounded-[12px] bg-raised p-3.5 shadow-[var(--shadow-card)]">
      <p className="text-[14px] font-medium leading-snug text-fg">{title}</p>
      {body && (
        <p className="mt-1.5 text-[13px] leading-relaxed text-fg-muted">{body}</p>
      )}
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <a
          href={href}
          target="_blank"
          rel="noreferrer"
          className="inline-flex h-8 items-center rounded-[8px] bg-solid px-3 text-[13px] font-semibold text-on-solid transition-colors hover:bg-solid-hover"
        >
          {confirmLabel}
        </a>
        <span className="text-[12px] text-fg-faint">opens in a new tab</span>
      </div>
    </div>
  );
}
