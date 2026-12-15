'use client';
import { buildTelegramLink } from '@/lib/tg';
import TgIcon from './TgIcon';
import Header from './Header';
import Footer from './Footer';

export default function FreeAccessClient({ bots, settings }) {
  const brand = settings.brandName;
  const tg = (subject, meta, type) => buildTelegramLink(settings.telegramUsername, brand, subject, meta, type);
  const steps = settings.freeSteps || [];
  const brokers = settings.ibBrokers || [];
  const brokerNames = brokers.map(b => b.name).filter(Boolean).join(' · ') || 'Partner Brokers';

  return (
    <>
      <Header settings={settings} />
      <div className="subpage-hero">
        <div className="wrap">
          <div className="badge" style={{background:'rgba(255,184,0,.1)',borderColor:'rgba(255,184,0,.35)',color:'var(--gold)'}}>
            <span className="dot" style={{background:'var(--gold)'}}></span> Free EA via IB referral
          </div>
          <h1>How to Get a <span className="gold">Free EA</span></h1>
          <p>Follow the steps below, register with any one of our partner brokers, and message us on Telegram with your MT4/MT5 account ID. We'll issue your free lifetime license locked to that one account.</p>
        </div>
      </div>

      <section style={{paddingTop:'40px',paddingBottom:'40px'}}>
        <div className="wrap">
          <h2 className="section-title">Step-by-step guide</h2>
          <p className="section-sub">Same process as standard IB verification — takes about 10–15 minutes after your account is approved.</p>
          <div className="steps-grid">
            {steps.map((step, i) => (
              <div className="step-card" key={i}>
                <div className="step-num">{i + 1}</div>
                <h3>{step.title}</h3>
                <p>{step.desc}</p>
              </div>
            ))}
          </div>

          <div className="req-note">
            <span>⚠️</span>
            <div><strong>Important requirements:</strong> Your broker account must be opened through one of the IB links below and fully KYC-verified. Free licenses are locked to <strong>1 MT4/MT5 account ID</strong>. You can claim one free license per verified IB account.</div>
          </div>

          <h2 className="section-title" style={{marginTop:'56px'}}>Choose a partner broker</h2>
          <p className="section-sub">Pick any broker below and register via its link. More brokers may be added — check back if you don't see yours.</p>
          {brokers.length === 0 ? (
            <p style={{color:'var(--muted)'}}>No partner brokers configured yet. Please contact us on Telegram.</p>
          ) : (
            <div className="broker-grid">
              {brokers.map((b) => (
                <div className="broker-card" key={b.id || b.name}>
                  <h3>{b.name}</h3>
                  <p>{b.note || 'MT4 & MT5 supported'}</p>
                  <a href={b.link || '#'} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
                    Register via IB Link →
                  </a>
                </div>
              ))}
            </div>
          )}

          <div style={{display:'flex',gap:'12px',flexWrap:'wrap',marginBottom:'16px'}}>
            <a href={tg('Free EA — Starting', `Brokers: ${brokerNames}`, 'free')} target="_blank" rel="noopener noreferrer" className="btn btn-tg">
              <TgIcon /> Ask on Telegram
            </a>
          </div>

          <h2 className="section-title" style={{marginTop:'64px'}}>Free-eligible EAs</h2>
          <p className="section-sub">These EAs can be claimed free via IB. Click <b>Get Free</b> — Telegram opens with your EA pre-filled.</p>
          {bots.length === 0 ? (
            <p style={{color:'var(--muted)'}}>No free-eligible EAs currently available. Check <a href="/pricing" style={{color:'var(--accent)',textDecoration:'underline'}}>Paid Licenses</a> instead.</p>
          ) : (
            <div className="free-eligible-list">
              {bots.map(bot => (
                <div className="free-eligible" key={bot.id}>
                  <h3>{bot.name}</h3>
                  <p>{bot.tag} · Free via IB · Brokers: {brokerNames}</p>
                  <a href={tg(bot.name, `Free EA · Brokers: ${brokerNames}`, 'free')} target="_blank" rel="noopener noreferrer" className="btn btn-free">
                    Get Free
                  </a>
                </div>
              ))}
            </div>
          )}

          <div className="order-note" style={{marginTop:'40px'}}>
            <TgIcon size={18} />
            <div><b>Prefer no IB restriction?</b> Buy a paid license to use the EA on any broker you like. <a href="/pricing" style={{color:'var(--accent)',textDecoration:'underline'}}>See paid licenses →</a></div>
          </div>
        </div>
      </section>
      <Footer settings={settings} />
    </>
  );
}
