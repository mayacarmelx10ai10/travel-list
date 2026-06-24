export type Profile = {
  id: string
  full_name: string | null
  avatar_url: string | null
  location_country: string | null
  location_city: string | null
  is_public: boolean
  created_at: string
}

export type Trip = {
  id: string
  name: string
  destination: string
  destination_country: string | null
  start_date: string
  end_date: string
  type: 'individual' | 'group'
  is_public: boolean
  invite_code: string
  owner_id: string
  created_at: string
}

export type TripMember = {
  id: string
  trip_id: string
  user_id: string
  role: 'owner' | 'member'
  joined_at: string
}

export type PackingItem = {
  id: string
  trip_id: string
  user_id: string
  name: string
  category: string
  quantity: number
  is_packed: boolean
  is_shared: boolean
  is_borrowed: boolean
  borrowed_from: string | null
  notes: string | null
  source: 'manual' | 'image' | 'recommendation' | 'template'
  created_at: string
}

export type BorrowRequest = {
  id: string
  item_name: string
  requester_id: string
  lender_id: string | null
  trip_id: string | null
  packing_item_id: string | null
  status: 'pending' | 'accepted' | 'declined' | 'returned'
  message: string | null
  created_at: string
}

export type LendableItem = {
  id: string
  user_id: string
  name: string
  category: string
  is_available: boolean
  notes: string | null
  created_at: string
}

export type Database = {
  public: {
    Tables: {
      profiles: { Row: Profile; Insert: Partial<Profile> & { id: string }; Update: Partial<Profile> }
      trips: { Row: Trip; Insert: Omit<Trip, 'id' | 'created_at' | 'invite_code'> & { id?: string; invite_code?: string }; Update: Partial<Trip> }
      trip_members: { Row: TripMember; Insert: Omit<TripMember, 'id' | 'joined_at'>; Update: Partial<TripMember> }
      packing_items: { Row: PackingItem; Insert: Omit<PackingItem, 'id' | 'created_at'>; Update: Partial<PackingItem> }
      borrow_requests: { Row: BorrowRequest; Insert: Omit<BorrowRequest, 'id' | 'created_at'>; Update: Partial<BorrowRequest> }
      lendable_items: { Row: LendableItem; Insert: Omit<LendableItem, 'id' | 'created_at'>; Update: Partial<LendableItem> }
    }
  }
}
