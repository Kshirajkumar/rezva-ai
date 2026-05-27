'use server'

import { revalidatePath } from 'next/cache'
import { createReservation, getCustomerByPhone, upsertCustomer, updateReservationStatus } from '@/lib/db/queries'
import { supabaseAdmin } from '@/lib/supabase/admin'
import type { Reservation, Customer } from '@/types'

const defaultRestaurantId = process.env.RESTAURANT_ID ?? '11111111-1111-1111-1111-111111111111'

export async function addManualReservation(data: {
  customer_name: string
  customer_phone: string
  date: string
  time: string
  guest_count: number
  meal_type: string
  seating_preference: string
  occasion: string
  occasion_notes: string
  status: string
}) {
  try {
    // 1. Create the reservation
    const reservation = await createReservation({
      restaurant_id: defaultRestaurantId,
      customer_name: data.customer_name,
      customer_phone: data.customer_phone,
      date: data.date,
      time: data.time,
      guest_count: data.guest_count,
      meal_type: data.meal_type as any,
      seating_preference: data.seating_preference as any,
      occasion: data.occasion as any,
      occasion_notes: data.occasion_notes,
      pre_orders: [],
      status: data.status as any,
    })

    // 2. Link to Customer CRM
    const existingCustomer = await getCustomerByPhone(defaultRestaurantId, data.customer_phone)
    if (existingCustomer) {
      // Increment visit count
      await upsertCustomer({
        restaurant_id: existingCustomer.restaurant_id,
        name: existingCustomer.name,
        phone: existingCustomer.phone,
        visit_count: existingCustomer.visit_count + 1,
        preferred_seating: existingCustomer.preferred_seating,
        favorite_items: existingCustomer.favorite_items,
        anniversaries: existingCustomer.anniversaries,
      })
    } else {
      // Create new customer
      await upsertCustomer({
        restaurant_id: defaultRestaurantId,
        name: data.customer_name,
        phone: data.customer_phone,
        visit_count: 1,
        preferred_seating: data.seating_preference as any,
        favorite_items: [],
        anniversaries: data.occasion.includes('anniversary') || data.occasion.includes('birthday') 
          ? [{ label: data.occasion, date: data.date }] 
          : [],
      })
    }

    revalidatePath('/')
    revalidatePath('/reservations')
    revalidatePath('/customers')
    return { success: true, reservation }
  } catch (error: any) {
    console.error('Error adding reservation:', error)
    return { success: false, error: error.message }
  }
}

export async function addManualCustomer(data: {
  name: string
  phone: string
  preferred_seating: string
  favorite_items: string[]
}) {
  try {
    const existingCustomer = await getCustomerByPhone(defaultRestaurantId, data.phone)
    const customer = await upsertCustomer({
      restaurant_id: defaultRestaurantId,
      name: data.name,
      phone: data.phone,
      visit_count: existingCustomer ? existingCustomer.visit_count : 0,
      preferred_seating: data.preferred_seating as any,
      favorite_items: data.favorite_items,
      anniversaries: existingCustomer?.anniversaries ?? [],
    })

    revalidatePath('/customers')
    return { success: true, customer }
  } catch (error: any) {
    console.error('Error adding customer:', error)
    return { success: false, error: error.message }
  }
}

export async function addKitchenPreOrder(reservationId: string, preOrders: { name: string, quantity: number }[]) {
  try {
    // Get the reservation to find the restaurant_id
    const { data: reservation, error: fetchError } = await supabaseAdmin
      .from('reservations')
      .select('restaurant_id')
      .eq('id', reservationId)
      .single()

    if (fetchError) throw new Error(fetchError.message)

    const restaurantId = reservation.restaurant_id || defaultRestaurantId

    // Insert into the new pre_orders table
    const rows = preOrders.map(item => ({
      reservation_id: reservationId,
      restaurant_id: restaurantId,
      item_name: item.name,
      quantity: item.quantity,
      notes: null,
      status: 'pending' as const,
    }))

    const { error: insertError } = await supabaseAdmin
      .from('pre_orders')
      .insert(rows)

    if (insertError) throw new Error(insertError.message)

    revalidatePath('/kitchen')
    revalidatePath('/')
    revalidatePath('/reservations')
    return { success: true }
  } catch (error: any) {
    console.error('Error adding pre-order:', error)
    return { success: false, error: error.message }
  }
}

// ─── Edit / Delete Actions ───────────────────────────────────────────────────

import { updateReservation, deleteReservation, deleteCustomer as dbDeleteCustomer, updateCustomer as dbUpdateCustomer, deletePreOrder, updatePreOrder } from '@/lib/db/queries'

export async function editReservationAction(id: string, updates: any) {
  try {
    const reservation = await updateReservation(id, updates)
    revalidatePath('/reservations')
    revalidatePath('/')
    return { success: true, reservation }
  } catch (error: any) {
    console.error('Error editing reservation:', error)
    return { success: false, error: error.message }
  }
}

export async function deleteReservationAction(id: string) {
  try {
    await deleteReservation(id)
    revalidatePath('/reservations')
    revalidatePath('/')
    revalidatePath('/kitchen')
    return { success: true }
  } catch (error: any) {
    console.error('Error deleting reservation:', error)
    return { success: false, error: error.message }
  }
}

export async function editCustomerAction(id: string, updates: any) {
  try {
    const { data, error } = await supabaseAdmin
      .from('customers')
      .update(updates)
      .eq('id', id)
      .select()
      .single()
      
    if (error) throw new Error(error.message)
    revalidatePath('/customers')
    return { success: true, customer: data }
  } catch (error: any) {
    console.error('Error editing customer:', error)
    return { success: false, error: error.message }
  }
}

export async function deleteCustomerAction(id: string) {
  try {
    await dbDeleteCustomer(id)
    revalidatePath('/customers')
    return { success: true }
  } catch (error: any) {
    console.error('Error deleting customer:', error)
    return { success: false, error: error.message }
  }
}

export async function editPreOrderAction(id: string, updates: any) {
  try {
    const preOrder = await updatePreOrder(id, updates)
    revalidatePath('/kitchen')
    return { success: true, preOrder }
  } catch (error: any) {
    console.error('Error editing pre-order:', error)
    return { success: false, error: error.message }
  }
}

export async function deletePreOrderAction(id: string) {
  try {
    await deletePreOrder(id)
    revalidatePath('/kitchen')
    return { success: true }
  } catch (error: any) {
    console.error('Error deleting pre-order:', error)
    return { success: false, error: error.message }
  }
}
