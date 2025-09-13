// 交易管理相关的TypeScript类型定义

export interface Transaction {
  id: string
  user_id: string
  customer_id: string
  transaction_number: string
  status: 'in_progress' | 'completed' | 'failed' | 'paused'
  total_amount: number
  total_discount: number
  total_deposit: number
  total_paid: number
  currency: string
  notes?: string
  failure_reason?: string
  created_at: string
  updated_at: string
  completed_at?: string
  
  // 关联数据
  customer?: {
    id: string
    full_name: string
    email?: string
    phone?: string
  }
  orders?: Order[]
}

export interface Order {
  id: string
  transaction_id: string
  order_number: string
  status: 'draft' | 'confirmed' | 'in_delivery' | 'shipped' | 'completed' | 'failed'
  subtotal: number
  discount_amount: number
  tax_amount: number
  shipping_fee: number
  total_amount: number
  notes?: string
  special_requirements?: string
  created_at: string
  updated_at: string
  
  // 关联数据
  order_items?: OrderItem[]
  transaction?: Transaction
}

export interface OrderItem {
  id: string
  order_id: string
  product_id?: string
  product_name: string
  product_sku?: string
  quantity: number
  unit_price: number
  discount_type: 'none' | 'percentage' | 'fixed'
  discount_value: number
  final_price: number
  line_total: number
  notes?: string
  created_at: string
  
  // 关联数据
  product?: {
    id: string
    name: string
    brand?: string
    current_stock: number
    media_url?: string
    unit: string
  }
}

export interface Payment {
  id: string
  transaction_id: string
  order_id?: string
  payment_type: 'deposit' | 'partial' | 'full' | 'refund'
  payment_method: string
  amount: number
  currency: string
  reference_number?: string
  payment_proof_url?: string
  status: 'pending' | 'completed' | 'failed' | 'refunded'
  notes?: string
  processed_by?: string
  processed_at?: string
  created_at: string
}

export interface Refund {
  id: string
  original_payment_id: string
  amount: number
  reason: string
  status: 'pending' | 'processed' | 'failed'
  processed_by?: string
  processed_at?: string
  created_at: string
}

// 创建交易的表单数据类型
export interface TransactionFormData {
  customer_id: string
  notes?: string
  currency?: string
}

// 创建订单的表单数据类型
export interface OrderFormData {
  transaction_id: string
  notes?: string
  special_requirements?: string
  items: OrderItemFormData[]
}

export interface OrderItemFormData {
  product_id?: string
  product_name: string
  quantity: number
  unit_price: number
  discount_type: 'none' | 'percentage' | 'fixed'
  discount_value: number
  notes?: string
}

// 支付记录表单数据类型
export interface PaymentFormData {
  transaction_id: string
  order_id?: string
  payment_type: 'deposit' | 'partial' | 'full'
  payment_method: string
  amount: number
  reference_number?: string
  payment_proof_url?: string
  notes?: string
}

// 交易搜索和筛选参数
export interface TransactionFilterParams {
  search?: string
  customer_id?: string
  status?: ('in_progress' | 'completed' | 'failed' | 'paused')[]
  min_amount?: number
  max_amount?: number
  has_unpaid?: boolean
  created_after?: string
  created_before?: string
  completed_after?: string
  completed_before?: string
}

// 交易列表查询参数
export interface TransactionListParams extends TransactionFilterParams {
  page?: number
  limit?: number
  sort_by?: 'created_at' | 'updated_at' | 'total_amount' | 'completed_at'
  sort_order?: 'asc' | 'desc'
}

// API响应类型
export interface TransactionListResponse {
  transactions: Transaction[]
  total: number
  page: number
  limit: number
  has_next: boolean
  has_prev: boolean
}

export interface TransactionDetailResponse {
  transaction: Transaction
  orders: Order[]
  payments: Payment[]
  refunds: Refund[]
}

export interface OrderDetailResponse {
  order: Order
  order_items: OrderItem[]
  payments: Payment[]
}

// 交易统计类型
export interface TransactionStats {
  total_transactions: number
  active_transactions: number
  completed_transactions: number
  failed_transactions: number
  total_revenue: number
  total_unpaid: number
  average_transaction_value: number
  top_customers_by_volume: {
    customer_id: string
    customer_name: string
    transaction_count: number
    total_amount: number
  }[]
}

// 订单计算结果类型
export interface OrderCalculation {
  subtotal: number
  discount_amount: number
  tax_amount: number
  shipping_fee: number
  total_amount: number
  items: {
    product_name: string
    quantity: number
    unit_price: number
    discount_amount: number
    line_total: number
  }[]
}

// 交易状态变更类型
export interface TransactionStatusChange {
  transaction_id: string
  new_status: Transaction['status']
  reason?: string
  notes?: string
}

export interface OrderStatusChange {
  order_id: string
  new_status: Order['status']
  reason?: string
  notes?: string
}

// 交易操作历史类型
export interface TransactionActivity {
  id: string
  transaction_id: string
  action: 'create' | 'update' | 'status_change' | 'payment_add' | 'order_add' | 'order_update'
  description: string
  old_values?: Record<string, unknown>
  new_values?: Record<string, unknown>
  performed_by: string
  performed_at: string
  ip_address?: string
}

// 交易流程步骤类型
export interface TransactionStep {
  step: number
  title: string
  description: string
  status: 'pending' | 'in_progress' | 'completed' | 'failed'
  completed_at?: string
  error_message?: string
}

// 快速交易创建类型（简化流程）
export interface QuickTransactionData {
  customer_id: string
  items: {
    product_id?: string
    product_name: string
    quantity: number
    unit_price: number
    discount_value?: number
  }[]
  notes?: string
  deposit_amount?: number
  payment_method?: string
}

// 订单收据类型
export interface OrderReceipt {
  order: Order
  items: OrderItem[]
  customer: {
    full_name: string
    email?: string
    phone?: string
  }
  business_info: {
    name: string
    address?: string
    phone?: string
    email?: string
  }
  generated_at: string
}
