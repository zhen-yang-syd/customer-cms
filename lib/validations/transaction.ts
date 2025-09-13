import { z } from 'zod'

// 交易基础验证schema
export const transactionSchema = z.object({
  customer_id: z.string()
    .uuid('无效的客户ID'),
  
  notes: z.string()
    .max(1000, '备注不能超过1000个字符')
    .optional()
    .or(z.literal('')),
  
  currency: z.string()
    .length(3, '货币代码必须是3个字符')
    .default('USD'),
})

// 订单项验证schema
export const orderItemSchema = z.object({
  product_id: z.string()
    .uuid('无效的商品ID')
    .optional(),
  
  product_name: z.string()
    .min(1, '商品名称不能为空')
    .max(200, '商品名称过长'),
  
  quantity: z.number()
    .int('数量必须是整数')
    .min(1, '数量必须大于0'),
  
  unit_price: z.number()
    .min(0, '单价不能为负数'),
  
  discount_type: z.enum(['none', 'percentage', 'fixed'])
    .default('none'),
  
  discount_value: z.number()
    .min(0, '折扣值不能为负数')
    .default(0),
  
  notes: z.string()
    .max(500, '备注不能超过500个字符')
    .optional()
    .or(z.literal('')),
})
  .refine(
    (data) => {
      if (data.discount_type === 'percentage' && data.discount_value > 100) {
        return false
      }
      return true
    },
    {
      message: '百分比折扣不能超过100%',
      path: ['discount_value'],
    }
  )

// 订单验证schema
export const orderSchema = z.object({
  transaction_id: z.string()
    .uuid('无效的交易ID'),
  
  notes: z.string()
    .max(1000, '备注不能超过1000个字符')
    .optional()
    .or(z.literal('')),
  
  special_requirements: z.string()
    .max(500, '特殊要求不能超过500个字符')
    .optional()
    .or(z.literal('')),
  
  items: z.array(orderItemSchema)
    .min(1, '订单至少需要一个商品')
    .max(100, '单个订单商品数量不能超过100'),
})

// 支付记录验证schema
export const paymentSchema = z.object({
  transaction_id: z.string()
    .uuid('无效的交易ID'),
  
  order_id: z.string()
    .uuid('无效的订单ID')
    .optional(),
  
  payment_type: z.enum(['deposit', 'partial', 'full']),
  
  payment_method: z.string()
    .min(1, '支付方式不能为空')
    .max(50, '支付方式名称过长'),
  
  amount: z.number()
    .min(0.01, '支付金额必须大于0'),
  
  reference_number: z.string()
    .max(100, '支付凭证号过长')
    .optional()
    .or(z.literal('')),
  
  payment_proof_url: z.string()
    .url('请输入有效的支付凭证URL')
    .optional()
    .or(z.literal('')),
  
  notes: z.string()
    .max(500, '备注不能超过500个字符')
    .optional()
    .or(z.literal('')),
})

// 退款验证schema
export const refundSchema = z.object({
  original_payment_id: z.string()
    .uuid('无效的原支付记录ID'),
  
  amount: z.number()
    .min(0.01, '退款金额必须大于0'),
  
  reason: z.string()
    .min(1, '退款原因不能为空')
    .max(500, '退款原因过长'),
})

// 交易搜索参数验证schema
export const transactionSearchSchema = z.object({
  search: z.string()
    .max(100, '搜索关键词过长')
    .optional(),
  
  customer_id: z.string()
    .uuid('无效的客户ID')
    .optional(),
  
  status: z.array(z.enum(['in_progress', 'completed', 'failed', 'paused']))
    .optional(),
  
  min_amount: z.number()
    .min(0, '最小金额不能小于0')
    .optional(),
  
  max_amount: z.number()
    .min(0, '最大金额不能小于0')
    .optional(),
  
  has_unpaid: z.boolean()
    .optional(),
  
  created_after: z.string()
    .datetime('请输入有效的日期时间')
    .optional(),
  
  created_before: z.string()
    .datetime('请输入有效的日期时间')
    .optional(),
  
  completed_after: z.string()
    .datetime('请输入有效的日期时间')
    .optional(),
  
  completed_before: z.string()
    .datetime('请输入有效的日期时间')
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
      if (data.min_amount !== undefined && data.max_amount !== undefined) {
        return data.min_amount <= data.max_amount
      }
      return true
    },
    {
      message: '最小金额不能大于最大金额',
      path: ['min_amount'],
    }
  )

