'use client';
import { buildTelegramLink } from '@/lib/tg';

export default function Footer({ settings }) {
  const brand = settings.brandName;
  const tg = (subject, meta, type) => buildTelegramLink(settings.telegramUsername, brand, subject, meta, type);
  return (
    <footer>
      <div className="wrap">
        <div className="foot-grid">
          <div className="foot-brand">
            <a href="/" className="logo"><div className="logo-mark">⚡</div> {brand}</a>
            <p>{settings.footerAbout}</p>
          </div>
          <div>
            <h4>Products</h4>
            <a href="/#bots">All EAs</a>
            <a href="/free-access">Free via IB</a>
            <a href="/pricing">Paid Licenses</a>
          </div>
          <div>
            <h4>Company</h4>
            <a href="/#features">About</a>
            <a href={tg('Support / General Question', 'Footer contact', 'general')} target="_blank" rel="noopener noreferrer">Contact</a>
            <a href="/pricing">Affiliates</a>
            <a href="/#faq">FAQ</a>
          </div>
          <div>
            <h4>Legal</h4>
            <a href="/#faq">Terms of Service</a>
            <a href="/#faq">Privacy Policy</a>
            <a href="/#faq">Refund Policy</a>
            <a href="/#faq">Risk Disclosure</a>
          </div>
        </div>
        <div className="risk">
          <strong>RISK WARNING:</strong> Trading foreign exchange on margin carries a high level of risk and may not be suitable for all investors. Past performance of any trading system is not indicative of future results. You could lose more than your initial deposit. These products are software tools, not investment advice. Free-via-IB licenses require account verification under our partner broker and are locked to one trading account. Only trade with capital you can afford to lose.
        </div>
        <div className="foot-bottom">
          <span>© {new Date().getFullYear()} {brand}. All rights reserved.</span>
          <span>Built for MT4 &amp; MT5</span>
        </div>
      </div>
    </footer>
  );
}
