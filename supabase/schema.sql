-- ================================================================
-- Rezva AI - Supabase Database Schema
-- Run this in your Supabase SQL Editor to set up all tables
-- ================================================================

-- ── Restaurants ──────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS restaurants (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at          TIMESTAMPTZ DEFAULT NOW(),
  name                TEXT NOT NULL,
  phone_number        TEXT NOT NULL,
  vapi_assistant_id   TEXT,
  timezone            TEXT DEFAULT 'Asia/Kolkata',
  breakfast_start     TEXT DEFAULT '07:00',
  lunch_start         TEXT DEFAULT '12:00',
  dinner_start        TEXT DEFAULT '17:00',
  late_night_start    TEXT DEFAULT '22:00'
);

-- ── Agent Customizations ──────────────────────────────────────────
CREATE TABLE IF NOT EXISTS restaurant_knowledge (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  restaurant_id       UUID REFERENCES restaurants(id) ON DELETE CASCADE,
  address             TEXT,
  menu_list           TEXT,
  created_at          TIMESTAMPTZ DEFAULT NOW(),
  updated_at          TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(restaurant_id)
);

CREATE TABLE IF NOT EXISTS agent_personas (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  restaurant_id       UUID REFERENCES restaurants(id) ON DELETE CASCADE,
  name                TEXT NOT NULL,
  tone_of_voice       TEXT,
  special_prompts     TEXT,
  is_default          BOOLEAN DEFAULT false,
  created_at          TIMESTAMPTZ DEFAULT NOW()
);

-- Default Personas
INSERT INTO agent_personas (name, tone_of_voice, special_prompts, is_default)
VALUES 
('Elegant & Formal', 'Polite, highly professional, elegant, and sophisticated.', 'Always address the customer with "Sir" or "Madam". Never guarantee window seating without checking.', true),
('Warm & Friendly', 'Cheerful, welcoming, warm, and casual.', 'Greet the customer enthusiastically. Ask if they are celebrating a special occasion.', true),
('Fast & Efficient', 'Direct, concise, professional, and quick.', 'Keep interactions brief. Confirm the booking details quickly without unnecessary small talk.', true)
ON CONFLICT DO NOTHING;

-- ── Customers ─────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS customers (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at          TIMESTAMPTZ DEFAULT NOW(),
  restaurant_id       UUID REFERENCES restaurants(id) ON DELETE CASCADE,
  name                TEXT NOT NULL,
  phone               TEXT NOT NULL,
  visit_count         INTEGER DEFAULT 1,
  preferred_seating   TEXT,
  favorite_items      JSONB DEFAULT '[]',
  anniversaries       JSONB DEFAULT '[]',
  UNIQUE(phone, restaurant_id)
);

-- ── Reservations ──────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS reservations (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at          TIMESTAMPTZ DEFAULT NOW(),
  restaurant_id       UUID REFERENCES restaurants(id) ON DELETE CASCADE,
  customer_name       TEXT NOT NULL,
  customer_phone      TEXT NOT NULL,
  date                DATE NOT NULL,
  time                TIME NOT NULL,
  meal_type           TEXT NOT NULL CHECK (meal_type IN ('breakfast','lunch','dinner','late_night')),
  guest_count         INTEGER NOT NULL DEFAULT 1,
  seating_preference  TEXT NOT NULL DEFAULT 'standard',
  occasion            TEXT NOT NULL DEFAULT 'none',
  occasion_notes      TEXT,
  pre_orders          JSONB DEFAULT '[]',
  status              TEXT NOT NULL DEFAULT 'confirmed' CHECK (status IN ('confirmed','pending','cancelled','completed','no_show')),
  call_transcript     TEXT,
  call_recording_url  TEXT,
  special_notes       TEXT
);

-- ── Indexes for fast lookups ──────────────────────────────────────
CREATE INDEX IF NOT EXISTS idx_reservations_date        ON reservations(date);
CREATE INDEX IF NOT EXISTS idx_reservations_restaurant  ON reservations(restaurant_id);
CREATE INDEX IF NOT EXISTS idx_reservations_status      ON reservations(status);
CREATE INDEX IF NOT EXISTS idx_customers_phone          ON customers(phone);

-- ── Pre-Orders (dedicated table) ─────────────────────────────────
CREATE TABLE IF NOT EXISTS pre_orders (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at        TIMESTAMPTZ DEFAULT NOW(),
  reservation_id    UUID NOT NULL REFERENCES reservations(id) ON DELETE CASCADE,
  restaurant_id     UUID NOT NULL REFERENCES restaurants(id) ON DELETE CASCADE,
  item_name         TEXT NOT NULL,
  quantity          INTEGER NOT NULL DEFAULT 1,
  notes             TEXT,
  status            TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','preparing','ready','served','cancelled'))
);

CREATE INDEX IF NOT EXISTS idx_pre_orders_reservation ON pre_orders(reservation_id);
CREATE INDEX IF NOT EXISTS idx_pre_orders_restaurant  ON pre_orders(restaurant_id);

-- ── Row Level Security ────────────────────────────────────────────
ALTER TABLE restaurants  ENABLE ROW LEVEL SECURITY;
ALTER TABLE customers    ENABLE ROW LEVEL SECURITY;
ALTER TABLE reservations ENABLE ROW LEVEL SECURITY;
ALTER TABLE restaurant_knowledge ENABLE ROW LEVEL SECURITY;
ALTER TABLE agent_personas       ENABLE ROW LEVEL SECURITY;
ALTER TABLE pre_orders           ENABLE ROW LEVEL SECURITY;

-- Allow service role full access (used by API routes)
CREATE POLICY "Service role full access - restaurants"  ON restaurants  FOR ALL USING (true);
CREATE POLICY "Service role full access - customers"    ON customers    FOR ALL USING (true);
CREATE POLICY "Service role full access - reservations" ON reservations FOR ALL USING (true);
CREATE POLICY "Service role full access - restaurant_knowledge" ON restaurant_knowledge FOR ALL USING (true);
CREATE POLICY "Service role full access - agent_personas"       ON agent_personas FOR ALL USING (true);
CREATE POLICY "Service role full access - pre_orders"           ON pre_orders FOR ALL USING (true);
