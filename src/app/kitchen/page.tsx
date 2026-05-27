import { DashboardLayout } from '@/components/DashboardLayout'
import { KitchenBoard } from '@/components/KitchenBoard'
import { AddPreOrderModal } from '@/components/AddPreOrderModal'
import { getPreOrdersWithReservations, getAllReservations } from '@/lib/db/queries'
import type { Reservation, PreOrder } from '@/types'

export const dynamic = 'force-dynamic'
export const revalidate = 0

function formatLocalDate(date = new Date()) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function getReservationDateTimeValue(reservation: Reservation) {
  return new Date(`${reservation.date}T${reservation.time}`).getTime()
}

export default async function KitchenPage() {
  const restaurantId = process.env.RESTAURANT_ID ?? '11111111-1111-1111-1111-111111111111'
  const today = formatLocalDate()
  const now = Date.now()

  let preOrders: PreOrder[] = []
  let availableReservations: Reservation[] = []
  let hasRealData = false

  try {
    // Fetch pre-orders from the new dedicated table (with reservation info joined)
    preOrders = await getPreOrdersWithReservations(restaurantId)
    hasRealData = preOrders.length > 0

    // Available reservations for the "Add Pre-Order" dropdown.
    const allRes = await getAllReservations(restaurantId)
    availableReservations = allRes
      .filter((reservation) => {
        const isActiveReservation = reservation.status === 'confirmed' || reservation.status === 'pending'
        return isActiveReservation && getReservationDateTimeValue(reservation) >= now
      })
      .sort((a, b) => {
        const timeDiff = getReservationDateTimeValue(a) - getReservationDateTimeValue(b)
        if (timeDiff !== 0) return timeDiff
        return a.customer_name.localeCompare(b.customer_name)
      })

    // If we have reservations but no pre-orders yet, still mark as having real data
    if (allRes.length > 0) hasRealData = true
  } catch {
    // Fallback for when DB is not configured yet
  }

  // Group pre-orders by reservation for ticket display
  const ticketMap = new Map<string, {
    reservation: Reservation
    items: PreOrder[]
  }>()

  for (const po of preOrders) {
    if (!po.reservation) continue
    const existing = ticketMap.get(po.reservation_id)
    if (existing) {
      existing.items.push(po)
    } else {
      ticketMap.set(po.reservation_id, {
        reservation: po.reservation,
        items: [po],
      })
    }
  }

  // Convert to Reservation-like objects for the KitchenBoard component
  let tickets: Reservation[] = Array.from(ticketMap.values()).map(({ reservation, items }) => ({
    ...reservation,
    pre_orders: items.map(i => ({ id: i.id, name: i.item_name, quantity: i.quantity })),
  }))

  // Filter to today + future tickets for the board display
  const upcomingTickets = tickets.filter(t => t.date >= today)

  // Demo tickets for visual preview when DB is empty
  if (!hasRealData) {
    tickets = [
      {
        id: 'k1',
        restaurant_id: '1',
        customer_name: 'Julian Thorne',
        customer_phone: '+1234567890',
        date: today,
        time: '19:00:00',
        meal_type: 'dinner',
        guest_count: 2,
        seating_preference: 'window',
        occasion: 'anniversary',
        occasion_notes: '10th year',
        pre_orders: [
          { name: 'Château Margaux 2015', quantity: 1 },
          { name: 'Truffle Risotto', quantity: 2 }
        ],
        status: 'confirmed',
        created_at: new Date().toISOString(),
        is_fake: true
      },
      {
        id: 'k2',
        restaurant_id: '1',
        customer_name: 'Alexander Chen',
        customer_phone: '+1555123456',
        date: today,
        time: '21:00:00',
        meal_type: 'dinner',
        guest_count: 6,
        seating_preference: 'private_corner',
        occasion: 'business_meeting',
        occasion_notes: 'Board dinner',
        pre_orders: [
          { name: 'Wagyu A5 Tasting', quantity: 6 },
          { name: 'Dom Pérignon 2012', quantity: 2 },
          { name: 'Lobster Thermidor', quantity: 3 }
        ],
        status: 'confirmed',
        created_at: new Date().toISOString(),
        is_fake: true
      },
      {
        id: 'k3',
        restaurant_id: '1',
        customer_name: 'Isabella Rossi',
        customer_phone: '+1555987654',
        date: today,
        time: '20:00:00',
        meal_type: 'dinner',
        guest_count: 2,
        seating_preference: 'outdoor',
        occasion: 'birthday',
        occasion_notes: 'Surprise birthday',
        pre_orders: [
          { name: 'Birthday Cake (Chocolate)', quantity: 1 },
          { name: 'Champagne Flutes Setup', quantity: 2 }
        ],
        status: 'pending',
        created_at: new Date().toISOString(),
        is_fake: true
      }
    ] as any
  }

  const displayTickets = hasRealData ? upcomingTickets : tickets

  return (
    <DashboardLayout>
      <header className="mb-8 animate-fade-in-up">
        <p className="text-sm font-medium text-brand-gold uppercase tracking-widest mb-1">Kitchen Display</p>
        <div className="flex items-end justify-between">
          <div>
            <h1 className="font-playfair text-4xl font-bold tracking-tight text-foreground">
              Pre-Order Tickets
            </h1>
            <p className="mt-2 text-muted-foreground text-sm">
              Showing {displayTickets.length} ticket{displayTickets.length !== 1 ? 's' : ''} with pre-orders
            </p>
          </div>
          <AddPreOrderModal availableReservations={availableReservations} />
        </div>
      </header>

      <KitchenBoard tickets={displayTickets} />
    </DashboardLayout>
  )
}
