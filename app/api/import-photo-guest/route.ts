import { NextRequest, NextResponse } from 'next/server'

const VALID_CATEGORIES = [
  'Clothing', 'Toiletries', 'Electronics', 'Documents', 'Medications',
  'Entertainment', 'Accessories', 'Sports & Outdoors', 'Food & Snacks', 'Other'
]

// Hebrew → English dictionary for common packing items
const HE_EN: Record<string, string> = {
  'כובע': 'Hat', 'קרם הגנה': 'Sunscreen', 'בגד ים': 'Swimwear',
  'מגבת': 'Towel', 'מגבות': 'Towels', 'כפכפים': 'Flip flops',
  'סנדלים': 'Sandals', 'סנדלי שורש': 'Sandals', 'שקפקפים': 'Snorkel goggles',
  'נעלי הליכה': 'Hiking boots', 'נעלי הליכה במים': 'Water shoes',
  'נעליים סגורות': 'Closed-toe shoes', 'נעליים': 'Shoes',
  'מטען': 'Phone charger', 'טלפון': 'Phone', 'טלפון + מטען': 'Phone + charger',
  'משקפי שמש': 'Sunglasses', 'מגבת ים': 'Beach towel',
  'תיק קטן': 'Small backpack', 'תיק': 'Backpack',
  'ארוחת בוקר': 'Breakfast', 'ארוחת צהריים': 'Lunch',
  'מים': 'Water bottle', '3 ליטר מים': 'Water 3L',
  'בגדים להחלפה': 'Change of clothes', 'עליונית לערב': 'Light jacket',
  'עליונית': 'Light jacket', 'מכנסיים ארוכים': 'Long pants',
  'חולצה': 'Shirt', 'חולצה עם שרוולים': 'Long-sleeve shirt',
  'אוזניות': 'Headphones', 'ספר': 'Book',
  'משחת שיניים': 'Toothpaste', 'מברשת שיניים': 'Toothbrush',
  'ת"ז': 'ID card', 'דרכון': 'Passport',
  'כרטיס טיסה': 'Flight ticket', 'ביטוח נסיעות': 'Travel insurance',
  'תרופות': 'Medications', 'אינהלר': 'Inhaler', 'אפיפן': 'EpiPen',
  'חגורת הצלה': 'Life jacket', 'שנורקל': 'Snorkel mask',
  'קרם': 'Cream', 'דאודורנט': 'Deodorant',
  'בגדי שינה': 'Pajamas', 'גרביים': 'Socks',
  'תחתונים': 'Underwear', 'ז\'קט': 'Jacket',
}

// Keyword → category mapping (English)
const CATEGORY_MAP: { keywords: string[]; cat: string }[] = [
  { cat: 'Clothing', keywords: ['shirt', 'pants', 'socks', 'underwear', 'shoes', 'boots', 'jacket', 'coat', 'dress', 'shorts', 'hat', 'cap', 'swimwear', 'swimsuit', 'sandals', 'flip flop', 'towel', 'scarf', 'gloves', 'pajamas', 'hoodie', 'jeans', 'clothing', 'clothes', 'outfit', 'wear', 'water shoes'] },
  { cat: 'Toiletries', keywords: ['sunscreen', 'shampoo', 'conditioner', 'soap', 'toothbrush', 'toothpaste', 'deodorant', 'razor', 'lotion', 'cream', 'moisturizer', 'sunblock', 'face wash', 'lip balm'] },
  { cat: 'Electronics', keywords: ['phone', 'charger', 'laptop', 'tablet', 'camera', 'headphones', 'earphones', 'adapter', 'cable', 'battery', 'powerbank', 'portable charger'] },
  { cat: 'Documents', keywords: ['passport', 'id card', 'visa', 'ticket', 'insurance', 'boarding', 'license'] },
  { cat: 'Medications', keywords: ['medication', 'medicine', 'pill', 'inhaler', 'epipen', 'bandage', 'first aid', 'prescription', 'vitamins'] },
  { cat: 'Sports & Outdoors', keywords: ['backpack', 'snorkel', 'mask', 'fins', 'life jacket', 'hiking', 'water bottle', 'goggles', 'sunglasses', 'trekking'] },
  { cat: 'Food & Snacks', keywords: ['breakfast', 'lunch', 'dinner', 'snack', 'food', 'sandwich', 'water', 'drink', 'fruit', 'energy bar'] },
  { cat: 'Entertainment', keywords: ['book', 'headphones', 'earphones', 'game', 'cards', 'music', 'movie'] },
]

