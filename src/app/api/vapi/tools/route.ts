import { NextRequest, NextResponse } from 'next/server'
import { getReservationsByDate } from '@/lib/db/queries'
import { checkRateLimit, verifyVapiWebhook } from '@/lib/utils/security'

// POST /api/vapi/tools
// This endpoint handles real-time tool calls from the Vapi AI assistant DURING the call.
export async function POST(req: NextRequest) {
  try {
    // 1. Rate Limiting
    const rateLimit = await checkRateLimit(req, 'vapi-tools');
    if (!rateLimit.success) {
      return NextResponse.json({ error: 'Too Many Requests' }, { status: 429 });
    }

    // 2. Security: Verify Vapi Secret
    if (!verifyVapiWebhook(req)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json()
    const { message } = body

    if (message?.type !== 'tool-calls') {
      return NextResponse.json({ error: 'Invalid message type' }, { status: 400 })
    }

    const toolCalls = message.toolCalls || []
    const results = []

    for (const call of toolCalls) {
      if (call.function.name === 'checkAvailability') {
        const { date, time, guests } = call.function.arguments
        const restaurantId = process.env.RESTAURANT_ID ?? '11111111-1111-1111-1111-111111111111'
        
        // Fetch existing reservations for that date to check capacity
        const reservations = await getReservationsByDate(restaurantId, date)
        
        // Simple MVP logic: Just check if we already have a reservation at that exact time
        // In a production app, we would calculate table capacities.
        const existingAtTime = reservations.filter(r => r.time.startsWith(time.split(':')[0]))
        
        const isAvailable = existingAtTime.length < 5 // Example: Max 5 tables per hour slot

        results.push({
          toolCallId: call.id,
          result: {
            available: isAvailable,
            message: isAvailable 
              ? `Yes, a table for ${guests} is available at ${time}.`
              : `I'm sorry, but we are fully booked around ${time}. Could I suggest an alternative time?`
          }
        })
      }
    }

    // Vapi expects this specific response format for tool calls
    return NextResponse.json({
      results: results
    })

  } catch (err) {
    console.error('[Vapi Tools Webhook] Error:', err)
    return NextResponse.json({ error: 'Tool execution failed' }, { status: 500 })
  }
}
