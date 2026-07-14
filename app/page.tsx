import Link from "next/link";

export default function Home() {
  return (
    <div className="flex min-h-dvh flex-1 flex-col items-center justify-center bg-zinc-950 px-6 text-center">
      <h1 className="font-serif text-5xl italic text-zinc-100">
        Your AI assistant
      </h1>
      <h2 className="mt-2 font-serif text-5xl italic text-blue-500">
        That actually does the work
      </h2>
      <p className="mt-6 max-w-md text-sm text-zinc-400">
        MySakhi takes action across the apps you already use — Gmail,
        Calendar, Notion, GitHub and more — and gets the work done.
      </p>
      <Link
        href="/chat"
        className="mt-8 rounded-full bg-white px-6 py-3 text-sm font-medium text-zinc-950 hover:bg-zinc-200"
      >
        Open chat
      </Link>
      <p className="mt-12 text-xs text-zinc-600">
        A learning rebuild of trysakhi.com — Next.js · Vercel AI SDK ·
        Composio · Firebase
      </p>
    </div>
  );
}
