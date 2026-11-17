'use client';
import Link from 'next/link';
import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';

export default function Navbar() {
  const { user, loading, logout } = useAuth();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState(false);
  const doLogout = () => { logout(); setMenu(false); router.push('/'); };

  return (
    <header className="sticky top-0 z-50 bg-white/95 shadow-sm backdrop-blur">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
        <Link href="/" className="flex items-center gap-2 text-xl font-bold text-rose-700">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-rose-600 text-white">✂️</span>
          SalonBook
        </Link>
        <div className="hidden items-center gap-6 md:flex">
          <Link href="/" className="text-sm font-medium text-slate-700 hover:text-rose-700">Home</Link>
          <Link href="/services" className="text-sm font-medium text-slate-700 hover:text-rose-700">Browse Services</Link>
          {!loading && !user && (
            <>
              <Link href="/signin" className="text-sm font-medium text-slate-700 hover:text-rose-700">Sign In</Link>
              <Link href="/signup" className="rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700">Sign Up</Link>
            </>
          )}
          {!loading && user && (
            <>
              <Link href="/dashboard" className="text-sm font-medium text-slate-700 hover:text-rose-700">Dashboard</Link>
              <div className="relative">
                <button onClick={() => setMenu(!menu)} className="flex items-center gap-2 rounded-full border border-rose-200 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-rose-50">
                  {user.image ? <img src={user.image} alt="" className="h-6 w-6 rounded-full object-cover" /> : <span className="flex h-6 w-6 items-center justify-center rounded-full bg-rose-600 text-xs text-white">{user.name?.[0]?.toUpperCase()}</span>}
                  {user.name}
                  <span>▾</span>
                </button>
                {menu && (
                  <div className="absolute right-0 mt-2 w-48 rounded-xl bg-white py-2 shadow-lg ring-1 ring-slate-200">
                    <div className="px-4 py-2 text-xs text-slate-500">{user.email}<br /><span className="capitalize">{user.role}</span></div>
                    <Link href="/dashboard" onClick={() => setMenu(false)} className="block px-4 py-2 text-sm hover:bg-rose-50">Dashboard</Link>
                    <Link href="/dashboard/profile" onClick={() => setMenu(false)} className="block px-4 py-2 text-sm hover:bg-rose-50">My Profile</Link>
                    <button onClick={doLogout} className="block w-full px-4 py-2 text-left text-sm text-rose-700 hover:bg-rose-50">Logout</button>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
        <button className="rounded-lg p-2 text-slate-700 hover:bg-rose-50 md:hidden" onClick={() => setOpen(!open)} aria-label="Toggle menu">☰</button>
      </nav>
      {open && (
        <div className="border-t px-4 py-3 md:hidden">
          <div className="flex flex-col gap-3 text-sm font-medium">
            <Link href="/" onClick={() => setOpen(false)}>Home</Link>
            <Link href="/services" onClick={() => setOpen(false)}>Browse Services</Link>
            {!user && (<>
              <Link href="/signin" onClick={() => setOpen(false)}>Sign In</Link>
              <Link href="/signup" onClick={() => setOpen(false)}>Sign Up</Link>
            </>)}
            {user && (<>
              <Link href="/dashboard" onClick={() => setOpen(false)}>Dashboard</Link>
              <Link href="/dashboard/profile" onClick={() => setOpen(false)}>My Profile</Link>
              <button onClick={doLogout} className="text-left text-rose-700">Logout</button>
            </>)}
          </div>
        </div>
      )}
    </header>
  );
}
