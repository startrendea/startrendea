import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { getTiers, saveTiers } from '@/lib/kv';

function authorized() {
  return cookies().get('admin_session')?.value === process.env.ADMIN_SESSION_SECRET;
}

export async function PUT(request, { params }) {
  if (!authorized()) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const updates = await request.json();
  const tiers = await getTiers();
  const idx = tiers.findIndex(t => t.id === params.id);
  if (idx === -1) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  tiers[idx] = { ...tiers[idx], ...updates, id: tiers[idx].id };
  await saveTiers(tiers);
  return NextResponse.json({ ok: true, tier: tiers[idx] });
}

export async function DELETE(request, { params }) {
  if (!authorized()) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const tiers = await getTiers();
  await saveTiers(tiers.filter(t => t.id !== params.id));
  return NextResponse.json({ ok: true });
}
