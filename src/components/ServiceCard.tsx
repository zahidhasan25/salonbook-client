import Link from 'next/link';
import Image from 'next/image';
import { Service, fmtMoney } from '@/lib/api';

export function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    pending: 'bg-amber-100 text-amber-800', confirmed: 'bg-emerald-100 text-emerald-800',
    cancelled: 'bg-rose-100 text-rose-800', paid: 'bg-emerald-100 text-emerald-800',
    unpaid: 'bg-amber-100 text-amber-800', failed: 'bg-rose-100 text-rose-800',
    active: 'bg-emerald-100 text-emerald-800', inactive: 'bg-slate-200 text-slate-600',
  };
  return <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${map[status] || 'bg-slate-100 text-slate-700'}`}>{status}</span>;
}

export default function ServiceCard({ service }: { service: Service }) {
  return (
    <article className="flex flex-col overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-rose-100 transition hover:shadow-md">
      <div className="relative h-48 w-full bg-rose-100">
        {service.image ? (
          <Image src={service.image} alt={service.serviceName} fill className="object-cover" sizes="(max-width:768px) 100vw, 33vw" />
        ) : (
          <div className="flex h-full items-center justify-center text-5xl">💇‍♀️</div>
        )}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-semibold text-slate-800">{service.serviceName}</h3>
          <span className="shrink-0 rounded-full bg-rose-50 px-2 py-0.5 text-xs font-medium text-rose-700">{service.category}</span>
        </div>
        <p className="mt-2 line-clamp-2 flex-1 text-sm text-slate-500">{service.description}</p>
        <div className="mt-4 flex items-center justify-between">
          <span className="text-lg font-bold text-rose-700">{fmtMoney(service.price)}</span>
          <span className="text-sm text-slate-500">⏱ {service.duration} min</span>
        </div>
        <Link href={`/services/${service._id}`} className="mt-4 rounded-lg bg-rose-600 px-4 py-2 text-center text-sm font-semibold text-white hover:bg-rose-700">
          View Details
        </Link>
      </div>
    </article>
  );
}
