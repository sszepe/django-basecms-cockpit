import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { fetchSession, login as doLogin, logout as doLogout, type AuthUser } from "../api/client";

interface AuthContextType {
  isAuthenticated: boolean; isLoading: boolean; user: AuthUser | null;
  login: (username: string, password: string) => Promise<void>;
  logout: () => Promise<void>; refresh: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const refresh = useCallback(async () => {
    setIsLoading(true);
    try {
      const session = await fetchSession();
      setUser(session.authenticated && session.user ? session.user : null);
    } finally { setIsLoading(false); }
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  const login = useCallback(async (username: string, password: string) => {
    await doLogin(username, password); await refresh();
  }, [refresh]);

  const logout = useCallback(async () => { await doLogout(); setUser(null); }, []);

  const value = useMemo(
    () => ({ isAuthenticated: !!user, isLoading, user, login, logout, refresh }),
    [user, isLoading, login, logout, refresh]
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextType {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within <AuthProvider>");
  return ctx;
}
