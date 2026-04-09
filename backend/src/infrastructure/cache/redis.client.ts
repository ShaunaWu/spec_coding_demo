import logger from '../logger/winston.logger';

// 内存缓存（Redis 不可用时的备选方案）
const memoryCache = new Map<string, { value: string; expiresAt?: number }>();
let isRedisAvailable = false;

export async function connectRedis(): Promise<void> {
  // 简化版：直接使用内存缓存，跳过 Redis
  logger.info('Using in-memory cache (Redis not required for development)');
  isRedisAvailable = false;
}

export async function disconnectRedis(): Promise<void> {
  memoryCache.clear();
  logger.info('Memory cache cleared');
}

// 统一的缓存操作接口
export const cache = {
  async get(key: string): Promise<string | null> {
    const item = memoryCache.get(key);
    if (!item) return null;
    if (item.expiresAt && Date.now() > item.expiresAt) {
      memoryCache.delete(key);
      return null;
    }
    return item.value;
  },

  async set(key: string, value: string): Promise<void> {
    memoryCache.set(key, { value });
  },

  async setEx(key: string, ttl: number, value: string): Promise<void> {
    memoryCache.set(key, { value, expiresAt: Date.now() + ttl * 1000 });
  },

  async del(key: string): Promise<void> {
    memoryCache.delete(key);
  },
};
