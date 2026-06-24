import { NextRequest, NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'
import { createClient } from '@/lib/supabase/server'

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

export async function POST(req: NextRequest) {
  const formData = await req.formData()
  const image = formData.get('image') as File
  const tripId = formData.get('tripId') as string
  const userId = formData.get('userId') as string

  if (!image || !tripId || !userId) {
    return NextResponse.json({ error: 'Missing fields' }, { status: 400 })
  }

  const bytes = await image.arrayBuffer()
  const base64 = Buffer.from(bytes).toString('base64')
  const mediaType = image.type as 'image/jpeg' | 'image/png' | 'image/gif' | 'image/webp'

  const message = await anthropic.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 1024,
    messages: [{
      role: 'user',
      content: [
        { type: 'image', source: { type: 'base64', media_type: mediaType, data: base64 } },
        { type: 'text', text: `Extract all packing list items from this image. Return ONLY a JSON array of objects with "name" and "category" fields. Category must be one of: Clothing, Toiletries, Electronics, Documents, Medications, Entertainment, Accessories, Sports & Outdoors, Baby & Kids, Food & Snacks, Other. Example: [{"name":"Passport","category":"Documents"},{"name":"T-shirt","category":"Clothing"}]` }
      ]
    }]
  })

  const content = message.content[0]
  if (content.type !== 'text') return NextResponse.json({ error: 'No text response' }, { status: 500 })

  let items: { name: string; category: string }[] = []
  try {
    const match = content.text.match(/\[[\s\S]*\]/)
    if (match) items = JSON.parse(match[0])
  } catch {
    return NextResponse.json({ error: 'Failed to parse items' }, { status: 500 })
  }

  const supabase = await createClient()
  const rows = items.map(item => ({
    trip_id: tripId, user_id: userId,
    name: item.name, category: item.category || 'Other',
    source: 'image', is_packed: false, is_shared: false,
    is_borrowed: false, quantity: 1, borrowed_from: null, notes: null
  }))

  const { error } = await supabase.from('packing_items').insert(rows as any)
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  return NextResponse.json({ items, count: items.length })
}
