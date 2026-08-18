export const CONNECTIONS_CHANNEL = 'mysakhi-connections';

export type ConnectionEvent = {
  type: 'connected';
  toolkit?: string | null;
};

export function notifyConnectionComplete(toolkit?: string | null) {
  if (typeof window === 'undefined') return;

  const payload: ConnectionEvent = { type: 'connected', toolkit };

  try {
    const channel = new BroadcastChannel(CONNECTIONS_CHANNEL);
    channel.postMessage(payload);
    channel.close();
  } catch {
    // BroadcastChannel unavailable — localStorage fallback below.
  }

  try {
    localStorage.setItem(
      'mysakhi-connection',
      JSON.stringify({ ...payload, at: Date.now() }),
    );
  } catch {
    // Private browsing / storage disabled.
  }
}

export function subscribeToConnectionEvents(
  onConnected: (toolkit?: string | null) => void,
) {
  if (typeof window === 'undefined') return () => {};

  const onStorage = (event: StorageEvent) => {
    if (event.key !== 'mysakhi-connection' || !event.newValue) return;
    try {
      const data = JSON.parse(event.newValue) as ConnectionEvent;
      if (data.type === 'connected') onConnected(data.toolkit);
    } catch {
      // Ignore malformed payloads.
    }
  };

  let channel: BroadcastChannel | null = null;
  try {
    channel = new BroadcastChannel(CONNECTIONS_CHANNEL);
    channel.onmessage = (event: MessageEvent<ConnectionEvent>) => {
      if (event.data?.type === 'connected') onConnected(event.data.toolkit);
    };
  } catch {
    // BroadcastChannel unavailable.
  }

  window.addEventListener('storage', onStorage);
  return () => {
    window.removeEventListener('storage', onStorage);
    channel?.close();
  };
}
