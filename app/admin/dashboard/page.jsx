'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

const EMPTY_BOT = {
  name: '', tag: 'SCALPING', tagClass: 'scalp', description: '',
  stats: [
    { label: 'Profit Factor', value: '', highlight: true },
    { label: 'Win Rate', value: '', highlight: false },
    { label: 'Max DD', value: '', highlight: false },
    { label: 'Timeframe', value: '', highlight: false },
  ],
  licenseType: 'both',
  price: 249, priceLabel: 'lifetime',
  ibBroker: '', ibLink: '', active: true,
};

const EMPTY_TIER = {
  name: '', price: 0, priceLabel: 'one-time', note: '',
  featuresText: '', featured: false, active: true,
};

export default function Dashboard() {
  const [tab, setTab] = useState('bots');
  const [bots, setBots] = useState([]);
  const [tiers, setTiers] = useState([]);
  const [settings, setSettings] = useState(null);
  const [editingBot, setEditingBot] = useState(null);
  const [editingTier, setEditingTier] = useState(null);
  const [toast, setToast] = useState('');
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    (async () => {
      try {
        const r = await fetch('/api/data');
        if (r.status === 401) { router.push('/admin'); return; }
        const d = await r.json();
        setBots(d.bots || []);
        setTiers(d.tiers || []);
        setSettings(d.settings || null);
      } catch (e) { /* ignore */ }
      setLoading(false);
    })();
  }, [router]);

  function showToast(msg) {
    setToast(msg);
    setTimeout(() => setToast(''), 2500);
  }

  // ---- Bots ----
  async function saveBot() {
    if (!editingBot.name) return showToast('Name is required');
    const isNew = !bots.some(b => b.id === editingBot.id);
    const url = isNew ? '/api/bots' : `/api/bots/${editingBot.id}`;
    const method = isNew ? 'POST' : 'PUT';
    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(editingBot),
    });
    if (res.ok) {
      const d = await res.json();
      setBots(isNew ? [...bots, d.bot] : bots.map(b => b.id === editingBot.id ? d.bot : b));
      setEditingBot(null);
      showToast(isNew ? 'Bot created' : 'Bot saved');
    } else showToast('Error saving bot');
  }
  async function deleteBot(id) {
    if (!confirm('Delete this bot?')) return;
    const res = await fetch(`/api/bots/${id}`, { method: 'DELETE' });
    if (res.ok) { setBots(bots.filter(b => b.id !== id)); showToast('Bot deleted'); }
  }

  // ---- Tiers ----
  async function saveTier() {
    if (!editingTier.name) return showToast('Name is required');
    const isNew = !tiers.some(t => t.id === editingTier.id);
    const url = isNew ? '/api/tiers' : `/api/tiers/${editingTier.id}`;
    const method = isNew ? 'POST' : 'PUT';
    const payload = {
      name: editingTier.name,
      price: Number(editingTier.price) || 0,
      priceLabel: editingTier.priceLabel,
      note: editingTier.note,
      features: (editingTier.featuresText || '').split('\n').map(s => s.trim()).filter(Boolean),
      featured: !!editingTier.featured,
      active: editingTier.active !== false,
    };
    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      const d = await res.json();
      setTiers(isNew ? [...tiers, d.tier] : tiers.map(t => t.id === editingTier.id ? d.tier : t));
      setEditingTier(null);
      showToast(isNew ? 'Tier created' : 'Tier saved');
    } else showToast('Error saving tier');
  }
  async function deleteTier(id) {
    if (!confirm('Delete this tier?')) return;
    const res = await fetch(`/api/tiers/${id}`, { method: 'DELETE' });
    if (res.ok) { setTiers(tiers.filter(t => t.id !== id)); showToast('Tier deleted'); }
  }

  // ---- Settings ----
  async function saveSettings(msg = 'Settings saved') {
    const res = await fetch('/api/settings', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(settings),
    });
    if (res.ok) showToast(msg);
    else showToast('Error saving');
  }

  async function logout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/admin');
  }

  if (loading) return <div className="admin-wrap"><div className="admin-container"><p style={{color:'var(--muted)'}}>Loading…</p></div></div>;

  return (
    <div className="admin-wrap">
      <div className="admin-container">
        <div className="admin-header">
          <h1>{settings?.brandName || 'STARTRENDEA'} Admin</h1>
          <button onClick={logout} className="btn btn-ghost btn-sm">Sign Out</button>
        </div>

        <div className="admin-tabs">
          <button className={`admin-tab ${tab === 'bots' ? 'active' : ''}`} onClick={() => { setTab('bots'); setEditingBot(null); }}>EAs ({bots.length})</button>
          <button className={`admin-tab ${tab === 'tiers' ? 'active' : ''}`} onClick={() => { setTab('tiers'); setEditingTier(null); }}>Pricing Tiers ({tiers.length})</button>
          <button className={`admin-tab ${tab === 'ib' ? 'active' : ''}`} onClick={() => setTab('ib')}>IB / Free Access</button>
          <button className={`admin-tab ${tab === 'settings' ? 'active' : ''}`} onClick={() => setTab('settings')}>Site Settings</button>
          <button className={`admin-tab ${tab === 'help' ? 'active' : ''}`} onClick={() => setTab('help')}>Help</button>
        </div>

        {/* ============ EAs ============ */}
        {tab === 'bots' && (
          <>
            <div style={{marginBottom:'16px'}}>
              <button className="btn btn-primary" onClick={() => setEditingBot({ ...EMPTY_BOT, stats: EMPTY_BOT.stats.map(s => ({...s})) })}>+ Add New EA</button>
            </div>
            <div className="admin-bot-list">
              {bots.map(bot => (
                <div className="admin-bot" key={bot.id}>
                  <div className="admin-bot-info">
                    <h3>{bot.name} <span style={{fontSize:'.75rem',color:'var(--muted)'}}>{bot.active === false ? '(hidden)' : ''}</span></h3>
                    <p>{bot.tag} · {bot.licenseType} · ${bot.price} {bot.priceLabel}</p>
                  </div>
                  <div className="admin-bot-actions">
                    <button className="btn btn-ghost btn-sm" onClick={() => setEditingBot({ ...bot, stats: bot.stats.map(s => ({...s})) })}>Edit</button>
                    <button className="btn btn-danger btn-sm" onClick={() => deleteBot(bot.id)}>Delete</button>
                  </div>
                </div>
              ))}
            </div>

            {editingBot && (
              <div className="admin-form">
                <h2>{bots.some(b => b.id === editingBot.id) ? 'Edit EA' : 'New EA'}</h2>
                <div className="form-grid">
                  <div className="form-field"><label>Name</label><input value={editingBot.name} onChange={e => setEditingBot({...editingBot, name: e.target.value})} /></div>
                  <div className="form-field"><label>Tag</label><input value={editingBot.tag} onChange={e => setEditingBot({...editingBot, tag: e.target.value})} placeholder="SCALPING, SWING, ..." /></div>
                  <div className="form-field"><label>Tag style</label>
                    <select value={editingBot.tagClass || ''} onChange={e => setEditingBot({...editingBot, tagClass: e.target.value})}>
                      <option value="">Blue</option>
                      <option value="swing">Green</option>
                      <option value="scalp">Red</option>
                    </select>
                  </div>
                  <div className="form-field"><label>License type</label>
                    <select value={editingBot.licenseType} onChange={e => setEditingBot({...editingBot, licenseType: e.target.value})}>
                      <option value="both">Free via IB + Paid</option>
                      <option value="free_ib">Free via IB only</option>
                      <option value="paid">Paid only</option>
                    </select>
                  </div>
                  <div className="form-field full"><label>Description</label><textarea value={editingBot.description} onChange={e => setEditingBot({...editingBot, description: e.target.value})} /></div>
                  <div className="form-field"><label>Price (USD)</label><input type="number" value={editingBot.price} onChange={e => setEditingBot({...editingBot, price: Number(e.target.value)})} /></div>
                  <div className="form-field"><label>Price label</label><input value={editingBot.priceLabel} onChange={e => setEditingBot({...editingBot, priceLabel: e.target.value})} /></div>
                  <div className="form-field"><label>IB broker (optional override)</label><input value={editingBot.ibBroker || ''} onChange={e => setEditingBot({...editingBot, ibBroker: e.target.value})} placeholder="Leave blank to use global" /></div>
                  <div className="form-field"><label>IB link (optional override)</label><input value={editingBot.ibLink || ''} onChange={e => setEditingBot({...editingBot, ibLink: e.target.value})} placeholder="Leave blank to use global" /></div>
                  <div className="form-field full"><label className="checkbox-row"><input type="checkbox" checked={editingBot.active !== false} onChange={e => setEditingBot({...editingBot, active: e.target.checked})} /> Show on site</label></div>
                </div>

                <h3>Stats (4 items)</h3>
                <div className="stat-grid-form">
                  {editingBot.stats.map((s, i) => (
                    <div className="stat-item" key={i}>
                      <label>Stat {i+1}</label>
                      <input value={s.value} onChange={e => { const st = [...editingBot.stats]; st[i] = {...st[i], value: e.target.value}; setEditingBot({...editingBot, stats: st}); }} placeholder="Value" />
                      <input value={s.label} onChange={e => { const st = [...editingBot.stats]; st[i] = {...st[i], label: e.target.value}; setEditingBot({...editingBot, stats: st}); }} placeholder="Label" />
                      <label className="checkbox-row"><input type="checkbox" checked={s.highlight || false} onChange={e => { const st = [...editingBot.stats]; st[i] = {...st[i], highlight: e.target.checked}; setEditingBot({...editingBot, stats: st}); }} /> Green highlight</label>
                    </div>
                  ))}
                </div>

                <div className="form-actions">
                  <button className="btn btn-primary" onClick={saveBot}>Save EA</button>
                  <button className="btn btn-ghost" onClick={() => setEditingBot(null)}>Cancel</button>
                </div>
              </div>
            )}
          </>
        )}

        {/* ============ Pricing Tiers ============ */}
        {tab === 'tiers' && (
          <>
            <div style={{marginBottom:'16px'}}>
              <button className="btn btn-primary" onClick={() => setEditingTier({ ...EMPTY_TIER })}>+ Add New Tier</button>
            </div>
            <div className="admin-bot-list">
              {tiers.map(t => (
                <div className="admin-bot" key={t.id}>
                  <div className="admin-bot-info">
                    <h3>{t.name} {t.featured && <span style={{fontSize:'.7rem',color:'var(--accent)'}}>★ FEATURED</span>} {t.active === false && <span style={{fontSize:'.75rem',color:'var(--muted)'}}>(hidden)</span>}</h3>
                    <p>${t.price} {t.priceLabel} · {t.note}</p>
                  </div>
                  <div className="admin-bot-actions">
                    <button className="btn btn-ghost btn-sm" onClick={() => setEditingTier({ ...t, featuresText: (t.features || []).join('\n') })}>Edit</button>
                    <button className="btn btn-danger btn-sm" onClick={() => deleteTier(t.id)}>Delete</button>
                  </div>
                </div>
              ))}
            </div>

            {editingTier && (
              <div className="admin-form">
                <h2>{tiers.some(t => t.id === editingTier.id) ? 'Edit Tier' : 'New Tier'}</h2>
                <div className="form-grid">
                  <div className="form-field"><label>Name</label><input value={editingTier.name} onChange={e => setEditingTier({...editingTier, name: e.target.value})} /></div>
                  <div className="form-field"><label>Price (USD)</label><input type="number" value={editingTier.price} onChange={e => setEditingTier({...editingTier, price: Number(e.target.value)})} /></div>
                  <div className="form-field"><label>Price label</label><input value={editingTier.priceLabel} onChange={e => setEditingTier({...editingTier, priceLabel: e.target.value})} /></div>
                  <div className="form-field full"><label>Note (short subtitle)</label><input value={editingTier.note} onChange={e => setEditingTier({...editingTier, note: e.target.value})} /></div>
                  <div className="form-field full"><label>Features (one per line)</label><textarea style={{minHeight:'140px'}} value={editingTier.featuresText || ''} onChange={e => setEditingTier({...editingTier, featuresText: e.target.value})} placeholder="Full source code&#10;Unlimited accounts&#10;Rebranding rights" /></div>
                  <div className="form-field"><label className="checkbox-row"><input type="checkbox" checked={!!editingTier.featured} onChange={e => setEditingTier({...editingTier, featured: e.target.checked})} /> Featured (highlight card)</label></div>
                  <div className="form-field"><label className="checkbox-row"><input type="checkbox" checked={editingTier.active !== false} onChange={e => setEditingTier({...editingTier, active: e.target.checked})} /> Show on site</label></div>
                </div>
                <div className="form-actions">
                  <button className="btn btn-primary" onClick={saveTier}>Save Tier</button>
                  <button className="btn btn-ghost" onClick={() => setEditingTier(null)}>Cancel</button>
                </div>
              </div>
            )}
          </>
        )}

        {/* ============ IB / Free Access ============ */}
        {tab === 'ib' && settings && (
          <div className="admin-form">
            <h2>IB / Free Access Settings</h2>
            <p style={{color:'var(--muted)',fontSize:'.88rem',marginBottom:'20px'}}>This drives the <strong>/free-access</strong> page and the default broker shown in free-license Telegram messages.</p>
            <div className="form-grid">
              <div className="form-field"><label>IB broker name</label><input value={settings.ibBrokerGlobal} onChange={e => setSettings({...settings, ibBrokerGlobal: e.target.value})} placeholder="VT Markets" /></div>
              <div className="form-field"><label>IB referral link</label><input value={settings.ibLinkGlobal} onChange={e => setSettings({...settings, ibLinkGlobal: e.target.value})} placeholder="https://..." /></div>
            </div>

            <h3>Free Access Steps</h3>
            <p style={{color:'var(--muted)',fontSize:'.82rem',marginBottom:'12px'}}>These steps appear on the /free-access page. Keep it short and direct.</p>
            {(settings.freeSteps || []).map((step, i) => (
              <div className="step-edit-row" key={i}>
                <input value={step.title} onChange={e => { const s = [...settings.freeSteps]; s[i] = {...s[i], title: e.target.value}; setSettings({...settings, freeSteps: s}); }} placeholder="Step title" />
                <input value={step.desc} onChange={e => { const s = [...settings.freeSteps]; s[i] = {...s[i], desc: e.target.value}; setSettings({...settings, freeSteps: s}); }} placeholder="Step description" />
                <div className="step-edit-actions">
                  <button className="btn btn-danger btn-sm" onClick={() => { const s = settings.freeSteps.filter((_, j) => j !== i); setSettings({...settings, freeSteps: s}); }}>Remove</button>
                </div>
              </div>
            ))}
            <button className="btn btn-ghost btn-sm" onClick={() => setSettings({...settings, freeSteps: [...(settings.freeSteps || []), { title: '', desc: '' }]})}>+ Add Step</button>

            <div className="form-actions">
              <button className="btn btn-primary" onClick={() => saveSettings('IB settings saved')}>Save IB Settings</button>
            </div>
          </div>
        )}

        {/* ============ Site Settings ============ */}
        {tab === 'settings' && settings && (
          <div className="admin-form">
            <h2>Site Settings</h2>
            <div className="form-grid">
              <div className="form-field"><label>Brand Name</label><input value={settings.brandName} onChange={e => setSettings({...settings, brandName: e.target.value})} /></div>
              <div className="form-field"><label>Telegram Username (no @)</label><input value={settings.telegramUsername} onChange={e => setSettings({...settings, telegramUsername: e.target.value})} /></div>
              <div className="form-field full"><label>Hero Badge</label><input value={settings.heroBadge} onChange={e => setSettings({...settings, heroBadge: e.target.value})} /></div>
              <div className="form-field"><label>Hero Title</label><input value={settings.heroTitle} onChange={e => setSettings({...settings, heroTitle: e.target.value})} /></div>
              <div className="form-field"><label>Hero Title (gradient accent)</label><input value={settings.heroTitleAccent} onChange={e => setSettings({...settings, heroTitleAccent: e.target.value})} /></div>
              <div className="form-field full"><label>Hero Subtitle</label><textarea value={settings.heroSubtitle} onChange={e => setSettings({...settings, heroSubtitle: e.target.value})} /></div>
              <div className="form-field"><label>Stat: Traders</label><input value={settings.statTraders} onChange={e => setSettings({...settings, statTraders: e.target.value})} /></div>
              <div className="form-field"><label>Stat: EAs</label><input value={settings.statBots} onChange={e => setSettings({...settings, statBots: e.target.value})} /></div>
              <div className="form-field"><label>Stat: Volume</label><input value={settings.statVolume} onChange={e => setSettings({...settings, statVolume: e.target.value})} /></div>
              <div className="form-field"><label>Stat: Support</label><input value={settings.statSupport} onChange={e => setSettings({...settings, statSupport: e.target.value})} /></div>
              <div className="form-field full"><label>Footer About</label><textarea value={settings.footerAbout} onChange={e => setSettings({...settings, footerAbout: e.target.value})} /></div>
            </div>
            <div className="form-actions">
              <button className="btn btn-primary" onClick={() => saveSettings('Site settings saved')}>Save Settings</button>
            </div>
          </div>
        )}

        {/* ============ Help ============ */}
        {tab === 'help' && (
          <div className="admin-form">
            <h2>Help</h2>
            <ul style={{color:'#c3cde0',fontSize:'.92rem',lineHeight:'1.9',paddingLeft:'20px'}}>
              <li><b>EAs</b> — add/edit/hide/delete each EA. Each has a <em>License type</em>: <code>both</code> (free + paid), <code>free_ib</code> (free only), or <code>paid</code> (paid only).</li>
              <li><b>Pricing Tiers</b> — the cards shown on <code>/pricing</code>. These are for multi-account, white-label and source-code buyers.</li>
              <li><b>IB / Free Access</b> — the global broker name, IB link, and the steps shown on <code>/free-access</code>.</li>
              <li><b>Site Settings</b> — brand name, Telegram handle, hero text, stats bar, footer.</li>
            </ul>
            <p style={{color:'var(--muted)',fontSize:'.85rem',marginTop:'16px'}}>Data is stored in Upstash Redis. Set <code>ADMIN_PASSWORD</code> and <code>ADMIN_SESSION_SECRET</code> in Vercel → Settings → Environment Variables.</p>
          </div>
        )}

        {toast && <div className="admin-toast">{toast}</div>}
      </div>
    </div>
  );
}
