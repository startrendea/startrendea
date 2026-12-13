import { Redis } from '@upstash/redis';
import { DEFAULT_BOTS, DEFAULT_SETTINGS } from './defaults';

const USE_REDIS = !!(process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN);

// Initialize Upstash Redis if env vars are present
const redis = USE_REDIS 
  ? new Redis({
      url: process.env.UPSTASH_REDIS_REST_URL,
      token: process.env.UPSTASH_REDIS_REST_TOKEN,
    })
  : null;

const memory = new Map();

export async function getBots() {
  if (USE_REDIS) {
    let bots = await redis.get('bots');
    if (!bots) { 
      bots = DEFAULT_BOTS; 
      await redis.set('bots', bots); 
    }
    return bots;
  }
  if (!memory.has('bots')) memory.set('bots', DEFAULT_BOTS);
  return memory.get('bots');
}

export async function saveBots(bots) {
  if (USE_REDIS) await redis.set('bots', bots);
  else memory.set('bots', bots);
}

export async function getSettings() {
  if (USE_REDIS) {
    let s = await redis.get('settings');
    if (!s) { 
      s = DEFAULT_SETTINGS; 
      await redis.set('settings', s); 
    }
    return s;
  }
  if (!memory.has('settings')) memory.set('settings', DEFAULT_SETTINGS);
  return memory.get('settings');
}

export async function saveSettings(settings) {
  if (USE_REDIS) await redis.set('settings', settings);
  else memory.set('settings', settings);
}
