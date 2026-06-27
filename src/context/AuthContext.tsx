import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { authenticate, clearSession, loadStoredSession, saveSession } from '../services/authService';
import type { AuthSession, AuthUser } from '../types/auth';

interface AuthContextValue {
  user: AuthUser | null;
  isLoading: boolean;
  login: (email: string, password: string) => string | null;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<AuthSession | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setSession(loadStoredSession());
    setIsLoading(false);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user: session?.user ?? null,
      isLoading,
      login(email, password) {
        const nextSession = authenticate(email, password);
        if (!nextSession) {
          return 'Invalid email or password.';
        }

        saveSession(nextSession);
        setSession(nextSession);
        return null;
      },
      logout() {
        clearSession();
        setSession(null);
      },
    }),
    [isLoading, session],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider.');
  }

  return context;
}
