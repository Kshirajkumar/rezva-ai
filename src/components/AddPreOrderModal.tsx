'use client'

import { useState, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { Plus, X, Loader2, Minus } from 'lucide-react'
import { addKitchenPreOrder } from '@/app/actions'
import type { Reservation } from '@/types'

function formatReservationDate(date: string) {
  return new Date(`${date}T00:00:00`).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

export function AddPreOrderModal({ availableReservations }: { availableReservations: Reservation[] }) {
  const [isOpen, setIsOpen] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [selectedRes, setSelectedRes] = useState<string>('')
  const [search, setSearch] = useState('')
  const [items, setItems] = useState<{ name: string; quantity: number }[]>([{ name: '', quantity: 1 }])
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!selectedRes) {
      setError('Please select a reservation')
      return
    }

    const validItems = items.filter(i => i.name.trim().length > 0)
    if (validItems.length === 0) {
      setError('Please add at least one item')
      return
    }

    setIsSubmitting(true)
    setError(null)

    const res = await addKitchenPreOrder(selectedRes, validItems)

    if (res.success) {
      setIsOpen(false)
      setSelectedRes('')
      setItems([{ name: '', quantity: 1 }])
    } else {
      setError(res.error || 'Failed to add pre-order')
    }
    setIsSubmitting(false)
  }

  const filteredReservations = availableReservations.filter((reservation) => {
    const query = search.trim().toLowerCase()
    if (!query) return true

    const haystack = [
      reservation.customer_name,
      reservation.date,
      reservation.time.slice(0, 5),
      formatReservationDate(reservation.date),
    ].join(' ').toLowerCase()

    return haystack.includes(query)
  })

  const selectedReservation = availableReservations.find((reservation) => reservation.id === selectedRes)

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="inline-flex items-center justify-center gap-2 rounded-lg bg-brand-gold px-4 py-2 text-sm font-semibold text-brand-black transition-all hover:bg-brand-gold/90 hover:scale-[1.02] active:scale-[0.98]"
      >
        <Plus className="h-4 w-4" />
        Add Pre-Order
      </button>

      {isOpen && mounted && createPortal(
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="w-full max-w-lg rounded-2xl bg-zinc-950 border border-brand-border shadow-2xl p-6 animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-xl font-semibold text-foreground">Add Pre-Order to Ticket</h2>
              <button onClick={() => setIsOpen(false)} className="text-muted-foreground hover:text-foreground transition-colors p-1 rounded-full hover:bg-zinc-900">
                <X className="h-5 w-5" />
              </button>
            </div>

            {error && (
              <div className="mb-4 p-3 rounded-lg bg-danger/10 border border-danger/20 text-danger text-sm">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-foreground">Select Reservation</label>
                {availableReservations.length === 0 ? (
                  <p className="text-sm text-warning">No upcoming reservations found. Add a reservation first, including next month bookings.</p>
                ) : (
                  <div className="space-y-3">
                    <input
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      className="w-full"
                      placeholder="Search by guest name, date, or time"
                    />
                    <select
                      required
                      value={selectedRes}
                      onChange={(e) => setSelectedRes(e.target.value)}
                      className="w-full"
                    >
                      <option value="" disabled>-- Select the nearest reservation --</option>
                      {filteredReservations.map((reservation) => (
                        <option key={reservation.id} value={reservation.id}>
                          {formatReservationDate(reservation.date)} at {reservation.time.slice(0, 5)} - {reservation.customer_name} ({reservation.guest_count} guests)
                        </option>
                      ))}
                    </select>
                    {filteredReservations.length === 0 && (
                      <p className="text-sm text-muted-foreground">No reservations match that search.</p>
                    )}
                  </div>
                )}
              </div>

              {selectedReservation && (
                <div className="rounded-xl border border-brand-border bg-zinc-900/60 p-4 text-sm text-muted-foreground">
                  <p className="font-medium text-foreground">{selectedReservation.customer_name}</p>
                  <p>
                    {formatReservationDate(selectedReservation.date)} at {selectedReservation.time.slice(0, 5)}
                  </p>
                  <p>
                    {selectedReservation.guest_count} guests · {selectedReservation.status}
                  </p>
                </div>
              )}

              <div className="space-y-3 pt-2">
                <label className="text-xs font-medium text-foreground">Order Items</label>
                {items.map((item, idx) => (
                  <div key={idx} className="flex gap-3 items-start">
                    <input
                      required
                      placeholder="e.g. Truffle Risotto"
                      value={item.name}
                      onChange={(e) => {
                        const newItems = [...items]
                        newItems[idx].name = e.target.value
                        setItems(newItems)
                      }}
                      className="flex-1"
                    />
                    <input
                      required
                      type="number"
                      min="1"
                      value={item.quantity}
                      onChange={(e) => {
                        const newItems = [...items]
                        newItems[idx].quantity = parseInt(e.target.value) || 1
                        setItems(newItems)
                      }}
                      className="w-20"
                    />
                    {items.length > 1 && (
                      <button
                        type="button"
                        onClick={() => setItems(items.filter((_, i) => i !== idx))}
                        className="p-2 text-muted-foreground hover:text-danger hover:bg-danger/10 rounded-lg transition-colors"
                      >
                        <Minus className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                ))}
                
                <button
                  type="button"
                  onClick={() => setItems([...items, { name: '', quantity: 1 }])}
                  className="text-xs font-medium text-brand-gold hover:underline"
                >
                  + Add another item
                </button>
              </div>

              <div className="pt-4 flex justify-end gap-3">
                <button type="button" onClick={() => setIsOpen(false)} className="px-4 py-2 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
                  Cancel
                </button>
                <button disabled={isSubmitting || availableReservations.length === 0} type="submit" className="inline-flex items-center justify-center gap-2 rounded-lg bg-brand-gold px-4 py-2 text-sm font-semibold text-brand-black transition-all hover:bg-brand-gold/90 disabled:opacity-50">
                  {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Confirm Pre-Order'}
                </button>
              </div>
            </form>
          </div>
        </div>,
        document.body
      )}
    </>
  )
}
