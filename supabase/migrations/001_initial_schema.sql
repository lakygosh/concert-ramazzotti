-- Concert Ticket Reservation Schema

-- Concerts table
CREATE TABLE IF NOT EXISTS concerts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title VARCHAR(255) NOT NULL,
  artist VARCHAR(255) NOT NULL,
  city VARCHAR(255) NOT NULL,
  venue VARCHAR(255) NOT NULL,
  date TIMESTAMPTZ NOT NULL,
  description TEXT,
  image_url VARCHAR(512),
  early_bird_deadline TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Seating zones
CREATE TABLE IF NOT EXISTS seating_zones (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  concert_id UUID NOT NULL REFERENCES concerts(id) ON DELETE CASCADE,
  name VARCHAR(100) NOT NULL,
  price NUMERIC(10,2) NOT NULL CHECK (price >= 0),
  total_seats INT NOT NULL CHECK (total_seats > 0),
  available_seats INT NOT NULL CHECK (available_seats >= 0),
  CONSTRAINT seats_check CHECK (available_seats <= total_seats)
);
CREATE INDEX IF NOT EXISTS idx_seating_zones_concert ON seating_zones(concert_id);

-- Reservations
CREATE TABLE IF NOT EXISTS reservations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  token UUID UNIQUE NOT NULL DEFAULT gen_random_uuid(),
  concert_id UUID NOT NULL REFERENCES concerts(id),
  first_name VARCHAR(255) NOT NULL,
  last_name VARCHAR(255) NOT NULL,
  company VARCHAR(255),
  address_line_1 VARCHAR(255) NOT NULL,
  address_line_2 VARCHAR(255),
  postal_code VARCHAR(20) NOT NULL,
  city VARCHAR(255) NOT NULL,
  country VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'active',
  subtotal NUMERIC(10,2) NOT NULL DEFAULT 0,
  quantity_discount NUMERIC(10,2) NOT NULL DEFAULT 0,
  early_bird_applied BOOLEAN NOT NULL DEFAULT false,
  early_bird_discount NUMERIC(10,2) NOT NULL DEFAULT 0,
  promo_discount NUMERIC(10,2) NOT NULL DEFAULT 0,
  total NUMERIC(10,2) NOT NULL DEFAULT 0,
  gift_earned BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_reservations_token ON reservations(token);
CREATE INDEX IF NOT EXISTS idx_reservations_email ON reservations(email);

-- Reserved tickets
CREATE TABLE IF NOT EXISTS reserved_tickets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reservation_id UUID NOT NULL REFERENCES reservations(id) ON DELETE CASCADE,
  zone_id UUID NOT NULL REFERENCES seating_zones(id),
  unit_price NUMERIC(10,2) NOT NULL,
  is_discounted BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_reserved_tickets_reservation ON reserved_tickets(reservation_id);

-- Promo codes
CREATE TABLE IF NOT EXISTS promo_codes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code VARCHAR(8) UNIQUE NOT NULL,
  originating_reservation_id UUID NOT NULL REFERENCES reservations(id),
  redeeming_reservation_id UUID REFERENCES reservations(id),
  status VARCHAR(20) NOT NULL DEFAULT 'unused',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_promo_codes_code ON promo_codes(code);

-- Seed data
INSERT INTO concerts (id, title, artist, city, venue, date, description, early_bird_deadline, image_url)
VALUES (
  'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
  'Eros Ramazzotti - Battito Infinito World Tour',
  'Eros Ramazzotti',
  'Belgrade',
  'Stark Arena',
  '2026-06-15T20:00:00Z',
  'Experience the magic of Eros Ramazzotti live in Belgrade! The Italian superstar brings his "Battito Infinito World Tour" to Stark Arena for an unforgettable evening of timeless hits and new favorites. From "Più Bella Cosa" to "Se Bastasse Una Canzone", prepare for a night of pure Italian passion and musical excellence.',
  '2026-04-01T23:59:59Z',
  NULL
);

INSERT INTO seating_zones (concert_id, name, price, total_seats, available_seats) VALUES
  ('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'VIP', 3000.00, 30, 30),
  ('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'Parterre', 1500.00, 100, 100),
  ('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'Balcony', 800.00, 200, 200),
  ('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'Standing', 500.00, 150, 150);

-- Enable Row Level Security (allow all for now via anon key)
ALTER TABLE concerts ENABLE ROW LEVEL SECURITY;
ALTER TABLE seating_zones ENABLE ROW LEVEL SECURITY;
ALTER TABLE reservations ENABLE ROW LEVEL SECURITY;
ALTER TABLE reserved_tickets ENABLE ROW LEVEL SECURITY;
ALTER TABLE promo_codes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow all on concerts" ON concerts FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all on seating_zones" ON seating_zones FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all on reservations" ON reservations FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all on reserved_tickets" ON reserved_tickets FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all on promo_codes" ON promo_codes FOR ALL USING (true) WITH CHECK (true);
