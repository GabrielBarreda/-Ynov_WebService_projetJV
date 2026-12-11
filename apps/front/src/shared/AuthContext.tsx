'use client';

import { createContext, type ReactNode, useContext, useEffect, useState } from 'react';

import * as client from './api';

interface AuthState {
  /** undefined = on ne sait pas encore (refresh en cours au chargement) */
  user: client.User | null | undefined;
  authenticate: typeof client.authenticate;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<client.User | null | undefined>(undefined);

  // Au chargement, le cookie de refresh permet de retrouver la session sans se reconnecter.
  useEffect(() => {
    client.refreshSession().then((session) => setUser(session?.user ?? null));
  }, []);

  const value: AuthState = {
    user,
    authenticate: async (mode, body) => {
      const session = await client.authenticate(mode, body);
      setUser(session.user);
      return session;
    },
    logout: async () => {
      await client.logout();
      setUser(null);
    },
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth doit être utilisé dans <AuthProvider>');
  return ctx;
}
