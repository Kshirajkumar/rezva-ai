'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { LayoutDashboard, CalendarDays, UtensilsCrossed, Users, Settings, Sparkles } from 'lucide-react'
import { ThemeToggle } from './ThemeToggle'

const navItems = [
  { name: 'Dashboard', href: '/', icon: LayoutDashboard },
  { name: 'Reservations', href: '/reservations', icon: CalendarDays },
  { name: 'Kitchen', href: '/kitchen', icon: UtensilsCrossed },
  { name: 'Customers', href: '/customers', icon: Users },
  { name: 'Agent', href: '/agent', icon: Sparkles },
  { name: 'Settings', href: '/settings', icon: Settings },
]

export function Sidebar() {
  const pathname = usePathname()

  return (
    <div className="flex h-screen w-64 flex-col bg-brand-surface border-r border-brand-border px-4 py-8 shrink-0">
      {/* Logo */}
      <div className="flex items-center gap-2 px-2 mb-10">
        <div className="h-9 w-9 rounded-lg bg-brand-gold/15 flex items-center justify-center border border-brand-gold/25">
          <Sparkles className="h-5 w-5 text-brand-gold" />
        </div>
        <h1 className="font-playfair text-2xl font-bold tracking-tight">
          <span className="text-brand-gold">Rezva</span>
          <span className="text-foreground">AI</span>
        </h1>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon
          const isActive = pathname === item.href
          return (
            <Link
              key={item.name}
              href={item.href}
              className={`group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200 relative overflow-hidden ${
                isActive
                  ? 'bg-brand-gold/10 text-brand-gold'
                  : 'text-muted-foreground hover:bg-brand-gold/5 hover:text-foreground'
              }`}
            >
              {/* Active indicator bar */}
              {isActive && (
                <div className="absolute left-0 top-1/2 -translate-y-1/2 h-6 w-[3px] rounded-r-full bg-brand-gold" />
              )}
              <Icon className={`h-5 w-5 transition-colors ${isActive ? 'text-brand-gold' : 'group-hover:text-brand-gold/70'}`} />
              {item.name}
            </Link>
          )
        })}
      </nav>

      {/* Footer */}
      <div className="mt-auto flex items-center justify-between border-t border-brand-border pt-4 px-2">
        <div className="flex items-center gap-3">
          <div className="h-8 w-8 rounded-full bg-brand-gold/15 flex items-center justify-center border border-brand-gold/25">
            <span className="text-xs font-bold text-brand-gold">AD</span>
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-medium text-foreground">Admin User</span>
            <span className="text-xs text-muted-foreground">{"L'Éclat Restaurant"}</span>
          </div>
        </div>
        <ThemeToggle />
      </div>
    </div>
  )
}
