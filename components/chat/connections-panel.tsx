'use client';

import { useCallback, useEffect, useState } from 'react';
import { AppLogo } from '@/components/landing/parts';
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
  const [pendingAuthUrl, setPendingAuthUrl] = useState<string | null>(null);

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
    if (!open) {
      setPendingAuthUrl(null);
      setError(null);
      return;
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect -- refresh sets state after fetch
    refresh();
  }, [open, refresh]);

  // After OAuth in another tab, refetch when the user comes back.
  useEffect(() => {
    if (!open) return;
    const onVisible = () => {
      if (document.visibilityState === 'visible') {
        setPendingAuthUrl(null);
        refresh();
      }
    };
    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener('focus', onVisible);
    return () => {
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('focus', onVisible);
    };
  }, [open, refresh]);

  const connect = async (slug: string) => {
    setBusySlug(slug);
    setError(null);
    setPendingAuthUrl(null);

    // Open the tab in the same user-gesture turn. Doing window.open() after
    // await fetch is treated as a popup and silently blocked — which looks
    // like "Connect does nothing / doesn't redirect".
    const popup = window.open('about:blank', '_blank');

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
        popup?.close();
        throw new Error(body.error || 'Could not start connection');
      }

      if (popup && !popup.closed) {
        popup.location.href = body.redirectUrl;
      } else {
        // Popup still blocked (strict browser settings) — show a manual link.
        setPendingAuthUrl(body.redirectUrl);
        setError(
          'Your browser blocked the authorize window. Open it with the link below.',
        );
      }
    } catch (err) {
      popup?.close();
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
        <div className="flex h-16 shrink-0 items-center justify-between gap-3 border-b border-line px-4">
          <div className="min-w-0">
            <h2
              id="connections-title"
              className="font-display text-base font-semibold tracking-tight text-fg"
            >
              Connections
            </h2>
            <p className="truncate text-sm text-fg-subtle">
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
            <div className="mb-3 space-y-2 rounded-xl border border-[var(--danger-line)] bg-[var(--danger-wash)] px-3.5 py-2.5">
              <p className="text-sm text-danger">{error}</p>
              {pendingAuthUrl && (
                <a
                  href={pendingAuthUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-accent underline-offset-2 hover:underline"
                >
                  Continue authorization
                  <svg viewBox="0 0 12 12" aria-hidden="true" className="h-3 w-3">
                    <path
                      d="M4.2 2.4h5.4v5.4M9.6 2.4 2.4 9.6"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </a>
              )}
            </div>
          )}

          {loading && connections.length === 0 ? (
            <p className="px-2 py-6 text-base text-fg-subtle">Loading apps…</p>
          ) : (
            <ul className="space-y-0.5">
              {connections.map(connection => {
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
          )}
        </div>
      </aside>
    </>
  );
}
