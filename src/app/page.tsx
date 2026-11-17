'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { api, CATEGORIES, Service } from '@/lib/api';
import ServiceCard from '@/components/ServiceCard';
import Loader, { EmptyState } from '@/components/Loader';

export default function HomePage() {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get<{ services: Service[] } | Service[]>('/services?sort=price_asc')
      .then((res) => {
        const list = Array.isArray(res) ? res : res.services || [];
        setServices(list.filter((s) => s.status === 'active').slice(0, 6));
      })
      .catch(() => setError('Could not load featured services. Please try again later.'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      {/* Banner */}
      <section className="relative overflow-hidden bg-rose-900 text-white">
        <img src="https://images.unsplash.com/photo-1560066984-138dadb4c035?w=1600&q=80&auto=format&fit=crop" alt="Salon interior" className="absolute inset-0 h-full w-full object-cover opacity-40" />
        <div className="relative mx-auto max-w-7xl px-4 py-24 sm:px-6 sm:py-32">
          <h1 className="max-w-2xl text-4xl font-bold leading-tight sm:text-5xl">Look Good, Feel Amazing — Book Your Salon Appointment Online</h1>
          <p className="mt-4 max-w-xl text-lg text-rose-100">Haircuts, colouring, facials, makeup and spa — browse services, pick a time slot and pay securely. No queues, no phone calls.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/services" className="rounded-lg bg-white px-6 py-3 font-semibold text-rose-700 hover:bg-rose-50">Explore Salon Services</Link>
            <Link href="/signup" className="rounded-lg border border-white/60 px-6 py-3 font-semibold text-white hover:bg-white/10">Create an Account</Link>
          </div>
        </div>
      </section>

      {/* Featured services */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="flex items-end justify-between">
          <div><h2 className="text-2xl font-bold text-slate-800">Featured Salon Services</h2><p className="mt-1 text-sm text-slate-500">Hand-picked services from our salon, updated live from the database.</p></div>
          <Link href="/services" className="hidden text-sm font-semibold text-rose-700 hover:underline sm:block">View all →</Link>
        </div>
        {loading ? <Loader label="Loading featured services…" /> : error ? <div className="mt-6"><EmptyState title={error} hint="The rest of the site still works — please check back shortly." /></div> : services.length === 0 ? <div className="mt-6"><EmptyState title="No featured services yet" hint="The admin has not added any active services." /></div> : (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{services.map((s) => <ServiceCard key={s._id} service={s} />)}</div>
        )}
      </section>

      {/* Categories */}
      <section className="bg-white py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <h2 className="text-2xl font-bold text-slate-800">Salon Service Categories</h2>
          <p className="mt-1 text-sm text-slate-500">Tap a category to explore matching services.</p>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {CATEGORIES.map((c) => (
              <Link key={c} href={`/services?category=${encodeURIComponent(c)}`} className="rounded-2xl bg-rose-50 p-5 ring-1 ring-rose-100 transition hover:bg-rose-100">
                <p className="font-semibold text-slate-800">{c}</p>
                <p className="mt-1 text-sm text-rose-700">Explore services →</p>
              </Link>
            ))}
            <Link href="/services" className="rounded-2xl bg-slate-900 p-5 text-white transition hover:bg-slate-800">
              <p className="font-semibold">All Services</p><p className="mt-1 text-sm text-slate-300">Browse everything →</p>
            </Link>
          </div>
        </div>
      </section>

      {/* Extra: Why choose us + hours */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <h2 className="text-2xl font-bold text-slate-800">Why Choose SalonBook?</h2>
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {[
            ['💇‍♀️', 'Expert Stylists', 'Certified, experienced stylists for hair, skin and makeup — reviewed by real customers.'],
            ['📅', 'Easy Online Booking', 'Pick a service, date and time slot in under a minute. Change or cancel pending bookings anytime.'],
            ['🔒', 'Secure Stripe Payments', 'Pay only after your appointment is confirmed, through secure Stripe Checkout.'],
          ].map(([icon, title, text]) => (
            <div key={title} className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-rose-100">
              <p className="text-3xl">{icon}</p><h3 className="mt-3 font-semibold">{title}</h3><p className="mt-1 text-sm text-slate-500">{text}</p>
            </div>
          ))}
        </div>
        <div className="mt-8 rounded-2xl bg-rose-600 p-6 text-white sm:flex sm:items-center sm:justify-between">
          <div><p className="text-lg font-semibold">Open today — walk in or book ahead</p><p className="text-sm text-rose-100">Mon–Fri 9 AM–8 PM · Sat 10 AM–8 PM · Sun 10 AM–6 PM · Dhanmondi, Dhaka</p></div>
          <Link href="/services" className="mt-4 inline-block rounded-lg bg-white px-5 py-2.5 font-semibold text-rose-700 sm:mt-0">Book Now</Link>
        </div>
      </section>
    </div>
  );
}
