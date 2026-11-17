// SalonBook API client — fetch wrapper with JWT from localStorage.
export const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
export const TOKEN_KEY = 'salonbook_token';

export function getToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(TOKEN_KEY);
}
export function setToken(t: string | null) {
  if (typeof window === 'undefined') return;
  if (t) localStorage.setItem(TOKEN_KEY, t); else localStorage.removeItem(TOKEN_KEY);
}

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) { super(message); this.status = status; }
}

async function request<T>(path: string, opts: RequestInit = {}): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {};
  if (!(opts.body instanceof FormData)) headers['Content-Type'] = 'application/json';
  if (token) headers['Authorization'] = `Bearer ${token}`;
  const res = await fetch(`${API_URL}${path}`, { ...opts, headers: { ...headers, ...(opts.headers as Record<string,string> || {}) } });
  let data: any = null;
  try { data = await res.json(); } catch { /* empty body */ }
  if (!res.ok) {
    const msg = data?.message || data?.error || `Request failed (${res.status})`;
    throw new ApiError(res.status, msg);
  }
  return data as T;
}

export const api = {
  get: <T,>(p: string) => request<T>(p),
  post: <T,>(p: string, body?: unknown) => request<T>(p, { method: 'POST', body: body === undefined ? undefined : JSON.stringify(body) }),
  patch: <T,>(p: string, body?: unknown) => request<T>(p, { method: 'PATCH', body: body === undefined ? undefined : JSON.stringify(body) }),
  put: <T,>(p: string, body?: unknown) => request<T>(p, { method: 'PUT', body: body === undefined ? undefined : JSON.stringify(body) }),
  del: <T,>(p: string) => request<T>(p, { method: 'DELETE' }),
  postForm: <T,>(p: string, form: FormData) => request<T>(p, { method: 'POST', body: form }),
  putForm: <T,>(p: string, form: FormData) => request<T>(p, { method: 'PUT', body: form }),
};

export const CATEGORIES = [
  'Haircut & Styling','Hair Coloring','Hair Treatment','Facial & Skincare',
  'Makeup','Manicure & Pedicure','Spa & Massage',
] as const;

export const TIME_SLOTS = [
  '09:00 AM','10:00 AM','11:00 AM','12:00 PM','02:00 PM','03:00 PM',
  '04:00 PM','05:00 PM','06:00 PM','07:00 PM',
] as const;

export interface Service {
  _id: string; serviceName: string; category: string; description: string;
  price: number; duration: number; image?: string; status: 'active'|'inactive'; createdAt?: string;
}
export interface Appointment {
  _id: string;
  serviceId: Service | string;
  customerId?: { _id?: string; name?: string; email?: string; image?: string; phone?: string } | string;
  appointmentDate: string; timeSlot: string; message?: string;
  servicePrice: number; paymentStatus: 'unpaid'|'paid';
  status: 'pending'|'confirmed'|'cancelled'; createdAt?: string;
}
export interface User { _id: string; name: string; email: string; image?: string; phone?: string; role: 'customer'|'admin'; isBlocked?: boolean; createdAt?: string; }
export interface Transaction {
  _id: string; appointmentId?: Appointment | string; customerId?: User | string;
  amount: number; currency: string; stripeSessionId?: string; status: 'paid'|'failed'; createdAt?: string;
}
export function serviceOf(a: Appointment): Service | null {
  return a.serviceId && typeof a.serviceId === 'object' ? (a.serviceId as Service) : null;
}
export function customerOf(a: Appointment): { name?: string; email?: string } | null {
  return a.customerId && typeof a.customerId === 'object' ? a.customerId as any : null;
}
export function fmtDate(d?: string) {
  if (!d) return '—';
  try { return new Date(d).toLocaleDateString('en-GB', { day:'numeric', month:'short', year:'numeric' }); } catch { return d; }
}
export function fmtMoney(amount: number, currency = 'USD') {
  const cur = (currency || 'USD').toUpperCase();
  if (cur === 'BDT' || cur === 'TK') return `৳${Number(amount).toLocaleString()}`;
  return `${cur === 'USD' ? '$' : cur + ' '}${Number(amount).toLocaleString()}`;
}
