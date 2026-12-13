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
  price: 249, priceLabel: 'lifetime', active: true,
};

export default function Dashboard() {
  const [tab, setTab] = useState('bots');
  const [bots, setBots] = useState([]);
  const [settings, setSettings] = useState(null);
  const [editing, setEditing] = useState(null);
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
        setSettings(d.settings || null);
      } catch (e) { /* ignore */ }
      setLoading(false);
    })();
  }, [router]);

  function showToast(msg) {
    setToast(msg);
    setTimeout(() => setToast(''), 2500);
  }

  async function saveBot() {
    if (!editing.name) return showToast('Name is required');
    const isNew = !bots.some(b => b.id === editing.id);
    const url = isNew ? '/api/bots' : `/api/bots/${editing.id}`;
    const method = isNew ? 'POST' : 'PUT';
    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(editing),
    });
    if (res.ok) {
      const d = await res.json();
      setBots(isNew ? [...bots, d.bot] : bots.map(b => b.id === editing.id ? d.bot : b));
      setEditing(null);
      showToast(isNew ? 'Bot created' : 'Bot saved');
    } else showToast('Error saving bot');
  }

  async function deleteBot(id) {
    if (!confirm('Delete this bot?')) return;
    const res = await fetch(`/api/bots/${id}`, { method: 'DELETE' });
    if (res.ok) {
      setBots(bots.filter(b => b.id !== id));
      showToast('Bot deleted');
    }
  }

  async function saveSettings() {
    const res = await fetch('/api/settings', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(settings),
    });
    if (res.ok) showToast('Settings saved');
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
          <h1>{settings?.brandName || 'AlgoForge'} Admin</h1>
          <button onClick={logout} className="btn btn-ghost btn-sm">Sign Out</button>
        </div>

        <div className="admin-tabs">
          <button className={`admin-tab ${tab === 'bots' ? 'active' : ''}`} onClick={() => { setTab('bots'); setEditing(null); }}>Bots ({bots.length})</button>
          <button className={`admin-tab ${tab === 'settings' ? 'active' : ''}`} onClick={() => setTab('settings')}>Site Settings</button>
          <button className={`admin-tab ${tab === 'help' ? 'active' : ''}`} onClick={() => setTab('help')}>Help</button>
        </div>

        {tab === 'bots' && (
          <>
            <div style={{marginBottom:'16px'}}>
              <button className="btn btn-primary" onClick={() => setEditing({ ...EMPTY_BOT, stats: EMPTY_BOT.stats.map(s => ({...s})) })}>+ Add New Bot</button>
            </div>
            <div className="admin-bot-list">
              {bots.map(bot => (
                <div className="admin-bot" key={bot.id}>
                  <div className="admin-bot-info">
                    <h3>{bot.name} <span style={{fontSize:'.75rem',color:'var(--muted)'}}>{bot.active === false ? '(hidden)' : ''}</span></h3>
                    <p>{bot.tag} · ${bot.price} {bot.priceLabel}</p>
                  </div>
                  <div className="admin-bot-actions">
                    <button className="btn btn-ghost btn-sm" onClick={() => setEditing({ ...bot, stats: bot.stats.map(s => ({...s})) })}>Edit</button>
                    <button className="btn btn-danger btn-sm" onClick={() => deleteBot(bot.id)}>Delete</button>
                  </div>
                </div>
              ))}
            </div>

            {editing && (
              <div className="admin-form">
                <h2>{bots.some(b => b.id === editing.id) ? 'Edit Bot' : 'New Bot'}</h2>
                <div className="form-grid">
                  <div className="form-field"><label>Name</label><input value={editing.name} onChange={e => setEditing({...editing, name: e.target.value})} /></div>
                  <div className="form-field"><label>Tag</label><input value={editing.tag} onChange={e => setEditing({...editing, tag: e.target.value})} placeholder="SCALPING, SWING, ..." /></div>
                  <div className="form-field"><label>Tag style</label>
                    <select value={editing.tagClass || ''} onChange={e => setEditing({...editing, tagClass: e.target.value})}>
                      <option value="">Blue</option>
                      <option value="swing">Green</option>
                      <option value="scalp">Red</option>
                    </select>
                  </div>
                  <div className="form-field"><label>Active (visible on site)</label>
                    <label className="checkbox-row"><input type="checkbox" checked={editing.active !== false} onChange={e => setEditing({...editing, active: e.target.checked})} /> Show on site</label>
                  </div>
                  <div className="form-field full"><label>Description</label><textarea value={editing.description} onChange={e => setEditing({...editing, description: e.target.value})} /></div>
                  <div className="form-field"><label>Price (USD)</label><input type="number" value={editing.price} onChange={e => setEditing({...editing, price: Number(e.target.value)})} /></div>
                  <div className="form-field"><label>Price label</label><input value={editing.priceLabel} onChange={e => setEditing({...editing, priceLabel: e.target.value})} /></div>
                </div>

                <label style={{fontSize:'.82rem',color:'var(--muted)',fontWeight:600,marginTop:'8px',display:'block'}}>Stats (4 items)</label>
                <div className="stat-grid-form">
                  {editing.stats.map((s, i) => (
                    <div className="stat-item" key={i}>
                      <label>Stat {i+1}</label>
                      <input value={s.value} onChange={e => { const st = [...editing.stats]; st[i] = {...st[i], value: e.target.value}; setEditing({...editing, stats: st}); }} placeholder="Value" />
                      <input value={s.label} onChange={e => { const st = [...editing.stats]; st[i] = {...st[i], label: e.target.value}; setEditing({...editing, stats: st}); }} placeholder="Label" />
                      <label className="checkbox-row"><input type="checkbox" checked={s.highlight || false} onChange={e => { const st = [...editing.stats]; st[i] = {...st[i], highlight: e.target.checked}; setEditing({...editing, stats: st}); }} /> Green highlight</label>
                    </div>
                  ))}
                </div>

                <div className="form-actions">
                  <button className="btn btn-primary" onClick={saveBot}>Save Bot</button>
                  <button className="btn btn-ghost" onClick={() => setEditing(null)}>Cancel</button>
                </div>
              </div>
            )}
          </>
        )}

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
              <div className="form-field"><label>Stat: Bots</label><input value={settings.statBots} onChange={e => setSettings({...settings, statBots: e.target.value})} /></div>
              <div className="form-field"><label>Stat: Volume</label><input value={settings.statVolume} onChange={e => setSettings({...settings, statVolume: e.target.value})} /></div>
              <div className="form-field"><label>Stat: Support</label><input value={settings.statSupport} onChange={e => setSettings({...settings, statSupport: e.target.value})} /></div>
              <div className="form-field full"><label>Footer About</label><textarea value={settings.footerAbout} onChange={e => setSettings({...settings, footerAbout: e.target.value})} /></div>
            </div>
            <div className="form-actions">
              <button className="btn btn-primary" onClick={saveSettings}>Save Settings</button>
            </div>
          </div>
        )}

        {tab === 'help' && (
          <div className="admin-form">
            <h2>Help</h2>
            <p style={{color:'var(--muted)',fontSize:'.9rem',marginBottom:'16px'}}>Use the tabs above to:</p>
            <ul style={{color:'#c3cde0',fontSize:'.92rem',lineHeight:'1.9',paddingLeft:'20px'}}>
              <li><b>Bots</b> — add, edit, hide, or delete trading bots. Changes appear on the live site instantly.</li>
              <li><b>Site Settings</b> — edit the Telegram username, hero text, stats, and footer text.</li>
              <li><b>Sign Out</b> — logs you out of the admin session.</li>
            </ul>
            <p style={{color:'var(--muted)',fontSize:'.85rem',marginTop:'16px'}}>Data is stored in Vercel KV. Set <code style={{background:'var(--bg-2)',padding:'2px 6px',borderRadius:'4px'}}>ADMIN_PASSWORD</code> and <code style={{background:'var(--bg-2)',padding:'2px 6px',borderRadius:'4px'}}>ADMIN_SESSION_SECRET</code> in Vercel → Settings → Environment Variables.</p>
          </div>
        )}

        {toast && <div className="admin-toast">{toast}</div>}
      </div>
    </div>
  );
}
