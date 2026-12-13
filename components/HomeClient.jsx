'use client';
import { useState } from 'react';

function buildTelegramLink(username, brand, subject, meta) {
  const msg = `Hi ${brand}! 👋\n\nI'd like to order:\n🧩 Product: ${subject}\n💰 Details: ${meta}\n\nPlatform: MT4 / MT5 (please confirm)\nBroker: \nAccount size: \n\nPlease send me the payment link and setup instructions. Thanks!`;
  return `https://t.me/${username}?text=${encodeURIComponent(msg)}`;
}

function TgIcon({ size = 16 }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size}>
      <path d="M9.04 15.47 8.7 20.3c.5 0 .72-.21.98-.47l2.36-2.26 4.9 3.58c.9.5 1.54.24 1.78-.83l3.22-15.05c.3-1.33-.48-1.85-1.36-1.52L1.36 10.7c-1.29.5-1.28 1.22-.22 1.55l4.68 1.46L16.7 6.7c.5-.33.96-.15.58.18z" />
    </svg>
  );
}

export default function HomeClient({ bots, settings }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState(null);

  const tg = (subject, meta) => buildTelegramLink(settings.telegramUsername, settings.brandName, subject, meta);
  const brand = settings.brandName;

  const faqs = [
    { q: 'How does the order process work?', a: "Click any buy button and you'll be redirected to our Telegram chat with your selected product, its type, and the price already included in the message. Just hit send, confirm your platform (MT4 or MT5), and we'll reply with a secure payment link." },
    { q: 'Do I need programming knowledge to use these bots?', a: "None at all. You'll get compiled files ready to drag onto a chart in MT4/MT5, plus a video walkthrough covering installation, settings, and risk configuration." },
    { q: 'What broker and account size do I need?', a: 'Any broker with low spreads and a standard MT4/MT5 account works. We recommend a minimum of $500–$1,000 for the scalping bot and $1,000+ for the swing system. A VPS is recommended for 24/7 operation.' },
    { q: 'Can I see real live results?', a: 'Yes — every bot page links to a verified Myfxbook / FX Blue account showing live forward-test performance, updated in real time.' },
    { q: 'Do you offer a refund policy?', a: "Because these are digital products delivered instantly, sales are final. That's why we publish full backtests and live results before you buy. Message us on Telegram with any pre-sale questions." },
    { q: 'Will the bots work forever?', a: 'Markets change, and so do strategies. You get free updates for the life of the product, and we recalibrate parameters periodically. No strategy works in every market regime — position sizing and risk management are always your responsibility.' },
  ];

  return (
    <>
      <header>
        <nav className="wrap">
          <a href="/" className="logo"><div className="logo-mark">⚡</div> {brand}</a>
          <button className="burger" onClick={() => setMenuOpen(!menuOpen)} aria-label="Menu">☰</button>
          <div className={`nav-links ${menuOpen ? 'open' : ''}`}>
            <a href="#bots" onClick={() => setMenuOpen(false)}>Bots</a>
            <a href="#features" onClick={() => setMenuOpen(false)}>Features</a>
            <a href="#pricing" onClick={() => setMenuOpen(false)}>Pricing</a>
            <a href="#faq" onClick={() => setMenuOpen(false)}>FAQ</a>
            <a href={tg('General Inquiry', 'Website header CTA')} target="_blank" rel="noopener noreferrer" className="btn btn-tg">
              <TgIcon /> Telegram
            </a>
          </div>
        </nav>
      </header>

      <section className="hero">
        <div className="wrap hero-grid">
          <div>
            <div className="badge"><span className="dot"></span> {settings.heroBadge}</div>
            <h1>{settings.heroTitle} <span className="grad">{settings.heroTitleAccent}</span></h1>
            <p>{settings.heroSubtitle}</p>
            <div className="hero-cta">
              <a href="#bots" className="btn btn-primary">Browse Bots</a>
              <a href="#features" className="btn btn-ghost">How It Works</a>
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
          <div><div className="stat-num grad">{settings.statBots}</div><div className="stat-label">Bot Strategies</div></div>
          <div><div className="stat-num grad">{settings.statVolume}</div><div className="stat-label">Tracked Volume</div></div>
          <div><div className="stat-num grad">{settings.statSupport}</div><div className="stat-label">Support</div></div>
        </div>
      </div>

      <section id="bots">
        <div className="wrap">
          <h2 className="section-title">Meet the bots</h2>
          <p className="section-sub">Every system ships with a full backtest report, live forward-test results, and a documented risk profile.</p>
          <div className="bot-grid">
            {bots.map(bot => {
              const tagClass = bot.tagClass === 'scalp' ? 'scalp' : bot.tagClass === 'swing' ? 'swing' : '';
              const meta = `${bot.tag} · $${bot.price} ${bot.priceLabel}`;
              return (
                <article className="bot-card" key={bot.id}>
                  <span className={`bot-tag ${tagClass}`}>{bot.tag}</span>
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
                    <div className="price">${bot.price} <small>/ {bot.priceLabel}</small></div>
                    <a href={tg(bot.name, meta)} target="_blank" rel="noopener noreferrer" className="btn btn-tg">
                      <TgIcon /> Buy Now
                    </a>
                  </div>
                  <div className="tg-hint"><TgIcon size={12} /> Order details sent automatically via Telegram</div>
                </article>
              );
            })}
          </div>
          <div className="order-note">
            <TgIcon size={18} />
            <div><b>How ordering works:</b> click any "Buy Now" button and you'll be taken straight to our Telegram chat with the bot name, type, and price already filled in. We confirm your platform (MT4/MT5) and send a secure payment link — usually within minutes.</div>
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

      <section id="pricing">
        <div className="wrap">
          <h2 className="section-title">Simple pricing</h2>
          <p className="section-sub">Buy once, own forever. No subscriptions, no hidden fees. All orders are completed via Telegram.</p>
          <div className="price-grid">
            <div className="tier">
              <h3>Single Bot</h3>
              <div className="tier-price">$249 <small>one-time</small></div>
              <p className="tier-note">Pick any one strategy.</p>
              <ul><li>1 bot (MT4 or MT5)</li><li>Compiled files</li><li>Backtest report</li><li>Setup video guide</li><li>30-day email support</li></ul>
              <a href={tg('Single Bot License', '$249 one-time · bot to be selected')} target="_blank" rel="noopener noreferrer" className="btn btn-tg"><TgIcon /> Choose on Telegram</a>
            </div>
            <div className="tier featured">
              <h3>Pro Bundle</h3>
              <div className="tier-price">$599 <small>one-time</small></div>
              <p className="tier-note">All 3 bots + source code.</p>
              <ul><li>All 3 strategies</li><li>MT4 + MT5 versions</li><li>Full source code</li><li>Private Discord access</li><li>Lifetime updates</li><li>Priority support</li></ul>
              <a href={tg('Pro Bundle', '$599 one-time · 3 bots + source code')} target="_blank" rel="noopener noreferrer" className="btn btn-tg"><TgIcon /> Get the Bundle</a>
            </div>
            <div className="tier">
              <h3>White Label</h3>
              <div className="tier-price">$1,499 <small>one-time</small></div>
              <p className="tier-note">For resellers &amp; prop firms.</p>
              <ul><li>Everything in Pro Bundle</li><li>Rebranding rights</li><li>Custom parameter presets</li><li>1-on-1 onboarding call</li><li>Commercial license</li></ul>
              <a href={tg('White Label License', '$1,499 one-time · reseller / prop firm')} target="_blank" rel="noopener noreferrer" className="btn btn-tg"><TgIcon /> Contact Sales</a>
            </div>
          </div>
        </div>
      </section>

      <section id="faq" style={{background:'var(--bg-2)',borderBlock:'1px solid var(--border)'}}>
        <div className="wrap">
          <h2 className="section-title" style={{textAlign:'center',marginBottom:'8px'}}>Questions?</h2>
          <p className="section-sub" style={{textAlign:'center',margin:'0 auto 48px'}}>Everything you need to know before buying.</p>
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
            <p>Join thousands of traders running {brand} systems around the clock.</p>
            <a href="#pricing" className="btn btn-primary">Get Started Today</a>
          </div>
        </div>
      </section>

      <footer>
        <div className="wrap">
          <div className="foot-grid">
            <div className="foot-brand">
              <a href="/" className="logo"><div className="logo-mark">⚡</div> {brand}</a>
              <p>{settings.footerAbout}</p>
            </div>
            <div>
              <h4>Products</h4>
              {bots.slice(0,3).map(b => <a key={b.id} href="#bots">{b.name}</a>)}
              <a href="#pricing">Pro Bundle</a>
            </div>
            <div>
              <h4>Company</h4>
              <a href="#features">About</a>
              <a href={tg('Support / General Question', 'Footer contact')} target="_blank" rel="noopener noreferrer">Contact</a>
              <a href="#pricing">Affiliates</a>
              <a href="#faq">Blog</a>
            </div>
            <div>
              <h4>Legal</h4>
              <a href="#faq">Terms of Service</a>
              <a href="#faq">Privacy Policy</a>
              <a href="#faq">Refund Policy</a>
              <a href="#faq">Risk Disclosure</a>
            </div>
          </div>
          <div className="risk">
            <strong>RISK WARNING:</strong> Trading foreign exchange on margin carries a high level of risk and may not be suitable for all investors. Past performance of any trading system is not indicative of future results. You could lose more than your initial deposit. These products are software tools, not investment advice. Only trade with capital you can afford to lose.
          </div>
          <div className="foot-bottom">
            <span>© {new Date().getFullYear()} {brand}. All rights reserved.</span>
            <span>Built for MT4 &amp; MT5</span>
          </div>
        </div>
      </footer>
    </>
  );
}
