'use client'

import { useState, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { Plus, X, Loader2 } from 'lucide-react'
import { addManualReservation } from '@/app/actions'

function getLocalDateInputValue(date = new Date()) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function AddReservationModal() {
  const [isOpen, setIsOpen] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  const [formData, setFormData] = useState({
    customer_name: '',
    customer_phone: '',
    date: getLocalDateInputValue(),
    time: '19:00',
    guest_count: '2',
    meal_type: 'dinner',
    seating_preference: 'standard',
    occasion: 'none',
    occasion_notes: '',
    status: 'confirmed',
  })

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setIsSubmitting(true)
    setError(null)

    const res = await addManualReservation({
      ...formData,
      guest_count: parseInt(formData.guest_count, 10)
    })

    if (res.success) {
      setIsOpen(false)
      // Reset form
      setFormData({
        customer_name: '',
        customer_phone: '',
        date: getLocalDateInputValue(),
        time: '19:00',
        guest_count: '2',
        meal_type: 'dinner',
        seating_preference: 'standard',
        occasion: 'none',
        occasion_notes: '',
        status: 'confirmed',
      })
    } else {
      setError(res.error || 'Failed to add reservation')
    }
    setIsSubmitting(false)
  }

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="inline-flex items-center justify-center gap-2 rounded-lg bg-brand-gold px-4 py-2 text-sm font-semibold text-brand-black transition-all hover:bg-brand-gold/90 hover:scale-[1.02] active:scale-[0.98]"
      >
        <Plus className="h-4 w-4" />
        New Reservation
      </button>

      {isOpen && mounted && createPortal(
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="w-full max-w-lg rounded-2xl bg-zinc-950 border border-brand-border shadow-2xl p-6 animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-xl font-semibold text-foreground">Add Reservation</h2>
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
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-foreground">Guest Name</label>
                  <input required value={formData.customer_name} onChange={e => setFormData({...formData, customer_name: e.target.value})} className="w-full" placeholder="John Doe" />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-foreground">Phone Number</label>
                  <input required value={formData.customer_phone} onChange={e => setFormData({...formData, customer_phone: e.target.value})} className="w-full" placeholder="+1234567890" />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-foreground">Date</label>
                  <input required type="date" value={formData.date} onChange={e => setFormData({...formData, date: e.target.value})} className="w-full" />
                  <p className="text-xs text-muted-foreground">You can add reservations for today or any future date, including next month.</p>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-foreground">Time</label>
                  <input required type="time" value={formData.time} onChange={e => setFormData({...formData, time: e.target.value})} className="w-full" />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-foreground">Guests</label>
                  <input required type="number" min="1" value={formData.guest_count} onChange={e => setFormData({...formData, guest_count: e.target.value})} className="w-full" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-foreground">Meal Type</label>
                  <select value={formData.meal_type} onChange={e => setFormData({...formData, meal_type: e.target.value})} className="w-full">
                    <option value="breakfast">Breakfast</option>
                    <option value="lunch">Lunch</option>
                    <option value="dinner">Dinner</option>
                    <option value="late_night">Late Night</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-foreground">Seating</label>
                  <select value={formData.seating_preference} onChange={e => setFormData({...formData, seating_preference: e.target.value})} className="w-full">
                    <option value="standard">Standard</option>
                    <option value="window">Window</option>
                    <option value="outdoor">Outdoor</option>
                    <option value="bar">Bar</option>
                    <option value="private_corner">Private Corner</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-foreground">Occasion</label>
                  <select value={formData.occasion} onChange={e => setFormData({...formData, occasion: e.target.value})} className="w-full">
                    <option value="none">None</option>
                    <option value="birthday">Birthday</option>
                    <option value="anniversary">Anniversary</option>
                    <option value="date">Date</option>
                    <option value="business_meeting">Business</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-foreground">Status</label>
                  <select value={formData.status} onChange={e => setFormData({...formData, status: e.target.value})} className="w-full">
                    <option value="confirmed">Confirmed</option>
                    <option value="pending">Pending</option>
                    <option value="cancelled">Cancelled</option>
                    <option value="completed">Completed</option>
                    <option value="no_show">No Show</option>
                  </select>
                </div>
                <div className="space-y-1.5 col-span-2">
                  <label className="text-xs font-medium text-foreground">Notes</label>
                  <input value={formData.occasion_notes} onChange={e => setFormData({...formData, occasion_notes: e.target.value})} className="w-full" placeholder="Optional notes" />
                </div>
              </div>

              <div className="pt-4 flex justify-end gap-3">
                <button type="button" onClick={() => setIsOpen(false)} className="px-4 py-2 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
                  Cancel
                </button>
                <button disabled={isSubmitting} type="submit" className="inline-flex items-center justify-center gap-2 rounded-lg bg-brand-gold px-4 py-2 text-sm font-semibold text-brand-black transition-all hover:bg-brand-gold/90 disabled:opacity-50">
                  {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Save Reservation'}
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
