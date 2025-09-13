'use client'

import { useState, useEffect } from 'react'
import { useForm, useFieldArray } from 'react-hook-form'
import { ShadowButton } from '@/components/ui/shadow-button'
import { ShadowInput, ShadowTextarea } from '@/components/ui/shadow-input'
import { ShadowSelect } from '@/components/ui/shadow-select'
import { ShadowBox } from '@/components/ui/shadow-box'
import { LoadingSpinner, DataState } from '@/components/ui/loading-spinner'
import type { ProductFormData } from '@/lib/validations/product'
import type { Product, ProductCategory } from '@/lib/types/product'

interface ProductFormProps {
  product?: Product
  onSubmit: (data: ProductFormData) => Promise<void>
  onCancel?: () => void
  isLoading?: boolean
  submitLabel?: string
}

export function ProductForm({ 
  product, 
  onSubmit, 
  onCancel, 
  isLoading = false,
  submitLabel = '保存商品'
}: ProductFormProps) {
  const [categories, setCategories] = useState<ProductCategory[]>([])
  const [categoriesLoading, setCategoriesLoading] = useState(true)
  const [categoriesError, setCategoriesError] = useState<Error | null>(null)

  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isDirty },
  } = useForm<ProductFormData>({
    defaultValues: product ? {
      name: product.name,
      brand: product.brand || '',
      sku: product.sku || '',
      barcode: product.barcode || '',
      description: product.description || '',
      category_id: product.category_id || '',
      cost_price: product.cost_price || 0,
      retail_price: product.retail_price || 0,
      current_stock: product.current_stock,
      min_stock_level: product.min_stock_level,
      max_stock_level: product.max_stock_level || undefined,
      unit: product.unit,
      weight: product.weight || undefined,
      dimensions: product.dimensions || {},
      specifications: product.specifications as Record<string, string> || {},
      media: [],
      social_links: [],
    } : {
      name: '',
      brand: '',
      sku: '',
      barcode: '',
      description: '',
      category_id: '',
      cost_price: 0,
      retail_price: 0,
      current_stock: 0,
      min_stock_level: 0,
      max_stock_level: undefined,
      unit: 'pcs',
      weight: undefined,
      dimensions: {},
      specifications: {},
      media: [],
      social_links: [],
    }
  })

  const { fields: mediaFields, append: appendMedia, remove: removeMedia } = useFieldArray({
    control,
    name: 'media'
  })

  const { fields: socialFields, append: appendSocial, remove: removeSocial } = useFieldArray({
    control,
    name: 'social_links'
  })

  // 规格字段暂时不使用表单数组
  // const { fields: specFields, append: appendSpec, remove: removeSpec } = useFieldArray({
  //   control,
  //   name: 'specifications' as never
  // })

  // 获取商品分类
  useEffect(() => {
    async function fetchCategories() {
      try {
        setCategoriesLoading(true)
        const response = await fetch('/api/products/categories')
        if (!response.ok) {
          throw new Error('获取分类失败')
        }
        const categoriesData = await response.json()
        setCategories(flattenCategories(categoriesData))
      } catch (error) {
        console.error('获取分类失败:', error)
        setCategoriesError(error as Error)
      } finally {
        setCategoriesLoading(false)
      }
    }

    fetchCategories()
  }, [])

  // 将嵌套分类转换为平面列表（用于选择器）
  const flattenCategories = (categories: ProductCategory[]): ProductCategory[] => {
    const flattened: ProductCategory[] = []
    
    const flatten = (cats: ProductCategory[], level = 0) => {
      cats.forEach(cat => {
        flattened.push({
          ...cat,
          name: '  '.repeat(level) + cat.name // 添加缩进表示层级
        })
        if (cat.children) {
          flatten(cat.children, level + 1)
        }
      })
    }
    
    flatten(categories)
    return flattened
  }

  const handleFormSubmit = async (data: ProductFormData) => {
    try {
      await onSubmit(data)
    } catch (error) {
      console.error('提交表单失败:', error)
    }
  }

  const addNewMedia = () => {
    appendMedia({
      media_type: 'image',
      media_url: '',
      thumbnail_url: '',
      alt_text: '',
      sort_order: mediaFields.length,
      is_primary: mediaFields.length === 0,
    })
  }

  const addNewSocialLink = () => {
    appendSocial({
      platform: 'instagram',
      url: '',
    })
  }

  const unitOptions = [
    { value: 'pcs', label: '件' },
    { value: 'kg', label: '公斤' },
    { value: 'g', label: '克' },
    { value: 'box', label: '盒' },
    { value: 'set', label: '套' },
    { value: 'pair', label: '双' },
    { value: 'bottle', label: '瓶' },
    { value: 'pack', label: '包' },
  ]

  const platformOptions = [
    { value: 'facebook', label: 'Facebook' },
    { value: 'instagram', label: 'Instagram' },
    { value: 'tiktok', label: 'TikTok' },
    { value: 'twitter', label: 'Twitter' },
    { value: 'youtube', label: 'YouTube' },
  ]

  return (
    <ShadowBox className="p-6">
      <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
        {/* 基本信息 */}
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-4">基本信息</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                商品名称 <span className="text-red-500">*</span>
              </label>
              <ShadowInput
                {...register('name')}
                placeholder="请输入商品名称"
                shadowVariant={errors.name ? 'error' : 'default'}
              />
              {errors.name && (
                <p className="mt-1 text-sm text-red-600">{errors.name.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                品牌
              </label>
              <ShadowInput
                {...register('brand')}
                placeholder="商品品牌"
                shadowVariant={errors.brand ? 'error' : 'default'}
              />
              {errors.brand && (
                <p className="mt-1 text-sm text-red-600">{errors.brand.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                商品分类
              </label>
              <DataState
                isLoading={categoriesLoading}
                isEmpty={categories.length === 0}
                error={categoriesError}
                loadingComponent={<div className="h-10 bg-gray-200 rounded animate-pulse" />}
                emptyComponent={<p className="text-gray-500 text-sm">暂无分类</p>}
              >
                <ShadowSelect
                  {...register('category_id')}
                  options={[
                    { value: '', label: '请选择分类' },
                    ...categories.map(cat => ({
                      value: cat.id,
                      label: cat.name
                    }))
                  ]}
                  shadowVariant={errors.category_id ? 'error' : 'default'}
                />
              </DataState>
              {errors.category_id && (
                <p className="mt-1 text-sm text-red-600">{errors.category_id.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                SKU编码
              </label>
              <ShadowInput
                {...register('sku')}
                placeholder="商品SKU"
                shadowVariant={errors.sku ? 'error' : 'default'}
              />
              {errors.sku && (
                <p className="mt-1 text-sm text-red-600">{errors.sku.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                条形码
              </label>
              <ShadowInput
                {...register('barcode')}
                placeholder="商品条形码"
                shadowVariant={errors.barcode ? 'error' : 'default'}
              />
              {errors.barcode && (
                <p className="mt-1 text-sm text-red-600">{errors.barcode.message}</p>
              )}
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                商品描述
              </label>
              <ShadowTextarea
                {...register('description')}
                placeholder="详细描述商品信息..."
                rows={3}
                shadowVariant={errors.description ? 'error' : 'default'}
              />
              {errors.description && (
                <p className="mt-1 text-sm text-red-600">{errors.description.message}</p>
              )}
            </div>
          </div>
        </div>

        {/* 价格和库存 */}
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-4">价格和库存</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                成本价
              </label>
              <ShadowInput
                type="number"
                step="0.01"
                min="0"
                {...register('cost_price', { valueAsNumber: true })}
                placeholder="0.00"
                shadowVariant={errors.cost_price ? 'error' : 'default'}
              />
              {errors.cost_price && (
                <p className="mt-1 text-sm text-red-600">{errors.cost_price.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                零售价
              </label>
              <ShadowInput
                type="number"
                step="0.01"
                min="0"
                {...register('retail_price', { valueAsNumber: true })}
                placeholder="0.00"
                shadowVariant={errors.retail_price ? 'error' : 'default'}
              />
              {errors.retail_price && (
                <p className="mt-1 text-sm text-red-600">{errors.retail_price.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                计量单位
              </label>
              <ShadowSelect
                {...register('unit')}
                options={unitOptions}
                shadowVariant={errors.unit ? 'error' : 'default'}
              />
              {errors.unit && (
                <p className="mt-1 text-sm text-red-600">{errors.unit.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                当前库存
              </label>
              <ShadowInput
                type="number"
                min="0"
                {...register('current_stock', { valueAsNumber: true })}
                placeholder="0"
                shadowVariant={errors.current_stock ? 'error' : 'default'}
              />
              {errors.current_stock && (
                <p className="mt-1 text-sm text-red-600">{errors.current_stock.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                最小库存
              </label>
              <ShadowInput
                type="number"
                min="0"
                {...register('min_stock_level', { valueAsNumber: true })}
                placeholder="0"
                shadowVariant={errors.min_stock_level ? 'error' : 'default'}
              />
              {errors.min_stock_level && (
                <p className="mt-1 text-sm text-red-600">{errors.min_stock_level.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                最大库存（可选）
              </label>
              <ShadowInput
                type="number"
                min="0"
                {...register('max_stock_level', { valueAsNumber: true })}
                placeholder="不限制"
                shadowVariant={errors.max_stock_level ? 'error' : 'default'}
              />
              {errors.max_stock_level && (
                <p className="mt-1 text-sm text-red-600">{errors.max_stock_level.message}</p>
              )}
            </div>
          </div>
        </div>

        {/* 物理属性 */}
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-4">物理属性</h3>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                重量 (kg)
              </label>
              <ShadowInput
                type="number"
                step="0.001"
                min="0"
                {...register('weight', { valueAsNumber: true })}
                placeholder="0.000"
                shadowVariant={errors.weight ? 'error' : 'default'}
              />
              {errors.weight && (
                <p className="mt-1 text-sm text-red-600">{errors.weight.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                长度 (cm)
              </label>
              <ShadowInput
                type="number"
                step="0.1"
                min="0"
                {...register('dimensions.length', { valueAsNumber: true })}
                placeholder="0.0"
                size="sm"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                宽度 (cm)
              </label>
              <ShadowInput
                type="number"
                step="0.1"
                min="0"
                {...register('dimensions.width', { valueAsNumber: true })}
                placeholder="0.0"
                size="sm"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                高度 (cm)
              </label>
              <ShadowInput
                type="number"
                step="0.1"
                min="0"
                {...register('dimensions.height', { valueAsNumber: true })}
                placeholder="0.0"
                size="sm"
              />
            </div>
          </div>
        </div>

        {/* 商品媒体 */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">商品媒体</h3>
            <ShadowButton
              type="button"
              size="sm"
              onClick={addNewMedia}
              shadowVariant="success"
            >
              + 添加媒体
            </ShadowButton>
          </div>

          {mediaFields.length === 0 ? (
            <p className="text-gray-500 text-sm py-4">暂无媒体文件，点击上方按钮添加</p>
          ) : (
            <div className="space-y-4">
              {mediaFields.map((field, index) => (
                <ShadowBox key={field.id} className="p-4">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="font-medium text-gray-900">媒体 {index + 1}</h4>
                    <ShadowButton
                      type="button"
                      size="sm"
                      shadowVariant="danger"
                      onClick={() => removeMedia(index)}
                    >
                      删除
                    </ShadowButton>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        媒体类型
                      </label>
                      <ShadowSelect
                        {...register(`media.${index}.media_type`)}
                        options={[
                          { value: 'image', label: '图片' },
                          { value: 'video', label: '视频' },
                          { value: 'document', label: '文档' }
                        ]}
                        size="sm"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        媒体URL <span className="text-red-500">*</span>
                      </label>
                      <ShadowInput
                        {...register(`media.${index}.media_url`)}
                        placeholder="https://..."
                        size="sm"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        缩略图URL
                      </label>
                      <ShadowInput
                        {...register(`media.${index}.thumbnail_url`)}
                        placeholder="https://..."
                        size="sm"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        替代文本
                      </label>
                      <ShadowInput
                        {...register(`media.${index}.alt_text`)}
                        placeholder="图片描述"
                        size="sm"
                      />
                    </div>

                    <div className="flex items-center gap-4 pt-2">
                      <label className="flex items-center">
                        <input
                          type="checkbox"
                          {...register(`media.${index}.is_primary`)}
                          className="rounded border-gray-300 text-blue-600 shadow-sm focus:border-blue-300 focus:ring focus:ring-blue-200"
                        />
                        <span className="ml-2 text-sm text-gray-700">设为主图</span>
                      </label>
                    </div>
                  </div>
                </ShadowBox>
              ))}
            </div>
          )}
        </div>

        {/* 社交媒体链接 */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">社交媒体链接</h3>
            <ShadowButton
              type="button"
              size="sm"
              onClick={addNewSocialLink}
              shadowVariant="success"
            >
              + 添加链接
            </ShadowButton>
          </div>

          {socialFields.length > 0 && (
            <div className="space-y-3">
              {socialFields.map((field, index) => (
                <div key={field.id} className="flex gap-3 items-end">
                  <div className="flex-1">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      平台
                    </label>
                    <ShadowSelect
                      {...register(`social_links.${index}.platform`)}
                      options={platformOptions}
                      size="sm"
                    />
                  </div>
                  <div className="flex-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      链接地址
                    </label>
                    <ShadowInput
                      {...register(`social_links.${index}.url`)}
                      placeholder="https://..."
                      size="sm"
                    />
                  </div>
                  <ShadowButton
                    type="button"
                    size="sm"
                    shadowVariant="danger"
                    onClick={() => removeSocial(index)}
                  >
                    删除
                  </ShadowButton>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* 表单操作按钮 */}
        <div className="flex gap-4 pt-6 border-t border-gray-200">
          {onCancel && (
            <ShadowButton
              type="button"
              shadowVariant="warning"
              onClick={onCancel}
              disabled={isLoading}
            >
              取消
            </ShadowButton>
          )}
          
          <ShadowButton
            type="submit"
            disabled={isLoading || !isDirty}
            className="flex-1"
          >
            {isLoading ? (
              <span className="flex items-center justify-center gap-2">
                <LoadingSpinner size="sm" />
                处理中...
              </span>
            ) : (
              submitLabel
            )}
          </ShadowButton>
        </div>

        {/* 表单验证错误总览 */}
        {Object.keys(errors).length > 0 && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <h4 className="text-sm font-medium text-red-800 mb-2">请修正以下错误：</h4>
            <p className="text-sm text-red-700">
              请检查表单中标红的字段并修正错误信息
            </p>
          </div>
        )}
      </form>
    </ShadowBox>
  )
}
