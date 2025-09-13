'use client';

import { useState } from 'react';
import { ShadowButton } from '@/components/ui/shadow-button';
import { ShadowInput, ShadowTextarea } from '@/components/ui/shadow-input';
import { ShadowSelect } from '@/components/ui/shadow-select';
import { ShadowSwitch } from '@/components/ui/shadow-switch';
import { ShadowBox } from '@/components/ui/shadow-box';
import { ShadowTable, type Column } from '@/components/ui/shadow-table';

// 示例数据类型
interface User {
  id: number;
  name: string;
  email: string;
  role: string;
  status: 'active' | 'inactive';
  lastLogin: string;
}

// 示例数据
const sampleUsers: User[] = [
  { id: 1, name: '张三', email: 'zhang@example.com', role: '管理员', status: 'active', lastLogin: '2024-01-15' },
  { id: 2, name: '李四', email: 'li@example.com', role: '用户', status: 'inactive', lastLogin: '2024-01-10' },
  { id: 3, name: '王五', email: 'wang@example.com', role: '编辑', status: 'active', lastLogin: '2024-01-14' },
  { id: 4, name: '赵六', email: 'zhao@example.com', role: '用户', status: 'active', lastLogin: '2024-01-13' },
];

// 表格列定义
const userColumns: Column<User>[] = [
  {
    key: 'name',
    header: '姓名',
    sortable: true,
  },
  {
    key: 'email',
    header: '邮箱',
    sortable: true,
  },
  {
    key: 'role',
    header: '角色',
  },
  {
    key: 'status',
    header: '状态',
    render: (value) => (
      <span className={`px-2 py-1 rounded text-xs ${
        value === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-600'
      }`}>
        {value === 'active' ? '活跃' : '非活跃'}
      </span>
    )
  },
  {
    key: 'lastLogin',
    header: '最后登录',
    sortable: true,
  }
];

// 禁用静态生成
export const dynamic = 'force-dynamic'

