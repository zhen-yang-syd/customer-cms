import { NextRequest, NextResponse } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabase-server'
import { validateProductForm, validateProductListParams } from '@/lib/validations/product'
import type { ProductListResponse } from '@/lib/types/product'

// GET /api/products - 获取商品列表
export async function GET(request: NextRequest) {
  try {
    const supabase = await createServerSupabaseClient()
    
    // 验证用户认证
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: '未授权访问' }, { status: 401 })
    }

    // 解析查询参数
    const searchParams = request.nextUrl.searchParams
    const queryParams = {
      page: parseInt(searchParams.get('page') || '1'),
      limit: parseInt(searchParams.get('limit') || '10'),
      sort_by: searchParams.get('sort_by') || 'created_at',
      sort_order: searchParams.get('sort_order') || 'desc',
      search: searchParams.get('search') || undefined,
      category_id: searchParams.get('category_id') || undefined,
      brand: searchParams.get('brand') || undefined,
      min_price: searchParams.get('min_price') ? parseFloat(searchParams.get('min_price')!) : undefined,
      max_price: searchParams.get('max_price') ? parseFloat(searchParams.get('max_price')!) : undefined,
      in_stock: searchParams.get('in_stock') === 'true' ? true : 
                 searchParams.get('in_stock') === 'false' ? false : undefined,
      low_stock: searchParams.get('low_stock') === 'true' ? true : undefined,
      is_active: searchParams.get('is_active') === 'true' ? true : 
                 searchParams.get('is_active') === 'false' ? false : undefined,
    }

    // 验证参数
    const validation = validateProductListParams(queryParams)
    if (!validation.success) {
      return NextResponse.json({ 
        error: '参数验证失败', 
        details: validation.error.issues 
      }, { status: 400 })
    }

    const { 
      page, limit, sort_by, sort_order, search, category_id, brand, 
      min_price, max_price, in_stock, low_stock, is_active 
    } = validation.data

    // 构建查询
    let query = supabase
      .from('products')
      .select(`
        *,
        product_categories(name),
        product_media(media_url, is_primary, media_type)
      `, { count: 'exact' })
      .eq('user_id', user.id)

    // 应用筛选条件
    if (search) {
      query = query.or(`name.ilike.%${search}%,brand.ilike.%${search}%,sku.ilike.%${search}%,description.ilike.%${search}%`)
    }

    if (category_id) {
      query = query.eq('category_id', category_id)
    }

    if (brand) {
      query = query.ilike('brand', `%${brand}%`)
    }

    if (min_price !== undefined) {
      query = query.gte('retail_price', min_price)
    }

    if (max_price !== undefined) {
      query = query.lte('retail_price', max_price)
    }

    if (in_stock !== undefined) {
      if (in_stock) {
        query = query.gt('current_stock', 0)
      } else {
        query = query.eq('current_stock', 0)
      }
    }

    if (low_stock) {
      query = query.filter('current_stock', 'lte', 'min_stock_level')
    }

    if (is_active !== undefined) {
      query = query.eq('is_active', is_active)
    }

    // 应用排序和分页
    query = query
      .order(sort_by, { ascending: sort_order === 'asc' })
      .range((page - 1) * limit, page * limit - 1)

    const { data: products, error, count } = await query

    if (error) {
      console.error('获取商品列表失败:', error)
      return NextResponse.json({ error: '获取商品列表失败' }, { status: 500 })
    }

    const response: ProductListResponse = {
      products: products || [],
      total: count || 0,
      page,
      limit,
      has_next: (count || 0) > page * limit,
      has_prev: page > 1,
    }

    return NextResponse.json(response)

  } catch (error) {
    console.error('API错误:', error)
    return NextResponse.json({ error: '服务器内部错误' }, { status: 500 })
  }
}

// POST /api/products - 创建新商品
export async function POST(request: NextRequest) {
  try {
    const supabase = await createServerSupabaseClient()
    
    // 验证用户认证
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: '未授权访问' }, { status: 401 })
    }

    const body = await request.json()
    
    // 验证表单数据
    const validation = validateProductForm(body)
    if (!validation.success) {
      return NextResponse.json({ 
        error: '数据验证失败', 
        details: validation.error.issues 
      }, { status: 400 })
    }

    const { media, social_links, specifications, ...productData } = validation.data

    // 检查SKU是否已存在（如果提供了SKU）
    if (productData.sku) {
      const { data: existingProduct } = await supabase
        .from('products')
        .select('id, name, sku')
        .eq('user_id', user.id)
        .eq('sku', productData.sku)
        .single()

      if (existingProduct) {
        return NextResponse.json({ 
          error: 'SKU已存在',
          existing_product: existingProduct,
        }, { status: 409 })
      }
    }

    // 创建商品
    const { data: newProduct, error: productError } = await supabase
      .from('products')
      .insert({
        ...productData,
        specifications: specifications ? JSON.stringify(specifications) : null,
        user_id: user.id,
      })
      .select()
      .single()

    if (productError) {
      console.error('创建商品失败:', productError)
      return NextResponse.json({ error: '创建商品失败' }, { status: 500 })
    }

    // 如果有媒体文件，创建媒体记录
    if (media && media.length > 0) {
      const mediaToInsert = media.map(m => ({
        ...m,
        product_id: newProduct.id,
      }))

      const { error: mediaError } = await supabase
        .from('product_media')
        .insert(mediaToInsert)

      if (mediaError) {
        console.error('创建商品媒体失败:', mediaError)
        // 不阻断商品创建，但记录错误
      }
    }

    // 如果有社交媒体链接，创建链接记录
    if (social_links && social_links.length > 0) {
      const linksToInsert = social_links.map(link => ({
        ...link,
        product_id: newProduct.id,
      }))

      const { error: linksError } = await supabase
        .from('product_social_links')
        .insert(linksToInsert)

      if (linksError) {
        console.error('创建社交媒体链接失败:', linksError)
        // 不阻断商品创建，但记录错误
      }
    }

    // 记录初始库存（如果有库存）
    if (productData.current_stock > 0) {
      await supabase
        .from('stock_movements')
        .insert({
          product_id: newProduct.id,
          movement_type: 'in',
          quantity: productData.current_stock,
          reference_type: 'adjustment',
          notes: '初始库存',
          created_by: user.id,
        })
    }

    // 记录操作日志
    await supabase
      .from('activity_logs')
      .insert({
        user_id: user.id,
        entity_type: 'product',
        entity_id: newProduct.id,
        action: 'create',
        new_values: productData,
      })

    return NextResponse.json(newProduct, { status: 201 })

  } catch (error) {
    console.error('API错误:', error)
    return NextResponse.json({ error: '服务器内部错误' }, { status: 500 })
  }
}
