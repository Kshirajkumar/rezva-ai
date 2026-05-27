import { NextRequest, NextResponse } from 'next/server'
import { createReservation, getCustomerByPhone, upsertCustomer } from '@/lib/db/queries'
import { getMealType } from '@/lib/utils/timeHelpers'
import { checkRateLimit, verifyVapiWebhook } from '@/lib/utils/security'
import type { VapiCallEndPayload, PreOrderItem, SeatingPreference, OccasionType } from '@/types'

// This is the main webhook Vapi calls when a phone conversation ends.
// Vapi sends the transcript and structured data extracted by the AI.
export async function POST(req: NextRequest) {
  try {
    // 1. Rate Limiting
    const rateLimit = await checkRateLimit(req, 'vapi-webhook');
    if (!rateLimit.success) {
      return NextResponse.json({ error: 'Too Many Requests' }, { status: 429 });
    }

    // 2. Security: Verify Vapi Secret
    if (!verifyVapiWebhook(req)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body: VapiCallEndPayload = await req.json()

    // Only process end-of-call reports
    if (body.message?.type !== 'end-of-call-report') {
      return NextResponse.json({ received: true })
    }

    const { call, transcript, recordingUrl, analysis } = body.message
    const structured = (analysis?.structuredData ?? {}) as Record<string, unknown>

    // --- Extract data from AI structured output ---
    const customerPhone: string = call.customer.number
    const customerName: string  = (structured.customer_name as string) ?? 'Guest'
    const date: string          = (structured.date as string) ?? new Date().toISOString().split('T')[0]
    const time: string          = (structured.time as string) ?? '12:00'
    const guestCount: number    = (structured.guest_count as number) ?? 1
    const seating               = (structured.seating_preference as SeatingPreference) ?? 'standard'
    const occasion              = (structured.occasion as OccasionType) ?? 'none'
    const occasionNotes: string = (structured.occasion_notes as string) ?? ''
    const preOrders             = (structured.pre_orders as PreOrderItem[]) ?? []
    const specialNotes: string  = (structured.special_notes as string) ?? ''
    const mealType              = getMealType(time)

    // Restaurant ID — hardcoded for single-tenant MVP, will be dynamic later
    const restaurantId = process.env.RESTAURANT_ID ?? '11111111-1111-1111-1111-111111111111'

    // --- Upsert customer profile ---
    await upsertCustomer({
      name: customerName,
      phone: customerPhone,
      restaurant_id: restaurantId,
      visit_count: 1,
      preferred_seating: seating,
      favorite_items: preOrders.map((p) => p.name),
      anniversaries: occasion === 'anniversary' ? [{ label: 'Anniversary', date }] : [],
    })

    // --- Create the reservation ---
    const reservation = await createReservation({
      restaurant_id: restaurantId,
      customer_name: customerName,
      customer_phone: customerPhone,
      date,
      time,
      meal_type: mealType,
      guest_count: guestCount,
      seating_preference: seating,
      occasion,
      occasion_notes: occasionNotes,
      pre_orders: preOrders,
      status: 'confirmed',
      call_transcript: transcript,
      call_recording_url: recordingUrl,
      special_notes: specialNotes,
    })

    return NextResponse.json({ success: true, reservationId: reservation.id })
  } catch (err) {
    console.error('[Vapi Webhook] Error:', err)
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}
