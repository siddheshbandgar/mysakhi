'use client';

import type { ChatMeta } from '@/lib/types';

export function Sidebar({
  chats,
  activeChatId,
  onSelect,
  onNew,
  onDelete,
  userLabel,
  onSignOut,
  mobileOpen = false,
  onClose,
}: {
  chats: ChatMeta[];
  activeChatId: string;
  onSelect: (id: string) => void;
  onNew: () => void;
  onDelete: (id: string) => void;
  userLabel: string;
  onSignOut?: () => void;
  mobileOpen?: boolean;
  onClose?: () => void;
}) {
  return (
    <>
      {mobileOpen && (
        <button
          aria-label="Close navigation"
          onClick={onClose}
          className="fixed inset-0 z-30 bg-zinc-950/70 backdrop-blur-sm md:hidden"
        />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-72 -translate-x-full flex-col border-r border-zinc-800 bg-zinc-950/95 shadow-2xl shadow-black/40 backdrop-blur-xl transition-transform duration-200 md:static md:h-full md:w-64 md:translate-x-0 md:shadow-none ${
          mobileOpen ? 'translate-x-0' : ''
        }`}
      >
      <div className="flex items-center justify-between px-3 pb-3 pt-4">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-violet-400 to-indigo-600 text-xs font-bold text-white shadow-lg shadow-violet-950/30">S</span>
          <span className="text-sm font-semibold tracking-tight text-zinc-100">MySakhi</span>
        </div>
        <button
          onClick={onNew}
          className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-900 px-2.5 py-1.5 text-xs font-medium text-zinc-200 transition hover:border-zinc-500 hover:bg-zinc-800"
        >
          <span className="text-base leading-none">+</span> New
        </button>
      </div>
      <div className="mx-3 mb-3 rounded-lg border border-violet-400/10 bg-violet-400/[0.06] px-3 py-2 text-[11px] leading-4 text-zinc-400">
        Ask, plan, and take action from one place.
      </div>
      <nav className="flex-1 space-y-1 overflow-y-auto px-2 pb-3" aria-label="Chat history">
        <p className="px-2 pb-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-zinc-600">Recent chats</p>
        {chats.map(chat => (
          <div
            key={chat.id}
            className={`group flex items-center rounded-lg px-2.5 py-2 text-sm transition-colors ${
              chat.id === activeChatId
                ? 'bg-zinc-800/90 text-zinc-100 shadow-sm'
                : 'text-zinc-400 hover:bg-zinc-900 hover:text-zinc-200'
            }`}
          >
            <button
              onClick={() => {
                onSelect(chat.id);
                onClose?.();
              }}
              className="min-w-0 flex-1 truncate text-left"
            >
              {chat.title}
            </button>
            <button
              onClick={() => onDelete(chat.id)}
              aria-label={`Delete ${chat.title}`}
              className="ml-1 hidden rounded p-0.5 text-zinc-500 transition hover:bg-red-400/10 hover:text-red-300 group-hover:block focus:block"
              title="Delete chat"
            >
              ×
            </button>
          </div>
        ))}
        {chats.length === 0 && (
          <div className="px-2 py-5 text-xs leading-5 text-zinc-600">
            Conversations you start will appear here.
          </div>
        )}
      </nav>
      <div className="border-t border-zinc-800 p-3">
        <div className="flex items-center gap-2.5 rounded-lg px-1 py-1">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-zinc-600 to-zinc-800 text-[10px] font-semibold text-zinc-200">
            {userLabel.charAt(0).toUpperCase()}
          </span>
          <span className="min-w-0 flex-1 truncate text-xs text-zinc-500">{userLabel}</span>
          {onSignOut && (
            <button
              onClick={onSignOut}
              className="text-xs text-zinc-500 transition hover:text-zinc-200"
            >
              Sign out
            </button>
          )}
        </div>
      </div>
      </aside>
    </>
  );
}
