import { supabaseAdmin } from '@/lib/supabase/admin'
import type { Reservation, Customer, Restaurant, RestaurantKnowledge, AgentPersona, PreOrder } from '@/types'

// ─── Agent Customization ─────────────────────────────────────────────────────

export async function getRestaurantKnowledge(restaurantId: string) {
  const { data, error } = await supabaseAdmin
    .from('restaurant_knowledge')
    .select('*')
    .eq('restaurant_id', restaurantId)
    .single()

  if (error && error.code !== 'PGRST116') throw new Error(error.message)
  return data as RestaurantKnowledge | null
}

export async function upsertRestaurantKnowledge(knowledge: Omit<RestaurantKnowledge, 'id' | 'created_at' | 'updated_at'>) {
  const { data, error } = await supabaseAdmin
    .from('restaurant_knowledge')
    .upsert(knowledge, { onConflict: 'restaurant_id' })
    .select()
    .single()

  if (error) throw new Error(error.message)
  return data as RestaurantKnowledge
}

export async function deleteRestaurantKnowledge(restaurantId: string) {
  const { error } = await supabaseAdmin
    .from('restaurant_knowledge')
    .delete()
    .eq('restaurant_id', restaurantId)

  if (error) throw new Error(error.message)
}

export async function getAgentPersonas(restaurantId: string) {
  const { data, error } = await supabaseAdmin
    .from('agent_personas')
    .select('*')
    .or(`restaurant_id.eq.${restaurantId},restaurant_id.is.null`)
    .order('is_default', { ascending: false })
    .order('created_at', { ascending: true })

  if (error) throw new Error(error.message)
  return data as AgentPersona[]
}

export async function createAgentPersona(persona: Omit<AgentPersona, 'id' | 'created_at'>) {
  const { data, error } = await supabaseAdmin
    .from('agent_personas')
    .insert([persona])
    .select()
    .single()

  if (error) throw new Error(error.message)
  return data as AgentPersona
}

export async function deleteAgentPersona(personaId: string) {
  const { error } = await supabaseAdmin
    .from('agent_personas')
    .delete()
    .eq('id', personaId)
    .eq('is_default', false) // Protect defaults

  if (error) throw new Error(error.message)
}

// ─── Reservations ────────────────────────────────────────────────────────────

export async function getReservationsByDate(restaurantId: string, date: string) {
  const { data, error } = await supabaseAdmin
    .from('reservations')
    .select('*')
    .eq('restaurant_id', restaurantId)
    .eq('date', date)
    .order('time', { ascending: true })

  if (error) throw new Error(error.message)
  return data as Reservation[]
}

export async function getAllReservations(restaurantId: string) {
  // 1. Fetch all reservations
  const { data: reservations, error: resError } = await supabaseAdmin
    .from('reservations')
    .select('*')
    .eq('restaurant_id', restaurantId)
    .order('date', { ascending: false })
    .order('time', { ascending: true })

  if (resError) throw new Error(resError.message)

  // 2. Fetch all pre-orders for this restaurant
  const { data: preOrders, error: poError } = await supabaseAdmin
    .from('pre_orders')
    .select('*')
    .eq('restaurant_id', restaurantId)

  if (poError) throw new Error(poError.message)

  // 3. Attach pre-orders from the new table to the respective reservations
  // We override the legacy JSONB `pre_orders` column with the live relational data
  const resArray = reservations as Reservation[]
  const preOrdersArray = preOrders as PreOrder[]

  return resArray.map(res => {
    const matchingPreOrders = preOrdersArray.filter(po => po.reservation_id === res.id)
    return {
      ...res,
      pre_orders: matchingPreOrders.map(po => ({
        id: po.id,
        name: po.item_name,
        quantity: po.quantity,
        notes: po.notes ?? undefined
      }))
    }
  })
}

export async function getReservationsWithPreOrders(restaurantId: string) {
  const { data, error } = await supabaseAdmin
    .from('reservations')
    .select('*')
    .eq('restaurant_id', restaurantId)
    .neq('pre_orders', '[]')
    .in('status', ['confirmed', 'pending'])
    .order('date', { ascending: true })
    .order('time', { ascending: true })

  if (error) throw new Error(error.message)
  return (data as Reservation[]).filter(
    (r) => r.pre_orders && Array.isArray(r.pre_orders) && r.pre_orders.length > 0
  )
}

export async function createReservation(reservation: Omit<Reservation, 'id' | 'created_at'>) {
  const { data, error } = await supabaseAdmin
    .from('reservations')
    .insert([reservation])
    .select()
    .single()

  if (error) throw new Error(error.message)
  return data as Reservation
}

export async function updateReservationStatus(
  id: string,
  status: Reservation['status']
) {
  const { data, error } = await supabaseAdmin
    .from('reservations')
    .update({ status })
    .eq('id', id)
    .select()
    .single()

  if (error) throw new Error(error.message)
  return data as Reservation
}

export async function updateReservation(
  id: string,
  updates: Partial<Omit<Reservation, 'id' | 'created_at' | 'restaurant_id'>>
) {
  const { data, error } = await supabaseAdmin
    .from('reservations')
    .update(updates)
    .eq('id', id)
    .select()
    .single()

  if (error) throw new Error(error.message)
  return data as Reservation
}

