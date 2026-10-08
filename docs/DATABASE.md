# Database Documentation — Tuscany Hills Bandung

Property marketing system database for Next.js + NextAuth + PostgreSQL (Neon).

Canonical source: `sql/schema.sql` (already applied to Neon). Table names are SINGULAR,
following the team Conceptual Database: `marketing`, `users`, `property_unit`,
`customer`, `follow_up`, `booking`.

---

## 1. Overview

Six tables, two functional layers:

| Layer | Tables |
|---|---|
| Auth | `users` |
| Business | `marketing`, `property_unit`, `customer`, `follow_up`, `booking` |

**Relationship summary:**
- `users` links to `marketing` (1:1, optional — only for marketing role)
- `customer` belongs to `marketing` (many:1)
- `follow_up` links `customer` + `marketing` + optionally `property_unit`
- `booking` links `customer` + `property_unit` (1 active booking per unit enforced by partial unique index)

---

## 2. Entity-Relationship Diagram

```mermaid
erDiagram
    marketing {
        int id PK
        varchar marketing_code UK
        varchar nama_marketing
        varchar nomor_telepon
        varchar email
        int assignment_order
        timestamp created_at
        timestamp updated_at
    }

    users {
        int id PK
        varchar email UK
        varchar password_hash
        varchar role
        int marketing_id FK
        timestamp created_at
    }

    property_unit {
        int id PK
        varchar unit_code UK
        varchar nomor_unit UK
        varchar tipe_unit
        varchar alamat_unit
        decimal luas_tanah
        decimal luas_bangunan
        decimal harga_unit
        varchar status_unit
        text deskripsi
        timestamp created_at
        timestamp updated_at
    }

    customer {
        int id PK
        varchar customer_code UK
        varchar nama_customer
        varchar nomor_telepon
        varchar email
        varchar alamat
        varchar sumber_lead
        date tanggal_lead_masuk
        varchar status_customer
        int marketing_id FK
        timestamp created_at
        timestamp updated_at
    }

    follow_up {
        int id PK
        varchar follow_up_code UK
        int customer_id FK
        int marketing_id FK
        int unit_id FK
        date tanggal_follow_up
        varchar metode_follow_up
        text catatan_follow_up
        varchar status_minat
        timestamp created_at
        timestamp updated_at
    }

    booking {
        int id PK
        varchar booking_code UK
        int customer_id FK
        int unit_id FK
        date tanggal_booking
        varchar status_booking
        date tanggal_pembatalan
        text alasan_pembatalan
        timestamp created_at
        timestamp updated_at
    }

    marketing ||--o{ users : "linked account"
    marketing ||--o{ customer : "handles"
    marketing ||--o{ follow_up : "performs"
    customer ||--o{ follow_up : "receives"
    customer ||--o{ booking : "makes"
    property_unit ||--o{ follow_up : "discussed in"
    property_unit ||--o{ booking : "booked as"
```

---

## 3. Table Specifications

Copied from `sql/schema.sql`. Nullable = NO only where the DDL states `NOT NULL`
or `PRIMARY KEY`; otherwise YES.

### `marketing`

| Column | Type | Nullable | Default | Constraint |
|---|---|---|---|---|
| `id` | SERIAL | NO | auto | PRIMARY KEY |
| `marketing_code` | VARCHAR(10) | NO | — | UNIQUE NOT NULL — format `MKT0001` |
| `nama_marketing` | VARCHAR(100) | NO | — | NOT NULL |
| `nomor_telepon` | VARCHAR(20) | NO | — | NOT NULL |
| `email` | VARCHAR(100) | YES | NULL | |
| `assignment_order` | INTEGER | YES | 0 | Counter for spin-wheel round-robin |
| `created_at` | TIMESTAMP | YES | NOW() | |
| `updated_at` | TIMESTAMP | YES | NOW() | |

No FK dependencies. Parent of `users`, `customer`, `follow_up`.

---

### `users`

| Column | Type | Nullable | Default | Constraint |
|---|---|---|---|---|
| `id` | SERIAL | NO | auto | PRIMARY KEY |
| `email` | VARCHAR(255) | NO | — | UNIQUE NOT NULL |
| `password_hash` | VARCHAR(255) | NO | — | NOT NULL, bcrypt hash |
| `role` | VARCHAR(20) | NO | — | NOT NULL, CHECK IN ('admin', 'executive', 'marketing') |
| `marketing_id` | INTEGER | YES | NULL | FK → `marketing(id)` ON DELETE SET NULL |
| `created_at` | TIMESTAMP | YES | NOW() | |

