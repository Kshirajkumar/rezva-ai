import { DashboardLayout } from '@/components/DashboardLayout'
import { AnalyticsCards } from '@/components/AnalyticsCards'
import { ReservationsTable } from '@/components/ReservationsTable'
import { AddReservationModal } from '@/components/AddReservationModal'
import { getAllReservations } from '@/lib/db/queries'

export const dynamic = 'force-dynamic'
export const revalidate = 0

export default async function DashboardPage() {
  const restaurantId = process.env.RESTAURANT_ID ?? '11111111-1111-1111-1111-111111111111'

  let allReservations: any[] = []
  try {
    allReservations = await getAllReservations(restaurantId)
  } catch {
    // DB may not be set up yet - graceful fallback
  }

  // Use local time (not UTC) to avoid "yesterday" issues when filtering by date.
  const today = new Date().toLocaleDateString('en-CA') // YYYY-MM-DD

  const todayReservations = allReservations.filter((r) => r.date === today)

  const futureReservations = allReservations
    .filter((r) => r.date > today)
    .sort((a, b) => (a.date || '').localeCompare(b.date || '') || (a.time || '').localeCompare(b.time || ''))

  // Only show the "next date" bucket when there are no reservations today.
  const upcomingDate = todayReservations.length === 0 && futureReservations.length > 0
    ? futureReservations[0].date
    : undefined

  const upcomingReservations = upcomingDate
    ? futureReservations.filter((r) => r.date === upcomingDate)
    : []

  const stats = {
    total_today: todayReservations.length,
    guests_today: todayReservations.reduce((sum: number, r: any) => sum + r.guest_count, 0),
    cancelled_today: todayReservations.filter((r: any) => r.status === 'cancelled').length,
  }

  return (
    <DashboardLayout>
      <header className="mb-8 flex items-end justify-between animate-fade-in-up">
        <div>
          <p className="text-sm font-medium text-brand-gold uppercase tracking-widest mb-1">Today&apos;s Overview</p>
          <h1 className="font-playfair text-4xl font-bold tracking-tight text-foreground">
            Staff Dashboard
          </h1>
        </div>
        <div className="text-right flex flex-col items-end gap-3">
          <p className="text-sm text-muted-foreground">
            {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
          </p>
          <AddReservationModal />
        </div>
      </header>

      <AnalyticsCards stats={stats} />
      <ReservationsTable
        reservations={todayReservations}
        upcomingDate={upcomingDate}
        upcomingReservations={upcomingReservations}
      />
    </DashboardLayout>
  )
}
