'use client';
import { useEffect, useState, useCallback } from 'react';
import { api, CATEGORIES, Service, fmtMoney } from '@/lib/api';
import { useToast } from '@/components/Toast';
import Loader, { EmptyState } from '@/components/Loader';
import { StatusBadge } from '@/components/ServiceCard';
import ProtectedRoute from '@/components/ProtectedRoute';

interface FormState { serviceName: string; category: string; description: string; price: string; duration: string; status: 'active' | 'inactive'; }

function ManageServicesInner() {
  const { toast } = useToast();
  const [list, setList] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState<{ editing: Service | null } | null>(null);
  const [form, setForm] = useState<FormState>({ serviceName: '', category: CATEGORIES[0], description: '', price: '', duration: '', status: 'active' });
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try { const res = await api.get<any>('/services'); setList(res.services || res || []); }
    catch (e: any) { toast('error', e?.message || 'Could not load services.'); }
    finally { setLoading(false); }
  }, [toast]);
  useEffect(() => { load(); }, [load]);

  const openAdd = () => { setForm({ serviceName: '', category: CATEGORIES[0], description: '', price: '', duration: '', status: 'active' }); setFile(null); setModal({ editing: null }); };
  const openEdit = (s: Service) => {
    setForm({ serviceName: s.serviceName, category: s.category, description: s.description, price: String(s.price), duration: String(s.duration), status: s.status });
    setFile(null); setModal({ editing: s });
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (Number(form.price) <= 0 || Number(form.duration) <= 0) { toast('error', 'Price and duration must be positive numbers.'); return; }
    setBusy(true);
    try {
      const fd = new FormData();
      fd.append('serviceName', form.serviceName); fd.append('category', form.category);
      fd.append('description', form.description); fd.append('price', form.price);
      fd.append('duration', form.duration); fd.append('status', form.status);
      if (file) fd.append('image', file);
      if (modal?.editing) { await api.putForm(`/services/${modal.editing._id}`, fd); toast('success', 'Service updated.'); }
      else { await api.postForm('/services', fd); toast('success', 'Service added.'); }
      setModal(null); load();
    } catch (err: any) { toast('error', err?.message || 'Could not save the service.'); }
    finally { setBusy(false); }
  };

  const remove = async (s: Service) => {
    if (!window.confirm(`Delete "${s.serviceName}"? This cannot be undone.`)) return;
    try { await api.del(`/services/${s._id}`); toast('success', 'Service deleted.'); load(); }
    catch (e: any) { toast('error', e?.message || 'Could not delete the service.'); }
  };
  const toggleStatus = async (s: Service) => {
    const next = s.status === 'active' ? 'inactive' : 'active';
    try { await api.patch(`/services/${s._id}/status`, { status: next }); toast('success', `Service ${next === 'active' ? 'activated' : 'deactivated'}.`); load(); }
    catch (e: any) { toast('error', e?.message || 'Could not change status.'); }
  };

  if (loading) return <Loader label="Loading services…" />;
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><h1 className="text-2xl font-bold text-slate-800">Manage Services</h1><p className="mt-1 text-sm text-slate-500">Add, update, delete and activate/deactivate services. Only active services are public.</p></div>
        <button onClick={openAdd} className="rounded-lg bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-rose-700">+ Add New Service</button>
      </div>
      {list.length === 0 ? <div className="mt-6"><EmptyState title="No services yet" hint="Add your first service to appear on the home and browse pages." /></div> : (
        <div className="mt-6 overflow-x-auto rounded-2xl bg-white shadow-sm ring-1 ring-rose-100">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead><tr className="border-b bg-rose-50 text-slate-600"><th className="px-4 py-3">Service</th><th className="px-4 py-3">Category</th><th className="px-4 py-3">Price</th><th className="px-4 py-3">Duration</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Actions</th></tr></thead>
            <tbody>
              {list.map((s) => (
                <tr key={s._id} className="border-b last:border-0">
                  <td className="px-4 py-3"><div className="flex items-center gap-3">{s.image && <img src={s.image} alt="" className="h-10 w-10 rounded-lg object-cover" />}<span className="font-medium">{s.serviceName}</span></div></td>
                  <td className="px-4 py-3">{s.category}</td>
                  <td className="px-4 py-3">{fmtMoney(s.price)}</td>
                  <td className="px-4 py-3">{s.duration} min</td>
                  <td className="px-4 py-3"><StatusBadge status={s.status} /></td>
                  <td className="px-4 py-3"><div className="flex gap-2">
                    <button onClick={() => openEdit(s)} className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-medium hover:bg-slate-50">Edit</button>
                    <button onClick={() => toggleStatus(s)} className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-medium hover:bg-slate-50">{s.status === 'active' ? 'Deactivate' : 'Activate'}</button>
                    <button onClick={() => remove(s)} className="rounded-lg bg-rose-600 px-2.5 py-1.5 text-xs font-semibold text-white">Delete</button>
                  </div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4" onClick={() => setModal(null)}>
          <form onSubmit={submit} onClick={(e) => e.stopPropagation()} className="w-full max-w-lg rounded-2xl bg-white p-6">
            <h2 className="text-lg font-bold">{modal.editing ? 'Update Service' : 'Add New Service'}</h2>
            <div className="mt-4 space-y-4">
              <div><label className="text-sm font-medium">Service Name</label><input required value={form.serviceName} onChange={(e) => setForm({ ...form, serviceName: e.target.value })} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5" /></div>
              <div><label className="text-sm font-medium">Category</label><select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5">{CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}</select></div>
              <div><label className="text-sm font-medium">Description</label><textarea required value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5" /></div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="text-sm font-medium">Price</label><input type="number" min="0.01" step="0.01" required value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5" /></div>
                <div><label className="text-sm font-medium">Duration (minutes)</label><input type="number" min="1" step="1" required value={form.duration} onChange={(e) => setForm({ ...form, duration: e.target.value })} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5" /></div>
              </div>
              <div><label className="text-sm font-medium">Service Image (upload)</label><input type="file" accept="image/*" onChange={(e) => setFile(e.target.files?.[0] || null)} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2" /><p className="mt-1 text-xs text-slate-400">Uploaded to ImgBB via the server. {modal.editing && 'Leave empty to keep the current image.'}</p></div>
              <div><label className="text-sm font-medium">Status</label><select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as 'active' | 'inactive' })} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5"><option value="active">Active</option><option value="inactive">Inactive</option></select></div>
            </div>
            <div className="mt-6 flex gap-3">
              <button type="button" onClick={() => setModal(null)} className="flex-1 rounded-lg border border-slate-300 px-4 py-2.5 font-semibold">Cancel</button>
              <button disabled={busy} className="flex-1 rounded-lg bg-rose-600 px-4 py-2.5 font-semibold text-white disabled:opacity-60">{busy ? 'Saving…' : modal.editing ? 'Update Service' : 'Add Service'}</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
export default function ManageServicesPage() {
  return <ProtectedRoute role="admin"><ManageServicesInner /></ProtectedRoute>;
}
