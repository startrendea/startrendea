'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { api, API_BASE } from '@/lib/api';

const FILE_BASE = API_BASE.replace(/\/api\/v1\/?$/, '');

function statusBadge(s) {
  if (s === 'approved') return 'bg-emerald-500/20 text-emerald-400';
  if (s === 'rejected') return 'bg-red-500/20 text-red-400';
  return 'bg-amber-500/20 text-amber-400';
}

export default function AdminDashboard() {
  const [tab, setTab] = useState('applications');
  const [apps, setApps] = useState([]);
  const [portals, setPortals] = useState([]);
  const [lics, setLics] = useState([]);
  const [products, setProducts] = useState([]);
  const [allPlans, setAllPlans] = useState([]);
  const [audit, setAudit] = useState([]);
  const [issued, setIssued] = useState([]);
  const [toast, setToast] = useState('');
  const [notes, setNotes] = useState({});
  const [portalForm, setPortalForm] = useState({ broker_name: '', portal_url: '', portal_notes: '' });
  const [portalEdits, setPortalEdits] = useState({});
  const [planForm, setPlanForm] = useState({ product_id: '', name: '', license_quantity: 1, price_usd: 0, description: '' });
  const [planEdits, setPlanEdits] = useState({});
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  function showToast(m) { setToast(m); setTimeout(() => setToast(''), 3000); }

  async function load() {
    setLoading(true);
    const [a, p, l, pr, pl, au] = await Promise.all([
      api('/applications/admin/list').catch(() => []),
      api('/admin/broker-portals').catch(() => []),
      api('/licenses/admin/list').catch(() => []),
      api('/products').catch(() => []),
      api('/admin/plans').catch(() => []),
      api('/admin/audit').catch(() => []),
    ]);
    setApps(a); setPortals(p); setLics(l); setProducts(pr); setAllPlans(pl); setAudit(au);
    setLoading(false);
  }
  useEffect(() => {
    if (typeof window !== 'undefined' && !localStorage.getItem('sr_token')) { router.push('/admin/login'); return; }
    load();
  }, [router]);

  function findPortal(brokerName) {
    if (!brokerName) return null;
    const norm = brokerName.trim().toLowerCase();
    return portals.find(p => (p.broker_name || '').trim().toLowerCase() === norm) || null;
  }
  function copy(text) { if (navigator.clipboard) navigator.clipboard.writeText(text); showToast('Copied: ' + text); }
  async function markVerified(id) { try { await api(`/applications/${id}/verify`, { method: 'POST', body: JSON.stringify({ note: notes[id] || '' }) }); showToast('Verified'); load(); } catch (e) { alert(e.message); } }
  async function unverify(id) { try { await api(`/applications/${id}/unverify`, { method: 'POST' }); load(); } catch (e) { alert(e.message); } }
  async function approve(id) {
    try {
      const res = await api(`/admin/applications/${id}/approve`, { method: 'POST' });
      setIssued(res.keys_detail || res.keys_shown_once || []);
      showToast(`Issued ${res.issued_count} key(s) — ${res.bound_count} bound, ${res.unbound_count} unbound`);
      load();
    } catch (e) { alert(e.message); }
  }
  async function reject(id) { const note = prompt('Rejection reason:') || 'Rejected'; try { await api(`/applications/${id}/reject`, { method: 'POST', body: JSON.stringify({ note }) }); load(); } catch (e) { alert(e.message); } }

  async function addPortal(e) {
    e.preventDefault(); if (!portalForm.broker_name.trim()) return;
    try { await api('/admin/broker-portals', { method: 'POST', body: JSON.stringify(portalForm) }); setPortalForm({ broker_name: '', portal_url: '', portal_notes: '' }); showToast('Added'); load(); } catch (e) { alert(e.message); }
  }
  async function savePortal(id) { const p = portalEdits[id]; if (!p) return; try { await api(`/admin/broker-portals/${id}`, { method: 'PATCH', body: JSON.stringify(p) }); showToast('Saved'); load(); } catch (e) { alert(e.message); } }
  async function deletePortal(id) { if (!confirm('Delete this broker portal?')) return; try { await api(`/admin/broker-portals/${id}`, { method: 'DELETE' }); load(); } catch (e) { alert(e.message); } }

  async function addPlan(e) {
    e.preventDefault(); if (!planForm.product_id || !planForm.name.trim()) return;
    try {
      await api('/admin/plans', { method: 'POST', body: JSON.stringify({
        product_id: Number(planForm.product_id), name: planForm.name.trim(),
        license_quantity: Number(planForm.license_quantity) || 1,
        price_usd: Number(planForm.price_usd) || 0, description: planForm.description || '', active: true,
      })});
      setPlanForm({ product_id: planForm.product_id, name: '', license_quantity: 1, price_usd: 0, description: '' });
      showToast('Package added'); load();
    } catch (e) { alert(e.message); }
  }
  async function savePlan(id) {
    const p = planEdits[id]; if (!p) return;
    try {
      await api(`/admin/plans/${id}`, { method: 'PATCH', body: JSON.stringify({
        name: p.name, license_quantity: Number(p.license_quantity) || 1,
        price_usd: Number(p.price_usd) || 0, description: p.description || '', active: p.active !== false,
      })});
      showToast('Saved'); load();
    } catch (e) { alert(e.message); }
  }
  async function deletePlan(id) { if (!confirm('Delete package?')) return; try { await api(`/admin/plans/${id}`, { method: 'DELETE' }); load(); } catch (e) { alert(e.message); } }

  async function suspendLicense(id) { try { await api(`/licenses/${id}/suspend`, { method: 'POST' }); showToast('Suspended'); load(); } catch (e) { alert(e.message); } }
  async function revokeLicense(id) { if (!confirm('Revoke this license?')) return; try { await api(`/licenses/${id}/revoke`, { method: 'POST' }); showToast('Revoked'); load(); } catch (e) { alert(e.message); } }

  const pendingCount = apps.filter(a => a.status === 'pending').length;
  const productById = (id) => products.find(p => p.id === id);

  return (
    <div className="min-h-screen">
      <header className="border-b border-slate-800 bg-slate-950/90 sticky top-0 z-40 backdrop-blur">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="font-extrabold text-lg flex items-center gap-2">
            <span className="w-7 h-7 rounded-lg bg-emerald-500 text-slate-950 grid place-items-center font-black">⚡</span>
            STARTREND Admin
          </Link>
          <button onClick={() => { localStorage.removeItem('sr_token'); router.push('/admin/login'); }}
                  className="text-sm text-slate-400 hover:text-white border border-slate-700 px-3 py-1.5 rounded-lg">Sign Out</button>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {issued.length > 0 && (
          <div className="bg-amber-500/10 border border-amber-500/40 rounded-2xl p-5 mb-6">
            <h2 className="font-bold text-amber-400 mb-2">Keys Issued — shown once (also emailed to customer)</h2>
            <ul className="text-sm space-y-2">
              {issued.map((k, i) => (
                <li key={i} className="flex items-center gap-3 flex-wrap">
                  <span className="font-mono">{k.key || k}</span>
                  {k.binding_status === 'bound_active' ? (
                    <span className="bg-emerald-500/20 text-emerald-400 text-xs font-bold px-2 py-0.5 rounded">BOUND · {k.bound_account} · {k.bound_broker}</span>
                  ) : k.binding_status === 'unbound' ? (
                    <span className="bg-amber-500/20 text-amber-400 text-xs font-bold px-2 py-0.5 rounded">UNBOUND</span>
                  ) : null}
                </li>
              ))}
            </ul>
            <button onClick={() => setIssued([])} className="mt-3 text-xs text-slate-400 underline">Dismiss</button>
          </div>
        )}

        <div className="flex gap-2 flex-wrap mb-6">
          {[
            ['applications', `Applications ${pendingCount > 0 ? `(${pendingCount} pending)` : ''}`],
            ['plans', `Subscription Packages (${allPlans.length})`],
            ['portals', `Broker Portals (${portals.length})`],
            ['licenses', `Issued Licenses (${lics.length})`],
            ['audit', `Audit Log (${audit.length})`],
          ].map(([k, label]) => (
            <button key={k} onClick={() => setTab(k)}
                    className={`px-4 py-2 rounded-lg text-sm font-semibold border ${tab === k ? 'bg-emerald-500 text-slate-950 border-emerald-500' : 'bg-slate-900 text-slate-300 border-slate-800 hover:border-emerald-500/50'}`}>
              {label}
            </button>
          ))}
        </div>

        {loading && <p className="text-slate-400">Loading…</p>}

        {tab === 'applications' && !loading && (
          <div className="space-y-5">
            {apps.length === 0 && <p className="text-slate-400">No applications yet.</p>}
            {apps.map(a => {
              const verified = !!a.verification_checked;
              const qty = a.mode === 'paid' ? (a.license_quantity || 1) : 1;
              const submitted = a.accounts || [];
              const acctsCount = submitted.length;
              const unassignedCount = a.mode === 'paid' ? Math.max(0, qty - acctsCount) : 0;
              const primaryPortal = findPortal(a.broker_company || (submitted[0]?.broker_company));
              return (
                <div key={a.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
                  <div className="flex justify-between items-start flex-wrap gap-3">
                    <div>
                      <div className="font-bold text-lg">{a.product_name} <span className="text-xs text-slate-400">({a.product_code})</span></div>
                      <div className="text-sm text-slate-400">
                        User: {a.user_email} · Mode:{' '}
                        <span className={a.mode === 'free' ? 'text-amber-400 font-semibold' : 'text-emerald-400 font-semibold'}>{a.mode.toUpperCase()}</span>
                        {a.mode === 'paid' && (
                          <> · Package: <span className="text-emerald-300 font-semibold">{a.plan_name || `${qty} License(s)`}</span> · ${a.plan_price_usd || 0}</>
                        )}
                      </div>
                    </div>
                    <span className={`text-xs font-bold px-3 py-1 rounded-full ${statusBadge(a.status)}`}>{a.status.toUpperCase()}</span>
                  </div>

                  {a.mode === 'paid' && (
                    <div className="bg-slate-950 border border-slate-800 rounded-lg p-3 text-sm">
                      <div className="flex flex-wrap gap-3 items-center">
                        <span>Total keys: <b className="text-emerald-400">{qty}</b></span>
                        <span>Accounts now: <b className="text-sky-400">{acctsCount}</b></span>
                        <span>Will be unbound: <b className="text-amber-400">{unassignedCount}</b></span>
                        <span>TXID: <span className="font-mono">{a.payment_txid || '—'}</span></span>
                        {a.payment_proof_path && (
                          <a href={`${FILE_BASE}${a.payment_proof_path}`} target="_blank" rel="noopener noreferrer" className="text-sky-400 underline">Open payment screenshot ↗</a>
                        )}
                      </div>
                    </div>
                  )}

                  {acctsCount > 0 && (
                    <div>
                      <div className="text-xs uppercase text-slate-500 mb-2">{a.mode === 'paid' ? `Accounts submitted (${acctsCount})` : 'Account'}</div>
                      <div className="space-y-2">
                        {submitted.map((ac, i) => {
                          const portal = findPortal(ac.broker_company);
                          return (
                            <div key={ac.id || i} className="bg-slate-950 border border-slate-800 rounded-lg p-3">
                              <div className="grid sm:grid-cols-3 gap-2 text-sm">
                                <div>
                                  <div className="text-[11px] text-slate-500">MT5 Account</div>
                                  <div className="font-mono font-bold break-all">{ac.mt5_account}<button onClick={() => copy(ac.mt5_account)} className="ml-1 text-xs text-sky-400">Copy</button></div>
                                </div>
                                <div>
                                  <div className="text-[11px] text-slate-500">Broker</div>
                                  <div className="font-semibold break-all">{ac.broker_company}</div>
                                </div>
                                <div>
                                  <div className="text-[11px] text-slate-500">Broker Email</div>
                                  <div className="font-mono text-xs break-all">{ac.broker_email}<button onClick={() => copy(ac.broker_email)} className="ml-1 text-sky-400">Copy</button></div>
                                </div>
                              </div>
                              {a.mode === 'free' && a.status === 'pending' && portal && portal.portal_url && (
                                <div className="mt-2">
                                  <a href={portal.portal_url} target="_blank" rel="noopener noreferrer"
                                     className="bg-sky-500 hover:bg-sky-400 text-white font-semibold px-3 py-1.5 rounded-lg text-xs">Open {portal.broker_name} Partner Portal ↗</a>
                                </div>
                              )}
                              {a.mode === 'free' && a.status === 'pending' && (!portal || !portal.portal_url) && (
                                <div className="mt-2 text-xs text-slate-500">No partner portal configured for “{ac.broker_company}”. Add it in Broker Portals tab.</div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {a.mode === 'free' && acctsCount === 0 && <div className="text-xs text-red-400">⚠ No account submitted for this free application.</div>}

                  {a.status === 'pending' && (
                    <div className={`rounded-xl p-4 border ${verified ? 'bg-emerald-500/5 border-emerald-500/30' : 'bg-amber-500/5 border-amber-500/30'}`}>
                      <div className="font-bold mb-2">{a.mode === 'free' ? 'Verification: Broker IB report check' : 'Verification: Payment screenshot check'}</div>
                      {a.mode === 'free' && (
                        <ol className="text-sm text-slate-300 space-y-1 mb-3 list-decimal list-inside">
                          <li>Open broker partner portal and search each account / broker email above.</li>
                          <li>Confirm all submitted accounts exist under your IB and are fully verified.</li>
                          <li>Return here and mark as verified.</li>
                        </ol>
                      )}
                      {a.mode === 'paid' && (
                        <p className="text-sm text-slate-300 mb-3">
                          Open the payment screenshot, confirm the amount matches <b>{a.plan_name}</b> (${a.plan_price_usd || 0}),
                          then mark as verified. Approval will issue <b>{qty}</b> key{qty > 1 ? 's' : ''} —
                          <b className="text-sky-400">{acctsCount}</b> bound to submitted accounts and <b className="text-amber-400">{unassignedCount}</b> unbound.
                        </p>
                      )}
                      <div className="flex flex-wrap gap-2 mb-3">
                        {a.mode === 'paid' && a.payment_proof_path && (
                          <a href={`${FILE_BASE}${a.payment_proof_path}`} target="_blank" rel="noopener noreferrer"
                             className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold px-4 py-2 rounded-lg text-sm">Open Payment Proof ↗</a>
                        )}
                        {a.mode === 'free' && primaryPortal && primaryPortal.portal_url && (
                          <a href={primaryPortal.portal_url} target="_blank" rel="noopener noreferrer"
                             className="bg-sky-500 hover:bg-sky-400 text-white font-semibold px-4 py-2 rounded-lg text-sm">Open {primaryPortal.broker_name} Partner Portal ↗</a>
                        )}
                      </div>
                      {!verified ? (
                        <div className="space-y-2">
                          <input className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-sm" placeholder="Verification note (optional)"
                                 value={notes[a.id] || ''} onChange={e => setNotes({ ...notes, [a.id]: e.target.value })} />
                          <button onClick={() => markVerified(a.id)} className="bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold px-4 py-2 rounded-lg text-sm">✓ Mark as Verified</button>
                        </div>
                      ) : (
                        <div className="text-sm text-emerald-400">
                          ✓ Verified {a.verification_checked_at ? new Date(a.verification_checked_at).toLocaleString() : ''}
                          {a.verification_note ? <span className="text-slate-400"> — {a.verification_note}</span> : null}
                          <button onClick={() => unverify(a.id)} className="ml-3 text-xs text-slate-400 underline">Undo</button>
                        </div>
                      )}
                    </div>
                  )}

                  {a.status === 'pending' && (
                    <div className="flex flex-wrap gap-2">
                      <button onClick={() => approve(a.id)} disabled={!verified}
                              title={!verified ? 'Mark as verified first' : ''}
                              className={`font-bold px-4 py-2 rounded-lg text-sm ${verified ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950' : 'bg-slate-800 text-slate-500 cursor-not-allowed'}`}>
                        Approve &amp; Issue {qty > 1 ? `${qty} Keys` : 'Key'}{unassignedCount > 0 ? ` (${unassignedCount} unbound)` : ''}
                      </button>
                      <button onClick={() => reject(a.id)} className="bg-red-500/20 text-red-400 border border-red-500/40 px-4 py-2 rounded-lg text-sm">Reject</button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {tab === 'plans' && (
          <div className="space-y-5">
            <form onSubmit={addPlan} className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3">
              <h2 className="font-bold">Add Subscription Package</h2>
              <div className="grid sm:grid-cols-5 gap-2">
                <select className="bg-slate-950 border border-slate-700 rounded-lg p-2 text-sm" value={planForm.product_id}
                        onChange={e => setPlanForm({ ...planForm, product_id: e.target.value })} required>
                  <option value="">Select EA…</option>
                  {products.filter(p => p.license_mode !== 'free_ib').map(p => (<option key={p.id} value={p.id}>{p.code} — {p.name}</option>))}
                </select>
                <input className="bg-slate-950 border border-slate-700 rounded-lg p-2 text-sm" placeholder="Package name (e.g. 3 Licenses)"
                       value={planForm.name} onChange={e => setPlanForm({ ...planForm, name: e.target.value })} required />
                <input type="number" min="1" className="bg-slate-950 border border-slate-700 rounded-lg p-2 text-sm" placeholder="License qty"
                       value={planForm.license_quantity} onChange={e => setPlanForm({ ...planForm, license_quantity: e.target.value })} />
                <input type="number" step="0.01" min="0" className="bg-slate-950 border border-slate-700 rounded-lg p-2 text-sm" placeholder="Price USD"
                       value={planForm.price_usd} onChange={e => setPlanForm({ ...planForm, price_usd: e.target.value })} />
                <button className="bg-emerald-500 text-slate-950 font-bold px-4 rounded-lg text-sm">+ Add</button>
              </div>
              <input className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-sm" placeholder="Description (optional)"
                     value={planForm.description} onChange={e => setPlanForm({ ...planForm, description: e.target.value })} />
            </form>

            <div className="space-y-3">
              {allPlans.map(pl => {
                const prod = productById(pl.product_id);
                const e = planEdits[pl.id] || { name: pl.name, license_quantity: pl.license_quantity, price_usd: pl.price_usd, description: pl.description || '', active: pl.active !== false };
                const setE = (f, v) => setPlanEdits({ ...planEdits, [pl.id]: { ...e, [f]: v } });
                return (
                  <div key={pl.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-2">
                    <div className="text-xs text-slate-400">{prod ? `${prod.code} — ${prod.name}` : `Product #${pl.product_id}`}</div>
                    <div className="grid sm:grid-cols-5 gap-2 items-center">
                      <input className="bg-slate-950 border border-slate-700 rounded-lg p-2 text-sm" value={e.name} onChange={ev => setE('name', ev.target.value)} />
                      <input type="number" min="1" className="bg-slate-950 border border-slate-700 rounded-lg p-2 text-sm" value={e.license_quantity} onChange={ev => setE('license_quantity', ev.target.value)} />
                      <input type="number" step="0.01" min="0" className="bg-slate-950 border border-slate-700 rounded-lg p-2 text-sm" value={e.price_usd} onChange={ev => setE('price_usd', ev.target.value)} />
                      <input className="bg-slate-950 border border-slate-700 rounded-lg p-2 text-sm sm:col-span-2" placeholder="Description" value={e.description} onChange={ev => setE('description', ev.target.value)} />
                    </div>
                    <div className="flex gap-2 justify-end items-center">
                      <label className="text-xs text-slate-400 flex items-center gap-1 mr-auto">
                        <input type="checkbox" checked={e.active !== false} onChange={ev => setE('active', ev.target.checked)} /> Active
                      </label>
                      <button onClick={() => savePlan(pl.id)} className="bg-emerald-500 text-slate-950 font-bold px-3 py-1.5 rounded-lg text-xs">Save</button>
                      <button onClick={() => deletePlan(pl.id)} className="bg-red-500/20 text-red-400 border border-red-500/40 px-3 py-1.5 rounded-lg text-xs">Delete</button>
                    </div>
                  </div>
                );
              })}
              {allPlans.length === 0 && <p className="text-slate-400 text-sm">No packages yet.</p>}
            </div>
          </div>
        )}

        {tab === 'portals' && (
          <div className="space-y-5">
            <form onSubmit={addPortal} className="bg-slate-900 border border-slate-800 rounded-2xl p-5 grid sm:grid-cols-3 gap-3">
              <input className="bg-slate-950 border border-slate-700 rounded-lg p-2.5 text-sm" placeholder="Broker name (exact, e.g. VT Markets)"
                     value={portalForm.broker_name} onChange={e => setPortalForm({ ...portalForm, broker_name: e.target.value })} required />
              <input className="bg-slate-950 border border-slate-700 rounded-lg p-2.5 text-sm" placeholder="Broker partner portal URL"
                     value={portalForm.portal_url} onChange={e => setPortalForm({ ...portalForm, portal_url: e.target.value })} />
              <div className="flex gap-2">
                <input className="flex-1 bg-slate-950 border border-slate-700 rounded-lg p-2.5 text-sm" placeholder="Note (optional)"
                       value={portalForm.portal_notes} onChange={e => setPortalForm({ ...portalForm, portal_notes: e.target.value })} />
                <button className="bg-emerald-500 text-slate-950 font-bold px-4 rounded-lg text-sm">+ Add</button>
              </div>
            </form>

            <div className="space-y-3">
              {portals.map(p => {
                const e = portalEdits[p.id] || { broker_name: p.broker_name, portal_url: p.portal_url || '', portal_notes: p.portal_notes || '' };
                const setE = (f, v) => setPortalEdits({ ...portalEdits, [p.id]: { ...e, [f]: v } });
                return (
                  <div key={p.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-4 grid sm:grid-cols-4 gap-2 items-center">
                    <input className="bg-slate-950 border border-slate-700 rounded-lg p-2 text-sm" value={e.broker_name} onChange={ev => setE('broker_name', ev.target.value)} />
                    <input className="bg-slate-950 border border-slate-700 rounded-lg p-2 text-sm sm:col-span-2" placeholder="https://partner-portal.com" value={e.portal_url} onChange={ev => setE('portal_url', ev.target.value)} />
                    <input className="bg-slate-950 border border-slate-700 rounded-lg p-2 text-sm" placeholder="Note" value={e.portal_notes} onChange={ev => setE('portal_notes', ev.target.value)} />
                    <div className="sm:col-span-4 flex gap-2 justify-end">
                      {e.portal_url && <a href={e.portal_url} target="_blank" rel="noopener noreferrer" className="text-xs text-sky-400 underline mr-auto">Test link ↗</a>}
                      <button onClick={() => savePortal(p.id)} className="bg-emerald-500 text-slate-950 font-bold px-3 py-1.5 rounded-lg text-xs">Save</button>
                      <button onClick={() => deletePortal(p.id)} className="bg-red-500/20 text-red-400 border border-red-500/40 px-3 py-1.5 rounded-lg text-xs">Delete</button>
                    </div>
                  </div>
                );
              })}
              {portals.length === 0 && <p className="text-slate-400 text-sm">No broker portals yet.</p>}
            </div>
          </div>
        )}

        {tab === 'licenses' && (
          <div className="grid md:grid-cols-2 gap-3">
            {lics.map(l => (
              <div key={l.id} className="bg-slate-900 border border-slate-800 rounded-xl p-4 text-sm space-y-2">
                <div className="flex justify-between items-start flex-wrap gap-2">
                  <div>
                    <div className="font-bold">License #{l.id} · <span className="text-emerald-400">{l.status}</span></div>
                    <div className="text-slate-400">MT5: {l.bound_account || '—'} · Broker: {l.bound_broker || '—'}</div>
                    <div className="text-slate-400">Broker Email: {l.bound_broker_email || '—'}</div>
                  </div>
                  <span className={`text-xs font-bold px-2 py-0.5 rounded ${
                    l.binding_status === 'bound_active' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-amber-500/20 text-amber-400'
                  }`}>{(l.binding_status || 'unbound').toUpperCase()}</span>
                </div>
                {l.status === 'active' && (
                  <div className="flex gap-2">
                    <button onClick={() => suspendLicense(l.id)} className="text-xs bg-amber-500/10 border border-amber-500/30 text-amber-400 px-2 py-1 rounded">Suspend</button>
                    <button onClick={() => revokeLicense(l.id)} className="text-xs bg-red-500/10 border border-red-500/30 text-red-400 px-2 py-1 rounded">Revoke</button>
                  </div>
                )}
              </div>
            ))}
            {lics.length === 0 && <p className="text-slate-400 text-sm">No licenses issued yet.</p>}
          </div>
        )}

        {tab === 'audit' && (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
            <div className="p-4 border-b border-slate-800 font-bold">Recent Admin Activity</div>
            <div className="max-h-[600px] overflow-y-auto divide-y divide-slate-800">
              {audit.map(a => (
                <div key={a.id} className="p-3 text-xs">
                  <div className="flex justify-between flex-wrap gap-2">
                    <span className="font-mono text-slate-300">{a.action}</span>
                    <span className="text-slate-500">{new Date(a.created_at).toLocaleString()}</span>
                  </div>
                  {a.target_type && <div className="text-slate-500 mt-0.5">target: {a.target_type} #{a.target_id}</div>}
                  {a.details && <div className="text-slate-400 mt-0.5">{a.details}</div>}
                </div>
              ))}
              {audit.length === 0 && <p className="text-slate-400 text-sm p-4">No audit events yet.</p>}
            </div>
          </div>
        )}

        {toast && <div className="fixed bottom-6 right-6 bg-emerald-500 text-slate-950 font-bold px-4 py-2.5 rounded-xl shadow-xl z-50">{toast}</div>}
      </div>
    </div>
  );
}
