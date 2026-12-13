import { getBots, getSettings } from '@/lib/kv';
import HomeClient from '@/components/HomeClient';

export const dynamic = 'force-dynamic';

export default async function Home() {
  const [bots, settings] = await Promise.all([getBots(), getSettings()]);
  return <HomeClient bots={bots.filter(b => b.active !== false)} settings={settings} />;
}
