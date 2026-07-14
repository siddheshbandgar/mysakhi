import 'server-only';
import { cert, getApps, initializeApp, type App } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';

// Firebase Admin is optional in local dev: until the service account env
// vars are set, API routes fall back to a fixed anonymous user id so the
// app is runnable before any Firebase setup.
function getAdminApp(): App | null {
  const projectId = process.env.FIREBASE_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n');
  if (!projectId || !clientEmail || !privateKey) return null;

  return (
    getApps()[0] ??
    initializeApp({ credential: cert({ projectId, clientEmail, privateKey }) })
  );
}

export const LOCAL_DEV_UID = 'local-dev-user';

/**
 * Verify the Firebase ID token from an Authorization: Bearer header.
 * Returns the uid, or LOCAL_DEV_UID when Firebase Admin isn't configured.
 * Returns null for an invalid/missing token when auth IS configured.
 */
export async function verifyRequestUser(req: Request): Promise<string | null> {
  const app = getAdminApp();
  if (!app) return LOCAL_DEV_UID;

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
