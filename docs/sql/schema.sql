-- =============================================================================
-- Tuscany Hills Bandung — Property Marketing System
-- PostgreSQL Schema (Neon-compatible)
-- Run once via Neon SQL editor or psql
-- =============================================================================

-- Drop order: reverse FK dependency
DROP TABLE IF EXISTS follow_up CASCADE;
DROP TABLE IF EXISTS booking CASCADE;
DROP TABLE IF EXISTS customer CASCADE;
DROP TABLE IF EXISTS property_unit CASCADE;
DROP TABLE IF EXISTS users CASCADE;
DROP TABLE IF EXISTS marketing CASCADE;

-- =============================================================================
-- MARKETING
-- =============================================================================
CREATE TABLE marketing (
  id               SERIAL PRIMARY KEY,
  marketing_code   VARCHAR(10)  UNIQUE NOT NULL,  -- format MKT0001
  nama_marketing   VARCHAR(100) NOT NULL,
  nomor_telepon    VARCHAR(20)  NOT NULL,
  email            VARCHAR(100),
  assignment_order INTEGER      DEFAULT 0,         -- spin-wheel round-robin counter
  created_at       TIMESTAMP    DEFAULT NOW(),
  updated_at       TIMESTAMP    DEFAULT NOW()
);

-- =============================================================================
-- USERS  (NextAuth credentials)
-- =============================================================================
CREATE TABLE users (
  id             SERIAL PRIMARY KEY,
  email          VARCHAR(255) UNIQUE NOT NULL,
  password_hash  VARCHAR(255) NOT NULL,
  role           VARCHAR(20)  NOT NULL
    CHECK (role IN ('admin', 'executive', 'marketing')),
  marketing_id   INTEGER REFERENCES marketing(id) ON DELETE SET NULL,  -- NULL for admin/executive
  created_at     TIMESTAMP DEFAULT NOW()
);

-- =============================================================================
-- PROPERTY_UNITS
-- =============================================================================
CREATE TABLE property_unit (
  id             SERIAL PRIMARY KEY,
  unit_code      VARCHAR(10)   UNIQUE NOT NULL,  -- format UNT0001
  nomor_unit     VARCHAR(20)   UNIQUE NOT NULL,
  tipe_unit      VARCHAR(50)   NOT NULL,
  alamat_unit    VARCHAR(255),
  luas_tanah     DECIMAL(10,2) NOT NULL,
  luas_bangunan  DECIMAL(10,2) NOT NULL,
  harga_unit     DECIMAL(15,2) NOT NULL,
  status_unit    VARCHAR(20)   NOT NULL DEFAULT 'available'
    CHECK (status_unit IN ('available', 'reserved', 'sold')),
  deskripsi      TEXT,
  created_at     TIMESTAMP DEFAULT NOW(),
  updated_at     TIMESTAMP DEFAULT NOW()
);

-- =============================================================================
-- CUSTOMERS
-- =============================================================================
CREATE TABLE customer (
  id                  SERIAL PRIMARY KEY,
  customer_code       VARCHAR(10)  UNIQUE NOT NULL,  -- format CUS0001
  nama_customer       VARCHAR(100) NOT NULL,
  nomor_telepon       VARCHAR(20)  NOT NULL,
  email               VARCHAR(100),
  alamat              VARCHAR(255),
  sumber_lead         VARCHAR(50)
    CHECK (sumber_lead IN ('WhatsApp', 'Instagram', 'Referral', 'Other')),
  tanggal_lead_masuk  DATE    NOT NULL DEFAULT CURRENT_DATE,
  status_customer     VARCHAR(20)  NOT NULL DEFAULT 'New'
    CHECK (status_customer IN ('New', 'Follow Up', 'Interested', 'Booking', 'Closed', 'Lost')),
  marketing_id        INTEGER REFERENCES marketing(id) ON DELETE SET NULL,
  created_at          TIMESTAMP DEFAULT NOW(),
  updated_at          TIMESTAMP DEFAULT NOW()
);

