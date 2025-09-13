'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { ShadowButton } from '@/components/ui/shadow-button'
import { ShadowBox } from '@/components/ui/shadow-box'
import { DataState } from '@/components/ui/loading-spinner'
import { CardSkeleton } from '@/components/ui/skeleton'
import { EmptyState } from '@/components/ui/loading-spinner'
import type { CustomerDetailResponse } from '@/lib/types/customer'

// 禁用静态生成
export const dynamic = 'force-dynamic'

export default function CustomerDetailPage() {
  const params = useParams()
  const router = useRouter()
  const customerId = params.id as string

  const [customerData, setCustomerData] = useState<CustomerDetailResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)

  // 获取客户详情
  useEffect(() => {
    async function fetchCustomerDetail() {
      try {
        setLoading(true)
        setError(null)

        const response = await fetch(`/api/customers/${customerId}`)
        
        if (!response.ok) {
          if (response.status === 404) {
            throw new Error('客户不存在')
          }
          throw new Error('获取客户信息失败')
        }

        const data = await response.json()
        setCustomerData(data)

      } catch (error) {
        console.error('获取客户详情失败:', error)
        setError(error as Error)
      } finally {
        setLoading(false)
      }
    }

    if (customerId) {
      fetchCustomerDetail()
    }
  }, [customerId])

  const handleDeleteCustomer = async () => {
    if (!confirm('确定要删除这个客户吗？此操作不可恢复。')) {
      return
    }

    try {
      const response = await fetch(`/api/customers/${customerId}`, {
        method: 'DELETE',
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || '删除客户失败')
      }

      router.push('/customers/list')
    } catch (error) {
      console.error('删除客户失败:', error)
      alert((error as Error).message)
    }
  }

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      <DataState
        isLoading={loading}
        isEmpty={!customerData}
        error={error}
        loadingComponent={
          <div className="space-y-6">
            <CardSkeleton className="h-32" />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <CardSkeleton className="h-64" />
              <CardSkeleton className="h-64" />
            </div>
          </div>
        }
        errorComponent={
          <EmptyState
            title="获取客户信息失败"
            description={error?.message || '未知错误'}
            action={
              <Link href="/customers/list">
                <ShadowButton>返回客户列表</ShadowButton>
              </Link>
            }
          />
        }
      >
        {customerData && (
          <>
            {/* 页面标题和操作 */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <Link href="/customers/list">
                  <button className="p-2 rounded-lg hover:bg-gray-100 transition-colors">
                    <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                    </svg>
                  </button>
                </Link>
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">{customerData.customer.full_name}</h1>
                  {customerData.customer.nickname && (
                    <p className="text-gray-600">昵称：{customerData.customer.nickname}</p>
                  )}
                </div>
              </div>
              
              <div className="flex gap-3">
                <Link href={`/customers/${customerId}/edit`}>
                  <ShadowButton shadowVariant="success">编辑客户</ShadowButton>
                </Link>
                <ShadowButton
                  shadowVariant="danger"
                  onClick={handleDeleteCustomer}
                >
                  删除客户
                </ShadowButton>
              </div>
            </div>

            {/* 客户基本信息卡片 */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* 基本信息 */}
              <ShadowBox className="p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">基本信息</h2>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-600">姓名：</span>
                    <span className="font-medium">{customerData.customer.full_name}</span>
                  </div>
                  
                  {customerData.customer.email && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">邮箱：</span>
                      <span className="font-medium">{customerData.customer.email}</span>
                    </div>
                  )}
                  
                  {customerData.customer.phone && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">电话：</span>
                      <span className="font-medium">{customerData.customer.phone}</span>
                    </div>
                  )}
                  
                  {customerData.customer.birthday && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">生日：</span>
                      <span className="font-medium">{customerData.customer.birthday}</span>
                    </div>
                  )}
                  
                  {customerData.customer.occupation && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">职业：</span>
                      <span className="font-medium">{customerData.customer.occupation}</span>
                    </div>
                  )}
                  
                  {customerData.customer.company && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">公司：</span>
                      <span className="font-medium">{customerData.customer.company}</span>
                    </div>
                  )}

                  <div className="flex justify-between">
                    <span className="text-gray-600">风险等级：</span>
                    <span className={`
                      px-2 py-1 rounded-full text-xs font-medium
                      ${customerData.customer.risk_level === 'low' ? 'bg-green-100 text-green-800' :
                        customerData.customer.risk_level === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-red-100 text-red-800'
                      }
                    `}>
                      {customerData.customer.risk_level === 'low' ? '低风险' :
                       customerData.customer.risk_level === 'medium' ? '中风险' : '高风险'}
                    </span>
                  </div>
                  
                  <div className="flex justify-between">
                    <span className="text-gray-600">创建时间：</span>
                    <span className="font-medium">
                      {new Date(customerData.customer.created_at).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              </ShadowBox>

              {/* 交易统计 */}
              <ShadowBox className="p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">交易统计</h2>
                <div className="space-y-4">
                  <div className="text-center">
                    <p className="text-3xl font-bold text-blue-600">
                      ¥{customerData.customer.total_spent.toLocaleString()}
                    </p>
                    <p className="text-gray-600">累计消费金额</p>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4 text-center">
                    <div>
                      <p className="text-xl font-bold text-green-600">
                        {customerData.customer.total_transactions}
                      </p>
                      <p className="text-sm text-gray-600">交易次数</p>
                    </div>
                    <div>
                      <p className="text-xl font-bold text-purple-600">
                        {customerData.customer.total_transactions > 0 
                          ? Math.round(customerData.customer.total_spent / customerData.customer.total_transactions)
                          : 0
                        }
                      </p>
                      <p className="text-sm text-gray-600">平均单次消费</p>
                    </div>
                  </div>

                  {customerData.customer.last_transaction_at && (
                    <div className="text-center pt-2 border-t border-gray-200">
                      <p className="text-sm text-gray-600">最后交易时间</p>
                      <p className="font-medium">
                        {new Date(customerData.customer.last_transaction_at).toLocaleDateString()}
                      </p>
                    </div>
                  )}
                </div>
              </ShadowBox>
            </div>

            {/* 客户标签 */}
            {customerData.tags.length > 0 && (
              <ShadowBox className="p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">客户标签</h2>
                <div className="flex flex-wrap gap-2">
                  {customerData.tags.map(tag => (
                    <span
                      key={tag.id}
                      className="px-3 py-1 rounded-full text-sm font-medium"
                      style={{
                        backgroundColor: `${tag.color}20`,
                        color: tag.color,
                        border: `1px solid ${tag.color}40`
                      }}
                    >
                      {tag.icon && <span className="mr-1">{tag.icon}</span>}
                      {tag.name}
                    </span>
                  ))}
                </div>
              </ShadowBox>
            )}

            {/* 地址信息 */}
            {customerData.addresses.length > 0 && (
              <ShadowBox className="p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">地址信息</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {customerData.addresses.map(address => (
                    <div key={address.id} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex items-center gap-2 mb-2">
                        <span className={`
                          px-2 py-1 rounded text-xs font-medium
                          ${address.address_type === 'home' ? 'bg-blue-100 text-blue-800' :
                            address.address_type === 'work' ? 'bg-green-100 text-green-800' :
                            'bg-gray-100 text-gray-800'
                          }
                        `}>
                          {address.address_type === 'home' ? '家庭地址' :
                           address.address_type === 'work' ? '工作地址' : '其他'}
                        </span>
                        {address.is_default && (
                          <span className="px-2 py-1 rounded text-xs font-medium bg-yellow-100 text-yellow-800">
                            默认
                          </span>
                        )}
                      </div>
                      <div className="text-sm text-gray-700">
                        <p>{address.address_line_1}</p>
                        {address.address_line_2 && <p>{address.address_line_2}</p>}
                        <p>{address.city}, {address.state} {address.postal_code}</p>
                        <p>{address.country}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </ShadowBox>
            )}

            {/* 备注信息 */}
            {customerData.customer.notes && (
              <ShadowBox className="p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">备注信息</h2>
                <p className="text-gray-700 whitespace-pre-wrap">{customerData.customer.notes}</p>
              </ShadowBox>
            )}

            {/* 快速操作 */}
            <ShadowBox className="p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">快速操作</h2>
              <div className="flex flex-wrap gap-3">
                <Link href={`/customers/${customerId}/transactions`}>
                  <ShadowButton shadowVariant="success">查看交易历史</ShadowButton>
                </Link>
                <ShadowButton>创建新交易</ShadowButton>
                <ShadowButton shadowVariant="warning">发送消息</ShadowButton>
                <Link href={`/customers/${customerId}/edit`}>
                  <ShadowButton>编辑信息</ShadowButton>
                </Link>
              </div>
            </ShadowBox>
          </>
        )}
      </DataState>
    </div>
  )
}
