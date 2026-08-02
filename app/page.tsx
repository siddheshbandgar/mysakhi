import Link from "next/link";
import { AppMarquee } from "@/components/landing/app-marquee";
import { ClickCompare } from "@/components/landing/click-compare";
import { HeroStage } from "@/components/landing/hero-stage";
import { Arrow, CallToAction, Mark } from "@/components/landing/parts";

/**
 * Three claims, and a glyph for each drawn from the product's own UI
 * rather than from an icon set: the tool chip, the run log, the thread.
 */
const PROMISES = [
  { icon: ChipGlyph, text: "Does it, doesn't describe it" },
  { icon: LogGlyph, text: "Every step in the open" },
  { icon: ThreadGlyph, text: "Picks up where you left off" },
];

function ChipGlyph() {
  return (
    <svg viewBox="0 0 18 18" aria-hidden="true" className="h-5 w-5">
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

function LogGlyph() {
  return (
    <svg viewBox="0 0 18 18" aria-hidden="true" className="h-5 w-5">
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

function ThreadGlyph() {
  return (
    <svg viewBox="0 0 18 18" aria-hidden="true" className="h-5 w-5">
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
        <div className="horizon bottom-0" aria-hidden="true" />

        <div className="relative z-10 mx-auto max-w-[1120px] px-5 sm:px-8">
          <header className="flex h-[4.25rem] items-center justify-between">
            <Link
              href="/"
              className="flex items-center gap-2.5 text-fg transition-opacity hover:opacity-80"
            >
              <Mark className="h-6 w-6" />
              <span className="font-display text-base font-semibold tracking-tight">
                MySakhi
              </span>
            </Link>
            <Link
              href="/chat"
              className="group flex items-center gap-2 text-base text-fg-muted transition-colors hover:text-fg"
            >
              Open workspace
              <span className="transition-transform duration-200 ease-swift group-hover:translate-x-0.5">
                <Arrow className="h-3.5 w-3.5" />
              </span>
            </Link>
          </header>

          {/* Brand-first hero: name is the dominant signal, then one line,
              one sentence, one CTA group, then the product stage. */}
          <div className="mx-auto max-w-3xl pb-12 pt-16 text-center sm:pt-24">
            <p
              className="rise font-display text-5xl font-semibold tracking-[-0.03em] text-fg sm:text-6xl"
              style={{ animationDelay: "40ms" }}
            >
              MySakhi
            </p>

            <h1
              className="rise mt-5 font-display text-2xl font-medium tracking-[-0.02em] text-fg sm:text-3xl"
              style={{ animationDelay: "100ms" }}
            >
              Get ahead. Just ask.
            </h1>

            <p
              className="rise mx-auto mt-5 max-w-lg text-lg leading-relaxed text-fg-muted"
              style={{ animationDelay: "160ms" }}
            >
              A friend who lives inside your apps and actually does the thing.
            </p>

            <div
              className="rise mt-9 flex flex-wrap items-center justify-center gap-4"
              style={{ animationDelay: "220ms" }}
            >
              <CallToAction href="/chat">Start a conversation</CallToAction>
              <a
                href="#clicks"
                className="text-base font-medium text-fg-muted underline decoration-line-strong underline-offset-4 transition-colors hover:text-fg hover:decoration-fg-subtle"
              >
                Count the clicks
              </a>
            </div>
          </div>
        </div>

        <div
          className="rise relative z-10 px-5 pb-20 sm:px-8 sm:pb-28"
          style={{ animationDelay: "280ms" }}
        >
          <HeroStage />
        </div>
      </section>

      {/* -------------------------------------------------- works inside */}
      <section className="overflow-hidden pt-12 sm:pt-14">
        <AppMarquee />
        <p className="mt-8 px-5 text-center text-sm text-fg-subtle">
          Works inside 17 apps today, 200+ more through Composio
        </p>
      </section>

      {/* ------------------------------------------------ count the clicks */}
      <section
        id="clicks"
        className="mx-auto max-w-[1120px] scroll-mt-10 px-5 pt-24 sm:px-8 sm:pt-32"
      >
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="font-display text-3xl font-semibold tracking-[-0.02em] text-balance sm:text-4xl">
            Count the clicks.
          </h2>
          <p className="mt-4 text-lg text-fg-muted">
            Same errand, both ways.
          </p>
        </div>

        <div className="mt-12">
          <ClickCompare />
        </div>
      </section>

      {/* -------------------------------------------------------- promises */}
      <section className="mx-auto max-w-[1120px] px-5 pt-24 sm:px-8 sm:pt-32">
        <ul className="grid gap-8 border-t border-line pt-10 sm:grid-cols-3 sm:gap-6">
          {PROMISES.map(({ icon: Icon, text }) => (
            <li key={text} className="flex items-start gap-3.5">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-line bg-raised text-fg-subtle">
                <Icon />
              </span>
              <span className="pt-1.5 text-base leading-snug text-fg-muted">
                {text}
              </span>
            </li>
          ))}
        </ul>
      </section>

      {/* ---------------------------------------------------- closing note */}
      <section className="relative isolate mt-24 overflow-hidden border-t border-line sm:mt-32">
        <div className="atmosphere soft" aria-hidden="true" />
        <div className="relative z-10 mx-auto max-w-[1120px] px-5 py-20 text-center sm:px-8 sm:py-24">
          <h2 className="font-display text-3xl font-semibold tracking-[-0.02em] text-balance sm:text-4xl">
            Hand something over.
          </h2>
          <CallToAction href="/chat" className="mt-9">
            Start a conversation
          </CallToAction>
        </div>
      </section>

      <footer className="mx-auto max-w-[1120px] px-5 pb-12 sm:px-8">
        <div className="flex items-center gap-2.5 border-t border-line pt-8">
          <Mark className="h-5 w-5 text-fg-subtle" />
          <span className="font-display text-sm font-medium text-fg-subtle">
            MySakhi
          </span>
        </div>
      </footer>
    </div>
  );
}
