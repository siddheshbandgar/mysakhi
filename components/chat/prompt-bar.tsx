'use client';

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { CHAT_MODELS } from '@/lib/models';

type PromptItem = {
  key: string;
  label: string;
  description: string;
  value?: string;
  action?: 'connections';
  icon: React.ReactNode;
};

const sourceItems: PromptItem[] = [
  {
    key: 'connections',
    label: 'Connect an app',
    description: 'Add Gmail, Calendar, Slack and more',
    action: 'connections',
    icon: <LinkIcon />,
  },
  {
    key: 'gmail',
    label: 'Gmail',
    description: 'Search mail, draft and send replies',
    value: '@Gmail ',
    icon: <span className="text-[11px] font-semibold">G</span>,
  },
  {
    key: 'calendar',
    label: 'Calendar',
    description: 'Find time and manage events',
    value: '@Calendar ',
    icon: <CalendarIcon />,
  },
  {
    key: 'drive',
    label: 'Drive',
    description: 'Find and work with your files',
    value: '@Drive ',
    icon: <DriveIcon />,
  },
];

const commandItems: PromptItem[] = [
  {
    key: 'inbox',
    label: '/inbox',
    description: 'Summarise unread email and draft replies',
    value: 'Summarise my unread email and draft the replies',
    icon: <MailIcon />,
  },
  {
    key: 'day',
    label: '/day',
    description: 'Review today and resolve conflicts',
    value: 'Review my day and move anything that clashes',
    icon: <CalendarIcon />,
  },
  {
    key: 'brief',
    label: '/brief',
    description: 'Create a concise cross-app brief',
    value: 'Give me a concise brief across my connected apps',
    icon: <SparkIcon />,
  },
];

function parseToken(value: string) {
  const match = /(^|\s)([@/])([\w-]*)$/.exec(value);
  if (!match) return null;
  return {
    kind: match[2] === '@' ? 'sources' as const : 'commands' as const,
    query: match[3].toLowerCase(),
    start: match.index + match[1].length,
  };
}

