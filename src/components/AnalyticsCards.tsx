'use client'

import { Users, CalendarCheck, Ban, TrendingUp, TrendingDown } from 'lucide-react'

interface AnalyticsCardsProps {
  stats: {
    total_today: number
    guests_today: number
    cancelled_today: number
  } | null
}

export function AnalyticsCards({ stats }: AnalyticsCardsProps) {
  const cards = [
    {
      title: 'Total Reservations',
      value: stats?.total_today ?? 0,
      icon: CalendarCheck,
      trend: '+2 from yesterday',
      trendIcon: TrendingUp,
      trendColor: 'text-success',
    },
    {
      title: 'Guests Expected',
      value: stats?.guests_today ?? 0,
      icon: Users,
      trend: '89% capacity',
      trendIcon: TrendingUp,
      trendColor: 'text-brand-gold',
    },
    {
      title: 'Cancellations',
      value: stats?.cancelled_today ?? 0,
      icon: Ban,
      trend: '-1 from yesterday',
      trendIcon: TrendingDown,
      trendColor: 'text-danger',
    },
  ]

  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-3 mb-8 stagger-children">
      {cards.map((card) => {
        const Icon = card.icon
        const TrendIcon = card.trendIcon
        return (
          <div
            key={card.title}
            className="glass-card group relative overflow-hidden p-6"
          >
            {/* Subtle gold glow on hover */}
            <div className="absolute -inset-4 z-0 opacity-0 blur-3xl transition-all duration-700 group-hover:opacity-100 bg-brand-gold/5" />

            <div className="relative z-10 flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">{card.title}</p>
                <p className="font-playfair mt-2 text-4xl font-semibold tracking-tight text-foreground">
                  {card.value}
                </p>
              </div>
              <div className="rounded-xl bg-brand-gold/10 p-3 ring-1 ring-brand-gold/20 group-hover:ring-brand-gold/40 group-hover:bg-brand-gold/15 transition-all duration-300">
                <Icon className="h-6 w-6 text-brand-gold" />
              </div>
            </div>
            <div className="relative z-10 mt-4 flex items-center gap-1.5 text-xs">
              <TrendIcon className={`h-3.5 w-3.5 ${card.trendColor}`} />
              <span className={card.trendColor}>{card.trend}</span>
            </div>
          </div>
        )
      })}
    </div>
  )
}