export default function Home() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    message: '',
    type: '',
    notifications: true
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log('表单提交:', formData);
    alert('表单提交成功！');
  };

  const handleInputChange = (field: string, value: string | boolean) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-6">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* 页面标题 */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Shadow UI 设计系统</h1>
          <p className="text-lg text-gray-600">基于 Next.js 15 + TailwindCSS v4 + shadcn/ui 的新拟态风格组件库</p>
        </div>

        {/* 统计卡片展示 */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          {[
            { title: '总用户', value: '1,234', change: '+12%', color: 'text-blue-600' },
            { title: '活跃用户', value: '856', change: '+5%', color: 'text-green-600' },
            { title: '收入', value: '¥45,678', change: '+23%', color: 'text-purple-600' },
            { title: '订单', value: '2,345', change: '-3%', color: 'text-red-600' }
          ].map((stat, i) => (
            <ShadowBox key={i} className="p-6 text-center">
              <h3 className="text-sm text-gray-600 mb-2">{stat.title}</h3>
              <p className={`text-2xl font-bold mb-1 ${stat.color}`}>{stat.value}</p>
              <p className={`text-sm ${stat.change.startsWith('+') ? 'text-green-600' : 'text-red-600'}`}>
                {stat.change}
              </p>
            </ShadowBox>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* 联系表单 */}
          <ShadowBox className="p-6">
            <h2 className="text-xl font-semibold mb-6 text-gray-900">联系表单示例</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2 text-gray-700">姓名</label>
                <ShadowInput 
                  placeholder="请输入姓名" 
                  value={formData.name}
                  onChange={(e) => handleInputChange('name', e.target.value)}
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-2 text-gray-700">邮箱</label>
                <ShadowInput 
                  type="email" 
                  placeholder="请输入邮箱"
                  value={formData.email}
                  onChange={(e) => handleInputChange('email', e.target.value)}
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2 text-gray-700">消息</label>
                <ShadowTextarea 
                  placeholder="请输入消息内容..."
                  rows={4}
                  value={formData.message}
                  onChange={(e) => handleInputChange('message', e.target.value)}
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-2 text-gray-700">类型</label>
                <ShadowSelect 
                  options={[
                    { value: 'general', label: '一般咨询' },
                    { value: 'support', label: '技术支持' },
                    { value: 'sales', label: '销售咨询' }
                  ]}
                  placeholder="请选择类型"
                  value={formData.type}
                  onChange={(e) => handleInputChange('type', e.target.value)}
                />
              </div>
              
              <ShadowSwitch 
                label="接收邮件通知" 
                checked={formData.notifications}
                onChange={(checked) => handleInputChange('notifications', checked)}
              />
              
              <div className="flex gap-3 pt-4">
                <ShadowButton type="submit" className="flex-1">提交</ShadowButton>
                <ShadowButton 
                  type="button"
                  shadowVariant="warning" 
                  onClick={() => setFormData({name: '', email: '', message: '', type: '', notifications: true})}
                >
                  重置
                </ShadowButton>
              </div>
            </form>
          </ShadowBox>

          {/* 组件尺寸展示 */}
          <ShadowBox className="p-6">
            <h2 className="text-xl font-semibold mb-6 text-gray-900">组件尺寸变体</h2>
            <div className="space-y-6">
              {/* 按钮尺寸 */}
              <div>
                <h3 className="text-sm font-medium mb-3 text-gray-700">按钮尺寸</h3>
                <div className="flex flex-wrap gap-3">
                  <ShadowButton size="sm">小按钮</ShadowButton>
                  <ShadowButton>默认按钮</ShadowButton>
                  <ShadowButton size="lg">大按钮</ShadowButton>
                </div>
              </div>

              {/* 按钮变体 */}
              <div>
                <h3 className="text-sm font-medium mb-3 text-gray-700">按钮变体</h3>
                <div className="flex flex-wrap gap-3">
                  <ShadowButton shadowVariant="default">默认</ShadowButton>
                  <ShadowButton shadowVariant="success">成功</ShadowButton>
                  <ShadowButton shadowVariant="warning">警告</ShadowButton>
                  <ShadowButton shadowVariant="danger">危险</ShadowButton>
                </div>
              </div>

              {/* 输入框尺寸 */}
              <div>
                <h3 className="text-sm font-medium mb-3 text-gray-700">输入框尺寸</h3>
                <div className="space-y-2">
                  <ShadowInput size="sm" placeholder="小尺寸输入框" />
                  <ShadowInput size="md" placeholder="默认尺寸输入框" />
                  <ShadowInput size="lg" placeholder="大尺寸输入框" />
                </div>
              </div>

              {/* 开关尺寸 */}
              <div>
                <h3 className="text-sm font-medium mb-3 text-gray-700">开关尺寸</h3>
                <div className="flex flex-wrap items-center gap-4">
                  <ShadowSwitch size="sm" label="小开关" />
                  <ShadowSwitch size="md" label="默认开关" />
                  <ShadowSwitch size="lg" label="大开关" />
                </div>
              </div>
            </div>
          </ShadowBox>
        </div>

        {/* 数据表格 */}
        <ShadowTable
          title="用户管理"
          subtitle="系统用户列表"
          data={sampleUsers}
          columns={userColumns}
          onRowClick={(user) => console.log('点击用户:', user)}
          getRowStatus={(user) => user.status === 'active' ? 'success' : null}
        />

        {/* 表格尺寸展示 */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <ShadowTable
            title="小尺寸表格"
            data={sampleUsers.slice(0, 2)}
            columns={userColumns.slice(0, 3)}
            size="sm"
          />
          <ShadowTable
            title="默认尺寸表格"
            data={sampleUsers.slice(0, 2)}
            columns={userColumns.slice(0, 3)}
            size="md"
          />
          <ShadowTable
            title="大尺寸表格"
            data={sampleUsers.slice(0, 2)}
            columns={userColumns.slice(0, 3)}
            size="lg"
          />
        </div>

        {/* 页脚信息 */}
        <ShadowBox className="p-6 text-center">
          <p className="text-gray-600">
            Shadow UI 设计系统演示页面 - 基于 Next.js 15, TailwindCSS v4, shadcn/ui
          </p>
        </ShadowBox>
      </div>
    </div>
  );
}