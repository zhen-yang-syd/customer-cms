'use client'

import { useEffect } from 'react'
import { ShadowButton } from '@/components/ui/shadow-button'
import { ShadowBox } from '@/components/ui/shadow-box'

interface ErrorProps {
  error: Error & { digest?: string }
  reset: () => void
}

export default function Error({ error, reset }: ErrorProps) {
  useEffect(() => {
    // 记录错误到监控服务
    console.error('页面错误:', error)
  }, [error])

  const handleGoHome = () => {
    window.location.href = '/'
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <ShadowBox className="max-w-md w-full p-8 text-center">
        <div className="mb-6">
          <div className="w-16 h-16 mx-auto mb-4 bg-red-100 rounded-full flex items-center justify-center">
            <svg
              className="w-8 h-8 text-red-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"
              />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">出现错误</h1>
          <p className="text-gray-600 mb-4">
            很抱歉，页面遇到了一些问题。请尝试重新加载或返回首页。
          </p>
          
          {process.env.NODE_ENV === 'development' && (
            <details className="text-left bg-gray-50 p-3 rounded-lg text-sm text-gray-700 mb-4">
              <summary className="cursor-pointer font-medium">错误详情 (仅开发环境显示)</summary>
              <pre className="mt-2 whitespace-pre-wrap">
                {error.message}
                {error.digest && `\n\n错误ID: ${error.digest}`}
              </pre>
            </details>
          )}
        </div>

        <div className="flex gap-3 justify-center">
          <ShadowButton onClick={reset}>
            重新尝试
          </ShadowButton>
          <ShadowButton shadowVariant="success" onClick={handleGoHome}>
            返回首页
          </ShadowButton>
        </div>
      </ShadowBox>
    </div>
  )
}
