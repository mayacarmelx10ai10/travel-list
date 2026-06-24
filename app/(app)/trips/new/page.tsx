'use client'
import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import { Card, CardBody } from '@/components/ui/Card'
import { Users, User, Globe, MapPin } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { Trip } from '@/lib/supabase/types'

export default function NewTripPage() {
  const [name, setName] = useState('')
  const [destination, setDestination] = useState('')
  const [destinationCountry, setDestinationCountry] = useState('')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [type, setType] = useState<'individual' | 'group'>('individual')
  const [isAbroad, setIsAbroad] = useState(false)
  const [isPublic, setIsPublic] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const { data, error: err } = await supabase.from('trips').insert({
      name, destination,
      destination_country: destinationCountry || null,
      start_date: startDate, end_date: endDate,
      type, is_public: isPublic, owner_id: user.id,
    } as any).select().single()

    if (err) { setError(err.message); setLoading(false); return }
    const trip = data as Trip

    await supabase.from('trip_members').insert({ trip_id: trip.id, user_id: user.id, role: 'owner' } as any)
    router.push(`/trips/${trip.id}`)
  }

  return (
    <div className="max-w-lg mx-auto">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Create a new trip</h1>
      <Card>
        <CardBody>
          <form onSubmit={handleCreate} className="flex flex-col gap-5">
            <Input label="Trip name" id="name" placeholder="Summer in Barcelona" value={name} onChange={e => setName(e.target.value)} required />

            <div>
              <label className="text-sm font-medium text-gray-700 mb-2 block">Trip type</label>
              <div className="grid grid-cols-2 gap-3">
                {(['individual', 'group'] as const).map(t => (
                  <button key={t} type="button" onClick={() => setType(t)}
                    className={cn('flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all',
                      type === t ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-gray-300')}>
                    {t === 'individual' ? <User className="w-5 h-5 text-blue-600" /> : <Users className="w-5 h-5 text-purple-600" />}
                    <span className="text-sm font-medium capitalize">{t}</span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700 mb-2 block">Location type</label>
              <div className="grid grid-cols-2 gap-3">
                <button type="button" onClick={() => setIsAbroad(false)}
                  className={cn('flex items-center gap-2 p-3 rounded-xl border-2 text-sm font-medium transition-all',
                    !isAbroad ? 'border-blue-500 bg-blue-50 text-blue-700' : 'border-gray-200 hover:border-gray-300 text-gray-600')}>
                  <MapPin className="w-4 h-4" /> Local
                </button>
                <button type="button" onClick={() => setIsAbroad(true)}
                  className={cn('flex items-center gap-2 p-3 rounded-xl border-2 text-sm font-medium transition-all',
                    isAbroad ? 'border-blue-500 bg-blue-50 text-blue-700' : 'border-gray-200 hover:border-gray-300 text-gray-600')}>
                  <Globe className="w-4 h-4" /> Abroad
                </button>
              </div>
            </div>

            <Input label={isAbroad ? 'Destination city' : 'Destination'} id="destination"
              placeholder={isAbroad ? 'Barcelona' : 'Miami Beach'}
              value={destination} onChange={e => setDestination(e.target.value)} required />

            {isAbroad && (
              <Input label="Country" id="country" placeholder="Spain"
                value={destinationCountry} onChange={e => setDestinationCountry(e.target.value)} required />
            )}

            <div className="grid grid-cols-2 gap-3">
              <Input label="Start date" id="start" type="date" value={startDate} onChange={e => setStartDate(e.target.value)} required />
              <Input label="End date" id="end" type="date" value={endDate} onChange={e => setEndDate(e.target.value)} required />
            </div>

            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={isPublic} onChange={e => setIsPublic(e.target.checked)} className="rounded" />
              <span className="text-sm text-gray-700">Make this list visible to others</span>
            </label>

            {error && <p className="text-sm text-red-500 bg-red-50 rounded-lg px-3 py-2">{error}</p>}
            <Button type="submit" loading={loading} size="lg">Create trip</Button>
          </form>
        </CardBody>
      </Card>
    </div>
  )
}
