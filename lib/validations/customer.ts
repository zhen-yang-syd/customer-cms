import { z } from 'zod'

// 客户基础信息验证schema
export const customerSchema = z.object({
  full_name: z.string()
    .min(1, '姓名不能为空')
    .max(100, '姓名不能超过100个字符')
    .regex(/^[\u4e00-\u9fa5a-zA-Z\s]+$/, '姓名只能包含中文、英文和空格'),
  
  nickname: z.string()
    .max(50, '昵称不能超过50个字符')
    .optional()
    .or(z.literal('')),
  
  email: z.string()
    .email('请输入有效的邮箱地址')
    .max(255, '邮箱地址过长')
    .optional()
    .or(z.literal('')),
  
  phone: z.string()
    .regex(/^1[3-9]\d{9}$/, '请输入有效的手机号码')
    .optional()
    .or(z.literal('')),
  
  birthday: z.string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, '请输入有效的日期格式 YYYY-MM-DD')
    .optional()
    .or(z.literal('')),
  
  occupation: z.string()
    .max(100, '职业信息不能超过100个字符')
    .optional()
    .or(z.literal('')),
  
  company: z.string()
    .max(100, '公司名称不能超过100个字符')
    .optional()
    .or(z.literal('')),
  
  source: z.string()
    .max(50, '客户来源不能超过50个字符')
    .optional()
    .or(z.literal('')),
  
  notes: z.string()
    .max(1000, '备注不能超过1000个字符')
    .optional()
    .or(z.literal('')),
})

// 客户地址验证schema
export const customerAddressSchema = z.object({
  address_line_1: z.string()
    .min(1, '地址行1不能为空')
    .max(200, '地址过长'),
  
  address_line_2: z.string()
    .max(200, '地址过长')
    .optional()
    .or(z.literal('')),
  
  city: z.string()
    .min(1, '城市不能为空')
    .max(50, '城市名称过长'),
  
  state: z.string()
    .max(50, '省份名称过长')
    .optional()
    .or(z.literal('')),
  
  country: z.string()
    .min(1, '国家不能为空')
    .max(50, '国家名称过长'),
  
  postal_code: z.string()
    .max(20, '邮政编码过长')
    .optional()
    .or(z.literal('')),
  
  is_default: z.boolean()
    .default(false),
  
  address_type: z.enum(['home', 'work', 'other'])
    .default('home'),
})

// 完整的客户表单验证schema
export const customerFormSchema = z.object({
  ...customerSchema.shape,
  addresses: z.array(customerAddressSchema)
    .max(5, '最多只能添加5个地址')
    .optional()
    .default([]),
  tags: z.array(z.string().uuid('无效的标签ID'))
    .max(10, '最多只能选择10个标签')
    .optional()
    .default([]),
})
  .refine(
    (data) => data.email || data.phone,
    {
      message: '邮箱和手机号至少需要填写一个',
      path: ['email'], // 错误显示在邮箱字段
    }
  )
  .refine(
    (data) => {
      if (data.addresses && data.addresses.length > 0) {
        const defaultAddresses = data.addresses.filter(addr => addr.is_default)
        return defaultAddresses.length <= 1
      }
      return true
    },
    {
      message: '只能有一个默认地址',
      path: ['addresses'],
    }
  )

// 客户搜索参数验证schema
export const customerSearchSchema = z.object({
  search: z.string()
    .max(100, '搜索关键词过长')
    .optional(),
  
  tags: z.array(z.string().uuid())
    .optional(),
  
  risk_level: z.array(z.enum(['low', 'medium', 'high']))
    .optional(),
  
  source: z.string()
    .max(50)
    .optional(),
  
  is_active: z.boolean()
    .optional(),
  
  created_after: z.string()
    .datetime('请输入有效的日期时间')
    .optional(),
  
  created_before: z.string()
    .datetime('请输入有效的日期时间')
    .optional(),
  
  has_transactions: z.boolean()
    .optional(),
  
  min_spent: z.number()
    .min(0, '最小金额不能小于0')
    .optional(),
  
  max_spent: z.number()
    .min(0, '最大金额不能小于0')
    .optional(),
})
  .refine(
    (data) => {
      if (data.created_after && data.created_before) {
        return new Date(data.created_after) <= new Date(data.created_before)
      }
      return true
    },
    {
      message: '开始日期不能晚于结束日期',
      path: ['created_after'],
    }
  )
  .refine(
    (data) => {
      if (data.min_spent !== undefined && data.max_spent !== undefined) {
        return data.min_spent <= data.max_spent
      }
      return true
    },
    {
      message: '最小金额不能大于最大金额',
      path: ['min_spent'],
    }
  )

// 客户列表查询参数验证schema
export const customerListParamsSchema = z.object({
  // 复制customerSearchSchema的所有字段
  search: z.string()
    .max(100, '搜索关键词过长')
    .optional(),
  
  tags: z.array(z.string().uuid())
    .optional(),
  
  risk_level: z.array(z.enum(['low', 'medium', 'high']))
    .optional(),
  
  source: z.string()
    .max(50)
    .optional(),
  
  is_active: z.boolean()
    .optional(),
  
  created_after: z.string()
    .datetime('请输入有效的日期时间')
    .optional(),
  
  created_before: z.string()
    .datetime('请输入有效的日期时间')
    .optional(),
  
  has_transactions: z.boolean()
    .optional(),
  
  min_spent: z.number()
    .min(0, '最小金额不能小于0')
    .optional(),
  
  max_spent: z.number()
    .min(0, '最大金额不能小于0')
    .optional(),

  // 分页和排序参数
  page: z.number()
    .int('页码必须是整数')
    .min(1, '页码不能小于1')
    .optional()
    .default(1),
  
  limit: z.number()
    .int('每页数量必须是整数')
    .min(1, '每页数量不能小于1')
    .max(100, '每页数量不能超过100')
    .optional()
    .default(10),
  
  sort_by: z.enum([
    'created_at', 
    'updated_at', 
    'full_name', 
    'total_spent', 
    'last_transaction_at'
  ])
    .optional()
    .default('created_at'),
  
  sort_order: z.enum(['asc', 'desc'])
    .optional()
    .default('desc'),
})
  .refine(
    (data) => {
      if (data.created_after && data.created_before) {
        return new Date(data.created_after) <= new Date(data.created_before)
      }
      return true
    },
    {
      message: '开始日期不能晚于结束日期',
      path: ['created_after'],
    }
  )
  .refine(
    (data) => {
      if (data.min_spent !== undefined && data.max_spent !== undefined) {
        return data.min_spent <= data.max_spent
      }
      return true
    },
    {
      message: '最小金额不能大于最大金额',
      path: ['min_spent'],
    }
  )

// 客户风险等级更新验证schema
export const customerRiskUpdateSchema = z.object({
  risk_level: z.enum(['low', 'medium', 'high']),
  risk_reason: z.string()
    .max(500, '风险原因不能超过500个字符')
    .optional(),
})

// 导出类型推断
export type CustomerFormData = z.infer<typeof customerFormSchema>
export type CustomerSearchParams = z.infer<typeof customerSearchSchema>
export type CustomerListParams = z.infer<typeof customerListParamsSchema>
export type CustomerRiskUpdate = z.infer<typeof customerRiskUpdateSchema>

// 验证工具函数
export const validateCustomerForm = (data: unknown) => {
  return customerFormSchema.safeParse(data)
}

export const validateCustomerSearch = (data: unknown) => {
  return customerSearchSchema.safeParse(data)
}

export const validateCustomerListParams = (data: unknown) => {
  return customerListParamsSchema.safeParse(data)
}
