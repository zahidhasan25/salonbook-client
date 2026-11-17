'use client';
import { Suspense } from 'react';
import Link from 'next/link';
import Loader from '@/components/Loader';

function SuccessInner() {
  return (
    <div className="mx-auto max-w-lg px-4 py-16 text-center">
      <p className="text-6xl">✅</p>
      <h1 className="mt-4 text-3xl font-bold text-slate-800">Payment Successful!</h1>
      <p className="mt-3 text-slate-500">Thank you! Your payment was confirmed. Your appointment is now marked as <strong>Paid</strong> — the status was updated only after Stripe verified the payment via webhook.</p>
      <p className="mt-2 text-sm text-slate-400">A transaction record has been saved. You can view it under My Appointments.</p>
      <div className="mt-8 flex justify-center gap-3">
        <Link href="/dashboard/appointments" className="rounded-lg bg-rose-600 px-5 py-2.5 font-semibold text-white">View My Appointments</Link>
        <Link href="/services" className="rounded-lg border border-slate-300 px-5 py-2.5 font-semibold">Book Another Service</Link>
      </div>
    </div>
  );
}
export default function PaymentSuccessPage() {
  return <Suspense fallback={<Loader />}><SuccessInner /></Suspense>;
}
