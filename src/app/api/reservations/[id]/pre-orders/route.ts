import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase/admin'
import type { PreOrderItem } from '@/types'

// PATCH /api/reservations/[id]/pre-orders
// Body: { pre_orders: PreOrderItem[] }
export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { pre_orders } = (await req.json()) as { pre_orders: PreOrderItem[] }

    if (!Array.isArray(pre_orders)) {
      return NextResponse.json({ error: 'pre_orders must be an array' }, { status: 400 })
    }

    const { data, error } = await supabaseAdmin
      .from('reservations')
      .update({ pre_orders })
      .eq('id', params.id)
      .select()
      .single()

    if (error) throw new Error(error.message)
    
    return NextResponse.json({ reservation: data })
  } catch (err) {
    console.error('[PATCH /api/reservations/[id]/pre-orders] Error:', err)
    return NextResponse.json({ error: 'Failed to update pre-orders' }, { status: 500 })
  }
}