-- =============================================================================
-- FOLLOW_UPS
-- =============================================================================
CREATE TABLE follow_up (
  id               SERIAL PRIMARY KEY,
  follow_up_code   VARCHAR(10) UNIQUE NOT NULL,  -- format FUP0001
  customer_id      INTEGER NOT NULL REFERENCES customer(id)      ON DELETE CASCADE,
  marketing_id     INTEGER NOT NULL REFERENCES marketing(id)      ON DELETE RESTRICT,
  unit_id          INTEGER          REFERENCES property_unit(id) ON DELETE SET NULL,
  tanggal_follow_up  DATE        NOT NULL,
  metode_follow_up   VARCHAR(20) NOT NULL
    CHECK (metode_follow_up IN ('WhatsApp', 'Phone', 'Meeting')),
  catatan_follow_up  TEXT,
  status_minat       VARCHAR(20)
    CHECK (status_minat IN ('Interested', 'Considering', 'Not Interested')),
  created_at       TIMESTAMP DEFAULT NOW(),
  updated_at       TIMESTAMP DEFAULT NOW()
);

-- =============================================================================
-- BOOKINGS
-- =============================================================================
CREATE TABLE booking (
  id                  SERIAL PRIMARY KEY,
  booking_code        VARCHAR(10) UNIQUE NOT NULL,  -- format BKG0001
  customer_id         INTEGER NOT NULL REFERENCES customer(id)      ON DELETE RESTRICT,
  unit_id             INTEGER NOT NULL REFERENCES property_unit(id) ON DELETE RESTRICT,
  tanggal_booking     DATE        NOT NULL DEFAULT CURRENT_DATE,
  status_booking      VARCHAR(20) NOT NULL DEFAULT 'Active'
    CHECK (status_booking IN ('Active', 'Cancelled', 'Completed')),
  tanggal_pembatalan  DATE,
  alasan_pembatalan   TEXT,
  created_at          TIMESTAMP DEFAULT NOW(),
  updated_at          TIMESTAMP DEFAULT NOW()
);

-- =============================================================================
-- INDEXES
-- =============================================================================
CREATE INDEX idx_customer_marketing_id ON customer(marketing_id);
CREATE INDEX idx_customer_status       ON customer(status_customer);
CREATE INDEX idx_follow_up_customer_id ON follow_up(customer_id);
CREATE INDEX idx_follow_up_marketing_id ON follow_up(marketing_id);
CREATE INDEX idx_booking_customer_id   ON booking(customer_id);
CREATE INDEX idx_booking_unit_id       ON booking(unit_id);
CREATE INDEX idx_booking_status        ON booking(status_booking);
CREATE INDEX idx_property_unit_status           ON property_unit(status_unit);

-- One active booking per unit (prevents double-booking)
CREATE UNIQUE INDEX idx_one_active_booking_per_unit
  ON booking(unit_id) WHERE status_booking = 'Active';

-- One active booking per customer
CREATE UNIQUE INDEX idx_one_active_booking_per_customer
  ON booking(customer_id) WHERE status_booking = 'Active';

-- =============================================================================
-- SEED DATA (development only)
-- Passwords are bcrypt hash of "password123" (cost 10)
-- =============================================================================

-- Marketing records (must exist before users with marketing role)
INSERT INTO marketing (marketing_code, nama_marketing, nomor_telepon, email, assignment_order) VALUES
  ('MKT0001', 'Budi Santoso',   '081234567001', 'budi@tuscanyhills.id',   0),
  ('MKT0002', 'Sari Dewi',      '081234567002', 'sari@tuscanyhills.id',   0),
  ('MKT0003', 'Reza Pratama',   '081234567003', 'reza@tuscanyhills.id',   0);

