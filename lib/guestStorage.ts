export type GuestItem = {
  id: string
  name: string
  category: string
  quantity: number
  is_packed: boolean
  gathered?: boolean      // found/ready but not yet in bag
  partly?: boolean        // partially packed
  location?: string       // free text: which bag / where in bag
  need_to_buy?: boolean
  borrow?: boolean        // planning to borrow from someone
  created_at: string
}

export type GuestTrip = {
  id: string
  name: string
  destination: string
  start_date: string
  end_date: string
  trip_month?: number
  trip_duration?: string
  trip_kind?: string
  type: 'individual' | 'group'
  members?: string[]
  archived?: boolean
  created_at: string
  items: GuestItem[]
}

const TRIPS_KEY = 'packpal_guest_trips'
const FIRST_VISIT_KEY = 'packpal_first_visit'
const FREE_PASSES_KEY = 'packpal_free_passes'
const FREE_PASS_LIMIT = 2
export const MAX_GUEST_TRIPS = 2

export type FreePassFeature = 'suggestions' | 'import'

export function getFreePasses(): Record<FreePassFeature, number> {
  if (typeof window === 'undefined') return { suggestions: 0, import: 0 }
  try {
    return JSON.parse(localStorage.getItem(FREE_PASSES_KEY) || '{"suggestions":0,"import":0}')
  } catch { return { suggestions: 0, import: 0 } }
}

export function getPassesRemaining(feature: FreePassFeature): number {
  return Math.max(0, FREE_PASS_LIMIT - getFreePasses()[feature])
}

export function usePass(feature: FreePassFeature): boolean {
  const passes = getFreePasses()
  if (passes[feature] >= FREE_PASS_LIMIT) return false
  passes[feature]++
  localStorage.setItem(FREE_PASSES_KEY, JSON.stringify(passes))
  return true
}

export function getFirstVisitDate(): string {
  if (typeof window === 'undefined') return new Date().toISOString()
  const stored = localStorage.getItem(FIRST_VISIT_KEY)
  if (stored) return stored
  const now = new Date().toISOString()
  localStorage.setItem(FIRST_VISIT_KEY, now)
  return now
}

export function getDaysSinceFirstVisit(): number {
  const first = new Date(getFirstVisitDate())
  const now = new Date()
  return Math.floor((now.getTime() - first.getTime()) / (1000 * 60 * 60 * 24))
}

export function getGuestTrips(): GuestTrip[] {
  if (typeof window === 'undefined') return []
  try {
    return JSON.parse(localStorage.getItem(TRIPS_KEY) || '[]')
  } catch { return [] }
}

export function saveGuestTrips(trips: GuestTrip[]) {
  localStorage.setItem(TRIPS_KEY, JSON.stringify(trips))
}

export function getGuestTrip(id: string): GuestTrip | null {
  return getGuestTrips().find(t => t.id === id) || null
}

export function upsertGuestTrip(trip: GuestTrip) {
  const trips = getGuestTrips()
  const idx = trips.findIndex(t => t.id === trip.id)
  if (idx >= 0) trips[idx] = trip
  else trips.push(trip)
  saveGuestTrips(trips)
}

export function addItemToGuestTrip(tripId: string, item: Omit<GuestItem, 'id' | 'created_at'>): GuestItem | null {
  const trips = getGuestTrips()
  const trip = trips.find(t => t.id === tripId)
  if (!trip) return null
  const newItem: GuestItem = { ...item, id: crypto.randomUUID(), created_at: new Date().toISOString() }
  trip.items.push(newItem)
  saveGuestTrips(trips)
  return newItem
}

export function updateGuestItem(tripId: string, itemId: string, changes: Partial<GuestItem>) {
  const trips = getGuestTrips()
  const trip = trips.find(t => t.id === tripId)
  if (!trip) return
  const item = trip.items.find(i => i.id === itemId)
  if (item) Object.assign(item, changes)
  saveGuestTrips(trips)
}

export function reorderAndMoveItem(tripId: string, itemId: string, targetCat: string, targetItemId?: string) {
  const trips = getGuestTrips()
  const trip = trips.find(t => t.id === tripId)
  if (!trip) return
  const idx = trip.items.findIndex(i => i.id === itemId)
  if (idx < 0) return
  const [item] = trip.items.splice(idx, 1)
  item.category = targetCat
  if (targetItemId) {
    const targetIdx = trip.items.findIndex(i => i.id === targetItemId)
    trip.items.splice(targetIdx >= 0 ? targetIdx : trip.items.length, 0, item)
  } else {
    trip.items.push(item)
  }
  saveGuestTrips(trips)
}

export function deleteGuestItem(tripId: string, itemId: string) {
  const trips = getGuestTrips()
  const trip = trips.find(t => t.id === tripId)
  if (!trip) return
  trip.items = trip.items.filter(i => i.id !== itemId)
  saveGuestTrips(trips)
}

export function archiveGuestTrip(id: string) {
  const trips = getGuestTrips()
  const trip = trips.find(t => t.id === id)
  if (trip) { trip.archived = true; saveGuestTrips(trips) }
}

export function deleteGuestTrip(id: string) {
  saveGuestTrips(getGuestTrips().filter(t => t.id !== id))
}

export function createGuestTrip(data: Omit<GuestTrip, 'id' | 'created_at' | 'items'>): GuestTrip {
  const trip: GuestTrip = { ...data, id: crypto.randomUUID(), created_at: new Date().toISOString(), items: [] }
  const trips = getGuestTrips()
  trips.push(trip)
  saveGuestTrips(trips)
  return trip
}
