import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { getBots, saveBots } from '@/lib/kv';

function authorized() {
  return cookies().get('admin_session')?.value === process.env.ADMIN_SESSION_SECRET;
}

export async function PUT(request, { params }) {
  if (!authorized()) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const updates = await request.json();
  const bots = await getBots();
  const idx = bots.findIndex(b => b.id === params.id);
  if (idx === -1) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  bots[idx] = { ...bots[idx], ...updates, id: bots[idx].id };
  await saveBots(bots);
  return NextResponse.json({ ok: true, bot: bots[idx] });
}

export async function DELETE(request, { params }) {
  if (!authorized()) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const bots = await getBots();
  await saveBots(bots.filter(b => b.id !== params.id));
  return NextResponse.json({ ok: true });
}
