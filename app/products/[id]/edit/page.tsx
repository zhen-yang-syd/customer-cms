'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { ProductForm } from '@/components/products/product-form'
import { DataState } from '@/components/ui/loading-spinner'
import { CardSkeleton } from '@/components/ui/skeleton'
import { EmptyState } from '@/components/ui/loading-spinner'
import { ShadowButton } from '@/components/ui/shadow-button'
import type { ProductDetailResponse } from '@/lib/types/product'
import type { ProductFormData } from '@/lib/validations/product'

// 禁用静态生成
export const dynamic = 'force-dynamic'

export default function EditProductPage() {
  const params = useParams()
  const router = useRouter()
  const productId = params.id as string

  const [productData, setProductData] = useState<ProductDetailResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)

  // 获取商品详情
  useEffect(() => {
    async function fetchProductDetail() {
      try {
        setLoading(true)
        setError(null)

        const response = await fetch(`/api/products/${productId}`)
        
        if (!response.ok) {
          if (response.status === 404) {
            throw new Error('商品不存在')
          }
          throw new Error('获取商品信息失败')
        }

        const data = await response.json()
        setProductData(data)

      } catch (error) {
        console.error('获取商品详情失败:', error)
        setError(error as Error)
      } finally {
        setLoading(false)
      }
    }

    if (productId) {
      fetchProductDetail()
    }
  }, [productId])

  const handleSubmit = async (data: ProductFormData) => {
    try {
      setIsSubmitting(true)
      setSubmitError(null)

      const response = await fetch(`/api/products/${productId}`, {
        method: 'PUT',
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
        
        throw new Error(errorData.error || '更新商品失败')
      }

      // 成功更新，跳转到商品详情页
      router.push(`/products/${productId}`)
      
    } catch (error) {
      console.error('更新商品失败:', error)
      setSubmitError((error as Error).message)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleCancel = () => {
    router.push(`/products/${productId}`)
  }

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <DataState
        isLoading={loading}
        isEmpty={!productData}
        error={error}
        loadingComponent={
          <div className="space-y-6">
            <CardSkeleton className="h-16" />
            <CardSkeleton className="h-96" />
          </div>
        }
        errorComponent={
          <EmptyState
            title="获取商品信息失败"
            description={error?.message || '未知错误'}
            action={
              <Link href="/products/list">
                <ShadowButton>返回商品列表</ShadowButton>
              </Link>
            }
          />
        }
      >
        {productData && (
          <>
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
                <h1 className="text-2xl font-bold text-gray-900">编辑商品</h1>
                <p className="text-gray-600 mt-1">修改 {productData.product.name} 的信息</p>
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

            {/* 商品表单 */}
            <ProductForm
              product={productData.product}
              onSubmit={handleSubmit}
              onCancel={handleCancel}
              isLoading={isSubmitting}
              submitLabel="更新商品"
            />
          </>
        )}
      </DataState>
    </div>
  )
}
