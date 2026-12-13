import { kv } from '@vercel/kv';
import { DEFAULT_BOTS, DEFAULT_SETTINGS } from './defaults';

const USE_KV = !!(process.env.KV_REST_API_URL && process.env.KV_REST_API_TOKEN);
const memory = new Map();

export async function getBots() {
  if (USE_KV) {
    let bots = await kv.get('bots');
    if (!bots) { bots = DEFAULT_BOTS; await kv.set('bots', bots); }
    return bots;
  }
  if (!memory.has('bots')) memory.set('bots', DEFAULT_BOTS);
  return memory.get('bots');
}

export async function saveBots(bots) {
  if (USE_KV) await kv.set('bots', bots);
  else memory.set('bots', bots);
}

export async function getSettings() {
  if (USE_KV) {
    let s = await kv.get('settings');
    if (!s) { s = DEFAULT_SETTINGS; await kv.set('settings', s); }
    return s;
  }
  if (!memory.has('settings')) memory.set('settings', DEFAULT_SETTINGS);
  return memory.get('settings');
}

export async function saveSettings(settings) {
  if (USE_KV) await kv.set('settings', settings);
  else memory.set('settings', settings);
}
