'use client'

import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { ShadowBox } from '@/components/ui/shadow-box'
import { ShadowButton } from '@/components/ui/shadow-button'
import { ShadowInput } from '@/components/ui/shadow-input'
import { ShadowSelect } from '@/components/ui/shadow-select'
import { DataState } from '@/components/ui/loading-spinner'
import { EmptyState } from '@/components/ui/loading-spinner'

// 禁用静态生成
export const dynamic = 'force-dynamic'

export default function ProductSalesHistoryPage() {
  const params = useParams()
  const productId = params.id as string

  const [productName, setProductName] = useState<string>('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)

  // 获取商品基本信息
  useEffect(() => {
    async function fetchProductInfo() {
      try {
        setLoading(true)
        setError(null)

        const response = await fetch(`/api/products/${productId}`)
        
        if (!response.ok) {
          throw new Error('获取商品信息失败')
        }

        const data = await response.json()
        setProductName(data.product.name)

      } catch (error) {
        console.error('获取商品信息失败:', error)
        setError(error as Error)
      } finally {
        setLoading(false)
      }
    }

    if (productId) {
      fetchProductInfo()
    }
  }, [productId])

  return (
    <div className="p-6 space-y-6">
      <DataState
        isLoading={loading}
        isEmpty={false}
        error={error}
      >
        {/* 页面标题 */}
        <div className="flex items-center gap-4">
          <Link href={`/products/${productId}`}>
            <button className="p-2 rounded-lg hover:bg-gray-100 transition-colors">
              <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">销售历史</h1>
            <p className="text-gray-600 mt-1">{productName} 的销售记录</p>
          </div>
        </div>

        {/* 搜索和筛选 */}
        <ShadowBox className="p-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                客户搜索
              </label>
              <ShadowInput
                placeholder="搜索购买客户..."
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                时间范围
              </label>
              <ShadowSelect
                options={[
                  { value: '', label: '全部时间' },
                  { value: '7d', label: '最近7天' },
                  { value: '30d', label: '最近30天' },
                  { value: '90d', label: '最近90天' },
                  { value: '1y', label: '最近1年' },
                ]}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                交易状态
              </label>
              <ShadowSelect
                options={[
                  { value: '', label: '全部状态' },
                  { value: 'completed', label: '已完成' },
                  { value: 'in_progress', label: '进行中' },
                  { value: 'failed', label: '失败' },
                ]}
              />
            </div>
            <div className="flex items-end">
              <ShadowButton className="w-full">
                搜索
              </ShadowButton>
            </div>
          </div>
        </ShadowBox>

        {/* 销售统计概览 */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <ShadowBox className="p-6 text-center">
            <h3 className="text-sm text-gray-600 mb-2">总销售数量</h3>
            <p className="text-2xl font-bold text-blue-600">0</p>
            <p className="text-sm text-gray-500">件</p>
          </ShadowBox>
          
          <ShadowBox className="p-6 text-center">
            <h3 className="text-sm text-gray-600 mb-2">总销售收入</h3>
            <p className="text-2xl font-bold text-green-600">¥0</p>
            <p className="text-sm text-gray-500">累计收入</p>
          </ShadowBox>
          
          <ShadowBox className="p-6 text-center">
            <h3 className="text-sm text-gray-600 mb-2">销售次数</h3>
            <p className="text-2xl font-bold text-purple-600">0</p>
            <p className="text-sm text-gray-500">笔交易</p>
          </ShadowBox>
          
          <ShadowBox className="p-6 text-center">
            <h3 className="text-sm text-gray-600 mb-2">平均售价</h3>
            <p className="text-2xl font-bold text-orange-600">¥0</p>
            <p className="text-sm text-gray-500">单件均价</p>
          </ShadowBox>
        </div>

        {/* 销售历史列表 */}
        <ShadowBox className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">详细销售记录</h2>
            <ShadowButton size="sm">
              导出记录
            </ShadowButton>
          </div>
          
          <EmptyState
            title="暂无销售记录"
            description="该商品还没有任何销售记录"
            action={
              <Link href="/transactions/add">
                <ShadowButton shadowVariant="success">
                  + 创建新交易
                </ShadowButton>
              </Link>
            }
            icon={
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center">
                <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
            }
          />
        </ShadowBox>
      </DataState>
    </div>
  )
}
