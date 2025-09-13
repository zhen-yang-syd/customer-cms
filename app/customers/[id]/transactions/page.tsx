'use client'

import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { ShadowBox } from '@/components/ui/shadow-box'
import { ShadowButton } from '@/components/ui/shadow-button'
import { ShadowInput } from '@/components/ui/shadow-input'
import { DataState } from '@/components/ui/loading-spinner'
import { EmptyState } from '@/components/ui/loading-spinner'

// 禁用静态生成
export const dynamic = 'force-dynamic'

export default function CustomerTransactionsPage() {
  const params = useParams()
  const customerId = params.id as string

  const [customerName, setCustomerName] = useState<string>('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)

  // 获取客户基本信息
  useEffect(() => {
    async function fetchCustomerInfo() {
      try {
        setLoading(true)
        setError(null)

        const response = await fetch(`/api/customers/${customerId}`)
        
        if (!response.ok) {
          throw new Error('获取客户信息失败')
        }

        const data = await response.json()
        setCustomerName(data.customer.full_name)

      } catch (error) {
        console.error('获取客户信息失败:', error)
        setError(error as Error)
      } finally {
        setLoading(false)
      }
    }

    if (customerId) {
      fetchCustomerInfo()
    }
  }, [customerId])

  return (
    <div className="p-6 space-y-6">
      <DataState
        isLoading={loading}
        isEmpty={false}
        error={error}
      >
        {/* 页面标题 */}
        <div className="flex items-center gap-4">
          <Link href={`/customers/${customerId}`}>
            <button className="p-2 rounded-lg hover:bg-gray-100 transition-colors">
              <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">交易历史</h1>
            <p className="text-gray-600 mt-1">{customerName} 的所有交易记录</p>
          </div>
        </div>

        {/* 搜索和筛选 */}
        <ShadowBox className="p-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                搜索商品
              </label>
              <ShadowInput
                placeholder="搜索交易中的商品..."
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                交易状态
              </label>
              <select className="shadow-select">
                <option value="">全部状态</option>
                <option value="in_progress">进行中</option>
                <option value="completed">已完结</option>
                <option value="failed">失败</option>
              </select>
            </div>
            <div className="flex items-end">
              <ShadowButton className="w-full">
                搜索
              </ShadowButton>
            </div>
          </div>
        </ShadowBox>

        {/* 交易历史列表 */}
        <ShadowBox className="p-6">
          <EmptyState
            title="暂无交易历史"
            description="该客户还没有任何交易记录"
            action={
              <ShadowButton shadowVariant="success">
                + 创建新交易
              </ShadowButton>
            }
            icon={
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center">
                <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
            }
          />
        </ShadowBox>
      </DataState>
    </div>
  )
}
