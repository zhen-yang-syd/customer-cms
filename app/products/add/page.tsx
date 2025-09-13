'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { ProductForm } from '@/components/products/product-form'
import type { ProductFormData } from '@/lib/validations/product'

// 禁用静态生成
export const dynamic = 'force-dynamic'

export default function AddProductPage() {
  const router = useRouter()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)

  const handleSubmit = async (data: ProductFormData) => {
    try {
      setIsSubmitting(true)
      setSubmitError(null)

      const response = await fetch('/api/products', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      })

      if (!response.ok) {
        const errorData = await response.json()
        
        if (response.status === 409) {
          // SKU冲突
          setSubmitError(
            `${errorData.error}：SKU "${data.sku}" 已被商品 "${errorData.existing_product?.name}" 使用`
          )
          return
        }
        
        throw new Error(errorData.error || '创建商品失败')
      }

      const newProduct = await response.json()
      
      // 成功创建，跳转到商品详情页
      router.push(`/products/${newProduct.id}`)
      
    } catch (error) {
      console.error('创建商品失败:', error)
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
        <Link href="/products/list">
          <button className="p-2 rounded-lg hover:bg-gray-100 transition-colors">
            <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">添加新商品</h1>
          <p className="text-gray-600 mt-1">创建新的商品档案</p>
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

      {/* 商品表单 */}
      <ProductForm
        onSubmit={handleSubmit}
        onCancel={handleCancel}
        isLoading={isSubmitting}
        submitLabel="创建商品"
      />
    </div>
  )
}