**Role semantics:**
- `admin` — full CRUD, user management. `marketing_id` must be NULL.
- `executive` — read-only dashboard, all data. `marketing_id` must be NULL.
- `marketing` — own customer / follow-up record only. `marketing_id` required.

**FK behavior:** If a marketing record is deleted, `marketing_id` becomes NULL (user account preserved but loses role access — handle in app logic).

---

### `property_unit`

| Column | Type | Nullable | Default | Constraint |
|---|---|---|---|---|
| `id` | SERIAL | NO | auto | PRIMARY KEY |
| `unit_code` | VARCHAR(10) | NO | — | UNIQUE NOT NULL — format `UNT0001` |
| `nomor_unit` | VARCHAR(20) | NO | — | UNIQUE NOT NULL — alternate business key |
| `tipe_unit` | VARCHAR(50) | NO | — | NOT NULL, e.g. Type 69/98 (real data) |
| `alamat_unit` | VARCHAR(255) | YES | NULL | |
| `luas_tanah` | DECIMAL(10,2) | NO | — | NOT NULL, m² |
| `luas_bangunan` | DECIMAL(10,2) | NO | — | NOT NULL, m² |
| `harga_unit` | DECIMAL(15,2) | NO | — | NOT NULL, IDR |
| `status_unit` | VARCHAR(20) | NO | 'available' | NOT NULL, CHECK IN ('available', 'reserved', 'sold') |
| `deskripsi` | TEXT | YES | NULL | |
| `created_at` | TIMESTAMP | YES | NOW() | |
| `updated_at` | TIMESTAMP | YES | NOW() | |

**Indexes:** `idx_property_unit_status` on `status_unit` — filtered queries for available unit record.

---

### `customer`

| Column | Type | Nullable | Default | Constraint |
|---|---|---|---|---|
| `id` | SERIAL | NO | auto | PRIMARY KEY |
| `customer_code` | VARCHAR(10) | NO | — | UNIQUE NOT NULL — format `CUS0001` |
| `nama_customer` | VARCHAR(100) | NO | — | NOT NULL |
| `nomor_telepon` | VARCHAR(20) | NO | — | NOT NULL |
| `email` | VARCHAR(100) | YES | NULL | |
| `alamat` | VARCHAR(255) | YES | NULL | |
| `sumber_lead` | VARCHAR(50) | YES | NULL | CHECK IN ('WhatsApp', 'Instagram', 'Referral', 'Other') |
| `tanggal_lead_masuk` | DATE | NO | CURRENT_DATE | NOT NULL |
| `status_customer` | VARCHAR(20) | NO | 'New' | NOT NULL, CHECK IN ('New', 'Follow Up', 'Interested', 'Booking', 'Closed', 'Lost') |
| `marketing_id` | INTEGER | YES | NULL | FK → `marketing(id)` ON DELETE SET NULL |
| `created_at` | TIMESTAMP | YES | NOW() | |
| `updated_at` | TIMESTAMP | YES | NOW() | |

**Indexes:**
- `idx_customer_marketing_id` — filter customer record by assigned marketing
- `idx_customer_status` — filter by pipeline stage

**FK behavior:** Marketing deleted → `marketing_id` set NULL (customer record preserved, reassign manually).

---

### `follow_up`

| Column | Type | Nullable | Default | Constraint |
|---|---|---|---|---|
| `id` | SERIAL | NO | auto | PRIMARY KEY |
| `follow_up_code` | VARCHAR(10) | NO | — | UNIQUE NOT NULL — format `FUP0001` |
| `customer_id` | INTEGER | NO | — | NOT NULL, FK → `customer(id)` ON DELETE CASCADE |
| `marketing_id` | INTEGER | NO | — | NOT NULL, FK → `marketing(id)` ON DELETE RESTRICT |
| `unit_id` | INTEGER | YES | NULL | FK → `property_unit(id)` ON DELETE SET NULL |
| `tanggal_follow_up` | DATE | NO | — | NOT NULL |
| `metode_follow_up` | VARCHAR(20) | NO | — | NOT NULL, CHECK IN ('WhatsApp', 'Phone', 'Meeting') |
| `catatan_follow_up` | TEXT | YES | NULL | |
| `status_minat` | VARCHAR(20) | YES | NULL | CHECK IN ('Interested', 'Considering', 'Not Interested') |
| `created_at` | TIMESTAMP | YES | NOW() | |
| `updated_at` | TIMESTAMP | YES | NOW() | |

