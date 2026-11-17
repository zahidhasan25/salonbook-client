'use client';
import { useEffect, useState, useCallback } from 'react';
import { api, User, fmtDate } from '@/lib/api';
import { useToast } from '@/components/Toast';
import Loader, { EmptyState } from '@/components/Loader';
import ProtectedRoute from '@/components/ProtectedRoute';

function ManageUsersInner() {
  const { toast } = useToast();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try { const res = await api.get<any>('/users'); setUsers((res.users || res || []).filter((u: User) => u.role !== 'admin')); }
    catch (e: any) { toast('error', e?.message || 'Could not load users.'); }
    finally { setLoading(false); }
  }, [toast]);
  useEffect(() => { load(); }, [load]);

  const toggleBlock = async (u: User) => {
    setBusyId(u._id);
    try {
      await api.patch(`/users/${u._id}/block`, { isBlocked: !u.isBlocked });
      toast('success', u.isBlocked ? `${u.name} unblocked.` : `${u.name} blocked.`);
      load();
    } catch (e: any) { toast('error', e?.message || 'Could not update user.'); }
    finally { setBusyId(''); }
  };

  if (loading) return <Loader label="Loading customers…" />;
  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-800">Manage Users</h1>
      <p className="mt-1 text-sm text-slate-500">All registered customers. Blocked users cannot access protected platform features.</p>
      {users.length === 0 ? <div className="mt-6"><EmptyState title="No customers yet" /></div> : (
        <div className="mt-6 overflow-x-auto rounded-2xl bg-white shadow-sm ring-1 ring-rose-100">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead><tr className="border-b bg-rose-50 text-slate-600"><th className="px-4 py-3">Customer</th><th className="px-4 py-3">Email</th><th className="px-4 py-3">Phone</th><th className="px-4 py-3">Joined</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Action</th></tr></thead>
            <tbody>
              {users.map((u) => (
                <tr key={u._id} className="border-b last:border-0">
                  <td className="px-4 py-3"><div className="flex items-center gap-3">{u.image ? <img src={u.image} alt="" className="h-9 w-9 rounded-full object-cover" /> : <span className="flex h-9 w-9 items-center justify-center rounded-full bg-rose-600 text-sm text-white">{u.name?.[0]?.toUpperCase()}</span>}<span className="font-medium">{u.name}</span></div></td>
                  <td className="px-4 py-3">{u.email}</td>
                  <td className="px-4 py-3">{u.phone || '—'}</td>
                  <td className="px-4 py-3">{fmtDate(u.createdAt)}</td>
                  <td className="px-4 py-3">{u.isBlocked ? <span className="rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-semibold text-rose-800">Blocked</span> : <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">Active</span>}</td>
                  <td className="px-4 py-3"><button disabled={busyId === u._id} onClick={() => toggleBlock(u)} className={`rounded-lg px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-60 ${u.isBlocked ? 'bg-emerald-600' : 'bg-rose-600'}`}>{u.isBlocked ? 'Unblock' : 'Block'}</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
export default function ManageUsersPage() {
  return <ProtectedRoute role="admin"><ManageUsersInner /></ProtectedRoute>;
}
