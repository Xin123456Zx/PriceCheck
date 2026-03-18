import { NextResponse } from 'next/server'
import db from '@/lib/db'

export async function GET() {
  const quotes = db.prepare(
    'SELECT * FROM quotes ORDER BY created_at DESC'
  ).all()

  return NextResponse.json(quotes)
}

export async function DELETE(request: Request) {
  const { searchParams } = new URL(request.url)
  const id = searchParams.get('id')

  if (!id) {
    return NextResponse.json({ error: '缺少报价ID' }, { status: 400 })
  }

  db.prepare('DELETE FROM quote_items WHERE quote_id = ?').run(id)
  db.prepare('DELETE FROM quotes WHERE id = ?').run(id)

  return NextResponse.json({ success: true })
}
