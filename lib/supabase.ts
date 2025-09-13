import { createClient } from '@supabase/supabase-js'
import { config } from './config'

// 客户端Supabase实例 (浏览器端使用)
export const supabase = createClient(
  config.supabase.url,
  config.supabase.anonKey,
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
  }
)

// 管理员Supabase客户端 (使用Service Role Key)
export const supabaseAdmin = createClient(
  config.supabase.url,
  config.supabase.serviceRoleKey,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  }
)

// 数据库类型定义(稍后会自动生成)
export type Database = {
  public: {
    Tables: {
      // 这里会放置自动生成的类型定义
      [key: string]: unknown
    }
  }
}
