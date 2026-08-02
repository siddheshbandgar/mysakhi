import Link from "next/link";
import { logoUrl } from "@/lib/tool-display";

/** The apps this actually reaches, named — not "200+ integrations". */
const WORKS_WITH = [
  { slug: "gmail", name: "Gmail" },
  { slug: "googlecalendar", name: "Calendar" },
  { slug: "notion", name: "Notion" },
  { slug: "github", name: "GitHub" },
  { slug: "slack", name: "Slack" },
  { slug: "linear", name: "Linear" },
];

/** Real sentences, the way a person would actually type them. */
const ASKS = [
  { app: "Gmail", text: "Summarise my unread email and draft the replies" },
  {
    app: "Calendar",
    text: "What does my day look like? Move anything that clashes",
  },
  { app: "Notion", text: "Turn these meeting notes into next steps in Notion" },
  { app: "GitHub", text: "Open a PR from my branch and tag the reviewers" },
  { app: "Slack", text: "Catch me up on #design since Friday" },
  { app: "Gmail", text: "Chase the three people who never replied last week" },
];

const PRINCIPLES = [
  {
    title: "It does the thing",
    body: "Not a summary of how you might do it. It sends the email, moves the meeting, writes the page.",
  },
  {
    title: "You watch it work",
    body: "Every tool call appears as a chip you can open — the exact request sent, the exact response back.",
  },
  {
    title: "It remembers",
    body: "Threads are saved and named on their own, so you can pick an errand back up days later.",
  },
];

/** Two circles, overlapping. The company you keep. */
function Mark({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true" className={className}>
      <path
        d="M10 6.312A4.4 4.4 0 0 1 10 13.688 4.4 4.4 0 0 1 10 6.312Z"
        fill="var(--color-accent)"
      />
      <circle
        cx="7.6"
        cy="10"
        r="4.4"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.3"
      />
      <circle
        cx="12.4"
        cy="10"
        r="4.4"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.3"
      />
    </svg>
  );
}

