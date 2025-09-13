import { NextRequest, NextResponse } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabase-server'

export async function GET(request: NextRequest) {
  const requestUrl = new URL(request.url)
  const code = requestUrl.searchParams.get('code')

  if (code) {
    const supabase = await createServerSupabaseClient()
    
    try {
      const { error } = await supabase.auth.exchangeCodeForSession(code)
      
      if (error) {
        console.error('认证回调错误:', error)
        return NextResponse.redirect(`${requestUrl.origin}/auth/login?error=auth_error`)
      }

      // 认证成功，重定向到仪表板
      return NextResponse.redirect(`${requestUrl.origin}/dashboard`)
    } catch (error) {
      console.error('处理认证回调时出错:', error)
      return NextResponse.redirect(`${requestUrl.origin}/auth/login?error=server_error`)
    }
  }

  // 没有code参数，重定向到登录页面
  return NextResponse.redirect(`${requestUrl.origin}/auth/login`)
}
