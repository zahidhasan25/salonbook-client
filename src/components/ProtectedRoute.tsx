'use client';
import { useEffect, ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import Loader from './Loader';

/** Guards a page: requires login, and optionally a specific role. Wrong role -> own dashboard. */
export default function ProtectedRoute({ role, children }: { role?: 'admin' | 'customer'; children: ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  useEffect(() => {
    if (loading) return;
    if (!user) router.replace('/signin');
    else if (role && user.role !== role) router.replace('/dashboard');
  }, [user, loading, role, router]);
  if (loading || !user) return <Loader label="Checking your session…" />;
  if (role && user.role !== role) return <Loader label="Redirecting to your dashboard…" />;
  return <>{children}</>;
}
