import { NextRequest, NextResponse } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabase-server'

// GET /api/customers/tags - 获取所有客户标签
export async function GET() {
  try {
    const supabase = await createServerSupabaseClient()
    
    // 验证用户认证
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: '未授权访问' }, { status: 401 })
    }

    // 获取所有标签（系统预设 + 用户自定义）
    const { data: tags, error } = await supabase
      .from('customer_tags')
      .select('*')
      .or(`is_system.eq.true,created_by.eq.${user.id}`)
      .order('is_system', { ascending: false })
      .order('name')

    if (error) {
      console.error('获取标签失败:', error)
      return NextResponse.json({ error: '获取标签失败' }, { status: 500 })
    }

    return NextResponse.json(tags || [])

  } catch (error) {
    console.error('API错误:', error)
    return NextResponse.json({ error: '服务器内部错误' }, { status: 500 })
  }
}

// POST /api/customers/tags - 创建新标签
export async function POST(request: NextRequest) {
  try {
    const supabase = await createServerSupabaseClient()
    
    // 验证用户认证
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: '未授权访问' }, { status: 401 })
    }

    const body = await request.json()
    const { name, color, icon, description } = body

    // 基础验证
    if (!name || name.length > 50) {
      return NextResponse.json({ error: '标签名称无效' }, { status: 400 })
    }

    // 检查标签名称是否已存在
    const { data: existingTag } = await supabase
      .from('customer_tags')
      .select('id')
      .eq('name', name)
      .or(`is_system.eq.true,created_by.eq.${user.id}`)
      .single()

    if (existingTag) {
      return NextResponse.json({ error: '标签名称已存在' }, { status: 409 })
    }

    // 创建新标签
    const { data: newTag, error: createError } = await supabase
      .from('customer_tags')
      .insert({
        name,
        color: color || '#3B82F6',
        icon,
        description,
        is_system: false,
        created_by: user.id,
      })
      .select()
      .single()

    if (createError) {
      console.error('创建标签失败:', createError)
      return NextResponse.json({ error: '创建标签失败' }, { status: 500 })
    }

    return NextResponse.json(newTag, { status: 201 })

  } catch (error) {
    console.error('API错误:', error)
    return NextResponse.json({ error: '服务器内部错误' }, { status: 500 })
  }
}
