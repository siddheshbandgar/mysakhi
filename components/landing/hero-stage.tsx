"use client";

import { useEffect, useRef, useState } from "react";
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

  // Flash the card when an errand resolves — a quiet “done” beat.
  const [doneFlash, setDoneFlash] = useState(false);
  const prevResult = useRef(frame.result);
  useEffect(() => {
    if (frame.result && !prevResult.current) {
      setDoneFlash(true);
      const id = window.setTimeout(() => setDoneFlash(false), 900);
      prevResult.current = frame.result;
      return () => window.clearTimeout(id);
    }
    prevResult.current = frame.result;
  }, [frame.result]);

  return (
    <div className="relative mx-auto max-w-[36rem]">
      <div
        className={`overflow-hidden rounded-[16px] bg-raised shadow-[var(--shadow-card)] ${
          doneFlash ? "stage-done" : ""
        }`}
      >
        <div className="flex h-11 items-center gap-2.5 border-b border-line px-4">
          <Mark className="h-4 w-4" />
          <span className="font-display text-[14px] font-medium tracking-tight text-fg">
            MySakhi
          </span>
        </div>

        {/* Sized to the tallest scene so the card never resizes mid-loop. */}
        <div className="flex min-h-[15.5rem] flex-col gap-5 p-5 text-left sm:p-6">
          <div className="flex justify-end">
            <p className="max-w-[92%] text-[15px] leading-relaxed text-fg">
              {scene.prompt.slice(0, frame.chars)}
              {typing && (
                <span className="caret ml-px inline-block h-[1.05em] w-[2px] translate-y-[2px] bg-accent" />
              )}
            </p>
          </div>

          <div className="flex min-h-[2.1rem] flex-wrap gap-1.5">
            {scene.apps.slice(0, frame.shown).map((app, i) => {
              const finished = i < frame.done;
              return (
                <span
                  key={`${scene.prompt}-${app.slug}-${i}`}
                  className="pop flex items-center gap-2 rounded-[8px] bg-canvas py-1 pl-1 pr-2.5 text-[13px] text-fg-muted shadow-[var(--shadow-hairline)]"
                >
                  <AppLogo
                    slug={app.slug}
                    name={app.name}
                    className="h-5 w-5"
                    pad="p-[2px]"
                  />
                  {finished ? `Used ${app.name}` : `Using ${app.name}`}
                  {finished ? (
                    <Check className="h-3.5 w-3.5 text-accent" />
                  ) : (
                    <span className="breathe h-1.5 w-1.5 rounded-full bg-accent" />
                  )}
                </span>
              );
            })}
          </div>

          <div className="flex items-start gap-3">
            {frame.result && (
              <>
                <Mark className="mt-1 h-4 w-4 shrink-0 text-fg-subtle" />
                <p className="pop min-w-0 text-[15px] leading-relaxed text-[var(--md-body)]">
                  {scene.result}
                </p>
              </>
            )}
          </div>

          <p className="mt-auto border-t border-line pt-3.5 text-[13px] text-fg-faint">
            {frame.result
              ? `${scene.apps.length} apps · ${scene.seconds} seconds · one sentence from you`
              : " "}
          </p>
        </div>
      </div>
    </div>
  );
}
