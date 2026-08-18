'use client';

import { useCallback, useEffect, useState } from 'react';
import { AppLogo } from '@/components/landing/parts';
import { subscribeToConnectionEvents } from '@/lib/connection-events';
import type { AppConnection } from '@/lib/types';

type AuthHeaders = () => Promise<Record<string, string>>;

export function ConnectionsPanel({
  open,
  onClose,
  authHeaders,
}: {
  open: boolean;
  onClose: () => void;
  authHeaders: AuthHeaders;
}) {
  const [connections, setConnections] = useState<AppConnection[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busySlug, setBusySlug] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | 'connected' | 'available'>('all');

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/connections', {
        headers: await authHeaders(),
      });
      if (!res.ok) {
        const body = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(body.error || 'Could not load connections');
      }
      const data = (await res.json()) as { connections: AppConnection[] };
      const sorted = [...data.connections].sort((a, b) => {
        if (a.status !== b.status) {
          return a.status === 'connected' ? -1 : 1;
        }
        return a.name.localeCompare(b.name);
      });
      setConnections(sorted);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load connections');
    } finally {
      setLoading(false);
    }
  }, [authHeaders]);

  useEffect(() => {
    if (!open) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- refresh sets state after fetch
    refresh();
  }, [open, refresh]);

  // After OAuth in another tab, refetch when the user comes back.
  useEffect(() => {
    if (!open) return;
    const onVisible = () => {
      if (document.visibilityState === 'visible') refresh();
    };
    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener('focus', onVisible);
    return () => {
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('focus', onVisible);
    };
  }, [open, refresh]);

  // Composio callback page notifies us as soon as auth completes.
  useEffect(() => {
    return subscribeToConnectionEvents(() => {
      refresh();
    });
  }, [refresh]);

  const connect = async (slug: string) => {
    setBusySlug(slug);
    setError(null);
    try {
      const res = await fetch('/api/connections', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(await authHeaders()),
        },
        body: JSON.stringify({ toolkit: slug }),
      });
      const body = (await res.json().catch(() => ({}))) as {
        redirectUrl?: string;
        error?: string;
      };
      if (!res.ok || !body.redirectUrl) {
        throw new Error(body.error || 'Could not start connection');
      }
      window.open(body.redirectUrl, 'mysakhi-oauth');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not start connection');
    } finally {
      setBusySlug(null);
    }
  };

  const disconnect = async (connection: AppConnection) => {
    if (!connection.connectionId) return;
    setBusySlug(connection.slug);
    setError(null);
    try {
      const res = await fetch('/api/connections', {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          ...(await authHeaders()),
        },
        body: JSON.stringify({ connectionId: connection.connectionId }),
      });
      if (!res.ok) {
        const body = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(body.error || 'Could not disconnect');
      }
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not disconnect');
    } finally {
      setBusySlug(null);
    }
  };

  return (
    <>
      <button
        type="button"
        aria-label="Close connections"
        onClick={onClose}
        className={`fixed inset-0 z-40 bg-[var(--scrim)] backdrop-blur-[2px] transition-opacity duration-300 ease-swift ${
          open
            ? 'visible opacity-100'
            : 'invisible opacity-0 pointer-events-none'
        }`}
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="connections-title"
        className={`fixed inset-y-0 right-0 z-50 flex w-full max-w-[380px] flex-col border-l border-line bg-panel shadow-[var(--drawer-shadow)] transition-[transform,visibility] duration-300 ease-swift ${
          open ? 'visible translate-x-0' : 'invisible translate-x-full'
        }`}
      >
        <div className="flex h-14 shrink-0 items-center justify-between gap-3 border-b border-line px-4">
          <div className="min-w-0">
            <h2
              id="connections-title"
              className="font-display text-[16px] font-medium tracking-tight text-fg"
            >
              Connections
            </h2>
            <p className="truncate text-[13px] text-fg-subtle">
              Apps Sakhi can use on your behalf
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-fg-muted transition-colors hover:bg-raised hover:text-fg"
          >
            <svg viewBox="0 0 14 14" aria-hidden="true" className="h-3.5 w-3.5">
              <path
                d="M3.2 3.2 10.8 10.8M10.8 3.2 3.2 10.8"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-3 py-3">
          {error && (
            <p className="mb-3 rounded-xl border border-[var(--danger-line)] bg-[var(--danger-wash)] px-3.5 py-2.5 text-sm text-danger">
              {error}
            </p>
          )}

          {loading && connections.length === 0 ? (
            <p className="px-2 py-6 text-[15px] text-fg-subtle">Loading apps…</p>
          ) : (
            <>
              <div className="mb-3 flex gap-1 px-1">
                {(
                  [
                    ['all', 'All', connections.length],
                    [
                      'connected',
                      'Connected',
                      connections.filter(c => c.status === 'connected').length,
                    ],
                    [
                      'available',
                      'Available',
                      connections.filter(c => c.status !== 'connected').length,
                    ],
                  ] as const
                ).map(([id, label, count]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setFilter(id)}
                    className={`rounded-[8px] px-2.5 py-1 text-[12.5px] transition-colors ${
                      filter === id
                        ? 'bg-overlay text-fg'
                        : 'text-fg-subtle hover:text-fg'
                    }`}
                  >
                    {label}
                    <span className="ml-1.5 font-mono text-[11px] text-fg-faint">
                      {count}
                    </span>
                  </button>
                ))}
              </div>
              <ul className="space-y-0.5">
              {connections
                .filter(connection => {
                  if (filter === 'connected') return connection.status === 'connected';
                  if (filter === 'available') return connection.status !== 'connected';
                  return true;
                })
                .map(connection => {
                const connected = connection.status === 'connected';
                const busy = busySlug === connection.slug;
                return (
                  <li
                    key={connection.slug}
                    className="flex items-center gap-3 rounded-xl px-2.5 py-2.5 hover:bg-raised"
                  >
                    <AppLogo
                      slug={connection.slug}
                      name={connection.name}
                      className="h-9 w-9"
                      pad="p-1.5"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-base font-medium text-fg">
                        {connection.name}
                      </p>
                      <p
                        className={`text-sm ${
                          connected ? 'text-accent' : 'text-fg-subtle'
                        }`}
                      >
                        {connected ? 'Connected' : 'Not connected'}
                      </p>
                    </div>
                    {connected ? (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => disconnect(connection)}
                        className="shrink-0 rounded-lg px-2.5 py-1.5 text-sm font-medium text-danger transition-colors hover:bg-[var(--danger-wash)] disabled:opacity-50"
                      >
                        {busy ? '…' : 'Disconnect'}
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => connect(connection.slug)}
                        className="shrink-0 rounded-lg border border-[var(--accent-line)] bg-[var(--accent-wash)] px-2.5 py-1.5 text-sm font-medium text-accent transition-colors hover:border-[var(--accent-line-hover)] hover:bg-[var(--accent-wash-hover)] disabled:opacity-50"
                      >
                        {busy ? '…' : 'Connect'}
                      </button>
                    )}
                  </li>
                );
              })}
              </ul>
            </>
          )}
        </div>
      </aside>
    </>
  );
}
