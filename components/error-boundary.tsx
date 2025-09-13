'use client'

import React from 'react'
import { ShadowButton } from '@/components/ui/shadow-button'
import { ShadowBox } from '@/components/ui/shadow-box'

interface ErrorBoundaryState {
  hasError: boolean
  error?: Error
  errorInfo?: React.ErrorInfo
}

interface ErrorBoundaryProps {
  children: React.ReactNode
  fallback?: React.ComponentType<{ error?: Error; resetError: () => void }>
}

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      error,
    }
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('错误边界捕获到错误:', error, errorInfo)
    this.setState({
      error,
      errorInfo,
    })

    // 这里可以添加错误日志上报
    // reportError(error, errorInfo)
  }

  render() {
    if (this.state.hasError) {
      const CustomFallback = this.props.fallback
      
      if (CustomFallback) {
        return (
          <CustomFallback
            error={this.state.error}
            resetError={() => this.setState({ hasError: false })}
          />
        )
      }

      return <DefaultErrorFallback {...this.state} />
    }

    return this.props.children
  }
}

interface DefaultErrorFallbackProps {
  error?: Error
}

function DefaultErrorFallback({ error }: DefaultErrorFallbackProps) {
  const handleRefresh = () => {
    window.location.reload()
  }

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
            很抱歉，页面遇到了一些问题。请尝试刷新页面或返回首页。
          </p>
          
          {process.env.NODE_ENV === 'development' && error && (
            <details className="text-left bg-gray-50 p-3 rounded-lg text-sm text-gray-700 mb-4">
              <summary className="cursor-pointer font-medium">错误详情 (仅开发环境显示)</summary>
              <pre className="mt-2 whitespace-pre-wrap">{error.toString()}</pre>
            </details>
          )}
        </div>

        <div className="flex gap-3 justify-center">
          <ShadowButton onClick={handleRefresh}>
            刷新页面
          </ShadowButton>
          <ShadowButton shadowVariant="success" onClick={handleGoHome}>
            返回首页
          </ShadowButton>
        </div>
      </ShadowBox>
    </div>
  )
}

// 用于函数组件的错误边界钩子
export function useErrorBoundary() {
  return (error: Error) => {
    throw error
  }
}
