import { NextRequest, NextResponse } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabase-server'
import { validateCustomerForm, validateCustomerListParams } from '@/lib/validations/customer'
import type { CustomerListResponse } from '@/lib/types/customer'

// GET /api/customers - 获取客户列表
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
      tags: searchParams.getAll('tags'),
      risk_level: searchParams.getAll('risk_level') as ('low' | 'medium' | 'high')[],
      source: searchParams.get('source') || undefined,
      is_active: searchParams.get('is_active') === 'true' ? true : 
                 searchParams.get('is_active') === 'false' ? false : undefined,
    }

    // 验证参数
    const validation = validateCustomerListParams(queryParams)
    if (!validation.success) {
      return NextResponse.json({ 
        error: '参数验证失败', 
        details: validation.error.issues 
      }, { status: 400 })
    }

    const { page, limit, sort_by, sort_order, search, tags, risk_level, source, is_active } = validation.data

    // 构建查询
    let query = supabase
      .from('customers')
      .select(`
        *,
        customer_tag_relations!inner(
          customer_tags(*)
        )
      `, { count: 'exact' })
      .eq('user_id', user.id)

    // 应用筛选条件
    if (search) {
      query = query.or(`full_name.ilike.%${search}%,nickname.ilike.%${search}%,email.ilike.%${search}%,phone.ilike.%${search}%`)
    }

    if (tags && tags.length > 0) {
      query = query.in('customer_tag_relations.tag_id', tags)
    }

    if (risk_level && risk_level.length > 0) {
      query = query.in('risk_level', risk_level)
    }

    if (source) {
      query = query.eq('source', source)
    }

    if (is_active !== undefined) {
      query = query.eq('is_active', is_active)
    }

    // 应用排序和分页
    query = query
      .order(sort_by, { ascending: sort_order === 'asc' })
      .range((page - 1) * limit, page * limit - 1)

    const { data: customers, error, count } = await query

    if (error) {
      console.error('获取客户列表失败:', error)
      return NextResponse.json({ error: '获取客户列表失败' }, { status: 500 })
    }

    const response: CustomerListResponse = {
      customers: customers || [],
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

// POST /api/customers - 创建新客户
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
    const validation = validateCustomerForm(body)
    if (!validation.success) {
      return NextResponse.json({ 
        error: '数据验证失败', 
        details: validation.error.issues 
      }, { status: 400 })
    }

    const { addresses, tags, ...customerData } = validation.data

    // 检查邮箱/电话是否已存在
    if (customerData.email || customerData.phone) {
      const { data: existingCustomers } = await supabase
        .from('customers')
        .select('id, full_name, email, phone')
        .eq('user_id', user.id)
        .or(`email.eq.${customerData.email},phone.eq.${customerData.phone}`)

      if (existingCustomers && existingCustomers.length > 0) {
        return NextResponse.json({ 
          error: '客户已存在',
          existing_customers: existingCustomers,
        }, { status: 409 })
      }
    }

    // 创建客户
    const { data: newCustomer, error: customerError } = await supabase
      .from('customers')
      .insert({
        ...customerData,
        user_id: user.id,
      })
      .select()
      .single()

    if (customerError) {
      console.error('创建客户失败:', customerError)
      return NextResponse.json({ error: '创建客户失败' }, { status: 500 })
    }

    // 如果有地址信息，创建地址记录
    if (addresses && addresses.length > 0) {
      const addressesToInsert = addresses.map(addr => ({
        ...addr,
        customer_id: newCustomer.id,
      }))

      const { error: addressError } = await supabase
        .from('customer_addresses')
        .insert(addressesToInsert)

      if (addressError) {
        console.error('创建客户地址失败:', addressError)
        // 不阻断客户创建，但记录错误
      }
    }

    // 如果有标签，创建标签关联
    if (tags && tags.length > 0) {
      const tagRelations = tags.map(tagId => ({
        customer_id: newCustomer.id,
        tag_id: tagId,
        assigned_by: user.id,
      }))

      const { error: tagError } = await supabase
        .from('customer_tag_relations')
        .insert(tagRelations)

      if (tagError) {
        console.error('创建客户标签关联失败:', tagError)
        // 不阻断客户创建，但记录错误
      }
    }

    // 记录操作日志
    await supabase
      .from('activity_logs')
      .insert({
        user_id: user.id,
        entity_type: 'customer',
        entity_id: newCustomer.id,
        action: 'create',
        new_values: customerData,
      })

    return NextResponse.json(newCustomer, { status: 201 })

  } catch (error) {
    console.error('API错误:', error)
    return NextResponse.json({ error: '服务器内部错误' }, { status: 500 })
  }
}
