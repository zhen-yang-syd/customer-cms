'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { ShadowButton } from '@/components/ui/shadow-button'
import { ShadowInput, ShadowTextarea } from '@/components/ui/shadow-input'
import { ShadowSelect } from '@/components/ui/shadow-select'
import { ShadowBox } from '@/components/ui/shadow-box'
import { LoadingSpinner } from '@/components/ui/loading-spinner'
import type { StockAdjustmentData } from '@/lib/validations/product'

interface StockAdjustmentModalProps {
  productId: string
  productName: string
  currentStock: number
  isOpen: boolean
  onClose: () => void
  onSuccess: () => void
}

export function StockAdjustmentModal({
  productId,
  productName,
  currentStock,
  isOpen,
  onClose,
  onSuccess
}: StockAdjustmentModalProps) {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm<StockAdjustmentData>({
    defaultValues: {
      product_id: productId,
      movement_type: 'in',
      quantity: 1,
      notes: '',
      reference_type: 'adjustment',
    }
  })

  const movementType = watch('movement_type')
  const quantity = watch('quantity')

  // 计算调整后的库存
  const getNewStock = () => {
    if (!quantity) return currentStock
    
    switch (movementType) {
      case 'in':
        return currentStock + quantity
      case 'out':
      case 'damaged':
        return Math.max(0, currentStock - quantity)
      case 'adjustment':
        return Math.max(0, quantity)
      default:
        return currentStock
    }
  }

  const handleFormSubmit = async (data: StockAdjustmentData) => {
    try {
      setIsSubmitting(true)
      setSubmitError(null)

      const response = await fetch(`/api/products/${productId}/stock`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || '库存调整失败')
      }

      // 成功调整
      reset()
      onSuccess()
      onClose()
      
    } catch (error) {
      console.error('库存调整失败:', error)
      setSubmitError((error as Error).message)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleCancel = () => {
    reset()
    setSubmitError(null)
    onClose()
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black/20 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <ShadowBox className="w-full max-w-md">
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-gray-900">调整库存</h2>
            <button
              onClick={handleCancel}
              className="p-1 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <div className="mb-4 p-3 bg-blue-50 rounded-lg">
            <p className="text-sm text-blue-800">
              <strong>{productName}</strong>
            </p>
            <p className="text-sm text-blue-600">当前库存：{currentStock} 件</p>
          </div>

          {/* 错误提示 */}
          {submitError && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-red-800 text-sm">{submitError}</p>
            </div>
          )}

          <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                调整类型 <span className="text-red-500">*</span>
              </label>
              <ShadowSelect
                {...register('movement_type')}
                options={[
                  { value: 'in', label: '入库 - 增加库存' },
                  { value: 'out', label: '出库 - 减少库存' },
                  { value: 'adjustment', label: '调整 - 设置为指定数量' },
                  { value: 'damaged', label: '损耗 - 商品损坏报废' },
                ]}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {movementType === 'adjustment' ? '调整后数量' : '变动数量'} <span className="text-red-500">*</span>
              </label>
              <ShadowInput
                type="number"
                min="1"
                {...register('quantity', { 
                  valueAsNumber: true,
                  required: '请输入数量'
                })}
                placeholder={movementType === 'adjustment' ? '设置库存数量' : '变动数量'}
                shadowVariant={errors.quantity ? 'error' : 'default'}
              />
              {errors.quantity && (
                <p className="mt-1 text-sm text-red-600">{errors.quantity.message}</p>
              )}
            </div>

            {/* 调整预览 */}
            <div className="p-3 bg-gray-50 rounded-lg">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">调整后库存：</span>
                <span className={`font-medium ${
                  getNewStock() === 0 ? 'text-red-600' :
                  getNewStock() < currentStock ? 'text-yellow-600' :
                  'text-green-600'
                }`}>
                  {getNewStock()} 件
                </span>
              </div>
              <div className="flex justify-between items-center mt-1">
                <span className="text-sm text-gray-600">变动：</span>
                <span className={`text-sm font-medium ${
                  getNewStock() - currentStock > 0 ? 'text-green-600' :
                  getNewStock() - currentStock < 0 ? 'text-red-600' :
                  'text-gray-600'
                }`}>
                  {getNewStock() - currentStock > 0 ? '+' : ''}
                  {getNewStock() - currentStock}
                </span>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                备注说明
              </label>
              <ShadowTextarea
                {...register('notes')}
                placeholder="请说明调整原因..."
                rows={3}
              />
            </div>

            <div className="flex gap-3 pt-4">
              <ShadowButton
                type="button"
                shadowVariant="warning"
                onClick={handleCancel}
                disabled={isSubmitting}
              >
                取消
              </ShadowButton>
              
              <ShadowButton
                type="submit"
                disabled={isSubmitting}
                className="flex-1"
              >
                {isSubmitting ? (
                  <span className="flex items-center justify-center gap-2">
                    <LoadingSpinner size="sm" />
                    处理中...
                  </span>
                ) : (
                  '确认调整'
                )}
              </ShadowButton>
            </div>
          </form>
        </div>
      </ShadowBox>
    </div>
  )
}
