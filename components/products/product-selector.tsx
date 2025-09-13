'use client'

import { useState, useEffect } from 'react'
import { ShadowInput } from '@/components/ui/shadow-input'
import { ShadowButton } from '@/components/ui/shadow-button'
import { ShadowBox } from '@/components/ui/shadow-box'
import { DataState } from '@/components/ui/loading-spinner'
import type { ProductSelectorItem } from '@/lib/types/product'

interface ProductSelectorProps {
  onSelect: (product: ProductSelectorItem) => void
  selectedProducts?: string[] // 已选择的商品ID列表
  isOpen: boolean
  onClose: () => void
}

export function ProductSelector({ 
  onSelect, 
  selectedProducts = [], 
  isOpen, 
  onClose 
}: ProductSelectorProps) {
  const [searchTerm, setSearchTerm] = useState('')
  const [products, setProducts] = useState<ProductSelectorItem[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<Error | null>(null)

  // 搜索商品
  const searchProducts = async (search: string) => {
    if (!search.trim()) {
      setProducts([])
      return
    }

    try {
      setLoading(true)
      setError(null)

      const params = new URLSearchParams({
        search,
        limit: '20',
        is_active: 'true',
        in_stock: 'true', // 只显示有库存的商品
      })

      const response = await fetch(`/api/products?${params}`)
      
      if (!response.ok) {
        throw new Error('搜索商品失败')
      }

      const data = await response.json()
      
      // 转换为选择器需要的格式
      const selectorItems: ProductSelectorItem[] = data.products.map((p: Record<string, unknown>) => ({
        id: p.id as string,
        name: p.name as string,
        brand: p.brand as string,
        sku: p.sku as string,
        retail_price: p.retail_price as number,
        current_stock: p.current_stock as number,
        media_url: (p.product_media as Record<string, unknown>[])?.find((m: Record<string, unknown>) => m.is_primary)?.media_url as string,
        unit: p.unit as string,
      }))

      setProducts(selectorItems)

    } catch (error) {
      console.error('搜索商品失败:', error)
      setError(error as Error)
    } finally {
      setLoading(false)
    }
  }

  // 搜索防抖
  useEffect(() => {
    const timer = setTimeout(() => {
      searchProducts(searchTerm)
    }, 300)

    return () => clearTimeout(timer)
  }, [searchTerm])

  const handleProductSelect = (product: ProductSelectorItem) => {
    onSelect(product)
    setSearchTerm('')
    setProducts([])
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black/20 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <ShadowBox className="w-full max-w-2xl max-h-[80vh] overflow-hidden">
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-gray-900">选择商品</h2>
            <button
              onClick={onClose}
              className="p-1 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <div className="mb-4">
            <ShadowInput
              placeholder="搜索商品名称、品牌或SKU..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="max-h-96 overflow-y-auto">
            <DataState
              isLoading={loading}
              isEmpty={products.length === 0 && searchTerm.length > 0}
              error={error}
              loadingComponent={
                <div className="space-y-3">
                  {[1,2,3].map(i => (
                    <div key={i} className="h-16 bg-gray-200 rounded animate-pulse" />
                  ))}
                </div>
              }
              emptyComponent={
                searchTerm.length > 0 ? (
                  <div className="text-center py-8">
                    <p className="text-gray-500">未找到匹配的商品</p>
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <p className="text-gray-500">请输入关键词搜索商品</p>
                  </div>
                )
              }
            >
              <div className="space-y-2">
                {products.map(product => {
                  const isSelected = selectedProducts.includes(product.id)
                  
                  return (
                    <div
                      key={product.id}
                      className={`p-3 border rounded-lg cursor-pointer transition-all ${
                        isSelected 
                          ? 'border-blue-300 bg-blue-50' 
                          : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                      }`}
                      onClick={() => !isSelected && handleProductSelect(product)}
                    >
                      <div className="flex items-center gap-3">
                        {product.media_url ? (
                          <div 
                            className="w-12 h-12 rounded-lg bg-cover bg-center border border-gray-200" 
                            style={{ backgroundImage: `url(${product.media_url})` }}
                          />
                        ) : (
                          <div className="w-12 h-12 rounded-lg bg-gray-200 flex items-center justify-center border border-gray-200">
                            <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                            </svg>
                          </div>
                        )}
                        
                        <div className="flex-1">
                          <h4 className="font-medium text-gray-900">{product.name}</h4>
                          {product.brand && (
                            <p className="text-sm text-gray-500">{product.brand}</p>
                          )}
                          {product.sku && (
                            <p className="text-xs text-gray-400">SKU: {product.sku}</p>
                          )}
                        </div>
                        
                        <div className="text-right">
                          <p className="font-medium text-gray-900">
                            ¥{(product.retail_price || 0).toFixed(2)}
                          </p>
                          <p className="text-sm text-gray-600">
                            库存：{product.current_stock} {product.unit}
                          </p>
                        </div>

                        {isSelected && (
                          <div className="text-blue-600">
                            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                            </svg>
                          </div>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            </DataState>
          </div>

          <div className="flex gap-3 pt-4 border-t border-gray-200">
            <ShadowButton
              type="button"
              shadowVariant="warning"
              onClick={onClose}
              className="flex-1"
            >
              关闭
            </ShadowButton>
          </div>
        </div>
      </ShadowBox>
    </div>
  )
}
