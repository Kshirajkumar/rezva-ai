/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  safelist: [
    'bg-emerald-500', 'bg-amber-500', 'bg-red-500', 'bg-zinc-500', 'bg-purple-500',
    'bg-emerald-500/10', 'bg-amber-500/10', 'bg-red-500/10', 'bg-zinc-500/10', 'bg-purple-500/10',
    'text-emerald-500', 'text-amber-500', 'text-red-500', 'text-zinc-500', 'text-purple-500',
    'border-emerald-500/20', 'border-amber-500/20', 'border-red-500/20', 'border-zinc-500/20', 'border-purple-500/20'
  ],
  theme: {
    extend: {
      colors: {
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        muted: {
          DEFAULT: 'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))',
        },
        border: 'hsl(var(--border))',
        ring: 'hsl(var(--ring))',
        card: {
          DEFAULT: 'hsl(var(--card))',
          foreground: 'hsl(var(--card-foreground))',
        },
        brand: {
          gold:          'hsl(var(--brand-gold))',
          'gold-light':  'hsl(var(--brand-gold-light))',
          'gold-dark':   'hsl(var(--brand-gold-dark))',
          surface:       'hsl(var(--brand-surface))',
          'surface-elevated': 'hsl(var(--brand-surface-elevated))',
          border:        'hsl(var(--brand-border))',
        },
        success: 'hsl(var(--success))',
        warning: 'hsl(var(--warning))',
        danger: 'hsl(var(--danger))',
        info: 'hsl(var(--info))',
      },
      fontFamily: {
        sans: ['var(--font-inter)', 'sans-serif'],
        playfair: ['var(--font-playfair)', 'serif'],
      },
      animation: {
        'fade-in': 'fadeIn 0.3s ease-in-out',
        'slide-up': 'slideUp 0.3s ease-out',
        'pulse-gold': 'pulseGold 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
      keyframes: {
        fadeIn:    { '0%': { opacity: '0' }, '100%': { opacity: '1' } },
        slideUp:   { '0%': { transform: 'translateY(10px)', opacity: '0' }, '100%': { transform: 'translateY(0)', opacity: '1' } },
        pulseGold: { '0%, 100%': { opacity: '1' }, '50%': { opacity: '0.5' } },
      },
      borderRadius: {
        'xl': '1rem',
        '2xl': '1.25rem',
      },
    },
  },
  plugins: [],
}
