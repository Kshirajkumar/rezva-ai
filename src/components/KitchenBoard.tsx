'use client'

import { Clock, Users, UtensilsCrossed, Sparkles, Gift, Trash2, Loader2 } from 'lucide-react'
import type { Reservation, PreOrderItem } from '@/types'
import { formatTime } from '@/lib/utils/timeHelpers'
import { EditPreOrderModal } from './EditPreOrderModal'
import { deletePreOrderAction } from '@/app/actions'
import { useState } from 'react'

interface KitchenBoardProps {
  tickets: Reservation[]
}

function DeletePreOrderButton({ item }: { item: PreOrderItem }) {
  const [isDeleting, setIsDeleting] = useState(false)

  async function handleDelete() {
    if (!item.id) return
    // The user explicitly requested to NOT ask for confirmation here ("don't ask again confirmations")
    setIsDeleting(true)
    await deletePreOrderAction(item.id)
    setIsDeleting(false)
  }

  if (!item.id) return null

  return (
    <button
      onClick={handleDelete}
      disabled={isDeleting}
      className="text-red-500/60 hover:text-red-500 transition-colors p-1 rounded hover:bg-red-500/10 opacity-0 group-hover:opacity-100 disabled:opacity-50"
      title="Delete Item"
    >
      {isDeleting ? <Loader2 className="h-3 w-3 animate-spin" /> : <Trash2 className="h-3 w-3" />}
    </button>
  )
}

function OccasionBadge({ occasion }: { occasion: string }) {
  if (occasion === 'none') return null

  const badges: Record<string, { icon: typeof Gift; label: string; color: string }> = {
    birthday:        { icon: Gift,     label: 'Birthday',      color: 'bg-pink-500/10 text-pink-500 border-pink-500/20' },
    anniversary:     { icon: Sparkles, label: 'Anniversary',   color: 'bg-purple-500/10 text-purple-500 border-purple-500/20' },
    proposal:        { icon: Sparkles, label: 'Proposal',      color: 'bg-rose-500/10 text-rose-500 border-rose-500/20' },
    business_meeting:{ icon: Users,    label: 'Business',      color: 'bg-blue-500/10 text-blue-500 border-blue-500/20' },
    family_dinner:   { icon: Users,    label: 'Family Dinner', color: 'bg-green-500/10 text-green-500 border-green-500/20' },
  }

  const badge = badges[occasion]
  if (!badge) return null
  const Icon = badge.icon

  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold border ${badge.color}`}>
      <Icon className="h-3 w-3" />
      {badge.label}
    </span>
  )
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

export function KitchenBoard({ tickets }: KitchenBoardProps) {
  if (tickets.length === 0) {
    return (
      <div className="glass-card p-12 text-center animate-fade-in-up">
        <UtensilsCrossed className="h-12 w-12 mx-auto text-brand-gold/40 mb-4" />
        <p className="text-lg font-medium text-foreground">No pre-orders yet</p>
        <p className="text-sm text-muted-foreground mt-1">
          When guests place pre-orders through the AI, they&apos;ll appear here as tickets.
        </p>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5 stagger-children">
      {tickets.map((ticket) => (
        <div
          key={ticket.id}
          className="kanban-ticket glass-card overflow-hidden"
        >
          {/* Ticket Header */}
          <div className="px-5 pt-5 pb-3 border-b border-brand-border">
            <div className="flex items-start justify-between mb-2">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-semibold text-foreground text-base">{ticket.customer_name}</h3>
                  {ticket.is_fake && (
                    <span className="inline-flex items-center rounded bg-zinc-100 dark:bg-zinc-800 px-1.5 py-0.5 text-[10px] font-medium text-zinc-600 dark:text-zinc-400 border border-zinc-200 dark:border-zinc-700">
                      Demo Data
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5 text-brand-gold" />
                    {formatTime(ticket.time)}
                  </span>
                  <span className="flex items-center gap-1">
                    <Users className="h-3.5 w-3.5 text-brand-gold" />
                    {ticket.guest_count} guests
                  </span>
                </div>
              </div>
              <OccasionBadge occasion={ticket.occasion} />
            </div>
          </div>

          {/* Pre-order Items */}
          <div className="px-5 py-4 space-y-2.5">
            <p className="text-[11px] font-semibold uppercase tracking-widest text-brand-gold mb-3">
              Pre-Order Items
            </p>
            {ticket.pre_orders.map((item, idx) => (
              <div
                key={idx}
                className="group flex items-center justify-between py-2 px-3 rounded-lg bg-muted/50 border border-brand-border/50 hover:bg-muted transition-colors"
              >
                <div className="flex items-center gap-1">
                  <span className="text-sm font-medium text-foreground mr-2">{item.name}</span>
                  <EditPreOrderModal item={item} />
                  <DeletePreOrderButton item={item} />
                </div>
                <span className="text-xs font-bold text-brand-gold bg-brand-gold/10 px-2 py-0.5 rounded-full">
                  ×{item.quantity}
                </span>
              </div>
            ))}
          </div>

          {/* Ticket Footer */}
          <div className="px-5 py-3 border-t border-brand-border bg-muted/30 flex items-center justify-between">
            <span className="text-xs text-muted-foreground capitalize">
              {ticket.seating_preference.replace('_', ' ')} seating
            </span>
            <StatusBadge status={ticket.status} />
          </div>
        </div>
      ))}
    </div>
  )
}
