'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { ShadowButton } from '@/components/ui/shadow-button'
import { ShadowBox } from '@/components/ui/shadow-box'
import { ShadowTable, type Column } from '@/components/ui/shadow-table'
import { DataState } from '@/components/ui/loading-spinner'
import { CardSkeleton } from '@/components/ui/skeleton'
import { EmptyState } from '@/components/ui/loading-spinner'
import type { ProductDetailResponse, StockMovement } from '@/lib/types/product'

// 禁用静态生成
export const dynamic = 'force-dynamic'

export default function ProductDetailPage() {
  const params = useParams()
  const router = useRouter()
  const productId = params.id as string

  const [productData, setProductData] = useState<ProductDetailResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)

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

  const handleDeleteProduct = async () => {
    if (!confirm('确定要删除这个商品吗？此操作不可恢复。')) {
      return
    }

    try {
      const response = await fetch(`/api/products/${productId}`, {
        method: 'DELETE',
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || '删除商品失败')
      }

      router.push('/products/list')
    } catch (error) {
      console.error('删除商品失败:', error)
      alert((error as Error).message)
    }
  }

  // 库存记录表格列定义
  const stockColumns: Column<StockMovement>[] = [
    {
      key: 'created_at',
      header: '时间',
      render: (value) => (
        <span className="text-sm text-gray-600">
          {new Date(value as string).toLocaleString()}
        </span>
      )
    },
    {
      key: 'movement_type',
      header: '类型',
      render: (value) => {
        const typeConfig = {
          in: { label: '入库', color: 'bg-green-100 text-green-800' },
          out: { label: '出库', color: 'bg-blue-100 text-blue-800' },
          adjustment: { label: '调整', color: 'bg-yellow-100 text-yellow-800' },
          damaged: { label: '损耗', color: 'bg-red-100 text-red-800' },
        }
        const config = typeConfig[value as keyof typeof typeConfig]
        
        return (
          <span className={`px-2 py-1 rounded-full text-xs font-medium ${config.color}`}>
            {config.label}
          </span>
        )
      }
    },
    {
      key: 'quantity',
      header: '数量变化',
      render: (value, row) => (
        <span className={`font-medium ${
          row.movement_type === 'in' ? 'text-green-600' : 
          row.movement_type === 'out' || row.movement_type === 'damaged' ? 'text-red-600' : 
          'text-yellow-600'
        }`}>
          {row.movement_type === 'in' ? '+' : 
           row.movement_type === 'out' || row.movement_type === 'damaged' ? '-' : ''}
          {value as number}
        </span>
      )
    },
    {
      key: 'reference_type',
      header: '关联类型',
      render: (value) => {
        if (!value) return <span className="text-gray-400">-</span>
        
        const typeNames = {
          order: '订单',
          purchase: '采购',
          adjustment: '手动调整',
        }
        return typeNames[value as keyof typeof typeNames] || value
      }
    },
    {
      key: 'notes',
      header: '备注',
      render: (value) => (
        <span className="text-sm text-gray-600">
          {value || '-'}
        </span>
      )
    }
  ]

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      <DataState
        isLoading={loading}
        isEmpty={!productData}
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
            {/* 页面标题和操作 */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <Link href="/products/list">
                  <button className="p-2 rounded-lg hover:bg-gray-100 transition-colors">
                    <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                    </svg>
                  </button>
                </Link>
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">{productData.product.name}</h1>
                  {productData.product.brand && (
                    <p className="text-gray-600">品牌：{productData.product.brand}</p>
                  )}
                </div>
              </div>
              
              <div className="flex gap-3">
                <Link href={`/products/${productId}/edit`}>
                  <ShadowButton shadowVariant="success">编辑商品</ShadowButton>
                </Link>
                <ShadowButton
                  shadowVariant="danger"
                  onClick={handleDeleteProduct}
                >
                  删除商品
                </ShadowButton>
              </div>
            </div>

            {/* 商品基本信息和库存状态 */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* 基本信息 */}
              <ShadowBox className="p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">基本信息</h2>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-600">商品名称：</span>
                    <span className="font-medium">{productData.product.name}</span>
                  </div>
                  
                  {productData.product.brand && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">品牌：</span>
                      <span className="font-medium">{productData.product.brand}</span>
                    </div>
                  )}
                  
                  {productData.product.sku && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">SKU：</span>
                      <span className="font-medium">{productData.product.sku}</span>
                    </div>
                  )}
                  
                  {productData.product.category && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">分类：</span>
                      <span className="font-medium">{productData.product.category.name}</span>
                    </div>
                  )}
                  
                  <div className="flex justify-between">
                    <span className="text-gray-600">成本价：</span>
                    <span className="font-medium">¥{(productData.product.cost_price || 0).toFixed(2)}</span>
                  </div>
                  
                  <div className="flex justify-between">
                    <span className="text-gray-600">零售价：</span>
                    <span className="font-medium">¥{(productData.product.retail_price || 0).toFixed(2)}</span>
                  </div>
                  
                  <div className="flex justify-between">
                    <span className="text-gray-600">创建时间：</span>
                    <span className="font-medium">
                      {new Date(productData.product.created_at).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              </ShadowBox>

              {/* 库存状态 */}
              <ShadowBox className="p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">库存状态</h2>
                <div className="space-y-4">
                  <div className="text-center">
                    <p className={`text-3xl font-bold ${
                      productData.product.current_stock === 0 ? 'text-red-600' :
                      productData.product.current_stock <= productData.product.min_stock_level ? 'text-yellow-600' :
                      'text-green-600'
                    }`}>
                      {productData.product.current_stock}
                    </p>
                    <p className="text-gray-600">当前库存 ({productData.product.unit})</p>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4 text-center">
                    <div>
                      <p className="text-lg font-bold text-orange-600">
                        {productData.product.min_stock_level}
                      </p>
                      <p className="text-sm text-gray-600">最小库存</p>
                    </div>
                    <div>
                      <p className="text-lg font-bold text-blue-600">
                        {productData.product.max_stock_level || '不限制'}
                      </p>
                      <p className="text-sm text-gray-600">最大库存</p>
                    </div>
                  </div>

                  {/* 库存状态提示 */}
                  {productData.product.current_stock === 0 && (
                    <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-center">
                      <p className="text-red-800 font-medium">商品缺货</p>
                      <p className="text-red-600 text-sm">需要补充库存</p>
                    </div>
                  )}
                  
                  {productData.product.current_stock > 0 && 
                   productData.product.current_stock <= productData.product.min_stock_level && (
                    <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 text-center">
                      <p className="text-yellow-800 font-medium">库存不足</p>
                      <p className="text-yellow-600 text-sm">建议补充库存</p>
                    </div>
                  )}

                  <div className="pt-2">
                    <ShadowButton className="w-full" shadowVariant="success">
                      调整库存
                    </ShadowButton>
                  </div>
                </div>
              </ShadowBox>
            </div>

            {/* 商品媒体 */}
            {productData.media.length > 0 && (
              <ShadowBox className="p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">商品媒体</h2>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {productData.media.map(media => (
                    <div key={media.id} className="relative">
                      {media.media_type === 'image' ? (
                        <div 
                          className="aspect-square rounded-lg bg-cover bg-center border border-gray-200" 
                          style={{ backgroundImage: `url(${media.media_url})` }}
                          title={media.alt_text || productData.product.name}
                        />
                      ) : (
                        <div className="aspect-square rounded-lg border border-gray-200 flex items-center justify-center bg-gray-50">
                          <div className="text-center">
                            <svg className="w-8 h-8 text-gray-400 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              {media.media_type === 'video' ? (
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.828 14.828a4 4 0 01-5.656 0M9 10h1.586a1 1 0 01.707.293l2.414 2.414a1 1 0 00.707.293H15" />
                              ) : (
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                              )}
                            </svg>
                            <p className="text-xs text-gray-500">
                              {media.media_type === 'video' ? '视频' : '文档'}
                            </p>
                          </div>
                        </div>
                      )}
                      {media.is_primary && (
                        <div className="absolute top-2 right-2">
                          <span className="bg-blue-500 text-white text-xs px-2 py-1 rounded">
                            主图
                          </span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </ShadowBox>
            )}

            {/* 销售统计 */}
            {productData.sales_stats && (
              <ShadowBox className="p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">销售统计</h2>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                  <div>
                    <p className="text-2xl font-bold text-blue-600">
                      {productData.sales_stats.total_sold}
                    </p>
                    <p className="text-sm text-gray-600">总销售数量</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-green-600">
                      ¥{productData.sales_stats.total_revenue.toLocaleString()}
                    </p>
                    <p className="text-sm text-gray-600">总销售收入</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-purple-600">
                      {productData.sales_stats.times_sold}
                    </p>
                    <p className="text-sm text-gray-600">销售次数</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-orange-600">
                      ¥{productData.sales_stats.average_price.toFixed(2)}
                    </p>
                    <p className="text-sm text-gray-600">平均售价</p>
                  </div>
                </div>
              </ShadowBox>
            )}

            {/* 商品描述 */}
            {productData.product.description && (
              <ShadowBox className="p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">商品描述</h2>
                <p className="text-gray-700 whitespace-pre-wrap">{productData.product.description}</p>
              </ShadowBox>
            )}

            {/* 库存变动历史 */}
            <ShadowBox className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-gray-900">库存变动记录</h2>
                <ShadowButton size="sm" shadowVariant="success">
                  调整库存
                </ShadowButton>
              </div>
              
              {productData.stock_movements.length === 0 ? (
                <EmptyState
                  title="暂无库存记录"
                  description="还没有库存变动记录"
                />
              ) : (
                <ShadowTable
                  data={productData.stock_movements}
                  columns={stockColumns}
                  size="sm"
                />
              )}
            </ShadowBox>

            {/* 社交媒体链接 */}
            {productData.social_links.length > 0 && (
              <ShadowBox className="p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">社交媒体链接</h2>
                <div className="flex flex-wrap gap-3">
                  {productData.social_links.map(link => (
                    <a
                      key={link.id}
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 px-3 py-2 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                      <span className="text-sm font-medium capitalize">{link.platform}</span>
                      <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                      </svg>
                    </a>
                  ))}
                </div>
              </ShadowBox>
            )}

            {/* 快速操作 */}
            <ShadowBox className="p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">快速操作</h2>
              <div className="flex flex-wrap gap-3">
                <Link href={`/products/${productId}/sales-history`}>
                  <ShadowButton shadowVariant="success">查看销售历史</ShadowButton>
                </Link>
                <ShadowButton>调整库存</ShadowButton>
                <ShadowButton shadowVariant="warning">修改价格</ShadowButton>
                <Link href={`/products/${productId}/edit`}>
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
