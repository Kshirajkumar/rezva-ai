'use server'

import { revalidatePath } from 'next/cache'
import { updateRestaurant } from '@/lib/db/queries'
import type { Restaurant } from '@/types'

export async function updateRestaurantSettingsAction(
  restaurantId: string, 
  updates: Partial<Omit<Restaurant, 'id' | 'created_at'>>
) {
  try {
    await updateRestaurant(restaurantId, updates)
    revalidatePath('/settings')
    return { success: true }
  } catch (error: any) {
    console.error('Failed to update settings:', error)
    return { success: false, error: error.message }
  }
}
