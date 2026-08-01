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
  {
    label: 'Summarize unread email',
    hint: 'Gmail',
    text: 'Summarize my unread emails',
    icon: 'M2.4 5.4A1.6 1.6 0 0 1 4 3.8h8a1.6 1.6 0 0 1 1.6 1.6v5.2A1.6 1.6 0 0 1 12 12.2H4a1.6 1.6 0 0 1-1.6-1.6ZM2.7 5.6 8 9l5.3-3.4',
  },
  {
    label: 'Plan my day',
    hint: 'Calendar',
    text: 'Check my calendar and plan today',
    icon: 'M8 3.6a4.4 4.4 0 1 0 0 8.8 4.4 4.4 0 0 0 0-8.8ZM8 5.6V8l1.7 1',
  },
  {
    label: 'What can you do?',
    hint: 'Capabilities',
    text: 'What can you do?',
    icon: 'M8 2.9 9.2 6.1 12.4 7.3 9.2 8.5 8 11.7 6.8 8.5 3.6 7.3 6.8 6.1Z',
  },
  {
    label: 'Catch me up on AI',
    hint: 'Web search',
    text: 'Search the web for AI news today',
    icon: 'M8 3.2a4.8 4.8 0 1 0 0 9.6 4.8 4.8 0 0 0 0-9.6ZM3.2 8h9.6M8 3.2c1.3 1.3 2 3 2 4.8s-.7 3.5-2 4.8c-1.3-1.3-2-3-2-4.8s.7-3.5 2-4.8Z',
  },
];

/**
 * Flips `data-theme` on <html> and remembers it. Deliberately holds no React
 * state: the attribute is the source of truth, the two icons are swapped by
 * CSS, and the label is static — so there is nothing to hydrate and nothing
 * to flash.
 */
function ThemeToggle() {
  return (
    <button
      type="button"
      onClick={() => {
        const root = document.documentElement;
        const next = root.dataset.theme === 'light' ? 'dark' : 'light';
        root.dataset.theme = next;
        try {
          localStorage.setItem('mysakhi-theme', next);
        } catch {
          // private mode — the choice just won't persist
        }
      }}
      aria-label="Toggle light and dark theme"
      title="Toggle light and dark theme"
      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-fg-muted transition-colors hover:bg-raised hover:text-fg"
    >
      {/* Shown in dark → switches to light */}
      <svg
        viewBox="0 0 16 16"
        aria-hidden="true"
        className="when-dark h-4 w-4"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
      >
        <circle cx="8" cy="8" r="2.9" />
        <path d="M8 1.6v1.5M8 12.9v1.5M14.4 8h-1.5M3.1 8H1.6M12.5 3.5l-1.1 1.1M4.6 11.4l-1.1 1.1M12.5 12.5l-1.1-1.1M4.6 4.6 3.5 3.5" />
      </svg>
      {/* Shown in light → switches to dark */}
      <svg
        viewBox="0 0 16 16"
        aria-hidden="true"
        className="when-light h-4 w-4"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M13.4 9.6A5.8 5.8 0 0 1 6.4 2.6a5.8 5.8 0 1 0 7 7Z" />
      </svg>
    </button>
  );
}

/** Two circles, overlapping. The company you keep. */
function Mark({ className = 'h-7 w-7' }: { className?: string }) {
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
        strokeWidth="1.2"
      />
      <circle
        cx="12.4"
        cy="10"
        r="4.4"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.2"
      />
    </svg>
  );
}

export default function ChatPage() {
  const { user, localMode } = useAuth();

  if (!localMode && user === undefined) {
    return (
      <Shell>
        <Mark className="breathe h-8 w-8 text-fg-subtle" />
        <span className="sr-only">Loading</span>
      </Shell>
    );
  }
  if (!localMode && user === null) {
    return (
      <Shell>
        <div className="w-full max-w-[380px]">
          <Mark className="h-8 w-8 text-fg" />
          <h1 className="mt-7 text-2xl font-semibold text-fg">
            Sign in to continue
          </h1>
          <p className="mt-2 text-base leading-6 text-fg-muted">
            MySakhi works across your connected apps, so it needs to know who
            you are before it takes any action.
          </p>
          <button
            onClick={() => signInWithGoogle()}
            className="mt-7 flex w-full items-center justify-center gap-2.5 rounded-lg bg-solid px-4 py-2.5 text-sm font-semibold text-on-solid transition-colors hover:bg-solid-hover"
          >
            <GoogleGlyph />
            Continue with Google
          </button>
          <p className="mt-4 text-xs leading-5 text-fg-faint">
            You stay in control — every action is shown to you as it happens.
          </p>
        </div>
      </Shell>
    );
  }
  return <ChatApp key={user?.uid ?? 'local'} />;
}

