'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useChat } from '@ai-sdk/react';
import { DefaultChatTransport, generateId, type UIMessage } from 'ai';
import { useAuth } from '@/components/auth-provider';
import { Message } from '@/components/chat/message';
import { ModelPicker } from '@/components/chat/model-picker';
import { Sidebar } from '@/components/chat/sidebar';
import { signInWithGoogle, signOut } from '@/lib/firebase';
import { DEFAULT_MODEL_ID } from '@/lib/models';
import type { ChatMeta } from '@/lib/types';

const SUGGESTIONS = [
  { label: 'Summarize unread email', icon: '✉', text: 'Summarize my unread emails' },
  { label: 'Plan my day', icon: '◷', text: 'Check my calendar and plan today' },
  { label: 'Explore capabilities', icon: '✦', text: 'What can you do?' },
  { label: 'Catch me up on AI', icon: '⌁', text: 'Search the web for AI news today' },
];

export default function ChatPage() {
  const { user, localMode } = useAuth();

  if (!localMode && user === undefined) {
    return (
      <Shell>
        <p className="text-sm text-zinc-500">Loading…</p>
      </Shell>
    );
  }
  if (!localMode && user === null) {
    return (
      <Shell>
        <div className="w-full max-w-sm rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
          <h1 className="text-lg font-semibold text-zinc-100">
            Sign in required
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Please sign in with Google to access chat.
          </p>
          <button
            onClick={() => signInWithGoogle()}
            className="mt-4 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-4 py-2 text-sm text-zinc-100 hover:bg-zinc-800"
          >
            Sign in with Google
          </button>
        </div>
      </Shell>
    );
  }
  return <ChatApp key={user?.uid ?? 'local'} />;
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative flex h-dvh items-center justify-center overflow-hidden bg-zinc-950 px-5">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_70%_55%_at_50%_0%,rgba(109,40,217,0.20),transparent_70%)]" />
      {children}
    </div>
  );
}

