// 商品管理相关的TypeScript类型定义

export interface ProductCategory {
  id: string
  parent_id?: string
  name: string
  description?: string
  sort_order: number
  is_active: boolean
  created_at: string
  children?: ProductCategory[] // 子分类
}

export interface Product {
  id: string
  user_id: string
  category_id?: string
  name: string
  brand?: string
  sku?: string
  barcode?: string
  description?: string
  specifications?: Record<string, unknown> // JSON规格参数
  cost_price?: number
  retail_price?: number
  current_stock: number
  min_stock_level: number
  max_stock_level?: number
  unit: string
  weight?: number
  dimensions?: {
    length?: number
    width?: number
    height?: number
  }
  is_active: boolean
  created_at: string
  updated_at: string
  
  // 关联数据
  category?: ProductCategory
  media?: ProductMedia[]
  social_links?: ProductSocialLink[]
}

export interface ProductMedia {
  id: string
  product_id: string
  media_type: 'image' | 'video' | 'document'
  media_url: string
  thumbnail_url?: string
  alt_text?: string
  sort_order: number
  is_primary: boolean
  created_at: string
}

export interface ProductSocialLink {
  id: string
  product_id: string
  platform: 'facebook' | 'instagram' | 'tiktok' | 'twitter' | 'youtube'
  url: string
  created_at: string
}

export interface StockMovement {
  id: string
  product_id: string
  movement_type: 'in' | 'out' | 'adjustment' | 'damaged'
  quantity: number
  reference_type?: 'order' | 'purchase' | 'adjustment'
  reference_id?: string
  notes?: string
  created_by?: string
  created_at: string
}

// 创建/更新商品的表单数据类型
export interface ProductFormData {
  name: string
  brand?: string
  sku?: string
  barcode?: string
  description?: string
  category_id?: string
  specifications?: Record<string, string> // 表单中以字符串形式处理
  cost_price?: number
  retail_price?: number
  current_stock: number
  min_stock_level: number
  max_stock_level?: number
  unit: string
  weight?: number
  dimensions?: {
    length?: number
    width?: number
    height?: number
  }
  media?: Omit<ProductMedia, 'id' | 'product_id' | 'created_at'>[]
  social_links?: Omit<ProductSocialLink, 'id' | 'product_id' | 'created_at'>[]
}

// 商品搜索和筛选参数
export interface ProductFilterParams {
  search?: string
  category_id?: string
  brand?: string
  min_price?: number
  max_price?: number
  in_stock?: boolean
  low_stock?: boolean // 库存低于最小库存
  is_active?: boolean
  created_after?: string
  created_before?: string
}

// 商品列表查询参数
export interface ProductListParams extends ProductFilterParams {
  page?: number
  limit?: number
  sort_by?: 'created_at' | 'updated_at' | 'name' | 'retail_price' | 'current_stock'
  sort_order?: 'asc' | 'desc'
}

// API响应类型
export interface ProductListResponse {
  products: Product[]
  total: number
  page: number
  limit: number
  has_next: boolean
  has_prev: boolean
}

export interface ProductDetailResponse {
  product: Product
  media: ProductMedia[]
  social_links: ProductSocialLink[]
  stock_movements: StockMovement[]
  sales_stats?: ProductSalesStats
}

// 商品销售统计类型
export interface ProductSalesStats {
  total_sold: number
  total_revenue: number
  times_sold: number
  average_price: number
  last_sold_at?: string
  best_selling_period?: string
  top_customers?: {
    customer_id: string
    customer_name: string
    quantity: number
    revenue: number
  }[]
}

// 库存调整类型
export interface StockAdjustment {
  product_id: string
  movement_type: 'in' | 'out' | 'adjustment' | 'damaged'
  quantity: number
  notes?: string
  reference_type?: 'order' | 'purchase' | 'adjustment'
  reference_id?: string
}

// 批量库存操作
export interface BulkStockOperation {
  adjustments: StockAdjustment[]
  notes?: string
}

// 商品导入数据类型
export interface ProductImportData {
  name: string
  brand?: string
  sku?: string
  description?: string
  cost_price?: number
  retail_price?: number
  initial_stock?: number
  min_stock_level?: number
  category_name?: string
  unit?: string
}

// 商品统计数据
export interface ProductStats {
  total_products: number
  active_products: number
  low_stock_products: number
  out_of_stock_products: number
  total_inventory_value: number
  average_product_price: number
  top_categories: {
    category_id: string
    category_name: string
    product_count: number
    total_value: number
  }[]
  top_selling_products: {
    product_id: string
    product_name: string
    quantity_sold: number
    revenue: number
  }[]
}

// 表单验证错误类型
export interface ProductValidationError {
  field: keyof ProductFormData | 'general'
  message: string
}

export interface ProductValidationResult {
  isValid: boolean
  errors: ProductValidationError[]
}

// 商品操作历史类型
export interface ProductActivity {
  id: string
  action: 'create' | 'update' | 'delete' | 'stock_adjust' | 'price_change'
  old_values?: Record<string, unknown>
  new_values?: Record<string, unknown>
  performed_by: string
  performed_at: string
  ip_address?: string
}

// 商品快速创建类型（用于交易中快速添加商品）
export interface QuickProductData {
  name: string
  price: number
  unit?: string
}

// 商品选择器类型（用于交易订单中选择商品）
export interface ProductSelectorItem {
  id: string
  name: string
  brand?: string
  sku?: string
  retail_price?: number
  current_stock: number
  media_url?: string
  unit: string
}
