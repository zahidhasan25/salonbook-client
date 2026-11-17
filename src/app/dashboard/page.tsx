'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { api, Appointment, fmtMoney } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import Loader from '@/components/Loader';

function Stat({ label, value }: { label: string; value: number | string }) {
  return <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-rose-100"><p className="text-sm text-slate-500">{label}</p><p className="mt-1 text-3xl font-bold text-rose-700">{value}</p></div>;
}

export default function DashboardOverviewPage() {
  const { user } = useAuth();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        if (user?.role === 'admin') {
          const [users, services, appts, txns] = await Promise.all([
            api.get<any>('/users').catch(() => ({ users: [] })),
            api.get<any>('/services').catch(() => ({ services: [] })),
            api.get<any>('/appointments').catch(() => ({ appointments: [] })),
            api.get<any>('/transactions').catch(() => ({ transactions: [] })),
          ]);
          const apptList: Appointment[] = appts.appointments || appts || [];
          const txnList = txns.transactions || txns || [];
          setData({
            customers: (users.users || users || []).filter((u: any) => u.role !== 'admin').length,
            activeServices: (services.services || services || []).filter((s: any) => s.status === 'active').length,
            totalAppts: apptList.length,
            pending: apptList.filter((a) => a.status === 'pending').length,
            confirmed: apptList.filter((a) => a.status === 'confirmed').length,
            paid: txnList.filter((t: any) => t.status === 'paid').length,
            revenue: txnList.filter((t: any) => t.status === 'paid').reduce((s: number, t: any) => s + Number(t.amount || 0), 0),
          });
        } else {
          const res = await api.get<any>('/appointments/mine');
          const list: Appointment[] = res.appointments || res || [];
          setData({
            total: list.length,
            pending: list.filter((a) => a.status === 'pending').length,
            confirmed: list.filter((a) => a.status === 'confirmed').length,
            cancelled: list.filter((a) => a.status === 'cancelled').length,
          });
        }
      } catch (e: any) { setError(e?.message || 'Could not load dashboard data.'); }
      finally { setLoading(false); }
    };
    if (user) load();
  }, [user]);

  if (loading) return <Loader label="Loading dashboard data…" />;
  if (error) return <p className="rounded-xl bg-rose-50 p-4 text-sm text-rose-700">{error}</p>;
  if (!data) return null;

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-800">Welcome back, {user?.name} 👋</h1>
      <p className="mt-1 text-sm text-slate-500">{user?.role === 'admin' ? 'Admin overview — customers, services, appointments and payments at a glance.' : 'Your appointment overview — requests, confirmations and payments.'}</p>
      {user?.role === 'admin' ? (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Stat label="Total Registered Customers" value={data.customers} />
          <Stat label="Total Active Services" value={data.activeServices} />
          <Stat label="Total Appointment Requests" value={data.totalAppts} />
          <Stat label="Pending Appointments" value={data.pending} />
          <Stat label="Confirmed Appointments" value={data.confirmed} />
          <Stat label="Total Successful Payments" value={data.paid} />
          <div className="rounded-2xl bg-rose-600 p-5 text-white"><p className="text-sm text-rose-100">Revenue (successful payments)</p><p className="mt-1 text-3xl font-bold">{fmtMoney(data.revenue)}</p></div>
        </div>
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Stat label="Total Appointment Requests" value={data.total} />
          <Stat label="Pending Appointments" value={data.pending} />
          <Stat label="Confirmed Appointments" value={data.confirmed} />
          <Stat label="Cancelled Appointments" value={data.cancelled} />
        </div>
      )}
      <div className="mt-8 flex flex-wrap gap-3">
        {user?.role === 'admin' ? (
          <><Link href="/dashboard/appointments" className="rounded-lg bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white">Review Appointments</Link>
          <Link href="/dashboard/services" className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold">Manage Services</Link></>
        ) : (
          <><Link href="/services" className="rounded-lg bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white">Book a Service</Link>
          <Link href="/dashboard/appointments" className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold">My Appointments</Link></>
        )}
      </div>
    </div>
  );
}
