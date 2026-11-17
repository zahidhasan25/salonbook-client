'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/components/Toast';

export default function SignInPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const { login } = useAuth();
  const { toast } = useToast();
  const router = useRouter();

  const afterAuth = (res: { token: string; user: any }) => {
    login(res.token, res.user);
    toast('success', `Welcome back, ${res.user.name}!`);
    router.push('/dashboard');
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setBusy(true);
    try {
      const res = await api.post<{ token: string; user: any }>('/auth/login', { email, password });
      afterAuth(res);
    } catch (err: any) { toast('error', err?.message || 'Sign in failed. Check your email and password.'); }
    finally { setBusy(false); }
  };

  const google = async () => {
    setBusy(true);
    try {
      // Demo Google sign-in: the server accepts a verified Google profile payload.
      // In production this is wired to Google Identity Services; here we send a
      // demo profile so the flow can be exercised end-to-end against the API.
      const res = await api.post<{ token: string; user: any }>('/auth/google', {
        email: 'demo.google@example.com', name: 'Google Demo User', image: '',
      });
      afterAuth(res);
    } catch (err: any) {
      toast('error', err?.message || 'Google sign-in is not available right now. Please sign in with email and password.');
    } finally { setBusy(false); }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-14">
      <div className="rounded-2xl bg-white p-8 shadow-sm ring-1 ring-rose-100">
        <h1 className="text-2xl font-bold text-slate-800">Sign In to SalonBook</h1>
        <p className="mt-1 text-sm text-slate-500">Welcome back! Book your next appointment in a minute.</p>
        <form onSubmit={submit} className="mt-6 space-y-4">
          <div><label className="text-sm font-medium">Email</label>
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5" /></div>
          <div><label className="text-sm font-medium">Password</label>
            <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Your password" className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5" /></div>
          <button disabled={busy} className="w-full rounded-lg bg-rose-600 px-4 py-3 font-semibold text-white hover:bg-rose-700 disabled:opacity-60">{busy ? 'Signing in…' : 'Sign In'}</button>
        </form>
        <div className="my-5 flex items-center gap-3 text-xs text-slate-400"><span className="h-px flex-1 bg-slate-200" />or<span className="h-px flex-1 bg-slate-200" /></div>
        <button onClick={google} disabled={busy} className="w-full rounded-lg border border-slate-300 px-4 py-3 font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60">Continue with Google (demo)</button>
        <p className="mt-5 text-center text-sm text-slate-500">New to SalonBook? <Link href="/signup" className="font-semibold text-rose-700">Create an account</Link></p>
      </div>
    </div>
  );
}
