'use client'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { BorrowRequest, LendableItem } from '@/lib/supabase/types'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import { Plus, Check, X } from 'lucide-react'

type LendableWithProfile = LendableItem & {
  profiles?: { full_name: string | null }
}

export default function BorrowPanel({ tripId, userId }: { tripId: string; userId: string }) {
  const supabase = createClient()
  const [myRequests, setMyRequests] = useState<BorrowRequest[]>([])
  const [incomingRequests, setIncomingRequests] = useState<BorrowRequest[]>([])
  const [lendableItems, setLendableItems] = useState<LendableWithProfile[]>([])
  const [myLendable, setMyLendable] = useState<LendableItem[]>([])
  const [newLendItem, setNewLendItem] = useState('')
  const [newRequestItem, setNewRequestItem] = useState('')
  const [activeTab, setActiveTab] = useState<'request' | 'lend'>('request')

  useEffect(() => { fetchAll() }, [tripId, userId])

  async function fetchAll() {
    const [{ data: req }, { data: inc }, { data: lend }, { data: myLend }] = await Promise.all([
      supabase.from('borrow_requests').select('*').eq('requester_id', userId).eq('trip_id', tripId),
      supabase.from('borrow_requests').select('*').eq('lender_id', userId),
      supabase.from('lendable_items').select('*, profiles(full_name)').eq('is_available', true).neq('user_id', userId),
      supabase.from('lendable_items').select('*').eq('user_id', userId),
    ])
    setMyRequests((req || []) as BorrowRequest[])
    setIncomingRequests((inc || []) as BorrowRequest[])
    setLendableItems((lend || []) as LendableWithProfile[])
    setMyLendable((myLend || []) as LendableItem[])
  }

  async function addLendableItem(e: React.FormEvent) {
    e.preventDefault()
    if (!newLendItem.trim()) return
    await supabase.from('lendable_items').insert({ user_id: userId, name: newLendItem.trim(), is_available: true, category: 'Other', notes: null } as any)
    setNewLendItem('')
    fetchAll()
  }

  async function requestBorrow(lenderId: string, itemName: string) {
    await supabase.from('borrow_requests').insert({
      item_name: itemName, requester_id: userId,
      lender_id: lenderId, trip_id: tripId, status: 'pending', message: null, packing_item_id: null
    } as any)
    fetchAll()
  }

  async function respondRequest(id: string, status: 'accepted' | 'declined') {
    await supabase.from('borrow_requests').update({ status } as any).eq('id', id)
    fetchAll()
  }

  async function quickRequest(e: React.FormEvent) {
    e.preventDefault()
    if (!newRequestItem.trim()) return
    await supabase.from('borrow_requests').insert({
      item_name: newRequestItem.trim(), requester_id: userId, trip_id: tripId,
      status: 'pending', message: null, lender_id: null, packing_item_id: null
    } as any)
    setNewRequestItem('')
    fetchAll()
  }

  const statusColor: Record<string, string> = {
    pending: 'text-yellow-600 bg-yellow-50',
    accepted: 'text-green-600 bg-green-50',
    declined: 'text-red-600 bg-red-50',
    returned: 'text-gray-600 bg-gray-50'
  }

  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-4 space-y-4">
      <div className="flex items-center gap-2 text-sm font-semibold text-gray-700">
        <span>🤝</span> Borrow & Lend
      </div>

      <div className="flex gap-1 bg-gray-100 p-1 rounded-xl">
        {(['request', 'lend'] as const).map(tab => (
          <button key={tab} onClick={() => setActiveTab(tab)}
            className={`flex-1 text-sm py-1.5 rounded-lg font-medium transition-colors ${activeTab === tab ? 'bg-white text-gray-800 shadow-sm' : 'text-gray-500'}`}>
            {tab === 'request' ? 'Borrow' : 'Lend'}
          </button>
        ))}
      </div>

      {activeTab === 'request' && (
        <div className="space-y-3">
          <form onSubmit={quickRequest} className="flex gap-2">
            <Input placeholder="Item you need to borrow..." value={newRequestItem} onChange={e => setNewRequestItem(e.target.value)} className="flex-1" />
            <Button type="submit" size="sm"><Plus className="w-4 h-4" /></Button>
          </form>

          {lendableItems.length > 0 && (
            <div>
              <p className="text-xs text-gray-500 font-medium mb-2">Available from others</p>
              <ul className="space-y-1.5">
                {lendableItems.map(item => (
                  <li key={item.id} className="flex items-center justify-between text-sm">
                    <span className="text-gray-700">{item.name} <span className="text-gray-400">by {item.profiles?.full_name || 'someone'}</span></span>
                    <Button size="sm" variant="ghost" onClick={() => requestBorrow(item.user_id, item.name)}>Request</Button>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {myRequests.length > 0 && (
            <div>
              <p className="text-xs text-gray-500 font-medium mb-2">My requests</p>
              <ul className="space-y-1.5">
                {myRequests.map(r => (
                  <li key={r.id} className="flex items-center justify-between text-sm">
                    <span>{r.item_name}</span>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusColor[r.status]}`}>{r.status}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {activeTab === 'lend' && (
        <div className="space-y-3">
          <form onSubmit={addLendableItem} className="flex gap-2">
            <Input placeholder="Item you can lend..." value={newLendItem} onChange={e => setNewLendItem(e.target.value)} className="flex-1" />
            <Button type="submit" size="sm"><Plus className="w-4 h-4" /></Button>
          </form>

          {myLendable.length > 0 && (
            <ul className="space-y-1.5">
              {myLendable.map(item => (
                <li key={item.id} className="text-sm text-gray-700 flex items-center gap-1.5">
                  <span className="text-green-500">✓</span> {item.name}
                </li>
              ))}
            </ul>
          )}

          {incomingRequests.filter(r => r.status === 'pending').length > 0 && (
            <div>
              <p className="text-xs text-gray-500 font-medium mb-2">Incoming requests</p>
              <ul className="space-y-2">
                {incomingRequests.filter(r => r.status === 'pending').map(r => (
                  <li key={r.id} className="flex items-center justify-between text-sm bg-gray-50 rounded-lg px-3 py-2">
                    <span>{r.item_name}</span>
                    <div className="flex gap-1">
                      <Button size="sm" onClick={() => respondRequest(r.id, 'accepted')} className="!py-1 !px-2"><Check className="w-3 h-3" /></Button>
                      <Button size="sm" variant="danger" onClick={() => respondRequest(r.id, 'declined')} className="!py-1 !px-2"><X className="w-3 h-3" /></Button>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
