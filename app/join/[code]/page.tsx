import { createClient } from '@/lib/supabase/server'
import { redirect, notFound } from 'next/navigation'
import type { Trip } from '@/lib/supabase/types'

export default async function JoinTripPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect(`/auth/login?redirect=/join/${code}`)

  const { data } = await supabase.from('trips').select('*').eq('invite_code', code).single()
  if (!data) notFound()
  const trip = data as Trip

  const { data: existing } = await supabase
    .from('trip_members').select('id')
    .eq('trip_id', trip.id).eq('user_id', user.id).single()

  if (!existing) {
    await supabase.from('trip_members').insert({ trip_id: trip.id, user_id: user.id, role: 'member' } as any)
  }

  redirect(`/trips/${trip.id}`)
}
