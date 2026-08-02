"use client";

import { CallToAction } from "./parts";

/**
 * Hero copy with a staged entrance: the two headline lines rise out of
 * clipped masks, a short accent rule draws, then the support line and
 * CTAs fade up. Keeps the product pitch feeling alive on first paint.
 */
export function HeroIntro() {
  return (
    <div className="mx-auto max-w-3xl pb-12 pt-16 text-center sm:pt-24">
      <h1 className="font-display text-4xl font-semibold tracking-[-0.03em] text-fg sm:text-6xl">
        <span className="hero-line">
          <span className="hero-line-inner">Get ahead.</span>
        </span>
        <span className="hero-line">
          <span
            className="hero-line-inner"
            style={{ animationDelay: "160ms" }}
          >
            Just ask.
          </span>
        </span>
      </h1>

      <span className="hero-rule" aria-hidden="true" />

      <p
        className="hero-fade mx-auto mt-6 max-w-lg text-lg leading-relaxed text-fg-muted"
        style={{ animationDelay: "420ms" }}
      >
        A friend who lives inside your apps and actually does the thing.
      </p>

      <div
        className="hero-fade mt-9 flex flex-wrap items-center justify-center gap-4"
        style={{ animationDelay: "560ms" }}
      >
        <CallToAction href="/chat" className="hero-cta">
          Start a conversation
        </CallToAction>
        <a
          href="#clicks"
          className="text-base font-medium text-fg-muted underline decoration-line-strong underline-offset-4 transition-colors hover:text-fg hover:decoration-fg-subtle"
        >
          Count the clicks
        </a>
      </div>
    </div>
  );
}
