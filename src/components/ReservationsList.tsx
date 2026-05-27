'use client'

import { useState, useMemo, Fragment } from 'react'
import { Search, Filter, Calendar } from 'lucide-react'
import type { Reservation } from '@/types'
import { formatTime } from '@/lib/utils/timeHelpers'

interface ReservationsListProps {
  reservations: Reservation[]
}

function StatusBadge({ status }: { status: Reservation['status'] }) {
  const styles: Record<string, string> = {
    confirmed: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20 shadow-[0_0_10px_rgba(16,185,129,0.2)]',
    pending:   'bg-amber-500/10 text-amber-500 border-amber-500/20 shadow-[0_0_10px_rgba(245,158,11,0.2)]',
    cancelled: 'bg-red-500/10 text-red-500 border-red-500/20 shadow-[0_0_10px_rgba(239,68,68,0.2)]',
    completed: 'bg-zinc-500/10 text-zinc-500 border-zinc-500/20',
    no_show:   'bg-purple-500/10 text-purple-500 border-purple-500/20 shadow-[0_0_10px_rgba(168,85,247,0.2)]',
  }

  const dotColors: Record<string, string> = {
    confirmed: 'bg-emerald-500',
    pending:   'bg-amber-500',
    cancelled: 'bg-red-500',
    completed: 'bg-zinc-500',
    no_show:   'bg-purple-500',
  }

  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider border ${styles[status] ?? styles.pending}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${dotColors[status] ?? 'bg-amber-500'} ${status !== 'completed' ? 'animate-pulse' : ''}`} />
      {status.replace('_', ' ')}
    </span>
  )
}

import { EditReservationModal } from './EditReservationModal'
import { deleteReservationAction } from '@/app/actions'
import { Trash2, Loader2 } from 'lucide-react'

function DeleteReservationButton({ id }: { id: string }) {
  const [isDeleting, setIsDeleting] = useState(false)

  async function handleDelete() {
    // The user requested to NOT ask for confirmation in a small card, but here it's for the *whole* reservation.
    // "fir deleting the whole pre order card then ask confirmations again"
    if (!confirm('Are you sure you want to delete this reservation?')) return
    setIsDeleting(true)
    await deleteReservationAction(id)
    setIsDeleting(false)
  }

  return (
    <button
      onClick={handleDelete}
      disabled={isDeleting}
      className="text-red-500/60 hover:text-red-500 transition-colors p-1.5 rounded hover:bg-red-500/10 disabled:opacity-50"
      title="Delete Reservation"
    >
      {isDeleting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
    </button>
  )
}

export function ReservationsList({ reservations }: ReservationsListProps) {
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [dateFilter, setDateFilter] = useState<string>('')

  const todayStr = new Date().toISOString().split('T')[0]

  const filtered = useMemo(() => {
    let result = reservations.filter((r) => {
      const matchesSearch = search === '' || 
        r.customer_name.toLowerCase().includes(search.toLowerCase()) ||
        r.customer_phone.includes(search)
      const matchesStatus = statusFilter === 'all' || r.status === statusFilter
      const matchesDate = dateFilter === '' || r.date === dateFilter
      return matchesSearch && matchesStatus && matchesDate
    })

    // Sort by date then time
    result.sort((a, b) => {
      const dateA = new Date(`${a.date}T${a.time}`).getTime()
      const dateB = new Date(`${b.date}T${b.time}`).getTime()
      return dateA - dateB
    })

    return result
  }, [reservations, search, statusFilter, dateFilter])

  return (
    <div className="space-y-5">
      {/* Filters */}
      <div className="glass-card p-4 animate-fade-in-up" style={{ animationDelay: '100ms' }}>
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
          {/* Search */}
          <div className="relative md:col-span-6 lg:col-span-7">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none z-10" />
            <input
              type="text"
              placeholder="Search by name or phone..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full !pl-12"
            />
          </div>

          {/* Status Filter */}
          <div className="relative md:col-span-3 lg:col-span-2">
            <Filter className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none z-10" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full !pl-12"
            >
              <option value="all">All Status</option>
              <option value="confirmed">Confirmed</option>
              <option value="pending">Pending</option>
              <option value="cancelled">Cancelled</option>
              <option value="completed">Completed</option>
              <option value="no_show">No Show</option>
            </select>
          </div>

          {/* Date Filter */}
          <div className="relative md:col-span-3 lg:col-span-3">
            <Calendar className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none z-10" />
            <input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="w-full !pl-12"
            />
          </div>
        </div>
      </div>

      {/* Results count */}
      <p className="text-xs text-muted-foreground px-1">
        Showing {filtered.length} of {reservations.length} reservations
      </p>

      {/* Table */}
      <div className="glass-card overflow-hidden animate-fade-in-up" style={{ animationDelay: '200ms' }}>
        {filtered.length === 0 ? (
          <div className="p-12 text-center">
            <Search className="h-10 w-10 mx-auto text-muted-foreground/30 mb-3" />
            <p className="text-muted-foreground">No reservations match your filters.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-muted/50 text-xs uppercase tracking-wider text-muted-foreground border-b border-brand-border">
                <tr>
                  <th className="px-5 py-3.5 font-medium">Date</th>
                  <th className="px-5 py-3.5 font-medium">Time</th>
                  <th className="px-5 py-3.5 font-medium">Guest</th>
                  <th className="px-5 py-3.5 font-medium">Phone</th>
                  <th className="px-5 py-3.5 font-medium">Party</th>
                  <th className="px-5 py-3.5 font-medium">Meal</th>
                  <th className="px-5 py-3.5 font-medium">Status</th>
                  <th className="px-5 py-3.5 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-border/50">
                {filtered.map((res, index) => {
                  const isFuture = res.date > todayStr;
                  const previousWasPastOrToday = index === 0 ? !isFuture : filtered[index - 1].date <= todayStr;
                  const showHeader = isFuture && (index === 0 || previousWasPastOrToday);

                  return (
                    <Fragment key={res.id}>
                      {showHeader && (
                        <tr>
                          <td colSpan={8} className="px-5 py-4 bg-muted/20 border-y border-brand-border/50">
                            <span className="text-xs font-semibold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                              Upcoming Bookings
                              <div className="h-px bg-brand-border flex-1 ml-4"></div>
                            </span>
                          </td>
                        </tr>
                      )}
                      <tr className={`group transition-colors duration-150 hover:bg-brand-gold/[0.03] ${isFuture ? 'opacity-60' : ''}`}>
                        <td className="px-5 py-3.5 text-foreground whitespace-nowrap font-medium">
                          {new Date(res.date + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                        </td>
                        <td className="px-5 py-3.5 text-brand-gold whitespace-nowrap font-medium">
                          {formatTime(res.time)}
                        </td>
                        <td className="px-5 py-3.5 text-foreground whitespace-nowrap font-medium">
                          <div className="flex items-center gap-2">
                            {res.customer_name}
                            {res.is_fake && (
                              <span className="inline-flex items-center rounded bg-zinc-100 dark:bg-zinc-800 px-1.5 py-0.5 text-[10px] font-medium text-zinc-600 dark:text-zinc-400 border border-zinc-200 dark:border-zinc-700">
                                Demo Data
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="px-5 py-3.5 text-muted-foreground whitespace-nowrap text-xs">
                          {res.customer_phone}
                        </td>
                        <td className="px-5 py-3.5 text-muted-foreground whitespace-nowrap">
                          {res.guest_count}
                        </td>
                        <td className="px-5 py-3.5 whitespace-nowrap">
                          <span className="capitalize text-xs text-muted-foreground">{res.meal_type.replace('_', ' ')}</span>
                        </td>
                        <td className="px-5 py-3.5 whitespace-nowrap">
                          <StatusBadge status={res.status} />
                        </td>
                        <td className="px-5 py-3.5 whitespace-nowrap text-right">
                          <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            <EditReservationModal reservation={res} />
                            <DeleteReservationButton id={res.id} />
                          </div>
                        </td>
                      </tr>
                    </Fragment>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
