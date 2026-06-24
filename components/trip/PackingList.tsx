'use client'
import { useEffect, useState, useRef } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { PackingItem, Trip } from '@/lib/supabase/types'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import { Plus, Check, Trash2, Share2, Camera, Wand2, ChevronDown, ChevronUp } from 'lucide-react'
import { ITEM_CATEGORIES, cn } from '@/lib/utils'

export default function PackingList({ trip, userId }: { trip: Trip; userId: string }) {
  const supabase = createClient()
  const [items, setItems] = useState<PackingItem[]>([])
  const [newItemName, setNewItemName] = useState('')
  const [newItemCategory, setNewItemCategory] = useState('Other')
  const [showAddForm, setShowAddForm] = useState(false)
  const [loading, setLoading] = useState(false)
  const [imageLoading, setImageLoading] = useState(false)
  const [recsLoading, setRecsLoading] = useState(false)
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set())
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    fetchItems()
    const channel = supabase
      .channel(`trip-${trip.id}`)
      .on('postgres_changes', {
        event: '*', schema: 'public', table: 'packing_items', filter: `trip_id=eq.${trip.id}`
      }, () => fetchItems())
      .subscribe()
    return () => { supabase.removeChannel(channel) }
  }, [trip.id])

  async function fetchItems() {
    const { data } = await supabase.from('packing_items').select('*').eq('trip_id', trip.id).order('created_at')
    if (data) setItems(data as PackingItem[])
  }

  async function addItem(e: React.FormEvent) {
    e.preventDefault()
    if (!newItemName.trim()) return
    setLoading(true)
    await supabase.from('packing_items').insert({
      trip_id: trip.id, user_id: userId, name: newItemName.trim(),
      category: newItemCategory, source: 'manual' as const,
      is_packed: false, is_shared: false, is_borrowed: false, quantity: 1,
      borrowed_from: null, notes: null
    } as any)
    setNewItemName('')
    setLoading(false)
    setShowAddForm(false)
  }

  async function togglePacked(item: PackingItem) {
    await supabase.from('packing_items').update({ is_packed: !item.is_packed } as any).eq('id', item.id)
  }

  async function toggleShared(item: PackingItem) {
    await supabase.from('packing_items').update({ is_shared: !item.is_shared } as any).eq('id', item.id)
  }

  async function deleteItem(id: string) {
    await supabase.from('packing_items').delete().eq('id', id)
  }

  async function importFromImage(file: File) {
    setImageLoading(true)
    const formData = new FormData()
    formData.append('image', file)
    formData.append('tripId', trip.id)
    formData.append('userId', userId)
    try {
      const res = await fetch('/api/import-list', { method: 'POST', body: formData })
      if (res.ok) await fetchItems()
    } catch {}
    setImageLoading(false)
  }

  async function getRecommendations() {
    setRecsLoading(true)
    try {
      const res = await fetch('/api/recommendations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ destination: trip.destination, startDate: trip.start_date, endDate: trip.end_date, tripType: trip.type, currentItems: items.map(i => i.name) })
      })
      const data = await res.json()
      if (data.items) {
        for (const item of data.items) {
          await supabase.from('packing_items').insert({
            trip_id: trip.id, user_id: userId, name: item.name,
            category: item.category || 'Other', source: 'recommendation' as const,
            is_packed: false, is_shared: false, is_borrowed: false, quantity: 1,
            borrowed_from: null, notes: null
          } as any)
        }
        await fetchItems()
      }
    } catch {}
    setRecsLoading(false)
  }

  const grouped = ITEM_CATEGORIES.reduce<Record<string, PackingItem[]>>((acc, cat) => {
    const catItems = items.filter(i => i.category === cat)
    if (catItems.length > 0) acc[cat] = catItems
    return acc
  }, {})
  const uncategorized = items.filter(i => !ITEM_CATEGORIES.includes(i.category))
  if (uncategorized.length > 0) grouped['Other'] = [...(grouped['Other'] || []), ...uncategorized]

  const myItems = items.filter(i => i.user_id === userId)
  const packedCount = myItems.filter(i => i.is_packed).length

  const duplicates = trip.type === 'group'
    ? Object.entries(
        items.reduce<Record<string, number>>((acc, i) => {
          acc[i.name.toLowerCase()] = (acc[i.name.toLowerCase()] || 0) + 1
          return acc
        }, {})
      ).filter(([, count]) => count > 1).map(([name]) => name)
    : []

  function toggleCategory(cat: string) {
    setExpandedCategories(prev => {
      const next = new Set(prev)
      next.has(cat) ? next.delete(cat) : next.add(cat)
      return next
    })
  }

  return (
    <div className="space-y-4">
      <div>
        <div className="flex justify-between text-sm text-gray-500 mb-1">
          <span>My packing progress</span>
          <span>{packedCount}/{myItems.length} items</span>
        </div>
        <div className="w-full bg-gray-100 rounded-full h-2">
          <div
            className="bg-blue-500 h-2 rounded-full transition-all"
            style={{ width: myItems.length ? `${(packedCount / myItems.length) * 100}%` : '0%' }}
          />
        </div>
      </div>

      {duplicates.length > 0 && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-3 text-sm text-yellow-800">
          <p className="font-medium mb-1">Duplicate items in this group:</p>
          <p>{duplicates.join(', ')} — consider marking as shared to avoid duplicates</p>
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        <Button size="sm" onClick={() => setShowAddForm(!showAddForm)}>
          <Plus className="w-4 h-4 mr-1" /> Add item
        </Button>
        <Button size="sm" variant="secondary" onClick={() => fileInputRef.current?.click()} loading={imageLoading}>
          <Camera className="w-4 h-4 mr-1" /> Import from photo
        </Button>
        <Button size="sm" variant="secondary" onClick={getRecommendations} loading={recsLoading}>
          <Wand2 className="w-4 h-4 mr-1" /> Get recommendations
        </Button>
        <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={e => e.target.files?.[0] && importFromImage(e.target.files[0])} />
      </div>

      {showAddForm && (
        <form onSubmit={addItem} className="bg-white border border-gray-200 rounded-xl p-4 flex flex-col gap-3">
          <Input placeholder="Item name..." value={newItemName} onChange={e => setNewItemName(e.target.value)} autoFocus required />
          <select
            className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={newItemCategory}
            onChange={e => setNewItemCategory(e.target.value)}
          >
            {ITEM_CATEGORIES.map(c => <option key={c}>{c}</option>)}
          </select>
          <div className="flex gap-2">
            <Button type="submit" size="sm" loading={loading}>Add</Button>
            <Button type="button" size="sm" variant="ghost" onClick={() => setShowAddForm(false)}>Cancel</Button>
          </div>
        </form>
      )}

      {Object.entries(grouped).map(([category, catItems]) => {
        const isExpanded = expandedCategories.has(category)
        const packed = catItems.filter(i => i.is_packed).length
        return (
          <div key={category} className="bg-white rounded-xl border border-gray-100 overflow-hidden">
            <button
              onClick={() => toggleCategory(category)}
              className="w-full flex items-center justify-between px-4 py-3 text-left hover:bg-gray-50 transition-colors"
            >
              <div className="flex items-center gap-2">
                <span className="font-medium text-gray-700 text-sm">{category}</span>
                <span className="text-xs text-gray-400">{packed}/{catItems.length}</span>
              </div>
              {isExpanded ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
            </button>
            {isExpanded && (
              <ul className="divide-y divide-gray-50">
                {catItems.map(item => (
                  <li key={item.id} className={cn('flex items-center gap-3 px-4 py-2.5 group', item.is_packed && 'bg-gray-50')}>
                    <button onClick={() => togglePacked(item)}
                      className={cn('w-5 h-5 rounded-full border-2 flex-shrink-0 flex items-center justify-center transition-colors',
                        item.is_packed ? 'bg-green-500 border-green-500' : 'border-gray-300 hover:border-blue-400')}>
                      {item.is_packed && <Check className="w-3 h-3 text-white" />}
                    </button>
                    <span className={cn('flex-1 text-sm', item.is_packed && 'line-through text-gray-400')}>
                      {item.name}
                      {item.source === 'recommendation' && <span className="ml-1.5 text-xs text-purple-500 bg-purple-50 px-1.5 py-0.5 rounded-full">suggested</span>}
                      {item.is_shared && <span className="ml-1.5 text-xs text-blue-500 bg-blue-50 px-1.5 py-0.5 rounded-full">shared</span>}
                      {item.is_borrowed && <span className="ml-1.5 text-xs text-orange-500 bg-orange-50 px-1.5 py-0.5 rounded-full">borrowed</span>}
                    </span>
                    {trip.type === 'group' && item.user_id === userId && (
                      <button onClick={() => toggleShared(item)}
                        title={item.is_shared ? 'Unshare' : 'Mark as shared for group'}
                        className={cn('opacity-0 group-hover:opacity-100 transition-opacity', item.is_shared ? 'text-blue-500' : 'text-gray-300 hover:text-blue-400')}>
                        <Share2 className="w-4 h-4" />
                      </button>
                    )}
                    {item.user_id === userId && (
                      <button onClick={() => deleteItem(item.id)}
                        className="opacity-0 group-hover:opacity-100 text-gray-300 hover:text-red-400 transition-all">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
        )
      })}

      {items.length === 0 && (
        <div className="text-center py-10 text-gray-400">
          <p className="text-4xl mb-2">🧳</p>
          <p className="text-sm">No items yet. Add items manually, import from a photo, or get AI recommendations.</p>
        </div>
      )}
    </div>
  )
}
