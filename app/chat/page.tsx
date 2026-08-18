'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useChat } from '@ai-sdk/react';
import { DefaultChatTransport, generateId, type UIMessage } from 'ai';
import { useAuth } from '@/components/auth-provider';
import { Mark } from '@/components/mark';
import { LoadingState } from '@/components/chat/loading-state';
import { Message } from '@/components/chat/message';
import { PromptBar } from '@/components/chat/prompt-bar';
import { ConnectionsPanel } from '@/components/chat/connections-panel';
import { RecommendationCard } from '@/components/chat/recommendation-card';
import { Sidebar } from '@/components/chat/sidebar';
import { ThemePicker } from '@/components/chat/theme-picker';
import { signInWithGoogle, signOut } from '@/lib/firebase';
import { subscribeToConnectionEvents } from '@/lib/connection-events';
import { DEFAULT_MODEL_ID } from '@/lib/models';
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
        <p className="flex items-baseline gap-2.5 text-[13px] text-fg-subtle">
          <span className="font-deva text-[15px] text-accent">सखी</span>
          <span aria-hidden="true" className="text-fg-faint">
            ·
          </span>
          <span>companion</span>
        </p>
        <Mark className="mt-6 h-9 w-9 text-fg" />
        <h1 className="mt-8 font-display text-[2rem] font-medium tracking-[-0.03em] text-fg">
          Sign in to continue
        </h1>
          <p className="mt-3 text-[16px] leading-7 text-fg-muted">
            Sakhi works across your connected apps, so it needs to know who
            you are before it takes any action.
          </p>
          <button
            onClick={() => signInWithGoogle()}
            className="mt-8 flex w-full items-center justify-center gap-2.5 rounded-[10px] bg-solid px-4 py-3.5 text-[15px] font-semibold text-on-solid shadow-[var(--shadow-btn)] transition-colors hover:bg-solid-hover"
          >
            <GoogleGlyph />
            Continue with Google
          </button>
          <p className="mt-4 text-sm leading-6 text-fg-subtle">
            You stay in control. Every action is shown to you as it happens.
          </p>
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
    <div className="relative isolate flex h-dvh overflow-hidden bg-canvas">
      <div className="atmosphere" aria-hidden="true" />
      <div className="absolute right-5 top-4 z-10">
        <ThemePicker />
      </div>
      <div className="relative z-10 mx-auto flex w-full max-w-[1180px] items-center px-6">
        <div className="w-full max-w-[420px]">{children}</div>
      </div>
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
  // Keyboard tip: brief flash on a fresh chat; occasionally again on focus.
  const [showSendHint, setShowSendHint] = useState(true);
  const titledRef = useRef<Set<string>>(new Set());
  const bottomRef = useRef<HTMLDivElement>(null);
  const hintChatIdRef = useRef<string | null>(null);
  const lastHintAtRef = useRef(0);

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

  // Fresh empty chat: show the hint briefly. Switching threads: rarely.
  useEffect(() => {
    if (hintChatIdRef.current === chatId) return;
    hintChatIdRef.current = chatId;
    if (messages.length === 0 || Math.random() < 0.12) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time per-thread hint policy
      setShowSendHint(true);
      lastHintAtRef.current = Date.now();
    } else {
      setShowSendHint(false);
    }
  }, [chatId, messages.length]);

  useEffect(() => {
    if (!showSendHint) return;
    const ms = messages.length === 0 ? 3800 : 2600;
    const t = window.setTimeout(() => setShowSendHint(false), ms);
    return () => window.clearTimeout(t);
  }, [showSendHint, messages.length]);

  useEffect(() => {
    return subscribeToConnectionEvents(() => {
      setConnectionsOpen(false);
    });
  }, []);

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
  const lastMessage = messages.at(-1);
  const lastUserText = [...messages]
    .reverse()
    .find(m => m.role === 'user')
    ?.parts.filter(p => p.type === 'text')
    .map(p => (p as { text: string }).text)
    .join('') ?? '';

  return (
    <div className="chat-shell flex h-dvh overflow-hidden bg-panel text-fg">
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

      <main className="relative isolate flex min-w-0 flex-1 flex-col overflow-hidden bg-canvas">
        <header className="relative z-20 flex h-12 shrink-0 items-center justify-between gap-3 px-3 sm:px-5">
          <div className="flex min-w-0 items-center gap-2">
            <button
              onClick={() => setMobileSidebarOpen(true)}
              aria-label="Open navigation"
              className="-ml-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] text-fg-muted transition-colors hover:bg-raised hover:text-fg md:hidden"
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
            <span className="flex min-w-0 items-center gap-2">
              <h1 className="truncate font-display text-[15px] font-medium tracking-[-0.015em] text-fg">
                {chats.find(c => c.id === chatId)?.title ?? 'New conversation'}
              </h1>
            </span>
          </div>
          <div className="flex shrink-0 items-center gap-1">
            <ThemePicker />
          </div>
        </header>

        <div className="relative z-10 flex-1 overflow-y-auto">
          <div className="mx-auto flex w-full max-w-[760px] flex-col gap-7 px-4 pb-36 pt-7 sm:px-7">
            {messages.length === 0 && (
              <div
                className="mx-auto mt-[5vh] w-full max-w-[620px]"
                style={{ animation: 'fade-up 450ms var(--ease-swift) both' }}
              >
                <Mark className="size-8 text-fg" />
                <h2 className="mt-6 max-w-lg font-display text-[2.15rem] font-medium leading-[1.08] tracking-[-0.035em] text-fg sm:text-[2.75rem]">
                  I&apos;m here.
                </h2>
                <p className="mt-3 max-w-[28rem] text-[15.5px] leading-[1.65] text-fg-muted">
                  Ask in a sentence. I&apos;ll work through your apps and keep
                  every step visible.
                </p>

                <p className="kicker mt-9">Start with a task</p>
                <ul className="mt-3 grid grid-cols-1 gap-2 text-left">
                  {SUGGESTIONS.map(s => (
                    <li key={s.text}>
                      <RecommendationCard
                        text={s.text}
                        hint={s.hint}
                        app={s.app}
                        onAccept={() => submit(s.text)}
                      />
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {messages.map(m => (
              <Message
                key={m.id}
                message={m}
                streaming={
                  status === 'streaming' &&
                  m.id === lastMessage?.id &&
                  m.role === 'assistant'
                }
                showFollowUps={
                  status === 'ready' &&
                  m.id === lastMessage?.id &&
                  m.role === 'assistant'
                }
                userText={lastUserText}
                onFollowUp={submit}
              />
            ))}

            {awaitingFirstToken && (
              <div>
                <LoadingState label="Thinking" variant="Drive" />
              </div>
            )}

            {error && (
              <p
                role="alert"
                className="rounded-[10px] border border-[var(--danger-line)] bg-[var(--danger-wash)] px-3.5 py-2.5 text-[13.5px] leading-6 text-danger"
              >
                {error.message}
              </p>
            )}
            <div ref={bottomRef} />
          </div>
        </div>

        <footer className="absolute inset-x-0 bottom-0 z-20 px-3 pb-3 pt-12 sm:px-5 sm:pb-4">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_bottom,transparent_0%,var(--color-canvas)_42%,var(--color-canvas)_100%)]"
          />
          <form
            onSubmit={e => {
              e.preventDefault();
              submit(input);
            }}
            className="relative mx-auto w-full max-w-[760px]"
          >
            <PromptBar
              value={input}
              onChange={setInput}
              onSubmit={() => submit(input)}
              busy={busy}
              onStop={stop}
              model={model}
              onModelChange={setModel}
              onOpenConnections={() => setConnectionsOpen(true)}
              showHint={showSendHint}
              onFocus={() => {
                if (messages.length === 0) return;
                const now = Date.now();
                if (now - lastHintAtRef.current < 90_000) return;
                if (Math.random() >= 0.12) return;
                lastHintAtRef.current = now;
                setShowSendHint(true);
              }}
            />
          </form>
        </footer>
      </main>
    </div>
  );
}
