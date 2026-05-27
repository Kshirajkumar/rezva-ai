import { DashboardLayout } from '@/components/DashboardLayout'
import { SettingsForm } from '@/components/SettingsForm'
import { getRestaurant } from '@/lib/db/queries'
import type { Restaurant } from '@/types'

export const dynamic = 'force-dynamic'
export const revalidate = 0

export default async function SettingsPage() {
  const restaurantId = process.env.RESTAURANT_ID ?? '11111111-1111-1111-1111-111111111111'

  let restaurant: Restaurant | null = null
  try {
    restaurant = await getRestaurant(restaurantId)
  } catch {
    // Graceful fallback
  }

  // Demo restaurant config
  const config: Restaurant = restaurant ?? {
    id: restaurantId,
    name: "L'Éclat Restaurant",
    phone_number: '+1 (555) 000-0000',
    vapi_assistant_id: '',
    timezone: 'Asia/Kolkata',
    breakfast_start: '07:00',
    lunch_start: '12:00',
    dinner_start: '17:00',
    late_night_start: '22:00',
  }

  return (
    <DashboardLayout>
      <header className="mb-8 animate-fade-in-up">
        <p className="text-sm font-medium text-brand-gold uppercase tracking-widest mb-1">Configuration</p>
        <h1 className="font-playfair text-4xl font-bold tracking-tight text-foreground">
          Settings
        </h1>
        <p className="mt-2 text-muted-foreground text-sm">
          Manage your restaurant profile and AI integration
        </p>
      </header>

      <SettingsForm restaurant={config} />
    </DashboardLayout>
  )
}
