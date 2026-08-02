"use client";

import { useEffect, useState } from "react";
import { AppLogo, Check, Mark } from "./parts";

type App = { slug: string; name: string };

type Scene = {
  prompt: string;
  apps: App[];
  result: string;
  seconds: number;
};

/**
 * Four errands, each touching a different corner of the toolkit, so the
 * loop reads as range rather than as one trick repeated.
 */
const SCENES: Scene[] = [
  {
    prompt: "Reply to Priya about the Figma review and log the follow-ups",
    apps: [
      { slug: "gmail", name: "Gmail" },
      { slug: "notion", name: "Notion" },
    ],
    result: "Replied. Three follow-ups are on your Action items page.",
    seconds: 11,
  },
  {
    prompt: "My week looks brutal. Move whatever clashes and tell people",
    apps: [
      { slug: "googlecalendar", name: "Calendar" },
      { slug: "slack", name: "Slack" },
    ],
    result: "Two clashes moved to Thursday. Everyone involved has been told.",
    seconds: 14,
  },
  {
    prompt: "Ship my branch: open the PR, close the ticket, tell the team",
    apps: [
      { slug: "github", name: "GitHub" },
      { slug: "linear", name: "Linear" },
      { slug: "slack", name: "Slack" },
    ],
    result: "PR #214 is open, ENG-88 is closed, #engineering knows.",
    seconds: 19,
  },
  {
    prompt: "Turn Sunday's shoot into a post and schedule it for Thursday",
    apps: [
      { slug: "googledrive", name: "Drive" },
      { slug: "instagram", name: "Instagram" },
    ],
    result: "Six photos picked, caption written, queued for Thursday 7pm.",
    seconds: 16,
  },
];

/** The apps that hang in the air around the card. */
const FLOATING: (App & {
  x: string;
  y: string;
  dur: string;
  delay: string;
  dx: string;
  dy: string;
})[] = [
  // left
  { slug: "gmail", name: "Gmail", x: "2%", y: "4%", dur: "9.5s", delay: "0s", dx: "7px", dy: "-13px" },
  { slug: "slack", name: "Slack", x: "10%", y: "31%", dur: "11s", delay: "-3.2s", dx: "-6px", dy: "-10px" },
  { slug: "notion", name: "Notion", x: "0%", y: "60%", dur: "8.5s", delay: "-1.4s", dx: "9px", dy: "-14px" },
  { slug: "googledrive", name: "Drive", x: "11%", y: "86%", dur: "12s", delay: "-5s", dx: "-5px", dy: "-9px" },
  // right
  { slug: "googlecalendar", name: "Calendar", x: "91%", y: "6%", dur: "10.5s", delay: "-2.1s", dx: "-8px", dy: "-12px" },
  { slug: "github", name: "GitHub", x: "82%", y: "33%", dur: "9s", delay: "-4.4s", dx: "6px", dy: "-15px" },
  { slug: "linear", name: "Linear", x: "93%", y: "61%", dur: "12.5s", delay: "-0.8s", dx: "-7px", dy: "-10px" },
  { slug: "instagram", name: "Instagram", x: "81%", y: "87%", dur: "10s", delay: "-6.3s", dx: "8px", dy: "-13px" },
];

/* Timings, in ms. Tuned so a whole errand plays in roughly the time it
   takes to read the headline above it. */
const TYPE_MS = 27; // per character
const AFTER_TYPE = 420;
const TOOL_STAGGER = 620;
const TOOL_WORK = 780;
const AFTER_TOOLS = 420;
const HOLD = 3000;

function timeline(scene: Scene) {
  const typeEnd = scene.prompt.length * TYPE_MS;
  const toolsAt = typeEnd + AFTER_TYPE;
  const toolsEnd =
    toolsAt + (scene.apps.length - 1) * TOOL_STAGGER + TOOL_WORK;
  const resultAt = toolsEnd + AFTER_TOOLS;
  return { toolsAt, resultAt, total: resultAt + HOLD };
}

type Frame = {
  i: number;
  chars: number;
  shown: number; // tool chips on screen
  done: number; // …of which finished
  result: boolean;
};

/** A scene with everything already played out. */
const settled = (i: number): Frame => ({
  i,
  chars: SCENES[i].prompt.length,
  shown: SCENES[i].apps.length,
  done: SCENES[i].apps.length,
  result: true,
});

