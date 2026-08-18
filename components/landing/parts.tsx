import Link from "next/link";
import { logoUrl } from "@/lib/tool-display";

export { Mark } from "@/components/mark";

/**
 * A third-party mark on a plate. The plate is not decoration: several of
 * these logos are solid black and would disappear on the dark canvas.
 * Unknown slugs fall back to a monogram rather than a broken image.
 */
export function AppLogo({
  slug,
  name,
  className = "h-9 w-9",
  pad = "p-1.5",
}: {
  slug: string;
  name: string;
  className?: string;
  pad?: string;
}) {
  const url = logoUrl(slug);
  // inline-flex, not inline: a bare <span> ignores width/height entirely.
  const shell = `logo-plate ${className} ${pad} inline-flex shrink-0 items-center justify-center rounded-[10px]`;

  if (!url) {
    return (
      <span className={`${shell} text-xs font-semibold text-[#3d322b]`}>
        {name.charAt(0)}
      </span>
    );
  }
  return (
    <span className={shell}>
      {/* eslint-disable-next-line @next/next/no-img-element -- remote CDN logos, next/image needs domain config */}
      <img
        src={url}
        alt={name}
        loading="lazy"
        className="h-full w-full object-contain"
      />
    </span>
  );
}

export function Check({ className = "h-3 w-3" }: { className?: string }) {
  return (
    <svg viewBox="0 0 12 12" aria-hidden="true" className={className}>
      <path
        d="M2.6 6.3 4.9 8.6 9.4 4"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Arrow({ className = "h-3 w-3" }: { className?: string }) {
  return (
    <svg viewBox="0 0 12 12" aria-hidden="true" className={className}>
      <path
        d="M2.6 6h6.8M6.6 3.2 9.4 6l-2.8 2.8"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** High-contrast primary action. Used on the landing page CTAs. */
export function CallToAction({
  href,
  children,
  className = "",
}: {
  href: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={`group inline-flex items-center gap-2.5 rounded-[10px] bg-solid px-5 py-3 text-[15px] font-semibold text-on-solid shadow-[var(--shadow-btn)] transition-colors hover:bg-solid-hover ${className}`}
    >
      {children}
      <span className="transition-transform duration-200 ease-swift group-hover:translate-x-0.5">
        <Arrow className="h-3.5 w-3.5" />
      </span>
    </Link>
  );
}
