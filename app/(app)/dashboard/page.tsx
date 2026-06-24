import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { formatDate, getDaysUntilTrip } from '@/lib/utils'
import { Plus, MapPin, Calendar, Users, User } from 'lucide-react'
import { Card } from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import type { Trip } from '@/lib/supabase/types'

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: ownedTrips } = await supabase
    .from('trips')
    .select('*')
    .eq('owner_id', user!.id)
    .order('start_date', { ascending: true })

  const { data: memberTrips } = await supabase
    .from('trip_members')
    .select('trips(*)')
    .eq('user_id', user!.id)

  const allTrips: Trip[] = [
    ...((ownedTrips as Trip[]) || []),
    ...((memberTrips?.map((m: any) => m.trips).filter(Boolean) as Trip[]) || [])
  ]

  const upcoming = allTrips.filter(t => new Date(t.end_date) >= new Date())
  const past = allTrips.filter(t => new Date(t.end_date) < new Date())

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">My Trips</h1>
          <p className="text-gray-500 text-sm mt-0.5">Plan, pack, and travel smarter</p>
        </div>
        <Link href="/trips/new">
          <Button size="md">
            <Plus className="w-4 h-4 mr-1.5" /> New Trip
          </Button>
        </Link>
      </div>

      {upcoming.length === 0 && past.length === 0 && (
        <Card className="p-12 text-center">
          <div className="text-4xl mb-3">✈️</div>
          <h2 className="text-lg font-semibold text-gray-800">No trips yet</h2>
          <p className="text-gray-500 text-sm mt-1 mb-4">Create your first trip to get started</p>
          <Link href="/trips/new">
            <Button>Create a trip</Button>
          </Link>
        </Card>
      )}

      {upcoming.length > 0 && (
        <section>
          <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">Upcoming</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {upcoming.map(trip => <TripCard key={trip.id} trip={trip} />)}
          </div>
        </section>
      )}

      {past.length > 0 && (
        <section>
          <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">Past Trips</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {past.map(trip => <TripCard key={trip.id} trip={trip} past />)}
          </div>
        </section>
      )}
    </div>
  )
}

function TripCard({ trip, past = false }: { trip: Trip; past?: boolean }) {
  const daysUntil = getDaysUntilTrip(trip.start_date)
  return (
    <Link href={`/trips/${trip.id}`}>
      <Card className={`p-4 hover:shadow-md transition-shadow cursor-pointer ${past ? 'opacity-60' : ''}`}>
        <div className="flex items-start justify-between mb-2">
          <h3 className="font-semibold text-gray-900">{trip.name}</h3>
          <span className={`text-xs px-2 py-0.5 rounded-full font-medium flex items-center gap-0.5 ${trip.type === 'group' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'}`}>
            {trip.type === 'group' ? <><Users className="w-3 h-3" />Group</> : <><User className="w-3 h-3" />Solo</>}
          </span>
        </div>
        <div className="flex items-center gap-1 text-sm text-gray-500 mb-1">
          <MapPin className="w-3.5 h-3.5" /> {trip.destination}
        </div>
        <div className="flex items-center gap-1 text-sm text-gray-500">
          <Calendar className="w-3.5 h-3.5" /> {formatDate(trip.start_date)} – {formatDate(trip.end_date)}
        </div>
        {!past && daysUntil > 0 && (
          <div className="mt-2 text-xs font-medium text-blue-600 bg-blue-50 inline-block px-2 py-0.5 rounded-full">
            {daysUntil === 1 ? 'Tomorrow!' : `${daysUntil} days away`}
          </div>
        )}
      </Card>
    </Link>
  )
}
