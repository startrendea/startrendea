'use client';
import Link from 'next/link';
import { useState } from 'react';
import { tgSupportLink, SITE_NAME } from '@/lib/api';
import TgIcon from './TgIcon';

export default function Header() {
  const [open, setOpen] = useState(false);
  return (
    <header className="border-b border-slate-800 bg-slate-950/90 sticky top-0 z-40 backdrop-blur">
      <nav className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        <Link href="/" className="font-extrabold text-lg tracking-tight flex items-center gap-2">
          <span className="w-7 h-7 rounded-lg bg-emerald-500 text-slate-950 grid place-items-center font-black">⚡</span>
          {SITE_NAME}
        </Link>

        <button className="sm:hidden text-2xl" onClick={() => setOpen(!open)} aria-label="Menu">☰</button>

        <div className={`${open ? 'flex' : 'hidden'} sm:flex flex-col sm:flex-row absolute sm:static left-0 right-0 top-16 sm:top-auto bg-slate-950 sm:bg-transparent border-b sm:border-0 border-slate-800 p-4 sm:p-0 gap-4 sm:gap-6 items-start sm:items-center text-sm`}>
          <Link href="/#free-eas" className="text-slate-300 hover:text-white" onClick={() => setOpen(false)}>Free EAs</Link>
          <Link href="/#paid-eas" className="text-slate-300 hover:text-white" onClick={() => setOpen(false)}>Paid EAs</Link>
          <Link href="/#faq" className="text-slate-300 hover:text-white" onClick={() => setOpen(false)}>FAQ</Link>
          <Link href="/portal/login" className="text-slate-300 hover:text-white" onClick={() => setOpen(false)}>Customer Portal</Link>
          <a href={tgSupportLink('General Support')} target="_blank" rel="noopener noreferrer"
             className="bg-sky-500 hover:bg-sky-400 text-white font-semibold px-4 py-2 rounded-lg inline-flex items-center gap-2">
            <TgIcon size={14} /> Telegram Support
          </a>
        </div>
      </nav>
    </header>
  );
}
