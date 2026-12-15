import { getTiers, getSettings } from '@/lib/kv';
import PricingClient from '@/components/PricingClient';

export const dynamic = 'force-dynamic';

export default async function PricingPage() {
  const [tiers, settings] = await Promise.all([getTiers(), getSettings()]);
  return <PricingClient tiers={tiers.filter(t => t.active !== false)} settings={settings} />;
}
