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

  const faqs = [
    { q: 'How does the free-via-IB license work?', a: "Open a verified account with our partner broker using the IB link on our Free Access page, then message us on Telegram with your MT4/MT5 account number. We issue you a free license locked to that one trading account ID. It's a real, lifetime license — just tied to trading through the broker we partner with." },
    { q: 'Can I get the EA free without an IB account?', a: 'No — the free license is exclusive to our IB referral program. If you prefer to trade with any broker you like, buy a paid license — those have no broker restriction.' },
    { q: 'Do I need programming knowledge to use these bots?', a: "None at all. You'll get compiled files ready to drag onto a chart in MT4/MT5, plus a video walkthrough covering installation, settings, and risk configuration." },
    { q: 'What happens if I close my IB account?', a: "The free license is tied to your verified MT4/MT5 account ID. If you close that account, the license stops working. You can either open another verified account with the same broker, or buy a paid license to use it anywhere." },
    { q: 'Do you offer a refund policy?', a: "Because these are digital products delivered instantly, sales are final. That's why we publish full backtests and live results before you buy. Message us on Telegram with any pre-sale questions." },
    { q: 'Will the bots work forever?', a: 'Markets change, and so do strategies. You get free updates for the life of the product, and we recalibrate parameters periodically. No strategy works in every market regime — position sizing and risk management are always your responsibility.' },
  ];

  const renderEaCard = (bot) => {
    const tagClass = bot.tagClass === 'scalp' ? 'scalp' : bot.tagClass === 'swing' ? 'swing' : '';
    const showFree = bot.licenseType === 'free_ib' || bot.licenseType === 'both';
    const showPaid = bot.licenseType === 'paid' || bot.licenseType === 'both';
    const licLabel = bot.licenseType === 'both' ? 'FREE + PAID' : bot.licenseType === 'free_ib' ? 'FREE VIA IB' : 'PAID';
    const effectiveBroker = bot.ibBroker || settings.ibBrokerGlobal;
    const paidMeta = `${bot.tag} · $${bot.price} ${bot.priceLabel}`;
    const freeMeta = `${bot.tag} · free via ${effectiveBroker} IB`;
    return (
      <article className="bot-card" key={bot.id}>
        <div className="bot-head">
          <span className={`bot-tag ${tagClass}`}>{bot.tag}</span>
          <span className={`lic-badge ${bot.licenseType === 'both' ? 'both' : bot.licenseType === 'free_ib' ? 'free' : 'paid'}`}>{licLabel}</span>
        </div>
        <h3 className="bot-name">{bot.name}</h3>
        <p className="bot-desc">{bot.description}</p>
        <div className="bot-stats">
          {bot.stats.map((s, i) => (
            <div className="bot-stat" key={i}>
              <b className={s.highlight ? 'up' : ''}>{s.value}</b>
              <small>{s.label}</small>
            </div>
          ))}
        </div>
        <div className="bot-foot">
          {showPaid && <div className="price">${bot.price} <small>/ {bot.priceLabel}</small></div>}
          <div className="bot-ctas">
            {showFree && (
              <a href={tg(bot.name, freeMeta, 'free')} target="_blank" rel="noopener noreferrer" className="btn btn-free">
                Free via IB
              </a>
            )}
            {showPaid && (
              <a href={tg(bot.name, paidMeta, 'paid')} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
                Buy Now
              </a>
            )}
          </div>
        </div>
        {showFree && (
          <div className="ib-note">
            <span>🔒</span>
            <span>Free license locked to <strong>1 account ID</strong> · Broker: <strong>{effectiveBroker}</strong></span>
          </div>
        )}
      </article>
    );
  };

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
              <a href="#bots" className="btn btn-primary">Browse EAs</a>
              <a href="/free-access" className="btn btn-free">Get Free via IB</a>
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

      <section id="bots">
        <div className="wrap">
          <h2 className="section-title">All EAs</h2>
          <p className="section-sub">Every system ships with a full backtest report and a documented risk profile. Some are free via IB, some are paid — most offer both.</p>
          <div className="bot-grid">
            {bots.map(renderEaCard)}
          </div>
          <div className="order-note">
            <TgIcon size={18} />
            <div><b>How ordering works:</b> click <b>Free via IB</b> to get a no-cost license tied to a verified partner-broker account. Click <b>Buy Now</b> for a broker-agnostic paid license. Either way, order details are pre-filled in Telegram.</div>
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
          <p className="section-sub" style={{textAlign:'center',margin:'0 auto 48px'}}>Everything you need to know before buying or claiming a free license.</p>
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
            <p>Claim a free license through our partner broker, or buy a paid license to use any broker you like.</p>
            <div className="cta-buttons">
              <a href="/free-access" className="btn btn-free">Get Free via IB</a>
              <a href="/pricing" className="btn btn-primary">See Paid Licenses</a>
            </div>
          </div>
        </div>
      </section>

      <Footer settings={settings} />
    </>
  );
}