function categorize(name: string): string {
  const lower = name.toLowerCase()
  for (const { cat, keywords } of CATEGORY_MAP) {
    if (keywords.some(kw => lower.includes(kw))) return cat
  }
  return 'Other'
}

// Lines to skip: times, dates, very short, bullet-only, Hebrew headers known to be non-items
const SKIP_PATTERNS = [
  /^\d{1,2}:\d{2}/,           // times like 06:30
  /^\d{1,2}\/\d{1,2}/,        // dates
  /^[\d\s.!?•·✓×–-]+$/,       // only symbols/numbers
  /^[א-ת]{1,3}['"]/,          // abbreviations like י"ב
  /^גוש\s*\d/i,               // group headers
  /^יום\s/i,                  // day headers
  /^חובה!?$/i,                // standalone "mandatory"
  /^בשנרקול$/i, /^במסלולים$/i, /^באוטובוס$/i, /^באכסניה$/i, // section headers
]

function shouldSkip(line: string): boolean {
  if (line.length < 3 || line.length > 80) return true
  return SKIP_PATTERNS.some(p => p.test(line))
}

function translateLine(line: string): string {
  // Exact match
  if (HE_EN[line]) return HE_EN[line]
  // Partial match — find longest key that appears in the line
  let best = ''
  for (const key of Object.keys(HE_EN)) {
    if (line.includes(key) && key.length > best.length) best = key
  }
  if (best) return HE_EN[best]
  return line
}

function parseItemsFromText(rawText: string): { name: string; cat: string }[] {
  const seen = new Set<string>()
  const items: { name: string; cat: string }[] = []

  const lines = rawText
    .split(/[\n,]+/)
    .map(l => l.trim().replace(/^[-•·✓×*]+\s*/, ''))
    .filter(l => !shouldSkip(l))

  for (const line of lines) {
    const name = translateLine(line)
    const key = name.toLowerCase()
    if (seen.has(key)) continue
    seen.add(key)
    items.push({ name, cat: categorize(name) })
  }

  return items
}

export async function POST(req: NextRequest) {
  const visionKey = process.env.GOOGLE_CLOUD_VISION_KEY
  if (!visionKey || visionKey === 'your_google_vision_api_key') {
    return NextResponse.json({ error: 'Google Vision API key not configured' }, { status: 503 })
  }

  let base64: string
  let mediaType: string

  const contentType = req.headers.get('content-type') || ''
  if (contentType.includes('multipart/form-data')) {
    const formData = await req.formData()
    const image = formData.get('image') as File | null
    if (!image) return NextResponse.json({ error: 'No image provided' }, { status: 400 })
    const bytes = await image.arrayBuffer()
    base64 = Buffer.from(bytes).toString('base64')
    mediaType = image.type || 'image/jpeg'
  } else {
    const body = await req.json()
    base64 = body.base64
    mediaType = body.mediaType || 'image/jpeg'
    if (!base64) return NextResponse.json({ error: 'No image data' }, { status: 400 })
  }

  // Call Google Cloud Vision
  const visionRes = await fetch(
    `https://vision.googleapis.com/v1/images:annotate?key=${visionKey}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        requests: [{
          image: { content: base64 },
          features: [{ type: 'DOCUMENT_TEXT_DETECTION' }],
          imageContext: { languageHints: ['he', 'en', 'iw'] },
        }]
      })
    }
  )

  if (!visionRes.ok) {
    const err = await visionRes.json().catch(() => ({}))
    return NextResponse.json({ error: err?.error?.message || 'Vision API error' }, { status: 500 })
  }

  const visionData = await visionRes.json()
  const rawText: string = visionData?.responses?.[0]?.fullTextAnnotation?.text || ''

  if (!rawText.trim()) {
    return NextResponse.json({ items: [] })
  }

  const items = parseItemsFromText(rawText)
    .filter(i => VALID_CATEGORIES.includes(i.cat) || (i.cat = 'Other'))
    .slice(0, 30) // cap at 30 items

  return NextResponse.json({ items })
}
