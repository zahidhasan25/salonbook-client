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
  // In-app cancel confirmation — replaces window.confirm, which is
  // auto-dismissed (and invisible) in automated browsers and looks
  // unpolished in real ones. The modal follows the page's own pattern.
  const [cancelTarget, setCancelTarget] = useState<Appointment | null>(null);
  // Demo checkout state — only used when the server answers demo:true
  // (no Stripe key). Real Stripe checkouts redirect to Stripe instead.
  const [demoPay, setDemoPay] = useState<{ appt: Appointment; url: string; sessionId: string } | null>(null);
  const [cardNumber, setCardNumber] = useState('');
  const [cardName, setCardName] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvc, setCardCvc] = useState('');
  const [cardError, setCardError] = useState('');
  const [cardBusy, setCardBusy] = useState(false);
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
      const res = await api.post<{ url: string; sessionId?: string; demo?: boolean }>('/payments/checkout', { appointmentId: id });
      if (res.demo) {
        // Demo mode (no Stripe key): show the demo card form instead of
        // redirecting straight to success — the user enters a card number
        // first, like a real checkout. Any 16-digit number is accepted.
        const appt = list.find((x) => x._id === id);
        if (!appt) { toast('error', 'Appointment not found.'); return; }
        setCardError('');
        setDemoPay({ appt, url: res.url, sessionId: res.sessionId || `demo_${id}` });
      } else if (res.url) window.location.href = res.url;
      else toast('error', 'Checkout URL was not returned by the server.');
    } catch (e: any) { toast('error', e?.message || 'Could not start checkout.'); }
    finally { setBusyId(''); }
  };

  const formatCardNumber = (v: string) =>
    v.replace(/\D/g, '').slice(0, 16).replace(/(\d{4})(?=\d)/g, '$1 ');

  const formatExpiry = (v: string) => {
    const d = v.replace(/\D/g, '').slice(0, 4);
    return d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
  };

  const confirmDemoPay = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!demoPay) return;
    const digits = cardNumber.replace(/\D/g, '');
    if (digits.length !== 16) { setCardError('Enter any 16-digit card number — demo checkout accepts any number, e.g. 4242 4242 4242 4242.'); return; }
    if (!cardName.trim()) { setCardError('Enter the name on the card.'); return; }
    if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(cardExpiry)) { setCardError('Enter the expiry as MM/YY.'); return; }
    if (!/^\d{3,4}$/.test(cardCvc)) { setCardError('Enter the 3-digit CVC from the back of the card.'); return; }
    setCardError('');
    setCardBusy(true);
    try {
      // Demo payment is completed the same way as a real one: the client
      // posts a demo checkout.session.completed event to the server's
      // webhook endpoint, and ONLY the webhook marks the appointment Paid
      // and creates the transaction. The card details are never sent to
      // the server and never stored — demo mode only.
      await api.post('/payments/webhook', {
        type: 'checkout.session.completed',
        data: { object: {
          id: demoPay.sessionId,
          metadata: { appointmentId: demoPay.appt._id },
          amount_total: Math.round(Number(demoPay.appt.servicePrice) * 100),
          currency: 'usd',
        } },
      });
      window.location.href = demoPay.url;
    } catch (err: any) {
      setCardError(err?.message || 'Demo payment failed. Please try again.');
    } finally { setCardBusy(false); }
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
                      <button disabled={busyId === a._id} onClick={() => setCancelTarget(a)} className="rounded-lg bg-rose-600 px-3 py-2 text-sm font-semibold text-white disabled:opacity-60">Cancel</button>
                    )}
                    {!isAdmin && a.status === 'pending' && (
                      <button disabled={busyId === a._id} onClick={() => setCancelTarget(a)} className="rounded-lg bg-rose-600 px-3 py-2 text-sm font-semibold text-white disabled:opacity-60">Cancel</button>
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
      {cancelTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={() => setCancelTarget(null)}>
          <div className="w-full max-w-sm rounded-2xl bg-white p-6" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-lg font-bold text-slate-800">Cancel appointment?</h2>
            <p className="mt-2 text-sm text-slate-500">
              {isAdmin ? 'This appointment will be cancelled for the customer.' : 'Your pending appointment request will be cancelled.'}
            </p>
            <p className="mt-3 text-sm font-medium text-slate-700">
              {serviceOf(cancelTarget)?.serviceName || 'Service'} · {fmtDate(cancelTarget.appointmentDate)} · {cancelTarget.timeSlot}
            </p>
            <div className="mt-5 flex gap-3">
              <button onClick={() => setCancelTarget(null)} className="flex-1 rounded-lg border border-slate-300 px-4 py-2.5 font-semibold text-slate-700 hover:bg-slate-50">Keep it</button>
              <button disabled={busyId === cancelTarget._id} onClick={() => { const t = cancelTarget; setCancelTarget(null); act(t._id, () => isAdmin ? api.patch(`/appointments/${t._id}/status`, { status: 'cancelled' }) : api.patch(`/appointments/${t._id}/cancel`, {}), isAdmin ? 'Appointment cancelled.' : 'Appointment request cancelled.'); }} className="flex-1 rounded-lg bg-rose-600 px-4 py-2.5 font-semibold text-white disabled:opacity-60">Cancel appointment</button>
            </div>
          </div>
        </div>
      )}
      {demoPay && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={() => !cardBusy && setDemoPay(null)}>
          <form onSubmit={confirmDemoPay} className="w-full max-w-md rounded-2xl bg-white p-6" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-lg font-bold text-slate-800">Demo Checkout</h2>
            <p className="mt-1 text-sm text-slate-500">
              {serviceOf(demoPay.appt)?.serviceName || 'Service'} · {fmtMoney(demoPay.appt.servicePrice)}
            </p>
            <p className="mt-2 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-700">
              Demo mode — no real money is charged and the card is never stored. Enter any 16-digit card number, e.g. 4242 4242 4242 4242.
            </p>
            <div className="mt-4 space-y-3">
              <div><label className="text-sm font-medium text-slate-700">Card number</label>
                <input inputMode="numeric" autoComplete="cc-number" placeholder="4242 4242 4242 4242" value={cardNumber} onChange={(e) => setCardNumber(formatCardNumber(e.target.value))} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5 tracking-wider" /></div>
              <div><label className="text-sm font-medium text-slate-700">Name on card</label>
                <input autoComplete="cc-name" placeholder="Your name" value={cardName} onChange={(e) => setCardName(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5" /></div>
              <div className="flex gap-3">
                <div className="flex-1"><label className="text-sm font-medium text-slate-700">Expiry</label>
                  <input inputMode="numeric" autoComplete="cc-exp" placeholder="MM/YY" value={cardExpiry} onChange={(e) => setCardExpiry(formatExpiry(e.target.value))} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5" /></div>
                <div className="flex-1"><label className="text-sm font-medium text-slate-700">CVC</label>
                  <input inputMode="numeric" autoComplete="cc-csc" placeholder="123" value={cardCvc} onChange={(e) => setCardCvc(e.target.value.replace(/\D/g, '').slice(0, 4))} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5" /></div>
              </div>
            </div>
            {cardError && <p className="mt-3 text-sm font-medium text-rose-600">{cardError}</p>}
            <button type="submit" disabled={cardBusy} className="mt-5 w-full rounded-lg bg-rose-600 px-4 py-3 font-semibold text-white hover:bg-rose-700 disabled:opacity-60">
              {cardBusy ? 'Processing…' : `Pay ${fmtMoney(demoPay.appt.servicePrice)}`}
            </button>
            <button type="button" disabled={cardBusy} onClick={() => setDemoPay(null)} className="mt-2 w-full rounded-lg border border-slate-300 px-4 py-2.5 font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60">Cancel</button>
          </form>
        </div>
      )}
    </div>
  );
}
