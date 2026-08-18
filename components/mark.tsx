/**
 * The MySakhi mark: a handmade paisley — the mango/ambi motif, drawn
 * like a brush comma rather than a geometric sprout or AI orb.
 *
 * Two shapes share the same stem of a curl: the outer leaf takes the
 * current text colour, the inner companion takes the accent, so the
 * mark stays legible in mono and inverts cleanly across themes.
 */
export function Mark({
  className = "h-5 w-5",
  mono = false,
}: {
  className?: string;
  mono?: boolean;
}) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className}>
      <path
        d="M13.7 2.15c4.85.55 8.35 4.45 8.05 9.35-.35 5.55-4.85 9.85-10.15 9.55-3.35-.2-5.35-2.55-4.85-5.15.45-2.35 2.85-3.05 4.55-1.85 1.85 1.3 2.85-.55 2.55-2.75-.4-2.95-3.05-5.15-5.85-4.55 1.35-2.85 3.35-4.85 5.7-4.6Z"
        fill="currentColor"
      />
      <path
        d="M15.55 6.85c2.35.85 3.65 3.35 3.05 5.55-.55 2.05-2.65 3.15-4.25 2.35-1.35-.7-1.15-2.25.05-3.05 1-.7 1.15-1.85.45-2.55-.45-.45.05-1.55.7-2.3Z"
        fill={mono ? "currentColor" : "var(--color-accent)"}
        opacity={mono ? 0.45 : undefined}
      />
    </svg>
  );
}
