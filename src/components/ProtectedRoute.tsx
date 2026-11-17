'use client';
import { useEffect, ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import Loader from './Loader';

/** Guards a page: requires login, and optionally a specific role. Wrong role -> own dashboard. */
export default function ProtectedRoute({ role, children }: { role?: 'admin' | 'customer'; children: ReactNode }) {
  const { user, loading, logout } = useAuth();
  const router = useRouter();
  useEffect(() => {
    if (loading) return;
    if (!user) router.replace('/signin');
    else if (role && user.role !== role) router.replace('/dashboard');
  }, [user, loading, role, router]);
  if (loading || !user) return <Loader label="Checking your session…" />;
  if (role && user.role !== role) return <Loader label="Redirecting to your dashboard…" />;
  // Blocked users are rejected by the server (403) on protected APIs — never
  // render protected content for them.
  if (user.isBlocked) {
    return (
      <div className="mx-auto max-w-md px-4 py-14">
        <div className="rounded-2xl bg-white p-8 text-center shadow-sm ring-1 ring-rose-100">
          <h1 className="text-xl font-bold text-slate-800">Your account is blocked</h1>
          <p className="mt-2 text-sm text-slate-500">You can&apos;t access SalonBook right now. Please contact the salon for help.</p>
          <button
            onClick={async () => { await logout(); router.push('/signin'); }}
            className="mt-6 rounded-lg bg-rose-600 px-4 py-2.5 font-semibold text-white hover:bg-rose-700"
          >
            Sign Out
          </button>
        </div>
      </div>
    );
  }
  return <>{children}</>;
}
