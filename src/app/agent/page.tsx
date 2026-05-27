import { DashboardLayout } from '@/components/DashboardLayout'
import { AgentConfigForm } from '@/components/AgentConfigForm'
import { getRestaurantKnowledge, getAgentPersonas } from '@/lib/db/queries'
import type { RestaurantKnowledge, AgentPersona } from '@/types'

export const dynamic = 'force-dynamic'
export const revalidate = 0

export default async function AgentPage() {
  const restaurantId = process.env.RESTAURANT_ID ?? '11111111-1111-1111-1111-111111111111'

  let knowledge: RestaurantKnowledge | null = null
  let personas: AgentPersona[] = []
  
  try {
    knowledge = await getRestaurantKnowledge(restaurantId)
    personas = await getAgentPersonas(restaurantId)
  } catch {
    // Graceful fallback
  }

  return (
    <DashboardLayout>
      <header className="mb-8 animate-fade-in-up">
        <p className="text-sm font-medium text-brand-gold uppercase tracking-widest mb-1">AI Personalization</p>
        <h1 className="font-playfair text-4xl font-bold tracking-tight text-foreground">
          Agent Customization
        </h1>
        <p className="mt-2 text-muted-foreground text-sm">
          Train your AI Voice Receptionist to represent your brand perfectly.
        </p>
      </header>

      <AgentConfigForm 
        restaurantId={restaurantId}
        initialKnowledge={knowledge} 
        personas={personas} 
      />
    </DashboardLayout>
  )
}
