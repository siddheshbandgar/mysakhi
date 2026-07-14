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
}: {
  chats: ChatMeta[];
  activeChatId: string;
  onSelect: (id: string) => void;
  onNew: () => void;
  onDelete: (id: string) => void;
  userLabel: string;
  onSignOut?: () => void;
}) {
  return (
    <aside className="flex h-full w-64 shrink-0 flex-col border-r border-zinc-800 bg-zinc-950">
      <div className="flex items-center justify-between p-3">
        <span className="text-sm font-semibold text-zinc-100">Sakhi AI</span>
        <button
          onClick={onNew}
          className="rounded-lg border border-zinc-700 px-2 py-1 text-xs text-zinc-300 hover:bg-zinc-800"
        >
          + New chat
        </button>
      </div>
      <nav className="flex-1 space-y-0.5 overflow-y-auto px-2">
        {chats.map(chat => (
          <div
            key={chat.id}
            className={`group flex items-center rounded-lg px-2 py-1.5 text-sm ${
              chat.id === activeChatId
                ? 'bg-zinc-800 text-zinc-100'
                : 'text-zinc-400 hover:bg-zinc-900'
            }`}
          >
            <button
              onClick={() => onSelect(chat.id)}
              className="flex-1 truncate text-left"
            >
              {chat.title}
            </button>
            <button
              onClick={() => onDelete(chat.id)}
              className="hidden pl-2 text-zinc-600 hover:text-red-400 group-hover:block"
              title="Delete chat"
            >
              ✕
            </button>
          </div>
        ))}
        {chats.length === 0 && (
          <p className="px-2 py-4 text-xs text-zinc-600">
            No chats yet. History appears here once Firebase is configured.
          </p>
        )}
      </nav>
      <div className="flex items-center justify-between border-t border-zinc-800 p-3">
        <span className="truncate text-xs text-zinc-500">{userLabel}</span>
        {onSignOut && (
          <button
            onClick={onSignOut}
            className="text-xs text-zinc-500 hover:text-zinc-200"
          >
            Sign out
          </button>
        )}
      </div>
    </aside>
  );
}
