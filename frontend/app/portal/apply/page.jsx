'use client';
import { Suspense, useEffect, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { api } from '@/lib/api';

function ApplyInner() {
  const params = useSearchParams();
  const router = useRouter();
  const [productId] = useState(params.get('product_id') || '');
  const [mode] = useState(params.get('mode') || 'free');
  const initialPlanId = params.get('plan_id') || '';

  const [plans, setPlans] = useState([]);
  const [selectedPlanId, setSelectedPlanId] = useState(initialPlanId);
  const [accounts, setAccounts] = useState([{ mt5_account: '', broker_company: '', broker_email: '' }]);
  const [txid, setTxid] = useState('');
  const [proof, setProof] = useState(null);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const [loadingPlans, setLoadingPlans] = useState(mode === 'paid');
  const [product, setProduct] = useState(null);

  useEffect(() => {
    if (!productId) return;
    api('/products').then(list => {
      const p = (list || []).find(x => String(x.id) === String(productId));
      if (p) setProduct(p);
    }).catch(() => {});
    if (mode === 'paid') {
      api(`/products/${productId}/plans`).then(list => {
        const active = (list || []).filter(pl => pl.active !== false);
        setPlans(active);
        if (!initialPlanId && active.length === 1) setSelectedPlanId(String(active[0].id));
      }).catch(() => setPlans([])).finally(() => setLoadingPlans(false));
    } else {
      setLoadingPlans(false);
    }
  }, [mode, productId, initialPlanId]);

  const selectedPlan = plans.find(pl => String(pl.id) === String(selectedPlanId));
  const maxAccounts = mode === 'paid' ? (selectedPlan ? selectedPlan.license_quantity : 1) : 1;

  function addAccountRow() {
    if (accounts.length >= maxAccounts) return;
    setAccounts([...accounts, { mt5_account: '', broker_company: '', broker_email: '' }]);
  }
  function removeAccountRow(idx) {
    if (accounts.length === 1) { setAccounts([{ mt5_account: '', broker_company: '', broker_email: '' }]); return; }
    setAccounts(accounts.filter((_, i) => i !== idx));
  }
  function setField(idx, field, val) {
    const next = [...accounts]; next[idx] = { ...next[idx], [field]: val }; setAccounts(next);
  }

  async function submit(e) {
    e.preventDefault(); setErr(''); setMsg('');
    if (mode === 'paid' && !selectedPlan) { setErr('Please select a subscription package.'); return; }
    const cleaned = [];
    for (const a of accounts) {
      const acc = a.mt5_account.trim(), brk = a.broker_company.trim(), em = a.broker_email.trim();
      if (!acc && !brk && !em) continue;
      if (!acc || !brk || !em) { setErr('Each account row must have account number, broker, and broker email.'); return; }
      cleaned.push({ mt5_account: acc, broker_company: brk, broker_email: em });
    }
    if (mode === 'free' && cleaned.length !== 1) { setErr('Free EA applications require exactly 1 account.'); return; }
    if (mode === 'paid' && cleaned.length > maxAccounts) { setErr(`You can add up to ${maxAccounts} accounts for this package.`); return; }
    try {
      const fd = new FormData();
      fd.append('product_id', productId); fd.append('mode', mode);
      if (cleaned.length > 0) fd.append('accounts_json', JSON.stringify(cleaned));
      if (mode === 'paid') {
        fd.append('plan_id', String(selectedPlan.id));
        if (txid) fd.append('payment_txid', txid);
        if (proof) fd.append('payment_proof', proof);
      }
      const res = await api('/applications', { method: 'POST', body: fd });
      const qty = mode === 'paid' && selectedPlan
        ? ` · ${res.accounts_submitted} bound, ${res.accounts_unassigned_now} unbound` : '';
      setMsg(`Application submitted${qty}. Admin will verify and email your license key(s).`);
      setTimeout(() => router.push('/portal/dashboard'), 1800);
    } catch (e) { setErr(e.message); }
  }

  return (
    <div className="min-h-screen py-10 px-4 sm:px-6">
      <div className="max-w-2xl mx-auto">
        <Link href="/portal/dashboard" className="text-sm text-slate-400 hover:text-emerald-400">← Back to portal</Link>
      </div>
      <form onSubmit={submit} className="bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 max-w-2xl mx-auto space-y-5 mt-4">
        <div>
          <h1 className="text-2xl font-bold">Apply for {mode === 'free' ? 'Free EA' : 'Paid EA Package'}</h1>
          {product && <p className="text-sm text-slate-400 mt-1">{product.code} — {product.name}</p>}
        </div>
        {err && <p className="text-red-400 text-sm bg-red-500/10 border border-red-500/30 rounded-lg p-3">{err}</p>}
        {msg && <p className="text-emerald-400 text-sm bg-emerald-500/10 border border-emerald-500/30 rounded-lg p-3">{msg}</p>}

        {mode === 'paid' && (
          <div>
            <label className="block text-sm text-slate-400 mb-2">Select subscription package</label>
            {loadingPlans ? <p className="text-slate-400 text-sm">Loading packages…</p>
             : plans.length === 0 ? <p className="text-amber-400 text-sm">No packages configured for this EA.</p>
             : (
              <div className="space-y-2">
                {plans.map(pl => {
                  const active = String(pl.id) === String(selectedPlanId);
                  return (
                    <button type="button" key={pl.id} onClick={() => setSelectedPlanId(String(pl.id))}
                            className={`w-full text-left border rounded-xl p-3 transition ${active ? 'border-emerald-500 bg-emerald-500/10' : 'border-slate-700 hover:border-emerald-500/50'}`}>
                      <div className="flex justify-between items-center gap-2">
                        <span className="font-bold">{pl.name}</span>
                        <span className="font-extrabold text-emerald-400">${pl.price_usd}</span>
                      </div>
                      <div className="text-xs text-slate-400 mt-1">
                        {pl.license_quantity} MT5 license{pl.license_quantity > 1 ? 's' : ''} · {pl.description || 'Bound to 1 account per key'}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}

        <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-4">
          <div className="flex justify-between items-center mb-2">
            <h2 className="font-bold text-sm uppercase tracking-wide text-slate-300">
              {mode === 'free' ? 'MT5 Account Details' : 'Assign Accounts Now (optional)'}
            </h2>
            {mode === 'paid' && selectedPlan && (
              <span className="text-xs text-slate-400">{accounts.filter(a => a.mt5_account).length} of {maxAccounts} added</span>
            )}
          </div>
          {mode === 'paid' && selectedPlan && (
            <p className="text-xs text-slate-400 mb-3">
              You have <b className="text-emerald-400">{selectedPlan.license_quantity}</b> license{selectedPlan.license_quantity > 1 ? 's' : ''} in this package.
              Add as many accounts as you have ready now — remaining keys will be issued <b>unassigned</b> and you can assign them later in your portal.
            </p>
          )}
          {accounts.map((a, idx) => (
            <div key={idx} className="grid sm:grid-cols-12 gap-2 mb-2 items-start">
              <input className="sm:col-span-4 bg-slate-950 border border-slate-700 rounded-lg p-2.5 text-sm" placeholder="MT5 Account Number"
                     value={a.mt5_account} onChange={e => setField(idx, 'mt5_account', e.target.value)} />
              <input className="sm:col-span-4 bg-slate-950 border border-slate-700 rounded-lg p-2.5 text-sm" placeholder="Broker Company (exact MT5 ACCOUNT_COMPANY)"
                     value={a.broker_company} onChange={e => setField(idx, 'broker_company', e.target.value)} />
              <input className="sm:col-span-3 bg-slate-950 border border-slate-700 rounded-lg p-2.5 text-sm" type="email" placeholder="Broker Email"
                     value={a.broker_email} onChange={e => setField(idx, 'broker_email', e.target.value)} />
              <button type="button" onClick={() => removeAccountRow(idx)}
                      className="sm:col-span-1 bg-red-500/10 text-red-400 border border-red-500/30 rounded-lg p-2 text-xs font-bold">✕</button>
            </div>
          ))}
          {mode === 'paid' && (
            <button type="button" onClick={addAccountRow} disabled={accounts.length >= maxAccounts}
                    className={`mt-1 text-sm font-semibold px-3 py-1.5 rounded-lg border ${accounts.length >= maxAccounts ? 'border-slate-800 text-slate-500 cursor-not-allowed' : 'border-emerald-500/50 text-emerald-400 hover:bg-emerald-500/10'}`}>
              + Add another account {accounts.length >= maxAccounts ? `(max ${maxAccounts})` : ''}
            </button>
          )}
        </div>

        {mode === 'paid' && (
          <div className="space-y-3">
            <input className="w-full bg-slate-950 border border-slate-700 rounded-lg p-3" placeholder="USDT / Payment TXID (optional)"
                   value={txid} onChange={e => setTxid(e.target.value)} />
            <label className="block text-sm text-slate-400">Upload Payment Screenshot (required)</label>
            <input type="file" accept="image/*,.pdf" onChange={e => setProof(e.target.files[0])} required className="w-full text-sm" />
            {selectedPlan && (
              <div className="text-xs text-slate-400 bg-slate-950 border border-slate-800 rounded-lg p-3">
                Selected: <b className="text-slate-200">{selectedPlan.name}</b> — ${selectedPlan.price_usd} · will issue{' '}
                <b className="text-emerald-400">{selectedPlan.license_quantity}</b> key{selectedPlan.license_quantity > 1 ? 's' : ''}.
                Any accounts you add now will be bound immediately after approval; the rest will be unbound.
              </div>
            )}
          </div>
        )}

        <button className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold py-3 rounded-lg">Submit Application</button>
      </form>
    </div>
  );
}

export default function ApplyPage() {
  return (
    <Suspense fallback={<div className="min-h-screen grid place-items-center text-slate-400">Loading…</div>}>
      <ApplyInner />
    </Suspense>
  );
}
