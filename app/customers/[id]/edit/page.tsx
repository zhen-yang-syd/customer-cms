'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { CustomerForm } from '@/components/customers/customer-form'
import { DataState } from '@/components/ui/loading-spinner'
import { CardSkeleton } from '@/components/ui/skeleton'
import { EmptyState } from '@/components/ui/loading-spinner'
import { ShadowButton } from '@/components/ui/shadow-button'
import type { CustomerDetailResponse } from '@/lib/types/customer'
import type { CustomerFormData } from '@/lib/validations/customer'

// 禁用静态生成
export const dynamic = 'force-dynamic'

export default function EditCustomerPage() {
  const params = useParams()
  const router = useRouter()
  const customerId = params.id as string

  const [customerData, setCustomerData] = useState<CustomerDetailResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)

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

  const handleSubmit = async (data: CustomerFormData) => {
    try {
      setIsSubmitting(true)
      setSubmitError(null)

      const response = await fetch(`/api/customers/${customerId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      })

      if (!response.ok) {
        const errorData = await response.json()
        
        if (response.status === 409) {
          // 联系方式冲突
          setSubmitError(
            `${errorData.error}：${errorData.existing_customers?.map((c: {full_name: string}) => c.full_name).join(', ')}`
          )
          return
        }
        
        throw new Error(errorData.error || '更新客户失败')
      }

      // 成功更新，跳转到客户详情页
      router.push(`/customers/${customerId}`)
      
    } catch (error) {
      console.error('更新客户失败:', error)
      setSubmitError((error as Error).message)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleCancel = () => {
    router.push(`/customers/${customerId}`)
  }

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <DataState
        isLoading={loading}
        isEmpty={!customerData}
        error={error}
        loadingComponent={
          <div className="space-y-6">
            <CardSkeleton className="h-16" />
            <CardSkeleton className="h-96" />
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
                <h1 className="text-2xl font-bold text-gray-900">编辑客户</h1>
                <p className="text-gray-600 mt-1">修改 {customerData.customer.full_name} 的信息</p>
              </div>
            </div>

            {/* 错误提示 */}
            {submitError && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <div className="flex items-center gap-2">
                  <svg className="w-5 h-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <p className="text-red-800 font-medium">更新失败</p>
                </div>
                <p className="text-red-700 mt-1">{submitError}</p>
              </div>
            )}

            {/* 客户表单 */}
            <CustomerForm
              customer={customerData.customer}
              onSubmit={handleSubmit}
              onCancel={handleCancel}
              isLoading={isSubmitting}
              submitLabel="更新客户"
            />
          </>
        )}
      </DataState>
    </div>
  )
}
