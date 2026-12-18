export const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api/v1';
export const TG_SUPPORT = process.env.NEXT_PUBLIC_TELEGRAM_SUPPORT || 'STARTRENDSupport';
export const SITE_NAME = process.env.NEXT_PUBLIC_SITE_NAME || 'STARTREND';

export function tgSupportLink(subject = 'Support Request') {
  const msg = `Hi ${SITE_NAME} Support — I need help with: ${subject}`;
  return `https://t.me/${TG_SUPPORT}?text=${encodeURIComponent(msg)}`;
}

export async function api(path, opts = {}) {
  const token = typeof window !== 'undefined' ? localStorage.getItem('sr_token') : '';
  const headers = { ...(opts.headers || {}) };
  if (token) headers.Authorization = `Bearer ${token}`;
  if (!(opts.body instanceof FormData)) headers['Content-Type'] = 'application/json';
  const res = await fetch(API_BASE + path, { ...opts, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = typeof data.detail === 'string' ? data.detail : (data.detail?.[0]?.msg || 'Request failed');
    throw new Error(msg);
  }
  return data;
}
