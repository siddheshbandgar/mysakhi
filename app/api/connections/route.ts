import { connectionCallbackUrl, getAppOrigin } from '@/lib/app-url';
import { verifyRequestUser } from '@/lib/firebase-admin';
import {
  listConnections,
  removeConnection,
  startConnection,
} from '@/lib/composio';

export async function GET(req: Request) {
  const uid = await verifyRequestUser(req);
  if (!uid) return new Response('Unauthorized', { status: 401 });

  if (!process.env.COMPOSIO_API_KEY) {
    return Response.json(
      { error: 'Connections are unavailable — COMPOSIO_API_KEY is not set.' },
      { status: 503 },
    );
  }

  try {
    const connections = await listConnections(uid);
    return Response.json({ connections });
  } catch (err) {
    console.error('listConnections failed:', err);
    return Response.json({ error: 'Failed to list connections' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const uid = await verifyRequestUser(req);
  if (!uid) return new Response('Unauthorized', { status: 401 });

  if (!process.env.COMPOSIO_API_KEY) {
    return Response.json(
      { error: 'Connections are unavailable — COMPOSIO_API_KEY is not set.' },
      { status: 503 },
    );
  }

  let toolkit: string | undefined;
  try {
    const body = (await req.json()) as { toolkit?: string };
    toolkit = body.toolkit;
  } catch {
    return Response.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  if (!toolkit || typeof toolkit !== 'string') {
    return Response.json({ error: 'toolkit is required' }, { status: 400 });
  }

  try {
    const origin = getAppOrigin(req);
    const callbackUrl = connectionCallbackUrl(origin, toolkit);
    const redirectUrl = await startConnection(uid, toolkit, callbackUrl);
    return Response.json({ redirectUrl });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to start connection';
    console.error('startConnection failed:', err);
    const status = message.startsWith('Unknown toolkit') ? 400 : 500;
    return Response.json({ error: message }, { status });
  }
}

export async function DELETE(req: Request) {
  const uid = await verifyRequestUser(req);
  if (!uid) return new Response('Unauthorized', { status: 401 });

  if (!process.env.COMPOSIO_API_KEY) {
    return Response.json(
      { error: 'Connections are unavailable — COMPOSIO_API_KEY is not set.' },
      { status: 503 },
    );
  }

  let connectionId: string | undefined;
  try {
    const body = (await req.json()) as { connectionId?: string };
    connectionId = body.connectionId;
  } catch {
    return Response.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  if (!connectionId || typeof connectionId !== 'string') {
    return Response.json({ error: 'connectionId is required' }, { status: 400 });
  }

  try {
    await removeConnection(uid, connectionId);
    return Response.json({ ok: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to disconnect';
    console.error('removeConnection failed:', err);
    const status = message === 'Connection not found' ? 404 : 500;
    return Response.json({ error: message }, { status });
  }
}
