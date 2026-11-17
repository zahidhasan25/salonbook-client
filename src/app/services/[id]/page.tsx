'use client';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Image from 'next/image';
import { api, ApiError, Service, TIME_SLOTS, fmtMoney } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/components/Toast';
import Loader, { EmptyState } from '@/components/Loader';
import ProtectedRoute from '@/components/ProtectedRoute';

function DetailsInner() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const { toast } = useToast();
  const router = useRouter();
  const [service, setService] = useState<Service | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [date, setDate] = useState('');
  const [slot, setSlot] = useState<string>(TIME_SLOTS[0]);
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const today = new Date().toISOString().split('T')[0];

  useEffect(() => {
    api.get<{ service: Service } | Service>(`/services/${id}`)
      .then((res) => setService((res as any).service || (res as Service)))
      .catch((e: any) => setError(e?.message || 'Service not found.'))
      .finally(() => setLoading(false));
  }, [id]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!date) { toast('error', 'Please choose an appointment date.'); return; }
    setSubmitting(true);
    try {
      await api.post('/appointments', { serviceId: id, appointmentDate: date, timeSlot: slot, message: message || undefined });
      toast('success', 'Appointment request submitted! It is now pending admin confirmation.');
      router.push('/dashboard/appointments');
    } catch (err: any) {
      toast('error', err?.message || 'Could not submit the appointment request.');
    } finally { setSubmitting(false); }
  };

  if (loading) return <Loader label="Loading service details…" />;
  if (error || !service) return <div className="mx-auto max-w-3xl px-4 py-16"><EmptyState title="Service not found" hint={error || 'This service may have been removed or the link is invalid.'} /></div>;

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <div className="grid gap-8 md:grid-cols-2">
        <div className="relative h-80 overflow-hidden rounded-2xl bg-rose-100 md:h-full">
          {service.image ? <Image src={service.image} alt={service.serviceName} fill className="object-cover" /> : <div className="flex h-full items-center justify-center text-6xl">💇‍♀️</div>}
        </div>
        <div>
          <span className="rounded-full bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-700">{service.category}</span>
          <h1 className="mt-3 text-3xl font-bold text-slate-800">{service.serviceName}</h1>
          <p className="mt-3 text-slate-600">{service.description}</p>
          <div className="mt-5 flex items-center gap-6">
            <span className="text-2xl font-bold text-rose-700">{fmtMoney(service.price)}</span>
            <span className="text-slate-500">⏱ {service.duration} minutes</span>
            <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${service.status === 'active' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-600'}`}>{service.status}</span>
          </div>
          {user?.role === 'admin' ? (
            <div className="mt-6 rounded-xl bg-amber-50 p-4 text-sm text-amber-800 ring-1 ring-amber-200">Admins cannot submit customer appointment requests. Manage this service from the Admin Dashboard.</div>
          ) : service.status !== 'active' ? (
            <div className="mt-6 rounded-xl bg-slate-100 p-4 text-sm text-slate-600">This service is currently inactive and cannot be booked.</div>
          ) : (
            <form onSubmit={submit} className="mt-6 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-rose-100">
              <h2 className="font-semibold text-slate-800">Book an Appointment</h2>
              <label className="mt-4 block text-sm font-medium">Appointment Date</label>
              <input type="date" min={today} required value={date} onChange={(e) => setDate(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5" />
              <label className="mt-4 block text-sm font-medium">Available Time Slot</label>
              <select value={slot} onChange={(e) => setSlot(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5">
                {TIME_SLOTS.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
              <label className="mt-4 block text-sm font-medium">Additional Message <span className="font-normal text-slate-400">(optional)</span></label>
              <textarea value={message} onChange={(e) => setMessage(e.target.value)} rows={3} placeholder="Anything the stylist should know?" className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5" />
              <button disabled={submitting} className="mt-5 w-full rounded-lg bg-rose-600 px-4 py-3 font-semibold text-white hover:bg-rose-700 disabled:opacity-60">
                {submitting ? 'Submitting…' : 'Submit Appointment Request'}
              </button>
              <p className="mt-2 text-center text-xs text-slate-400">Your request starts as Pending. Pay only after the admin confirms it.</p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ServiceDetailsPage() {
  return <ProtectedRoute><DetailsInner /></ProtectedRoute>;
}
