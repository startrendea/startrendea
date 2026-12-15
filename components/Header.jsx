'use client';
import { useState } from 'react';
import { buildTelegramLink } from '@/lib/tg';
import TgIcon from './TgIcon';

export default function Header({ settings }) {
  const [open, setOpen] = useState(false);
  const brand = settings.brandName;
  const tg = () => buildTelegramLink(settings.telegramUsername, brand, 'General Inquiry', 'Website header CTA', 'general');
  return (
    <header>
      <nav className="wrap">
        <a href="/" className="logo"><div className="logo-mark">⚡</div> {brand}</a>
        <button className="burger" onClick={() => setOpen(!open)} aria-label="Menu">☰</button>
        <div className={`nav-links ${open ? 'open' : ''}`}>
          <a href="/#free-eas" onClick={() => setOpen(false)}>Free EAs</a>
          <a href="/#paid-eas" onClick={() => setOpen(false)}>Paid EAs</a>
          <a href="/free-access" onClick={() => setOpen(false)}>Free Access</a>
          <a href="/pricing" onClick={() => setOpen(false)}>Pricing</a>
          <a href="/#faq" onClick={() => setOpen(false)}>FAQ</a>
          <a href={tg()} target="_blank" rel="noopener noreferrer" className="btn btn-tg">
            <TgIcon /> Telegram
          </a>
        </div>
      </nav>
    </header>
  );
}
