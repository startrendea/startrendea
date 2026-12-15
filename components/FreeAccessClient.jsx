'use client';
import { buildTelegramLink } from '@/lib/tg';
import TgIcon from './TgIcon';
import Header from './Header';
import Footer from './Footer';

export default function FreeAccessClient({ bots, settings }) {
  const brand = settings.brandName;
  const tg = (subject, meta, type) => buildTelegramLink(settings.telegramUsername, brand, subject, meta, type);
  const steps = settings.freeSteps || [];
  return (
    <>
      <Header settings={settings} />
      <div className="subpage-hero">
        <div className="wrap">
          <div className="badge" style={{background:'rgba(255,184,0,.1)',borderColor:'rgba(255,184,0,.35)',color:'var(--gold)'}}>
            <span className="dot" style={{background:'var(--gold)'}}></span> Free via IB referral
          </div>
          <h1>Get <span className="gold">free EAs</span> through our partner broker</h1>
          <p>Open a verified trading account with <strong style={{color:'var(--text)'}}>{settings.ibBrokerGlobal}</strong> using our IB link below. Once verified, message us your MT4/MT5 account number on Telegram and we'll issue your free lifetime license — locked to that one account.</p>
        </div>
      </div>

      <section style={{paddingTop:'40px',paddingBottom:'40px'}}>
        <div className="wrap">
          <h2 className="section-title">How it works</h2>
          <p className="section-sub">Four simple steps from zero to a working EA.</p>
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
            <div><strong>Important:</strong> Each free license is locked to <strong>1 verified MT4/MT5 account ID</strong>. The account must be created under <strong>{settings.ibBrokerGlobal}</strong> using the IB link below. You can claim one free license per verified IB account.</div>
          </div>

          <div style={{display:'flex',gap:'12px',flexWrap:'wrap',marginBottom:'16px'}}>
            <a href={settings.ibLinkGlobal} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
              Open {settings.ibBrokerGlobal} account →
            </a>
            <a href={tg('Free Access — Starting', `Broker: ${settings.ibBrokerGlobal}`, 'free')} target="_blank" rel="noopener noreferrer" className="btn btn-tg">
              <TgIcon /> Ask on Telegram
            </a>
          </div>

          <h2 className="section-title" style={{marginTop:'64px'}}>Free-eligible EAs</h2>
          <p className="section-sub">These are the EAs you can claim free through our IB program. Click any "Claim Free" button — we'll open a Telegram chat with your selected EA pre-filled.</p>
          {bots.length === 0 ? (
            <p style={{color:'var(--muted)'}}>No free-eligible EAs currently available. Check <a href="/pricing" style={{color:'var(--accent)',textDecoration:'underline'}}>Paid Licenses</a> instead.</p>
          ) : (
            <div className="free-eligible-list">
              {bots.map(bot => {
                const effectiveBroker = bot.ibBroker || settings.ibBrokerGlobal;
                return (
                  <div className="free-eligible" key={bot.id}>
                    <h3>{bot.name}</h3>
                    <p>{bot.tag} · Free via {effectiveBroker} IB</p>
                    <a href={tg(bot.name, `free via ${effectiveBroker} IB`, 'free')} target="_blank" rel="noopener noreferrer" className="btn btn-free">
                      Claim Free →
                    </a>
                  </div>
                );
              })}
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
