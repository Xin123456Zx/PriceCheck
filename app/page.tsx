'use client'

import { useState, useEffect, useCallback } from 'react'

interface Product {
  id: number
  name: string
  specification: string
  unit: string
  factory_price: number
  category: string
}

interface QuoteItemInput {
  key: number
  product_id: number
  quantity: number
  quoted_price: number
}

interface QuoteItemResult {
  product_name: string
  unit: string
  quantity: number
  factory_price: number
  quoted_price: number
  guidance_price: number
  subtotal_cost: number
  subtotal_quoted: number
  margin: number
  status: string
}

interface QuoteResult {
  id: number
  customer_name: string
  items: QuoteItemResult[]
  total_cost: number
  total_quoted: number
  overall_margin: number
  status: string
}

let keyCounter = 0

export default function Home() {
  const [products, setProducts] = useState<Product[]>([])
  const [customerName, setCustomerName] = useState('')
  const [items, setItems] = useState<QuoteItemInput[]>([
    { key: ++keyCounter, product_id: 0, quantity: 1, quoted_price: 0 },
  ])
  const [result, setResult] = useState<QuoteResult | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    fetch('/api/products')
      .then(res => res.json())
      .then(setProducts)
      .catch(() => setError('加载产品列表失败'))
  }, [])

  const addItem = () => {
    setItems([...items, { key: ++keyCounter, product_id: 0, quantity: 1, quoted_price: 0 }])
  }

  const removeItem = (key: number) => {
    if (items.length <= 1) return
    setItems(items.filter(i => i.key !== key))
  }

  const updateItem = (key: number, field: keyof QuoteItemInput, value: number) => {
    setItems(items.map(i => i.key === key ? { ...i, [field]: value } : i))
  }

  const getGuidancePrice = useCallback((productId: number) => {
    const product = products.find(p => p.id === productId)
    if (!product) return 0
    return Math.round((product.factory_price / 0.85) * 100) / 100
  }, [products])

  const getFactoryPrice = useCallback((productId: number) => {
    const product = products.find(p => p.id === productId)
    return product?.factory_price || 0
  }, [products])

  const handleSubmit = async () => {
    setError('')
    setResult(null)

    if (!customerName.trim()) {
      setError('请填写客户名称')
      return
    }

    const validItems = items.filter(i => i.product_id > 0 && i.quantity > 0 && i.quoted_price > 0)
    if (validItems.length === 0) {
      setError('请至少添加一个有效的产品报价')
      return
    }

    setLoading(true)
    try {
      const res = await fetch('/api/quotes/check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer_name: customerName.trim(),
          items: validItems.map(({ product_id, quantity, quoted_price }) => ({
            product_id, quantity, quoted_price,
          })),
        }),
      })

      const data = await res.json()
      if (!res.ok) {
        setError(data.error || '检查失败')
        return
      }
      setResult(data)
    } catch {
      setError('网络请求失败')
    } finally {
      setLoading(false)
    }
  }

  const handleReset = () => {
    setCustomerName('')
    setItems([{ key: ++keyCounter, product_id: 0, quantity: 1, quoted_price: 0 }])
    setResult(null)
    setError('')
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-800">报价检查</h1>

      {/* Customer Info */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-lg font-semibold mb-4 text-gray-700">订单信息</h2>
        <div className="flex items-center gap-4">
          <label className="text-sm font-medium text-gray-600 whitespace-nowrap">客户名称</label>
          <input
            type="text"
            value={customerName}
            onChange={e => setCustomerName(e.target.value)}
            placeholder="请输入煤矿/客户名称"
            className="flex-1 max-w-md border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      {/* Product Quote Table */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-semibold text-gray-700">产品报价</h2>
          <button
            onClick={addItem}
            className="bg-blue-500 text-white px-4 py-2 rounded-md text-sm hover:bg-blue-600 transition-colors"
          >
            + 添加产品
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-b">
                <th className="text-left py-3 px-2 font-medium text-gray-600">产品</th>
                <th className="text-right py-3 px-2 font-medium text-gray-600 w-20">数量</th>
                <th className="text-right py-3 px-2 font-medium text-gray-600 w-24">出厂价</th>
                <th className="text-right py-3 px-2 font-medium text-gray-600 w-24">指导价</th>
                <th className="text-right py-3 px-2 font-medium text-gray-600 w-28">报价单价</th>
                <th className="text-right py-3 px-2 font-medium text-gray-600 w-20">毛利率</th>
                <th className="text-center py-3 px-2 font-medium text-gray-600 w-12">操作</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => {
                const factoryPrice = getFactoryPrice(item.product_id)
                const guidancePrice = getGuidancePrice(item.product_id)
                const margin = item.quoted_price > 0 && item.product_id > 0
                  ? ((item.quoted_price - factoryPrice) / item.quoted_price * 100)
                  : 0
                const marginColor = item.product_id > 0 && item.quoted_price > 0
                  ? margin >= 15 ? 'text-green-600' : 'text-red-600'
                  : 'text-gray-400'

                return (
                  <tr key={item.key} className="border-b hover:bg-gray-50">
                    <td className="py-2 px-2">
                      <select
                        value={item.product_id}
                        onChange={e => updateItem(item.key, 'product_id', Number(e.target.value))}
                        className="w-full border rounded px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        <option value={0}>-- 选择产品 --</option>
                        {products.map(p => (
                          <option key={p.id} value={p.id}>
                            {p.name} {p.specification} ({p.unit})
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="py-2 px-2">
                      <input
                        type="number"
                        min={1}
                        value={item.quantity}
                        onChange={e => updateItem(item.key, 'quantity', Number(e.target.value))}
                        className="w-full border rounded px-2 py-1.5 text-sm text-right focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </td>
                    <td className="py-2 px-2 text-right text-gray-500">
                      {item.product_id > 0 ? `¥${factoryPrice.toFixed(2)}` : '-'}
                    </td>
                    <td className="py-2 px-2 text-right text-blue-600 font-medium">
                      {item.product_id > 0 ? `¥${guidancePrice.toFixed(2)}` : '-'}
                    </td>
                    <td className="py-2 px-2">
                      <input
                        type="number"
                        min={0}
                        step={0.01}
                        value={item.quoted_price || ''}
                        onChange={e => updateItem(item.key, 'quoted_price', Number(e.target.value))}
                        placeholder="输入报价"
                        className="w-full border rounded px-2 py-1.5 text-sm text-right focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </td>
                    <td className={`py-2 px-2 text-right font-medium ${marginColor}`}>
                      {item.product_id > 0 && item.quoted_price > 0
                        ? `${margin.toFixed(1)}%`
                        : '-'}
                    </td>
                    <td className="py-2 px-2 text-center">
                      <button
                        onClick={() => removeItem(item.key)}
                        className="text-red-400 hover:text-red-600 transition-colors"
                        title="删除"
                      >
                        ✕
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>

        {error && (
          <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-md text-red-600 text-sm">
            {error}
          </div>
        )}

        <div className="flex gap-3 mt-6">
          <button
            onClick={handleSubmit}
            disabled={loading}
            className="bg-blue-600 text-white px-6 py-2.5 rounded-md text-sm font-medium hover:bg-blue-700 disabled:bg-gray-400 transition-colors"
          >
            {loading ? '检查中...' : '提交检查'}
          </button>
          <button
            onClick={handleReset}
            className="border border-gray-300 text-gray-600 px-6 py-2.5 rounded-md text-sm hover:bg-gray-50 transition-colors"
          >
            重置
          </button>
        </div>
      </div>

      {/* Result */}
      {result && (
        <div className={`bg-white rounded-lg shadow p-6 border-l-4 ${
          result.status === 'pass' ? 'border-green-500' : 'border-red-500'
        }`}>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-700">检查结果</h2>
            <span className={`text-lg font-bold px-4 py-1 rounded-full ${
              result.status === 'pass'
                ? 'bg-green-100 text-green-700'
                : 'bg-red-100 text-red-700'
            }`}>
              {result.status === 'pass' ? '通过' : '未通过'}
            </span>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <div className="bg-gray-50 rounded p-3">
              <div className="text-xs text-gray-500">客户</div>
              <div className="font-medium">{result.customer_name}</div>
            </div>
            <div className="bg-gray-50 rounded p-3">
              <div className="text-xs text-gray-500">总成本</div>
              <div className="font-medium">¥{result.total_cost.toFixed(2)}</div>
            </div>
            <div className="bg-gray-50 rounded p-3">
              <div className="text-xs text-gray-500">总报价</div>
              <div className="font-medium">¥{result.total_quoted.toFixed(2)}</div>
            </div>
            <div className={`rounded p-3 ${result.overall_margin >= 15 ? 'bg-green-50' : 'bg-red-50'}`}>
              <div className="text-xs text-gray-500">整单毛利率</div>
              <div className={`font-bold text-lg ${result.overall_margin >= 15 ? 'text-green-600' : 'text-red-600'}`}>
                {result.overall_margin.toFixed(2)}%
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 border-b">
                  <th className="text-left py-2 px-2 font-medium text-gray-600">产品</th>
                  <th className="text-right py-2 px-2 font-medium text-gray-600">数量</th>
                  <th className="text-right py-2 px-2 font-medium text-gray-600">出厂价</th>
                  <th className="text-right py-2 px-2 font-medium text-gray-600">指导价</th>
                  <th className="text-right py-2 px-2 font-medium text-gray-600">报价</th>
                  <th className="text-right py-2 px-2 font-medium text-gray-600">小计成本</th>
                  <th className="text-right py-2 px-2 font-medium text-gray-600">小计报价</th>
                  <th className="text-right py-2 px-2 font-medium text-gray-600">毛利率</th>
                  <th className="text-center py-2 px-2 font-medium text-gray-600">状态</th>
                </tr>
              </thead>
              <tbody>
                {result.items.map((item, idx) => (
                  <tr key={idx} className={`border-b ${item.status === 'fail' ? 'bg-red-50' : ''}`}>
                    <td className="py-2 px-2">{item.product_name}</td>
                    <td className="py-2 px-2 text-right">{item.quantity} {item.unit}</td>
                    <td className="py-2 px-2 text-right text-gray-500">¥{item.factory_price.toFixed(2)}</td>
                    <td className="py-2 px-2 text-right text-blue-600">¥{item.guidance_price.toFixed(2)}</td>
                    <td className="py-2 px-2 text-right">¥{item.quoted_price.toFixed(2)}</td>
                    <td className="py-2 px-2 text-right text-gray-500">¥{item.subtotal_cost.toFixed(2)}</td>
                    <td className="py-2 px-2 text-right">¥{item.subtotal_quoted.toFixed(2)}</td>
                    <td className={`py-2 px-2 text-right font-medium ${item.margin >= 15 ? 'text-green-600' : 'text-red-600'}`}>
                      {item.margin.toFixed(1)}%
                    </td>
                    <td className="py-2 px-2 text-center">
                      {item.status === 'pass'
                        ? <span className="text-green-600 font-medium">合格</span>
                        : <span className="text-red-600 font-medium">偏低</span>}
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
