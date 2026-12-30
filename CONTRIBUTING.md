# Contributing to MySakhi

Thanks for helping out. Bug reports, docs, design and code are all welcome.

## Before you start

- **Small fixes** (typos, clear bugs): open a pull request directly.
- **Features or larger changes**: open an issue first, so nobody builds something that doesn't fit.
- **Security problems**: don't open an issue. See [SECURITY.md](SECURITY.md).

## Set up

1. Fork the repository and clone your fork.
2. Follow the [quick start](README.md#quick-start).
3. Create a branch: `git checkout -b fix-short-description`

Most UI work needs no keys at all. Chat needs an OpenRouter key, and app actions need a Composio key.

## Make your change

- Keep each pull request to one change.
- Match the style of the code around you.
- Use the color tokens in `app/globals.css` rather than fixed colors, and check both a light and a dark theme.
- Route handlers under `app/api` must call `verifyRequestUser` before doing anything else.
- Never commit keys, tokens or `.env.local`. If you add an environment variable, add a placeholder to `.env.example`.
- This project uses a recent Next.js version. If something behaves unexpectedly, check the docs in `node_modules/next/dist/docs/`.

### Adding an app

1. Check that Composio offers managed OAuth for it.
2. Add its slug to `TOOLKITS` in `lib/composio.ts`.
3. Add its display name to `APP_NAMES` in `lib/tool-display.ts`, and to `WIRED` in `components/landing/app-marquee.tsx`.
4. Connect a real account and run at least one action.

### Adding a model

Add it to `CHAT_MODELS` in `lib/models.ts`. It must be on OpenRouter and support tool calling.

## Open a pull request

Run the same checks as CI:

```bash
npm run lint
npm run typecheck
npm run build
```

There's no test suite yet, so describe how you tested the change. Add screenshots for anything visual, with personal data removed.

AI-assisted contributions are fine as long as you've read, understood and tested the code.

By contributing, you agree that your work is released under the [MIT License](LICENSE).
