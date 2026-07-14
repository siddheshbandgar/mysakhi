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
  'Summarize my unread emails',
  'Check my calendar and plan today',
  'What can you do?',
  'Search the web for AI news today',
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
    <div className="flex h-dvh items-center justify-center bg-zinc-950">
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
    <div className="flex h-dvh bg-zinc-950 text-zinc-100">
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
      />

      <main className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-zinc-800 px-4 py-2">
          <span className="text-sm text-zinc-400">
            {chats.find(c => c.id === chatId)?.title ?? 'New chat'}
          </span>
          <ModelPicker value={model} onChange={setModel} />
        </header>

        <div className="flex-1 overflow-y-auto">
          <div className="mx-auto flex max-w-3xl flex-col gap-4 px-4 py-6">
            {messages.length === 0 && (
              <div className="mt-24 text-center">
                <h1 className="text-2xl font-semibold text-zinc-100">
                  Your AI assistant
                </h1>
                <p className="mt-1 text-zinc-500">
                  that actually does the work
                </p>
                <div className="mx-auto mt-6 flex max-w-md flex-wrap justify-center gap-2">
                  {SUGGESTIONS.map(s => (
                    <button
                      key={s}
                      onClick={() => submit(s)}
                      className="rounded-full border border-zinc-800 px-3 py-1.5 text-xs text-zinc-400 hover:border-zinc-600 hover:text-zinc-200"
                    >
                      {s}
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

        <footer className="border-t border-zinc-800 p-4">
          <form
            onSubmit={e => {
              e.preventDefault();
              submit(input);
            }}
            className="mx-auto flex max-w-3xl items-end gap-2"
          >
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
              className="max-h-40 flex-1 resize-none rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-3 text-sm outline-none placeholder:text-zinc-600 focus:border-zinc-600"
            />
            {busy ? (
              <button
                type="button"
                onClick={() => stop()}
                className="rounded-xl border border-zinc-700 px-4 py-3 text-sm text-zinc-300 hover:bg-zinc-800"
              >
                Stop
              </button>
            ) : (
              <button
                type="submit"
                disabled={!input.trim()}
                className="rounded-xl bg-blue-600 px-4 py-3 text-sm font-medium text-white disabled:opacity-40"
              >
                Send
              </button>
            )}
          </form>
        </footer>
      </main>
    </div>
  );
}
