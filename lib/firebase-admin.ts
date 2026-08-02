import 'server-only';
import { cert, getApps, initializeApp, type App } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';

// Firebase Admin is optional in local dev: until the service account env
// vars are set, API routes fall back to a fixed anonymous user id so the
// app is runnable before any Firebase setup.
//
// That fallback must NEVER apply to a deployed build. On a public URL it
// would mean any anonymous visitor is authenticated as one shared user —
// same chat history, same Composio connections, no auth at all. In
// production a missing or unreadable credential fails closed instead.
const ALLOW_LOCAL_FALLBACK = process.env.NODE_ENV !== 'production';

export const LOCAL_DEV_UID = 'local-dev-user';

// cert() throws on a malformed key. Remember that so we log once rather
// than on every request, and return null instead of a 500.
let initFailed = false;

function getAdminApp(): App | null {
  if (initFailed) return null;

  const projectId = process.env.FIREBASE_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n');
  if (!projectId || !clientEmail || !privateKey) {
    if (!ALLOW_LOCAL_FALLBACK) {
      initFailed = true;
      console.error(
        'Firebase Admin env vars missing in production. Present:',
        {
          FIREBASE_PROJECT_ID: Boolean(projectId),
          FIREBASE_CLIENT_EMAIL: Boolean(clientEmail),
          FIREBASE_PRIVATE_KEY: Boolean(privateKey),
        }
      );
    }
    return null;
  }

  try {
    return (
      getApps()[0] ??
      initializeApp({ credential: cert({ projectId, clientEmail, privateKey }) })
    );
  } catch (err) {
    initFailed = true;
    // Shape only — no key material. Enough to tell a quoting/newline
    // problem from a genuinely wrong key.
    console.error('Firebase Admin init failed.', {
      keyLength: privateKey.length,
      startsWithPemHeader: privateKey.startsWith('-----BEGIN PRIVATE KEY-----'),
      endsWithPemFooter: privateKey.trimEnd().endsWith('-----END PRIVATE KEY-----'),
      containsRealNewlines: privateKey.includes('\n'),
      containsLiteralBackslashN: privateKey.includes('\\n'),
      looksQuoted: privateKey.startsWith('"') || privateKey.endsWith('"'),
      clientEmailLooksValid: clientEmail.includes('@'),
      error: err instanceof Error ? err.message : String(err),
    });
    return null;
  }
}

/**
 * Verify the Firebase ID token from an Authorization: Bearer header.
 * Returns the uid, or null when the token is missing/invalid — which the
 * routes turn into a 401.
 *
 * When Firebase Admin isn't configured this returns LOCAL_DEV_UID in dev
 * only; in production it returns null so the request is rejected.
 */
export async function verifyRequestUser(req: Request): Promise<string | null> {
  const app = getAdminApp();
  if (!app) return ALLOW_LOCAL_FALLBACK ? LOCAL_DEV_UID : null;

  const header = req.headers.get('authorization') ?? '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return null;

  try {
    const decoded = await getAuth(app).verifyIdToken(token);
    return decoded.uid;
  } catch {
    return null;
  }
}

export function getDb() {
  const app = getAdminApp();
  if (!app) return null;
  return getFirestore(app);
}
