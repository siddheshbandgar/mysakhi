'use client';

import { useEffect, useRef, useState } from 'react';
import { THEMES, isThemeId, type ThemeId } from '@/lib/themes';

function applyTheme(id: ThemeId) {
  const mode = THEMES.find(t => t.id === id)?.mode ?? 'dark';
  document.documentElement.dataset.theme = id;
  document.documentElement.dataset.mode = mode;
  try {
    localStorage.setItem('mysakhi-theme', id);
  } catch {
    // private mode — choice won't persist
  }
}

export function ThemePicker({ className = '' }: { className?: string }) {
  const [theme, setTheme] = useState<ThemeId>('dark');
  const [open, setOpen] = useState(false);
  const synced = useRef(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (synced.current) return;
    synced.current = true;
    const current = document.documentElement.dataset.theme;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- sync from pre-paint bootstrap attribute
    if (isThemeId(current)) setTheme(current);
  }, []);

  useEffect(() => {
    const close = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', close);
    return () => document.removeEventListener('pointerdown', close);
  }, []);

  const active = THEMES.find(item => item.id === theme) ?? THEMES[0];

  return (
    <div ref={rootRef} className={`relative ${className}`}>
      <button
        type="button"
        onClick={() => setOpen(current => !current)}
        aria-expanded={open}
        aria-label="Choose theme"
        title="Theme"
        className={`flex h-8 items-center gap-2 rounded-[8px] px-2 text-[12px] font-medium transition-colors ${
          open
            ? 'bg-overlay text-fg'
            : 'text-fg-subtle hover:bg-[var(--row-hover)] hover:text-fg'
        }`}
      >
        <span
          className="size-3 rounded-full shadow-[0_0_0_1px_var(--color-line-strong)]"
          style={{ background: themeSwatch(theme) }}
        />
        <span className="hidden sm:inline">{active.label}</span>
        <svg viewBox="0 0 12 12" className="size-2.5 text-fg-faint" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round">
          <path d="m3.2 4.8 2.8 2.6 2.8-2.6" />
        </svg>
      </button>

      {open && (
        <div
          className="absolute right-0 top-full z-30 mt-2 w-[190px] rounded-[11px] bg-raised p-1.5 shadow-[var(--shadow-overlay)]"
          style={{
            animation: 'pop-in 170ms cubic-bezier(0.23,1,0.32,1) both',
            transformOrigin: 'top right',
          }}
        >
          <p className="px-2 pb-1.5 pt-1 text-[10.5px] font-semibold uppercase tracking-[0.08em] text-fg-faint">
            Appearance
          </p>
          {THEMES.map(item => {
            const selected = item.id === theme;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setTheme(item.id);
                  applyTheme(item.id);
                  setOpen(false);
                }}
                className={`flex h-8 w-full items-center gap-2.5 rounded-[7px] px-2 text-[12.5px] transition-colors ${
                  selected ? 'bg-overlay text-fg' : 'text-fg-muted hover:bg-[var(--row-hover)] hover:text-fg'
                }`}
              >
                <span
                  className="size-3.5 rounded-full shadow-[0_0_0_1px_var(--color-line-strong)]"
                  style={{ background: themeSwatch(item.id) }}
                />
                <span>{item.label}</span>
                {selected && (
                  <svg viewBox="0 0 16 16" className="ml-auto size-3.5 text-accent" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                    <path d="m3.5 8.2 2.8 2.8 6.2-6.2" />
                  </svg>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

function themeSwatch(theme: ThemeId) {
  const swatches: Record<ThemeId, string> = {
    dark: 'linear-gradient(135deg,#1a1612 50%,#d06a45 50%)',
    light: 'linear-gradient(135deg,#f6efe6 50%,#b4452a 50%)',
    ocean: 'linear-gradient(135deg,#121920 50%,#d06a45 50%)',
    ink: 'linear-gradient(135deg,#0e0c0b 50%,#e07a55 50%)',
    stone: 'linear-gradient(135deg,#f1ebe3 50%,#a63d24 50%)',
    dawn: 'linear-gradient(135deg,#f3f0ea 50%,#9a3d28 50%)',
  };
  return swatches[theme];
}
