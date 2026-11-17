'use client';
import { createContext, useContext, useEffect, useState, useCallback, ReactNode } from 'react';
import { api, setToken, getToken, User } from '@/lib/api';

interface AuthState {
  user: User | null; token: string | null; loading: boolean;
  login: (token: string, user: User) => void;
  logout: () => void;
  refresh: () => Promise<void>;
}
const AuthContext = createContext<AuthState>({ user: null, token: null, loading: true, login: () => {}, logout: () => {}, refresh: async () => {} });
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setTokenState] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    const t = getToken();
    if (!t) { setUser(null); setTokenState(null); setLoading(false); return; }
    try {
      const res = await api.get<{ user: User }>('/auth/me');
      setUser(res.user); setTokenState(t);
    } catch {
      setToken(null); setUser(null); setTokenState(null);
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  const login = (t: string, u: User) => { setToken(t); setTokenState(t); setUser(u); };
  const logout = () => { setToken(null); setTokenState(null); setUser(null); };

  return <AuthContext.Provider value={{ user, token, loading, login, logout, refresh }}>{children}</AuthContext.Provider>;
}
