'use client'

import { useState, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { Plus, X, Loader2 } from 'lucide-react'
import { addManualCustomer } from '@/app/actions'

export function AddCustomerModal() {
  const [isOpen, setIsOpen] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    preferred_seating: 'standard',
    favorite_items: '',
  })

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setIsSubmitting(true)
    setError(null)

    const favoritesList = formData.favorite_items
      .split(',')
      .map(i => i.trim())
      .filter(i => i.length > 0)

    const res = await addManualCustomer({
      name: formData.name,
      phone: formData.phone,
      preferred_seating: formData.preferred_seating,
      favorite_items: favoritesList
    })

    if (res.success) {
      setIsOpen(false)
      setFormData({ name: '', phone: '', preferred_seating: 'standard', favorite_items: '' })
    } else {
      setError(res.error || 'Failed to add customer')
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
        New Guest
      </button>

      {isOpen && mounted && createPortal(
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="w-full max-w-md rounded-2xl bg-zinc-950 border border-brand-border shadow-2xl p-6 animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-xl font-semibold text-foreground">Add Guest to CRM</h2>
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
                <label className="text-xs font-medium text-foreground">Guest Name</label>
                <input required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full" placeholder="Jane Smith" />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-foreground">Phone Number</label>
                <input required value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} className="w-full" placeholder="+1987654321" />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-foreground">Preferred Seating</label>
                <select value={formData.preferred_seating} onChange={e => setFormData({...formData, preferred_seating: e.target.value})} className="w-full">
                  <option value="standard">Standard</option>
                  <option value="window">Window</option>
                  <option value="outdoor">Outdoor</option>
                  <option value="bar">Bar</option>
                  <option value="private_corner">Private Corner</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-foreground">Favorite Items (comma separated)</label>
                <input value={formData.favorite_items} onChange={e => setFormData({...formData, favorite_items: e.target.value})} className="w-full" placeholder="Truffle Risotto, Wagyu A5" />
              </div>

              <div className="pt-4 flex justify-end gap-3">
                <button type="button" onClick={() => setIsOpen(false)} className="px-4 py-2 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
                  Cancel
                </button>
                <button disabled={isSubmitting} type="submit" className="inline-flex items-center justify-center gap-2 rounded-lg bg-brand-gold px-4 py-2 text-sm font-semibold text-brand-black transition-all hover:bg-brand-gold/90 disabled:opacity-50">
                  {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Save Guest'}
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
