# MySakhi

[![CI](https://github.com/siddheshbandgar/mysakhi/actions/workflows/ci.yml/badge.svg)](https://github.com/siddheshbandgar/mysakhi/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![PRs welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](CONTRIBUTING.md)

**An open-source AI assistant that does the work inside your apps instead of telling you how to do it.**

## What is MySakhi?

*Sakhi* (सखी) means companion. MySakhi is a personal AI assistant that connects to the apps you already use. Ask in a sentence, and it finds the right tools and gets the task done, showing each step as it goes.

It's the open-source version of [TrySakhi](https://www.trysakhi.com), which has more than 16,000 users. We're opening it up so that anyone can use it, learn from it, contribute to it and help make it better.

> "Summarize my unread emails" · "What's on my calendar tomorrow?" · "Turn this into a Notion page"

## Features

- **Works in your apps**: Gmail, Google Calendar, Drive, Docs, Sheets, Notion, Slack, GitHub, Linear, Jira, Trello, LinkedIn and more
- **Visible steps**: every tool call streams into the chat as it happens
- **Choice of model**: switch between DeepSeek, GPT, Gemini and Claude through one OpenRouter key
- **Per-user connections**: each person's app connections are tied to their own account
- **Chat history**: saved to your own Firestore database
- **Six themes**, light and dark
- **Self-hosted**: you run it with your own keys

## Quick start

You need [Node.js](https://nodejs.org) 22 or later and an [OpenRouter](https://openrouter.ai) key.

```bash
git clone https://github.com/siddheshbandgar/mysakhi.git
cd mysakhi
npm install
cp .env.example .env.local
```

Set `OPENROUTER_API_KEY` in `.env.local`, then start the app:

```bash
npm run dev
```

Open <http://localhost:3000/chat> and say hello.

## Setup

Add services one at a time by uncommenting their lines in `.env.local`. Restart the dev server after each change.

| Service | What it adds | Without it |
|---|---|---|
| OpenRouter | Chat | The UI loads, but replies fail |
| Composio | Actions in your apps | Chat only, no app actions |
| Firebase | Google sign-in and saved chats | One local user, nothing saved |

### OpenRouter

Create a key at [openrouter.ai/settings/keys](https://openrouter.ai/settings/keys) and set `OPENROUTER_API_KEY`. Set a credit limit on the key while you're there.

### Composio

Create a project at [platform.composio.dev](https://platform.composio.dev), then copy the key from **Settings → API Keys** into `COMPOSIO_API_KEY`. Composio's managed OAuth apps cover the default integrations.

### Firebase

1. Create a project in the [Firebase console](https://console.firebase.google.com).
2. In **Authentication → Sign-in method**, enable **Google**.
3. Create a **Firestore Database** in production mode. Only the server reads and writes it.
4. In **Project settings → General → Your apps**, register a web app and copy its config into the `NEXT_PUBLIC_FIREBASE_*` variables.
5. In **Project settings → Service accounts**, generate a private key and copy `project_id`, `client_email` and `private_key` into the `FIREBASE_*` variables. Keep the quotes and the `\n` characters in the key.

## Deploying

MySakhi is a standard Next.js app and runs on Vercel or any Node.js host. Before you share a deployment:

- **Set up Firebase.** Without it, a production build rejects every API request. This is deliberate, so that visitors never share one account.
- **Add your domain** to the authorized domains in Firebase Authentication.
- **Set a spending limit** on your OpenRouter key. Anyone who can sign in can use your credits, and there is no per-user limit yet.

## How it works

The model isn't given hundreds of tool definitions up front. Composio's Tool Router gives it a few meta-tools, and it looks up what it needs:

| Meta-tool | Purpose |
|---|---|
| `COMPOSIO_SEARCH_TOOLS` | Find tools for the current task |
| `COMPOSIO_GET_TOOL_SCHEMAS` | Load a tool's inputs when needed |
| `COMPOSIO_MANAGE_CONNECTIONS` | Start sign-in for an app that isn't connected |
| `COMPOSIO_MULTI_EXECUTE_TOOL` | Run one or more tools |

The agent loop in [`app/api/chat/route.ts`](app/api/chat/route.ts) lets the model chain up to 15 steps per message and streams each one to the UI. Composio stores and refreshes the app tokens.

**Stack:** Next.js (App Router), React, Tailwind CSS, Vercel AI SDK, OpenRouter, Composio, Firebase

```
app/api/chat/          agent loop and chat titles
app/api/chats/         list, load and delete chat history
app/api/connections/   connect and disconnect apps
app/chat/              chat page
components/chat/       chat UI
components/landing/    landing page
lib/composio.ts        app catalog, tools and connections
lib/models.ts          available models
lib/chat-store.ts      Firestore persistence
lib/firebase-admin.ts  server-side auth
```

## Roadmap

These are open for anyone to pick up. Open an issue first so we can agree on the approach.

- [ ] **Approvals**: ask before sending, posting or deleting anything
- [ ] **Usage limits**: per-user caps for shared deployments
- [ ] **Tests**: there is no test suite yet
- [ ] **Memory**: standing instructions that carry across chats
- [ ] **Scheduled tasks**: run an errand every morning
- [ ] **Triggers**: react to events such as a new email
- [ ] **Cost display**: tokens and cost per message

> [!WARNING]
> Approvals aren't enforced in code yet. The assistant is told to show drafts before sending, but a model can get this wrong. Connect accounts with that in mind.

## Contributing

Contributions of every size are welcome, including bug reports, docs, design and new integrations. Start with [CONTRIBUTING.md](CONTRIBUTING.md), and please follow the [Code of Conduct](CODE_OF_CONDUCT.md).

Found a security problem? Report it privately, as described in [SECURITY.md](SECURITY.md).

## License

[MIT](LICENSE). The hosted product at [trysakhi.com](https://www.trysakhi.com) is separate and isn't covered by this license. App names and logos belong to their owners.
