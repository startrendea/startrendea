'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { api, tgSupportLink, SITE_NAME } from '@/lib/api';
import TgIcon from '@/components/TgIcon';

export default function PortalDashboard() {
  const [apps, setApps] = useState([]);
  const [lics, setLics] = useState([]);
  const [assigning, setAssigning] = useState(null);
  const [form, setForm] = useState({ mt5_account: '', broker_company: '', broker_email: '' });
  const [err, setErr] = useState('');
  const [msg, setMsg] = useState('');
  const router = useRouter();

  async function load() {
    const [a, l] = await Promise.all([
      api('/applications/my').catch(() => []),
      api('/licenses/my').catch(() => []),
    ]);
    setApps(a); setLics(l);
  }
  useEffect(() => { load(); }, []);

  function openAssign(lic) { setAssigning(lic); setForm({ mt5_account: '', broker_company: '', broker_email: '' }); setErr(''); setMsg(''); }

  async function submitAssign(e) {
    e.preventDefault(); setErr(''); setMsg('');
    try {
      await api(`/licenses/${assigning.id}/assign-account`, { method: 'POST', body: JSON.stringify(form) });
      setMsg('Account assigned! The license is now active on this account.');
      setAssigning(null); load();
    } catch (e) { setErr(e.message); }
  }

  function logout() { localStorage.removeItem('sr_token'); router.push('/'); }

  const unbound = lics.filter(l => l.binding_status === 'unbound');
  const bound = lics.filter(l => l.binding_status !== 'unbound');

  return (
    <div className="min-h-screen">
      <header className="border-b border-slate-800 bg-slate-950/90 sticky top-0 z-40 backdrop-blur">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="font-extrabold text-lg flex items-center gap-2">
            <span className="w-7 h-7 rounded-lg bg-emerald-500 text-slate-950 grid place-items-center font-black">⚡</span>
            {SITE_NAME}
          </Link>
          <div className="flex items-center gap-3 text-sm">
            <a href={tgSupportLink('Portal / EA Help')} target="_blank" rel="noopener noreferrer"
               className="bg-sky-500 hover:bg-sky-400 text-white font-semibold px-3 py-1.5 rounded-lg inline-flex items-center gap-1.5">
              <TgIcon size={12} /> Support
            </a>
            <button onClick={logout} className="text-slate-400 hover:text-white border border-slate-700 px-3 py-1.5 rounded-lg">Sign Out</button>
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-6 py-10 space-y-10">
        <h1 className="text-2xl font-bold">Customer Portal</h1>

        {msg && <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 rounded-xl p-3 text-sm">{msg}</div>}

        {unbound.length > 0 && (
          <section>
            <h2 className="text-xl font-bold mb-2 text-amber-400">Unassigned Licenses ({unbound.length})</h2>
            <p className="text-sm text-slate-400 mb-4">You have keys that are not yet assigned to an MT5 account. Click <b>Assign Account</b> on any of them when ready — for paid EAs, binding is instant.</p>
            <div className="space-y-3">
              {unbound.map(l => (
                <div key={l.id} className="bg-slate-900 border border-amber-500/30 rounded-xl p-4 flex justify-between items-start flex-wrap gap-3">
                  <div>
                    <div className="font-bold">{l.product_name} <span className="text-xs text-slate-400">{l.product_code}</span></div>
                    <div className="text-xs text-amber-400 font-semibold">UNBOUND — no MT5 account yet</div>
                    <div className="text-xs text-slate-500 mt-1">License #{l.id} · Status: {l.status}</div>
                  </div>
                  <button onClick={() => openAssign(l)} className="bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold px-4 py-2 rounded-lg text-sm">Assign Account</button>
                </div>
              ))}
            </div>
          </section>
        )}

        {assigning && (
          <div className="fixed inset-0 bg-black/70 grid place-items-center p-4 z-50">
            <form onSubmit={submitAssign} className="bg-slate-900 border border-slate-700 rounded-2xl p-6 max-w-md w-full space-y-3">
              <h3 className="text-lg font-bold">Assign Account to License #{assigning.id}</h3>
              <p className="text-xs text-slate-400">{assigning.product_name} — {assigning.product_code}</p>
              {err && <p className="text-red-400 text-sm">{err}</p>}
              <input className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2.5 text-sm" placeholder="MT5 Account Number"
                     value={form.mt5_account} onChange={e => setForm({ ...form, mt5_account: e.target.value })} required />
              <input className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2.5 text-sm" placeholder="Broker Company (exact MT5 ACCOUNT_COMPANY)"
                     value={form.broker_company} onChange={e => setForm({ ...form, broker_company: e.target.value })} required />
              <input className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2.5 text-sm" type="email" placeholder="Registered Broker Email"
                     value={form.broker_email} onChange={e => setForm({ ...form, broker_email: e.target.value })} required />
              <div className="text-xs text-slate-500">For paid EAs, the account is bound instantly — no admin approval needed. Once bound, activate the EA on this MT5 account.</div>
              <div className="flex gap-2 justify-end pt-2">
                <button type="button" onClick={() => setAssigning(null)} className="px-4 py-2 rounded-lg text-sm text-slate-300 border border-slate-700">Cancel</button>
                <button type="submit" className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold px-4 py-2 rounded-lg text-sm">Bind Account</button>
              </div>
            </form>
          </div>
        )}

        <section>
          <h2 className="text-xl font-bold mb-4">My Applications</h2>
          <div className="space-y-3">
            {apps.map(a => (
              <div key={a.id} className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex justify-between flex-wrap gap-2">
                <div>
                  <div className="font-bold">{a.product_name} <span className="text-xs text-slate-400">({a.mode})</span></div>
                  {a.mode === 'paid' && (
                    <div className="text-sm text-emerald-400">
                      Package: {a.plan_name || `${a.license_quantity} License(s)`} · ${a.plan_price_usd || 0}
                      {' · '}Accounts: {a.accounts.length} submitted
                    </div>
                  )}
                  {a.accounts.length > 0 && (
                    <ul className="text-xs text-slate-400 mt-1 space-y-0.5">
                      {a.accounts.map((ac, i) => (
                        <li key={i}>• {ac.mt5_account} · {ac.broker_company} · {ac.broker_email} <span className="text-slate-500">({ac.status})</span></li>
                      ))}
                    </ul>
                  )}
                </div>
                <span className={`text-xs font-bold px-3 py-1 rounded-full h-fit ${
                  a.status === 'approved' ? 'bg-emerald-500/20 text-emerald-400' :
                  a.status === 'rejected' ? 'bg-red-500/20 text-red-400' : 'bg-amber-500/20 text-amber-400'
                }`}>{a.status.toUpperCase()}</span>
              </div>
            ))}
            {apps.length === 0 && <p className="text-slate-400 text-sm">No applications yet.</p>}
          </div>
        </section>

        <section>
          <h2 className="text-xl font-bold mb-4">My Bound Licenses</h2>
          <div className="space-y-3">
            {bound.map(l => (
              <div key={l.id} className="bg-slate-900 border border-slate-800 rounded-xl p-4">
                <div className="font-bold">{l.product_name} <span className="text-xs text-slate-400">{l.product_code}</span></div>
                <div className="text-sm text-slate-400">Bound MT5: {l.bound_account} · Broker: {l.bound_broker} · Broker Email: {l.bound_broker_email}</div>
                <div className="text-xs text-emerald-400 mt-1">Status: {l.status} · Active accounts: {l.active_count}/{l.account_limit || '∞'}</div>
              </div>
            ))}
            {bound.length === 0 && <p className="text-slate-400 text-sm">No bound licenses yet.</p>}
          </div>
        </section>

        <section className="bg-slate-900/60 border border-slate-800 rounded-xl p-6 text-center">
          <h3 className="font-bold mb-2">Need a new EA?</h3>
          <p className="text-sm text-slate-400 mb-4">Browse available EAs and apply.</p>
          <Link href="/" className="inline-block bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold px-5 py-2.5 rounded-lg text-sm">Browse EAs</Link>
        </section>
      </div>
    </div>
  );
}
