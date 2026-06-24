import { NextRequest, NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

export async function POST(req: NextRequest) {
  const { destination, startDate, endDate, tripType, currentItems } = await req.json()

  const nights = startDate && endDate
    ? Math.ceil((new Date(endDate).getTime() - new Date(startDate).getTime()) / (1000 * 60 * 60 * 24))
    : 7

  const message = await anthropic.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 1024,
    messages: [{
      role: 'user',
      content: `You are a smart travel packing assistant. Suggest essential packing items for a ${tripType} trip to ${destination} for ${nights} nights (${startDate} to ${endDate}).

Already packed: ${currentItems.length > 0 ? currentItems.join(', ') : 'nothing yet'}

Return ONLY a JSON array of NEW items not already in the list (max 15 suggestions). Each item: {"name": string, "category": string}. Category must be one of: Clothing, Toiletries, Electronics, Documents, Medications, Entertainment, Accessories, Sports & Outdoors, Baby & Kids, Food & Snacks, Other.

Consider the destination's climate, culture, and typical activities. Be practical and specific.`
    }]
  })

  const content = message.content[0]
  if (content.type !== 'text') return NextResponse.json({ error: 'No text' }, { status: 500 })

  let items: { name: string; category: string }[] = []
  try {
    const match = content.text.match(/\[[\s\S]*\]/)
    if (match) items = JSON.parse(match[0])
  } catch {
    return NextResponse.json({ error: 'Parse error' }, { status: 500 })
  }

  return NextResponse.json({ items })
}
