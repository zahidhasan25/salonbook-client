'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/components/Toast';

function validPassword(p: string) {
  return p.length >= 6 && /[A-Z]/.test(p) && /[a-z]/.test(p);
}

export default function SignUpPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [image, setImage] = useState('');
  const [busy, setBusy] = useState(false);
  const { login } = useAuth();
  const { toast } = useToast();
  const router = useRouter();

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validPassword(password)) {
      toast('error', 'Password must be at least 6 characters with one uppercase and one lowercase letter.');
      return;
    }
    setBusy(true);
    try {
      const res = await api.post<{ token: string; user: any }>('/auth/register', { name, email, password, image: image || undefined });
      login(res.token, res.user);
      toast('success', 'Account created — welcome to SalonBook!');
      router.push('/dashboard');
    } catch (err: any) { toast('error', err?.message || 'Registration failed.'); }
    finally { setBusy(false); }
  };


  const google = async () => {
    setBusy(true);
    try {
      // Demo Google sign-in (see Sign In page): sends a demo Google profile to
      // POST /api/auth/google. Production wiring uses Google Identity Services.
      const res = await api.post<{ token: string; user: any }>('/auth/google', {
        email: 'demo.google@example.com', name: 'Google Demo User', image: '',
      });
      login(res.token, res.user);
      toast('success', `Welcome, ${res.user.name}!`);
      router.push('/dashboard');
    } catch (err: any) {
      toast('error', err?.message || 'Google sign-up is not available right now. Please sign up with email and password.');
    } finally { setBusy(false); }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-14">
      <div className="rounded-2xl bg-white p-8 shadow-sm ring-1 ring-rose-100">
        <h1 className="text-2xl font-bold text-slate-800">Create Your Account</h1>
        <p className="mt-1 text-sm text-slate-500">Join SalonBook to book appointments and pay securely online.</p>
        <form onSubmit={submit} className="mt-6 space-y-4">
          <div><label className="text-sm font-medium">Full Name</label>
            <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Your full name" className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5" /></div>
          <div><label className="text-sm font-medium">Email</label>
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5" /></div>
          <div><label className="text-sm font-medium">Password</label>
            <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Min 6 chars, 1 uppercase + 1 lowercase" className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5" />
            <p className="mt-1 text-xs text-slate-400">At least 6 characters, with one uppercase and one lowercase letter.</p></div>
          <div><label className="text-sm font-medium">Profile Image URL <span className="font-normal text-slate-400">(optional)</span></label>
            <input type="url" value={image} onChange={(e) => setImage(e.target.value)} placeholder="https://…" className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5" /></div>
          <button disabled={busy} className="w-full rounded-lg bg-rose-600 px-4 py-3 font-semibold text-white hover:bg-rose-700 disabled:opacity-60">{busy ? 'Creating account…' : 'Sign Up'}</button>
        </form>
        <div className="my-5 flex items-center gap-3 text-xs text-slate-400"><span className="h-px flex-1 bg-slate-200" />or<span className="h-px flex-1 bg-slate-200" /></div>
        <button onClick={google} disabled={busy} className="w-full rounded-lg border border-slate-300 px-4 py-3 font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60">Continue with Google (demo)</button>
        <p className="mt-5 text-center text-sm text-slate-500">Already have an account? <Link href="/signin" className="font-semibold text-rose-700">Sign in</Link></p>
        <p className="mt-3 text-center text-xs text-slate-400">Admin accounts are assigned securely by the salon — public registration creates customer accounts only.</p>
      </div>
    </div>
  );
}
