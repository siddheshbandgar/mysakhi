'use client';

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { getFirebaseAuth, isFirebaseConfigured } from '@/lib/firebase';

type AuthState = {
  /** null = signed out; undefined = still loading */
  user: User | null | undefined;
  /** True when running without Firebase config (local dev mode). */
  localMode: boolean;
  /** Bearer token for API calls ('' in local mode). */
  getToken: () => Promise<string>;
};

const AuthContext = createContext<AuthState>({
  user: undefined,
  localMode: !isFirebaseConfigured,
  getToken: async () => '',
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null | undefined>(
    isFirebaseConfigured ? undefined : null
  );

  useEffect(() => {
    const auth = getFirebaseAuth();
    if (!auth) return;
    return onAuthStateChanged(auth, u => setUser(u));
  }, []);

  const getToken = async () => {
    const auth = getFirebaseAuth();
    return (await auth?.currentUser?.getIdToken()) ?? '';
  };

  return (
    <AuthContext.Provider
      value={{ user, localMode: !isFirebaseConfigured, getToken }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
