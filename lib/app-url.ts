/** Resolve the public app origin for OAuth callbacks and redirects. */
export function getAppOrigin(req: Request): string {
  const origin = req.headers.get('origin');
  if (origin) return origin.replace(/\/$/, '');

  const host = req.headers.get('x-forwarded-host') ?? req.headers.get('host');
  if (host) {
    const proto = req.headers.get('x-forwarded-proto') ?? 'http';
    return `${proto}://${host}`.replace(/\/$/, '');
  }

  if (process.env.NEXT_PUBLIC_APP_URL) {
    return process.env.NEXT_PUBLIC_APP_URL.replace(/\/$/, '');
  }

  return 'http://localhost:3000';
}

export function connectionCallbackUrl(origin: string, toolkit: string): string {
  const params = new URLSearchParams({ toolkit });
  return `${origin}/connections/callback?${params.toString()}`;
}
