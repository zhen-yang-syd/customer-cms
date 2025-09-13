import { z } from 'zod'

// 商品基础信息验证schema
export const productSchema = z.object({
  name: z.string()
    .min(1, '商品名称不能为空')
    .max(200, '商品名称不能超过200个字符'),
  
  brand: z.string()
    .max(100, '品牌名称不能超过100个字符')
    .optional()
    .or(z.literal('')),
  
  sku: z.string()
    .max(100, 'SKU不能超过100个字符')
    .optional()
    .or(z.literal('')),
  
  barcode: z.string()
    .max(50, '条码不能超过50个字符')
    .optional()
    .or(z.literal('')),
  
  description: z.string()
    .max(2000, '商品描述不能超过2000个字符')
    .optional()
    .or(z.literal('')),
  
  category_id: z.string()
    .uuid('无效的分类ID')
    .optional()
    .or(z.literal('')),
  
  cost_price: z.number()
    .min(0, '成本价不能为负数')
    .optional(),
  
  retail_price: z.number()
    .min(0, '零售价不能为负数')
    .optional(),
  
  current_stock: z.number()
    .int('库存必须是整数')
    .min(0, '库存不能为负数')
    .default(0),
  
  min_stock_level: z.number()
    .int('最小库存必须是整数')
    .min(0, '最小库存不能为负数')
    .default(0),
  
  max_stock_level: z.number()
    .int('最大库存必须是整数')
    .min(0, '最大库存不能为负数')
    .optional(),
  
  unit: z.string()
    .min(1, '计量单位不能为空')
    .max(20, '计量单位不能超过20个字符')
    .default('pcs'),
  
  weight: z.number()
    .min(0, '重量不能为负数')
    .optional(),
  
  dimensions: z.object({
    length: z.number().min(0).optional(),
    width: z.number().min(0).optional(),
    height: z.number().min(0).optional(),
  }).optional(),
})

// 商品媒体验证schema
export const productMediaSchema = z.object({
  media_type: z.enum(['image', 'video', 'document']),
  media_url: z.string().url('请输入有效的URL'),
  thumbnail_url: z.string().url('请输入有效的缩略图URL').optional().or(z.literal('')),
  alt_text: z.string()
    .max(200, '替代文本不能超过200个字符')
    .optional()
    .or(z.literal('')),
  sort_order: z.number().int().min(0).default(0),
  is_primary: z.boolean().default(false),
})

// 商品社交媒体链接验证schema
export const productSocialLinkSchema = z.object({
  platform: z.enum(['facebook', 'instagram', 'tiktok', 'twitter', 'youtube']),
  url: z.string().url('请输入有效的URL'),
})

// 完整的商品表单验证schema
export const productFormSchema = z.object({
  ...productSchema.shape,
  specifications: z.record(z.string(), z.string())
    .optional()
    .default({}),
  media: z.array(productMediaSchema)
    .max(10, '最多只能添加10个媒体文件')
    .optional()
    .default([]),
  social_links: z.array(productSocialLinkSchema)
    .max(5, '最多只能添加5个社交媒体链接')
    .optional()
    .default([]),
})
  .refine(
    (data) => {
      if (data.max_stock_level !== undefined && data.min_stock_level > data.max_stock_level) {
        return false
      }
      return true
    },
    {
      message: '最小库存不能大于最大库存',
      path: ['min_stock_level'],
    }
  )
  .refine(
    (data) => {
      if (data.cost_price !== undefined && data.retail_price !== undefined) {
        return data.cost_price <= data.retail_price
      }
      return true
    },
    {
      message: '成本价不能高于零售价',
      path: ['cost_price'],
    }
  )
  .refine(
    (data) => {
      if (data.media && data.media.length > 0) {
        const primaryImages = data.media.filter(m => m.is_primary && m.media_type === 'image')
        return primaryImages.length <= 1
      }
      return true
    },
    {
      message: '只能设置一个主图',
      path: ['media'],
    }
  )

// 商品搜索参数验证schema
export const productSearchSchema = z.object({
  search: z.string()
    .max(100, '搜索关键词过长')
    .optional(),
  
  category_id: z.string()
    .uuid('无效的分类ID')
    .optional(),
  
  brand: z.string()
    .max(100)
    .optional(),
  
  min_price: z.number()
    .min(0, '最小价格不能小于0')
    .optional(),
  
  max_price: z.number()
    .min(0, '最大价格不能小于0')
    .optional(),
  
  in_stock: z.boolean()
    .optional(),
  
  low_stock: z.boolean()
    .optional(),
  
  is_active: z.boolean()
    .optional(),
  
  created_after: z.string()
    .datetime('请输入有效的日期时间')
    .optional(),
  
  created_before: z.string()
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
      if (data.min_price !== undefined && data.max_price !== undefined) {
        return data.min_price <= data.max_price
      }
      return true
    },
    {
      message: '最小价格不能大于最大价格',
      path: ['min_price'],
    }
  )

