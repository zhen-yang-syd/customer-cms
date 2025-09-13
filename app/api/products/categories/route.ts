import { NextRequest, NextResponse } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabase-server'
import { validateProductCategory } from '@/lib/validations/product'

// GET /api/products/categories - 获取所有商品分类
export async function GET() {
  try {
    const supabase = await createServerSupabaseClient()
    
    // 验证用户认证
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: '未授权访问' }, { status: 401 })
    }

    // 获取所有分类（系统预设分类对所有用户可见）
    const { data: categories, error } = await supabase
      .from('product_categories')
      .select('*')
      .eq('is_active', true)
      .order('sort_order')
      .order('name')

    if (error) {
      console.error('获取分类失败:', error)
      return NextResponse.json({ error: '获取分类失败' }, { status: 500 })
    }

    // 构建树形结构
    const categoryTree = buildCategoryTree(categories || [])

    return NextResponse.json(categoryTree)

  } catch (error) {
    console.error('API错误:', error)
    return NextResponse.json({ error: '服务器内部错误' }, { status: 500 })
  }
}

// POST /api/products/categories - 创建新分类
export async function POST(request: NextRequest) {
  try {
    const supabase = await createServerSupabaseClient()
    
    // 验证用户认证
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: '未授权访问' }, { status: 401 })
    }

    const body = await request.json()
    
    // 验证分类数据
    const validation = validateProductCategory(body)
    if (!validation.success) {
      return NextResponse.json({ 
        error: '数据验证失败', 
        details: validation.error.issues 
      }, { status: 400 })
    }

    const categoryData = validation.data

    // 检查分类名称是否已存在
    const { data: existingCategory } = await supabase
      .from('product_categories')
      .select('id, name')
      .eq('name', categoryData.name)
      .eq('is_active', true)
      .single()

    if (existingCategory) {
      return NextResponse.json({ 
        error: '分类名称已存在',
        existing_category: existingCategory,
      }, { status: 409 })
    }

    // 验证父分类是否存在（如果指定了父分类）
    if (categoryData.parent_id) {
      const { data: parentCategory } = await supabase
        .from('product_categories')
        .select('id')
        .eq('id', categoryData.parent_id)
        .eq('is_active', true)
        .single()

      if (!parentCategory) {
        return NextResponse.json({ error: '父分类不存在' }, { status: 400 })
      }
    }

    // 创建新分类
    const { data: newCategory, error: createError } = await supabase
      .from('product_categories')
      .insert(categoryData)
      .select()
      .single()

    if (createError) {
      console.error('创建分类失败:', createError)
      return NextResponse.json({ error: '创建分类失败' }, { status: 500 })
    }

    return NextResponse.json(newCategory, { status: 201 })

  } catch (error) {
    console.error('API错误:', error)
    return NextResponse.json({ error: '服务器内部错误' }, { status: 500 })
  }
}

// 构建分类树形结构的辅助函数
function buildCategoryTree(categories: Record<string, unknown>[]) {
  const categoryMap = new Map()
  const rootCategories: Record<string, unknown>[] = []

  // 创建分类映射
  categories.forEach(category => {
    categoryMap.set(category.id, { ...category, children: [] })
  })

  // 构建树形结构
  categories.forEach(category => {
    const categoryNode = categoryMap.get(category.id)
    
    if (category.parent_id) {
      const parent = categoryMap.get(category.parent_id)
      if (parent) {
        parent.children.push(categoryNode)
      }
    } else {
      rootCategories.push(categoryNode)
    }
  })

  return rootCategories
}
