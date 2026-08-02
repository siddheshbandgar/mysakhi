'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useChat } from '@ai-sdk/react';
import { DefaultChatTransport, generateId, type UIMessage } from 'ai';
import { useAuth } from '@/components/auth-provider';
import { Mark } from '@/components/mark';
import { Message } from '@/components/chat/message';
import { ModelPicker } from '@/components/chat/model-picker';
import { ConnectionsPanel } from '@/components/chat/connections-panel';
import { Sidebar } from '@/components/chat/sidebar';
import { signInWithGoogle, signOut } from '@/lib/firebase';
import { DEFAULT_MODEL_ID } from '@/lib/models';
import { logoUrl } from '@/lib/tool-display';
import type { ChatMeta } from '@/lib/types';

// Openers written as whole sentences, the way someone would actually
// say them — and tagged with the app they'll touch, so the first screen
// tells you what this thing reaches.
const SUGGESTIONS = [
  {
    app: 'gmail',
    hint: 'Gmail',
    text: 'Summarise my unread email and draft the replies',
  },
  {
    app: 'googlecalendar',
    hint: 'Calendar',
    text: 'What does my day look like? Move anything that clashes',
  },
  {
    app: 'linkedin',
    hint: 'LinkedIn',
    text: 'Draft a LinkedIn post about what I shipped this week',
  },
  {
    app: 'google_search_console',
    hint: 'Search Console',
    text: 'Which pages lost clicks in Search Console this month?',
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
      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-fg-muted transition-colors hover:bg-raised hover:text-fg"
    >
      {/* Shown in dark → switches to light */}
      <svg
        viewBox="0 0 16 16"
        aria-hidden="true"
        className="when-dark h-[18px] w-[18px]"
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
        className="when-light h-[18px] w-[18px]"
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

/** The real logo of a real app, so the first screen names what it reaches. */
function AppMark({ slug, name }: { slug: string; name: string }) {
  const url = logoUrl(slug);
  const [failed, setFailed] = useState(false);
  const base = 'h-6 w-6 shrink-0 rounded-lg ring-1 ring-line';
  if (!url || failed) {
    return (
      <span
        className={`${base} flex items-center justify-center bg-overlay text-xs font-semibold uppercase text-fg-muted`}
      >
        {name.charAt(0)}
      </span>
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element -- remote CDN logos, next/image needs domain config
    <img
      src={url}
      alt=""
      className={`${base} object-contain`}
      onError={() => setFailed(true)}
    />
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
        <div>
          <Mark className="h-9 w-9 text-fg" />
          <h1 className="mt-8 font-display text-3xl font-semibold tracking-[-0.02em] text-fg">
            Sign in to continue
          </h1>
          <p className="mt-3 text-lg leading-7 text-fg-muted">
            MySakhi works across your connected apps, so it needs to know who
            you are before it takes any action.
          </p>
          <button
            onClick={() => signInWithGoogle()}
            className="mt-8 flex w-full items-center justify-center gap-2.5 rounded-xl bg-solid px-4 py-3.5 text-base font-semibold text-on-solid transition-colors hover:bg-solid-hover"
          >
            <GoogleGlyph />
            Continue with Google
          </button>
          <p className="mt-4 text-sm leading-6 text-fg-subtle">
            You stay in control. Every action is shown to you as it happens.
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
    <div className="relative isolate flex h-dvh flex-col items-center justify-center overflow-hidden bg-canvas px-6">
      <div className="atmosphere" aria-hidden="true" />
      <div className="absolute right-4 top-4 z-10">
        <ThemeToggle />
      </div>
      <div className="relative z-10 w-full max-w-[400px]">{children}</div>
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
  const [connectionsOpen, setConnectionsOpen] = useState(false);
  // Keyboard tip: always on a fresh chat; otherwise only sometimes when
  // switching threads — never as permanent chrome under the composer.
  const [showSendHint, setShowSendHint] = useState(true);
  const titledRef = useRef<Set<string>>(new Set());
  const bottomRef = useRef<HTMLDivElement>(null);
  const hintChatIdRef = useRef<string | null>(null);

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

  // Decide the send-hint once per chat thread (not on every render).
  useEffect(() => {
    if (hintChatIdRef.current === chatId) return;
    hintChatIdRef.current = chatId;
    setShowSendHint(messages.length === 0 || Math.random() < 0.28);
  }, [chatId, messages.length]);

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
    setShowSendHint(true);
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
    setShowSendHint(false);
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
        onOpenConnections={() => {
          setMobileSidebarOpen(false);
          setConnectionsOpen(true);
        }}
        mobileOpen={mobileSidebarOpen}
        onClose={() => setMobileSidebarOpen(false)}
      />

      <ConnectionsPanel
        open={connectionsOpen}
        onClose={() => setConnectionsOpen(false)}
        authHeaders={authHeaders}
      />

      {/* The light gathers where you speak: the bloom is anchored to the
          bottom of the column, so the composer sits in the warm part. */}
      <main className="relative isolate flex min-w-0 flex-1 flex-col">
        <div className="atmosphere soft" aria-hidden="true" />
        <header className="relative z-10 flex h-16 shrink-0 items-center justify-between gap-3 border-b border-line px-3 sm:px-5">
          <div className="flex min-w-0 items-center gap-2">
            <button
              onClick={() => setMobileSidebarOpen(true)}
              aria-label="Open navigation"
              className="-ml-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-fg-muted transition-colors hover:bg-raised hover:text-fg md:hidden"
            >
              <svg viewBox="0 0 16 16" aria-hidden="true" className="h-[18px] w-[18px]">
                <path
                  d="M2.6 4.5h10.8M2.6 8h10.8M2.6 11.5h10.8"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                />
              </svg>
            </button>
            <h1 className="truncate text-base font-medium text-fg">
              {chats.find(c => c.id === chatId)?.title ?? 'New chat'}
            </h1>
          </div>
          <div className="flex shrink-0 items-center gap-1">
            <ThemeToggle />
            <ModelPicker value={model} onChange={setModel} />
          </div>
        </header>

        <div className="relative z-10 flex-1 overflow-y-auto">
          <div className="mx-auto flex w-full max-w-[760px] flex-col gap-8 px-4 py-9 sm:px-6">
            {messages.length === 0 && (
              <div className="rise mt-4 text-center sm:mt-[4vh]">
                <Mark className="mx-auto h-10 w-10 text-fg" />
                <h2 className="mt-8 font-display text-3xl font-semibold tracking-[-0.025em] text-fg sm:text-5xl">
                  What needs doing?
                </h2>
                <p className="mx-auto mt-5 max-w-lg text-lg leading-relaxed text-fg-muted">
                  Ask the way you&apos;d ask a friend. I&apos;ll go and do it
                  across your apps, and show you every step on the way.
                </p>

                <ul className="mx-auto mt-10 max-w-xl space-y-2.5 text-left">
                  {SUGGESTIONS.map(s => (
                    <li key={s.text}>
                      <button
                        onClick={() => submit(s.text)}
                        aria-label={s.text}
                        className="group flex w-full items-center gap-3.5 rounded-2xl border border-line bg-raised px-4 py-3.5 text-left transition-colors hover:border-line-strong hover:bg-overlay"
                      >
                        <AppMark slug={s.app} name={s.hint} />
                        <span className="min-w-0 flex-1">
                          <span className="block text-base leading-6 text-fg-muted transition-colors group-hover:text-fg">
                            &ldquo;{s.text}&rdquo;
                          </span>
                          <span className="mt-1 block text-sm text-fg-subtle">
                            {s.hint}
                          </span>
                        </span>
                        <span
                          aria-hidden="true"
                          className="shrink-0 text-fg-faint opacity-0 transition-all duration-200 ease-swift group-hover:translate-x-0.5 group-hover:opacity-100"
                        >
                          <svg viewBox="0 0 12 12" className="h-3.5 w-3.5">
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
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {messages.map(m => (
              <Message key={m.id} message={m} />
            ))}

            {awaitingFirstToken && (
              <div className="rise flex items-center gap-4">
                <span
                  aria-hidden="true"
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-line bg-raised text-fg-subtle"
                >
                  <Mark className="breathe h-4 w-4" />
                </span>
                <span className="text-base text-fg-subtle">Thinking…</span>
              </div>
            )}

            {error && (
              <p
                role="alert"
                className="rounded-xl border border-[var(--danger-line)] bg-[var(--danger-wash)] px-4 py-3 text-base leading-7 text-danger"
              >
                {error.message}
              </p>
            )}
            <div ref={bottomRef} />
          </div>
        </div>

        <footer className="relative z-10 shrink-0 px-4 pb-5 sm:px-6 sm:pb-6">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 -top-10 h-10 bg-[linear-gradient(to_bottom,transparent,var(--color-canvas))]"
          />
          <form
            onSubmit={e => {
              e.preventDefault();
              submit(input);
            }}
            className="mx-auto w-full max-w-[760px]"
          >
            <div className="rounded-2xl border border-line bg-raised transition-colors duration-200 focus-within:border-accent">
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
                className="block max-h-48 min-h-[52px] w-full resize-none bg-transparent px-5 pb-1.5 pt-4 text-lg leading-7 text-fg outline-none placeholder:text-fg-faint"
              />
              <div className="flex items-center justify-between gap-3 px-3.5 pb-3">
                {showSendHint ? (
                  <p className="rise hidden min-w-0 select-none pl-1.5 text-sm text-fg-subtle sm:block">
                    <kbd className="font-sans">Enter</kbd> to send ·{' '}
                    <kbd className="font-sans">Shift</kbd> +{' '}
                    <kbd className="font-sans">Enter</kbd> for a new line
                  </p>
                ) : (
                  <span className="hidden sm:block" />
                )}
                <span className="sm:hidden" />
                {busy ? (
                  <button
                    type="button"
                    onClick={() => stop()}
                    aria-label="Stop generating"
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-line-strong bg-canvas text-accent transition-colors hover:bg-overlay"
                  >
                    <svg
                      viewBox="0 0 16 16"
                      aria-hidden="true"
                      className="h-3.5 w-3.5"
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
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-solid text-on-solid transition-colors duration-200 hover:bg-solid-hover disabled:bg-overlay disabled:text-fg-faint"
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
          <p className="mx-auto mt-3 max-w-[760px] text-center text-sm text-fg-subtle">
            Sakhi can make changes in your connected apps. Review important
            actions before they happen.
          </p>
        </footer>
      </main>
    </div>
  );
}
