'use client'

import { useState } from 'react'
import { Building2, Phone, Globe, Clock, Bot, Key, Save, CheckCircle2 } from 'lucide-react'
import type { Restaurant } from '@/types'

interface SettingsFormProps {
  restaurant: Restaurant
}

function SettingsSection({
  title,
  description,
  icon: Icon,
  children,
  delay = '0ms'
}: {
  title: string
  description: string
  icon: typeof Building2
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
}: {
  label: string
  id: string
  value: string
  onChange: (val: string) => void
  type?: string
  placeholder?: string
  hint?: string
}) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-foreground mb-1.5">
        {label}
      </label>
      <input
        id={id}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full"
      />
      {hint && <p className="text-[11px] text-muted-foreground mt-1">{hint}</p>}
    </div>
  )
}

import { updateRestaurantSettingsAction } from '@/app/settings/actions'

export function SettingsForm({ restaurant }: SettingsFormProps) {
  const [name, setName] = useState(restaurant.name)
  const [phone, setPhone] = useState(restaurant.phone_number)
  const [timezone, setTimezone] = useState(restaurant.timezone)
  const [vapiId, setVapiId] = useState(restaurant.vapi_assistant_id ?? '')
  const [breakfast, setBreakfast] = useState(restaurant.breakfast_start)
  const [lunch, setLunch] = useState(restaurant.lunch_start)
  const [dinner, setDinner] = useState(restaurant.dinner_start)
  const [lateNight, setLateNight] = useState(restaurant.late_night_start)
  const [saved, setSaved] = useState(false)
  const [isPending, setIsPending] = useState(false)

  const handleSave = async () => {
    setIsPending(true)
    const result = await updateRestaurantSettingsAction(restaurant.id, {
      name,
      phone_number: phone,
      timezone,
      vapi_assistant_id: vapiId,
      breakfast_start: breakfast,
      lunch_start: lunch,
      dinner_start: dinner,
      late_night_start: lateNight
    })
    setIsPending(false)

    if (result.success) {
      setSaved(true)
      setTimeout(() => setSaved(false), 3000)
    }
  }

  return (
    <div className="space-y-6 max-w-2xl">
      {/* Restaurant Details */}
      <SettingsSection
        title="Restaurant Profile"
        description="Basic information about your establishment"
        icon={Building2}
        delay="100ms"
      >
        <FormField label="Restaurant Name" id="name" value={name} onChange={setName} placeholder="e.g. L'Éclat Restaurant" />
        <FormField label="Phone Number" id="phone" value={phone} onChange={setPhone} type="tel" placeholder="+1 (555) 000-0000" />
        <div>
          <label htmlFor="timezone" className="block text-sm font-medium text-foreground mb-1.5">
            Timezone
          </label>
          <select
            id="timezone"
            value={timezone}
            onChange={(e) => setTimezone(e.target.value)}
            className="w-full"
          >
            <option value="Asia/Kolkata">Asia/Kolkata (IST)</option>
            <option value="America/New_York">America/New York (EST)</option>
            <option value="America/Los_Angeles">America/Los Angeles (PST)</option>
            <option value="America/Chicago">America/Chicago (CST)</option>
            <option value="Europe/London">Europe/London (GMT)</option>
            <option value="Europe/Paris">Europe/Paris (CET)</option>
            <option value="Asia/Dubai">Asia/Dubai (GST)</option>
            <option value="Asia/Tokyo">Asia/Tokyo (JST)</option>
          </select>
        </div>
      </SettingsSection>

      {/* Shift Timings */}
      <SettingsSection
        title="Shift Schedule"
        description="Define when each meal service begins"
        icon={Clock}
        delay="200ms"
      >
        <div className="grid grid-cols-2 gap-4">
          <FormField label="Breakfast Start" id="breakfast" value={breakfast} onChange={setBreakfast} type="time" />
          <FormField label="Lunch Start" id="lunch" value={lunch} onChange={setLunch} type="time" />
          <FormField label="Dinner Start" id="dinner" value={dinner} onChange={setDinner} type="time" />
          <FormField label="Late Night Start" id="latenight" value={lateNight} onChange={setLateNight} type="time" />
        </div>
      </SettingsSection>

      {/* AI Integration */}
      <SettingsSection
        title="AI Voice Agent"
        description="Connect your Vapi voice assistant"
        icon={Bot}
        delay="300ms"
      >
        <FormField
          label="Vapi Assistant ID"
          id="vapi-id"
          value={vapiId}
          onChange={setVapiId}
          placeholder="Enter your Vapi Assistant ID"
          hint="Found in your Vapi dashboard under Assistant > Settings"
        />
        <div className="rounded-lg bg-brand-gold/5 border border-brand-gold/15 p-4 text-xs text-muted-foreground">
          <p className="font-medium text-brand-gold mb-1 flex items-center gap-1">
            <Key className="h-3.5 w-3.5" /> Integration Keys
          </p>
          <p>
            Your Supabase URL and API keys are configured via environment variables (<code className="text-foreground bg-muted px-1 py-0.5 rounded text-[10px]">.env.local</code>). 
            Contact your developer to update these securely.
          </p>
        </div>
      </SettingsSection>

      {/* Save Button */}
      <div className="flex items-center gap-4 animate-fade-in-up" style={{ animationDelay: '400ms' }}>
        <button
          onClick={handleSave}
          disabled={isPending}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-brand-gold text-white font-semibold text-sm hover:bg-brand-gold-dark transition-colors duration-200 shadow-lg shadow-brand-gold/20 hover:shadow-brand-gold/30 disabled:opacity-70 disabled:cursor-not-allowed"
        >
          {isPending ? (
            'Saving...'
          ) : saved ? (
            <>
              <CheckCircle2 className="h-4 w-4" />
              Saved!
            </>
          ) : (
            <>
              <Save className="h-4 w-4" />
              Save Settings
            </>
          )}
        </button>
        {saved && (
          <span className="text-sm text-success animate-fade-in-up">Settings saved successfully</span>
        )}
      </div>
    </div>
  )
}
