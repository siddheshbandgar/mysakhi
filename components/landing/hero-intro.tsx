"use client";

import { CallToAction } from "./parts";

/**
 * Editorial hero: left-aligned letter, not a centered SaaS stack.
 */
export function HeroIntro() {
  return (
    <div className="max-w-xl pb-10 pt-10 sm:pb-4 sm:pt-16 lg:pt-20">
      <p
        className="hero-fade flex items-baseline gap-2.5 text-[13px] text-fg-subtle"
        style={{ animationDelay: "40ms" }}
      >
        <span className="font-deva text-[15px] text-accent">सखी</span>
        <span aria-hidden="true" className="text-fg-faint">
          ·
        </span>
        <span>companion</span>
      </p>

      <h1 className="mt-5 font-display text-[2.65rem] font-medium leading-[1.08] tracking-[-0.03em] text-fg sm:text-[3.5rem] lg:text-[3.85rem]">
        <span className="hero-line">
          <span className="hero-line-inner">A friend who</span>
        </span>
        <span className="hero-line">
          <span
            className="hero-line-inner"
            style={{ animationDelay: "160ms" }}
          >
            does the errand.
          </span>
        </span>
      </h1>

      <span className="hero-rule" aria-hidden="true" />

      <p
        className="hero-fade mt-7 max-w-[28rem] text-[17px] leading-[1.65] text-fg-muted"
        style={{ animationDelay: "420ms" }}
      >
        Ask in a sentence. Sakhi works inside Gmail, Calendar, Notion — and two
        hundred apps besides.
      </p>

      <div
        className="hero-fade mt-9 flex flex-wrap items-center gap-x-5 gap-y-3"
        style={{ animationDelay: "560ms" }}
      >
        <CallToAction href="/chat" className="hero-cta">
          Start a conversation
        </CallToAction>
        <a
          href="#clicks"
          className="text-[15px] text-fg-muted underline decoration-line-strong underline-offset-[5px] transition-colors hover:text-fg hover:decoration-fg-subtle"
        >
          Count the clicks
        </a>
      </div>
    </div>
  );
}
