'use client'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { Database } from '@/lib/supabase/types'
import { Users, Copy, Check, UserPlus } from 'lucide-react'
import Button from '@/components/ui/Button'

type Member = {
  user_id: string
  role: string
  profiles: { full_name: string | null; avatar_url: string | null } | null
}

export default function TripRoom({ tripId, inviteCode }: { tripId: string; inviteCode: string }) {
  const supabase = createClient()
  const [members, setMembers] = useState<Member[]>([])
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    fetchMembers()
    const channel = supabase
      .channel(`room-${tripId}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'trip_members', filter: `trip_id=eq.${tripId}` }, fetchMembers)
      .subscribe()
    return () => { supabase.removeChannel(channel) }
  }, [tripId])

  async function fetchMembers() {
    const { data } = await supabase
      .from('trip_members')
      .select('user_id, role, profiles(full_name, avatar_url)')
      .eq('trip_id', tripId)
    if (data) setMembers(data as unknown as Member[])
  }

  function copyInviteLink() {
    const url = `${window.location.origin}/join/${inviteCode}`
    navigator.clipboard.writeText(url)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-4 space-y-4">
      <div className="flex items-center gap-2 text-sm font-semibold text-gray-700">
        <Users className="w-4 h-4" /> Trip Room ({members.length} member{members.length !== 1 ? 's' : ''})
      </div>

      <ul className="space-y-2">
        {members.map(m => (
          <li key={m.user_id} className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-full bg-blue-100 flex items-center justify-center text-xs font-bold text-blue-600">
              {m.profiles?.full_name?.[0]?.toUpperCase() || '?'}
            </div>
            <span className="text-sm text-gray-700">{m.profiles?.full_name || 'Unknown'}</span>
            {m.role === 'owner' && <span className="text-xs bg-yellow-100 text-yellow-700 px-1.5 py-0.5 rounded-full">owner</span>}
          </li>
        ))}
      </ul>

      <Button size="sm" variant="secondary" onClick={copyInviteLink} className="w-full">
        {copied ? <><Check className="w-4 h-4 mr-1.5" /> Copied!</> : <><UserPlus className="w-4 h-4 mr-1.5" /> Copy invite link</>}
      </Button>
    </div>
  )
}
