import { verifyRequestUser } from '@/lib/firebase-admin';
import { listChats } from '@/lib/chat-store';

export async function GET(req: Request) {
  const uid = await verifyRequestUser(req);
  if (!uid) return new Response('Unauthorized', { status: 401 });
  return Response.json({ chats: await listChats(uid) });
}
