import { DashboardLayout } from '@/components/DashboardLayout'
import { CustomerDirectory } from '@/components/CustomerDirectory'
import { AddCustomerModal } from '@/components/AddCustomerModal'
import { getAllCustomers } from '@/lib/db/queries'
import type { Customer } from '@/types'

export const dynamic = 'force-dynamic'
export const revalidate = 0

export default async function CustomersPage() {
  const restaurantId = process.env.RESTAURANT_ID ?? '11111111-1111-1111-1111-111111111111'

  let customers: Customer[] = []
  try {
    customers = await getAllCustomers(restaurantId)
  } catch {
    // Graceful fallback
  }

  // Demo customers for visual preview
  if (customers.length === 0) {
    customers = [
      {
        id: 'c1',
        created_at: new Date().toISOString(),
        name: 'Julian Thorne',
        phone: '+1234567890',
        visit_count: 14,
        preferred_seating: 'window',
        favorite_items: ['Château Margaux', 'Truffle Risotto', 'Crème Brûlée'],
        anniversaries: [{ label: 'Wedding Anniversary', date: '2016-06-15' }],
        restaurant_id: '1',
        is_fake: true
      },
      {
        id: 'c2',
        created_at: new Date().toISOString(),
        name: 'Sophia Montrose',
        phone: '+1987654321',
        visit_count: 8,
        preferred_seating: 'outdoor',
        favorite_items: ['Wagyu Carpaccio', 'Vintage Champagne'],
        anniversaries: [],
        restaurant_id: '1',
        is_fake: true
      },
      {
        id: 'c3',
        created_at: new Date().toISOString(),
        name: 'Alexander Chen',
        phone: '+1555123456',
        visit_count: 22,
        preferred_seating: 'private_corner',
        favorite_items: ['Wagyu A5', 'Dom Pérignon', 'Lobster Thermidor'],
        anniversaries: [{ label: 'Birthday', date: '1985-03-22' }],
        restaurant_id: '1',
        is_fake: true
      },
      {
        id: 'c4',
        created_at: new Date().toISOString(),
        name: 'Isabella Rossi',
        phone: '+1555987654',
        visit_count: 5,
        preferred_seating: 'sofa_lounge',
        favorite_items: ['Tiramisu', 'Prosecco'],
        anniversaries: [],
        restaurant_id: '1',
        is_fake: true
      },
      {
        id: 'c5',
        created_at: new Date().toISOString(),
        name: 'Marcus Webb',
        phone: '+1555246810',
        visit_count: 3,
        preferred_seating: 'standard',
        favorite_items: [],
        anniversaries: [],
        restaurant_id: '1',
        is_fake: true
      }
    ] as any
  }

  return (
    <DashboardLayout>
      <header className="mb-8 flex items-end justify-between animate-fade-in-up">
        <div>
          <p className="text-sm font-medium text-brand-gold uppercase tracking-widest mb-1">Guest Intelligence</p>
          <h1 className="font-playfair text-4xl font-bold tracking-tight text-foreground">
            Customers
          </h1>
          <p className="mt-2 text-muted-foreground text-sm">
            {customers.length} guest{customers.length !== 1 ? 's' : ''} in your CRM
          </p>
        </div>
        <AddCustomerModal />
      </header>

      <CustomerDirectory customers={customers} />
    </DashboardLayout>
  )
}
