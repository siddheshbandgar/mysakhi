import { Composio } from '@composio/core';
import { VercelProvider } from '@composio/vercel';
import { appDisplayName } from '@/lib/tool-display';
import type { AppConnection } from '@/lib/types';

export type { AppConnection };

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
//
// Keep in step with WIRED in components/landing/app-marquee.tsx: the landing
// page names these apps by logo, so anything listed there has to be reachable
// from here.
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
  'linkedin',
  'youtube',
  'jira',
  'google_search_console', // SEO: Search Console queries, sitemaps, URL inspect
  'splitwise',
  'composio_search', // web search, no auth needed
  // Not included: twitter, metaads — Composio has no managed OAuth for
  // either, so connecting requires registering your own developer app
  // (X / Meta) and adding its credentials as a custom auth config in the
  // Composio dashboard. Until that's done, listing them here would show a
  // "Connect" button that 404s for every user.
] as const;

export type ToolkitSlug = (typeof TOOLKITS)[number];

/** Toolkits that require OAuth / API auth — shown in the Connections panel. */
export const CONNECTABLE_TOOLKITS = TOOLKITS.filter(
  (slug): slug is Exclude<ToolkitSlug, 'composio_search'> =>
    slug !== 'composio_search',
);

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
    toolkits: [...TOOLKITS],
    manageConnections: true,
  });
  return withExecutionTimeout(await session.tools());
}

/**
 * Merge Composio connected accounts onto the connectable toolkit catalog.
 * Only ACTIVE accounts count as connected; pick the newest ACTIVE if several.
 */
export async function listConnections(userId: string): Promise<AppConnection[]> {
  const client = getComposio();
  const { items } = await client.connectedAccounts.list({
    userIds: [userId],
    toolkitSlugs: [...CONNECTABLE_TOOLKITS],
  });

  const bySlug = new Map<string, { id: string; status: string; updatedAt: string }>();
  for (const item of items) {
    const slug = item.toolkit.slug.toLowerCase();
    const existing = bySlug.get(slug);
    const newer =
      !existing ||
      (item.status === 'ACTIVE' && existing.status !== 'ACTIVE') ||
      (item.status === existing.status && item.updatedAt > existing.updatedAt);
    if (newer) {
      bySlug.set(slug, {
        id: item.id,
        status: item.status,
        updatedAt: item.updatedAt,
      });
    }
  }

  return CONNECTABLE_TOOLKITS.map(slug => {
    const conn = bySlug.get(slug);
    const connected = conn?.status === 'ACTIVE';
    return {
      slug,
      name: appDisplayName(slug),
      status: connected ? 'connected' : 'disconnected',
      connectionId: connected ? conn!.id : undefined,
    };
  });
}

/**
 * Start OAuth for a toolkit; returns the Composio redirect URL.
 *
 * `composio.toolkits.authorize()` looked like the obvious method for this,
 * but it wraps the legacy `POST /connected_accounts` endpoint, which
 * Composio has retired for managed OAuth — every call now 400s/404s. The
 * supported replacement is two calls: look up the toolkit's auth config,
 * then create a connection request against it with `connectedAccounts.link`.
 */
export async function startConnection(
  userId: string,
  toolkit: string,
  callbackUrl?: string,
): Promise<string> {
  if (!CONNECTABLE_TOOLKITS.includes(toolkit as (typeof CONNECTABLE_TOOLKITS)[number])) {
    throw new Error(`Unknown toolkit: ${toolkit}`);
  }

  const client = getComposio();
  const { items } = await client.authConfigs.list({ toolkit });
  const authConfig = items[0];
  if (!authConfig) {
    throw new Error(`No auth config found for ${toolkit}`);
  }

  const request = await client.connectedAccounts.link(
    userId,
    authConfig.id,
    callbackUrl ? { callbackUrl } : undefined,
  );
  if (!request.redirectUrl) {
    throw new Error(`No redirect URL returned for ${toolkit}`);
  }
  return request.redirectUrl;
}

/** Disconnect an account after verifying it belongs to this user. */
export async function removeConnection(
  userId: string,
  connectionId: string,
): Promise<void> {
  const client = getComposio();
  const { items } = await client.connectedAccounts.list({
    userIds: [userId],
  });
  if (!items.some(item => item.id === connectionId)) {
    throw new Error('Connection not found');
  }
  await client.connectedAccounts.delete(connectionId);
}
