'use client';
import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import Loader from '@/components/Loader';
import { api, fmtDate, fmtMoney } from '@/lib/api';

// The success page never claims Paid from static text. It asks the server for
// the real payment status (a webhook-created transaction is the only proof)
// and polls while Stripe's webhook is still on its way.
type Status = 'checking' | 'paid' | 'pending' | 'error';
interface PayInfo {
  status: string;
  amount?: number;
  currency?: string;
  serviceName?: string | null;
  appointmentDate?: string;
  demo?: boolean;
}

function SuccessInner() {
  const params = useSearchParams();
  const sessionId = params.get('session_id') || '';
  const isDemo = params.get('demo') === 'true';
  const [status, setStatus] = useState<Status>('checking');
  const [info, setInfo] = useState<PayInfo | null>(null);

  useEffect(() => {
    if (!sessionId) { setStatus('error'); return; }
    let tries = 0;
    let stopped = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const check = async () => {
      tries += 1;
      try {
        const res = await api.get<PayInfo>(`/payments/session/${encodeURIComponent(sessionId)}`);
        if (stopped) return;
        if (res.status === 'paid') { setInfo(res); setStatus('paid'); return; }
        if (tries >= 15) { setInfo(res); setStatus('pending'); return; }
        timer = setTimeout(check, 2000);
      } catch {
        if (stopped) return;
        if (tries >= 15) { setStatus('pending'); return; }
        timer = setTimeout(check, 2000);
      }
    };
    check();
    return () => { stopped = true; if (timer) clearTimeout(timer); };
  }, [sessionId]);

  const buttons = (
    <div className="mt-8 flex justify-center gap-3">
      <Link href="/dashboard/appointments" className="rounded-lg bg-rose-600 px-5 py-2.5 font-semibold text-white">View My Appointments</Link>
      <Link href="/services" className="rounded-lg border border-slate-300 px-5 py-2.5 font-semibold">Book Another Service</Link>
    </div>
  );

  if (status === 'checking') {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <Loader label="Confirming your payment…" />
        <p className="mt-3 text-sm text-slate-500">Please wait — we&apos;re checking your payment status with Stripe&apos;s webhook.</p>
      </div>
    );
  }

  if (status === 'error') {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <p className="text-6xl">❓</p>
        <h1 className="mt-4 text-3xl font-bold text-slate-800">Payment session not found</h1>
        <p className="mt-3 text-slate-500">We couldn&apos;t find this payment session. Check your appointments to see the latest status.</p>
        {buttons}
      </div>
    );
  }

  if (status === 'pending') {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <p className="text-6xl">⏳</p>
        <h1 className="mt-4 text-3xl font-bold text-slate-800">Payment received — still confirming</h1>
        <p className="mt-3 text-slate-500">Stripe accepted your payment. Your appointment will show as <strong>Paid</strong> once Stripe&apos;s webhook confirms it — this usually takes a few seconds. Please check My Appointments.</p>
        {isDemo && <p className="mt-2 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-700">Demo payment — no real card was charged.</p>}
        {buttons}
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-lg px-4 py-16 text-center">
      <p className="text-6xl">✅</p>
      <h1 className="mt-4 text-3xl font-bold text-slate-800">Payment Successful!</h1>
      <p className="mt-3 text-slate-500">Thank you! Your appointment is now marked as <strong>Paid</strong> — the status was updated only after Stripe verified the payment via webhook.</p>
      {info?.serviceName && (
        <p className="mt-3 text-sm text-slate-600">
          {info.serviceName}
          {info.appointmentDate ? ` · ${fmtDate(info.appointmentDate)}` : ''}
          {info.amount !== undefined ? ` · ${fmtMoney(info.amount, info.currency || 'usd')}` : ''}
        </p>
      )}
      {isDemo && <p className="mt-2 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-700">Demo payment — no real card was charged.</p>}
      <p className="mt-2 text-sm text-slate-400">A transaction record has been saved. You can view it under My Appointments.</p>
      {buttons}
    </div>
  );
}

export default function PaymentSuccessPage() {
  return <Suspense fallback={<Loader />}><SuccessInner /></Suspense>;
}
