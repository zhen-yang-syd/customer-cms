import { NextRequest, NextResponse } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabase-server'
import { validateStockAdjustment } from '@/lib/validations/product'

interface RouteParams {
  params: Promise<{ id: string }>
}

// POST /api/products/[id]/stock - 调整商品库存
export async function POST(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params
    const supabase = await createServerSupabaseClient()
    
    // 验证用户认证
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: '未授权访问' }, { status: 401 })
    }

    const body = await request.json()
    
    // 验证库存调整数据
    const validation = validateStockAdjustment({
      ...body,
      product_id: id, // 确保product_id与路径参数一致
    })
    
    if (!validation.success) {
      return NextResponse.json({ 
        error: '数据验证失败', 
        details: validation.error.issues 
      }, { status: 400 })
    }

    const adjustmentData = validation.data

    // 检查商品是否存在且属于当前用户
    const { data: product, error: productError } = await supabase
      .from('products')
      .select('id, name, current_stock')
      .eq('id', id)
      .eq('user_id', user.id)
      .single()

    if (productError || !product) {
      return NextResponse.json({ error: '商品不存在' }, { status: 404 })
    }

    // 计算调整后的库存数量
    let newStock = product.current_stock
    
    switch (adjustmentData.movement_type) {
      case 'in':
        newStock += adjustmentData.quantity
        break
      case 'out':
      case 'damaged':
        newStock -= adjustmentData.quantity
        break
      case 'adjustment':
        newStock = adjustmentData.quantity // 直接设置为指定数量
        break
    }

    // 检查库存不能为负数（除非是调整类型）
    if (newStock < 0 && adjustmentData.movement_type !== 'adjustment') {
      return NextResponse.json({ 
        error: '库存不足',
        current_stock: product.current_stock,
        requested_quantity: adjustmentData.quantity,
      }, { status: 400 })
    }

    // 确保最终库存不为负数
    if (newStock < 0) {
      newStock = 0
    }

    // 开始数据库事务
    const { data: stockMovement, error: movementError } = await supabase
      .from('stock_movements')
      .insert({
        product_id: id,
        movement_type: adjustmentData.movement_type,
        quantity: adjustmentData.movement_type === 'adjustment' 
          ? newStock - product.current_stock  // 记录实际变化量
          : adjustmentData.movement_type === 'out' || adjustmentData.movement_type === 'damaged'
          ? -adjustmentData.quantity  // 负数表示减少
          : adjustmentData.quantity,  // 正数表示增加
        reference_type: adjustmentData.reference_type,
        reference_id: adjustmentData.reference_id,
        notes: adjustmentData.notes,
        created_by: user.id,
      })
      .select()
      .single()

    if (movementError) {
      console.error('创建库存记录失败:', movementError)
      return NextResponse.json({ error: '库存调整失败' }, { status: 500 })
    }

    // 更新商品库存
    const { error: updateStockError } = await supabase
      .from('products')
      .update({ current_stock: newStock })
      .eq('id', id)

    if (updateStockError) {
      console.error('更新商品库存失败:', updateStockError)
      return NextResponse.json({ error: '更新库存失败' }, { status: 500 })
    }

    // 记录操作日志
    await supabase
      .from('activity_logs')
      .insert({
        user_id: user.id,
        entity_type: 'product',
        entity_id: id,
        action: 'stock_adjust',
        old_values: { current_stock: product.current_stock },
        new_values: { current_stock: newStock, adjustment: adjustmentData },
      })

    return NextResponse.json({
      stock_movement: stockMovement,
      new_stock: newStock,
      old_stock: product.current_stock,
      message: '库存调整成功'
    }, { status: 201 })

  } catch (error) {
    console.error('API错误:', error)
    return NextResponse.json({ error: '服务器内部错误' }, { status: 500 })
  }
}

// GET /api/products/[id]/stock - 获取商品库存历史
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params
    const supabase = await createServerSupabaseClient()
    
    // 验证用户认证
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: '未授权访问' }, { status: 401 })
    }

    // 验证商品所有权
    const { data: product } = await supabase
      .from('products')
      .select('id, name, current_stock')
      .eq('id', id)
      .eq('user_id', user.id)
      .single()

    if (!product) {
      return NextResponse.json({ error: '商品不存在' }, { status: 404 })
    }

    // 获取库存变动历史
    const { data: movements, error } = await supabase
      .from('stock_movements')
      .select('*')
      .eq('product_id', id)
      .order('created_at', { ascending: false })

    if (error) {
      console.error('获取库存历史失败:', error)
      return NextResponse.json({ error: '获取库存历史失败' }, { status: 500 })
    }

    return NextResponse.json({
      product: {
        id: product.id,
        name: product.name,
        current_stock: product.current_stock,
      },
      movements: movements || [],
    })

  } catch (error) {
    console.error('API错误:', error)
    return NextResponse.json({ error: '服务器内部错误' }, { status: 500 })
  }
}
