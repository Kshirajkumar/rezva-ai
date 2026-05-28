import { NextRequest, NextResponse } from 'next/server'
import { getAllReservations } from '@/lib/db/queries'
import type { Reservation } from '@/types'

export const dynamic = 'force-dynamic'

// GET /api/analytics
// Returns summary stats for the dashboard header cards
export async function GET(req: NextRequest) {
  try {
    const restaurantId = process.env.RESTAURANT_ID ?? '11111111-1111-1111-1111-111111111111'
    const all: Reservation[] = await getAllReservations(restaurantId)

    const today = new Date().toISOString().split('T')[0]
    const todayReservations = all.filter((r) => r.date === today)

    const stats = {
      total_today:      todayReservations.length,
      confirmed_today:  todayReservations.filter((r) => r.status === 'confirmed').length,
      cancelled_today:  todayReservations.filter((r) => r.status === 'cancelled').length,
      no_shows_today:   todayReservations.filter((r) => r.status === 'no_show').length,
      guests_today:     todayReservations.reduce((sum, r) => sum + r.guest_count, 0),
      with_preorders:   todayReservations.filter((r) => r.pre_orders.length > 0).length,
      special_occasions: todayReservations.filter((r) => r.occasion !== 'none').length,
      total_all_time:   all.length,
    }

    return NextResponse.json({ stats })
  } catch (err) {
    console.error('[GET /api/analytics] Error:', err)
    return NextResponse.json({ error: 'Failed to fetch analytics' }, { status: 500 })
  }
}
