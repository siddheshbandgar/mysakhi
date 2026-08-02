"use client";

import { useEffect, useRef, useState } from "react";
import { AppLogo, Check } from "./parts";

type Task = {
  id: string;
  label: string;
  apps: { slug: string; name: string }[];
  clicks: number;
  minutes: string;
  /** The tab-switching, copy-pasting reality of doing it yourself. */
  steps: string[];
  prompt: string;
  seconds: string;
};

const TASKS: Task[] = [
  {
    id: "chase",
    label: "Chase the people who never replied",
    apps: [{ slug: "gmail", name: "Gmail" }],
    clicks: 21,
    minutes: "7 min",
    steps: [
      "Open Gmail",
      "Dig through last week's sent mail",
      "Open the first thread",
      "Check whether they ever replied",
      "Write the nudge",
      "Send",
      "Do it twice more",
    ],
    prompt: "Nudge the three people who never replied last week",
    seconds: "24 sec",
  },
  {
    id: "clash",
    label: "Fix the meetings that clash",
    apps: [
      { slug: "googlecalendar", name: "Calendar" },
      { slug: "gmail", name: "Gmail" },
    ],
    clicks: 16,
    minutes: "5 min",
    steps: [
      "Open Calendar",
      "Spot the double-booking",
      "Hunt for a free slot",
      "Drag the meeting",
      "Confirm the change",
      "Open Gmail",
      "Tell the four people",
    ],
    prompt: "My Tuesday clashes. Move something and tell everyone",
    seconds: "31 sec",
  },
  {
    id: "notes",
    label: "Turn meeting notes into real tasks",
    apps: [
      { slug: "notion", name: "Notion" },
      { slug: "linear", name: "Linear" },
    ],
    clicks: 24,
    minutes: "9 min",
    steps: [
      "Reopen the notes",
      "Work out what was actually decided",
      "Open Linear",
      "New issue",
      "Title, assign, estimate",
      "Set the due date",
      "Now do the other six",
    ],
    prompt: "Turn today's notes into Linear issues and assign them",
    seconds: "38 sec",
  },
  {
    id: "ship",
    label: "Ship a branch",
    apps: [
      { slug: "github", name: "GitHub" },
      { slug: "linear", name: "Linear" },
      { slug: "slack", name: "Slack" },
    ],
    clicks: 18,
    minutes: "6 min",
    steps: [
      "Open GitHub",
      "Compare & pull request",
      "Write the description",
      "Add the reviewers",
      "Open Linear, close the ticket",
      "Open Slack",
      "Post in #engineering",
    ],
    prompt: "Ship my branch: PR, close the ticket, tell the team",
    seconds: "19 sec",
  },
  {
    id: "post",
    label: "Put Sunday's photos up",
    apps: [
      { slug: "googledrive", name: "Drive" },
      { slug: "instagram", name: "Instagram" },
    ],
    clicks: 15,
    minutes: "6 min",
    steps: [
      "Open Drive",
      "Find the right folder",
      "Pick the six good ones",
      "Download them",
      "Open Instagram",
      "Upload, crop, reorder",
      "Write a caption you don't hate",
    ],
    prompt: "Post the best six from Sunday's shoot, Thursday at 7",
    seconds: "42 sec",
  },
  {
    id: "catchup",
    label: "Catch up after a day off",
    apps: [
      { slug: "slack", name: "Slack" },
      { slug: "gmail", name: "Gmail" },
      { slug: "googlecalendar", name: "Calendar" },
    ],
    clicks: 27,
    minutes: "11 min",
    steps: [
      "Open Slack",
      "Scroll #general",
      "Scroll #design",
      "Scroll #engineering",
      "Check every DM",
      "Open Gmail, read 40 unread",
      "Open Calendar, see what you missed",
    ],
    prompt: "I was out yesterday. What did I miss and what needs me?",
    seconds: "46 sec",
  },
];

/** However many clicks a task takes, the tally takes this long to run. */
const FILL_MS = 2500;
const HOLD_MS = 2600;