export function PromptBar({
  value,
  onChange,
  onSubmit,
  busy,
  onStop,
  model,
  onModelChange,
  onOpenConnections,
  showHint,
  onFocus,
}: {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  busy: boolean;
  onStop: () => void;
  model: string;
  onModelChange: (model: string) => void;
  onOpenConnections: () => void;
  showHint: boolean;
  onFocus: () => void;
}) {
  const [plusOpen, setPlusOpen] = useState(false);
  const [modelOpen, setModelOpen] = useState(false);
  const [active, setActive] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const token = parseToken(value);
  const menu = plusOpen ? 'sources' : token?.kind ?? null;
  const query = plusOpen ? '' : token?.query ?? '';
  const rows = (menu === 'sources' ? sourceItems : commandItems).filter(item =>
    `${item.label} ${item.description}`.toLowerCase().includes(query),
  );
  const safeActive = Math.min(active, Math.max(rows.length - 1, 0));

  useEffect(() => {
    const close = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        setPlusOpen(false);
        setModelOpen(false);
      }
    };
    document.addEventListener('pointerdown', close);
    return () => document.removeEventListener('pointerdown', close);
  }, []);

  useLayoutEffect(() => {
    const input = textareaRef.current;
    if (!input) return;
    input.style.height = '0px';
    input.style.height = `${Math.min(Math.max(input.scrollHeight, 30), 132)}px`;
    input.style.overflowY = input.scrollHeight > 132 ? 'auto' : 'hidden';
  }, [value]);

  const pick = (item: PromptItem) => {
    if (item.action === 'connections') {
      onOpenConnections();
    } else if (item.value) {
      const before = token ? value.slice(0, token.start) : value;
      onChange(menu === 'commands' ? item.value : `${before}${item.value}`);
    }
    setPlusOpen(false);
    textareaRef.current?.focus();
  };

  const submit = () => {
    if (!value.trim() || busy) return;
    setPlusOpen(false);
    setModelOpen(false);
    onSubmit();
  };

  return (
    <div ref={rootRef} className="relative">
      {showHint && (
        <div
          role="status"
          className="pointer-events-none absolute bottom-full left-1 mb-2.5 hidden items-center gap-2 text-[11.5px] text-fg-faint sm:flex"
          style={{ animation: 'fade-up 260ms var(--ease-swift) both' }}
        >
          <span><kbd>Enter</kbd> send</span>
          <span className="h-3 w-px bg-line" />
          <span><kbd>Shift</kbd> + <kbd>Enter</kbd> new line</span>
        </div>
      )}

      {menu && rows.length > 0 && (
        <PromptMenu
          rows={rows}
          active={safeActive}
          onActive={setActive}
          onPick={pick}
          title={menu === 'sources' ? 'Apps & context' : 'Commands'}
        />
      )}

      {modelOpen && (
        <div
          className="absolute bottom-full left-9 z-30 mb-2 w-[280px] rounded-[11px] bg-raised p-1.5 shadow-[var(--shadow-overlay)]"
          style={{
            animation: 'pop-in 180ms cubic-bezier(0.23,1,0.32,1) both',
            transformOrigin: 'bottom left',
          }}
        >
          <p className="px-2 pb-1.5 pt-1 text-[10.5px] font-semibold uppercase tracking-[0.08em] text-fg-faint">
            Choose model
          </p>
          {CHAT_MODELS.map(item => {
            const selected = item.id === model;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onModelChange(item.id);
                  setModelOpen(false);
                  textareaRef.current?.focus();
                }}
                className={`flex w-full items-start gap-2.5 rounded-[7px] px-2 py-2 text-left transition-colors ${
                  selected ? 'bg-overlay' : 'hover:bg-[var(--row-hover)]'
                }`}
              >
                <span className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${
                  selected ? 'bg-accent' : 'bg-line-strong'
                }`} />
                <span className="min-w-0">
                  <span className="block text-[12.5px] font-medium text-fg">
                    {item.label}
                  </span>
                  <span className="mt-0.5 block truncate text-[11.5px] text-fg-subtle">
                    {item.description}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      )}

      <div
        role="presentation"
        onClick={() => textareaRef.current?.focus()}
        className="prompt-surface cursor-text rounded-[15px] bg-raised p-2 shadow-[var(--shadow-prompt)] transition-[box-shadow,transform] duration-200 focus-within:shadow-[var(--shadow-prompt-focus)]"
      >
        <textarea
          ref={textareaRef}
          value={value}
          onChange={event => {
            onChange(event.target.value);
            setPlusOpen(false);
            setActive(0);
          }}
          onFocus={onFocus}
          onKeyDown={event => {
            if (menu && rows.length) {
              if (event.key === 'ArrowDown') {
                event.preventDefault();
                setActive(current => (current + 1) % rows.length);
                return;
              }
              if (event.key === 'ArrowUp') {
                event.preventDefault();
                setActive(current => (current - 1 + rows.length) % rows.length);
                return;
              }
              if (event.key === 'Enter' && !event.shiftKey) {
                event.preventDefault();
                pick(rows[safeActive]);
                return;
              }
              if (event.key === 'Escape') {
                setPlusOpen(false);
                return;
              }
            }
            if (event.key === 'Enter' && !event.shiftKey) {
              event.preventDefault();
              submit();
            }
          }}
          rows={1}
          placeholder="Ask Sakhi — @ for apps, / for commands"
          aria-label="Message Sakhi"
          className="block min-h-[34px] w-full resize-none bg-transparent px-2 pb-1 pt-1.5 text-[15px] leading-[1.5] text-fg outline-none placeholder:text-fg-faint"
        />

        <div className="mt-1 flex items-center gap-1">
          <button
            type="button"
            aria-label="Add apps or context"
            aria-expanded={plusOpen}
            onClick={event => {
              event.stopPropagation();
              setPlusOpen(current => !current);
              setModelOpen(false);
              setActive(0);
            }}
            className={`prompt-control ${plusOpen ? 'bg-overlay text-fg' : ''}`}
          >
            <PlusIcon />
          </button>

          <button
            type="button"
            aria-expanded={modelOpen}
            onClick={event => {
              event.stopPropagation();
              setModelOpen(current => !current);
              setPlusOpen(false);
            }}
            className={`flex h-8 max-w-[200px] items-center gap-1.5 rounded-[8px] px-2 text-[12px] font-medium transition-colors ${
              modelOpen
                ? 'bg-overlay text-fg'
                : 'text-fg-subtle hover:bg-[var(--row-hover)] hover:text-fg'
            }`}
          >
            <span className="truncate">
              {CHAT_MODELS.find(item => item.id === model)?.label ?? 'Model'}
            </span>
            <ChevronIcon />
          </button>

          <span className="ml-auto" />

          {busy ? (
            <button
              type="button"
              onClick={event => {
                event.stopPropagation();
                onStop();
              }}
              aria-label="Stop generating"
              className="flex size-8 items-center justify-center rounded-[9px] bg-fg text-canvas transition-transform active:scale-[0.94]"
            >
              <span className="h-2.5 w-2.5 rounded-[2px] bg-current" />
            </button>
          ) : (
            <button
              type="button"
              disabled={!value.trim()}
              onClick={event => {
                event.stopPropagation();
                submit();
              }}
              aria-label="Send message"
              className="flex size-8 items-center justify-center rounded-[9px] bg-fg text-canvas transition-[opacity,transform] enabled:active:scale-[0.94] disabled:opacity-20"
            >
              <SendIcon />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function PromptMenu({
  rows,
  active,
  onActive,
  onPick,
  title,
}: {
  rows: PromptItem[];
  active: number;
  onActive: (index: number) => void;
  onPick: (item: PromptItem) => void;
  title: string;
}) {
  return (
    <div
      className="absolute inset-x-0 bottom-full z-30 mb-2 rounded-[11px] bg-raised p-1.5 shadow-[var(--shadow-overlay)]"
      style={{
        animation: 'pop-in 180ms cubic-bezier(0.23,1,0.32,1) both',
        transformOrigin: 'bottom center',
      }}
    >
      <p className="px-2 pb-1.5 pt-1 text-[10.5px] font-semibold uppercase tracking-[0.08em] text-fg-faint">
        {title}
      </p>
      {rows.map((item, index) => (
        <button
          key={item.key}
          type="button"
          onMouseEnter={() => onActive(index)}
          onClick={() => onPick(item)}
          className={`flex w-full items-center gap-2.5 rounded-[7px] px-2 py-2 text-left transition-colors ${
            index === active ? 'bg-overlay' : ''
          }`}
        >
          <span className="flex size-7 shrink-0 items-center justify-center rounded-[7px] bg-canvas text-fg-subtle shadow-[var(--shadow-hairline)]">
            {item.icon}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[12.5px] font-medium text-fg">
              {item.label}
            </span>
            <span className="block truncate text-[11.5px] text-fg-subtle">
              {item.description}
            </span>
          </span>
          {item.action === 'connections' && (
            <span className="text-[11px] font-medium text-accent">Open</span>
          )}
        </button>
      ))}
    </div>
  );
}

function PlusIcon() {
  return <svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"><path d="M8 3v10M3 8h10" /></svg>;
}
function ChevronIcon() {
  return <svg viewBox="0 0 12 12" className="size-2.5" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"><path d="m3.2 4.8 2.8 2.6 2.8-2.6" /></svg>;
}
function SendIcon() {
  return <svg viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M8 12.5V3.8M4.5 7.1 8 3.6l3.5 3.5" /></svg>;
}
function LinkIcon() {
  return <svg viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"><path d="m6.2 9.8 3.6-3.6M7 4.5l.8-1a2.4 2.4 0 0 1 3.5-.2l1.4 1.4a2.4 2.4 0 0 1-.2 3.5l-1 .8M9 11.5l-.8 1a2.4 2.4 0 0 1-3.5.2l-1.4-1.4a2.4 2.4 0 0 1 .2-3.5l1-.8" /></svg>;
}
function CalendarIcon() {
  return <svg viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"><rect x="2.5" y="3.5" width="11" height="10" rx="2" /><path d="M5 2v3M11 2v3M2.5 7h11" /></svg>;
}
function DriveIcon() {
  return <svg viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round"><path d="m6.2 2.5-4 7 2.1 4h7.5l2-4-4-7Z" /><path d="m6.2 2.5 3.8 7H2.2M10 9.5l1.8 4" /></svg>;
}
function MailIcon() {
  return <svg viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"><rect x="2" y="3.5" width="12" height="9" rx="2" /><path d="m3 5 5 4 5-4" /></svg>;
}
function SparkIcon() {
  return (
    <svg viewBox="0 0 16 16" className="size-3.5" fill="currentColor">
      <path d="M8.2 2.2c.3 1.8 1.4 3.1 3.1 3.6-1.7.5-2.8 1.8-3.1 3.6-.3-1.8-1.4-3.1-3.1-3.6 1.7-.5 2.8-1.8 3.1-3.6Z" />
    </svg>
  );
}
