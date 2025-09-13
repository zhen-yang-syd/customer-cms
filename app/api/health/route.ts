import { NextResponse } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabase-server'
import { getRedisClient } from '@/lib/redis'

export async function GET() {
  const checks = {
    timestamp: new Date().toISOString(),
    status: 'healthy',
    services: {
      database: 'unknown',
      redis: 'unknown',
      api: 'healthy'
    },
    version: process.env.npm_package_version || '1.0.0',
    uptime: process.uptime()
  }

  try {
    // 检查数据库连接
    const supabase = await createServerSupabaseClient()
    const { error: dbError } = await supabase
      .from('users')
      .select('id')
      .limit(1)
    
    checks.services.database = dbError ? 'unhealthy' : 'healthy'
  } catch (error) {
    console.error('数据库健康检查失败:', error)
    checks.services.database = 'unhealthy'
  }

  try {
    // 检查Redis连接
    const redis = getRedisClient()
    await redis.ping()
    checks.services.redis = 'healthy'
  } catch (error) {
    console.error('Redis健康检查失败:', error)
    checks.services.redis = 'unhealthy'
  }

  // 确定整体状态
  const hasUnhealthyServices = Object.values(checks.services).some(
    status => status === 'unhealthy'
  )
  
  if (hasUnhealthyServices) {
    checks.status = 'degraded'
  }

  const statusCode = checks.status === 'healthy' ? 200 : 503

  return NextResponse.json(checks, { status: statusCode })
}
