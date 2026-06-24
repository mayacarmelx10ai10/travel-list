import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import { formatDate } from '@/lib/utils'
import { MapPin, Calendar, Globe, User, Users } from 'lucide-react'
import PackingList from '@/components/trip/PackingList'
import TripRoom from '@/components/trip/TripRoom'
import BorrowPanel from '@/components/trip/BorrowPanel'
import WeatherAlerts from '@/components/trip/WeatherAlerts'
import type { Trip } from '@/lib/supabase/types'

export default async function TripPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data } = await supabase.from('trips').select('*').eq('id', id).single()
  if (!data) notFound()
  const trip = data as Trip

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-2xl border border-gray-100 p-5">
        <div className="flex items-start justify-between flex-wrap gap-2">
          <div>
            <h1 className="text-xl font-bold text-gray-900">{trip.name}</h1>
            <div className="flex flex-wrap gap-3 mt-2 text-sm text-gray-500">
              <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" />{trip.destination}</span>
              {trip.destination_country && <span className="flex items-center gap-1"><Globe className="w-3.5 h-3.5" />{trip.destination_country}</span>}
              <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" />{formatDate(trip.start_date)} – {formatDate(trip.end_date)}</span>
            </div>
          </div>
          <span className={`text-xs px-2.5 py-1 rounded-full font-medium flex items-center gap-1 ${trip.type === 'group' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'}`}>
            {trip.type === 'group' ? <><Users className="w-3 h-3" /> Group</> : <><User className="w-3 h-3" /> Solo</>}
          </span>
        </div>
      </div>

      <WeatherAlerts destination={trip.destination} startDate={trip.start_date} endDate={trip.end_date} />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2">
          <PackingList trip={trip} userId={user!.id} />
        </div>
        <div className="space-y-4">
          {trip.type === 'group' && (
            <TripRoom tripId={trip.id} inviteCode={trip.invite_code} />
          )}
          <BorrowPanel tripId={trip.id} userId={user!.id} />
        </div>
      </div>
    </div>
  )
}
