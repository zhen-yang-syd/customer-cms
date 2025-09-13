'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { ShadowBox } from '@/components/ui/shadow-box'
import { ShadowButton } from '@/components/ui/shadow-button'
import { DataState } from '@/components/ui/loading-spinner'
import { StatCardSkeleton } from '@/components/ui/skeleton'

// 禁用静态生成
export const dynamic = 'force-dynamic'

interface DashboardStats {
  total_customers: number
  new_customers_this_month: number
  total_transactions: number
  total_revenue: number
  pending_deliveries: number
  pending_shipments: number
}

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)

  // 获取仪表板统计数据
  useEffect(() => {
    async function fetchDashboardStats() {
      try {
        setLoading(true)
        setError(null)

        // 模拟API调用 - 后续会替换为真实API
        await new Promise(resolve => setTimeout(resolve, 1000))
        
        // 模拟数据
        setStats({
          total_customers: 156,
          new_customers_this_month: 23,
          total_transactions: 342,
          total_revenue: 125690,
          pending_deliveries: 8,
          pending_shipments: 12,
        })

      } catch (error) {
        console.error('获取统计数据失败:', error)
        setError(error as Error)
      } finally {
        setLoading(false)
      }
    }

    fetchDashboardStats()
  }, [])

  const statCards = [
    {
      title: '总客户数',
      value: stats?.total_customers || 0,
      change: '+12%',
      color: 'text-blue-600',
      href: '/customers/list'
    },
    {
      title: '本月新增',
      value: stats?.new_customers_this_month || 0,
      change: '+5%',
      color: 'text-green-600',
      href: '/customers/list?created_after=2024-01-01'
    },
    {
      title: '总交易数',
      value: stats?.total_transactions || 0,
      change: '+18%',
      color: 'text-purple-600',
      href: '/transactions/list'
    },
    {
      title: '总收入',
      value: `¥${(stats?.total_revenue || 0).toLocaleString()}`,
      change: '+23%',
      color: 'text-emerald-600',
      href: '/reports/financial'
    }
  ]

  const taskCards = [
    {
      title: '待配送',
      count: stats?.pending_deliveries || 0,
      color: 'bg-orange-100 text-orange-800',
      href: '/logistics/delivery'
    },
    {
      title: '待邮寄',
      count: stats?.pending_shipments || 0,
      color: 'bg-blue-100 text-blue-800',
      href: '/logistics/shipping'
    }
  ]

  return (
    <div className="p-6 space-y-6">
      {/* 欢迎信息 */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">欢迎回来！</h1>
        <p className="text-gray-600 mt-2">这里是您业务的全景概览</p>
      </div>

      {/* 统计卡片 */}
      <DataState
        isLoading={loading}
        isEmpty={!stats}
        error={error}
        loadingComponent={
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1,2,3,4].map(i => <StatCardSkeleton key={i} />)}
          </div>
        }
      >
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {statCards.map((card, index) => (
            <Link key={index} href={card.href}>
              <ShadowBox className="p-6 text-center hover:shadow-lg transition-shadow cursor-pointer">
                <h3 className="text-sm text-gray-600 mb-2">{card.title}</h3>
                <p className={`text-2xl font-bold mb-1 ${card.color}`}>
                  {typeof card.value === 'number' ? card.value.toLocaleString() : card.value}
                </p>
                <p className={`text-sm ${card.change.startsWith('+') ? 'text-green-600' : 'text-red-600'}`}>
                  {card.change}
                </p>
              </ShadowBox>
            </Link>
          ))}
        </div>
      </DataState>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 快速操作 */}
        <ShadowBox className="p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">快速操作</h2>
          <div className="space-y-3">
            <Link href="/customers/add">
              <ShadowButton className="w-full" shadowVariant="success">
                + 添加新客户
              </ShadowButton>
            </Link>
            <Link href="/transactions/add">
              <ShadowButton className="w-full">
                + 创建新交易
              </ShadowButton>
            </Link>
            <Link href="/products/add">
              <ShadowButton className="w-full" shadowVariant="warning">
                + 添加新商品
              </ShadowButton>
            </Link>
          </div>
        </ShadowBox>

        {/* 待处理任务 */}
        <ShadowBox className="p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">待处理任务</h2>
          <div className="space-y-3">
            {taskCards.map((task, index) => (
              <Link key={index} href={task.href}>
                <div className="flex items-center justify-between p-3 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors">
                  <span className="font-medium text-gray-900">{task.title}</span>
                  <span className={`px-2 py-1 rounded-full text-sm font-medium ${task.color}`}>
                    {task.count}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </ShadowBox>

        {/* 最近活动 */}
        <ShadowBox className="p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">最近活动</h2>
          <div className="space-y-3">
            <div className="flex items-center gap-3 text-sm">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              <span className="text-gray-600">张三 完成了订单支付</span>
              <span className="text-gray-400 ml-auto">2分钟前</span>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
              <span className="text-gray-600">新客户 李四 已注册</span>
              <span className="text-gray-400 ml-auto">5分钟前</span>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
              <span className="text-gray-600">订单 #1001 等待配送</span>
              <span className="text-gray-400 ml-auto">10分钟前</span>
            </div>
            
            <Link href="/reports/activity" className="block mt-4">
              <ShadowButton size="sm" className="w-full">
                查看全部活动
              </ShadowButton>
            </Link>
          </div>
        </ShadowBox>
      </div>

      {/* 业务提醒 */}
      <ShadowBox className="p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">业务提醒</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <div className="flex items-center gap-2">
              <svg className="w-5 h-5 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
              <h3 className="font-medium text-yellow-800">库存预警</h3>
            </div>
            <p className="text-yellow-700 text-sm mt-1">3件商品库存不足</p>
          </div>
          
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <div className="flex items-center gap-2">
              <svg className="w-5 h-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <h3 className="font-medium text-red-800">逾期提醒</h3>
            </div>
            <p className="text-red-700 text-sm mt-1">2笔订单超期未配送</p>
          </div>
          
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-center gap-2">
              <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3a2 2 0 012-2h4a2 2 0 012 2v4m-6 6v6a2 2 0 002 2h4a2 2 0 002-2v-6m-6 0a2 2 0 002-2h4a2 2 0 002 2m-6 0h6" />
              </svg>
              <h3 className="font-medium text-blue-800">客户生日</h3>
            </div>
            <p className="text-blue-700 text-sm mt-1">本周有5位客户生日</p>
          </div>
        </div>
      </ShadowBox>
    </div>
  )
}
