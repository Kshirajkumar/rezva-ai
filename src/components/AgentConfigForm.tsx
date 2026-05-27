'use client'

import { useState, useTransition } from 'react'
import { MapPin, BookOpen, MessageSquare, Sparkles, RefreshCw, CheckCircle2, Trash2 } from 'lucide-react'
import type { RestaurantKnowledge, AgentPersona } from '@/types'
import { saveKnowledgeAction, clearKnowledgeAction, createPersonaAction, deletePersonaAction } from '@/app/agent/actions'

interface AgentConfigFormProps {
  restaurantId: string
  initialKnowledge: RestaurantKnowledge | null
  personas: AgentPersona[]
}

function ConfigSection({
  title,
  description,
  icon: Icon,
  children,
  delay = '0ms'
}: {
  title: string
  description: string
  icon: typeof MapPin
  children: React.ReactNode
  delay?: string
}) {
  return (
    <div className="glass-card p-6 animate-fade-in-up" style={{ animationDelay: delay }}>
      <div className="flex items-center gap-3 mb-5">
        <div className="h-10 w-10 rounded-xl bg-brand-gold/10 flex items-center justify-center border border-brand-gold/20">
          <Icon className="h-5 w-5 text-brand-gold" />
        </div>
        <div>
          <h2 className="text-base font-semibold text-foreground">{title}</h2>
          <p className="text-xs text-muted-foreground">{description}</p>
        </div>
      </div>
      <div className="space-y-4">
        {children}
      </div>
    </div>
  )
}

