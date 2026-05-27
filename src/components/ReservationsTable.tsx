'use client'

import type { Reservation } from '@/types'
import { formatTime } from '@/lib/utils/timeHelpers'

interface ReservationsTableProps {
  reservations: Reservation[]
  upcomingDate?: string
  upcomingReservations?: Reservation[]
}

function StatusJewel({ status }: { status: Reservation['status'] }) {
  const statusMap = {
    confirmed: { color: 'bg-emerald-500', pulseStart: 'rgba(16,185,129,0.4)', pulseEnd: 'rgba(16,185,129,0)', label: 'Confirmed' },
    pending:   { color: 'bg-amber-500', pulseStart: 'rgba(245,158,11,0.4)', pulseEnd: 'rgba(245,158,11,0)', label: 'Pending' },
    cancelled: { color: 'bg-red-500', pulseStart: 'rgba(239,68,68,0.4)', pulseEnd: 'rgba(239,68,68,0)', label: 'Cancelled' },
    completed: { color: 'bg-zinc-500', pulseStart: 'rgba(113,113,122,0)', pulseEnd: 'rgba(113,113,122,0)', label: 'Completed' },
    no_show:   { color: 'bg-purple-500', pulseStart: 'rgba(168,85,247,0.4)', pulseEnd: 'rgba(168,85,247,0)', label: 'No Show' },
  }
  const meta = statusMap[status] || statusMap.pending

  return (
    <div className="flex items-center gap-2">
      <span 
        className={`h-2 w-2 rounded-full ${meta.color} animate-pulse-ring`} 
        style={{ '--pulse-color': meta.pulseStart, '--pulse-color-end': meta.pulseEnd } as React.CSSProperties}
      />
      <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
        {meta.label}
      </span>
    </div>
  )
}

export function ReservationsTable({ reservations, upcomingDate, upcomingReservations }: ReservationsTableProps) {
  const upcoming = reservations.length === 0 ? (upcomingReservations ?? []) : []
  const upcomingDay = reservations.length === 0 ? upcomingDate : undefined

  if (reservations.length === 0) {
    return (
      <div className="space-y-6">
        <div className="glass-card p-8 text-center text-muted-foreground animate-fade-in-up">
          <p className="text-lg">No reservations for today yet.</p>
          <p className="text-sm mt-1">The AI is waiting for calls!</p>
        </div>

        {upcoming.length > 0 && upcomingDay && (
          <div className="glass-card overflow-hidden animate-fade-in-up opacity-70" style={{ animationDelay: '200ms' }}>
            <div className="px-6 py-5 border-b border-brand-border flex items-center justify-between">
              <h2 className="font-playfair text-xl font-semibold text-foreground">
                Upcoming ({new Date(upcomingDay).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })})
              </h2>
              <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-muted/50 text-muted-foreground border border-brand-border">
                Next day
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-muted/50 text-xs uppercase tracking-wider text-muted-foreground border-b border-brand-border">
                  <tr>
                    <th scope="col" className="px-6 py-4 font-medium">Time</th>
                    <th scope="col" className="px-6 py-4 font-medium">Guest Name</th>
                    <th scope="col" className="px-6 py-4 font-medium">Party Size</th>
                    <th scope="col" className="px-6 py-4 font-medium">Status</th>
                    <th scope="col" className="px-6 py-4 font-medium">Pre-orders</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-brand-border/50">
                  {upcoming.map((res) => (
                    <tr
                      key={res.id}
                      className="group transition-all duration-200 hover:bg-muted/30 relative"
                    >
                      <td className="px-6 py-4 font-medium text-muted-foreground whitespace-nowrap">
                        {formatTime(res.time)}
                      </td>
                      <td className="px-6 py-4 font-medium text-foreground whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          {res.customer_name}
                          {res.occasion !== 'none' && (
                            <span className="inline-flex items-center rounded-full bg-purple-500/10 px-2 py-0.5 text-[10px] font-medium text-purple-500 dark:text-purple-400 border border-purple-500/20">
                              {res.occasion}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-muted-foreground">
                        {res.guest_count} {res.guest_count === 1 ? 'Guest' : 'Guests'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <StatusJewel status={res.status} />
                      </td>
                      <td className="px-6 py-4 text-xs text-muted-foreground max-w-xs truncate">
                        {res.pre_orders && res.pre_orders.length > 0
                          ? res.pre_orders.map(p => p.name).join(', ')
                          : <span className="opacity-30">—</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="glass-card overflow-hidden animate-fade-in-up" style={{ animationDelay: '300ms' }}>
      <div className="px-6 py-5 border-b border-brand-border flex items-center justify-between">
        <h2 className="font-playfair text-xl font-semibold text-foreground">Live Reservations</h2>
        <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-brand-gold/10 text-brand-gold border border-brand-gold/20 animate-pulse-ring">
          Auto-syncing
        </span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-muted/50 text-xs uppercase tracking-wider text-muted-foreground border-b border-brand-border">
            <tr>
              <th scope="col" className="px-6 py-4 font-medium">Time</th>
              <th scope="col" className="px-6 py-4 font-medium">Guest Name</th>
              <th scope="col" className="px-6 py-4 font-medium">Party Size</th>
              <th scope="col" className="px-6 py-4 font-medium">Status</th>
              <th scope="col" className="px-6 py-4 font-medium">Pre-orders</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-brand-border/50">
            {reservations.map((res) => (
              <tr
                key={res.id}
                className="group transition-all duration-200 hover:bg-brand-gold/[0.03] relative"
              >
                {/* Gold left-border accent on hover */}
                <td className="px-6 py-4 font-medium text-brand-gold whitespace-nowrap">
                  <div className="absolute left-0 top-0 bottom-0 w-[2px] bg-brand-gold scale-y-0 group-hover:scale-y-100 transition-transform duration-300 origin-center" />
                  {formatTime(res.time)}
                </td>
                <td className="px-6 py-4 font-medium text-foreground whitespace-nowrap">
                  <div className="flex items-center gap-2">
                    {res.customer_name}
                    {res.is_fake && (
                      <span className="inline-flex items-center rounded bg-zinc-100 dark:bg-zinc-800 px-1.5 py-0.5 text-[10px] font-medium text-zinc-600 dark:text-zinc-400 border border-zinc-200 dark:border-zinc-700">
                        Demo Data
                      </span>
                    )}
                    {res.occasion !== 'none' && (
                      <span className="inline-flex items-center rounded-full bg-purple-500/10 px-2 py-0.5 text-[10px] font-medium text-purple-500 dark:text-purple-400 border border-purple-500/20">
                        {res.occasion}
                      </span>
                    )}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-muted-foreground">
                  {res.guest_count} {res.guest_count === 1 ? 'Guest' : 'Guests'}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <StatusJewel status={res.status} />
                </td>
                <td className="px-6 py-4 text-xs text-muted-foreground max-w-xs truncate">
                  {res.pre_orders && res.pre_orders.length > 0
                    ? res.pre_orders.map(p => p.name).join(', ')
                    : <span className="opacity-30">—</span>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
