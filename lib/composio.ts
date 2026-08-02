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
  'instagram', // Business/Creator accounts only — personal accounts can't connect
  'composio_search', // web search, no auth needed
];

// Some Composio tool executions hang indefinitely instead of erroring
// (observed: COMPOSIO_SEARCH_NEWS with the `when` time-filter never
// returns). A hung tool call freezes the whole agent loop, so the stream
// never finishes and the UI spins forever. Cap every execution.
const TOOL_TIMEOUT_MS = 45_000;

type ExecutableTool = {
  execute?: (input: unknown, options: unknown) => Promise<unknown>;
};

/**
 * Wrap each tool's execute so a slow/hung call resolves as a normal tool
 * *error result* rather than hanging. Returning (instead of throwing) hands
 * the failure back to the model, which can then retry with different
 * arguments or tell the user — the loop keeps moving either way.
 */
function withExecutionTimeout<T extends Record<string, unknown>>(tools: T): T {
  const wrapped = Object.entries(tools).map(([name, tool]) => {
    const t = tool as ExecutableTool;
    if (typeof t?.execute !== 'function') return [name, tool];

    const original = t.execute.bind(t);
    const execute = async (input: unknown, options: unknown) => {
      let timer: ReturnType<typeof setTimeout> | undefined;
      const timeout = new Promise<'__timeout__'>(resolve => {
        timer = setTimeout(() => resolve('__timeout__'), TOOL_TIMEOUT_MS);
      });
      try {
        const result = await Promise.race([original(input, options), timeout]);
        if (result === '__timeout__') {
          return {
            successful: false,
            error: `Tool execution timed out after ${TOOL_TIMEOUT_MS / 1000}s and was aborted. The tool may not support one of the arguments provided. Retry with only the essential arguments (e.g. just "query"), or use a different tool.`,
          };
        }
        return result;
      } finally {
        clearTimeout(timer);
      }
    };

    return [name, { ...(tool as object), execute }];
  });

  return Object.fromEntries(wrapped) as T;
}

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
  return withExecutionTimeout(await session.tools());
}
