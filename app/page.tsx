import Link from "next/link";
import { AppMarquee } from "@/components/landing/app-marquee";
import { ClickCompare } from "@/components/landing/click-compare";
import { HeroStage } from "@/components/landing/hero-stage";
import { Arrow, CallToAction, Mark } from "@/components/landing/parts";

/**
 * Three claims, and a glyph for each drawn from the product's own UI
 * rather than from an icon set: the tool chip, the run log, the thread.
 * Each one is a small picture of the thing it is claiming.
 */
const PROMISES = [
  { icon: ChipGlyph, text: "Does it, doesn't describe it" },
  { icon: LogGlyph, text: "Every step in the open" },
  { icon: ThreadGlyph, text: "Picks up where you left off" },
];

/** A finished tool chip. */
function ChipGlyph() {
  return (
    <svg viewBox="0 0 18 18" aria-hidden="true" className="h-[18px] w-[18px]">
      <rect
        x="1.4"
        y="4.3"
        width="15.2"
        height="9.4"
        rx="3.3"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.35"
      />
      <path
        d="M5.5 9.1 7.7 11.3 12.3 6.8"
        fill="none"
        stroke="var(--color-accent)"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** A run log: each call, in order, with the live one on top. */
function LogGlyph() {
  return (
    <svg viewBox="0 0 18 18" aria-hidden="true" className="h-[18px] w-[18px]">
      <rect x="1.6" y="3" width="3.2" height="3.2" rx="1.1" fill="var(--color-accent)" />
      <rect x="1.6" y="7.4" width="3.2" height="3.2" rx="1.1" fill="currentColor" />
      <rect x="1.6" y="11.8" width="3.2" height="3.2" rx="1.1" fill="currentColor" />
      <g stroke="currentColor" strokeWidth="1.4" strokeLinecap="round">
        <path d="M7.3 4.6h9.1" />
        <path d="M7.3 9h6.3" />
        <path d="M7.3 13.4h7.7" />
      </g>
    </svg>
  );
}

/** A thread that turns a corner and carries on. */
function ThreadGlyph() {
  return (
    <svg viewBox="0 0 18 18" aria-hidden="true" className="h-[18px] w-[18px]">
      <path
        d="M4 5v5.1a3.2 3.2 0 0 0 3.2 3.2h5.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <circle cx="4" cy="3.6" r="1.7" fill="currentColor" />
      <circle cx="14.3" cy="13.3" r="2.2" fill="var(--color-accent)" />
    </svg>
  );
}

export default function Home() {
  return (
    <div className="min-h-dvh bg-canvas text-fg">
      {/* ---------------------------------------------------------- hero */}
      <section className="relative isolate overflow-hidden">
        <div className="atmosphere" aria-hidden="true" />
        <div className="aurora" aria-hidden="true" />
        <div className="horizon bottom-0" aria-hidden="true" />

        <div className="relative z-10 mx-auto max-w-[1080px] px-5 sm:px-8">
          <header className="flex h-16 items-center justify-between">
            <div className="flex items-center gap-2.5">
              <Mark />
              <span className="text-sm font-semibold tracking-tight">
                MySakhi
              </span>
            </div>
            <Link
              href="/chat"
              className="group flex items-center gap-1.5 text-sm text-fg-muted transition-colors hover:text-fg"
            >
              Open workspace
              <span className="transition-transform duration-200 ease-swift group-hover:translate-x-0.5">
                <Arrow />
              </span>
            </Link>
          </header>

          <div className="mx-auto max-w-3xl pb-14 pt-20 text-center sm:pt-28">
            {/* One line at every width: the size gives way, never the
                line break. Floors at 30px, caps at the 6xl step. */}
            <h1
              className="rise font-display font-medium leading-[1.04] tracking-[-0.028em] whitespace-nowrap"
              style={{
                animationDelay: "60ms",
                fontSize: "clamp(1.875rem, 7.2vw, 3.875rem)",
              }}
            >
              Get ahead. Just ask.
            </h1>

            <p
              className="rise mx-auto mt-6 max-w-md text-md leading-relaxed text-fg-muted"
              style={{ animationDelay: "140ms" }}
            >
              A friend who lives inside your apps and actually does the thing.
            </p>

            <div
              className="rise mt-8 flex flex-wrap items-center justify-center gap-3"
              style={{ animationDelay: "220ms" }}
            >
              <CallToAction href="/chat">Start a conversation</CallToAction>
              <a
                href="#clicks"
                className="rounded-lg border border-line-strong px-5 py-3 text-sm font-medium text-fg-muted transition-colors hover:bg-raised hover:text-fg"
              >
                Count the clicks
              </a>
            </div>
          </div>
        </div>

        {/* The demo runs itself, forever. It is the whole pitch. */}
        <div
          className="rise relative z-10 px-5 pb-24 sm:px-8 sm:pb-32"
          style={{ animationDelay: "300ms" }}
        >
          <HeroStage />
        </div>
      </section>

      {/* -------------------------------------------------- works inside */}
      <section className="overflow-hidden pt-14 sm:pt-16">
        <AppMarquee />
        <p className="mt-7 px-5 text-center text-2xs text-fg-faint">
          Works inside 17 apps today, 200+ more through Composio
        </p>
      </section>

      {/* ------------------------------------------------ count the clicks */}
      <section
        id="clicks"
        className="mx-auto max-w-[1080px] scroll-mt-10 px-5 pt-24 sm:px-8 sm:pt-32"
      >
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="font-display text-3xl font-medium tracking-[-0.02em] text-balance sm:text-4xl">
            Count the clicks.
          </h2>
          <p className="mt-4 text-md text-fg-muted">
            Same errand, both ways.
          </p>
        </div>

        <div className="mt-11">
          <ClickCompare />
        </div>
      </section>

      {/* -------------------------------------------------------- promises */}
      <section className="mx-auto max-w-[1080px] px-5 pt-24 sm:px-8 sm:pt-32">
        <ul className="grid gap-6 border-t border-line pt-8 sm:grid-cols-3">
          {PROMISES.map(({ icon: Icon, text }) => (
            <li key={text} className="flex items-center gap-3">
              {/* currentColor is the quiet half of each glyph; the accent
                  half is set explicitly inside. */}
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-line bg-raised text-fg-subtle">
                <Icon />
              </span>
              <span className="text-sm text-fg-muted">{text}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* ---------------------------------------------------- closing note */}
      <section className="relative isolate mt-24 overflow-hidden border-t border-line sm:mt-32">
        <div className="atmosphere" aria-hidden="true" />
        <div className="relative z-10 mx-auto max-w-[1080px] px-5 py-20 text-center sm:px-8 sm:py-24">
          <h2 className="font-display text-3xl font-medium tracking-[-0.02em] text-balance sm:text-4xl">
            Hand something over.
          </h2>
          <CallToAction href="/chat" className="mt-8">
            Start a conversation
          </CallToAction>
        </div>
      </section>

      <footer className="mx-auto max-w-[1080px] px-5 pb-10 sm:px-8">
        <div className="flex items-center gap-2 border-t border-line pt-6">
          <Mark className="h-4 w-4 text-fg-subtle" />
          <span className="text-xs text-fg-subtle">MySakhi</span>
        </div>
      </footer>
    </div>
  );
}