export async function deleteReservation(id: string) {
  // Delete associated pre-orders first
  await supabaseAdmin.from('pre_orders').delete().eq('reservation_id', id)
  const { error } = await supabaseAdmin.from('reservations').delete().eq('id', id)
  if (error) throw new Error(error.message)
}

// ─── Customers ───────────────────────────────────────────────────────────────

export async function getAllCustomers(restaurantId: string) {
  const { data, error } = await supabaseAdmin
    .from('customers')
    .select('*')
    .eq('restaurant_id', restaurantId)
    .order('visit_count', { ascending: false })

  if (error) throw new Error(error.message)
  return data as Customer[]
}

export async function getCustomerByPhone(restaurantId: string, phone: string) {
  const { data, error } = await supabaseAdmin
    .from('customers')
    .select('*')
    .eq('restaurant_id', restaurantId)
    .eq('phone', phone)
    .single()

  if (error && error.code !== 'PGRST116') throw new Error(error.message)
  return data as Customer | null
}

export async function upsertCustomer(customer: Omit<Customer, 'id' | 'created_at'>) {
  const { data, error } = await supabaseAdmin
    .from('customers')
    .upsert([customer], { onConflict: 'phone, restaurant_id' })
    .select()
    .single()

  if (error) throw new Error(error.message)
  return data as Customer
}

export async function deleteCustomer(id: string) {
  const { error } = await supabaseAdmin.from('customers').delete().eq('id', id)
  if (error) throw new Error(error.message)
}

// ─── Restaurant ──────────────────────────────────────────────────────────────

export async function getRestaurant(restaurantId: string) {
  const { data, error } = await supabaseAdmin
    .from('restaurants')
    .select('*')
    .eq('id', restaurantId)
    .single()

  if (error && error.code !== 'PGRST116') throw new Error(error.message)
  return data as Restaurant | null
}

export async function updateRestaurant(
  restaurantId: string,
  updates: Partial<Omit<Restaurant, 'id'>>
) {
  const { data, error } = await supabaseAdmin
    .from('restaurants')
    .update(updates)
    .eq('id', restaurantId)
    .select()
    .single()

  if (error) throw new Error(error.message)
  return data as Restaurant
}

// ─── Pre-Orders (New Table) ──────────────────────────────────────────────────

export async function getPreOrdersByRestaurant(restaurantId: string) {
  const { data, error } = await supabaseAdmin
    .from('pre_orders')
    .select('*')
    .eq('restaurant_id', restaurantId)
    .order('created_at', { ascending: false })

  if (error) throw new Error(error.message)
  return data as PreOrder[]
}

export async function getPreOrdersByReservation(reservationId: string) {
  const { data, error } = await supabaseAdmin
    .from('pre_orders')
    .select('*')
    .eq('reservation_id', reservationId)
    .order('created_at', { ascending: true })

  if (error) throw new Error(error.message)
  return data as PreOrder[]
}

export async function getPreOrdersWithReservations(restaurantId: string) {
  // Get all pre_orders for this restaurant
  const { data: preOrders, error: poError } = await supabaseAdmin
    .from('pre_orders')
    .select('*')
    .eq('restaurant_id', restaurantId)
    .order('created_at', { ascending: false })

  if (poError) throw new Error(poError.message)

  // Get all reservations for this restaurant in one query
  const { data: reservations, error: resError } = await supabaseAdmin
    .from('reservations')
    .select('*')
    .eq('restaurant_id', restaurantId)

  if (resError) throw new Error(resError.message)

  // Create lookup map
  const resMap = new Map<string, Reservation>()
  for (const r of (reservations as Reservation[])) {
    resMap.set(r.id, r)
  }

  // Attach reservation to each pre_order
  return (preOrders as PreOrder[]).map(po => ({
    ...po,
    reservation: resMap.get(po.reservation_id) || undefined,
  }))
}

export async function createPreOrder(preOrder: Omit<PreOrder, 'id' | 'created_at' | 'reservation'>) {
  const { data, error } = await supabaseAdmin
    .from('pre_orders')
    .insert([preOrder])
    .select()
    .single()

  if (error) throw new Error(error.message)
  return data as PreOrder
}

export async function createPreOrdersBatch(preOrders: Omit<PreOrder, 'id' | 'created_at' | 'reservation'>[]) {
  const { data, error } = await supabaseAdmin
    .from('pre_orders')
    .insert(preOrders)
    .select()

  if (error) throw new Error(error.message)
  return data as PreOrder[]
}

export async function updatePreOrderStatus(id: string, status: PreOrder['status']) {
  const { data, error } = await supabaseAdmin
    .from('pre_orders')
    .update({ status })
    .eq('id', id)
    .select()
    .single()

  if (error) throw new Error(error.message)
  return data as PreOrder
}

export async function updatePreOrder(id: string, updates: Partial<Omit<PreOrder, 'id' | 'created_at' | 'reservation' | 'restaurant_id' | 'reservation_id'>>) {
  const { data, error } = await supabaseAdmin
    .from('pre_orders')
    .update(updates)
    .eq('id', id)
    .select()
    .single()

  if (error) throw new Error(error.message)
  return data as PreOrder
}

export async function deletePreOrder(id: string) {
  const { error } = await supabaseAdmin
    .from('pre_orders')
    .delete()
    .eq('id', id)

  if (error) throw new Error(error.message)
}
