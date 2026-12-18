'use client';
import Link from 'next/link';
import { SITE_NAME, tgSupportLink } from '@/lib/api';

export default function Footer() {
  return (
    <footer className="border-t border-slate-800 bg-slate-950 pt-14 pb-8 mt-16">
      <div className="max-w-6xl mx-auto px-6">
        <div className="grid md:grid-cols-4 gap-10 mb-10">
          <div>
            <div className="font-extrabold text-lg flex items-center gap-2 mb-3">
              <span className="w-7 h-7 rounded-lg bg-emerald-500 text-slate-950 grid place-items-center font-black">⚡</span>
              {SITE_NAME}
            </div>
            <p className="text-sm text-slate-400">Centralized licensing platform for MetaTrader 5 Expert Advisors.</p>
          </div>
          <div>
            <h4 className="text-xs uppercase tracking-wider text-slate-500 mb-3 font-bold">Products</h4>
            <Link href="/#free-eas" className="block text-sm text-slate-300 hover:text-emerald-400 py-1">Free EAs</Link>
            <Link href="/#paid-eas" className="block text-sm text-slate-300 hover:text-emerald-400 py-1">Paid EAs</Link>
            <Link href="/portal/dashboard" className="block text-sm text-slate-300 hover:text-emerald-400 py-1">My Licenses</Link>
          </div>
          <div>
            <h4 className="text-xs uppercase tracking-wider text-slate-500 mb-3 font-bold">Support</h4>
            <a href={tgSupportLink('Help Request')} target="_blank" rel="noopener noreferrer"
               className="block text-sm text-slate-300 hover:text-emerald-400 py-1">Telegram Support</a>
            <Link href="/#faq" className="block text-sm text-slate-300 hover:text-emerald-400 py-1">FAQ</Link>
          </div>
          <div>
            <h4 className="text-xs uppercase tracking-wider text-slate-500 mb-3 font-bold">Legal</h4>
            <Link href="/#faq" className="block text-sm text-slate-300 hover:text-emerald-400 py-1">Risk Disclosure</Link>
            <Link href="/#faq" className="block text-sm text-slate-300 hover:text-emerald-400 py-1">Terms</Link>
            <Link href="/#faq" className="block text-sm text-slate-300 hover:text-emerald-400 py-1">Privacy</Link>
          </div>
        </div>

        <div className="bg-red-500/5 border border-red-500/25 rounded-xl p-4 mb-6 text-xs text-red-200/80">
          <strong className="text-red-400">RISK WARNING:</strong> Trading foreign exchange on margin carries a high level of risk and may not be suitable for all investors. Past performance of any trading system is not indicative of future results. You could lose more than your initial deposit. Free-via-IB licenses require a verified account with one of our partner brokers and are locked to 1 MT5 account ID. Paid licenses are also bound to a specific MT5 account + broker. Only trade with capital you can afford to lose.
        </div>

        <div className="text-center text-xs text-slate-500">© {new Date().getFullYear()} {SITE_NAME}. All rights reserved.</div>
      </div>
    </footer>
  );
}
