import type { Metadata } from 'next'
import './globals.css'
import Link from 'next/link'

export const metadata: Metadata = {
  title: '报价检查系统',
  description: '煤矿产品销售报价合理性检查',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="zh-CN">
      <body className="bg-gray-50 min-h-screen">
        <nav className="bg-white shadow-sm border-b">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between h-14">
              <div className="flex items-center space-x-8">
                <span className="text-lg font-bold text-blue-600">报价检查系统</span>
                <Link href="/" className="text-gray-700 hover:text-blue-600 text-sm font-medium transition-colors">
                  报价检查
                </Link>
                <Link href="/history" className="text-gray-700 hover:text-blue-600 text-sm font-medium transition-colors">
                  历史记录
                </Link>
                <Link href="/products" className="text-gray-700 hover:text-blue-600 text-sm font-medium transition-colors">
                  产品管理
                </Link>
              </div>
            </div>
          </div>
        </nav>
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          {children}
        </main>
      </body>
    </html>
  )
}
