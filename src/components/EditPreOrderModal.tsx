'use client'

import { useState, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { Edit2, X, Loader2, Trash2 } from 'lucide-react'
import { editPreOrderAction, deletePreOrderAction } from '@/app/actions'
import type { PreOrderItem } from '@/types'

export function EditPreOrderModal({ item }: { item: PreOrderItem }) {
  const [isOpen, setIsOpen] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  const [formData, setFormData] = useState({
    name: item.name,
    quantity: item.quantity.toString()
  })

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!item.id) return
    setIsSubmitting(true)
    setError(null)

    const res = await editPreOrderAction(item.id, {
      item_name: formData.name,
      quantity: parseInt(formData.quantity, 10)
    })

    if (res.success) {
      setIsOpen(false)
    } else {
      setError(res.error || 'Failed to update pre-order')
    }
    setIsSubmitting(false)
  }


  // If this is a fake item without an ID, we don't allow editing it
  if (!item.id) return null

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="text-brand-gold/60 hover:text-brand-gold transition-colors p-1 rounded hover:bg-brand-gold/10 opacity-0 group-hover:opacity-100"
        title="Edit Item"
      >
        <Edit2 className="h-3 w-3" />
      </button>

      {isOpen && mounted && createPortal(
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="w-full max-w-sm rounded-2xl bg-zinc-950 border border-brand-border shadow-2xl p-6 animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-xl font-semibold text-foreground">Edit Pre-Order</h2>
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
                <label className="text-xs font-medium text-foreground">Item Name</label>
                <input required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full rounded-lg bg-muted/50 border border-brand-border px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-brand-gold/30 focus:border-brand-gold/40 transition-all" />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-foreground">Quantity</label>
                <input required type="number" min="1" value={formData.quantity} onChange={e => setFormData({...formData, quantity: e.target.value})} className="w-full rounded-lg bg-muted/50 border border-brand-border px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-brand-gold/30 focus:border-brand-gold/40 transition-all" />
              </div>

              <div className="pt-4 flex justify-end gap-3">
                <button type="button" onClick={() => setIsOpen(false)} className="px-4 py-2 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
                  Cancel
                </button>
                <button disabled={isSubmitting} type="submit" className="inline-flex items-center justify-center gap-2 rounded-lg bg-brand-gold px-4 py-2 text-sm font-semibold text-brand-black transition-all hover:bg-brand-gold/90 disabled:opacity-50">
                  {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Save Changes'}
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
