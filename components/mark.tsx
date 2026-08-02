/**
 * The MySakhi mark: a sprout. Getting ahead drawn as growth rather than
 * as a rocket, which also keeps it in the same warm register as Fraunces
 * and the amber accent.
 *
 * The leading leaf carries the accent and the trailing one takes the text
 * colour, so the mark inverts cleanly between the two themes. Both leaves
 * are filled rather than outlined: an outline turns to mush at the 16px a
 * browser tab renders it at.
 *
 * One definition, used by the landing page, the sidebar, the composer and
 * the assistant avatar. `mono` is for the avatar, where the mark sits
 * inside a chip that owns the colour.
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
        d="M11.4 21.6C11.4 16 11.9 12.6 13.7 9.8"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <path
        d="M10.7 14.6C9.1 11.7 6 10.4 2.9 10.9C3.9 14.1 6.8 16.7 10.7 14.6Z"
        fill="currentColor"
      />
      <path
        d="M13.2 10.7C14.1 6.1 17.3 3 20.7 2C20.7 6.4 18.2 10.9 13.2 10.7Z"
        fill={mono ? "currentColor" : "var(--color-accent)"}
        opacity={mono ? 0.6 : undefined}
      />
    </svg>
  );
}
