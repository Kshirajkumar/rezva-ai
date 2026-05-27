import { DashboardLayout } from '@/components/DashboardLayout'
import { ReservationsList } from '@/components/ReservationsList'
import { AddReservationModal } from '@/components/AddReservationModal'
import { getAllReservations } from '@/lib/db/queries'
import type { Reservation } from '@/types'

export const dynamic = 'force-dynamic'
export const revalidate = 0

export default async function ReservationsPage() {
  const restaurantId = process.env.RESTAURANT_ID ?? '11111111-1111-1111-1111-111111111111'

  let reservations: Reservation[] = []
  try {
    reservations = await getAllReservations(restaurantId)
  } catch {
    // Graceful fallback
  }

  const today = new Date().toISOString().split('T')[0]

  // Demo data for visual preview
  if (reservations.length === 0) {
    const demoStatuses: Reservation['status'][] = ['confirmed', 'pending', 'completed', 'cancelled', 'no_show']
    const demoNames = [
      'Julian Thorne', 'Sophia Montrose', 'Alexander Chen', 'Isabella Rossi',
      'Marcus Webb', 'Elena Vasquez', 'Oliver Beaumont', 'Priya Sharma'
    ]
    const demoTimes = ['12:00:00', '12:30:00', '13:00:00', '18:30:00', '19:00:00', '19:30:00', '20:00:00', '21:00:00']
    const demoMeals: Reservation['meal_type'][] = ['lunch', 'lunch', 'lunch', 'dinner', 'dinner', 'dinner', 'dinner', 'dinner']

    reservations = demoNames.map((name, i) => ({
      id: `demo-${i}`,
      restaurant_id: '1',
      customer_name: name,
      customer_phone: `+1555000${i}`,
      date: i < 4 ? today : new Date(Date.now() - 86400000 * (i - 3)).toISOString().split('T')[0],
      time: demoTimes[i],
      meal_type: demoMeals[i],
      guest_count: Math.floor(Math.random() * 6) + 1,
      seating_preference: 'standard' as const,
      occasion: 'none' as const,
      occasion_notes: '',
      pre_orders: [],
      status: demoStatuses[i % demoStatuses.length],
      created_at: new Date().toISOString(),
      is_fake: true
    }))
  }

  const totalCount = reservations.length
  const todayCount = reservations.filter(r => r.date === today).length

  return (
    <DashboardLayout>
      <header className="mb-8 flex items-end justify-between animate-fade-in-up">
        <div>
          <p className="text-sm font-medium text-brand-gold uppercase tracking-widest mb-1">All Bookings</p>
          <h1 className="font-playfair text-4xl font-bold tracking-tight text-foreground">
            Reservations
          </h1>
          <p className="mt-2 text-muted-foreground text-sm">
            {totalCount} total · {todayCount} today
          </p>
        </div>
        <AddReservationModal />
      </header>

      <ReservationsList reservations={reservations} />
    </DashboardLayout>
  )
}
