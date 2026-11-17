'use client';
import { Suspense, useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'next/navigation';
import { api, CATEGORIES, Service } from '@/lib/api';
import ServiceCard from '@/components/ServiceCard';
import Loader, { EmptyState } from '@/components/Loader';

function BrowseInner() {
  const params = useSearchParams();
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState(params.get('category') || '');
  const [sort, setSort] = useState('');

  const load = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const q = new URLSearchParams();
      if (search) q.set('search', search);
      if (category) q.set('category', category);
      if (sort) q.set('sort', sort);
      const res = await api.get<{ services: Service[] } | Service[]>(`/services?${q.toString()}`);
      const list = Array.isArray(res) ? res : res.services || [];
      setServices(list.filter((s) => s.status === 'active'));
    } catch (e: any) { setError(e?.message || 'Could not load services.'); }
    finally { setLoading(false); }
  }, [search, category, sort]);

  useEffect(() => { const t = setTimeout(load, 300); return () => clearTimeout(t); }, [load]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-bold text-slate-800">Browse Services</h1>
      <p className="mt-1 text-slate-500">Explore all active salon services. Search, filter by category or sort by price.</p>
      <div className="mt-6 flex flex-col gap-3 md:flex-row">
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search services by name…" className="flex-1 rounded-lg border border-slate-300 px-4 py-2.5 outline-none focus:border-rose-500" />
        <select value={category} onChange={(e) => setCategory(e.target.value)} className="rounded-lg border border-slate-300 px-4 py-2.5">
          <option value="">All Categories</option>
          {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <select value={sort} onChange={(e) => setSort(e.target.value)} className="rounded-lg border border-slate-300 px-4 py-2.5">
          <option value="">Sort: Default</option>
          <option value="price_asc">Price: Low to High</option>
          <option value="price_desc">Price: High to Low</option>
        </select>
      </div>
      {loading ? <Loader label="Fetching services…" /> : error ? <div className="mt-6"><EmptyState title={error} /></div> : services.length === 0 ? (
        <div className="mt-6"><EmptyState title="No services found" hint="Try a different search term or category." /></div>
      ) : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{services.map((s) => <ServiceCard key={s._id} service={s} />)}</div>
      )}
    </div>
  );
}
export default function BrowseServicesPage() {
  return <Suspense fallback={<Loader label="Loading services…" />}><BrowseInner /></Suspense>;
}
