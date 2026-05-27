import type { MealType } from '@/types'

/**
 * Determines meal type based on the time string (HH:MM).
 * Breakfast: 06:00 – 11:59
 * Lunch:     12:00 – 16:59
 * Dinner:    17:00 – 21:59
 * Late Night: 22:00 – 05:59
 */
export function getMealType(time: string): MealType {
  const [hourStr] = time.split(':')
  const hour = parseInt(hourStr, 10)

  if (hour >= 6 && hour < 12)  return 'breakfast'
  if (hour >= 12 && hour < 17) return 'lunch'
  if (hour >= 17 && hour < 22) return 'dinner'
  return 'late_night'
}

/**
 * Formats a time string to 12-hour format for display.
 * e.g. "13:30" → "1:30 PM"
 */
export function formatTime(time: string): string {
  const [hourStr, minute] = time.split(':')
  const hour = parseInt(hourStr, 10)
  const period = hour >= 12 ? 'PM' : 'AM'
  const displayHour = hour % 12 || 12
  return `${displayHour}:${minute} ${period}`
}

/**
 * Formats an ISO date string to a readable format.
 * e.g. "2024-08-15" → "Thursday, August 15"
 */
export function formatDate(dateStr: string): string {
  const date = new Date(dateStr + 'T00:00:00')
  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  })
}

/**
 * Returns today's date as ISO string (YYYY-MM-DD).
 */
export function getTodayISO(): string {
  return new Date().toISOString().split('T')[0]
}
