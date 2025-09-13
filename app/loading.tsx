import { ShadowBox } from '@/components/ui/shadow-box'

export default function Loading() {
  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <ShadowBox className="p-8 text-center">
        <div className="flex flex-col items-center space-y-4">
          {/* 加载动画 */}
          <div className="relative w-12 h-12">
            <div className="absolute top-0 left-0 w-full h-full border-4 border-blue-200 rounded-full"></div>
            <div className="absolute top-0 left-0 w-full h-full border-4 border-blue-600 rounded-full border-t-transparent animate-spin"></div>
          </div>
          
          {/* 加载文字 */}
          <div className="text-center">
            <h2 className="text-lg font-semibold text-gray-900 mb-1">加载中...</h2>
            <p className="text-gray-600 text-sm">请稍候，正在为您准备内容</p>
          </div>
        </div>
      </ShadowBox>
    </div>
  )
}
