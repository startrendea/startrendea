'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { api } from '@/lib/api';

export default function Register() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function submit(e) {
    e.preventDefault(); setErr(''); setLoading(true);
    try {
      const d = await api('/auth/register', { method: 'POST', body: JSON.stringify({ email, password, full_name: fullName }) });
      localStorage.setItem('sr_token', d.access_token);
      localStorage.setItem('sr_role', d.user.role);
      router.push('/portal/dashboard');
    } catch (e) { setErr(e.message); } finally { setLoading(false); }
  }

  return (
    <div className="min-h-screen grid place-items-center p-6">
      <form onSubmit={submit} className="bg-slate-900 border border-slate-800 rounded-2xl p-8 w-full max-w-md space-y-4">
        <Link href="/" className="font-extrabold text-lg flex items-center gap-2 mb-4">
          <span className="w-7 h-7 rounded-lg bg-emerald-500 text-slate-950 grid place-items-center font-black">⚡</span>
          STARTREND
        </Link>
        <h1 className="text-2xl font-bold">Create Customer Account</h1>
        {err && <p className="text-red-400 text-sm bg-red-500/10 border border-red-500/30 p-2 rounded">{err}</p>}
        <input className="w-full bg-slate-950 border border-slate-700 rounded-lg p-3" placeholder="Full Name" value={fullName} onChange={e => setFullName(e.target.value)} />
        <input className="w-full bg-slate-950 border border-slate-700 rounded-lg p-3" placeholder="Email" type="email" value={email} onChange={e => setEmail(e.target.value)} required />
        <input className="w-full bg-slate-950 border border-slate-700 rounded-lg p-3" type="password" placeholder="Password (min 6 chars)" value={password} onChange={e => setPassword(e.target.value)} required minLength={6} />
        <button className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold py-3 rounded-lg" disabled={loading}>{loading ? 'Creating…' : 'Sign Up'}</button>
        <p className="text-sm text-slate-400">Already have an account? <Link href="/portal/login" className="text-emerald-400 underline">Login</Link></p>
      </form>
    </div>
  );
}
