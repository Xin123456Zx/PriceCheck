'use client'

import { useState, useEffect } from 'react'

interface Quote {
  id: number
  customer_name: string
  total_cost: number
  total_quoted: number
  overall_margin: number
  status: string
  created_at: string
}

interface QuoteItem {
  id: number
  product_name: string
  quantity: number
  factory_price: number
  quoted_price: number
  guidance_price: number
  margin: number
}

interface QuoteDetail extends Quote {
  items: QuoteItem[]
}

export default function HistoryPage() {
  const [quotes, setQuotes] = useState<Quote[]>([])
  const [detail, setDetail] = useState<QuoteDetail | null>(null)

  const loadQuotes = () => {
    fetch('/api/quotes').then(res => res.json()).then(setQuotes)
  }

  useEffect(() => { loadQuotes() }, [])

  const viewDetail = async (id: number) => {
    if (detail?.id === id) {
      setDetail(null)
      return
    }
    const res = await fetch(`/api/quotes/${id}`)
    const data = await res.json()
    setDetail(data)
  }

  const handleDelete = async (id: number) => {
    if (!confirm('确定删除此报价记录？')) return
    await fetch(`/api/quotes?id=${id}`, { method: 'DELETE' })
    if (detail?.id === id) setDetail(null)
    loadQuotes()
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-800">报价历史</h1>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50 border-b">
              <th className="text-left py-3 px-4 font-medium text-gray-600">编号</th>
              <th className="text-left py-3 px-4 font-medium text-gray-600">客户名称</th>
              <th className="text-right py-3 px-4 font-medium text-gray-600">总成本</th>
              <th className="text-right py-3 px-4 font-medium text-gray-600">总报价</th>
              <th className="text-right py-3 px-4 font-medium text-gray-600">毛利率</th>
              <th className="text-center py-3 px-4 font-medium text-gray-600">状态</th>
              <th className="text-left py-3 px-4 font-medium text-gray-600">时间</th>
              <th className="text-center py-3 px-4 font-medium text-gray-600">操作</th>
            </tr>
          </thead>
          <tbody>
            {quotes.map(q => (
              <tr key={q.id} className="border-b hover:bg-gray-50 cursor-pointer" onClick={() => viewDetail(q.id)}>
                <td className="py-3 px-4 text-gray-500">#{q.id}</td>
                <td className="py-3 px-4 font-medium">{q.customer_name}</td>
                <td className="py-3 px-4 text-right text-gray-600">¥{q.total_cost.toFixed(2)}</td>
                <td className="py-3 px-4 text-right">¥{q.total_quoted.toFixed(2)}</td>
                <td className={`py-3 px-4 text-right font-medium ${q.overall_margin >= 15 ? 'text-green-600' : 'text-red-600'}`}>
                  {q.overall_margin.toFixed(2)}%
                </td>
                <td className="py-3 px-4 text-center">
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                    q.status === 'pass' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                  }`}>
                    {q.status === 'pass' ? '通过' : '未通过'}
                  </span>
                </td>
                <td className="py-3 px-4 text-gray-500 text-xs">{q.created_at}</td>
                <td className="py-3 px-4 text-center">
                  <button
                    onClick={e => { e.stopPropagation(); handleDelete(q.id) }}
                    className="text-red-500 hover:text-red-700 text-xs"
                  >
                    删除
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {quotes.length === 0 && (
          <div className="text-center py-8 text-gray-400">暂无报价历史记录</div>
        )}
      </div>

      {/* Detail Panel */}
      {detail && (
        <div className={`bg-white rounded-lg shadow p-6 border-l-4 ${
          detail.status === 'pass' ? 'border-green-500' : 'border-red-500'
        }`}>
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold text-gray-700">
              报价详情 - {detail.customer_name} (#{detail.id})
            </h2>
            <button onClick={() => setDetail(null)} className="text-gray-400 hover:text-gray-600">
              关闭
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 border-b">
                  <th className="text-left py-2 px-3 font-medium text-gray-600">产品</th>
                  <th className="text-right py-2 px-3 font-medium text-gray-600">数量</th>
                  <th className="text-right py-2 px-3 font-medium text-gray-600">出厂价</th>
                  <th className="text-right py-2 px-3 font-medium text-gray-600">指导价</th>
                  <th className="text-right py-2 px-3 font-medium text-gray-600">报价</th>
                  <th className="text-right py-2 px-3 font-medium text-gray-600">毛利率</th>
                </tr>
              </thead>
              <tbody>
                {detail.items.map(item => (
                  <tr key={item.id} className={`border-b ${item.margin < 15 ? 'bg-red-50' : ''}`}>
                    <td className="py-2 px-3">{item.product_name}</td>
                    <td className="py-2 px-3 text-right">{item.quantity}</td>
                    <td className="py-2 px-3 text-right text-gray-500">¥{item.factory_price.toFixed(2)}</td>
                    <td className="py-2 px-3 text-right text-blue-600">¥{item.guidance_price.toFixed(2)}</td>
                    <td className="py-2 px-3 text-right">¥{item.quoted_price.toFixed(2)}</td>
                    <td className={`py-2 px-3 text-right font-medium ${item.margin >= 15 ? 'text-green-600' : 'text-red-600'}`}>
                      {item.margin.toFixed(1)}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
