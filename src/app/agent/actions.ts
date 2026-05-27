'use server'

import { revalidatePath } from 'next/cache'
import { 
  upsertRestaurantKnowledge, 
  deleteRestaurantKnowledge,
  createAgentPersona,
  deleteAgentPersona
} from '@/lib/db/queries'

export async function saveKnowledgeAction(restaurantId: string, address: string, menuList: string) {
  await upsertRestaurantKnowledge({
    restaurant_id: restaurantId,
    address,
    menu_list: menuList,
  })
  revalidatePath('/agent')
}

export async function clearKnowledgeAction(restaurantId: string) {
  await deleteRestaurantKnowledge(restaurantId)
  revalidatePath('/agent')
}

export async function createPersonaAction(restaurantId: string, name: string, tone: string, prompts: string) {
  await createAgentPersona({
    restaurant_id: restaurantId,
    name,
    tone_of_voice: tone,
    special_prompts: prompts,
    is_default: false,
  })
  revalidatePath('/agent')
}

export async function deletePersonaAction(personaId: string) {
  await deleteAgentPersona(personaId)
  revalidatePath('/agent')
}
