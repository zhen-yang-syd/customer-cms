import Redis from 'ioredis'
import { config } from './config'

// Redis连接实例
let redis: Redis | null = null

export function getRedisClient(): Redis {
  if (!redis) {
    redis = new Redis(config.redis.url, {
      password: config.redis.password || undefined,
      maxRetriesPerRequest: 3,
      lazyConnect: true,
      connectTimeout: 10000,
    })

    // 连接事件处理
    redis.on('connect', () => {
      console.log('✅ Redis connected successfully')
    })

    redis.on('error', (error) => {
      console.error('❌ Redis connection error:', error)
    })

    redis.on('reconnecting', () => {
      console.log('🔄 Redis reconnecting...')
    })
  }

  return redis
}

// 缓存工具类
export class CacheService {
  private redis: Redis

  constructor() {
    this.redis = getRedisClient()
  }

  // 设置缓存
  async set(key: string, value: unknown, ttl?: number): Promise<void> {
    const serializedValue = JSON.stringify(value)
    if (ttl) {
      await this.redis.setex(key, ttl, serializedValue)
    } else {
      await this.redis.set(key, serializedValue)
    }
  }

  // 获取缓存
  async get<T>(key: string): Promise<T | null> {
    const value = await this.redis.get(key)
    if (!value) return null
    
    try {
      return JSON.parse(value) as T
    } catch (error) {
      console.error('Cache parse error:', error)
      return null
    }
  }

  // 删除缓存
  async del(key: string): Promise<void> {
    await this.redis.del(key)
  }

  // 批量删除缓存
  async delPattern(pattern: string): Promise<void> {
    const keys = await this.redis.keys(pattern)
    if (keys.length > 0) {
      await this.redis.del(...keys)
    }
  }

  // 设置过期时间
  async expire(key: string, ttl: number): Promise<void> {
    await this.redis.expire(key, ttl)
  }

  // 检查键是否存在
  async exists(key: string): Promise<boolean> {
    const result = await this.redis.exists(key)
    return result === 1
  }

  // 原子递增
  async incr(key: string): Promise<number> {
    return await this.redis.incr(key)
  }

  // 设置递增值的过期时间
  async incrWithExpire(key: string, ttl: number): Promise<number> {
    const value = await this.redis.incr(key)
    await this.redis.expire(key, ttl)
    return value
  }
}

// 导出单例实例
export const cacheService = new CacheService()

// 缓存键生成器
export const CacheKeys = {
  user: (id: string) => `user:${id}`,
  session: (token: string) => `session:${token}`,
  customer: (id: string) => `customer:${id}`,
  customerList: (userId: string, filters?: string) => 
    `customers:${userId}${filters ? `:${filters}` : ''}`,
  transaction: (id: string) => `transaction:${id}`,
  product: (id: string) => `product:${id}`,
  stats: (userId: string, period: string) => `stats:${userId}:${period}`,
  loginAttempts: (ip: string) => `login_attempts:${ip}`,
} as const
