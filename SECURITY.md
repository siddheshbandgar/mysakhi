# Security

MySakhi can act in people's email, calendars and other apps, so security reports are taken seriously.

## Report a vulnerability

**Please don't open a public issue.** Use [GitHub's private reporting form](https://github.com/siddheshbandgar/mysakhi/security/advisories/new) and include:

- what the problem is and what someone could do with it
- steps to reproduce it
- the commit or version you tested

Test only with your own accounts and deployment. Only the latest `main` branch gets security fixes.

## Useful areas to look at

- One user reaching another user's chats or connections
- Signing in or calling the API without a valid account
- Content in an email or document that makes the assistant act against the user's wishes
- Keys or tokens showing up in logs, responses or the browser

## If you run your own copy

- Keep keys in environment variables, never in the repository.
- Set a spending limit on your OpenRouter key.
- If a key is ever committed, revoke it straight away. Deleting the file isn't enough, because it stays in the Git history.
