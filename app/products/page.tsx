'use client'

import { useState, useEffect } from 'react'

interface Product {
  id: number
  name: string
  specification: string
  unit: string
  factory_price: number
  category: string
}

const CATEGORIES = ['锚杆', '锚索', '托盘', '钢带', '锚固剂', '网片', '配件', '其他']

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([])
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [form, setForm] = useState({
    name: '', specification: '', unit: '', factory_price: '', category: '',
  })
  const [filterCategory, setFilterCategory] = useState('')

  const loadProducts = () => {
    const url = filterCategory ? `/api/products?category=${filterCategory}` : '/api/products'
    fetch(url).then(res => res.json()).then(setProducts)
  }

  useEffect(() => { loadProducts() }, [filterCategory])

  const resetForm = () => {
    setForm({ name: '', specification: '', unit: '', factory_price: '', category: '' })
    setEditingId(null)
    setShowForm(false)
  }

  const handleEdit = (p: Product) => {
    setForm({
      name: p.name,
      specification: p.specification,
      unit: p.unit,
      factory_price: String(p.factory_price),
      category: p.category,
    })
    setEditingId(p.id)
    setShowForm(true)
  }

  const handleDelete = async (id: number) => {
    if (!confirm('确定删除此产品？')) return
    await fetch(`/api/products?id=${id}`, { method: 'DELETE' })
    loadProducts()
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const payload = {
      ...form,
      factory_price: Number(form.factory_price),
      ...(editingId ? { id: editingId } : {}),
    }
    await fetch('/api/products', {
      method: editingId ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
    resetForm()
    loadProducts()
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-800">产品管理</h1>
        <button
          onClick={() => { resetForm(); setShowForm(!showForm) }}
          className="bg-blue-500 text-white px-4 py-2 rounded-md text-sm hover:bg-blue-600 transition-colors"
        >
          {showForm ? '取消' : '+ 新增产品'}
        </button>
      </div>

      {/* Add/Edit Form */}
      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold mb-4 text-gray-700">
            {editingId ? '编辑产品' : '新增产品'}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">产品名称 *</label>
              <input
                required
                value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })}
                className="w-full border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">规格型号</label>
              <input
                value={form.specification}
                onChange={e => setForm({ ...form, specification: e.target.value })}
                className="w-full border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">单位 *</label>
              <input
                required
                value={form.unit}
                onChange={e => setForm({ ...form, unit: e.target.value })}
                placeholder="根/卷/张/块/个"
                className="w-full border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">出厂价 (元) *</label>
              <input
                required
                type="number"
                step={0.01}
                min={0}
                value={form.factory_price}
                onChange={e => setForm({ ...form, factory_price: e.target.value })}
                className="w-full border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">分类</label>
              <select
                value={form.category}
                onChange={e => setForm({ ...form, category: e.target.value })}
                className="w-full border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">-- 选择分类 --</option>
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>
          <div className="mt-4">
            <button
              type="submit"
              className="bg-blue-600 text-white px-6 py-2 rounded-md text-sm font-medium hover:bg-blue-700 transition-colors"
            >
              {editingId ? '保存修改' : '添加产品'}
            </button>
          </div>
        </form>
      )}

      {/* Filter */}
      <div className="flex items-center gap-2">
        <span className="text-sm text-gray-600">筛选分类:</span>
        <button
          onClick={() => setFilterCategory('')}
          className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
            !filterCategory ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
          }`}
        >
          全部
        </button>
        {CATEGORIES.map(c => (
          <button
            key={c}
            onClick={() => setFilterCategory(c)}
            className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
              filterCategory === c ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      {/* Product List */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50 border-b">
              <th className="text-left py-3 px-4 font-medium text-gray-600">产品名称</th>
              <th className="text-left py-3 px-4 font-medium text-gray-600">规格型号</th>
              <th className="text-center py-3 px-4 font-medium text-gray-600">单位</th>
              <th className="text-right py-3 px-4 font-medium text-gray-600">出厂价 (元)</th>
              <th className="text-right py-3 px-4 font-medium text-gray-600">指导价 (元)</th>
              <th className="text-center py-3 px-4 font-medium text-gray-600">分类</th>
              <th className="text-center py-3 px-4 font-medium text-gray-600">操作</th>
            </tr>
          </thead>
          <tbody>
            {products.map(p => (
              <tr key={p.id} className="border-b hover:bg-gray-50">
                <td className="py-3 px-4 font-medium">{p.name}</td>
                <td className="py-3 px-4 text-gray-600">{p.specification}</td>
                <td className="py-3 px-4 text-center">{p.unit}</td>
                <td className="py-3 px-4 text-right">¥{p.factory_price.toFixed(2)}</td>
                <td className="py-3 px-4 text-right text-blue-600 font-medium">
                  ¥{(p.factory_price / 0.85).toFixed(2)}
                </td>
                <td className="py-3 px-4 text-center">
                  <span className="bg-gray-100 text-gray-600 px-2 py-0.5 rounded text-xs">{p.category}</span>
                </td>
                <td className="py-3 px-4 text-center space-x-2">
                  <button
                    onClick={() => handleEdit(p)}
                    className="text-blue-600 hover:text-blue-800 text-xs"
                  >
                    编辑
                  </button>
                  <button
                    onClick={() => handleDelete(p.id)}
                    className="text-red-500 hover:text-red-700 text-xs"
                  >
                    删除
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {products.length === 0 && (
          <div className="text-center py-8 text-gray-400">暂无产品数据</div>
        )}
      </div>
    </div>
  )
}