export function ClickCompare() {
  const [idx, setIdx] = useState(0);
  const [filled, setFilled] = useState(0);
  /** Once someone picks a task themselves, stop moving it under them. */
  const [pinned, setPinned] = useState(false);
  const [inView, setInView] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => entry.isIntersecting && setInView(true),
      { threshold: 0.25 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const task = TASKS[idx];

  // Zero the tally the moment the task changes, during render rather than in
  // an effect. An effect would leave one frame showing the previous task's
  // count, which reads as every square lighting up at once whenever the new
  // task is the shorter of the two.
  const [tallied, setTallied] = useState(idx);
  if (tallied !== idx) {
    setTallied(idx);
    setFilled(0);
  }

  useEffect(() => {
    if (!inView) return;

    // Reduced motion keeps the same shape, just resolved on the first tick:
    // the tally arrives whole instead of counting itself out.
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)")
      .matches;

    let n = 0;
    let advance: ReturnType<typeof setTimeout> | undefined;

    const id = setInterval(() => {
      n = reduced ? task.clicks : n + 1;
      setFilled(n);
      if (n >= task.clicks) {
        clearInterval(id);
        if (!pinned) {
          advance = setTimeout(
            () => setIdx((i) => (i + 1) % TASKS.length),
            HOLD_MS,
          );
        }
      }
    }, reduced ? 0 : FILL_MS / task.clicks);

    return () => {
      clearInterval(id);
      clearTimeout(advance);
    };
  }, [idx, inView, pinned, task.clicks]);

  const progress = filled / task.clicks;
  const stepIdx = Math.min(
    task.steps.length - 1,
    Math.floor(progress * task.steps.length),
  );
  // The other side is finished before the tally has drawn three squares.
  const answered = progress > 0.12;

  return (
    <div ref={ref}>
      {/* Pick your errand */}
      <div className="flex flex-wrap justify-center gap-2">
        {TASKS.map((t, i) => (
          <button
            key={t.id}
            type="button"
            onClick={() => {
              setPinned(true);
              setIdx(i);
            }}
            className={`flex items-center gap-2 rounded-full border py-1.5 pl-1.5 pr-3.5 text-xs transition-colors ${
              i === idx
                ? "border-[var(--accent-line)] bg-[var(--accent-wash)] text-fg"
                : "border-line text-fg-muted hover:border-line-strong hover:text-fg"
            }`}
          >
            <span className="flex -space-x-1.5">
              {t.apps.map((a) => (
                <AppLogo
                  key={a.slug}
                  slug={a.slug}
                  name={a.name}
                  className="h-5 w-5"
                  pad="p-[3px]"
                />
              ))}
            </span>
            {t.label}
          </button>
        ))}
      </div>

      <div className="mt-9 grid gap-4 lg:grid-cols-2">
        {/* -------------------------------------------------- the long way */}
        <div className="rounded-2xl border border-line bg-raised p-5 sm:p-6">
          <p className="text-2xs uppercase tracking-[0.14em] text-fg-faint">
            On your own
          </p>

          <p className="mt-4 flex items-baseline gap-2">
            <span className="font-display text-5xl font-medium tabular-nums text-fg">
              {task.clicks}
            </span>
            <span className="text-sm text-fg-muted">clicks</span>
          </p>

          {/* One square per click. The tedium is the argument. */}
          <div className="mt-5 flex flex-wrap gap-[5px]">
            {Array.from({ length: task.clicks }, (_, i) => (
              <span
                key={i}
                className={`h-2.5 w-2.5 rounded-[3px] transition-colors duration-200 ${
                  i < filled ? "bg-fg-subtle" : "bg-overlay"
                }`}
              />
            ))}
          </div>

          <p className="mt-5 min-h-[1.25rem] text-sm text-fg-muted">
            {task.steps[stepIdx]}
            <span className="text-fg-faint">…</span>
          </p>

          <p className="mt-5 border-t border-line pt-4 text-2xs text-fg-faint">
            about {task.minutes}, and you have to be there for all of it
          </p>
        </div>

        {/* ------------------------------------------------- the short way */}
        <div className="relative overflow-hidden rounded-2xl border border-[var(--accent-line)] bg-raised p-5 sm:p-6">
          <div
            className="pointer-events-none absolute inset-0 bg-[var(--accent-wash)]"
            aria-hidden="true"
          />
          <div className="relative">
            <p className="text-2xs uppercase tracking-[0.14em] text-accent">
              With MySakhi
            </p>

            <p className="mt-4 flex items-baseline gap-2">
              <span className="font-display text-5xl font-medium tabular-nums text-fg">
                1
              </span>
              <span className="text-sm text-fg-muted">
                sentence, then one click to approve
              </span>
            </p>

            <div className="mt-5 flex items-center gap-[5px]">
              <span className="h-2.5 w-2.5 rounded-[3px] bg-accent" />
              <span
                className={`h-2.5 w-2.5 rounded-[3px] transition-colors duration-300 ${
                  answered ? "bg-accent" : "bg-overlay"
                }`}
              />
            </div>

            <p className="mt-5 min-h-[1.25rem] text-sm leading-relaxed text-fg">
              &ldquo;{task.prompt}&rdquo;
            </p>

            <p className="mt-5 flex items-center gap-2 border-t border-[var(--accent-line)] pt-4 text-2xs text-fg-muted">
              <span
                className={`transition-opacity duration-300 ${
                  answered ? "opacity-100" : "opacity-0"
                }`}
              >
                <Check className="h-3 w-3 text-accent" />
              </span>
              done in {task.seconds}, and you were somewhere else
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
