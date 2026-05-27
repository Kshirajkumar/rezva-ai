// Shared TypeScript types for the entire application

export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'late_night'

export type SeatingPreference =
  | 'window'
  | 'outdoor'
  | 'indoor'
  | 'sofa_lounge'
  | 'couple_romantic'
  | 'family'
  | 'private_corner'
  | 'standard'

export type OccasionType =
  | 'birthday'
  | 'anniversary'
  | 'proposal'
  | 'business_meeting'
  | 'family_dinner'
  | 'none'

export type ReservationStatus =
  | 'confirmed'
  | 'pending'
  | 'cancelled'
  | 'completed'
  | 'no_show'

export type PreOrderStatus = 'pending' | 'preparing' | 'ready' | 'served' | 'cancelled'

export interface PreOrderItem {
  id?: string
  name: string
  quantity: number
  notes?: string
}

export interface PreOrder {
  id: string
  created_at: string
  reservation_id: string
  restaurant_id: string
  item_name: string
  quantity: number
  notes: string | null
  status: PreOrderStatus
  // Joined from reservation (optional, populated by queries)
  reservation?: Reservation
}

export interface Reservation {
  id: string
  created_at: string
  customer_name: string
  customer_phone: string
  date: string               // ISO date string e.g. "2024-08-15"
  time: string               // e.g. "13:30"
  meal_type: MealType
  guest_count: number
  seating_preference: SeatingPreference
  occasion: OccasionType
  occasion_notes?: string
  pre_orders: PreOrderItem[]
  status: ReservationStatus
  call_transcript?: string
  call_recording_url?: string
  special_notes?: string
  restaurant_id: string
  is_fake?: boolean
}

export interface Customer {
  id: string
  created_at: string
  name: string
  phone: string
  visit_count: number
  preferred_seating?: SeatingPreference
  favorite_items?: string[]
  anniversaries?: { label: string; date: string }[]
  restaurant_id: string
  is_fake?: boolean
}

export interface Restaurant {
  id: string
  name: string
  phone_number: string
  vapi_assistant_id: string
  timezone: string
  breakfast_start: string   // "07:00"
  lunch_start: string       // "12:00"
  dinner_start: string      // "17:00"
  late_night_start: string  // "22:00"
}

export interface RestaurantKnowledge {
  id: string
  restaurant_id: string
  address: string | null
  menu_list: string | null
  created_at: string
  updated_at: string
}

export interface AgentPersona {
  id: string
  restaurant_id: string | null
  name: string
  tone_of_voice: string | null
  special_prompts: string | null
  is_default: boolean
  created_at: string
}

// Vapi webhook call end payload (simplified)
export interface VapiCallEndPayload {
  message: {
    type: 'end-of-call-report'
    call: {
      id: string
      customer: { number: string }
    }
    transcript: string
    recordingUrl?: string
    analysis?: {
      structuredData?: Record<string, unknown>
    }
  }
}
