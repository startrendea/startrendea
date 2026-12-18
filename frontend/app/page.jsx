'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { api, tgSupportLink, SITE_NAME } from '@/lib/api';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import TgIcon from '@/components/TgIcon';

export default function Home() {
  const [products, setProducts] = useState([]);
  const [openFaq, setOpenFaq] = useState(null);

  useEffect(() => {
    api('/products').then(setProducts).catch(() => {});
  }, []);

  const freeEas = products.filter(p => p.active && (p.license_mode === 'free_ib' || p.license_mode === 'both'));
  const paidEas = products.filter(p => p.active && (p.license_mode === 'paid' || p.license_mode === 'both'));

  const faqs = [
    { q: 'How do I get a Free EA?', a: 'Register a customer account, then submit a Free EA application with your MT5 account number, broker company, and registered broker email. Our admin verifies your account in the broker IB report, then emails your license key bound to that MT5 account.' },
    { q: 'How do paid EA packages work?', a: 'Pick a subscription package (1, 2, 5+ licenses), upload your payment screenshot, and submit. After admin verifies the payment, you receive license keys by email. Any accounts you add now are bound immediately — remaining keys are unbound and you can assign accounts to them later in your portal.' },
    { q: 'Can I choose multiple brokers for the free EA?', a: 'Yes. When you apply for a free EA, we accept any of our partner brokers. The application requires the exact broker company name and registered email so we can verify it in the IB report.' },
    { q: 'Do I need programming knowledge to use these EAs?', a: "None at all. You get a compiled .ex5 file to drop onto a chart in MetaTrader 5, plus a video guide covering installation and inputs." },
    { q: 'Do you offer refunds?', a: "Because licenses are digital and delivered instantly, sales are final. Backtests and live results are published so you can verify performance up front." },
    { q: 'Will the EAs work forever?', a: "You get lifetime updates for the EA. Markets change, so position sizing and risk management remain your responsibility." },
  ];

  return (
    <div className="min-h-screen">
      <Header />

      {/* HERO */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(900px_400px_at_80%_-10%,rgba(0,179,255,0.10),transparent_60%),radial-gradient(700px_400px_at_10%_0%,rgba(0,214,143,0.08),transparent_60%)]" />
        <div className="relative max-w-6xl mx-auto px-6 py-20 grid md:grid-cols-2 gap-12 items-center">
          <div>
            <span className="inline-flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-bold px-3 py-1.5 rounded-full mb-6">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
              CENTRALIZED MT5 EA LICENSING
            </span>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight mb-6">
              Professional MT5 EAs with <span className="bg-gradient-to-r from-emerald-400 to-sky-400 bg-clip-text text-transparent">secure licensing</span>
            </h1>
            <p className="text-slate-400 text-lg mb-8 max-w-lg">
              Free EAs via verified broker IB account, or pick a paid subscription package (1, 2, 5+ licenses). Admin-approved keys are bound to your MT5 account, broker, and registered email. Telegram is for support only.
            </p>
            <div className="flex gap-3 flex-wrap">
              <Link href="#free-eas" className="bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold px-6 py-3 rounded-xl">Get Free EA</Link>
              <Link href="#paid-eas" className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold px-6 py-3 rounded-xl">Browse Paid Packages</Link>
              <a href={tgSupportLink('EA Support')} target="_blank" rel="noopener noreferrer"
                 className="border border-slate-700 hover:border-sky-500 text-white px-6 py-3 rounded-xl inline-flex items-center gap-2">
                <TgIcon size={14} /> Support
              </a>
            </div>
          </div>

          <div className="bg-gradient-to-b from-slate-900 to-slate-950 border border-slate-800 rounded-2xl p-6 shadow-2xl">
            <div className="flex justify-between items-center mb-5">
              <span className="text-sm text-slate-400">Live Account · EURUSD</span>
              <span className="text-xs font-bold text-emerald-400 bg-emerald-500/10 px-2 py-1 rounded">● LIVE</span>
            </div>
            {[
              ['Net Profit', '+$18,420.50', 'text-emerald-400'],
              ['Win Rate', '71.4%', 'text-emerald-400'],
              ['Profit Factor', '2.31', ''],
              ['Max Drawdown', '8.2%', ''],
              ['Trades (30d)', '147', ''],
            ].map(([label, val, cls]) => (
              <div key={label} className="flex justify-between py-2.5 border-b border-slate-800 text-sm last:border-0">
                <span className="text-slate-400">{label}</span>
                <span className={`font-semibold tabular-nums ${cls}`}>{val}</span>
              </div>
            ))}
            <div className="flex items-end gap-1 h-14 mt-4">
              {[32,48,40,62,55,74,68,88,80,100].map((h, i) => (
                <div key={i} className="flex-1 bg-gradient-to-t from-emerald-500/20 to-emerald-400 rounded-t" style={{height: `${h}%`}} />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* STATS BAR */}
      <div className="border-y border-slate-800 bg-slate-900/40 py-10">
        <div className="max-w-6xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          {[['3,200+','Active Traders'],['9','EA Strategies'],['$4.1M','Tracked Volume'],['24/7','Support']].map(([n,l]) => (
            <div key={l}>
              <div className="text-2xl md:text-3xl font-extrabold bg-gradient-to-r from-emerald-400 to-sky-400 bg-clip-text text-transparent">{n}</div>
              <div className="text-xs text-slate-400 mt-1">{l}</div>
            </div>
          ))}
        </div>
      </div>

      {/* FREE EAs */}
      <section id="free-eas" className="max-w-6xl mx-auto px-6 py-16">
        <h2 className="text-2xl md:text-3xl font-bold text-amber-400 mb-2">Free EAs (via IB account)</h2>
        <p className="text-slate-400 mb-8 text-sm max-w-2xl">
          Apply with your MT5 account number, broker company, and registered broker email. Admin verifies your account in the broker IB report and emails you a bound license key. Free licenses are locked to 1 MT5 account ID.
        </p>
        <div className="grid md:grid-cols-3 gap-6">
          {freeEas.map(p => (
            <div key={p.id} className="bg-slate-900 border border-amber-500/25 hover:border-amber-500/60 transition rounded-2xl p-6 flex flex-col">
              <div className="flex justify-between items-center mb-3">
                <span className="text-xs font-bold text-amber-400">{p.code}</span>
                <span className="text-[10px] font-bold bg-amber-500/15 text-amber-400 px-2 py-0.5 rounded">FREE EA</span>
              </div>
              <h3 className="text-xl font-bold mb-2">{p.name}</h3>
              <p className="text-slate-400 text-sm flex-1 mb-5">{p.description}</p>
              <Link href={`/portal/apply?product_id=${p.id}&mode=free`}
                    className="bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold py-2.5 rounded-lg text-center">
                Apply Free EA
              </Link>
            </div>
          ))}
          {freeEas.length === 0 && <p className="text-slate-500 text-sm col-span-3">No free EAs currently available.</p>}
        </div>
      </section>

      {/* PAID EAs */}
      <section id="paid-eas" className="max-w-6xl mx-auto px-6 py-16">
        <h2 className="text-2xl md:text-3xl font-bold text-emerald-400 mb-2">Paid EAs — Choose Your Package</h2>
        <p className="text-slate-400 mb-8 text-sm max-w-2xl">
          Select a subscription package below (1 License, 2 Licenses, 5 Licenses…). Upload your payment screenshot and admin will issue the matching number of keys — bound to your MT5 account, broker, and broker email. Any accounts you don't assign now become unbound keys you can assign later in the portal.
        </p>
        <div className="grid md:grid-cols-3 gap-6">
          {paidEas.map(p => {
            const plans = (p.plans || []).filter(pl => pl.active !== false);
            return (
              <div key={p.id} className="bg-slate-900 border border-emerald-500/25 hover:border-emerald-500/60 transition rounded-2xl p-6 flex flex-col">
                <div className="flex justify-between items-center mb-3">
                  <span className="text-xs font-bold text-emerald-400">{p.code}</span>
                  <span className="text-[10px] font-bold bg-emerald-500/15 text-emerald-400 px-2 py-0.5 rounded">PAID EA</span>
                </div>
                <h3 className="text-xl font-bold mb-2">{p.name}</h3>
                <p className="text-slate-400 text-sm mb-5">{p.description}</p>
                {plans.length > 0 ? (
                  <div className="space-y-2">
                    {plans.map(pl => (
                      <Link key={pl.id} href={`/portal/apply?product_id=${p.id}&mode=paid&plan_id=${pl.id}`}
                            className="block border border-slate-700 hover:border-emerald-500 rounded-xl p-3 transition">
                        <div className="flex justify-between items-center gap-2">
                          <span className="font-semibold text-sm">{pl.name}</span>
                          <span className="font-extrabold text-emerald-400">${pl.price_usd}</span>
                        </div>
                        <div className="text-[11px] text-slate-400 mt-1">
                          {pl.license_quantity} license{pl.license_quantity > 1 ? 's' : ''} · {pl.description || 'Assign accounts now or later'}
                        </div>
                      </Link>
                    ))}
                  </div>
                ) : (
                  <div className="text-sm text-slate-500">No packages configured yet.</div>
                )}
              </div>
            );
          })}
          {paidEas.length === 0 && <p className="text-slate-500 text-sm col-span-3">No paid EAs currently available.</p>}
        </div>
      </section>

      {/* FEATURES */}
      <section className="border-y border-slate-800 bg-slate-900/40 py-16">
        <div className="max-w-6xl mx-auto px-6">
          <h2 className="text-2xl md:text-3xl font-bold mb-2">Built for serious traders</h2>
          <p className="text-slate-400 mb-10 text-sm max-w-2xl">No black boxes. Every EA is documented, testable, and securely licensed.</p>
          <div className="grid md:grid-cols-3 gap-5">
            {[
              ['📊','Transparent Backtests','Full tick-data backtest reports with drawdown curves and trade lists.'],
              ['⚙️','MT4 & MT5 Ready','Compiled .ex5 files and 5-minute installation guides.'],
              ['🛡️','Binding Lock','Keys bind to a specific MT5 account + broker + email.'],
              ['🔄','Lifetime Updates','Free updates and parameter recalibration for the life of the EA.'],
              ['🎓','Setup & Strategy Guide','Video walkthroughs plus private Discord access for EA buyers.'],
              ['💬','Telegram Support','Reach our team 24/7 on Telegram for setup and licensing help.'],
            ].map(([icon, title, desc]) => (
              <div key={title} className="bg-slate-950/60 border border-slate-800 rounded-xl p-5">
                <div className="w-10 h-10 rounded-lg bg-emerald-500/10 text-emerald-400 grid place-items-center text-lg mb-3">{icon}</div>
                <h3 className="font-bold mb-1.5">{title}</h3>
                <p className="text-slate-400 text-sm">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="max-w-6xl mx-auto px-6 py-16">
        <h2 className="text-2xl md:text-3xl font-bold mb-2">How It Works</h2>
        <p className="text-slate-400 mb-10 text-sm">From signup to activation in four steps.</p>
        <div className="grid md:grid-cols-4 gap-5">
          {[
            ['1','Sign up','Create your STARTREND customer account.'],
            ['2','Apply','Submit your MT5 account + broker + registered email. Add payment screenshot for paid packages.'],
            ['3','Admin verifies','We check your account in the broker IB report (free) or verify your payment (paid).'],
            ['4','Get key & activate','Key(s) are emailed, bound to your MT5 account. Paste into EA input to activate.'],
          ].map(([n, t, d]) => (
            <div key={n} className="bg-slate-900 border border-slate-800 rounded-xl p-5">
              <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-amber-400 to-amber-500 text-slate-950 grid place-items-center font-extrabold mb-3">{n}</div>
              <h3 className="font-bold mb-1">{t}</h3>
              <p className="text-slate-400 text-sm">{d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="border-y border-slate-800 bg-slate-900/40 py-16">
        <div className="max-w-3xl mx-auto px-6">
          <h2 className="text-2xl md:text-3xl font-bold text-center mb-2">Questions?</h2>
          <p className="text-slate-400 text-center mb-10 text-sm">Everything you need to know before buying or claiming a free license.</p>
          <div>
            {faqs.map((f, i) => (
              <div key={i} className="border-b border-slate-800">
                <button onClick={() => setOpenFaq(openFaq === i ? null : i)}
                        className="w-full text-left py-5 pr-10 relative text-base font-semibold hover:text-emerald-400 transition">
                  {f.q}
                  <span className={`absolute right-0 top-1/2 -translate-y-1/2 text-xl text-emerald-400 transition-transform ${openFaq === i ? 'rotate-45' : ''}`}>+</span>
                </button>
                <div className={`overflow-hidden transition-all ${openFaq === i ? 'max-h-96 pb-5' : 'max-h-0'}`}>
                  <p className="text-sm text-slate-400">{f.a}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-4xl mx-auto px-6 py-16">
        <div className="bg-gradient-to-br from-emerald-500/10 to-sky-500/10 border border-emerald-500/30 rounded-3xl p-10 md:p-14 text-center">
          <h2 className="text-2xl md:text-3xl font-bold mb-3">Ready to automate your edge?</h2>
          <p className="text-slate-400 mb-8 max-w-lg mx-auto">Claim a free EA through one of our partner brokers, or buy a paid package to use any broker you like.</p>
          <div className="flex gap-3 justify-center flex-wrap">
            <Link href="/portal/register" className="bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold px-6 py-3 rounded-xl">Get Free EA</Link>
            <Link href="#paid-eas" className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold px-6 py-3 rounded-xl">See Paid Packages</Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
