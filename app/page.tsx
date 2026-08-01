import Link from "next/link";

const capabilities = [
  { icon: "✦", label: "Take action", detail: "Across the tools you already use" },
  { icon: "↗", label: "Stay in the loop", detail: "Review every step as it happens" },
  { icon: "⌁", label: "Keep context", detail: "Pick up where your work left off" },
];

export default function Home() {
  return (
    <main className="relative isolate min-h-dvh overflow-hidden bg-zinc-950 px-5 py-5 text-zinc-100 sm:px-8">
      <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_80%_60%_at_50%_-15%,rgba(109,40,217,0.30),transparent_65%),radial-gradient(ellipse_50%_45%_at_90%_100%,rgba(37,99,235,0.15),transparent_65%)]" />
      <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-px bg-gradient-to-r from-transparent via-violet-400/60 to-transparent" />

      <nav className="mx-auto flex max-w-6xl items-center justify-between">
        <div className="flex items-center gap-2.5 font-semibold tracking-tight">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-violet-400 to-indigo-600 text-sm text-white shadow-lg shadow-violet-950/50">S</span>
          <span>MySakhi</span>
        </div>
        <Link href="/chat" className="rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-sm text-zinc-300 transition hover:border-white/20 hover:bg-white/[0.08] hover:text-white">
          Open workspace
        </Link>
      </nav>

      <section className="mx-auto flex max-w-4xl flex-col items-center pb-16 pt-24 text-center sm:pb-24 sm:pt-32">
        <p className="rounded-full border border-violet-400/20 bg-violet-400/10 px-3 py-1 text-xs font-medium tracking-wide text-violet-200">
          Your personal execution assistant
        </p>
        <h1 className="mt-7 max-w-3xl text-5xl font-semibold tracking-[-0.055em] text-balance sm:text-7xl">
          Make room for work that <span className="bg-gradient-to-r from-violet-300 via-indigo-300 to-sky-300 bg-clip-text text-transparent">matters.</span>
        </h1>
        <p className="mt-6 max-w-xl text-pretty text-base leading-7 text-zinc-400 sm:text-lg">
          MySakhi connects to the apps you use and turns a simple request into finished work — with you in control.
        </p>
        <div className="mt-9 flex flex-wrap justify-center gap-3">
          <Link href="/chat" className="group inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-semibold text-zinc-950 shadow-xl shadow-violet-950/30 transition hover:-translate-y-0.5 hover:bg-violet-50">
            Start a conversation <span className="transition-transform group-hover:translate-x-0.5">→</span>
          </Link>
          <a href="#how-it-works" className="rounded-full border border-zinc-700 bg-zinc-900/60 px-5 py-3 text-sm font-medium text-zinc-300 transition hover:border-zinc-500 hover:bg-zinc-800">
            See how it works
          </a>
        </div>
      </section>

      <section id="how-it-works" className="mx-auto grid max-w-6xl gap-3 md:grid-cols-3">
        {capabilities.map(({ icon, label, detail }) => (
          <div key={label} className="rounded-2xl border border-white/[0.08] bg-white/[0.035] p-5 backdrop-blur-sm transition hover:border-violet-400/25 hover:bg-white/[0.06]">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-violet-400/20 bg-violet-400/10 text-sm text-violet-200">{icon}</span>
            <h2 className="mt-5 text-sm font-semibold text-zinc-100">{label}</h2>
            <p className="mt-1 text-sm leading-6 text-zinc-500">{detail}</p>
          </div>
        ))}
      </section>

      <p className="mx-auto mt-12 max-w-6xl text-center text-xs text-zinc-600">
        Built with Next.js, Vercel AI SDK, Composio, and Firebase.
      </p>
    </main>
  );
}
