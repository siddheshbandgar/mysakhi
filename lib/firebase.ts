'use client';

import { getApps, initializeApp, type FirebaseApp } from 'firebase/app';
import {
  GoogleAuthProvider,
  getAuth,
  signInWithPopup,
  signOut as fbSignOut,
  type Auth,
} from 'firebase/auth';

// Client-side Firebase. Optional in local dev: when the NEXT_PUBLIC_ env
// vars are missing, isFirebaseConfigured is false and the app runs with a
// fake local user (no sign-in screen, no persistence).
export const isFirebaseConfigured = Boolean(
  process.env.NEXT_PUBLIC_FIREBASE_API_KEY &&
    process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID
);

let app: FirebaseApp | null = null;

export function getFirebaseAuth(): Auth | null {
  if (!isFirebaseConfigured) return null;
  if (!app) {
    app =
      getApps()[0] ??
      initializeApp({
        apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
        authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
        projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
        storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
        messagingSenderId:
          process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
        appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
      });
  }
  return getAuth(app);
}

export async function signInWithGoogle() {
  const auth = getFirebaseAuth();
  if (!auth) return;
  await signInWithPopup(auth, new GoogleAuthProvider());
}

export async function signOut() {
  const auth = getFirebaseAuth();
  if (!auth) return;
  await fbSignOut(auth);
}
