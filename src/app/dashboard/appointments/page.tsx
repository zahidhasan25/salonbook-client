'use client';
import { useEffect, useState, useCallback } from 'react';
import { api, Appointment, serviceOf, customerOf, fmtDate, fmtMoney } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/components/Toast';
import Loader, { EmptyState } from '@/components/Loader';
import { StatusBadge } from '@/components/ServiceCard';

export default function AppointmentsPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [list, setList] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState('');
  const [selected, setSelected] = useState<Appointment | null>(null);
  const isAdmin = user?.role === 'admin';

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get<any>(isAdmin ? '/appointments' : '/appointments/mine');
      setList(res.appointments || res || []);
    } catch (e: any) { toast('error', e?.message || 'Could not load appointments.'); }
    finally { setLoading(false); }
  }, [isAdmin, toast]);
  useEffect(() => { load(); }, [load]);

  const act = async (id: string, fn: () => Promise<any>, ok: string) => {
    setBusyId(id);
    try { await fn(); toast('success', ok); load(); } catch (e: any) { toast('error', e?.message || 'Action failed.'); }
    finally { setBusyId(''); }
  };

  const pay = async (id: string) => {
    setBusyId(id);
    try {
      const res = await api.post<{ url: string }>('/payments/checkout', { appointmentId: id });
      if (res.url) window.location.href = res.url;
      else toast('error', 'Checkout URL was not returned by the server.');
    } catch (e: any) { toast('error', e?.message || 'Could not start checkout.'); }
    finally { setBusyId(''); }
  };

  if (loading) return <Loader label="Loading appointments…" />;
  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-800">{isAdmin ? 'Manage Appointments' : 'My Appointments'}</h1>
      <p className="mt-1 text-sm text-slate-500">{isAdmin ? 'Review, confirm or cancel appointment requests from all customers.' : 'All appointment requests you have submitted.'}</p>
      {list.length === 0 ? <div className="mt-6"><EmptyState title="No appointments yet" hint={isAdmin ? 'New customer requests will appear here.' : 'Browse services and book your first appointment.'} /></div> : (
        <div className="mt-6 space-y-4">
          {list.map((a) => {
            const s = serviceOf(a); const c = customerOf(a);
            return (
              <article key={a._id} className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-rose-100">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                  {s?.image && <img src={s.image} alt="" className="h-20 w-20 shrink-0 rounded-xl object-cover" />}
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-semibold text-slate-800">{s?.serviceName || 'Service'}</h3>
                      <StatusBadge status={a.status} /><StatusBadge status={a.paymentStatus} />
                    </div>
                    <p className="mt-1 text-sm text-slate-500">
                      {s?.category} · 📅 {fmtDate(a.appointmentDate)} · 🕘 {a.timeSlot} · {fmtMoney(a.servicePrice)}
                    </p>
                    {isAdmin && c && <p className="mt-1 text-sm text-slate-500">Customer: {c.name} ({c.email})</p>}
                    <p className="mt-1 text-xs text-slate-400">Requested {fmtDate(a.createdAt)}</p>
                    {a.message && <p className="mt-1 text-sm italic text-slate-500">“{a.message}”</p>}
                  </div>
                  <div className="flex shrink-0 flex-wrap gap-2">
                    <button onClick={() => setSelected(a)} className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium hover:bg-slate-50">View Details</button>
                    {isAdmin && a.status === 'pending' && (
                      <button disabled={busyId === a._id} onClick={() => act(a._id, () => api.patch(`/appointments/${a._id}/status`, { status: 'confirmed' }), 'Appointment confirmed.')} className="rounded-lg bg-emerald-600 px-3 py-2 text-sm font-semibold text-white disabled:opacity-60">Confirm</button>
                    )}
                    {isAdmin && (a.status === 'pending' || a.status === 'confirmed') && (
                      <button disabled={busyId === a._id} onClick={() => { if (window.confirm('Cancel this appointment?')) act(a._id, () => api.patch(`/appointments/${a._id}/status`, { status: 'cancelled' }), 'Appointment cancelled.'); }} className="rounded-lg bg-rose-600 px-3 py-2 text-sm font-semibold text-white disabled:opacity-60">Cancel</button>
                    )}
                    {!isAdmin && a.status === 'pending' && (
                      <button disabled={busyId === a._id} onClick={() => { if (window.confirm('Cancel this pending appointment request?')) act(a._id, () => api.patch(`/appointments/${a._id}/cancel`, {}), 'Appointment request cancelled.'); }} className="rounded-lg bg-rose-600 px-3 py-2 text-sm font-semibold text-white disabled:opacity-60">Cancel</button>
                    )}
                    {!isAdmin && a.status === 'confirmed' && a.paymentStatus === 'unpaid' && (
                      <button disabled={busyId === a._id} onClick={() => pay(a._id)} className="rounded-lg bg-amber-500 px-3 py-2 text-sm font-semibold text-white disabled:opacity-60">{busyId === a._id ? 'Redirecting…' : 'Pay Now'}</button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={() => setSelected(null)}>
          <div className="w-full max-w-md rounded-2xl bg-white p-6" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-lg font-bold">Appointment Details</h2>
            <dl className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between"><dt className="text-slate-500">Service</dt><dd className="font-medium">{serviceOf(selected)?.serviceName || '—'}</dd></div>
              <div className="flex justify-between"><dt className="text-slate-500">Category</dt><dd>{serviceOf(selected)?.category || '—'}</dd></div>
              <div className="flex justify-between"><dt className="text-slate-500">Date</dt><dd>{fmtDate(selected.appointmentDate)}</dd></div>
              <div className="flex justify-between"><dt className="text-slate-500">Time Slot</dt><dd>{selected.timeSlot}</dd></div>
              <div className="flex justify-between"><dt className="text-slate-500">Price</dt><dd>{fmtMoney(selected.servicePrice)}</dd></div>
              <div className="flex justify-between"><dt className="text-slate-500">Status</dt><dd><StatusBadge status={selected.status} /></dd></div>
              <div className="flex justify-between"><dt className="text-slate-500">Payment</dt><dd><StatusBadge status={selected.paymentStatus} /></dd></div>
              <div className="flex justify-between"><dt className="text-slate-500">Requested</dt><dd>{fmtDate(selected.createdAt)}</dd></div>
              {selected.message && <p className="pt-2 text-slate-600">Message: “{selected.message}”</p>}
            </dl>
            <button onClick={() => setSelected(null)} className="mt-6 w-full rounded-lg bg-slate-900 px-4 py-2.5 font-semibold text-white">Close</button>
          </div>
        </div>
      )}
    </div>
  );
}
