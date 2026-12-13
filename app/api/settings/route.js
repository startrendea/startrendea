import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { getSettings, saveSettings } from '@/lib/kv';

function authorized() {
  return cookies().get('admin_session')?.value === process.env.ADMIN_SESSION_SECRET;
}

export async function PUT(request) {
  if (!authorized()) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const updates = await request.json();
  const current = await getSettings();
  await saveSettings({ ...current, ...updates });
  return NextResponse.json({ ok: true });
}
