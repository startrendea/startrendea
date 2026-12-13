import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { getBots, getSettings } from '@/lib/kv';

export async function GET() {
  if (cookies().get('admin_session')?.value !== process.env.ADMIN_SESSION_SECRET) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const [bots, settings] = await Promise.all([getBots(), getSettings()]);
  return NextResponse.json({ bots, settings });
}
