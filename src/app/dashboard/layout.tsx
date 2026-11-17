'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import ProtectedRoute from '@/components/ProtectedRoute';

const CUSTOMER_LINKS = [
  { href: '/dashboard', label: 'Overview' },
  { href: '/dashboard/appointments', label: 'My Appointments' },
  { href: '/dashboard/profile', label: 'My Profile' },
];
const ADMIN_LINKS = [
  { href: '/dashboard', label: 'Overview' },
  { href: '/dashboard/services', label: 'Manage Services' },
  { href: '/dashboard/appointments', label: 'Manage Appointments' },
  { href: '/dashboard/users', label: 'Manage Users' },
  { href: '/dashboard/transactions', label: 'Transactions' },
  { href: '/dashboard/profile', label: 'My Profile' },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const pathname = usePathname();
  const links = user?.role === 'admin' ? ADMIN_LINKS : CUSTOMER_LINKS;
  return (
    <ProtectedRoute>
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="flex flex-col gap-6 lg:flex-row">
          <aside className="shrink-0 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-rose-100 lg:w-64">
            <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
              {user?.image ? <img src={user.image} alt="" className="h-11 w-11 rounded-full object-cover" /> : <span className="flex h-11 w-11 items-center justify-center rounded-full bg-rose-600 text-lg text-white">{user?.name?.[0]?.toUpperCase()}</span>}
              <div className="min-w-0"><p className="truncate font-semibold text-slate-800">{user?.name}</p><p className="text-xs capitalize text-slate-500">{user?.role} · {user?.email}</p></div>
            </div>
            <nav className="mt-4 flex flex-row flex-wrap gap-2 lg:flex-col">
              {links.map((l) => (
                <Link key={l.href} href={l.href} className={`rounded-lg px-3 py-2.5 text-sm font-medium ${pathname === l.href ? 'bg-rose-600 text-white' : 'text-slate-700 hover:bg-rose-50'}`}>{l.label}</Link>
              ))}
            </nav>
          </aside>
          <div className="min-w-0 flex-1">{children}</div>
        </div>
      </div>
    </ProtectedRoute>
  );
}
