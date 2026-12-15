import { getBots, getSettings } from '@/lib/kv';
import FreeAccessClient from '@/components/FreeAccessClient';

export const dynamic = 'force-dynamic';

export default async function FreeAccessPage() {
  const [bots, settings] = await Promise.all([getBots(), getSettings()]);
  const eligible = bots.filter(b =>
    b.active !== false && (b.licenseType === 'free_ib' || b.licenseType === 'both')
  );
  return <FreeAccessClient bots={eligible} settings={settings} />;
}
