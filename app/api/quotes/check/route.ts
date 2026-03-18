import { NextRequest, NextResponse } from 'next/server'
import db from '@/lib/db'

const MIN_MARGIN = 0.15

interface QuoteItem {
  product_id: number
  quantity: number
  quoted_price: number
}

export async function POST(request: NextRequest) {
  const body = await request.json()
  const { customer_name, items } = body as { customer_name: string; items: QuoteItem[] }

  if (!customer_name || !items || items.length === 0) {
    return NextResponse.json({ error: '请填写客户名称并至少添加一个产品' }, { status: 400 })
  }

  const getProduct = db.prepare('SELECT * FROM products WHERE id = ?')

  let totalCost = 0
  let totalQuoted = 0
  const resultItems: {
    product_id: number; product_name: string; unit: string; quantity: number;
    factory_price: number; quoted_price: number; guidance_price: number;
    subtotal_cost: number; subtotal_quoted: number; margin: number; status: string;
  }[] = []

  for (const item of items) {
    const product = getProduct.get(item.product_id) as {
      id: number; name: string; specification: string; unit: string; factory_price: number
    } | undefined

    if (!product) {
      return NextResponse.json({ error: `产品ID ${item.product_id} 不存在` }, { status: 400 })
    }

    const factoryPrice = product.factory_price
    const quotedPrice = item.quoted_price
    const quantity = item.quantity
    const guidancePrice = Math.round((factoryPrice / (1 - MIN_MARGIN)) * 100) / 100
    const margin = quotedPrice > 0 ? ((quotedPrice - factoryPrice) / quotedPrice) * 100 : 0
    const itemCost = factoryPrice * quantity
    const itemQuoted = quotedPrice * quantity

    totalCost += itemCost
    totalQuoted += itemQuoted

    resultItems.push({
      product_id: product.id,
      product_name: `${product.name} ${product.specification}`.trim(),
      unit: product.unit,
      quantity,
      factory_price: factoryPrice,
      quoted_price: quotedPrice,
      guidance_price: guidancePrice,
      subtotal_cost: Math.round(itemCost * 100) / 100,
      subtotal_quoted: Math.round(itemQuoted * 100) / 100,
      margin: Math.round(margin * 100) / 100,
      status: margin >= MIN_MARGIN * 100 ? 'pass' : 'fail',
    })
  }

  const overallMargin = totalQuoted > 0
    ? Math.round(((totalQuoted - totalCost) / totalQuoted) * 10000) / 100
    : 0
  const status = overallMargin >= MIN_MARGIN * 100 ? 'pass' : 'fail'

  // Save to database
  const insertQuote = db.prepare(
    'INSERT INTO quotes (customer_name, total_cost, total_quoted, overall_margin, status) VALUES (?, ?, ?, ?, ?)'
  )
  const insertItem = db.prepare(
    'INSERT INTO quote_items (quote_id, product_id, product_name, quantity, factory_price, quoted_price, guidance_price, margin) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
  )

  const saveQuote = db.transaction(() => {
    const result = insertQuote.run(
      customer_name,
      Math.round(totalCost * 100) / 100,
      Math.round(totalQuoted * 100) / 100,
      overallMargin,
      status
    )
    const quoteId = result.lastInsertRowid

    for (const item of resultItems) {
      insertItem.run(
        quoteId,
        item.product_id,
        item.product_name,
        item.quantity,
        item.factory_price,
        item.quoted_price,
        item.guidance_price,
        item.margin
      )
    }

    return quoteId
  })

  const quoteId = saveQuote()

  return NextResponse.json({
    id: quoteId,
    customer_name,
    items: resultItems,
    total_cost: Math.round(totalCost * 100) / 100,
    total_quoted: Math.round(totalQuoted * 100) / 100,
    overall_margin: overallMargin,
    status,
  })
}
