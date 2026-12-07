import Redis from 'ioredis';
import { env } from './env';

class CacheService {
  private client: Redis | null = null;
  private mem = new Map<string, { val: string; exp: number }>();

  constructor() {
    if (env.redisUrl) {
      try {
        this.client = new Redis(env.redisUrl, { lazyConnect: true, maxRetriesPerRequest: 1, enableOfflineQueue: false });
        this.client.on('error', () => { this.client = null; });
        this.client.connect().catch(() => { this.client = null; });
      } catch {
        this.client = null;
      }
    }
  }

  async get<T>(key: string): Promise<T | null> {
    if (this.client && this.client.status === 'ready') {
      const v = await this.client.get(key);
      return v ? (JSON.parse(v) as T) : null;
    }
    const e = this.mem.get(key);
    if (!e || Date.now() > e.exp) { this.mem.delete(key); return null; }
    return JSON.parse(e.val) as T;
  }

  async set(key: string, val: unknown, ttlSec = 120): Promise<void> {
    const raw = JSON.stringify(val);
    if (this.client && this.client.status === 'ready') {
      await this.client.set(key, raw, 'EX', ttlSec);
      return;
    }
    this.mem.set(key, { val: raw, exp: Date.now() + ttlSec * 1000 });
  }

  async del(prefix: string): Promise<void> {
    if (this.client && this.client.status === 'ready') await this.client.del(prefix);
    for (const k of this.mem.keys()) if (k === prefix || k.startsWith(prefix)) this.mem.delete(k);
  }

  mode(): 'REDIS' | 'IN_MEMORY_FALLBACK' {
    return this.client && this.client.status === 'ready' ? 'REDIS' : 'IN_MEMORY_FALLBACK';
  }
}

export const cacheService = new CacheService();
