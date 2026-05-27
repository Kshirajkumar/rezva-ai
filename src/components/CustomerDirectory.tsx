'use client'

import { useState, useMemo } from 'react'
import { Search, Phone, MapPin, Heart, Gift, Star, Users } from 'lucide-react'
import type { Customer } from '@/types'

interface CustomerDirectoryProps {
  customers: Customer[]
}

function VIPBadge({ visitCount }: { visitCount: number }) {
  if (visitCount >= 20) {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-brand-gold/15 text-brand-gold border border-brand-gold/25">
        <Star className="h-3 w-3 fill-brand-gold" />
        Platinum
      </span>
    )
  }
  if (visitCount >= 10) {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-brand-gold/10 text-brand-gold border border-brand-gold/20">
        <Star className="h-3 w-3" />
        Gold
      </span>
    )
  }
  if (visitCount >= 5) {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-muted text-muted-foreground border border-brand-border">
        Regular
      </span>
    )
  }
  return null
}

import { EditCustomerModal } from './EditCustomerModal'

export function CustomerDirectory({ customers }: CustomerDirectoryProps) {
  const [search, setSearch] = useState('')

  const filtered = useMemo(() => {
    if (search === '') return customers
    const q = search.toLowerCase()
    return customers.filter(
      (c) => c.name.toLowerCase().includes(q) || c.phone.includes(q)
    )
  }, [customers, search])

  if (customers.length === 0) {
    return (
      <div className="glass-card p-12 text-center animate-fade-in-up">
        <Users className="h-12 w-12 mx-auto text-brand-gold/40 mb-4" />
        <p className="text-lg font-medium text-foreground">No customers yet</p>
        <p className="text-sm text-muted-foreground mt-1">
          Customers are automatically added when the AI handles their reservations.
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-5">
      {/* Search */}
      <div className="glass-card p-4 animate-fade-in-up" style={{ animationDelay: '100ms' }}>
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
          <input
            type="text"
            placeholder="Search guests by name or phone..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-11"
          />
        </div>
      </div>

      {/* Customer Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 stagger-children">
        {filtered.map((customer) => (
          <div key={customer.id} className="glass-card p-5 group">
            {/* Header */}
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="h-11 w-11 rounded-full bg-brand-gold/15 flex items-center justify-center border border-brand-gold/25 group-hover:bg-brand-gold/25 transition-colors">
                  <span className="text-sm font-bold text-brand-gold">
                    {customer.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                  </span>
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-foreground">{customer.name}</h3>
                    {customer.is_fake && (
                      <span className="inline-flex items-center rounded bg-zinc-100 dark:bg-zinc-800 px-1.5 py-0.5 text-[10px] font-medium text-zinc-600 dark:text-zinc-400 border border-zinc-200 dark:border-zinc-700">
                        Demo Data
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-1 text-xs text-muted-foreground mt-0.5">
                    <Phone className="h-3 w-3" />
                    {customer.phone}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <VIPBadge visitCount={customer.visit_count} />
                <EditCustomerModal customer={customer} />
              </div>
            </div>

            {/* Stats Row */}
            <div className="grid grid-cols-3 gap-3 mb-4">
              <div className="rounded-lg bg-muted/50 p-2.5 text-center border border-brand-border/50">
                <p className="text-lg font-bold text-foreground">{customer.visit_count}</p>
                <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Visits</p>
              </div>
              <div className="rounded-lg bg-muted/50 p-2.5 text-center border border-brand-border/50">
                <p className="text-sm font-medium text-foreground capitalize flex items-center justify-center gap-1">
                  <MapPin className="h-3 w-3 text-brand-gold" />
                  {(customer.preferred_seating ?? 'Any').replace('_', ' ')}
                </p>
                <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Seating</p>
              </div>
              <div className="rounded-lg bg-muted/50 p-2.5 text-center border border-brand-border/50">
                <p className="text-lg font-bold text-foreground">{customer.favorite_items?.length ?? 0}</p>
                <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Favorites</p>
              </div>
            </div>

            {/* Favorites */}
            {customer.favorite_items && customer.favorite_items.length > 0 && (
              <div className="mb-3">
                <p className="text-[10px] uppercase tracking-widest text-brand-gold font-semibold mb-1.5 flex items-center gap-1">
                  <Heart className="h-3 w-3" /> Favorite Items
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {customer.favorite_items.map((item, i) => (
                    <span
                      key={i}
                      className="px-2 py-0.5 rounded-full text-[11px] bg-brand-gold/8 text-foreground/80 border border-brand-border/50"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Anniversaries */}
            {customer.anniversaries && customer.anniversaries.length > 0 && (
              <div>
                <p className="text-[10px] uppercase tracking-widest text-purple-500 font-semibold mb-1.5 flex items-center gap-1">
                  <Gift className="h-3 w-3" /> Special Dates
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {customer.anniversaries.map((ann, i) => (
                    <span
                      key={i}
                      className="px-2 py-0.5 rounded-full text-[11px] bg-purple-500/10 text-purple-500 dark:text-purple-400 border border-purple-500/20"
                    >
                      {ann.label} · {new Date(ann.date + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="glass-card p-8 text-center">
          <Search className="h-8 w-8 mx-auto text-muted-foreground/30 mb-2" />
          <p className="text-muted-foreground">No guests match your search.</p>
        </div>
      )}
    </div>
  )
}
