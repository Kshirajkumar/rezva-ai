import { NextRequest, NextResponse } from 'next/server'
import { getAllReservations, getReservationsByDate } from '@/lib/db/queries'

export const dynamic = 'force-dynamic'

// GET /api/reservations?date=2024-08-15  → reservations for that date
// GET /api/reservations                  → all reservations
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const date = searchParams.get('date')
    const restaurantId = process.env.RESTAURANT_ID ?? '11111111-1111-1111-1111-111111111111'

    const reservations = date
      ? await getReservationsByDate(restaurantId, date)
      : await getAllReservations(restaurantId)

    return NextResponse.json({ reservations })
  } catch (err) {
    console.error('[GET /api/reservations] Error:', err)
    return NextResponse.json({ error: 'Failed to fetch reservations' }, { status: 500 })
  }
}
