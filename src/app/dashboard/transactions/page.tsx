'use client';
import { useEffect, useState, useCallback } from 'react';
import { api, Transaction, fmtDate, fmtMoney, serviceOf } from '@/lib/api';
import { useToast } from '@/components/Toast';
import Loader, { EmptyState } from '@/components/Loader';
import { StatusBadge } from '@/components/ServiceCard';
import ProtectedRoute from '@/components/ProtectedRoute';

function TransactionsInner() {
  const { toast } = useToast();
  const [txns, setTxns] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const load = useCallback(async () => {
    setLoading(true);
    try { const res = await api.get<any>('/transactions'); setTxns(res.transactions || res || []); }
    catch (e: any) { toast('error', e?.message || 'Could not load transactions.'); }
    finally { setLoading(false); }
  }, [toast]);
  useEffect(() => { load(); }, [load]);

  const customerName = (t: Transaction) => {
    const c: any = t.customerId;
    return c && typeof c === 'object' ? `${c.name || ''} ${c.email ? `(${c.email})` : ''}`.trim() : '—';
  };
  const serviceName = (t: Transaction) => {
    const a: any = t.appointmentId;
    if (a && typeof a === 'object') { const s = serviceOf(a); return s?.serviceName || '—'; }
    return '—';
  };
  const apptDate = (t: Transaction) => {
    const a: any = t.appointmentId;
    return a && typeof a === 'object' ? fmtDate(a.appointmentDate) : '—';
  };

  if (loading) return <Loader label="Loading transactions…" />;
  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-800">Transactions</h1>
      <p className="mt-1 text-sm text-slate-500">Payment records created only by the verified Stripe webhook. Admins cannot edit them.</p>
      {txns.length === 0 ? <div className="mt-6"><EmptyState title="No transactions yet" hint="Payments appear here after a verified Stripe checkout completes." /></div> : (
        <div className="mt-6 overflow-x-auto rounded-2xl bg-white shadow-sm ring-1 ring-rose-100">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead><tr className="border-b bg-rose-50 text-slate-600"><th className="px-4 py-3">Customer</th><th className="px-4 py-3">Service</th><th className="px-4 py-3">Appt. Date</th><th className="px-4 py-3">Amount</th><th className="px-4 py-3">Currency</th><th className="px-4 py-3">Stripe Session</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Date</th></tr></thead>
            <tbody>
              {txns.map((t) => (
                <tr key={t._id} className="border-b last:border-0">
                  <td className="px-4 py-3">{customerName(t)}</td>
                  <td className="px-4 py-3">{serviceName(t)}</td>
                  <td className="px-4 py-3">{apptDate(t)}</td>
                  <td className="px-4 py-3 font-medium">{fmtMoney(t.amount, t.currency)}</td>
                  <td className="px-4 py-3 uppercase">{t.currency}</td>
                  <td className="px-4 py-3 font-mono text-xs" title={t.stripeSessionId}>{t.stripeSessionId ? `${t.stripeSessionId.slice(0, 12)}…${t.stripeSessionId.slice(-4)}` : '—'}</td>
                  <td className="px-4 py-3"><StatusBadge status={t.status} /></td>
                  <td className="px-4 py-3">{fmtDate(t.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
export default function TransactionsPage() {
  return <ProtectedRoute role="admin"><TransactionsInner /></ProtectedRoute>;
}