// 交易列表查询参数验证schema
export const transactionListParamsSchema = z.object({
  // 搜索参数
  search: z.string()
    .max(100, '搜索关键词过长')
    .optional(),
  
  customer_id: z.string()
    .uuid('无效的客户ID')
    .optional(),
  
  status: z.array(z.enum(['in_progress', 'completed', 'failed', 'paused']))
    .optional(),
  
  min_amount: z.number()
    .min(0, '最小金额不能小于0')
    .optional(),
  
  max_amount: z.number()
    .min(0, '最大金额不能小于0')
    .optional(),
  
  has_unpaid: z.boolean()
    .optional(),
  
  created_after: z.string()
    .datetime('请输入有效的日期时间')
    .optional(),
  
  created_before: z.string()
    .datetime('请输入有效的日期时间')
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
    'total_amount', 
    'completed_at'
  ])
    .optional()
    .default('created_at'),
  
  sort_order: z.enum(['asc', 'desc'])
    .optional()
    .default('desc'),
})

// 交易状态变更验证schema
export const transactionStatusChangeSchema = z.object({
  new_status: z.enum(['in_progress', 'completed', 'failed', 'paused']),
  
  reason: z.string()
    .max(500, '原因不能超过500个字符')
    .optional()
    .or(z.literal('')),
  
  notes: z.string()
    .max(1000, '备注不能超过1000个字符')
    .optional()
    .or(z.literal('')),
})

// 订单状态变更验证schema
export const orderStatusChangeSchema = z.object({
  new_status: z.enum(['draft', 'confirmed', 'in_delivery', 'shipped', 'completed', 'failed']),
  
  reason: z.string()
    .max(500, '原因不能超过500个字符')
    .optional()
    .or(z.literal('')),
  
  notes: z.string()
    .max(1000, '备注不能超过1000个字符')
    .optional()
    .or(z.literal('')),
})

// 快速交易创建验证schema
export const quickTransactionSchema = z.object({
  customer_id: z.string()
    .uuid('无效的客户ID'),
  
  items: z.array(z.object({
    product_id: z.string()
      .uuid('无效的商品ID')
      .optional(),
    
    product_name: z.string()
      .min(1, '商品名称不能为空'),
    
    quantity: z.number()
      .int('数量必须是整数')
      .min(1, '数量必须大于0'),
    
    unit_price: z.number()
      .min(0, '单价不能为负数'),
    
    discount_value: z.number()
      .min(0, '折扣不能为负数')
      .optional()
      .default(0),
  }))
    .min(1, '至少需要一个商品'),
  
  notes: z.string()
    .max(1000, '备注过长')
    .optional()
    .or(z.literal('')),
  
  deposit_amount: z.number()
    .min(0, '定金不能为负数')
    .optional(),
  
  payment_method: z.string()
    .max(50, '支付方式名称过长')
    .optional(),
})

// 导出类型推断
export type TransactionFormData = z.infer<typeof transactionSchema>
export type OrderFormData = z.infer<typeof orderSchema>
export type OrderItemFormData = z.infer<typeof orderItemSchema>
export type PaymentFormData = z.infer<typeof paymentSchema>
export type RefundFormData = z.infer<typeof refundSchema>
export type TransactionSearchParams = z.infer<typeof transactionSearchSchema>
export type TransactionListParams = z.infer<typeof transactionListParamsSchema>
export type TransactionStatusChangeData = z.infer<typeof transactionStatusChangeSchema>
export type OrderStatusChangeData = z.infer<typeof orderStatusChangeSchema>
export type QuickTransactionData = z.infer<typeof quickTransactionSchema>

// 验证工具函数
export const validateTransaction = (data: unknown) => {
  return transactionSchema.safeParse(data)
}

export const validateOrder = (data: unknown) => {
  return orderSchema.safeParse(data)
}

export const validatePayment = (data: unknown) => {
  return paymentSchema.safeParse(data)
}

export const validateRefund = (data: unknown) => {
  return refundSchema.safeParse(data)
}

export const validateTransactionSearch = (data: unknown) => {
  return transactionSearchSchema.safeParse(data)
}

export const validateTransactionListParams = (data: unknown) => {
  return transactionListParamsSchema.safeParse(data)
}
