'use client';

import { Mark } from '@/components/mark';
import type { ChatMeta } from '@/lib/types';

export function Sidebar({
  chats,
  activeChatId,
  onSelect,
  onNew,
  onDelete,
  userLabel,
  onSignOut,
  onOpenConnections,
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
  onOpenConnections?: () => void;
  mobileOpen?: boolean;
  onClose?: () => void;
}) {
  return (
    <>
      {mobileOpen && (
        <button
          aria-label="Close navigation"
          onClick={onClose}
          className="fixed inset-0 z-30 bg-[var(--scrim)] backdrop-blur-[2px] md:hidden"
        />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-[264px] flex-col border-r border-line bg-panel shadow-[var(--drawer-shadow)] transition-[transform,visibility] duration-300 ease-swift md:static md:h-full md:w-[248px] md:visible md:translate-x-0 md:shadow-none ${
          mobileOpen ? 'visible translate-x-0' : 'invisible -translate-x-full'
        }`}
      >
        <div className="flex h-14 shrink-0 items-center gap-2.5 px-4">
          <Mark className="h-5 w-5 text-fg" />
          <span className="text-sm font-semibold tracking-tight text-fg">
            MySakhi
          </span>
        </div>

        <div className="px-3 pb-3">
          <button
            onClick={onNew}
            className="flex w-full items-center gap-2 rounded-lg border border-line bg-raised px-2.5 py-2 text-sm font-medium text-fg transition-colors hover:border-line-strong hover:bg-overlay"
          >
            <svg
              viewBox="0 0 14 14"
              aria-hidden="true"
              className="h-3.5 w-3.5 text-fg-subtle"
            >
              <path
                d="M7 2.6v8.8M2.6 7h8.8"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
            New chat
          </button>
        </div>

        <nav
          className="flex-1 overflow-y-auto px-3 pb-3"
          aria-label="Chat history"
        >
          <p className="px-2 pb-1.5 pt-1 text-2xs font-medium uppercase tracking-[0.14em] text-fg-faint">
            Recent
          </p>
          <ul className="space-y-px">
            {chats.map(chat => {
              const active = chat.id === activeChatId;
              return (
                <li
                  key={chat.id}
                  className={`group relative flex items-center rounded-lg transition-colors ${
                    active ? 'bg-raised' : 'hover:bg-[var(--row-hover)]'
                  }`}
                >
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute left-0 top-1/2 h-3.5 w-[2px] -translate-y-1/2 rounded-full bg-accent"
                    />
                  )}
                  <button
                    onClick={() => {
                      onSelect(chat.id);
                      onClose?.();
                    }}
                    aria-current={active ? 'page' : undefined}
                    className={`min-w-0 flex-1 truncate py-[7px] pl-2.5 pr-1 text-left text-sm transition-colors ${
                      active
                        ? 'text-fg'
                        : 'text-fg-muted group-hover:text-fg'
                    }`}
                  >
                    {chat.title}
                  </button>
                  <button
                    onClick={() => onDelete(chat.id)}
                    aria-label={`Delete ${chat.title}`}
                    title="Delete chat"
                    className="mr-1.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-fg-faint opacity-0 transition hover:bg-[var(--danger-wash)] hover:text-danger focus-visible:opacity-100 group-hover:opacity-100"
                  >
                    <svg
                      viewBox="0 0 14 14"
                      aria-hidden="true"
                      className="h-3.5 w-3.5"
                    >
                      <path
                        d="M3 4.2h8M5.6 4.2V3.1h2.8v1.1M4.1 4.2l.5 6.4h4.8l.5-6.4"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </button>
                </li>
              );
            })}
          </ul>
          {chats.length === 0 && (
            <p className="px-2 py-3 text-xs leading-5 text-fg-faint">
              Conversations you start
              <br />
              will appear here.
            </p>
          )}
        </nav>

        <div className="shrink-0 border-t border-line p-3">
          {onOpenConnections && (
            <button
              type="button"
              onClick={onOpenConnections}
              className="mb-2 flex w-full items-center gap-2 rounded-lg px-2 py-2 text-sm text-fg-subtle transition-colors hover:bg-raised hover:text-fg"
            >
              <svg
                viewBox="0 0 14 14"
                aria-hidden="true"
                className="h-3.5 w-3.5 shrink-0"
              >
                <path
                  d="M5.2 8.8 8.8 5.2M6.1 4.1l.7-1.1a2.2 2.2 0 0 1 3.2-.5l1.1.7a2.2 2.2 0 0 1 .5 3.2l-1.1.7M7.9 9.9l-.7 1.1a2.2 2.2 0 0 1-3.2.5l-1.1-.7a2.2 2.2 0 0 1-.5-3.2l1.1-.7"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              Connections
            </button>
          )}
          <div className="flex items-center gap-2.5">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-line bg-raised text-2xs font-semibold uppercase text-fg-muted">
              {userLabel.charAt(0)}
            </span>
            <span className="min-w-0 flex-1 truncate text-xs text-fg-subtle">
              {userLabel}
            </span>
            {onSignOut && (
              <button
                onClick={onSignOut}
                aria-label="Sign out"
                title="Sign out"
                className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-fg-faint transition-colors hover:bg-overlay hover:text-fg"
              >
                <svg
                  viewBox="0 0 14 14"
                  aria-hidden="true"
                  className="h-3.5 w-3.5"
                >
                  <path
                    d="M5.6 2.6H3.2v8.8h2.4M7.4 7h4.2M9.8 5l2 2-2 2"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
            )}
          </div>
        </div>
      </aside>
    </>
  );
}