export function HeroStage() {
  // First paint is a *finished* errand, not an empty card: the server render
  // is meaningful on its own, there's no layout shift when JS arrives, and
  // the animation starts from a state the eye has already parsed.
  const [frame, setFrame] = useState<Frame>(() => settled(0));

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

    if (reduced.matches) {
      let i = 0;
      const id = setInterval(() => {
        i = (i + 1) % SCENES.length;
        setFrame(settled(i));
      }, 5200);
      return () => clearInterval(id);
    }

    let idx = 0;
    // Rewind the clock to the moment scene 0 finished, so the card we
    // rendered on the server holds its beat before anything moves.
    let start = performance.now() - timeline(SCENES[0]).resultAt;
    let raf = 0;
    let last = "";

    const tick = () => {
      raf = requestAnimationFrame(tick);

      const t = timeline(SCENES[idx]);
      let elapsed = performance.now() - start;
      if (elapsed >= t.total) {
        idx = (idx + 1) % SCENES.length;
        start = performance.now();
        elapsed = 0;
      }

      const scene = SCENES[idx];
      const chars = Math.min(
        scene.prompt.length,
        Math.floor(elapsed / TYPE_MS),
      );

      let shown = 0;
      let done = 0;
      if (elapsed >= t.toolsAt) {
        const since = elapsed - t.toolsAt;
        shown = Math.min(
          scene.apps.length,
          Math.floor(since / TOOL_STAGGER) + 1,
        );
        done = Math.max(
          0,
          Math.min(
            scene.apps.length,
            Math.floor((since - TOOL_WORK) / TOOL_STAGGER) + 1,
          ),
        );
      }

      // rAF runs at 60fps; the card changes maybe 40 times a scene. Only
      // pay for a render when something the user can see actually moved.
      const key = `${idx}|${chars}|${shown}|${done}|${elapsed >= t.resultAt}`;
      if (key !== last) {
        last = key;
        setFrame({ i: idx, chars, shown, done, result: elapsed >= t.resultAt });
      }
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const scene = SCENES[frame.i];
  const typing = frame.chars < scene.prompt.length;
  const active = new Set(scene.apps.map((a) => a.slug));

  return (
    <div className="relative mx-auto max-w-[1080px]">
      {/* The field. Decorative — the same apps are named in text further
          down the page, so nothing here is load-bearing for a screen
          reader. Hidden below lg, where there are no side gutters to
          hang it in. */}
      <div className="pointer-events-none absolute inset-0 hidden lg:block" aria-hidden="true">
        {FLOATING.map(({ slug, name, x, y, dur, delay, dx, dy }) => {
          const lit = active.has(slug) && frame.shown > 0;
          return (
            <span
              key={slug}
              className="drift absolute"
              style={
                {
                  left: x,
                  top: y,
                  "--dur": dur,
                  "--delay": delay,
                  "--dx": dx,
                  "--dy": dy,
                } as React.CSSProperties
              }
            >
              <span
                className={`block rounded-[13px] p-[3px] transition-all duration-500 ease-swift ${
                  lit
                    ? "bg-[var(--accent-wash)] opacity-100 ring-1 ring-[var(--accent-line)]"
                    : "opacity-55 ring-1 ring-transparent"
                }`}
              >
                <AppLogo
                  slug={slug}
                  name={name}
                  className="h-11 w-11"
                  pad="p-2"
                />
              </span>
            </span>
          );
        })}
      </div>

      {/* The card itself */}
      <div className="relative z-10 mx-auto max-w-[34rem] px-1">
        <div className="levitate">
          <div className="overflow-hidden rounded-2xl border border-line bg-panel/85 shadow-[var(--panel-shadow)] backdrop-blur-xl">
            <div className="flex h-11 items-center gap-2.5 border-b border-line px-4">
              <Mark className="h-4 w-4" />
              <span className="text-xs font-medium text-fg-muted">MySakhi</span>
              <span className="ml-auto flex items-center gap-1.5 text-2xs text-fg-faint">
                <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                live
              </span>
            </div>

            {/* Sized to the tallest scene so the card never resizes mid-loop,
                but no taller: the gap is dead space during the typing beat. */}
            <div className="flex min-h-[14rem] flex-col gap-4 p-4 text-left sm:p-5">
              {/* what you say */}
              <div className="flex justify-end">
                <p className="max-w-[92%] rounded-2xl rounded-br-md border border-line bg-raised px-3.5 py-2.5 text-md leading-relaxed text-fg">
                  {scene.prompt.slice(0, frame.chars)}
                  {typing && (
                    <span className="caret ml-px inline-block h-[1.05em] w-[2px] translate-y-[2px] bg-accent" />
                  )}
                </p>
              </div>

              {/* what it touches */}
              <div className="flex min-h-[1.9rem] flex-wrap gap-2">
                {scene.apps.slice(0, frame.shown).map((app, i) => {
                  const finished = i < frame.done;
                  return (
                    <span
                      key={`${scene.prompt}-${app.slug}-${i}`}
                      className="pop flex items-center gap-2 rounded-lg border border-line bg-raised py-1 pl-1.5 pr-2.5 text-xs text-fg-muted"
                    >
                      <AppLogo
                        slug={app.slug}
                        name={app.name}
                        className="h-[18px] w-[18px]"
                        pad="p-[2px]"
                      />
                      {finished ? `Used ${app.name}` : `Using ${app.name}`}
                      {finished ? (
                        <Check className="h-3 w-3 text-accent" />
                      ) : (
                        <span className="breathe h-1.5 w-1.5 rounded-full bg-accent" />
                      )}
                    </span>
                  );
                })}
              </div>

              {/* what came back */}
              <div className="flex items-start gap-3">
                {frame.result && (
                  <>
                    <span className="pop mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-line bg-raised text-fg-subtle">
                      <Mark className="h-[15px] w-[15px]" />
                    </span>
                    <p className="pop min-w-0 text-md leading-relaxed text-[var(--md-body)]">
                      {scene.result}
                    </p>
                  </>
                )}
              </div>

              <p className="mt-auto border-t border-line pt-3 text-2xs text-fg-faint">
                {frame.result
                  ? `${scene.apps.length} apps · ${scene.seconds} seconds · one sentence from you`
                  : " "}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
