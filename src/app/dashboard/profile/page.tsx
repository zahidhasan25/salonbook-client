'use client';
import { useState, useEffect } from 'react';
import { api } from '@/lib/api';
import { authClient } from '@/lib/auth-client';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/components/Toast';

export default function ProfilePage() {
  const { user, refresh } = useAuth();
  const { toast } = useToast();
  const [name, setName] = useState('');
  const [image, setImage] = useState('');
  const [phone, setPhone] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => { if (user) { setName(user.name || ''); setImage(user.image || ''); setPhone(user.phone || ''); } }, [user]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setBusy(true);
    try {
      // Name + image go through Better Auth; phone via the profile endpoint.
      // Role / blocked status are never sent.
      const { error } = await authClient.updateUser({ name, image: image || undefined });
      if (error) throw new Error(error.message || 'Could not update profile.');
      await api.patch('/auth/profile', { phone: phone || undefined });
      toast('success', 'Profile updated successfully.');
      await refresh();
    } catch (err: any) { toast('error', err?.message || 'Could not update profile.'); }
    finally { setBusy(false); }
  };

  return (
    <div className="max-w-xl">
      <h1 className="text-2xl font-bold text-slate-800">My Profile</h1>
      <p className="mt-1 text-sm text-slate-500">Update your name, profile image and phone number. Your role cannot be changed here.</p>
      <form onSubmit={submit} className="mt-6 space-y-4 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-rose-100">
        <div className="flex items-center gap-4">
          {image ? <img src={image} alt="" className="h-16 w-16 rounded-full object-cover" /> : <span className="flex h-16 w-16 items-center justify-center rounded-full bg-rose-600 text-2xl text-white">{user?.name?.[0]?.toUpperCase()}</span>}
          <div><p className="font-semibold">{user?.name}</p><p className="text-sm text-slate-500">{user?.email}</p><p className="text-xs capitalize text-slate-400">{user?.role}</p></div>
        </div>
        <div><label className="text-sm font-medium">Full Name</label>
          <input required value={name} onChange={(e) => setName(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5" /></div>
        <div><label className="text-sm font-medium">Profile Image URL</label>
          <input type="url" value={image} onChange={(e) => setImage(e.target.value)} placeholder="https://…" className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5" /></div>
        <div><label className="text-sm font-medium">Phone Number</label>
          <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+880 1XXX-XXXXXX" className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5" /></div>
        <button disabled={busy} className="w-full rounded-lg bg-rose-600 px-4 py-3 font-semibold text-white hover:bg-rose-700 disabled:opacity-60">{busy ? 'Saving…' : 'Save Changes'}</button>
      </form>
    </div>
  );
}
