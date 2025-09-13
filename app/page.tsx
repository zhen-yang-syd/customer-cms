'use client';

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { ShadowBox } from '@/components/ui/shadow-box'
import { ShadowButton } from '@/components/ui/shadow-button'

// 禁用静态生成
export const dynamic = 'force-dynamic'

export default function Home() {
  const router = useRouter()

  // 自动重定向到仪表板
  useEffect(() => {
    const timer = setTimeout(() => {
      router.push('/dashboard')
    }, 2000) // 2秒后重定向

    return () => clearTimeout(timer)
  }, [router])

  const handleGoToDashboard = () => {
    router.push('/dashboard')
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-blue-50 to-indigo-100">
      <ShadowBox className="max-w-md w-full p-8 text-center">
        <div className="mb-6">
          <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-white font-bold text-xl">CRM</span>
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            Customer CRM
          </h1>
          <p className="text-gray-600">
            个体销售者专用的客户关系管理系统
          </p>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-center gap-2 text-sm text-gray-600">
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
            <span>正在跳转到仪表板...</span>
          </div>
          
          <ShadowButton
            onClick={handleGoToDashboard}
            className="w-full"
          >
            立即进入系统
          </ShadowButton>
        </div>

        <div className="mt-6 text-xs text-gray-500">
          基于 Next.js 15 + Shadow UI + Supabase 构建
        </div>
      </ShadowBox>
    </div>
  );
}