import { verifyRequestUser } from '@/lib/firebase-admin';
import { deleteChat, loadChat } from '@/lib/chat-store';

type Params = { params: Promise<{ chatId: string }> };

export async function GET(req: Request, { params }: Params) {
  const uid = await verifyRequestUser(req);
  if (!uid) return new Response('Unauthorized', { status: 401 });
  const { chatId } = await params;
  const messages = await loadChat(uid, chatId);
  return Response.json({ messages: messages ?? [] });
}

export async function DELETE(req: Request, { params }: Params) {
  const uid = await verifyRequestUser(req);
  if (!uid) return new Response('Unauthorized', { status: 401 });
  const { chatId } = await params;
  await deleteChat(uid, chatId);
  return Response.json({ ok: true });
}
