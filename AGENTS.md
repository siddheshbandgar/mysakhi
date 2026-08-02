<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

## Cursor Cloud specific instructions

Single Next.js app (`mysakhi`). Standard commands are in `README.md` / `package.json` (`npm run dev`, `npm run lint`, `npm run build`). There is no test suite.

### Services
- **Next.js dev server** (`npm run dev` → http://localhost:3000, chat at `/chat`) — the only local process.
- External SaaS (optional per layer): OpenRouter (chat), Composio (tool execution), Firebase (Google sign-in + Firestore history). See `.env.example` and README “Keys setup”.

### Gotchas
- Without Firebase env vars the app runs in **local mode** (`LOCAL_DEV_UID`); auth is skipped and chat history APIs return empty / no-op. Chat still calls OpenRouter — without `OPENROUTER_API_KEY`, `/api/chat` streams a generic error.
- Put secrets in `.env.local` (not committed). Restart `npm run dev` after changing env vars; Next only loads them at startup.
- Lint is `npm run lint` (eslint). No `test` script.
