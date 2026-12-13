import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { getBots, saveBots } from '@/lib/kv';

function authorized() {
  return cookies().get('admin_session')?.value === process.env.ADMIN_SESSION_SECRET;
}

export async function POST(request) {
  if (!authorized()) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const bot = await request.json();
  if (!bot.name) return NextResponse.json({ error: 'Name required' }, { status: 400 });
  bot.id = bot.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || `bot-${Date.now()}`;
  const bots = await getBots();
  if (bots.some(b => b.id === bot.id)) bot.id += '-' + Date.now();
  bots.push(bot);
  await saveBots(bots);
  return NextResponse.json({ ok: true, bot });
}
