import { NextRequest, NextResponse } from 'next/server'
import db from '@/lib/db'

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const category = searchParams.get('category')

  let products
  if (category) {
    products = db.prepare('SELECT * FROM products WHERE category = ? ORDER BY category, name, specification').all(category)
  } else {
    products = db.prepare('SELECT * FROM products ORDER BY category, name, specification').all()
  }

  return NextResponse.json(products)
}

export async function POST(request: NextRequest) {
  const body = await request.json()
  const { name, specification, unit, factory_price, category } = body

  if (!name || !unit || factory_price == null) {
    return NextResponse.json({ error: '产品名称、单位和出厂价为必填项' }, { status: 400 })
  }

  const result = db.prepare(
    'INSERT INTO products (name, specification, unit, factory_price, category) VALUES (?, ?, ?, ?, ?)'
  ).run(name, specification || '', unit, factory_price, category || '')

  const product = db.prepare('SELECT * FROM products WHERE id = ?').get(result.lastInsertRowid)

  return NextResponse.json(product, { status: 201 })
}

export async function PUT(request: NextRequest) {
  const body = await request.json()
  const { id, name, specification, unit, factory_price, category } = body

  if (!id || !name || !unit || factory_price == null) {
    return NextResponse.json({ error: '缺少必填字段' }, { status: 400 })
  }

  db.prepare(
    'UPDATE products SET name = ?, specification = ?, unit = ?, factory_price = ?, category = ? WHERE id = ?'
  ).run(name, specification || '', unit, factory_price, category || '', id)

  const product = db.prepare('SELECT * FROM products WHERE id = ?').get(id)
  return NextResponse.json(product)
}

export async function DELETE(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const id = searchParams.get('id')

  if (!id) {
    return NextResponse.json({ error: '缺少产品ID' }, { status: 400 })
  }

  db.prepare('DELETE FROM products WHERE id = ?').run(id)
  return NextResponse.json({ success: true })
}
