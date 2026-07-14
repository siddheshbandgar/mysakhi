import { Composio } from '@composio/core';
import { VercelProvider } from '@composio/vercel';

// One Composio client for the whole server. The VercelProvider makes
// session.tools() return tools in Vercel AI SDK format, so they plug
// straight into streamText({ tools }).
let composio: Composio<VercelProvider> | null = null;

export function getComposio(): Composio<VercelProvider> {
  if (!composio) {
    composio = new Composio({
      apiKey: process.env.COMPOSIO_API_KEY,
      provider: new VercelProvider(),
    });
  }
  return composio;
}

// Toolkits surfaced to the Tool Router. This is the catalog the meta-tools
// (COMPOSIO_SEARCH_TOOLS etc.) can discover from — not what gets stuffed
// into the LLM context.
export const TOOLKITS = [
  'gmail',
  'googlecalendar',
  'googledrive',
  'googledocs',
  'googlesheets',
  'notion',
  'slack',
  'github',
  'linear',
  'trello',
  'composio_search', // web search, no auth needed
];

/**
 * Create a Tool Router session scoped to one user and return AI SDK tools.
 *
 * The session exposes Composio's meta-tools (search tools, get schemas,
 * manage connections, execute) instead of hundreds of individual tool
 * schemas — the LLM discovers and executes tools dynamically.
 *
 * userId is the Firebase uid: Composio stores each user's OAuth
 * connections under this id, which is what isolates one user's Gmail
 * from another's.
 */
export async function getToolsForUser(userId: string) {
  const client = getComposio();
  const session = await client.sessions.create(userId, {
    toolkits: TOOLKITS,
    manageConnections: true,
  });
  return session.tools();
}
