# MySakhi

A learning rebuild of [Sakhi AI](https://www.trysakhi.com) — an AI assistant that *executes* actions across your apps (Gmail, Calendar, Notion, GitHub…) instead of just talking about them.

**Stack** (mirrors the original, discovered by inspecting its production bundles):
Next.js (App Router) · Vercel AI SDK · OpenRouter (DeepSeek default) · Composio (execution layer) · Firebase (auth + chat history)

## How it works — the core idea

The LLM is **not** given 200+ tool schemas. Composio's **Tool Router** gives it ~6 meta-tools instead:

| Meta-tool | Purpose |
|---|---|
| `COMPOSIO_SEARCH_TOOLS` | find relevant tools for the current task |
| `COMPOSIO_GET_TOOL_SCHEMAS` | load full input schemas only when needed |
| `COMPOSIO_MANAGE_CONNECTIONS` | start OAuth for apps the user hasn't connected |
| `COMPOSIO_MULTI_EXECUTE_TOOL` | execute one or more real tools |
| `COMPOSIO_REMOTE_BASH_TOOL` / `WORKBENCH` | sandboxed code/file execution |

The agent loop in [app/api/chat/route.ts](app/api/chat/route.ts) (`streamText` + `stopWhen: stepCountIs(15)`) lets the model chain search → schema → execute steps, streaming every step to the UI as status chips ("Working with Gmail…").

Each user's OAuth connections are scoped by their Firebase `uid` — Composio stores and refreshes the tokens; your server never sees them.

## Keys setup (all free tiers)

The app degrades gracefully: with no keys it renders in local mode; each key you add unlocks a layer. Uncomment the matching lines in `.env.local` as you go.

### 1. OpenRouter (unlocks chat)
1. Sign up at [openrouter.ai](https://openrouter.ai), add a few dollars of credit (DeepSeek costs ~$0.09/M input tokens).
2. Create a key at **openrouter.ai/settings/keys** → set `OPENROUTER_API_KEY`.

### 2. Composio (unlocks tool execution)
1. Sign up at [platform.composio.dev](https://platform.composio.dev).
2. Create a project → **Settings → API Keys** → set `COMPOSIO_API_KEY`.
3. Default auth configs for Gmail/Notion/etc. use Composio's managed OAuth apps — nothing else to configure for development.

### 3. Firebase (unlocks sign-in + chat history)
1. Create a project at [console.firebase.google.com](https://console.firebase.google.com).
2. **Build → Authentication → Sign-in method** → enable **Google**.
3. **Build → Firestore Database** → create database (production mode is fine; only the Admin SDK touches it).
4. **Project settings → General → Your apps → Web** → register an app, copy the config into the `NEXT_PUBLIC_FIREBASE_*` vars.
5. **Project settings → Service accounts → Generate new private key** → copy `project_id`, `client_email`, `private_key` into the `FIREBASE_*` vars (keep the `\n`s escaped, value in quotes).

## Run

```bash
npm install
npm run dev
```

Open http://localhost:3000/chat. Try:
- "What can you do?"
- "Connect my Gmail" → complete OAuth via the link card
- "Summarize my unread emails"

## Layout

```
app/api/chat/route.ts        agent loop endpoint (auth → tools → streamText)
app/api/chat/title/route.ts  auto-titles a chat after the first exchange
app/api/chats/*              list / load / delete chat history
app/chat/page.tsx            chat UI (useChat, sidebar, model picker)
components/chat/*            Message, ToolStatus chips, Sidebar, ModelPicker
lib/composio.ts              Tool Router session per user (the execution layer)
lib/models.ts                OpenRouter model allowlist
lib/chat-store.ts            Firestore persistence (no-op until configured)
lib/firebase*.ts             client auth / admin token verification
lib/tool-display.ts          tool slug → friendly label + logo mapping
```

## Ideas queued after the clone (improvements over the original)

1. **Human-in-the-loop approvals** — confirm before send/delete actions (AI SDK `needsApproval` + `addToolApprovalResponse`)
2. **Triggers** — Composio webhooks (new email → proactive message)
3. **Scheduled tasks** — cron route reusing the same agent loop
4. **Memory** — Firestore-backed standing instructions
5. **Cost display** — per-message token/cost from OpenRouter usage data
