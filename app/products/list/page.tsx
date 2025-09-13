'use client'

import { useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { ShadowButton } from '@/components/ui/shadow-button'
import { ShadowInput } from '@/components/ui/shadow-input'
import { ShadowSelect } from '@/components/ui/shadow-select'
import { ShadowBox } from '@/components/ui/shadow-box'
import { ShadowTable, type Column } from '@/components/ui/shadow-table'
import { DataState } from '@/components/ui/loading-spinner'
import { TableSkeleton } from '@/components/ui/skeleton'
import { EmptyState } from '@/components/ui/loading-spinner'
import type { Product, ProductCategory, ProductListResponse } from '@/lib/types/product'

// 禁用静态生成
export const dynamic = 'force-dynamic'

export default function ProductListPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  
  // 状态管理
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)
  const [categories, setCategories] = useState<ProductCategory[]>([])
  
  // 搜索和筛选状态
  const [searchTerm, setSearchTerm] = useState(searchParams.get('search') || '')
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category_id') || '')
  const [brandFilter, setBrandFilter] = useState(searchParams.get('brand') || '')
  const [stockFilter, setStockFilter] = useState(searchParams.get('stock_filter') || '')
  const [sortBy, setSortBy] = useState(searchParams.get('sort_by') || 'created_at')
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>(
    (searchParams.get('sort_order') as 'asc' | 'desc') || 'desc'
  )
  
  // 分页状态
  const [currentPage, setCurrentPage] = useState(parseInt(searchParams.get('page') || '1'))
  const [totalPages, setTotalPages] = useState(1)
  const [totalProducts, setTotalProducts] = useState(0)
  const pageSize = 10

  // 获取商品列表
  const fetchProducts = async () => {
    try {
      setLoading(true)
      setError(null)

      const params = new URLSearchParams({
        page: currentPage.toString(),
        limit: pageSize.toString(),
        sort_by: sortBy,
        sort_order: sortOrder,
      })

      if (searchTerm) params.append('search', searchTerm)
      if (selectedCategory) params.append('category_id', selectedCategory)
      if (brandFilter) params.append('brand', brandFilter)
      
      // 处理库存筛选
      if (stockFilter === 'in_stock') params.append('in_stock', 'true')
      if (stockFilter === 'out_of_stock') params.append('in_stock', 'false')
      if (stockFilter === 'low_stock') params.append('low_stock', 'true')

      const response = await fetch(`/api/products?${params}`)
      
      if (!response.ok) {
        throw new Error('获取商品列表失败')
      }

      const data: ProductListResponse = await response.json()
      
      setProducts(data.products)
      setTotalProducts(data.total)
      setTotalPages(Math.ceil(data.total / pageSize))

    } catch (error) {
      console.error('获取商品列表失败:', error)
      setError(error as Error)
    } finally {
      setLoading(false)
    }
  }

  // 获取分类列表
  const fetchCategories = async () => {
    try {
      const response = await fetch('/api/products/categories')
      if (response.ok) {
        const categoriesData = await response.json()
        setCategories(flattenCategories(categoriesData))
      }
    } catch (error) {
      console.error('获取分类失败:', error)
    }
  }

  // 将嵌套分类转换为平面列表
  const flattenCategories = (categories: ProductCategory[]): ProductCategory[] => {
    const flattened: ProductCategory[] = []
    
    const flatten = (cats: ProductCategory[], level = 0) => {
      cats.forEach(cat => {
        flattened.push({
          ...cat,
          name: '  '.repeat(level) + cat.name
        })
        if (cat.children) {
          flatten(cat.children, level + 1)
        }
      })
    }
    
    flatten(categories)
    return flattened
  }

  // 初始化数据
  useEffect(() => {
    fetchProducts()
    fetchCategories()
  }, [currentPage, sortBy, sortOrder])

  // 搜索筛选效果
  useEffect(() => {
    if (searchTerm || selectedCategory || brandFilter || stockFilter) {
      fetchProducts()
    }
  }, [searchTerm, selectedCategory, brandFilter, stockFilter])

  // 搜索和筛选
  const handleSearch = () => {
    setCurrentPage(1)
    fetchProducts()
  }

  const handleReset = () => {
    setSearchTerm('')
    setSelectedCategory('')
    setBrandFilter('')
    setStockFilter('')
    setCurrentPage(1)
    setSortBy('created_at')
    setSortOrder('desc')
    router.push('/products/list')
  }

  // 表格列定义
  const columns: Column<Product>[] = [
    {
      key: 'name',
      header: '商品信息',
      sortable: true,
      render: (value, row) => (
        <div className="flex items-center gap-3">
          {row.media && row.media.length > 0 ? (
            <div 
              className="w-12 h-12 rounded-lg bg-cover bg-center border border-gray-200" 
              style={{ backgroundImage: `url(${row.media.find(m => m.is_primary)?.media_url || row.media[0]?.media_url})` }}
              title={row.name}
            />
          ) : (
            <div className="w-12 h-12 rounded-lg bg-gray-200 flex items-center justify-center border border-gray-200">
              <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
              </svg>
            </div>
          )}
          <div>
            <p className="font-medium text-gray-900">{row.name}</p>
            {row.brand && (
              <p className="text-sm text-gray-500">{row.brand}</p>
            )}
            {row.sku && (
              <p className="text-xs text-gray-400">SKU: {row.sku}</p>
            )}
          </div>
        </div>
      )
    },
    {
      key: 'category_id',
      header: '分类',
      render: (value, row) => (
        <span className="text-sm text-gray-600">
          {row.category?.name || '未分类'}
        </span>
      )
    },
    {
      key: 'retail_price',
      header: '零售价',
      sortable: true,
      render: (value) => (
        <span className="font-medium text-gray-900">
          ¥{(value as number || 0).toFixed(2)}
        </span>
      )
    },
    {
      key: 'current_stock',
      header: '库存',
      sortable: true,
      render: (value, row) => {
        const stock = value as number
        const minStock = row.min_stock_level
        const isLowStock = stock <= minStock
        const isOutOfStock = stock === 0
        
        return (
          <div className="text-center">
            <span className={`font-medium ${
              isOutOfStock ? 'text-red-600' : 
              isLowStock ? 'text-yellow-600' : 
              'text-green-600'
            }`}>
              {stock} {row.unit}
            </span>
            {isLowStock && !isOutOfStock && (
              <p className="text-xs text-yellow-600">库存不足</p>
            )}
            {isOutOfStock && (
              <p className="text-xs text-red-600">缺货</p>
            )}
          </div>
        )
      }
    },
    {
      key: 'updated_at',
      header: '最后更新',
      sortable: true,
      render: (value) => (
        <span className="text-sm text-gray-600">
          {new Date(value as string).toLocaleDateString()}
        </span>
      )
    },
    {
      key: 'id',
      header: '操作',
      render: (value, row) => (
        <div className="flex gap-2">
          <Link href={`/products/${row.id}`}>
            <ShadowButton size="sm">查看</ShadowButton>
          </Link>
          <Link href={`/products/${row.id}/edit`}>
            <ShadowButton size="sm" shadowVariant="success">编辑</ShadowButton>
          </Link>
        </div>
      )
    }
  ]

  return (
    <div className="p-6 space-y-6">
      {/* 页面标题 */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">商品管理</h1>
          <p className="text-gray-600 mt-1">管理您的商品信息和库存</p>
        </div>
        <Link href="/products/add">
          <ShadowButton shadowVariant="success">
            + 添加商品
          </ShadowButton>
        </Link>
      </div>

      {/* 搜索和筛选工具栏 */}
      <ShadowBox className="p-4">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              搜索商品
            </label>
            <ShadowInput
              placeholder="名称、品牌、SKU..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              商品分类
            </label>
            <ShadowSelect
              options={[
                { value: '', label: '全部分类' },
                ...categories.map(cat => ({
                  value: cat.id,
                  label: cat.name
                }))
              ]}
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              品牌筛选
            </label>
            <ShadowInput
              placeholder="品牌名称"
              value={brandFilter}
              onChange={(e) => setBrandFilter(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              库存状态
            </label>
            <ShadowSelect
              options={[
                { value: '', label: '全部' },
                { value: 'in_stock', label: '有库存' },
                { value: 'low_stock', label: '库存不足' },
                { value: 'out_of_stock', label: '缺货' },
              ]}
              value={stockFilter}
              onChange={(e) => setStockFilter(e.target.value)}
            />
          </div>

          <div className="flex items-end gap-2">
            <ShadowButton onClick={handleSearch} className="flex-1">
              搜索
            </ShadowButton>
            <ShadowButton shadowVariant="warning" onClick={handleReset}>
              重置
            </ShadowButton>
          </div>
        </div>
      </ShadowBox>

      {/* 商品列表 */}
      <DataState
        isLoading={loading}
        isEmpty={products.length === 0}
        error={error}
        loadingComponent={<TableSkeleton rows={10} columns={6} />}
        emptyComponent={
          <EmptyState
            title="暂无商品"
            description="还没有商品记录，点击上方按钮添加您的第一个商品"
            action={
              <Link href="/products/add">
                <ShadowButton shadowVariant="success">
                  + 添加商品
                </ShadowButton>
              </Link>
            }
            icon={
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center">
                <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                </svg>
              </div>
            }
          />
        }
      >
        <>
          <ShadowTable
            data={products}
            columns={columns}
            onRowClick={(product) => router.push(`/products/${product.id}`)}
            getRowStatus={(product) => 
              product.current_stock === 0 ? 'error' :
              product.current_stock <= product.min_stock_level ? 'warning' :
              null
            }
          />

          {/* 分页控制 */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between mt-6">
              <div className="text-sm text-gray-600">
                共 {totalProducts} 个商品，第 {currentPage} / {totalPages} 页
              </div>
              
              <div className="flex gap-2">
                <ShadowButton
                  size="sm"
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage(currentPage - 1)}
                >
                  上一页
                </ShadowButton>
                
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  const pageNum = i + 1
                  return (
                    <ShadowButton
                      key={pageNum}
                      size="sm"
                      shadowVariant={currentPage === pageNum ? 'success' : 'default'}
                      onClick={() => setCurrentPage(pageNum)}
                    >
                      {pageNum}
                    </ShadowButton>
                  )
                })}
                
                <ShadowButton
                  size="sm"
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage(currentPage + 1)}
                >
                  下一页
                </ShadowButton>
              </div>
            </div>
          )}
        </>
      </DataState>

      {/* 商品统计信息 */}
      {!loading && products.length > 0 && (
        <ShadowBox className="p-4">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 text-center">
            <div>
              <p className="text-2xl font-bold text-blue-600">{totalProducts}</p>
              <p className="text-sm text-gray-600">总商品数</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-green-600">
                {products.filter(p => p.current_stock > 0).length}
              </p>
              <p className="text-sm text-gray-600">有库存</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-yellow-600">
                {products.filter(p => p.current_stock <= p.min_stock_level && p.current_stock > 0).length}
              </p>
              <p className="text-sm text-gray-600">库存不足</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-red-600">
                {products.filter(p => p.current_stock === 0).length}
              </p>
              <p className="text-sm text-gray-600">缺货</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-purple-600">
                ¥{products.reduce((sum, p) => sum + (p.retail_price || 0) * p.current_stock, 0).toLocaleString()}
              </p>
              <p className="text-sm text-gray-600">库存价值</p>
            </div>
          </div>
        </ShadowBox>
      )}
    </div>
  )
}
