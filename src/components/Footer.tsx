import Link from 'next/link';
export default function Footer() {
  return (
    <footer className="mt-16 bg-slate-900 text-slate-300">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:grid-cols-2 lg:grid-cols-4 sm:px-6">
        <div>
          <p className="text-xl font-bold text-white">✂️ SalonBook</p>
          <p className="mt-3 text-sm">Book premium salon services online — hair, skin, makeup and spa, all in one place. Easy booking, secure payment, trusted stylists.</p>
          <div className="mt-4 flex gap-3 text-sm">
            <a href="https://facebook.com" target="_blank" rel="noreferrer" aria-label="Facebook" className="rounded-full bg-slate-800 px-3 py-2 hover:bg-rose-600">Facebook</a>
            <a href="https://instagram.com" target="_blank" rel="noreferrer" aria-label="Instagram" className="rounded-full bg-slate-800 px-3 py-2 hover:bg-rose-600">Instagram</a>
            <a href="https://x.com" target="_blank" rel="noreferrer" aria-label="X" className="rounded-full bg-slate-800 px-3 py-2 hover:bg-rose-600">X</a>
          </div>
        </div>
        <div>
          <h3 className="font-semibold text-white">Quick Links</h3>
          <ul className="mt-3 space-y-2 text-sm">
            <li><Link href="/" className="hover:text-white">Home</Link></li>
            <li><Link href="/services" className="hover:text-white">Browse Services</Link></li>
            <li><Link href="/signin" className="hover:text-white">Sign In</Link></li>
            <li><Link href="/signup" className="hover:text-white">Sign Up</Link></li>
            <li><Link href="/dashboard" className="hover:text-white">Dashboard</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="font-semibold text-white">Contact</h3>
          <ul className="mt-3 space-y-2 text-sm">
            <li>📞 +880 1XXX-XXXXXX</li>
            <li>✉️ hello@salonbook.example</li>
            <li>📍 House 12, Road 5, Dhanmondi, Dhaka, Bangladesh</li>
          </ul>
        </div>
        <div>
          <h3 className="font-semibold text-white">Opening Hours</h3>
          <ul className="mt-3 space-y-2 text-sm">
            <li>Mon – Fri: 9:00 AM – 8:00 PM</li>
            <li>Saturday: 10:00 AM – 8:00 PM</li>
            <li>Sunday: 10:00 AM – 6:00 PM</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-slate-800 py-4 text-center text-xs text-slate-400">
        © {new Date().getFullYear()} SalonBook. All rights reserved.
      </div>
    </footer>
  );
}