**Indexes:**
- `idx_follow_up_customer_id` — all follow-up for one customer
- `idx_follow_up_marketing_id` — all follow-up by one marketing staff

**FK behaviors:**
- Customer deleted → follow-up row CASCADE deleted
- Marketing deleted → RESTRICT (must reassign or delete follow-up first)
- Unit record deleted → `unit_id` set NULL (follow-up history preserved)

---

### `booking`

| Column | Type | Nullable | Default | Constraint |
|---|---|---|---|---|
| `id` | SERIAL | NO | auto | PRIMARY KEY |
| `booking_code` | VARCHAR(10) | NO | — | UNIQUE NOT NULL — format `BKG0001` |
| `customer_id` | INTEGER | NO | — | NOT NULL, FK → `customer(id)` ON DELETE RESTRICT |
| `unit_id` | INTEGER | NO | — | NOT NULL, FK → `property_unit(id)` ON DELETE RESTRICT |
| `tanggal_booking` | DATE | NO | CURRENT_DATE | NOT NULL |
| `status_booking` | VARCHAR(20) | NO | 'Active' | NOT NULL, CHECK IN ('Active', 'Cancelled', 'Completed') |
| `tanggal_pembatalan` | DATE | YES | NULL | Populate on cancellation |
| `alasan_pembatalan` | TEXT | YES | NULL | Populate on cancellation |
| `created_at` | TIMESTAMP | YES | NOW() | |
| `updated_at` | TIMESTAMP | YES | NOW() | |

**Indexes:**
- `idx_booking_customer_id`, `idx_booking_unit_id`, `idx_booking_status`
- `idx_one_active_booking_per_unit` — **partial unique** on `unit_id WHERE status_booking = 'Active'` → prevents double-booking at DB level
- `idx_one_active_booking_per_customer` — **partial unique** on `customer_id WHERE status_booking = 'Active'` → one active booking per customer

**FK behaviors:** Both `customer_id` and `unit_id` use RESTRICT — cannot delete customer or unit record while a booking row exists.

---

## 4. Status Transition Rules

### `status_unit` (`property_unit`)

```
available ──(booking created)──► reserved
reserved  ──(booking completed)─► sold
reserved  ──(booking cancelled)─► available
```

These transitions must be enforced in application code (API route / server action) alongside the booking INSERT/UPDATE, not by DB trigger.

### `status_customer` (`customer`)

```
New → Follow Up → Interested → Booking → Closed
                                        → Lost
```

Update `status_customer` when:
- First follow-up recorded → `Follow Up`
- Follow-up `status_minat = Interested` → `Interested`
- Booking created → `Booking`
- Booking completed → `Closed`
- Booking cancelled or marked lost → `Lost`

### `status_booking` (`booking`)

```
Active ──► Cancelled  (populate tanggal_pembatalan + alasan_pembatalan)
Active ──► Completed  (trigger unit → sold, customer → Closed)
```

Cancelled and Completed are terminal states — no further transitions.

---

## 5. Sample Queries

All examples use the `postgres` (Neon serverless) tagged template syntax.
Every table and column below exists in `sql/schema.sql`.

### 5.1 Admin — All customer with marketing name and unit availability summary

```ts
import { sql } from '@/lib/db'

// All customer with assigned marketing name
const customerList = await sql`
  SELECT
    c.customer_code,
    c.nama_customer,
    c.nomor_telepon,
    c.status_customer,
    c.sumber_lead,
    c.tanggal_lead_masuk,
    m.nama_marketing   AS assigned_marketing
  FROM customer c
  LEFT JOIN marketing m ON c.marketing_id = m.id
  ORDER BY c.created_at DESC
`

// Unit availability summary
const unitAvailability = await sql`
  SELECT
    status_unit,
    COUNT(*) AS total
  FROM property_unit
  GROUP BY status_unit
`
```

### 5.2 Marketing — Own customer with latest follow-up date

```ts
// marketingId from NextAuth session
const myCustomer = await sql`
  SELECT
    c.customer_code,
    c.nama_customer,
    c.nomor_telepon,
    c.status_customer,
    MAX(f.tanggal_follow_up) AS last_follow_up,
    COUNT(f.id)              AS total_follow_up
  FROM customer c
  LEFT JOIN follow_up f ON f.customer_id = c.id
  WHERE c.marketing_id = ${marketingId}
  GROUP BY c.id, c.customer_code, c.nama_customer, c.nomor_telepon, c.status_customer
  ORDER BY last_follow_up DESC NULLS LAST
