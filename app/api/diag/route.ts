// TEMPORARY diagnostic endpoint — delete after debugging the production 500.
// Reports only the SHAPE of credentials, never their values.
export async function GET() {
  const out: Record<string, unknown> = {
    nodeEnv: process.env.NODE_ENV,
    vercel: Boolean(process.env.VERCEL),
    region: process.env.VERCEL_REGION ?? null,
    nodeVersion: process.version,
  };

  const key = process.env.FIREBASE_PRIVATE_KEY;
  out.env = {
    OPENROUTER_API_KEY: Boolean(process.env.OPENROUTER_API_KEY),
    COMPOSIO_API_KEY: Boolean(process.env.COMPOSIO_API_KEY),
    FIREBASE_PROJECT_ID: process.env.FIREBASE_PROJECT_ID ?? null,
    FIREBASE_CLIENT_EMAIL_hasAt: (process.env.FIREBASE_CLIENT_EMAIL ?? '').includes('@'),
    FIREBASE_PRIVATE_KEY_present: Boolean(key),
    FIREBASE_PRIVATE_KEY_length: key?.length ?? 0,
    FIREBASE_PRIVATE_KEY_startsWithPem: key?.startsWith('-----BEGIN PRIVATE KEY-----') ?? false,
    FIREBASE_PRIVATE_KEY_hasRealNewlines: key?.includes('\n') ?? false,
    FIREBASE_PRIVATE_KEY_hasLiteralBackslashN: key?.includes('\\n') ?? false,
    FIREBASE_PRIVATE_KEY_looksQuoted:
      (key?.startsWith('"') || key?.endsWith('"')) ?? false,
  };

  // Can firebase-admin even be imported in this runtime?
  try {
    const mod = await import('firebase-admin/app');
    out.firebaseAdminImport = 'ok';
    try {
      const pk = key?.replace(/\\n/g, '\n');
      if (pk && process.env.FIREBASE_CLIENT_EMAIL && process.env.FIREBASE_PROJECT_ID) {
        mod.cert({
          projectId: process.env.FIREBASE_PROJECT_ID,
          clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
          privateKey: pk,
        });
        out.certParse = 'ok';
      } else {
        out.certParse = 'skipped (missing inputs)';
      }
    } catch (e) {
      out.certParse = `FAILED: ${e instanceof Error ? e.message : String(e)}`;
    }
  } catch (e) {
    out.firebaseAdminImport = `FAILED: ${e instanceof Error ? e.message : String(e)}`;
  }

  // Walk the exact import chain the failing routes use, one link at a time.
  const step = async (name: string, fn: () => Promise<unknown>) => {
    try {
      await fn();
      out[name] = 'ok';
    } catch (e) {
      out[name] = `FAILED: ${e instanceof Error ? e.message : String(e)}`;
    }
  };

  await step('import_server_only', () => import('server-only'));
  await step('import_admin_firestore', () => import('firebase-admin/firestore'));
  await step('import_lib_firebase_admin', () => import('@/lib/firebase-admin'));
  await step('import_lib_chat_store', () => import('@/lib/chat-store'));
  await step('call_verifyRequestUser', async () => {
    const m = await import('@/lib/firebase-admin');
    return m.verifyRequestUser(new Request('https://x/'));
  });
  await step('call_listChats', async () => {
    const m = await import('@/lib/chat-store');
    return m.listChats('diag-nonexistent-user');
  });

  return Response.json(out);
}
