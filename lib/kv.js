import { Redis } from '@upstash/redis';
import { DEFAULT_BOTS, DEFAULT_TIERS, DEFAULT_SETTINGS } from './defaults';

const USE_REDIS = !!(process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN);

let redis = null;
if (USE_REDIS) {
  redis = new Redis({
    url: process.env.UPSTASH_REDIS_REST_URL,
    token: process.env.UPSTASH_REDIS_REST_TOKEN,
  });
}

const memory = new Map();

async function getKey(key, defaultValue) {
  if (USE_REDIS) {
    let v = await redis.get(key);
    if (!v) { v = defaultValue; await redis.set(key, v); }
    return v;
  }
  if (!memory.has(key)) memory.set(key, defaultValue);
  return memory.get(key);
}

async function setKey(key, value) {
  if (USE_REDIS) await redis.set(key, value);
  else memory.set(key, value);
}

export async function getBots() { return getKey('bots', DEFAULT_BOTS); }
export async function saveBots(bots) { return setKey('bots', bots); }
export async function getTiers() { return getKey('tiers', DEFAULT_TIERS); }
export async function saveTiers(tiers) { return setKey('tiers', tiers); }
export async function getSettings() { return getKey('settings', DEFAULT_SETTINGS); }
export async function saveSettings(s) { return setKey('settings', s); }
