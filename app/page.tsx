import Link from "next/link";

const principles = [
  {
    kicker: "01",
    title: "It acts, not advises",
    body: "Connect Gmail, Calendar, Notion or GitHub and ask in plain words. Sakhi picks the tools and does the work.",
  },
  {
    kicker: "02",
    title: "Nothing happens off-screen",
    body: "Every tool call surfaces as a status chip you can open — the exact request, the exact response.",
  },
  {
    kicker: "03",
    title: "The thread remembers",
    body: "Conversations are saved and titled automatically, so you can pick up an errand days later.",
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

function Tile({ letter }: { letter: string }) {
  return (
    <span className="flex h-[15px] w-[15px] items-center justify-center rounded-[4px] bg-overlay text-[8px] font-semibold uppercase text-fg-muted ring-1 ring-line">
      {letter}
    </span>
  );
}

export default function Home() {
  return (
    <div className="min-h-dvh bg-canvas text-fg">
      <div className="bg-[radial-gradient(60%_45%_at_50%_-8%,var(--hero-glow),transparent_70%)]">
        <header className="mx-auto flex h-16 max-w-[1080px] items-center justify-between px-5 sm:px-8">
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
              <svg viewBox="0 0 12 12" aria-hidden="true" className="h-3 w-3">
                <path
                  d="M2.6 6h6.8M6.6 3.2 9.4 6l-2.8 2.8"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
          </Link>
        </header>

        <main className="mx-auto max-w-[1080px] px-5 sm:px-8">
          <section className="grid items-center gap-14 pb-20 pt-16 sm:pt-24 lg:grid-cols-2 lg:gap-16 lg:pb-28">
            <div className="max-w-xl">
              <p className="flex items-center gap-2 text-2xs font-medium uppercase tracking-[0.18em] text-fg-subtle">
                <span
                  aria-hidden="true"
                  className="h-1 w-1 rounded-full bg-accent"
                />
                Execution assistant
              </p>
              <h1 className="mt-6 text-4xl font-semibold text-balance sm:text-5xl lg:text-[3.4rem] lg:leading-[1.03]">
                Make room for work that matters
                <span className="text-accent">.</span>
              </h1>
              <p className="mt-6 max-w-md text-md leading-relaxed text-fg-muted">
                MySakhi connects to the apps you already use and turns a single
                sentence into finished work — with every step shown to you as it
                happens.
              </p>
              <div className="mt-9 flex flex-wrap items-center gap-3">
                <Link
                  href="/chat"
                  className="group flex items-center gap-2 rounded-lg bg-solid px-4 py-2.5 text-sm font-semibold text-on-solid transition-colors hover:bg-solid-hover"
                >
                  Start a conversation
                  <span className="transition-transform duration-200 ease-swift group-hover:translate-x-0.5">
                    <svg
                      viewBox="0 0 12 12"
                      aria-hidden="true"
                      className="h-3 w-3"
                    >
                      <path
                        d="M2.6 6h6.8M6.6 3.2 9.4 6l-2.8 2.8"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </span>
                </Link>
                <a
                  href="#how"
                  className="rounded-lg border border-line px-4 py-2.5 text-sm font-medium text-fg-muted transition-colors hover:border-line-strong hover:bg-raised hover:text-fg"
                >
                  How it works
                </a>
              </div>
            </div>

            {/* A slice of the real thing, built from the same components. */}
            <div className="rise overflow-hidden rounded-xl border border-line bg-panel shadow-[var(--panel-shadow)]">
              <div className="flex h-10 items-center gap-2.5 border-b border-line px-3.5">
                <Mark className="h-4 w-4" />
                <span className="text-xs font-medium text-fg-muted">
                  New chat
                </span>
                <span className="ml-auto text-2xs text-fg-faint">
                  DeepSeek V4 Flash
                </span>
              </div>
              <div className="space-y-3 p-4">
                <div className="flex justify-end">
                  <p className="max-w-[80%] rounded-2xl rounded-br-md border border-line bg-raised px-3.5 py-2 text-sm text-fg">
                    Any unread email I need to answer today?
                  </p>
                </div>

                <div className="flex w-fit items-center gap-2 rounded-lg border border-line bg-raised py-1.5 pl-2 pr-2.5 text-xs">
                  <Tile letter="G" />
                  <span className="text-fg-muted">Used Gmail</span>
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
                </div>

                <div className="flex w-fit items-center gap-2 rounded-lg border border-[var(--accent-line)] bg-[var(--accent-wash)] py-1.5 pl-2 pr-2.5 text-xs">
                  <Tile letter="C" />
                  <span className="sweep font-medium">
                    Working with Google Calendar
                  </span>
                  <span
                    aria-hidden="true"
                    className="breathe h-[5px] w-[5px] rounded-full bg-accent"
                  />
                </div>

                <div className="space-y-1.5 pt-1.5">
                  <p className="text-sm leading-6 text-[var(--md-body)]">
                    Three need you today. The Figma review is the only one with
                    a deadline —
                  </p>
                  <p className="h-2 w-4/5 rounded-full bg-line" />
                  <p className="h-2 w-2/5 rounded-full bg-line" />
                </div>
              </div>
            </div>
          </section>
        </main>
      </div>

      <section
        id="how"
        className="mx-auto max-w-[1080px] scroll-mt-16 px-5 sm:px-8"
      >
        <div className="grid border-t border-line md:grid-cols-3">
          {principles.map(({ kicker, title, body }, i) => (
            <div
              key={title}
              className={`py-8 md:py-10 ${
                i > 0
                  ? "border-t border-line md:border-l md:border-t-0 md:pl-8"
                  : "md:pr-8"
              } ${i === 1 ? "md:pr-8" : ""}`}
            >
              <span className="font-mono text-2xs tracking-[0.14em] text-fg-faint">
                {kicker}
              </span>
              <h2 className="mt-4 text-base font-semibold text-fg">{title}</h2>
              <p className="mt-2 max-w-xs text-sm leading-6 text-fg-muted">
                {body}
              </p>
            </div>
          ))}
        </div>
      </section>

      <footer className="mx-auto mt-8 max-w-[1080px] px-5 pb-10 sm:px-8">
        <div className="flex flex-col gap-3 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <Mark className="h-4 w-4 text-fg-subtle" />
            <span className="text-xs text-fg-subtle">MySakhi</span>
          </div>
          <p className="text-2xs text-fg-faint">
            Next.js · Vercel AI SDK · Composio · Firebase
          </p>
        </div>
      </footer>
    </div>
  );
}