// 商品列表查询参数验证schema
export const productListParamsSchema = z.object({
  // 复制productSearchSchema的所有字段
  search: z.string()
    .max(100, '搜索关键词过长')
    .optional(),
  
  category_id: z.string()
    .uuid('无效的分类ID')
    .optional(),
  
  brand: z.string()
    .max(100)
    .optional(),
  
  min_price: z.number()
    .min(0, '最小价格不能小于0')
    .optional(),
  
  max_price: z.number()
    .min(0, '最大价格不能小于0')
    .optional(),
  
  in_stock: z.boolean()
    .optional(),
  
  low_stock: z.boolean()
    .optional(),
  
  is_active: z.boolean()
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
    'name', 
    'retail_price', 
    'current_stock'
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
      if (data.min_price !== undefined && data.max_price !== undefined) {
        return data.min_price <= data.max_price
      }
      return true
    },
    {
      message: '最小价格不能大于最大价格',
      path: ['min_price'],
    }
  )

// 库存调整验证schema
export const stockAdjustmentSchema = z.object({
  product_id: z.string()
    .uuid('无效的商品ID'),
  
  movement_type: z.enum(['in', 'out', 'adjustment', 'damaged']),
  
  quantity: z.number()
    .int('数量必须是整数')
    .min(1, '数量必须大于0'),
  
  notes: z.string()
    .max(500, '备注不能超过500个字符')
    .optional()
    .or(z.literal('')),
  
  reference_type: z.enum(['order', 'purchase', 'adjustment'])
    .optional(),
  
  reference_id: z.string()
    .uuid('无效的关联ID')
    .optional(),
})

// 批量库存操作验证schema
export const bulkStockOperationSchema = z.object({
  adjustments: z.array(stockAdjustmentSchema)
    .min(1, '至少需要一个库存调整')
    .max(100, '一次最多调整100个商品'),
  
  notes: z.string()
    .max(1000, '备注不能超过1000个字符')
    .optional()
    .or(z.literal('')),
})

// 商品分类验证schema
export const productCategorySchema = z.object({
  name: z.string()
    .min(1, '分类名称不能为空')
    .max(100, '分类名称不能超过100个字符'),
  
  parent_id: z.string()
    .uuid('无效的父分类ID')
    .optional()
    .or(z.literal('')),
  
  description: z.string()
    .max(500, '分类描述不能超过500个字符')
    .optional()
    .or(z.literal('')),
  
  sort_order: z.number()
    .int('排序值必须是整数')
    .min(0, '排序值不能为负数')
    .default(0),
})

// 快速商品创建验证schema（用于交易中）
export const quickProductSchema = z.object({
  name: z.string()
    .min(1, '商品名称不能为空')
    .max(200, '商品名称过长'),
  
  price: z.number()
    .min(0, '价格不能为负数'),
  
  unit: z.string()
    .max(20, '单位名称过长')
    .default('pcs'),
})

// 导出类型推断
export type ProductFormData = z.infer<typeof productFormSchema>
export type ProductSearchParams = z.infer<typeof productSearchSchema>
export type ProductListParams = z.infer<typeof productListParamsSchema>
export type StockAdjustmentData = z.infer<typeof stockAdjustmentSchema>
export type BulkStockOperationData = z.infer<typeof bulkStockOperationSchema>
export type ProductCategoryData = z.infer<typeof productCategorySchema>
export type QuickProductData = z.infer<typeof quickProductSchema>

// 验证工具函数
export const validateProductForm = (data: unknown) => {
  return productFormSchema.safeParse(data)
}

export const validateProductSearch = (data: unknown) => {
  return productSearchSchema.safeParse(data)
}

export const validateProductListParams = (data: unknown) => {
  return productListParamsSchema.safeParse(data)
}

export const validateStockAdjustment = (data: unknown) => {
  return stockAdjustmentSchema.safeParse(data)
}

export const validateProductCategory = (data: unknown) => {
  return productCategorySchema.safeParse(data)
}
