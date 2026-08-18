'use client';

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Mark } from '@/components/mark';
import { groupChatsByDate } from '@/lib/chat-groups';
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
  const [query, setQuery] = useState('');
  const [hovered, setHovered] = useState<string | null>(null);
  const navRef = useRef<HTMLElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const itemRefs = useRef<Record<string, HTMLLIElement | null>>({});
  const [highlight, setHighlight] = useState<{
    top: number;
    height: number;
  } | null>(null);
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? chats.filter(chat => chat.title.toLowerCase().includes(q)) : chats;
  }, [chats, query]);
  const groups = useMemo(() => groupChatsByDate(filtered), [filtered]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useLayoutEffect(() => {
    const container = navRef.current;
    const target = itemRefs.current[hovered ?? activeChatId];
    if (!container || !target) {
      setHighlight(null);
      return;
    }
    const containerRect = container.getBoundingClientRect();
    const targetRect = target.getBoundingClientRect();
    setHighlight({
      top: targetRect.top - containerRect.top + container.scrollTop,
      height: targetRect.height,
    });
  }, [hovered, activeChatId, groups]);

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
        className={`fixed inset-y-0 left-0 z-40 flex w-[276px] flex-col border-r border-line bg-panel transition-[transform,visibility] duration-300 ease-swift md:static md:visible md:w-[248px] md:translate-x-0 ${
          mobileOpen ? 'visible translate-x-0' : 'invisible -translate-x-full'
        }`}
      >
        <div className="flex shrink-0 items-center gap-2.5 px-3 pb-3 pt-3.5">
          <Mark className="size-5 shrink-0" />
          <span className="min-w-0 flex-1">
            <span className="block truncate font-display text-[15px] font-medium tracking-[-0.02em] text-fg">
              MySakhi
            </span>
            <span className="block truncate text-[11.5px] text-fg-faint">
              <span className="font-deva">सखी</span>
              <span className="mx-1">·</span>
              companion
            </span>
          </span>
        </div>

        <div className="space-y-1 px-2 pb-2">
          <label className="flex h-8 items-center gap-2 rounded-[8px] bg-canvas px-2.5 shadow-[var(--shadow-inset-field)] transition-shadow focus-within:shadow-[var(--shadow-hairline)]">
            <svg
              viewBox="0 0 16 16"
              aria-hidden="true"
              className="size-3.5 shrink-0 text-fg-faint"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.3"
              strokeLinecap="round"
            >
              <circle cx="7" cy="7" r="4.5" />
              <path d="m10.5 10.5 3 3" />
            </svg>
            <input
              ref={searchRef}
              value={query}
              onChange={event => setQuery(event.target.value)}
              placeholder="Search conversations"
              className="min-w-0 flex-1 bg-transparent text-[12.5px] text-fg outline-none placeholder:text-fg-faint"
            />
            <kbd className="flex h-[18px] min-w-[18px] items-center justify-center rounded-[5px] bg-raised px-1 text-[10px] text-fg-faint shadow-[var(--shadow-hairline)]">
              ⌘K
            </kbd>
          </label>

          <button
            onClick={onNew}
            className="flex h-8 w-full items-center gap-2 rounded-[8px] px-2.5 text-[12.5px] font-medium text-accent transition-[background-color,transform] hover:bg-[var(--accent-wash)] active:scale-[0.98]"
          >
            <svg
              viewBox="0 0 14 14"
              aria-hidden="true"
              className="h-3.5 w-3.5"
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
          {onOpenConnections && (
            <button
              type="button"
              onClick={onOpenConnections}
              className="flex h-8 w-full items-center gap-2 rounded-[8px] px-2.5 text-[12.5px] text-fg-muted transition-colors hover:bg-[var(--row-hover)] hover:text-fg"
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
        </div>

        <nav
          ref={navRef}
          onMouseLeave={() => setHovered(null)}
          className="relative flex-1 overflow-y-auto px-2 pb-3"
          aria-label="Chat history"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-2 rounded-[7px] bg-[var(--row-hover)]"
            style={{
              top: highlight?.top ?? 0,
              height: highlight?.height ?? 0,
              opacity: highlight ? 1 : 0,
              transition:
                'top 220ms cubic-bezier(0.23,1,0.32,1), height 220ms cubic-bezier(0.23,1,0.32,1), opacity 140ms ease',
            }}
          />
          {groups.map(group => (
            <div key={group.label} className="relative mb-2">
              <p className="px-2 pb-1 pt-2 text-[10.5px] font-medium uppercase tracking-[0.08em] text-fg-faint">
                {group.label}
              </p>
              <ul className="space-y-px">
                {group.chats.map(chat => {
                  const active = chat.id === activeChatId;
                  return (
                    <li
                      key={chat.id}
                      ref={element => {
                        itemRefs.current[chat.id] = element;
                      }}
                      onMouseEnter={() => setHovered(chat.id)}
                      className="group relative z-10 flex items-center rounded-[7px]"
                    >
                      <button
                        onClick={() => {
                          onSelect(chat.id);
                          onClose?.();
                        }}
                        aria-current={active ? 'page' : undefined}
                        className={`min-w-0 flex-1 truncate py-[7px] pl-2.5 pr-1 text-left text-[12.5px] transition-colors ${
                          active
                            ? 'font-medium text-fg'
                            : 'text-fg-muted group-hover:text-fg'
                        }`}
                      >
                        {chat.title}
                      </button>
                      <button
                        onClick={() => onDelete(chat.id)}
                        aria-label={`Delete ${chat.title}`}
                        title="Delete chat"
                        className="mr-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-[6px] text-fg-faint opacity-0 transition hover:bg-[var(--danger-wash)] hover:text-danger focus-visible:opacity-100 group-hover:opacity-100"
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
            </div>
          ))}
          {filtered.length === 0 && (
            <p className="px-2 py-4 text-[12.5px] leading-5 text-fg-subtle">
              {query ? 'No conversations match.' : 'Conversations you start will appear here.'}
            </p>
          )}
        </nav>

        <div className="shrink-0 border-t border-line p-2">
          <div className="flex items-center gap-2.5 rounded-[9px] px-1.5 py-1.5 transition-colors hover:bg-[var(--row-hover)]">
            <span className="flex size-7 shrink-0 items-center justify-center rounded-[8px] bg-overlay text-[11px] font-semibold uppercase text-fg-muted shadow-[var(--shadow-hairline)]">
              {userLabel.charAt(0)}
            </span>
            <span className="min-w-0 flex-1 truncate text-[12px] text-fg-subtle">
              {userLabel}
            </span>
            {onSignOut && (
              <button
                onClick={onSignOut}
                aria-label="Sign out"
                title="Sign out"
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-fg-faint transition-colors hover:bg-overlay hover:text-fg"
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