function AppLogo({
  slug,
  name,
  size = "h-5 w-5",
}: {
  slug: string;
  name: string;
  size?: string;
}) {
  const url = logoUrl(slug);
  if (!url) {
    return (
      <span
        className={`${size} flex items-center justify-center rounded-[5px] bg-overlay text-[9px] font-semibold text-fg-muted ring-1 ring-line`}
      >
        {name.charAt(0)}
      </span>
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element -- remote CDN logos, next/image needs domain config
    <img
      src={url}
      alt={name}
      className={`${size} shrink-0 rounded-[5px] object-contain ring-1 ring-line`}
    />
  );
}

function Check() {
  return (
    <svg
      viewBox="0 0 12 12"
      aria-hidden="true"
      className="h-3 w-3 text-fg-faint"
    >
      <path
        d="M2.6 6.3 4.9 8.6 9.4 4"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function Arrow({ className = "h-3 w-3" }: { className?: string }) {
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

export default function Home() {
  return (
    <div className="min-h-dvh bg-canvas text-fg">
      {/* ---------------------------------------------------------- hero */}
      <section className="relative isolate overflow-hidden">
        <div className="atmosphere" aria-hidden="true" />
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

          <div className="mx-auto max-w-2xl pb-16 pt-20 text-center sm:pb-20 sm:pt-28">
            <p className="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-2xs tracking-[0.16em] text-fg-subtle">
              <span
                lang="hi"
                className="text-sm tracking-normal text-accent"
                style={{
                  fontFamily:
                    '"Noto Sans Devanagari", "Kohinoor Devanagari", "Nirmala UI", sans-serif',
                }}
              >
                सखी
              </span>
              <span className="uppercase">a friend you can count on</span>
            </p>

            <h1 className="mt-7 font-display text-5xl font-medium leading-[1.04] tracking-[-0.02em] text-balance sm:text-6xl">
              Consider it handled.
            </h1>

            <p className="mx-auto mt-6 max-w-lg text-md leading-relaxed text-fg-muted">
              Ask the way you&apos;d ask a friend —{" "}
              <span className="text-fg">
                &ldquo;reply to Priya about the Figma review&rdquo;
              </span>{" "}
              — and MySakhi goes and does it across the apps you already use,
              showing you every step.
            </p>

            <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/chat"
                className="group flex items-center gap-2 rounded-lg bg-solid px-5 py-3 text-sm font-semibold text-on-solid transition-colors hover:bg-solid-hover"
              >
                Start a conversation
                <span className="transition-transform duration-200 ease-swift group-hover:translate-x-0.5">
                  <Arrow />
                </span>
              </Link>
              <a
                href="#asks"
                className="rounded-lg border border-line-strong px-5 py-3 text-sm font-medium text-fg-muted transition-colors hover:bg-raised hover:text-fg"
              >
                See what people ask it
              </a>
            </div>
          </div>

          {/* Concrete proof, right in the hero: the actual apps. Sits
              above the hot part of the bloom so nothing gets washed out —
              the bottom of the section is left as clean light. */}
          <div className="pb-28 sm:pb-36">
            <p className="text-center text-2xs uppercase tracking-[0.16em] text-fg-subtle">
              Works inside
            </p>
            <ul className="mt-5 flex flex-wrap items-center justify-center gap-x-7 gap-y-4">
              {WORKS_WITH.map(({ slug, name }) => (
                <li
                  key={slug}
                  className="flex items-center gap-2 text-sm text-fg-muted"
                >
                  <AppLogo slug={slug} name={name} />
                  {name}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------ a real errand */}
      <section className="mx-auto max-w-[1080px] px-5 pt-20 sm:px-8 sm:pt-24">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="font-display text-3xl font-medium tracking-[-0.015em] text-balance sm:text-4xl">
            One sentence in. Two apps touched.
          </h2>
          <p className="mt-4 text-md leading-relaxed text-fg-muted">
            This is the whole interaction — nothing hidden, nothing summarised.
          </p>
        </div>

        <div className="mx-auto mt-11 max-w-2xl overflow-hidden rounded-2xl border border-line bg-panel shadow-[var(--panel-shadow)]">
          <div className="flex h-11 items-center gap-2.5 border-b border-line px-4">
            <Mark className="h-4 w-4" />
            <span className="text-xs font-medium text-fg-muted">
              Figma review follow-up
            </span>
            <span className="ml-auto text-2xs text-fg-faint">
              DeepSeek V4 Flash
            </span>
          </div>

          <div className="space-y-4 p-5 sm:p-6">
            <div className="flex justify-end">
              <p className="max-w-[85%] rounded-2xl rounded-br-md border border-line bg-raised px-4 py-2.5 text-md leading-relaxed text-fg">
                Reply to Priya about the Figma review and put the follow-ups in
                Notion.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <span className="flex w-fit items-center gap-2 rounded-lg border border-line bg-raised py-1.5 pl-2 pr-2.5 text-xs text-fg-muted">
                <AppLogo slug="gmail" name="Gmail" size="h-[15px] w-[15px]" />
                Used Gmail
                <Check />
              </span>
              <span className="flex w-fit items-center gap-2 rounded-lg border border-line bg-raised py-1.5 pl-2 pr-2.5 text-xs text-fg-muted">
                <AppLogo slug="notion" name="Notion" size="h-[15px] w-[15px]" />
                Used Notion
                <Check />
              </span>
            </div>

            <div className="flex items-start gap-3.5">
              <span
                aria-hidden="true"
                className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-line bg-raised text-fg-subtle"
              >
                <Mark className="h-[15px] w-[15px]" />
              </span>
              <p className="min-w-0 text-md leading-relaxed text-[var(--md-body)]">
                Replied to Priya — confirmed you&apos;ll have the review back by
                5pm today. Three follow-ups went onto your{" "}
                <span className="text-fg">Action items</span> page in Notion:
                the spacing pass, the empty-state copy, and the mobile
                breakpoint.
              </p>
            </div>

            <p className="border-t border-line pt-3.5 text-2xs text-fg-faint">
              2 actions taken · 11 seconds · nothing sent without showing you
              first
            </p>
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------- real asks */}
      <section
        id="asks"
        className="mx-auto max-w-[1080px] scroll-mt-10 px-5 pt-20 sm:px-8 sm:pt-28"
      >
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="font-display text-3xl font-medium tracking-[-0.015em] text-balance sm:text-4xl">
            Things people actually ask
          </h2>
          <p className="mt-4 text-md leading-relaxed text-fg-muted">
            No prompt engineering. Plain sentences, the way you&apos;d say them
            out loud.
          </p>
        </div>

        <ul className="mt-11 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {ASKS.map(({ app, text }) => (
            <li
              key={text}
              className="rounded-xl border border-line bg-raised p-4 transition-colors hover:border-line-strong"
            >
              <span className="text-2xs uppercase tracking-[0.12em] text-fg-faint">
                {app}
              </span>
              <p className="mt-2.5 text-md leading-relaxed text-fg-muted">
                &ldquo;{text}&rdquo;
              </p>
            </li>
          ))}
        </ul>
      </section>

      {/* --------------------------------------------------- principles */}
      <section className="mx-auto max-w-[1080px] px-5 pt-20 sm:px-8 sm:pt-28">
        <div className="grid border-t border-line md:grid-cols-3">
          {PRINCIPLES.map(({ title, body }, i) => (
            <div
              key={title}
              className={`py-8 md:py-10 ${
                i > 0
                  ? "border-t border-line md:border-l md:border-t-0 md:pl-8"
                  : "md:pr-8"
              } ${i === 1 ? "md:pr-8" : ""}`}
            >
              <h3 className="font-display text-lg font-medium text-fg">
                {title}
              </h3>
              <p className="mt-2.5 max-w-xs text-sm leading-6 text-fg-muted">
                {body}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* ------------------------------------------------- closing note */}
      <section className="relative isolate mt-20 overflow-hidden border-t border-line sm:mt-28">
        <div className="atmosphere" aria-hidden="true" />
        <div className="relative z-10 mx-auto max-w-[1080px] px-5 py-20 text-center sm:px-8 sm:py-24">
          <h2 className="font-display text-3xl font-medium tracking-[-0.015em] text-balance sm:text-4xl">
            Hand something over.
          </h2>
          <Link
            href="/chat"
            className="group mt-8 inline-flex items-center gap-2 rounded-lg bg-solid px-5 py-3 text-sm font-semibold text-on-solid transition-colors hover:bg-solid-hover"
          >
            Start a conversation
            <span className="transition-transform duration-200 ease-swift group-hover:translate-x-0.5">
              <Arrow />
            </span>
          </Link>
        </div>
      </section>

      <footer className="mx-auto max-w-[1080px] px-5 pb-10 sm:px-8">
        <div className="flex flex-col gap-3 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <Mark className="h-4 w-4 text-fg-subtle" />
            <span className="text-xs text-fg-subtle">
              MySakhi — a learning rebuild
            </span>
          </div>
          <p className="text-2xs text-fg-faint">
            Next.js · Vercel AI SDK · Composio · Firebase
          </p>
        </div>
      </footer>
    </div>
  );
}
