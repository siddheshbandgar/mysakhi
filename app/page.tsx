import Link from "next/link";
import { AppMarquee } from "@/components/landing/app-marquee";
import { ClickCompare } from "@/components/landing/click-compare";
import { HeroIntro } from "@/components/landing/hero-intro";
import { HeroStage } from "@/components/landing/hero-stage";
import { Arrow, CallToAction, Mark } from "@/components/landing/parts";

const REPO_URL = "https://github.com/siddheshbandgar/mysakhi";

const PROMISES = [
  { n: "01", text: "Does it, doesn’t describe it" },
  { n: "02", text: "Every step in the open" },
  { n: "03", text: "Picks up where you left off" },
];

export default function Home() {
  return (
    <div className="min-h-dvh bg-canvas text-fg">
      <section className="relative isolate overflow-hidden">
        <div className="atmosphere" aria-hidden="true" />
        <div className="hero-mist" aria-hidden="true" />
        <div className="horizon bottom-0" aria-hidden="true" />

        <div className="relative z-10 mx-auto max-w-[1180px] px-5 sm:px-8">
          <header className="hero-fade flex h-[4.25rem] items-center justify-between">
            <Link
              href="/"
              className="flex items-center gap-2.5 text-fg transition-opacity hover:opacity-80"
            >
              <Mark className="h-6 w-6" />
              <span className="font-display text-[17px] font-medium tracking-tight">
                MySakhi
              </span>
            </Link>
            <nav className="flex items-center gap-5 text-[15px] text-fg-muted sm:gap-7">
              <a
                href={REPO_URL}
                target="_blank"
                rel="noreferrer"
                className="transition-colors hover:text-fg"
              >
                GitHub
              </a>
              <Link
                href="/chat"
                className="group flex items-center gap-2 transition-colors hover:text-fg"
              >
                <span>
                  Open<span className="hidden sm:inline"> workspace</span>
                </span>
                <span className="transition-transform duration-200 ease-swift group-hover:translate-x-0.5">
                  <Arrow className="h-3.5 w-3.5" />
                </span>
              </Link>
            </nav>
          </header>

          <div className="grid items-center gap-10 pb-16 lg:grid-cols-[1.05fr_0.95fr] lg:gap-8 lg:pb-24 lg:pt-2">
            <HeroIntro />
            <div className="stage-land">
              <HeroStage />
            </div>
          </div>
        </div>
      </section>

      <section className="overflow-hidden pt-6 sm:pt-8">
        <AppMarquee />
        <p className="mt-7 px-5 text-center text-[13px] text-fg-faint">
          The apps already on your desk — and two hundred more.
        </p>
      </section>

      <section
        id="clicks"
        className="mx-auto max-w-[1180px] scroll-mt-10 px-5 pt-24 sm:px-8 sm:pt-32"
      >
        <div className="max-w-xl">
          <p className="kicker">The long way</p>
          <h2 className="mt-3 font-display text-[2.15rem] font-medium tracking-[-0.03em] text-balance sm:text-[2.75rem]">
            Count the clicks.
          </h2>
          <p className="mt-4 text-[17px] leading-relaxed text-fg-muted">
            Same errand, both ways. One of them asks you to stay.
          </p>
        </div>

        <div className="mt-12">
          <ClickCompare />
        </div>
      </section>

      <section className="mx-auto max-w-[1180px] px-5 pt-24 sm:px-8 sm:pt-32">
        <ul className="grid gap-0 border-t border-line sm:grid-cols-3">
          {PROMISES.map(({ n, text }) => (
            <li
              key={n}
              className="border-line py-8 sm:border-r sm:px-8 sm:py-10 sm:first:pl-0 sm:last:border-r-0 sm:last:pr-0"
            >
              <p className="font-mono text-[12px] tabular-nums text-fg-faint">
                {n}
              </p>
              <p className="mt-4 font-display text-[1.35rem] font-medium leading-snug tracking-[-0.02em] text-fg">
                {text}
              </p>
            </li>
          ))}
        </ul>
      </section>

      <section className="relative isolate mt-24 overflow-hidden border-t border-line sm:mt-32">
        <div className="atmosphere soft" aria-hidden="true" />
        <div className="relative z-10 mx-auto max-w-[1180px] px-5 py-20 sm:px-8 sm:py-24">
          <p className="kicker">Whenever you’re ready</p>
          <h2 className="mt-4 max-w-xl font-display text-[2.15rem] font-medium tracking-[-0.03em] text-balance sm:text-[2.75rem]">
            Hand something over.
          </h2>
          <CallToAction href="/chat" className="mt-8">
            Start a conversation
          </CallToAction>
        </div>
      </section>

      <footer className="mx-auto max-w-[1180px] px-5 pb-12 sm:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-line pt-8">
          <span className="flex items-center gap-2.5">
            <Mark className="h-5 w-5 text-fg-subtle" />
            <span className="font-display text-[15px] font-medium text-fg-subtle">
              MySakhi
            </span>
          </span>
          <p className="text-[13px] text-fg-faint">
            <span className="font-deva text-fg-subtle">सखी</span>
            <span className="mx-1.5">·</span>
            open source, and{" "}
            <a
              href={`${REPO_URL}/blob/main/CONTRIBUTING.md`}
              target="_blank"
              rel="noreferrer"
              className="text-fg-subtle underline decoration-line-strong underline-offset-4 transition-colors hover:text-fg"
            >
              open to contributors
            </a>
          </p>
        </div>
      </footer>
    </div>
  );
}
