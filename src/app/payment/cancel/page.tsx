import Link from 'next/link';
export default function PaymentCancelPage() {
  return (
    <div className="mx-auto max-w-lg px-4 py-16 text-center">
      <p className="text-6xl">❌</p>
      <h1 className="mt-4 text-3xl font-bold text-slate-800">Payment Cancelled</h1>
      <p className="mt-3 text-slate-500">Your payment was cancelled and no charge was made. Your appointment is still confirmed — you can pay for it anytime from My Appointments.</p>
      <div className="mt-8 flex justify-center gap-3">
        <Link href="/dashboard/appointments" className="rounded-lg bg-rose-600 px-5 py-2.5 font-semibold text-white">Back to My Appointments</Link>
        <Link href="/services" className="rounded-lg border border-slate-300 px-5 py-2.5 font-semibold">Browse Services</Link>
      </div>
    </div>
  );
}
