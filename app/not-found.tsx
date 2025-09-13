'use client'

import Link from 'next/link'
import { ShadowButton } from '@/components/ui/shadow-button'
import { ShadowBox } from '@/components/ui/shadow-box'

// 禁用静态生成
export const dynamic = 'force-dynamic'

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <ShadowBox className="max-w-md w-full p-8 text-center">
        <div className="mb-6">
          <div className="w-24 h-24 mx-auto mb-4 bg-blue-100 rounded-full flex items-center justify-center">
            <span className="text-4xl font-bold text-blue-600">404</span>
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">页面未找到</h1>
          <p className="text-gray-600 mb-6">
            很抱歉，您访问的页面不存在或已被移除。
          </p>
        </div>

        <div className="flex gap-3 justify-center">
          <Link href="/">
            <ShadowButton>
              返回首页
            </ShadowButton>
          </Link>
          <ShadowButton 
            shadowVariant="success" 
            onClick={() => window.history.back()}
          >
            返回上一页
          </ShadowButton>
        </div>
      </ShadowBox>
    </div>
  )
}