function ChatApp() {
  const { user, localMode, getToken } = useAuth();
  const [chatId, setChatId] = useState(() => generateId());
  const [chats, setChats] = useState<ChatMeta[]>([]);
  const [initialMessages, setInitialMessages] = useState<UIMessage[]>([]);
  const [model, setModel] = useState(DEFAULT_MODEL_ID);
  const [input, setInput] = useState('');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const titledRef = useRef<Set<string>>(new Set());
  const bottomRef = useRef<HTMLDivElement>(null);

  const authHeaders = useCallback(async (): Promise<Record<string, string>> => {
    const token = await getToken();
    return token ? { Authorization: `Bearer ${token}` } : {};
  }, [getToken]);

  // Model and chatId are sent per-request via sendMessage options, so the
  // transport only needs auth headers (resolved fresh on every request).
  const transport = useMemo(
    () => new DefaultChatTransport({ api: '/api/chat', headers: authHeaders }),
    [authHeaders]
  );

  const { messages, sendMessage, status, stop, setMessages, error } = useChat({
    id: chatId,
    messages: initialMessages,
    transport,
  });

  const refreshChats = useCallback(async () => {
    try {
      const res = await fetch('/api/chats', { headers: await authHeaders() });
      if (res.ok) setChats((await res.json()).chats);
    } catch {
      // history is best-effort
    }
  }, [authHeaders]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- setChats fires after an awaited fetch, not synchronously
    refreshChats();
  }, [refreshChats]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Auto-title after the first completed exchange.
  useEffect(() => {
    if (status !== 'ready' || messages.length < 2) return;
    if (titledRef.current.has(chatId)) return;
    titledRef.current.add(chatId);
    const firstUser = messages.find(m => m.role === 'user');
    const text = firstUser?.parts
      .filter(p => p.type === 'text')
      .map(p => (p as { text: string }).text)
      .join('');
    if (!text) return;
    (async () => {
      await fetch('/api/chat/title', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(await authHeaders()),
        },
        body: JSON.stringify({ chatId, firstMessage: text }),
      }).catch(() => {});
      refreshChats();
    })();
  }, [status, messages, chatId, authHeaders, refreshChats]);

  const newChat = () => {
    setChatId(generateId());
    setInitialMessages([]);
    setMessages([]);
    setMobileSidebarOpen(false);
  };

  const openChat = async (id: string) => {
    try {
      const res = await fetch(`/api/chats/${id}`, {
        headers: await authHeaders(),
      });
      const data = res.ok ? await res.json() : { messages: [] };
      titledRef.current.add(id);
      setInitialMessages(data.messages);
      setMessages(data.messages);
      setChatId(id);
    } catch {
      // ignore
    }
  };

  const removeChat = async (id: string) => {
    await fetch(`/api/chats/${id}`, {
      method: 'DELETE',
      headers: await authHeaders(),
    }).catch(() => {});
    setChats(cs => cs.filter(c => c.id !== id));
    if (id === chatId) newChat();
  };

  const submit = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || status === 'streaming' || status === 'submitted') return;
    sendMessage({ text: trimmed }, { body: { model, chatId } });
    setInput('');
    // A brand-new chat shows up in the sidebar once saved server-side.
    setTimeout(refreshChats, 2000);
  };

  const busy = status === 'streaming' || status === 'submitted';

  return (
    <div className="flex h-dvh overflow-hidden bg-zinc-950 text-zinc-100">
      <Sidebar
        chats={chats}
        activeChatId={chatId}
        onSelect={openChat}
        onNew={newChat}
        onDelete={removeChat}
        userLabel={
          localMode ? 'Local mode (no auth)' : user?.email ?? 'Signed in'
        }
        onSignOut={localMode ? undefined : () => signOut()}
        mobileOpen={mobileSidebarOpen}
        onClose={() => setMobileSidebarOpen(false)}
      />

      <main className="relative flex min-w-0 flex-1 flex-col bg-[radial-gradient(ellipse_80%_50%_at_50%_0%,rgba(79,70,229,0.08),transparent_70%)]">
        <header className="flex h-14 items-center justify-between border-b border-zinc-800/90 bg-zinc-950/50 px-3 backdrop-blur-sm sm:px-5">
          <div className="flex min-w-0 items-center gap-2">
            <button
              onClick={() => setMobileSidebarOpen(true)}
              aria-label="Open navigation"
              className="flex h-8 w-8 items-center justify-center rounded-lg text-zinc-400 transition hover:bg-zinc-800 hover:text-zinc-100 md:hidden"
            >
              <span className="text-lg leading-none">☰</span>
            </button>
            <span className="truncate text-sm font-medium text-zinc-300">
            {chats.find(c => c.id === chatId)?.title ?? 'New chat'}
            </span>
          </div>
          <ModelPicker value={model} onChange={setModel} />
        </header>

        <div className="flex-1 overflow-y-auto">
          <div className="mx-auto flex w-full max-w-3xl flex-col gap-5 px-4 py-6 sm:px-6">
            {messages.length === 0 && (
              <div className="mt-12 text-center sm:mt-20">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-400 to-indigo-600 text-lg font-bold text-white shadow-xl shadow-violet-950/50">
                  S
                </div>
                <p className="mt-6 text-sm font-medium text-violet-300">Hi, I&apos;m Sakhi</p>
                <h1 className="mt-2 text-3xl font-semibold tracking-tight text-zinc-100 sm:text-4xl">
                  What can I take off your plate?
                </h1>
                <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-zinc-500">
                  I can search, organize, and work across your connected apps.
                </p>
                <div className="mx-auto mt-8 grid max-w-xl gap-2 text-left sm:grid-cols-2">
                  {SUGGESTIONS.map(s => (
                    <button
                      key={s.label}
                      onClick={() => submit(s.text)}
                      className="group flex items-center gap-3 rounded-xl border border-zinc-800 bg-zinc-900/40 px-3.5 py-3 text-left text-xs text-zinc-400 transition hover:border-violet-400/30 hover:bg-zinc-900 hover:text-zinc-200"
                    >
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-zinc-800 text-sm text-violet-300 transition group-hover:bg-violet-400/15">{s.icon}</span>
                      <span>{s.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
            {messages.map(m => (
              <Message key={m.id} message={m} />
            ))}
            {error && (
              <p className="rounded-lg border border-red-900 bg-red-950/40 px-3 py-2 text-xs text-red-300">
                {error.message}
              </p>
            )}
            <div ref={bottomRef} />
          </div>
        </div>

        <footer className="border-t border-zinc-800/90 bg-zinc-950/70 p-3 backdrop-blur-md sm:p-4">
          <form
            onSubmit={e => {
              e.preventDefault();
              submit(input);
            }}
            className="mx-auto flex max-w-3xl items-end gap-2"
          >
            <div className="min-w-0 flex-1 rounded-2xl border border-zinc-700 bg-zinc-900/90 p-1.5 shadow-lg shadow-black/10 transition focus-within:border-violet-400/50 focus-within:ring-2 focus-within:ring-violet-400/10">
              <textarea
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    submit(input);
                  }
                }}
                rows={1}
                placeholder="Ask Sakhi to do something…"
                aria-label="Message Sakhi"
                className="block max-h-40 min-h-11 w-full resize-none bg-transparent px-3 py-2.5 text-sm leading-5 text-zinc-100 outline-none placeholder:text-zinc-600"
              />
            </div>
            {busy ? (
              <button
                type="button"
                onClick={() => stop()}
                className="rounded-xl border border-zinc-700 px-3.5 py-3 text-sm font-medium text-zinc-300 transition hover:bg-zinc-800"
              >
                Stop
              </button>
            ) : (
              <button
                type="submit"
                disabled={!input.trim()}
                aria-label="Send message"
                className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 text-lg font-medium text-white shadow-lg shadow-violet-950/30 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40"
              >
                ↑
              </button>
            )}
          </form>
          <p className="mx-auto mt-2 hidden max-w-3xl px-1 text-center text-[11px] text-zinc-600 sm:block">
            Sakhi can make changes in your connected apps. Review important actions before they happen.
          </p>
        </footer>
      </main>
    </div>
  );
}
