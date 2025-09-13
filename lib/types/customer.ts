// 客户管理相关的TypeScript类型定义

export interface Customer {
  id: string
  user_id: string
  full_name: string
  nickname?: string
  email?: string
  phone?: string
  avatar_url?: string
  birthday?: string
  occupation?: string
  company?: string
  source?: string
  referrer_id?: string
  notes?: string
  risk_level: 'low' | 'medium' | 'high'
  risk_reason?: string
  total_spent: number
  total_transactions: number
  last_transaction_at?: string
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface CustomerAddress {
  id: string
  customer_id: string
  address_line_1: string
  address_line_2?: string
  city: string
  state?: string
  country: string
  postal_code?: string
  is_default: boolean
  address_type: 'home' | 'work' | 'other'
  created_at: string
}

export interface CustomerTag {
  id: string
  name: string
  color: string
  icon?: string
  description?: string
  is_system: boolean
  created_by?: string
  created_at: string
}

export interface CustomerTagRelation {
  customer_id: string
  tag_id: string
  assigned_by?: string
  assigned_at: string
}

export interface CustomerContactHistory {
  id: string
  customer_id: string
  contact_type: 'email' | 'phone'
  contact_value: string
  is_active: boolean
  added_at: string
  removed_at?: string
}

// 创建/更新客户的表单数据类型
export interface CustomerFormData {
  full_name: string
  nickname?: string
  email?: string
  phone?: string
  birthday?: string
  occupation?: string
  company?: string
  source?: string
  notes?: string
  addresses?: Omit<CustomerAddress, 'id' | 'customer_id' | 'created_at'>[]
  tags?: string[] // tag IDs
}

// 客户搜索和筛选参数
export interface CustomerFilterParams {
  search?: string
  tags?: string[]
  risk_level?: ('low' | 'medium' | 'high')[]
  source?: string
  is_active?: boolean
  created_after?: string
  created_before?: string
  has_transactions?: boolean
  min_spent?: number
  max_spent?: number
}

// 客户列表查询参数
export interface CustomerListParams extends CustomerFilterParams {
  page?: number
  limit?: number
  sort_by?: 'created_at' | 'updated_at' | 'full_name' | 'total_spent' | 'last_transaction_at'
  sort_order?: 'asc' | 'desc'
}

// API响应类型
export interface CustomerListResponse {
  customers: Customer[]
  total: number
  page: number
  limit: number
  has_next: boolean
  has_prev: boolean
}

export interface CustomerDetailResponse {
  customer: Customer
  addresses: CustomerAddress[]
  tags: CustomerTag[]
  contact_history: CustomerContactHistory[]
}

// 客户统计类型
export interface CustomerStats {
  total_customers: number
  new_customers_this_month: number
  active_customers: number
  average_spent_per_customer: number
  top_customers_by_spent: Pick<Customer, 'id' | 'full_name' | 'total_spent'>[]
  customers_by_risk_level: {
    low: number
    medium: number
    high: number
  }
}

// 表单验证错误类型
export interface CustomerValidationError {
  field: keyof CustomerFormData | 'general'
  message: string
}

export interface CustomerValidationResult {
  isValid: boolean
  errors: CustomerValidationError[]
}

// 客户操作历史类型 (与activity_logs表关联)
export interface CustomerActivity {
  id: string
  action: 'create' | 'update' | 'delete' | 'tag_add' | 'tag_remove' | 'risk_change'
  old_values?: Record<string, unknown>
  new_values?: Record<string, unknown>
  performed_by: string
  performed_at: string
  ip_address?: string
}
