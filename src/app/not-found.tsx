import Link from 'next/link';
export default function NotFound() {
  return (
    <div className="mx-auto max-w-lg px-4 py-20 text-center">
      <h1 className="text-5xl font-bold text-rose-700">404</h1>
      <p className="mt-3 text-lg font-semibold text-slate-800">Page not found</p>
      <p className="mt-1 text-slate-500">The page you are looking for does not exist or has been moved.</p>
      <Link href="/" className="mt-6 inline-block rounded-lg bg-rose-600 px-5 py-2.5 font-semibold text-white">Go Home</Link>
    </div>
  );
}