function GoogleGlyph() {
  return (
    <svg viewBox="0 0 18 18" aria-hidden="true" className="h-4 w-4">
      <path
        fill="#4285F4"
        d="M17.64 9.2c0-.64-.06-1.25-.16-1.84H9v3.48h4.84a4.14 4.14 0 0 1-1.8 2.72v2.26h2.92c1.7-1.57 2.68-3.88 2.68-6.62Z"
      />
      <path
        fill="#34A853"
        d="M9 18c2.43 0 4.47-.8 5.96-2.18l-2.92-2.26c-.8.54-1.84.86-3.04.86-2.34 0-4.32-1.58-5.03-3.7H.96v2.33A9 9 0 0 0 9 18Z"
      />
      <path
        fill="#FBBC05"
        d="M3.97 10.72a5.4 5.4 0 0 1 0-3.44V4.95H.96a9 9 0 0 0 0 8.1l3.01-2.33Z"
      />
      <path
        fill="#EA4335"
        d="M9 3.58c1.32 0 2.5.45 3.44 1.35l2.58-2.58C13.46.89 11.43 0 9 0A9 9 0 0 0 .96 4.95l3.01 2.33C4.68 5.16 6.66 3.58 9 3.58Z"
      />
    </svg>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative flex h-dvh flex-col items-center justify-center bg-canvas px-6">
      <div className="absolute right-4 top-4">
        <ThemeToggle />
      </div>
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
  const awaitingFirstToken =
    status === 'submitted' && messages.at(-1)?.role === 'user';

  return (
    <div className="flex h-dvh overflow-hidden bg-canvas text-fg">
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

      <main className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 shrink-0 items-center justify-between gap-3 border-b border-line px-3 sm:px-5">
          <div className="flex min-w-0 items-center gap-1.5">
            <button
              onClick={() => setMobileSidebarOpen(true)}
              aria-label="Open navigation"
              className="-ml-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-fg-muted transition-colors hover:bg-raised hover:text-fg md:hidden"
            >
              <svg viewBox="0 0 16 16" aria-hidden="true" className="h-4 w-4">
                <path
                  d="M2.6 4.5h10.8M2.6 8h10.8M2.6 11.5h10.8"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                />
              </svg>
            </button>
            <h1 className="truncate text-sm font-medium text-fg-muted">
              {chats.find(c => c.id === chatId)?.title ?? 'New chat'}
            </h1>
          </div>
          <div className="flex shrink-0 items-center gap-0.5">
            <ThemeToggle />
            <ModelPicker value={model} onChange={setModel} />
          </div>
        </header>

        <div className="flex-1 overflow-y-auto">
          <div className="mx-auto flex w-full max-w-[720px] flex-col gap-7 px-4 py-8 sm:px-6">
            {messages.length === 0 && (
              <div className="rise mt-10 sm:mt-[12vh]">
                <Mark className="h-8 w-8 text-fg" />
                <h2 className="mt-7 text-3xl font-semibold text-fg sm:text-4xl">
                  What can I take
                  <br className="hidden sm:block" /> off your plate?
                </h2>
                <p className="mt-3 max-w-sm text-md leading-relaxed text-fg-muted">
                  I can search, organize, and act across the apps you already
                  use — and show you every step.
                </p>

                <div className="mt-9 grid overflow-hidden rounded-xl border border-line sm:grid-cols-2">
                  {SUGGESTIONS.map((s, i) => (
                    <button
                      key={s.label}
                      onClick={() => submit(s.text)}
                      aria-label={s.text}
                      className={`group flex items-center gap-3 px-4 py-3.5 text-left transition-colors hover:bg-raised ${
                        i % 2 === 0 ? 'sm:border-r sm:border-line' : ''
                      } ${i < 2 ? 'border-b border-line' : ''} ${
                        i === 2 ? 'border-b border-line sm:border-b-0' : ''
                      }`}
                    >
                      <svg
                        viewBox="0 0 16 16"
                        aria-hidden="true"
                        className="h-4 w-4 shrink-0 text-fg-faint transition-colors group-hover:text-accent"
                      >
                        <path
                          d={s.icon}
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm text-fg-muted transition-colors group-hover:text-fg">
                          {s.label}
                        </span>
                        <span className="mt-0.5 block text-2xs text-fg-faint">
                          {s.hint}
                        </span>
                      </span>
                      <span
                        aria-hidden="true"
                        className="shrink-0 text-fg-faint opacity-0 transition-all duration-200 ease-swift group-hover:translate-x-0.5 group-hover:opacity-100"
                      >
                        <svg viewBox="0 0 12 12" className="h-3 w-3">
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
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages.map(m => (
              <Message key={m.id} message={m} />
            ))}

            {awaitingFirstToken && (
              <div className="rise flex items-center gap-3.5">
                <span
                  aria-hidden="true"
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-line bg-raised text-fg-subtle"
                >
                  <Mark className="breathe h-[15px] w-[15px]" />
                </span>
                <span className="text-sm text-fg-subtle">Thinking…</span>
              </div>
            )}

            {error && (
              <p
                role="alert"
                className="rounded-lg border border-[var(--danger-line)] bg-[var(--danger-wash)] px-3.5 py-2.5 text-sm leading-6 text-danger"
              >
                {error.message}
              </p>
            )}
            <div ref={bottomRef} />
          </div>
        </div>

        <footer className="relative shrink-0 px-4 pb-4 sm:px-6 sm:pb-5">
          {/* Lets the transcript dissolve into the composer instead of
              colliding with it. */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 -top-8 h-8 bg-[linear-gradient(to_bottom,transparent,var(--color-canvas))]"
          />
          <form
            onSubmit={e => {
              e.preventDefault();
              submit(input);
            }}
            className="mx-auto w-full max-w-[720px]"
          >
            <div className="rounded-2xl border border-line bg-raised transition-all duration-200 focus-within:border-line-strong focus-within:shadow-[0_0_0_3px_var(--focus-glow)]">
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
                className="block max-h-44 min-h-[46px] w-full resize-none bg-transparent px-4 pb-1 pt-3.5 text-md leading-6 text-fg outline-none placeholder:text-fg-faint"
              />
              <div className="flex items-center justify-between gap-3 px-3 pb-2.5">
                <p className="hidden select-none pl-1 text-2xs text-fg-faint sm:block">
                  <kbd className="font-sans">Enter</kbd> to send ·{' '}
                  <kbd className="font-sans">Shift</kbd> +{' '}
                  <kbd className="font-sans">Enter</kbd> for a new line
                </p>
                <span className="sm:hidden" />
                {busy ? (
                  <button
                    type="button"
                    onClick={() => stop()}
                    aria-label="Stop generating"
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-line-strong bg-canvas text-accent transition-colors hover:bg-overlay"
                  >
                    <svg
                      viewBox="0 0 16 16"
                      aria-hidden="true"
                      className="h-3 w-3"
                    >
                      <rect
                        x="3.5"
                        y="3.5"
                        width="9"
                        height="9"
                        rx="1.6"
                        fill="currentColor"
                      />
                    </svg>
                  </button>
                ) : (
                  <button
                    type="submit"
                    disabled={!input.trim()}
                    aria-label="Send message"
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-solid text-on-solid transition-all duration-200 ease-swift hover:bg-solid-hover disabled:bg-overlay disabled:text-fg-faint"
                  >
                    <svg
                      viewBox="0 0 16 16"
                      aria-hidden="true"
                      className="h-4 w-4"
                    >
                      <path
                        d="M8 12.6V3.8M4.4 7.2 8 3.6l3.6 3.6"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.6"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </button>
                )}
              </div>
            </div>
          </form>
          <p className="mx-auto mt-2.5 max-w-[720px] text-center text-2xs text-fg-faint">
            Sakhi can make changes in your connected apps. Review important
            actions before they happen.
          </p>
        </footer>
      </main>
    </div>
  );
}
