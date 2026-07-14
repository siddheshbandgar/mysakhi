// Maps Composio tool slugs (e.g. GMAIL_FETCH_EMAILS, COMPOSIO_SEARCH_TOOLS)
// to friendly UI labels + app logos — the same lookup-table approach Sakhi
// uses. Logos come from Composio's public logo CDN.

export type ToolDisplay = {
  appSlug: string;
  appName: string;
  loading: string;
  done: string;
};

const APP_NAMES: Record<string, string> = {
  gmail: 'Gmail',
  googlecalendar: 'Google Calendar',
  googledrive: 'Google Drive',
  googledocs: 'Google Docs',
  googlesheets: 'Google Sheets',
  notion: 'Notion',
  slack: 'Slack',
  github: 'GitHub',
  linear: 'Linear',
  trello: 'Trello',
  composio_search: 'Web Search',
};

// Meta-tools get bespoke copy; app tools derive from their slug prefix.
const META: Record<string, ToolDisplay> = {
  COMPOSIO_SEARCH_TOOLS: {
    appSlug: 'composio',
    appName: 'Sakhi',
    loading: 'Finding the right tools',
    done: 'Found tools',
  },
  COMPOSIO_GET_TOOL_SCHEMAS: {
    appSlug: 'composio',
    appName: 'Sakhi',
    loading: 'Reading tool details',
    done: 'Read tool details',
  },
  COMPOSIO_MANAGE_CONNECTIONS: {
    appSlug: 'composio',
    appName: 'Sakhi',
    loading: 'Checking connections',
    done: 'Checked connections',
  },
  COMPOSIO_MULTI_EXECUTE_TOOL: {
    appSlug: 'composio',
    appName: 'Sakhi',
    loading: 'Taking action',
    done: 'Action complete',
  },
  COMPOSIO_REMOTE_BASH_TOOL: {
    appSlug: 'sandbox',
    appName: 'Sandbox',
    loading: 'Running code',
    done: 'Ran code',
  },
  COMPOSIO_REMOTE_WORKBENCH: {
    appSlug: 'sandbox',
    appName: 'Sandbox',
    loading: 'Working in sandbox',
    done: 'Used sandbox',
  },
};

export function logoUrl(appSlug: string): string | null {
  if (appSlug === 'composio' || appSlug === 'sandbox') return null;
  return `https://logos.composio.dev/api/${encodeURIComponent(appSlug)}`;
}

export function toolDisplay(toolName: string): ToolDisplay {
  const upper = toolName.toUpperCase();
  if (META[upper]) return META[upper];
  if (upper.startsWith('COMPOSIO_SEARCH')) {
    return {
      appSlug: 'composio_search',
      appName: 'Web Search',
      loading: 'Searching the web',
      done: 'Searched the web',
    };
  }

  // App tools look like GMAIL_FETCH_EMAILS -> app prefix + action.
  const [prefix, ...rest] = toolName.split('_');
  const appSlug = prefix.toLowerCase();
  const appName = APP_NAMES[appSlug] ?? titleCase(appSlug);
  const action = rest.join(' ').toLowerCase() || 'working';
  return {
    appSlug,
    appName,
    loading: `Working with ${appName} (${action})`,
    done: `Used ${appName}`,
  };
}

function titleCase(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

// Best-effort extraction of app slugs from a COMPOSIO_MULTI_EXECUTE_TOOL
// input, so the chip can show "Gmail" instead of generic "Sakhi".
export function appsFromExecuteInput(input: unknown): string[] {
  try {
    const tools: string[] = [];
    const scan = (v: unknown) => {
      if (typeof v === 'string' && /^[A-Z][A-Z0-9]+_[A-Z0-9_]+$/.test(v)) {
        tools.push(v);
      } else if (Array.isArray(v)) {
        v.forEach(scan);
      } else if (v && typeof v === 'object') {
        Object.values(v).forEach(scan);
      }
    };
    scan(input);
    const slugs = tools
      .map(t => t.split('_')[0].toLowerCase())
      .filter(s => s !== 'composio');
    return [...new Set(slugs)];
  } catch {
    return [];
  }
}
