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
import type { Customer, CustomerTag, CustomerListResponse } from '@/lib/types/customer'

// 禁用静态生成
export const dynamic = 'force-dynamic'

export default function CustomerListPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  
  // 状态管理
  const [customers, setCustomers] = useState<Customer[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)
  const [tags, setTags] = useState<CustomerTag[]>([])
  
  // 搜索和筛选状态
  const [searchTerm, setSearchTerm] = useState(searchParams.get('search') || '')
  const [selectedTags, setSelectedTags] = useState<string[]>(searchParams.getAll('tags'))
  const [riskLevel, setRiskLevel] = useState<string>(searchParams.get('risk_level') || '')
  const [sortBy, setSortBy] = useState(searchParams.get('sort_by') || 'created_at')
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>(
    (searchParams.get('sort_order') as 'asc' | 'desc') || 'desc'
  )
  
  // 分页状态
  const [currentPage, setCurrentPage] = useState(parseInt(searchParams.get('page') || '1'))
  const [totalPages, setTotalPages] = useState(1)
  const [totalCustomers, setTotalCustomers] = useState(0)
  const pageSize = 10

  // 获取客户列表
  const fetchCustomers = async () => {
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
      if (riskLevel) params.append('risk_level', riskLevel)
      selectedTags.forEach(tag => params.append('tags', tag))

      const response = await fetch(`/api/customers?${params}`)
      
      if (!response.ok) {
        throw new Error('获取客户列表失败')
      }

      const data: CustomerListResponse = await response.json()
      
      setCustomers(data.customers)
      setTotalCustomers(data.total)
      setTotalPages(Math.ceil(data.total / pageSize))

    } catch (error) {
      console.error('获取客户列表失败:', error)
      setError(error as Error)
    } finally {
      setLoading(false)
    }
  }

  // 获取标签列表
  const fetchTags = async () => {
    try {
      const response = await fetch('/api/customers/tags')
      if (response.ok) {
        const tagsData = await response.json()
        setTags(tagsData)
      }
    } catch (error) {
      console.error('获取标签失败:', error)
    }
  }

  // 初始化数据
  useEffect(() => {
    fetchCustomers()
    fetchTags()
  }, [currentPage, sortBy, sortOrder])

  // 单独的搜索效果
  useEffect(() => {
    if (searchTerm || selectedTags.length > 0 || riskLevel) {
      fetchCustomers()
    }
  }, [searchTerm, selectedTags, riskLevel])

  // 搜索和筛选
  const handleSearch = () => {
    setCurrentPage(1)
    fetchCustomers()
  }

  const handleReset = () => {
    setSearchTerm('')
    setSelectedTags([])
    setRiskLevel('')
    setCurrentPage(1)
    setSortBy('created_at')
    setSortOrder('desc')
    // 清空URL参数
    router.push('/customers/list')
  }

  // 表格列定义
  const columns: Column<Customer>[] = [
    {
      key: 'full_name',
      header: '客户姓名',
      sortable: true,
      render: (value, row) => (
        <div className="flex items-center gap-3">
          {row.avatar_url ? (
            <div 
              className="w-8 h-8 rounded-full bg-cover bg-center" 
              style={{ backgroundImage: `url(${row.avatar_url})` }}
              title={row.full_name}
            />
          ) : (
            <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center">
              <span className="text-sm font-medium text-gray-600">
                {row.full_name.charAt(0)}
              </span>
            </div>
          )}
          <div>
            <p className="font-medium text-gray-900">{row.full_name}</p>
            {row.nickname && (
              <p className="text-sm text-gray-500">({row.nickname})</p>
            )}
          </div>
        </div>
      )
    },
    {
      key: 'email',
      header: '联系方式',
      render: (value, row) => (
        <div className="text-sm">
          {row.email && (
            <p className="text-gray-900">{row.email}</p>
          )}
          {row.phone && (
            <p className="text-gray-600">{row.phone}</p>
          )}
        </div>
      )
    },
    {
      key: 'risk_level',
      header: '风险等级',
      render: (value) => {
        const riskConfig = {
          low: { label: '低风险', color: 'bg-green-100 text-green-800' },
          medium: { label: '中风险', color: 'bg-yellow-100 text-yellow-800' },
          high: { label: '高风险', color: 'bg-red-100 text-red-800' },
        }
        const config = riskConfig[value as keyof typeof riskConfig]
        
        return (
          <span className={`px-2 py-1 rounded-full text-xs font-medium ${config.color}`}>
            {config.label}
          </span>
        )
      }
    },
    {
      key: 'total_spent',
      header: '累计消费',
      sortable: true,
      render: (value) => (
        <span className="font-medium text-gray-900">
          ¥{(value as number).toLocaleString()}
        </span>
      )
    },
    {
      key: 'total_transactions',
      header: '交易次数',
      sortable: true,
    },
    {
      key: 'last_transaction_at',
      header: '最后交易',
      sortable: true,
      render: (value) => {
        if (!value) return <span className="text-gray-400">无</span>
        return (
          <span className="text-sm text-gray-600">
            {new Date(value as string).toLocaleDateString()}
          </span>
        )
      }
    },
    {
      key: 'id',
      header: '操作',
      render: (value, row) => (
        <div className="flex gap-2">
          <Link href={`/customers/${row.id}`}>
            <ShadowButton size="sm">查看</ShadowButton>
          </Link>
          <Link href={`/customers/${row.id}/edit`}>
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
          <h1 className="text-2xl font-bold text-gray-900">客户管理</h1>
          <p className="text-gray-600 mt-1">管理您的客户信息和关系</p>
        </div>
        <Link href="/customers/add">
          <ShadowButton shadowVariant="success">
            + 添加客户
          </ShadowButton>
        </Link>
      </div>

      {/* 搜索和筛选工具栏 */}
      <ShadowBox className="p-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              搜索客户
            </label>
            <ShadowInput
              placeholder="姓名、邮箱、电话..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              风险等级
            </label>
            <ShadowSelect
              options={[
                { value: '', label: '全部' },
                { value: 'low', label: '低风险' },
                { value: 'medium', label: '中风险' },
                { value: 'high', label: '高风险' },
              ]}
              value={riskLevel}
              onChange={(e) => setRiskLevel(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              排序方式
            </label>
            <ShadowSelect
              options={[
                { value: 'created_at', label: '创建时间' },
                { value: 'updated_at', label: '更新时间' },
                { value: 'full_name', label: '姓名' },
                { value: 'total_spent', label: '消费金额' },
                { value: 'last_transaction_at', label: '最后交易' },
              ]}
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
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

        {/* 标签筛选 */}
        {tags.length > 0 && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              客户标签
            </label>
            <div className="flex flex-wrap gap-2">
              {tags.map(tag => (
                <label key={tag.id} className="flex items-center">
                  <input
                    type="checkbox"
                    checked={selectedTags.includes(tag.id)}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setSelectedTags([...selectedTags, tag.id])
                      } else {
                        setSelectedTags(selectedTags.filter(t => t !== tag.id))
                      }
                    }}
                    className="sr-only"
                  />
                  <span 
                    className={`
                      px-3 py-1 rounded-full text-sm cursor-pointer transition-all
                      ${selectedTags.includes(tag.id)
                        ? 'bg-blue-100 text-blue-800 border border-blue-300'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      }
                    `}
                  >
                    {tag.icon && <span className="mr-1">{tag.icon}</span>}
                    {tag.name}
                  </span>
                </label>
              ))}
            </div>
          </div>
        )}
      </ShadowBox>

      {/* 客户列表 */}
      <DataState
        isLoading={loading}
        isEmpty={customers.length === 0}
        error={error}
        loadingComponent={<TableSkeleton rows={10} columns={6} />}
        emptyComponent={
          <EmptyState
            title="暂无客户"
            description="还没有客户记录，点击上方按钮添加您的第一个客户"
            action={
              <Link href="/customers/add">
                <ShadowButton shadowVariant="success">
                  + 添加客户
                </ShadowButton>
              </Link>
            }
            icon={
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center">
                <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
                </svg>
              </div>
            }
          />
        }
      >
        <>
          <ShadowTable
            data={customers}
            columns={columns}
            onRowClick={(customer) => router.push(`/customers/${customer.id}`)}
            getRowStatus={(customer) => 
              customer.risk_level === 'high' ? 'error' :
              customer.risk_level === 'medium' ? 'warning' :
              customer.total_transactions > 5 ? 'success' : null
            }
          />

          {/* 分页控制 */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between mt-6">
              <div className="text-sm text-gray-600">
                共 {totalCustomers} 个客户，第 {currentPage} / {totalPages} 页
              </div>
              
              <div className="flex gap-2">
                <ShadowButton
                  size="sm"
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage(currentPage - 1)}
                >
                  上一页
                </ShadowButton>
                
                {/* 页码按钮 */}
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

      {/* 统计信息 */}
      {!loading && customers.length > 0 && (
        <ShadowBox className="p-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            <div>
              <p className="text-2xl font-bold text-blue-600">{totalCustomers}</p>
              <p className="text-sm text-gray-600">总客户数</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-green-600">
                {customers.filter(c => c.risk_level === 'low').length}
              </p>
              <p className="text-sm text-gray-600">低风险客户</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-yellow-600">
                {customers.filter(c => c.risk_level === 'medium').length}
              </p>
              <p className="text-sm text-gray-600">中风险客户</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-red-600">
                {customers.filter(c => c.risk_level === 'high').length}
              </p>
              <p className="text-sm text-gray-600">高风险客户</p>
            </div>
          </div>
        </ShadowBox>
      )}
    </div>
  )
}
