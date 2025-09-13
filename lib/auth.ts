import { createServerSupabaseClient } from './supabase-server'
import { redirect } from 'next/navigation'
import type { User } from '@supabase/supabase-js'

// 获取当前用户
export async function getCurrentUser(): Promise<User | null> {
  const supabase = await createServerSupabaseClient()
  
  try {
    const { data: { user }, error } = await supabase.auth.getUser()
    
    if (error) {
      console.error('获取用户信息失败:', error)
      return null
    }

    return user
  } catch (error) {
    console.error('认证检查失败:', error)
    return null
  }
}

// 要求用户必须已认证
export async function requireAuth(): Promise<User> {
  const user = await getCurrentUser()
  
  if (!user) {
    redirect('/auth/login')
  }
  
  return user
}

// 检查用户是否有特定权限
export async function checkPermission(
  requiredRole: string | string[]
): Promise<boolean> {
  const user = await getCurrentUser()
  
  if (!user) {
    return false
  }

  // 从用户元数据中获取角色
  const userRole = user.user_metadata?.role || 'user'
  
  if (Array.isArray(requiredRole)) {
    return requiredRole.includes(userRole)
  }
  
  return userRole === requiredRole
}

// 要求用户有特定角色
export async function requireRole(requiredRole: string | string[]): Promise<User> {
  const user = await requireAuth()
  const hasPermission = await checkPermission(requiredRole)
  
  if (!hasPermission) {
    redirect('/unauthorized')
  }
  
  return user
}

// 检查用户是否是管理员
export async function isAdmin(): Promise<boolean> {
  return checkPermission(['admin', 'manager'])
}

// 获取用户会话信息
export async function getSession() {
  const supabase = await createServerSupabaseClient()
  
  try {
    const { data: { session }, error } = await supabase.auth.getSession()
    
    if (error) {
      console.error('获取会话失败:', error)
      return null
    }

    return session
  } catch (error) {
    console.error('会话检查失败:', error)
    return null
  }
}

// 注销用户
export async function signOut() {
  const supabase = await createServerSupabaseClient()
  
  const { error } = await supabase.auth.signOut()
  
  if (error) {
    throw new Error(`注销失败: ${error.message}`)
  }
}

// 认证状态类型
export interface AuthState {
  user: User | null
  isLoading: boolean
  error: string | null
}

// 用户角色类型
export type UserRole = 'user' | 'admin' | 'manager'

// 权限检查函数类型
export type PermissionChecker = (user: User) => boolean

// 预定义权限检查器
export const permissions = {
  canManageCustomers: (user: User) => {
    const role = user.user_metadata?.role
    return ['admin', 'manager', 'user'].includes(role)
  },
  
  canManageProducts: (user: User) => {
    const role = user.user_metadata?.role
    return ['admin', 'manager', 'user'].includes(role)
  },
  
  canManageTransactions: (user: User) => {
    const role = user.user_metadata?.role
    return ['admin', 'manager', 'user'].includes(role)
  },
  
  canViewReports: (user: User) => {
    const role = user.user_metadata?.role
    return ['admin', 'manager', 'user'].includes(role)
  },
  
  canManageUsers: (user: User) => {
    const role = user.user_metadata?.role
    return ['admin'].includes(role)
  },
  
  canManageSettings: (user: User) => {
    const role = user.user_metadata?.role
    return ['admin', 'manager'].includes(role)
  }
} as const