-- Users
INSERT INTO users (email, password_hash, role, marketing_id) VALUES
  -- admin (no marketing link)
  ('admin@tuscanyhills.id',
   '$2b$10$K7L1OJ45/4Y2nIvhRVpCe.FGtv1RxGx3FQm3kORPRr6hPMU5zI.xm',
   'admin', NULL),
  -- executive (no marketing link)
  ('executive@tuscanyhills.id',
   '$2b$10$K7L1OJ45/4Y2nIvhRVpCe.FGtv1RxGx3FQm3kORPRr6hPMU5zI.xm',
   'executive', NULL),
  -- marketing users (linked to marketing records above)
  ('budi@tuscanyhills.id',
   '$2b$10$K7L1OJ45/4Y2nIvhRVpCe.FGtv1RxGx3FQm3kORPRr6hPMU5zI.xm',
   'marketing', 1),
  ('sari@tuscanyhills.id',
   '$2b$10$K7L1OJ45/4Y2nIvhRVpCe.FGtv1RxGx3FQm3kORPRr6hPMU5zI.xm',
   'marketing', 2),
  ('reza@tuscanyhills.id',
   '$2b$10$K7L1OJ45/4Y2nIvhRVpCe.FGtv1RxGx3FQm3kORPRr6hPMU5zI.xm',
   'marketing', 3);

-- Property units
INSERT INTO property_unit (unit_code, nomor_unit, tipe_unit, alamat_unit, luas_tanah, luas_bangunan, harga_unit, status_unit, deskripsi) VALUES
  ('UNT0001', 'A-01', 'Tipo 45',  'Jl. Tuscany Blok A No. 1',  120.00, 45.00,  850000000.00,  'available', 'Unit pojok, view taman'),
  ('UNT0002', 'A-02', 'Tipo 54',  'Jl. Tuscany Blok A No. 2',  135.00, 54.00,  980000000.00,  'reserved',  'Unit tengah, akses mudah'),
  ('UNT0003', 'B-01', 'Tipo 60',  'Jl. Tuscany Blok B No. 1',  150.00, 60.00,  1150000000.00, 'available', 'Hook unit, carport luas'),
  ('UNT0004', 'B-02', 'Tipo 72',  'Jl. Tuscany Blok B No. 2',  168.00, 72.00,  1350000000.00, 'sold',      'Premium cluster, 2 lantai'),
  ('UNT0005', 'C-01', 'Tipo 45',  'Jl. Tuscany Blok C No. 1',  120.00, 45.00,  820000000.00,  'available', 'Dekat fasilitas kolam renang');

-- Customers
INSERT INTO customer (customer_code, nama_customer, nomor_telepon, email, alamat, sumber_lead, tanggal_lead_masuk, status_customer, marketing_id) VALUES
  ('CUS0001', 'Andi Wijaya',    '085100001111', 'andi.wijaya@email.com',  'Jl. Merdeka No. 10, Bandung',    'Instagram', '2026-09-01', 'Interested', 1),
  ('CUS0002', 'Nina Kusuma',    '085100002222', 'nina.kusuma@email.com',  'Jl. Sudirman No. 45, Bandung',   'WhatsApp',  '2026-09-10', 'Booking',    2),
  ('CUS0003', 'Hendra Lim',     '085100003333', NULL,                     'Jl. Gatot Subroto No. 7, Cimahi','Referral',  '2026-09-20', 'Follow Up',  3);

-- Follow-ups
INSERT INTO follow_up (follow_up_code, customer_id, marketing_id, unit_id, tanggal_follow_up, metode_follow_up, catatan_follow_up, status_minat) VALUES
  ('FUP0001', 1, 1, 1, '2026-09-05', 'WhatsApp', 'Kirim brosur dan price list. Customer tertarik Tipo 45.',    'Interested'),
  ('FUP0002', 1, 1, 1, '2026-09-12', 'Meeting',  'Survei lokasi. Customer minta waktu pertimbangan 1 minggu.', 'Considering'),
  ('FUP0003', 2, 2, 2, '2026-09-15', 'Phone',    'Konfirmasi minat. Customer siap booking unit A-02.',         'Interested'),
  ('FUP0004', 3, 3, NULL,'2026-09-25','WhatsApp', 'Perkenalan, kirim katalog produk.',                          'Considering');

-- Booking (Nina Kusuma booking unit A-02)
INSERT INTO booking (booking_code, customer_id, unit_id, tanggal_booking, status_booking) VALUES
  ('BKG0001', 2, 2, '2026-09-18', 'Active');
