import { NextRequest, NextResponse } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabase-server'
import { validateProductForm } from '@/lib/validations/product'

interface RouteParams {
  params: Promise<{ id: string }>
}

// GET /api/products/[id] - 获取单个商品详情
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params
    const supabase = await createServerSupabaseClient()
    
    // 验证用户认证
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: '未授权访问' }, { status: 401 })
    }

    // 获取商品基本信息
    const { data: product, error: productError } = await supabase
      .from('products')
      .select(`
        *,
        product_categories(*)
      `)
      .eq('id', id)
      .eq('user_id', user.id)
      .single()

    if (productError) {
      console.error('获取商品信息失败:', productError)
      return NextResponse.json({ error: '商品不存在' }, { status: 404 })
    }

    // 获取商品媒体
    const { data: media } = await supabase
      .from('product_media')
      .select('*')
      .eq('product_id', id)
      .order('sort_order')

    // 获取社交媒体链接
    const { data: socialLinks } = await supabase
      .from('product_social_links')
      .select('*')
      .eq('product_id', id)

    // 获取库存变动记录
    const { data: stockMovements } = await supabase
      .from('stock_movements')
      .select('*')
      .eq('product_id', id)
      .order('created_at', { ascending: false })
      .limit(50)

    // 获取基础销售统计（简化版）
    const { data: salesData } = await supabase
      .from('order_items')
      .select('quantity, final_price, line_total')
      .eq('product_id', id)

    // 计算销售统计
    const salesStats = salesData && salesData.length > 0 ? {
      total_sold: salesData.reduce((sum, item) => sum + item.quantity, 0),
      total_revenue: salesData.reduce((sum, item) => sum + item.line_total, 0),
      times_sold: salesData.length,
      average_price: salesData.reduce((sum, item) => sum + item.final_price, 0) / salesData.length,
      last_sold_at: undefined, // 暂时不显示
    } : undefined

    const response = {
      product,
      media: media || [],
      social_links: socialLinks || [],
      stock_movements: stockMovements || [],
      sales_stats: salesStats,
    }

    return NextResponse.json(response)

  } catch (error) {
    console.error('API错误:', error)
    return NextResponse.json({ error: '服务器内部错误' }, { status: 500 })
  }
}

// PUT /api/products/[id] - 更新商品信息
export async function PUT(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params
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

    // 获取原商品信息用于日志记录
    const { data: oldProduct } = await supabase
      .from('products')
      .select('*')
      .eq('id', id)
      .eq('user_id', user.id)
      .single()

    if (!oldProduct) {
      return NextResponse.json({ error: '商品不存在' }, { status: 404 })
    }

    // 检查SKU是否与其他商品冲突
    if (productData.sku && productData.sku !== oldProduct.sku) {
      const { data: existingProduct } = await supabase
        .from('products')
        .select('id, name, sku')
        .eq('user_id', user.id)
        .eq('sku', productData.sku)
        .neq('id', id)
        .single()

      if (existingProduct) {
        return NextResponse.json({ 
          error: 'SKU与其他商品冲突',
          existing_product: existingProduct,
        }, { status: 409 })
      }
    }

    // 更新商品基本信息
    const { data: updatedProduct, error: updateError } = await supabase
      .from('products')
      .update({
        ...productData,
        specifications: specifications ? JSON.stringify(specifications) : null,
      })
      .eq('id', id)
      .eq('user_id', user.id)
      .select()
      .single()

    if (updateError) {
      console.error('更新商品失败:', updateError)
      return NextResponse.json({ error: '更新商品失败' }, { status: 500 })
    }

    // 处理媒体更新
    if (media) {
      // 删除现有媒体
      await supabase
        .from('product_media')
        .delete()
        .eq('product_id', id)

      // 插入新媒体
      if (media.length > 0) {
        const mediaToInsert = media.map(m => ({
          ...m,
          product_id: id,
        }))

        await supabase
          .from('product_media')
          .insert(mediaToInsert)
      }
    }

    // 处理社交媒体链接更新
    if (social_links) {
      // 删除现有链接
      await supabase
        .from('product_social_links')
        .delete()
        .eq('product_id', id)

      // 插入新链接
      if (social_links.length > 0) {
        const linksToInsert = social_links.map(link => ({
          ...link,
          product_id: id,
        }))

        await supabase
          .from('product_social_links')
          .insert(linksToInsert)
      }
    }

    // 记录操作日志
    await supabase
      .from('activity_logs')
      .insert({
        user_id: user.id,
        entity_type: 'product',
        entity_id: id,
        action: 'update',
        old_values: oldProduct,
        new_values: productData,
      })

    return NextResponse.json(updatedProduct)

  } catch (error) {
    console.error('API错误:', error)
    return NextResponse.json({ error: '服务器内部错误' }, { status: 500 })
  }
}

// DELETE /api/products/[id] - 删除商品
export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params
    const supabase = await createServerSupabaseClient()
    
    // 验证用户认证
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: '未授权访问' }, { status: 401 })
    }

    // 检查商品是否存在
    const { data: product } = await supabase
      .from('products')
      .select('*')
      .eq('id', id)
      .eq('user_id', user.id)
      .single()

    if (!product) {
      return NextResponse.json({ error: '商品不存在' }, { status: 404 })
    }

    // 检查是否有关联的订单
    const { count } = await supabase
      .from('order_items')
      .select('id', { count: 'exact' })
      .eq('product_id', id)

    if (count && count > 0) {
      return NextResponse.json({ 
        error: '无法删除已有销售记录的商品',
        order_count: count 
      }, { status: 400 })
    }

    // 软删除：标记为非活跃状态
    const { error: deleteError } = await supabase
      .from('products')
      .update({ is_active: false })
      .eq('id', id)
      .eq('user_id', user.id)

    if (deleteError) {
      console.error('删除商品失败:', deleteError)
      return NextResponse.json({ error: '删除商品失败' }, { status: 500 })
    }

    // 记录操作日志
    await supabase
      .from('activity_logs')
      .insert({
        user_id: user.id,
        entity_type: 'product',
        entity_id: id,
        action: 'delete',
        old_values: product,
      })

    return NextResponse.json({ message: '商品删除成功' })

  } catch (error) {
    console.error('API错误:', error)
    return NextResponse.json({ error: '服务器内部错误' }, { status: 500 })
  }
}
