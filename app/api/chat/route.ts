import { createOpenRouter } from '@openrouter/ai-sdk-provider';
import {
  convertToModelMessages,
  stepCountIs,
  streamText,
  type UIMessage,
} from 'ai';
import { getToolsForUser } from '@/lib/composio';
import { verifyRequestUser } from '@/lib/firebase-admin';
import { resolveModelId } from '@/lib/models';
import { saveChat } from '@/lib/chat-store';

export const maxDuration = 120;

const openrouter = createOpenRouter({
  apiKey: process.env.OPENROUTER_API_KEY,
});

function systemPrompt(now: Date) {
  return `You are Sakhi, a personal AI assistant that actually does the work.
You have access to the user's apps (Gmail, Google Calendar, Notion, Slack, GitHub, Instagram, and more) through Composio meta-tools.

Current date and time: ${now.toString()}

How to work:
- When a task involves an external app, FIRST use COMPOSIO_SEARCH_TOOLS to find the right tools. Never claim you can't do something before searching.
- Use COMPOSIO_MULTI_EXECUTE_TOOL to run tools. Batch independent calls together.
- If an app isn't connected yet, use COMPOSIO_MANAGE_CONNECTIONS to start the connection and give the user the auth link, then wait for them to confirm they've connected.
- Prefer acting over asking. Only ask a clarifying question when the task is genuinely ambiguous or destructive (e.g. before sending an email, show the draft).
- Be concise. Report what you did, not what you're about to do.

Tool arguments:
- Pass the minimum arguments needed. Optional filters are frequently unsupported and can make a tool time out — notably, do NOT pass the "when" time-range filter to COMPOSIO_SEARCH_NEWS; just pass "query" and rely on the results already being recent.
- If a tool times out, retry once with only the essential arguments before giving up.`;
}

export async function POST(req: Request) {
  const uid = await verifyRequestUser(req);
  if (!uid) {
    return new Response('Unauthorized', { status: 401 });
  }

  const {
    messages,
    model: requestedModel,
    chatId,
  }: { messages: UIMessage[]; model?: string; chatId?: string } =
    await req.json();

  const model = resolveModelId(requestedModel);

  let tools = {};
  if (process.env.COMPOSIO_API_KEY) {
    try {
      tools = await getToolsForUser(uid);
    } catch (err) {
      console.error('Composio session failed, continuing without tools:', err);
    }
  }

  const result = streamText({
    model: openrouter(model),
    system: systemPrompt(new Date()),
    messages: await convertToModelMessages(messages),
    tools,
    stopWhen: stepCountIs(15),
  });

  return result.toUIMessageStreamResponse({
    originalMessages: messages,
    onFinish: async ({ messages: finalMessages }) => {
      if (!chatId) return;
      // Persistence is best-effort: onFinish runs while the response is
      // still being piped, so throwing here kills an answer the user has
      // already read on screen. Log and move on instead.
      try {
        await saveChat(uid, chatId, finalMessages);
      } catch (err) {
        console.error('Failed to save chat', chatId, err);
      }
    },
  });
}
