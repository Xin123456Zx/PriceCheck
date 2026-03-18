import { NextResponse } from 'next/server'
import db from '@/lib/db'

export async function GET(_request: Request, { params }: { params: { id: string } }) {
  const quote = db.prepare('SELECT * FROM quotes WHERE id = ?').get(params.id)

  if (!quote) {
    return NextResponse.json({ error: '报价记录不存在' }, { status: 404 })
  }

  const items = db.prepare('SELECT * FROM quote_items WHERE quote_id = ?').all(params.id)

  return NextResponse.json({ ...quote as object, items })
}
