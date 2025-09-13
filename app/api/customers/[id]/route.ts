import { NextRequest, NextResponse } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabase-server'
import { validateCustomerForm } from '@/lib/validations/customer'

interface RouteParams {
  params: Promise<{ id: string }>
}

// GET /api/customers/[id] - 获取单个客户详情
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params
    const supabase = await createServerSupabaseClient()
    
    // 验证用户认证
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: '未授权访问' }, { status: 401 })
    }

    // 获取客户基本信息
    const { data: customer, error: customerError } = await supabase
      .from('customers')
      .select('*')
      .eq('id', id)
      .eq('user_id', user.id)
      .single()

    if (customerError) {
      console.error('获取客户信息失败:', customerError)
      return NextResponse.json({ error: '客户不存在' }, { status: 404 })
    }

    // 获取客户地址
    const { data: addresses } = await supabase
      .from('customer_addresses')
      .select('*')
      .eq('customer_id', id)
      .order('is_default', { ascending: false })

    // 获取客户标签
    const { data: tagRelations } = await supabase
      .from('customer_tag_relations')
      .select(`
        customer_tags(*)
      `)
      .eq('customer_id', id)

    const tags = tagRelations?.map(rel => rel.customer_tags).filter(Boolean) || []

    // 获取联系方式历史
    const { data: contactHistory } = await supabase
      .from('customer_contact_history')
      .select('*')
      .eq('customer_id', id)
      .order('added_at', { ascending: false })

    const response = {
      customer,
      addresses: addresses || [],
      tags,
      contact_history: contactHistory || [],
    }

    return NextResponse.json(response)

  } catch (error) {
    console.error('API错误:', error)
    return NextResponse.json({ error: '服务器内部错误' }, { status: 500 })
  }
}

// PUT /api/customers/[id] - 更新客户信息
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
    const validation = validateCustomerForm(body)
    if (!validation.success) {
      return NextResponse.json({ 
        error: '数据验证失败', 
        details: validation.error.issues 
      }, { status: 400 })
    }

    const { addresses, tags, ...customerData } = validation.data

    // 获取原客户信息用于日志记录
    const { data: oldCustomer } = await supabase
      .from('customers')
      .select('*')
      .eq('id', id)
      .eq('user_id', user.id)
      .single()

    if (!oldCustomer) {
      return NextResponse.json({ error: '客户不存在' }, { status: 404 })
    }

    // 检查邮箱/电话是否与其他客户冲突
    if (customerData.email || customerData.phone) {
      const { data: existingCustomers } = await supabase
        .from('customers')
        .select('id, full_name, email, phone')
        .eq('user_id', user.id)
        .neq('id', id) // 排除当前客户
        .or(`email.eq.${customerData.email},phone.eq.${customerData.phone}`)

      if (existingCustomers && existingCustomers.length > 0) {
        return NextResponse.json({ 
          error: '联系方式与其他客户冲突',
          existing_customers: existingCustomers,
        }, { status: 409 })
      }
    }

    // 更新客户基本信息
    const { data: updatedCustomer, error: updateError } = await supabase
      .from('customers')
      .update(customerData)
      .eq('id', id)
      .eq('user_id', user.id)
      .select()
      .single()

    if (updateError) {
      console.error('更新客户失败:', updateError)
      return NextResponse.json({ error: '更新客户失败' }, { status: 500 })
    }

    // 处理地址更新
    if (addresses) {
      // 删除现有地址
      await supabase
        .from('customer_addresses')
        .delete()
        .eq('customer_id', id)

      // 插入新地址
      if (addresses.length > 0) {
        const addressesToInsert = addresses.map(addr => ({
          ...addr,
          customer_id: id,
        }))

        await supabase
          .from('customer_addresses')
          .insert(addressesToInsert)
      }
    }

    // 处理标签更新
    if (tags) {
      // 删除现有标签关联
      await supabase
        .from('customer_tag_relations')
        .delete()
        .eq('customer_id', id)

      // 插入新标签关联
      if (tags.length > 0) {
        const tagRelations = tags.map(tagId => ({
          customer_id: id,
          tag_id: tagId,
          assigned_by: user.id,
        }))

        await supabase
          .from('customer_tag_relations')
          .insert(tagRelations)
      }
    }

    // 记录操作日志
    await supabase
      .from('activity_logs')
      .insert({
        user_id: user.id,
        entity_type: 'customer',
        entity_id: id,
        action: 'update',
        old_values: oldCustomer,
        new_values: customerData,
      })

    return NextResponse.json(updatedCustomer)

  } catch (error) {
    console.error('API错误:', error)
    return NextResponse.json({ error: '服务器内部错误' }, { status: 500 })
  }
}

// DELETE /api/customers/[id] - 删除客户
export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params
    const supabase = await createServerSupabaseClient()
    
    // 验证用户认证
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: '未授权访问' }, { status: 401 })
    }

    // 检查客户是否存在
    const { data: customer } = await supabase
      .from('customers')
      .select('*')
      .eq('id', id)
      .eq('user_id', user.id)
      .single()

    if (!customer) {
      return NextResponse.json({ error: '客户不存在' }, { status: 404 })
    }

    // 检查是否有关联的交易
    const { count } = await supabase
      .from('transactions')
      .select('id', { count: 'exact' })
      .eq('customer_id', id)

    if (count && count > 0) {
      return NextResponse.json({ 
        error: '无法删除有交易记录的客户',
        transaction_count: count 
      }, { status: 400 })
    }

    // 软删除：标记为非活跃状态
    const { error: deleteError } = await supabase
      .from('customers')
      .update({ is_active: false })
      .eq('id', id)
      .eq('user_id', user.id)

    if (deleteError) {
      console.error('删除客户失败:', deleteError)
      return NextResponse.json({ error: '删除客户失败' }, { status: 500 })
    }

    // 记录操作日志
    await supabase
      .from('activity_logs')
      .insert({
        user_id: user.id,
        entity_type: 'customer',
        entity_id: id,
        action: 'delete',
        old_values: customer,
      })

    return NextResponse.json({ message: '客户删除成功' })

  } catch (error) {
    console.error('API错误:', error)
    return NextResponse.json({ error: '服务器内部错误' }, { status: 500 })
  }
}
