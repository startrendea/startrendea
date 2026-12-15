'use client';
import { buildTelegramLink } from '@/lib/tg';
import TgIcon from './TgIcon';
import Header from './Header';
import Footer from './Footer';

export default function PricingClient({ tiers, settings }) {
  const brand = settings.brandName;
  const tg = (subject, meta) => buildTelegramLink(settings.telegramUsername, brand, subject, meta, 'paid');
  return (
    <>
      <Header settings={settings} />
      <div className="subpage-hero">
        <div className="wrap">
          <div className="badge"><span className="dot"></span> No broker restriction</div>
          <h1>Paid <span className="grad">licenses</span></h1>
          <p>Buy once, own forever. No IB requirement, no broker lock. If you'd rather trade through our partner broker, see <a href="/free-access" style={{color:'var(--gold)',textDecoration:'underline'}}>Free Access</a> instead.</p>
        </div>
      </div>

      <section style={{paddingTop:'40px'}}>
        <div className="wrap">
          <div className="price-grid">
            {tiers.map(tier => (
              <div className={`tier ${tier.featured ? 'featured' : ''}`} key={tier.id}>
                <h3>{tier.name}</h3>
                <div className="tier-price">${tier.price} <small>{tier.priceLabel}</small></div>
                <p className="tier-note">{tier.note}</p>
                <ul>
                  {tier.features.map((f, i) => <li key={i}>{f}</li>)}
                </ul>
                <a href={tg(tier.name, `$${tier.price} ${tier.priceLabel}`)} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
                  <TgIcon /> Buy on Telegram
                </a>
              </div>
            ))}
          </div>
          <div className="order-note">
            <TgIcon size={18} />
            <div><b>Individual EA pricing:</b> each EA also has its own paid license (visible on each EA card on the <a href="/#bots" style={{color:'var(--accent)',textDecoration:'underline'}}>home page</a>). The tiers above are for buyers who want multiple accounts, white-label rights, or the source code.</div>
          </div>
          <div className="req-note" style={{marginTop:'24px'}}>
            <TgIcon size={18} />
            <div><strong>Want it free?</strong> You can get eligible EAs at no cost via our IB referral program. <a href="/free-access" style={{color:'var(--gold)',textDecoration:'underline'}}>See Free Access →</a></div>
          </div>
        </div>
      </section>
      <Footer settings={settings} />
    </>
  );
}
