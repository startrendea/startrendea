'use client';
import { useState } from 'react';
import { buildTelegramLink } from '@/lib/tg';
import TgIcon from './TgIcon';
import Header from './Header';
import Footer from './Footer';

export default function HomeClient({ bots, settings }) {
  const [openFaq, setOpenFaq] = useState(null);
  const brand = settings.brandName;
  const tg = (subject, meta, type) => buildTelegramLink(settings.telegramUsername, brand, subject, meta, type);
  const brokerNames = (settings.ibBrokers || []).map(b => b.name).filter(Boolean).join(' · ') || 'Partner Brokers';

  const freeEas = bots.filter(b => b.licenseType === 'free_ib' || b.licenseType === 'both');
  const paidEas = bots.filter(b => b.licenseType === 'paid' || b.licenseType === 'both');

  const faqs = [
    { q: 'How do I get a Free EA?', a: "Open a verified trading account with one of our partner brokers using the IB link on the Free Access page, create an MT4/MT5 account, then message us on Telegram with your account number and registered email. We issue a free lifetime license locked to that one account ID." },
    { q: 'Can I choose from multiple brokers for the free EA?', a: "Yes — you can use any of the partner brokers listed on the Free Access page. Each broker has its own IB link. Pick whichever suits your trading style, then send us your MT4/MT5 ID from that broker." },
    { q: 'What is the difference between a free and a paid EA license?', a: "Free licenses require you to trade through one of our partner brokers via IB referral and are locked to 1 account ID. Paid licenses have no broker restriction, no IB requirement, and work with any broker — great if you already have an account elsewhere or want multiple accounts." },
    { q: 'Do I need programming knowledge to use these EAs?', a: "None at all. You'll get compiled files ready to drag onto a chart in MT4/MT5, plus a video walkthrough covering installation, settings, and risk configuration." },
    { q: 'Do you offer a refund policy?', a: "Because these are digital products delivered instantly, sales are final. That's why we publish full backtests and live results before you buy. Message us on Telegram with any pre-sale questions." },
    { q: 'Will the EAs work forever?', a: 'Markets change, and so do strategies. You get free updates for the life of the product, and we recalibrate parameters periodically. No strategy works in every market regime — position sizing and risk management are always your responsibility.' },
  ];

  const tagClassOf = (bot) => bot.tagClass === 'scalp' ? 'scalp' : bot.tagClass === 'swing' ? 'swing' : '';

  const renderStats = (bot) => (
    <div className="bot-stats">
      {bot.stats.map((s, i) => (
        <div className="bot-stat" key={i}>
          <b className={s.highlight ? 'up' : ''}>{s.value}</b>
          <small>{s.label}</small>
        </div>
      ))}
    </div>
  );

  const renderFreeCard = (bot) => (
    <article className="bot-card free" key={`free-${bot.id}`}>
      <div className="bot-head">
        <span className={`bot-tag ${tagClassOf(bot)}`}>{bot.tag}</span>
        <span className="lic-badge free">FREE EA</span>
      </div>
      <h3 className="bot-name">{bot.name}</h3>
      <p className="bot-desc">{bot.description}</p>
      {renderStats(bot)}
      <div className="bot-foot">
        <div className="bot-ctas single">
          <a href={tg(bot.name, `Free EA · Brokers: ${brokerNames}`, 'free')} target="_blank" rel="noopener noreferrer" className="btn btn-free">
            Get Free
          </a>
        </div>
      </div>
      <div className="ib-note">
        <span>🔒</span>
        <span>Free via IB · Locked to <strong>1 MT4/MT5 account ID</strong> · Brokers: <strong>{brokerNames}</strong></span>
      </div>
    </article>
  );

  const renderPaidCard = (bot) => (
    <article className="bot-card paid" key={`paid-${bot.id}`}>
      <div className="bot-head">
        <span className={`bot-tag ${tagClassOf(bot)}`}>{bot.tag}</span>
        <span className="lic-badge paid">PAID EA</span>
      </div>
      <h3 className="bot-name">{bot.name}</h3>
      <p className="bot-desc">{bot.description}</p>
      {renderStats(bot)}
      <div className="bot-foot">
        <div className="price">${bot.price} <small>/ {bot.priceLabel}</small></div>
        <div className="bot-ctas">
          <a href={tg(bot.name, `${bot.tag} · $${bot.price} ${bot.priceLabel}`, 'paid')} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
            Buy Now
          </a>
        </div>
      </div>
      <div className="paid-note">
        <span>✓</span>
        <span>No IB requirement · Works with <strong>any broker</strong> · No account lock</span>
      </div>
    </article>
  );

  return (
    <>
      <Header settings={settings} />

      <section className="hero">
        <div className="wrap hero-grid">
          <div>
            <div className="badge"><span className="dot"></span> {settings.heroBadge}</div>
            <h1>{settings.heroTitle} <span className="grad">{settings.heroTitleAccent}</span></h1>
            <p>{settings.heroSubtitle}</p>
            <div className="hero-cta">
              <a href="#free-eas" className="btn btn-free">Get Free EA</a>
              <a href="#paid-eas" className="btn btn-primary">Browse Paid EAs</a>
            </div>
          </div>
          <div className="hero-card">
            <div className="hero-card-head">
              <span>Live Account · EURUSD</span>
              <span className="live-tag">● LIVE</span>
            </div>
            <div className="metric-row"><span>Net Profit</span><span className="up">+$18,420.50</span></div>
            <div className="metric-row"><span>Win Rate</span><span className="up">71.4%</span></div>
            <div className="metric-row"><span>Profit Factor</span><span>2.31</span></div>
            <div className="metric-row"><span>Max Drawdown</span><span>8.2%</span></div>
            <div className="metric-row"><span>Trades (30d)</span><span>147</span></div>
            <div className="spark" aria-hidden="true">
              {[32,48,40,62,55,74,68,88,80,100].map((h,i)=><i key={i} style={{height:`${h}%`}}/>)}
            </div>
          </div>
        </div>
      </section>

      <div className="stats">
        <div className="wrap stats-grid">
          <div><div className="stat-num grad">{settings.statTraders}</div><div className="stat-label">Active Traders</div></div>
          <div><div className="stat-num grad">{settings.statBots}</div><div className="stat-label">EA Strategies</div></div>
          <div><div className="stat-num grad">{settings.statVolume}</div><div className="stat-label">Tracked Volume</div></div>
          <div><div className="stat-num grad">{settings.statSupport}</div><div className="stat-label">Support</div></div>
        </div>
      </div>

      <section id="bots" style={{paddingBottom:'40px'}}>
        <div className="wrap">
          <h2 className="section-title">Explore our EAs</h2>
          <p className="section-sub">Free and paid EAs are listed separately. Free EAs require an IB account with one of our partner brokers. Paid EAs work with any broker.</p>

          {/* FREE EAs */}
          <div id="free-eas" className="ea-divider free">
            <h3>Free EAs</h3>
            <div className="line"></div>
            <span className="count">{freeEas.length} available</span>
          </div>
          {freeEas.length === 0 ? (
            <p style={{color:'var(--muted)'}}>No free EAs currently available.</p>
          ) : (
            <div className="bot-grid">{freeEas.map(renderFreeCard)}</div>
          )}

          {/* PAID EAs */}
          <div id="paid-eas" className="ea-divider paid" style={{marginTop:'72px'}}>
            <h3>Paid EAs</h3>
            <div className="line"></div>
            <span className="count">{paidEas.length} available</span>
          </div>
          {paidEas.length === 0 ? (
            <p style={{color:'var(--muted)'}}>No paid EAs currently available.</p>
          ) : (
            <div className="bot-grid">{paidEas.map(renderPaidCard)}</div>
          )}

          <div className="order-note">
            <TgIcon size={18} />
            <div><b>How ordering works:</b> click <b>Get Free</b> to claim an IB-locked free license, or <b>Buy Now</b> for a broker-agnostic paid license. Order details are pre-filled in Telegram.</div>
          </div>
        </div>
      </section>

      <section id="features" style={{background:'var(--bg-2)',borderBlock:'1px solid var(--border)'}}>
        <div className="wrap">
          <h2 className="section-title">Built for serious traders</h2>
          <p className="section-sub">No black boxes. Every strategy is documented, testable, and yours to verify.</p>
          <div className="feat-grid">
            <div className="feat"><div className="feat-icon">📊</div><h3>Transparent Backtests</h3><p>Download full tick-data backtest reports with drawdown curves, trade lists, and optimization logs.</p></div>
            <div className="feat"><div className="feat-icon">⚙️</div><h3>MT4 &amp; MT5 Ready</h3><p>Compiled .ex4/.ex5 files plus optional source code. Install in under 5 minutes with our guide.</p></div>
            <div className="feat"><div className="feat-icon">🛡️</div><h3>Risk Controls Built In</h3><p>Equity stops, max daily loss, spread filters, and news blackout windows — all configurable.</p></div>
            <div className="feat"><div className="feat-icon">🔄</div><h3>Lifetime Updates</h3><p>Free version updates and parameter recalibrations as market conditions shift.</p></div>
            <div className="feat"><div className="feat-icon">🎓</div><h3>Setup &amp; Strategy Guide</h3><p>Step-by-step video walkthroughs plus a private Discord for live Q&amp;A and trade reviews.</p></div>
            <div className="feat"><div className="feat-icon">💬</div><h3>Real Human Support</h3><p>Reach an actual trader — not a bot — within 24 hours, 7 days a week.</p></div>
          </div>
        </div>
      </section>

      <section id="faq" style={{background:'var(--bg-2)',borderBlock:'1px solid var(--border)'}}>
        <div className="wrap">
          <h2 className="section-title" style={{textAlign:'center',marginBottom:'8px'}}>Questions?</h2>
          <p className="section-sub" style={{textAlign:'center',margin:'0 auto 48px'}}>Everything you need to know before claiming a free EA or buying a paid license.</p>
          <div className="faq">
            {faqs.map((item, i) => (
              <div className={`faq-item ${openFaq === i ? 'open' : ''}`} key={i}>
                <button className="faq-q" onClick={() => setOpenFaq(openFaq === i ? null : i)}>{item.q}</button>
                <div className="faq-a" style={{maxHeight: openFaq === i ? 400 : 0}}><p>{item.a}</p></div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section>
        <div className="wrap">
          <div className="cta-band">
            <h2>Ready to automate your edge?</h2>
            <p>Claim a free EA through one of our partner brokers, or buy a paid license to use any broker you like.</p>
            <div className="cta-buttons">
              <a href="/free-access" className="btn btn-free">Get Free EA</a>
              <a href="/pricing" className="btn btn-primary">See Paid Licenses</a>
            </div>
          </div>
        </div>
      </section>

      <Footer settings={settings} />
    </>
  );
}
