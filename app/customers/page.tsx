'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'

// 禁用静态生成
export const dynamic = 'force-dynamic'

// 重定向到客户列表页面
export default function CustomersPage() {
  const router = useRouter()
  
  useEffect(() => {
    router.replace('/customers/list')
  }, [router])

  return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="text-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
        <p className="mt-2 text-gray-600">正在跳转...</p>
      </div>
    </div>
  )
}