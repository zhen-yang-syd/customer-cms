'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { CustomerForm } from '@/components/customers/customer-form'
import type { CustomerFormData } from '@/lib/validations/customer'

// 禁用静态生成
export const dynamic = 'force-dynamic'

export default function AddCustomerPage() {
  const router = useRouter()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)

  const handleSubmit = async (data: CustomerFormData) => {
    try {
      setIsSubmitting(true)
      setSubmitError(null)

      const response = await fetch('/api/customers', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      })

      if (!response.ok) {
        const errorData = await response.json()
        
        if (response.status === 409) {
          // 客户已存在
        setSubmitError(
          `${errorData.error}：已存在相似客户 ${errorData.existing_customers?.map((c: {full_name: string}) => c.full_name).join(', ')}`
        )
          return
        }
        
        throw new Error(errorData.error || '创建客户失败')
      }

      const newCustomer = await response.json()
      
      // 成功创建，跳转到客户详情页
      router.push(`/customers/${newCustomer.id}`)
      
    } catch (error) {
      console.error('创建客户失败:', error)
      setSubmitError((error as Error).message)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleCancel = () => {
    router.back()
  }

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      {/* 页面标题 */}
      <div className="flex items-center gap-4">
        <Link href="/customers/list">
          <button className="p-2 rounded-lg hover:bg-gray-100 transition-colors">
            <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">添加新客户</h1>
          <p className="text-gray-600 mt-1">创建新的客户档案</p>
        </div>
      </div>

      {/* 错误提示 */}
      {submitError && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-center gap-2">
            <svg className="w-5 h-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <p className="text-red-800 font-medium">创建失败</p>
          </div>
          <p className="text-red-700 mt-1">{submitError}</p>
        </div>
      )}

      {/* 客户表单 */}
      <CustomerForm
        onSubmit={handleSubmit}
        onCancel={handleCancel}
        isLoading={isSubmitting}
        submitLabel="创建客户"
      />
    </div>
  )
}