`
```

### 5.3 Executive — Dashboard aggregates

```ts
const dashboard = await sql`
  SELECT
    (SELECT COUNT(*) FROM customer)                                  AS total_customer,
    (SELECT COUNT(*) FROM customer WHERE status_customer = 'Booking') AS customer_booking,
    (SELECT COUNT(*) FROM property_unit WHERE status_unit = 'available') AS unit_available,
    (SELECT COUNT(*) FROM property_unit WHERE status_unit = 'reserved')  AS unit_reserved,
    (SELECT COUNT(*) FROM property_unit WHERE status_unit = 'sold')      AS unit_sold,
    (SELECT COUNT(*) FROM booking WHERE status_booking = 'Active')       AS active_booking,
    (SELECT COALESCE(SUM(pu.harga_unit), 0)
     FROM booking b
     JOIN property_unit pu ON b.unit_id = pu.id
     WHERE b.status_booking = 'Completed')                           AS total_revenue
`

// Per-marketing performance
const perMarketing = await sql`
  SELECT
    m.marketing_code,
    m.nama_marketing,
    COUNT(DISTINCT c.id)                                      AS total_customer,
    COUNT(DISTINCT f.id)                                      AS total_follow_up,
    COUNT(DISTINCT bk.id) FILTER (WHERE bk.status_booking = 'Active')     AS active_booking,
    COUNT(DISTINCT bk.id) FILTER (WHERE bk.status_booking = 'Completed')  AS completed_booking
  FROM marketing m
  LEFT JOIN customer  c  ON c.marketing_id  = m.id
  LEFT JOIN follow_up f  ON f.marketing_id  = m.id
  LEFT JOIN booking   bk ON bk.customer_id  = c.id
  GROUP BY m.id, m.marketing_code, m.nama_marketing
  ORDER BY completed_booking DESC
`
```

### 5.4 Generate next code (utility)

```ts
// Example for customer_code
const result = await sql`
  SELECT LPAD(CAST(COUNT(*) + 1 AS TEXT), 4, '0') AS seq FROM customer
`
const customerCode = `CUS${result[0].seq}` // e.g. CUS0004
```

> Use a transaction when inserting to avoid race conditions under concurrent load.

---

## 6. Migration Strategy

Schema lives in `sql/schema.sql`. Run once per environment.

### Neon (production / staging)

1. Open Neon console → project → **SQL Editor**
2. Paste contents of `sql/schema.sql`
3. Execute — script drops and recreates all tables

### Local psql

```bash
psql $DATABASE_URL -f sql/schema.sql
```

### Environment variable

```env
# .env.local
DATABASE_URL=postgresql://user:pass@host/dbname?sslmode=require
```

```ts
// lib/db.ts
import { neon } from '@neondatabase/serverless'
export const sql = neon(process.env.DATABASE_URL!)
```

### Versioning note

This is an academic project with a single `schema.sql` drop-and-recreate approach. For production, replace with a migration tool (Drizzle ORM migrations or Flyway) when the schema needs incremental updates without data loss.

---

## 7. Code Generation Reference

| Table | Code column | Format | Example |
|---|---|---|---|
| `marketing` | `marketing_code` | `MKT` + 4-digit zero-padded | `MKT0001` |
| `customer` | `customer_code` | `CUS` + 4-digit zero-padded | `CUS0001` |
| `property_unit` | `unit_code` | `UNT` + 4-digit zero-padded | `UNT0001` |
| `follow_up` | `follow_up_code` | `FUP` + 4-digit zero-padded | `FUP0001` |
| `booking` | `booking_code` | `BKG` + 4-digit zero-padded | `BKG0001` |

Generate in app layer before INSERT (see §5.4). Codes are immutable after creation.

---

## Changelog

### 2026-10-07 — Rename plural → singular, sync to live Neon schema
- Rename tabel plural → singular mengikuti Conceptual Database tim: `customers`→`customer`, `property_units`→`property_unit`, `follow_ups`→`follow_up`, `bookings`→`booking`. Tidak ada tabel `marketing_profiles`; nama kanonis adalah `marketing`. Tidak ada tabel `units` standalone; nama kanonis adalah `property_unit`.
- Sinkronisasi seluruh dokumen (ERD mermaid, spesifikasi kolom, index, enum status, contoh query) ke schema live Neon (`sql/schema.sql`) dan nilai seed real (`sql/seed-data.sql`).
