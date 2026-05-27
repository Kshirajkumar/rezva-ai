import { NextRequest, NextResponse } from 'next/server'
import { updateReservationStatus } from '@/lib/db/queries'
import type { ReservationStatus } from '@/types'

// PATCH /api/reservations/[id]/status
// Body: { status: 'confirmed' | 'cancelled' | 'completed' | 'no_show' }
export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { status } = (await req.json()) as { status: ReservationStatus }

    if (!status) {
      return NextResponse.json({ error: 'Status is required' }, { status: 400 })
    }

    const updated = await updateReservationStatus(params.id, status)
    return NextResponse.json({ reservation: updated })
  } catch (err) {
    console.error('[PATCH /api/reservations/[id]/status] Error:', err)
    return NextResponse.json({ error: 'Failed to update status' }, { status: 500 })
  }
}
