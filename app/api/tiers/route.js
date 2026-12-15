import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { getTiers, saveTiers } from '@/lib/kv';

function authorized() {
  return cookies().get('admin_session')?.value === process.env.ADMIN_SESSION_SECRET;
}

export async function POST(request) {
  if (!authorized()) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const tier = await request.json();
  if (!tier.name) return NextResponse.json({ error: 'Name required' }, { status: 400 });
  tier.id = tier.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || `tier-${Date.now()}`;
  const tiers = await getTiers();
  if (tiers.some(t => t.id === tier.id)) tier.id += '-' + Date.now();
  tiers.push(tier);
  await saveTiers(tiers);
  return NextResponse.json({ ok: true, tier });
}
