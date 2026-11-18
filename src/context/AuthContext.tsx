'use client';
import { createContext, useContext, useEffect, useState, useCallback, ReactNode } from 'react';
import { authClient, useSession } from '@/lib/auth-client';
import { api, User } from '@/lib/api';

function validPassword(p: string) {
  return p.length >= 6 && /[A-Z]/.test(p) && /[a-z]/.test(p);
}
export const PASSWORD_RULE_MESSAGE =
  'Password must be at least 6 characters with one uppercase and one lowercase letter.';

// Map a Better Auth session user onto the app's User shape.
// The server returns role / isBlocked / phone as additional user fields;
// /auth/me is the canonical source (it also carries the Mongo _id).
function sessionUserToAppUser(su: any): User {
  return {
    _id: su.id || su._id || '',
    name: su.name || '',
    email: su.email || '',
    image: su.image || undefined,
    phone: su.phone || undefined,
    role: su.role === 'admin' ? 'admin' : 'customer',
    isBlocked: Boolean(su.isBlocked),
    createdAt: su.createdAt,
  };
}

interface AuthState {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<User>;
  register: (name: string, email: string, password: string, image?: string) => Promise<User>;
  loginWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  refresh: () => Promise<void>;
}

const AuthContext = createContext<AuthState>({
  user: null,
  loading: true,
  login: async () => { throw new Error('Auth not ready'); },
  register: async () => { throw new Error('Auth not ready'); },
  loginWithGoogle: async () => {},
  logout: async () => {},
  refresh: async () => {},
});
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }: { children: ReactNode }) {
  const { data: session, isPending, refetch } = useSession();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // Enrich the session user from GET /auth/me (canonical role / _id / phone).
  // Falls back to the session user itself if /auth/me is unavailable.
  const refresh = useCallback(async () => {
    // getSession() returns the fresh session; useSession's refetch() is void.
    const { data } = await authClient.getSession();
    const su = (data as any)?.user;
    if (!su) { setUser(null); return; }
    try {
      const res = await api.get<{ user: User }>('/auth/me');
      setUser(res.user);
    } catch {
      setUser(sessionUserToAppUser(su));
    }
  }, []);

  useEffect(() => {
    if (isPending) return;
    if (!session?.user) { setUser(null); setLoading(false); return; }
    let cancelled = false;
    (async () => {
      try {
        const res = await api.get<{ user: User }>('/auth/me');
        if (!cancelled) setUser(res.user);
      } catch {
        if (!cancelled) setUser(sessionUserToAppUser((session as any).user));
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session, isPending]);

  // A 401 from any API call means the session is gone — re-check it.
  useEffect(() => {
    const onUnauth = () => { refresh(); };
    window.addEventListener('salonbook:unauthorized', onUnauth);
    return () => window.removeEventListener('salonbook:unauthorized', onUnauth);
  }, [refresh]);

  const login = async (email: string, password: string): Promise<User> => {
    const { data, error } = await authClient.signIn.email({ email, password });
    if (error) throw new Error(error.message || 'Sign in failed. Check your email and password.');
    await refresh();
    const u = (data as any)?.user;
    return u ? sessionUserToAppUser(u) : (user as User);
  };

  const register = async (name: string, email: string, password: string, image?: string): Promise<User> => {
    if (!validPassword(password)) throw new Error(PASSWORD_RULE_MESSAGE);
    const { data, error } = await authClient.signUp.email({ name, email, password });
    if (error) throw new Error(error.message || 'Registration failed.');
    await refresh();
    // Better Auth sign-up takes no profile image — set it right after, if given.
    if (image) {
      try { await authClient.updateUser({ image }); await refresh(); } catch { /* image is optional */ }
    }
    const u = (data as any)?.user;
    return u ? sessionUserToAppUser(u) : (user as User);
  };

  const loginWithGoogle = async () => {
    // callbackURL must be an ABSOLUTE client URL: Better Auth resolves a
    // relative '/dashboard' against its own baseURL (the API server,
    // localhost:5000), so Google used to land on localhost:5000/dashboard
    // and the server answered "Route not found". window.location.origin is
    // the client origin (localhost:3000 locally, the live domain when
    // deployed), so this stays correct without another env var.
    const { error } = await authClient.signIn.social({
      provider: 'google',
      callbackURL: `${window.location.origin}/dashboard`,
    });
    // signIn.social redirects the browser on success; reaching here with an
    // error means Google is not configured on the server — surface it.
    if (error) throw new Error(error.message || 'Google sign-in is not available right now. Please sign in with email and password.');
  };

  const logout = async () => {
    await authClient.signOut();
    setUser(null);
    await refetch();
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, loginWithGoogle, logout, refresh }}>
      {children}
    </AuthContext.Provider>
  );
}
