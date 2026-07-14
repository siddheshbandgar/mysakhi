import { createOpenRouter } from '@openrouter/ai-sdk-provider';
import { generateText } from 'ai';
import { verifyRequestUser } from '@/lib/firebase-admin';
import { TITLE_MODEL_ID } from '@/lib/models';
import { setChatTitle } from '@/lib/chat-store';

const openrouter = createOpenRouter({
  apiKey: process.env.OPENROUTER_API_KEY,
});

// Auto-title a chat from its first user message (Sakhi has the same
// endpoint). Called fire-and-forget from the client after the first reply.
export async function POST(req: Request) {
  const uid = await verifyRequestUser(req);
  if (!uid) return new Response('Unauthorized', { status: 401 });

  const { chatId, firstMessage }: { chatId: string; firstMessage: string } =
    await req.json();
  if (!chatId || !firstMessage) {
    return new Response('Bad request', { status: 400 });
  }

  const { text } = await generateText({
    model: openrouter(TITLE_MODEL_ID),
    system:
      'Generate a 3-6 word title for a chat that starts with the given user message. Reply with the title only — no quotes, no punctuation at the end.',
    prompt: firstMessage.slice(0, 500),
  });

  const title = text.trim().slice(0, 60) || 'New chat';
  await setChatTitle(uid, chatId, title);
  return Response.json({ title });
}