function FormField({
  label,
  id,
  value,
  onChange,
  type = 'text',
  placeholder,
  hint,
  multiline = false,
  rows = 4,
  disabled = false
}: {
  label: string
  id: string
  value: string
  onChange: (val: string) => void
  type?: string
  placeholder?: string
  hint?: string
  multiline?: boolean
  rows?: number
  disabled?: boolean
}) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-foreground mb-1.5">
        {label}
      </label>
      {multiline ? (
        <textarea
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          rows={rows}
          disabled={disabled}
          className={`w-full ${disabled ? 'opacity-50 cursor-not-allowed' : ''} resize-y`}
        />
      ) : (
        <input
          id={id}
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          disabled={disabled}
          className={`w-full ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
        />
      )}
      {hint && <p className="text-[11px] text-muted-foreground mt-1">{hint}</p>}
    </div>
  )
}

export function AgentConfigForm({ restaurantId, initialKnowledge, personas }: AgentConfigFormProps) {
  // Knowledge Base State
  const [address, setAddress] = useState(initialKnowledge?.address ?? '')
  const [menuList, setMenuList] = useState(initialKnowledge?.menu_list ?? '')
  
  // Persona State
  const customPersona = personas.find(p => !p.is_default)
  const defaultPersonas = personas.filter(p => p.is_default)
  const [selectedPersonaId, setSelectedPersonaId] = useState<string>(customPersona?.id ?? defaultPersonas[0]?.id ?? 'custom')
  
  // Custom Persona values
  const [customTone, setCustomTone] = useState(customPersona?.tone_of_voice ?? '')
  const [customPrompts, setCustomPrompts] = useState(customPersona?.special_prompts ?? '')

  const [isPending, startTransition] = useTransition()
  const [synced, setSynced] = useState(false)

  const handlePresetSelect = (personaId: string) => {
    setSelectedPersonaId(personaId)
    if (personaId !== 'custom') {
      const preset = personas.find(p => p.id === personaId)
      if (preset) {
        setCustomTone(preset.tone_of_voice || '')
        setCustomPrompts(preset.special_prompts || '')
      }
    }
  }

  const handleSave = () => {
    startTransition(async () => {
      // Save Knowledge Base
      await saveKnowledgeAction(restaurantId, address, menuList)
      
      // Save the currently selected tone/prompts as the active persona for the restaurant
      // We always delete the old custom persona and create a new one to represent the current state
      if (customPersona) {
        await deletePersonaAction(customPersona.id)
      }
      
      let finalName = 'Custom Persona'
      if (selectedPersonaId !== 'custom' && selectedPersonaId !== customPersona?.id) {
         finalName = personas.find(p => p.id === selectedPersonaId)?.name || 'Custom Persona'
      }

      await createPersonaAction(restaurantId, finalName, customTone, customPrompts)

      setSynced(true)
      setTimeout(() => setSynced(false), 3000)
    })
  }

  const handleDelete = () => {
    startTransition(async () => {
      await clearKnowledgeAction(restaurantId)
      setAddress('')
      setMenuList('')
      if (customPersona) {
        await deletePersonaAction(customPersona.id)
      }
      if (defaultPersonas.length > 0) {
        handlePresetSelect(defaultPersonas[0].id)
      } else {
        setSelectedPersonaId('custom')
        setCustomTone('')
        setCustomPrompts('')
      }
    })
  }

  const isCustomMode = selectedPersonaId === 'custom' || selectedPersonaId === customPersona?.id

  return (
    <div className="space-y-6 max-w-3xl pb-10">
      {/* Restaurant Knowledge Base */}
      <ConfigSection
        title="Knowledge Base"
        description="Core details the agent uses to answer customer questions."
        icon={MapPin}
        delay="100ms"
      >
        <FormField 
          label="Restaurant Address & Parking Details" 
          id="address" 
          value={address} 
          onChange={setAddress} 
          placeholder="e.g. 123 Main St. We offer valet parking in the rear." 
        />
      </ConfigSection>

      {/* Menu & Pre-orders */}
      <ConfigSection
        title="Menu & Offerings"
        description="Provide the agent with a list of items so it can take pre-orders intelligently."
        icon={BookOpen}
        delay="200ms"
      >
        <FormField 
          label="Restaurant Menu List (Saved to Knowledge Base)" 
          id="menu" 
          value={menuList} 
          onChange={setMenuList} 
          multiline 
          rows={6}
          placeholder="List your menu items and prices here..." 
          hint="Format as a clear list. The agent will read this to guests if they ask about the menu or want to pre-order."
        />
      </ConfigSection>

      {/* Agent Persona */}
      <ConfigSection
        title="Agent Persona"
        description="Define how the AI sounds and behaves on the phone."
        icon={MessageSquare}
        delay="300ms"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          {personas.filter(p => p.is_default).map(persona => (
            <label 
              key={persona.id}
              className={`relative flex cursor-pointer rounded-xl border p-4 hover:bg-brand-gold/[0.02] transition-colors ${
                selectedPersonaId === persona.id ? 'border-brand-gold bg-brand-gold/[0.05]' : 'border-brand-border bg-muted/30'
              }`}
            >
              <input 
                type="radio" 
                name="persona" 
                value={persona.id} 
                checked={selectedPersonaId === persona.id}
                onChange={() => handlePresetSelect(persona.id)}
                className="sr-only" 
              />
              <div>
                <p className={`font-semibold text-sm ${selectedPersonaId === persona.id ? 'text-brand-gold' : 'text-foreground'}`}>
                  {persona.name}
                </p>
                <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                  {persona.tone_of_voice}
                </p>
              </div>
            </label>
          ))}
          
          <label 
            className={`relative flex cursor-pointer rounded-xl border p-4 hover:bg-brand-gold/[0.02] transition-colors ${
              isCustomMode ? 'border-brand-gold bg-brand-gold/[0.05]' : 'border-brand-border bg-muted/30'
            }`}
          >
            <input 
              type="radio" 
              name="persona" 
              value={customPersona?.id ?? 'custom'} 
              checked={isCustomMode}
              onChange={() => handlePresetSelect(customPersona?.id ?? 'custom')}
              className="sr-only" 
            />
            <div>
              <p className={`font-semibold text-sm ${isCustomMode ? 'text-brand-gold' : 'text-foreground'}`}>
                Custom Persona
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Write your own specific instructions.
              </p>
            </div>
          </label>
        </div>

        {/* Custom Input Fields (Always enabled now so they can edit a preset) */}
        <div className={`space-y-4 transition-all duration-300`}>
          <FormField 
            label="Tone of Voice" 
            id="tone" 
            value={customTone} 
            onChange={(val) => {
              setCustomTone(val)
              if (!isCustomMode) setSelectedPersonaId('custom')
            }} 
            placeholder="e.g. Warm, elegant, professional, yet friendly." 
          />
          <FormField 
            label="Special Instructions & Prompts" 
            id="prompts" 
            value={customPrompts} 
            onChange={(val) => {
              setCustomPrompts(val)
              if (!isCustomMode) setSelectedPersonaId('custom')
            }} 
            multiline 
            rows={4}
            placeholder="e.g. Never guarantee window seating. Always ask if they are celebrating a special occasion." 
            hint="These are injected as strict rules into the AI's system prompt."
          />
        </div>
      </ConfigSection>

      {/* Action Buttons */}
      <div className="flex items-center gap-4 animate-fade-in-up pt-4 border-t border-brand-border" style={{ animationDelay: '400ms' }}>
        <button
          onClick={handleSave}
          disabled={isPending}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-brand-gold text-white font-semibold text-sm hover:bg-brand-gold-dark transition-colors duration-200 shadow-lg shadow-brand-gold/20 hover:shadow-brand-gold/30 disabled:opacity-70 disabled:cursor-not-allowed"
        >
          {isPending ? (
            <>
              <RefreshCw className="h-4 w-4 animate-spin" />
              Saving to Database...
            </>
          ) : synced ? (
            <>
              <CheckCircle2 className="h-4 w-4" />
              Saved Successfully!
            </>
          ) : (
            <>
              <Sparkles className="h-4 w-4" />
              Save Agent Customizations
            </>
          )}
        </button>

        <button
          onClick={handleDelete}
          disabled={isPending}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-muted/50 text-danger border border-danger/20 font-semibold text-sm hover:bg-danger hover:text-white transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Trash2 className="h-4 w-4" />
          Delete Custom Info
        </button>

        {synced && (
          <span className="text-sm text-success animate-fade-in-up ml-auto">
            Your database has been updated.
          </span>
        )}
      </div>
    </div>
  )
}
