-- =============================================================================
-- Tuscany Hills Bandung — Seed Data
-- Real property data based on tuscanyhills.id
-- Password hash: bcrypt of 'password123' (cost 12)
-- =============================================================================

-- -----------------------------------------------------------------------------
-- MARKETING
-- -----------------------------------------------------------------------------
INSERT INTO marketing (marketing_code, nama_marketing, nomor_telepon, email, assignment_order) VALUES
  ('MKT0001', 'Roby Kusuma',      '081234500001', 'roby@tuscanyhills.id',    1),
  ('MKT0002', 'Dian Pratiwi',     '081234500002', 'dian@tuscanyhills.id',    2),
  ('MKT0003', 'Fajar Nugroho',    '081234500003', 'fajar@tuscanyhills.id',   3);

-- -----------------------------------------------------------------------------
-- USERS
-- -----------------------------------------------------------------------------
INSERT INTO users (email, password_hash, role, marketing_id) VALUES
  -- admin
  ('admin@tuscanyhills.id',
   '$2b$12$Fxgl96Q1iiKZitfNubEx6e3veluaJgvNB1djVVUqzu0NiW1ifJUR.',
   'admin', NULL),
  -- executive
  ('executive@tuscanyhills.id',
   '$2b$12$Fxgl96Q1iiKZitfNubEx6e3veluaJgvNB1djVVUqzu0NiW1ifJUR.',
   'executive', NULL),
  -- marketing (linked to marketing records above)
  ('roby@tuscanyhills.id',
   '$2b$12$Fxgl96Q1iiKZitfNubEx6e3veluaJgvNB1djVVUqzu0NiW1ifJUR.',
   'marketing', 1),
  ('dian@tuscanyhills.id',
   '$2b$12$Fxgl96Q1iiKZitfNubEx6e3veluaJgvNB1djVVUqzu0NiW1ifJUR.',
   'marketing', 2),
  ('fajar@tuscanyhills.id',
   '$2b$12$Fxgl96Q1iiKZitfNubEx6e3veluaJgvNB1djVVUqzu0NiW1ifJUR.',
   'marketing', 3);

-- -----------------------------------------------------------------------------
-- PROPERTY_UNITS  (Type 69/98 — data real dari tuscanyhills.id)
-- -----------------------------------------------------------------------------
INSERT INTO property_unit (unit_code, nomor_unit, tipe_unit, alamat_unit, luas_tanah, luas_bangunan, harga_unit, status_unit, deskripsi) VALUES
  ('UNT0001', 'A-01', 'Type 69/98', 'Cimenyan, Bandung', 94.00, 98.00, 1400000000.00, 'available',
   'Unit hook blok A, view kota Bandung, carport, balkon, taman pribadi'),
  ('UNT0002', 'A-02', 'Type 69/98', 'Cimenyan, Bandung', 94.00, 98.00, 1400000000.00, 'available',
   'Blok A posisi tengah, akses mudah ke gerbang utama'),
  ('UNT0003', 'A-03', 'Type 69/98', 'Cimenyan, Bandung', 94.00, 98.00, 1400000000.00, 'available',
   'Blok A ujung, taman lebih luas, pemandangan pegunungan Cimenyan'),
  ('UNT0004', 'B-01', 'Type 69/98', 'Cimenyan, Bandung', 94.00, 98.00, 1400000000.00, 'reserved',
   'Blok B hook, panorama kota Bandung optimal, sudah ada calon pembeli'),
  ('UNT0005', 'B-02', 'Type 69/98', 'Cimenyan, Bandung', 94.00, 98.00, 1400000000.00, 'sold',
   'Blok B tengah, unit sudah terjual');

-- -----------------------------------------------------------------------------
-- CUSTOMERS
-- -----------------------------------------------------------------------------
INSERT INTO customer (customer_code, nama_customer, nomor_telepon, email, alamat, sumber_lead, tanggal_lead_masuk, status_customer, marketing_id) VALUES
  ('CUS0001', 'Andi Firmansyah',  '085600001111', 'andi.firmansyah@gmail.com',  'Jl. Riau No. 12, Bandung',          'Instagram', '2026-08-15', 'Interested', 1),
  ('CUS0002', 'Sinta Rahayu',     '085600002222', 'sinta.rahayu@gmail.com',     'Jl. Dago Asri No. 7, Bandung',      'WhatsApp',  '2026-08-22', 'Booking',    2),
  ('CUS0003', 'Bayu Saputra',     '085600003333', NULL,                          'Jl. Ciumbuleuit No. 45, Bandung',   'Referral',  '2026-09-03', 'Follow Up',  3),
  ('CUS0004', 'Mega Lestari',     '085600004444', 'mega.lestari@yahoo.com',     'Jl. Setiabudi No. 88, Bandung',     'Instagram', '2026-09-10', 'New',        1),
  ('CUS0005', 'Hendra Wijaya',    '085600005555', 'hendra.wijaya@gmail.com',    'Jl. Pasirkaliki No. 31, Bandung',   'WhatsApp',  '2026-09-18', 'Closed',     2);

-- -----------------------------------------------------------------------------
-- FOLLOW_UPS
-- -----------------------------------------------------------------------------
INSERT INTO follow_up (follow_up_code, customer_id, marketing_id, unit_id, tanggal_follow_up, metode_follow_up, catatan_follow_up, status_minat) VALUES
  ('FUP0001', 1, 1, 1, '2026-08-20', 'WhatsApp',
   'Kirim brosur digital dan price list Type 69/98. Customer tertarik dengan view kota dan harga mulai Rp 1,4 M. Minta info lebih lanjut soal KPR.',
   'Interested'),
  ('FUP0002', 1, 1, 1, '2026-09-01', 'Meeting',
   'Survei lokasi bersama customer. Customer terkesan dengan pemandangan kota Bandung dari unit A-01. Masih mempertimbangkan skema KPR vs cash bertahap.',
   'Considering'),
  ('FUP0003', 2, 2, 4, '2026-09-05', 'Phone',
   'Konfirmasi minat serius customer. Customer siap proses booking unit B-01. Dijelaskan prosedur DP Rp 35 Juta All In dan dokumen yang diperlukan.',
   'Interested'),
  ('FUP0004', 3, 3, NULL, '2026-09-10', 'WhatsApp',
   'Perkenalan via WhatsApp. Kirim katalog dan video properti Tuscany Hills. Customer belum menentukan unit pilihan, minta waktu untuk diskusi dengan keluarga.',
   'Considering');

-- -----------------------------------------------------------------------------
-- BOOKINGS  (Sinta Rahayu booking unit B-01)
-- -----------------------------------------------------------------------------
INSERT INTO booking (booking_code, customer_id, unit_id, tanggal_booking, status_booking) VALUES
  ('BKG0001', 2, 4, '2026-09-12', 'Active');
