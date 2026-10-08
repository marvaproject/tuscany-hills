# Roadmap — Tuscany Hills Property Marketing & Sales Management System

> Dokumen ini adalah panduan alur keseluruhan project.
> Jika melenceng atau ada masalah, kembali ke sini untuk orientasi.
> Detail teknis per task ada di `docs/PROGRESS.md` dan `docs/TASKS.md`.

> **Catatan restart (2026-10-08):** Aplikasi lama dihapus total, project dimulai ulang
> dari Fase 1. Database Neon (schema + seed data) TETAP dipertahankan — tidak di-reset,
> tidak di-drop, tidak di-run ulang dari nol. Template UI baru: `docs/shadcn-admin/`
> (BUKAN Tailwind Admin Template lama). Semua dokumentasi + `.opencode/` sudah direvisi
> final ke stack ini sebelum kode mulai ditulis lagi.

---

## Gambaran Besar

```
FASE 0: Persiapan & Dokumentasi  ✅ SELESAI
  ↓
FASE 1: Foundation (Setup Project) ⬜ BELUM (restart total dari kode)
  ↓
FASE 2: Fitur Admin               ⬜ BELUM
  ↓
FASE 3: Fitur Marketing           ⬜ BELUM
  ↓
FASE 4: Fitur Executive           ⬜ BELUM
  ↓
FASE 5: AI Assistant              ⬜ BELUM
  ↓
FASE 6: Polish & Deploy           ⬜ BELUM
  ↓
FASE 7: Landing Page (Phase 2)    ⬜ FUTURE
```

---

## FASE 0 — Persiapan & Dokumentasi ✅

Semua keputusan desain, arsitektur, dan database sudah terdokumentasi ulang total
(2026-10-08), termasuk `.opencode/rules/` dan `.opencode/agents/`.

**Output:**
- `docs/PRD.md` — tujuan & scope produk
- `docs/REQUIREMENTS.md` — requirement fungsional & non-fungsional
- `docs/ARCHITECTURE.md` — arsitektur sistem, stack, folder structure, RBAC, request flow
- `docs/DATABASE.md` — schema CANONICAL (6 tabel singular, sync ke Neon live)
- `docs/TASKS.md` — 26+ task implementasi per fase
- `docs/DESIGN.md` — token tunggal dari `docs/shadcn-admin/`, aturan porting
- `docs/USER_FLOW.md` — alur pengguna per role
- `docs/BUSINESS_RULES.md` — aturan bisnis, role matrix, spin wheel algorithm
- `sql/schema.sql` — DDL PostgreSQL (referensi/fallback rebuild, bukan dijalankan ulang)
- `sql/seed-data.sql` — referensi data seed (sudah ada live di Neon)
- `.opencode/rules/` + `.opencode/agents/` — guardrails coding, sudah direvisi ke stack final

---

## FASE 1 — Foundation ⬜

**Tujuan:** Project Next.js baru bisa jalan di lokal, bisa login, reconnect ke database
Neon yang sudah ada (bukan buat baru).

**Checklist:**
- [x] Init Next.js 16 + TypeScript + Tailwind v4 + shadcn/ui (`npx shadcn@latest init`)
- [x] Reconnect ke Neon existing — 6 tabel + seed terverifikasi ada (TIDAK run schema.sql sebagai create)
- [x] Buat `lib/db.ts` (koneksi `postgres` npm package ke Neon)
- [x] Setup NextAuth v5 (`auth()` dari `lib/auth.ts`, bcrypt cost 12)
- [x] Buat `middleware.ts` (proteksi route per role, `auth()` wrapper v5)
- [ ] Halaman login publik (TASK-006A) + redirect login → dashboard sesuai role

**Selesai jika:** Bisa login sebagai admin/marketing/executive (`password123`) dan masuk
ke dashboard masing-masing, dengan data yang sama seperti sebelum restart.

---

## FASE 2 — Fitur Admin ⬜

**Tujuan:** Admin bisa kelola semua data, UI porting dari `docs/shadcn-admin/`
byte-identical (lihat `docs/DESIGN.md`).

**Checklist:**
- [ ] Layout + sidebar — port dari `docs/shadcn-admin/src/components/layout/` (app-sidebar, nav-group, nav-user, header)
- [ ] Dashboard admin (stat cards + Recharts, pola dari `features/dashboard/`)
- [ ] CRUD Customer (list, tambah, edit, hapus) — pola provider+columns+table+toolbar dari `features/users/`
- [ ] Assign customer ke marketing (spin wheel least-active + manual override)
- [ ] CRUD Marketing account (+ auto-create login user, bcrypt cost 12)
- [ ] CRUD Unit properti + status display (badge shadcn)
- [ ] List semua booking + mark as sold

**Selesai jika:** Admin bisa input customer baru dan assign ke marketing, UI
byte-identical dari source (hanya copy teks/field/data-wiring yang diganti).

---

## FASE 3 — Fitur Marketing ⬜

**Tujuan:** Marketing bisa kelola customer mereka sendiri (query selalu filter
`marketing_id = session.user.marketingId`).

**Checklist:**
- [ ] Dashboard marketing (customer sendiri, pending follow-up)
- [ ] List customer milik sendiri + filter status
- [ ] Catat follow-up (metode, catatan, status minat)
- [ ] Lihat riwayat follow-up per customer
- [ ] Buat booking (pilih unit available)
- [ ] Batalkan booking (isi alasan, konfirmasi)

**Selesai jika:** Marketing bisa log follow-up dan buat booking, data terisolasi per akun.

---

## FASE 4 — Fitur Executive ⬜

**Tujuan:** Executive bisa monitor semua data (read-only), reuse data-table toolkit
tanpa action column/dialogs.

**Checklist:**
- [ ] Dashboard executive (ringkasan pipeline, unit, booking)
- [ ] List semua customer (read-only + filter)
- [ ] List semua follow-up (read-only)
- [ ] List semua booking (read-only)

**Selesai jika:** Executive bisa lihat semua data tanpa bisa edit apapun.

---

## FASE 5 — AI Assistant ⬜

**Tujuan:** Chat AI yang bisa jawab pertanyaan dari database, isolasi role server-side.

**Checklist:**
- [ ] `lib/ai.ts` — Gemini client + fallback 6 API key
- [ ] `lib/text-to-sql.ts` — system prompt builder (schema + role + knowledge base)
- [ ] `/api/ai/chat` — API route (`auth()` → prompt → Gemini → SQL → response)
- [ ] UI chat panel (shadcn Sheet/Dialog, floating button di `app/dashboard/layout.tsx`)
- [ ] localStorage untuk history chat per user
- [ ] Test role isolation (marketing hanya lihat data sendiri, filter server-side)
- [ ] Test fallback key rotation

**Selesai jika:** User bisa tanya "customer saya yang belum follow-up?" dan dapat
jawaban dari data real, marketing tidak bisa bypass filter.

---

## FASE 6 — Polish & Deploy ⬜

**Tujuan:** Sistem siap demo, deployed online.

**Checklist:**
- [ ] Audit status badge pakai komponen `Badge` shadcn-admin (bukan hardcode warna)
- [ ] Responsive check (mobile & desktop)
- [ ] Role access audit (tidak ada unauthorized access)
- [ ] Setup Vercel project + connect GitHub repo
- [ ] Set semua env vars di Vercel (`POSTGRES_URL`, `AUTH_SECRET`, `AUTH_URL`, `GEMINI_KEY_1..6`)
- [ ] Deploy & test production

**Selesai jika:** URL Vercel bisa dibuka, login berfungsi, AI assistant jalan.

---

## FASE 7 — Landing Page (Phase 2 / Future) ⬜

**Tujuan:** Halaman publik promosi Tuscany Hills.

**Checklist:**
- [ ] Halaman publik `/` (tanpa login)
- [ ] Tampilkan data unit dari database
- [ ] Form inquiry → buat lead customer baru
- [ ] AI assistant publik (jawab pertanyaan tentang Tuscany Hills)

**Selesai jika:** Calon buyer bisa lihat info unit dan kirim inquiry tanpa login.

---

## Stack Referensi

| Komponen | Teknologi |
|---|---|
| Framework | Next.js 16.4.0 (App Router) |
| Language | TypeScript (strict) |
| UI | Tailwind CSS v4 + shadcn/ui |
| UI Template | shadcn-admin (`docs/shadcn-admin/`) |
| Chart | Recharts (via `components/ui/chart.tsx`) |
| Database | PostgreSQL (Neon) |
| Query | Raw SQL (`postgres` package, no ORM) |
| Auth | NextAuth v5 (`auth()` dari `lib/auth.ts`) |
| AI | Google Gemini 1.5 Flash (6 key fallback) |
| Deploy | Vercel (app) + Neon (database) |

---

## Jika Melenceng — Cara Kembali

1. Baca **ROADMAP.md** ini — lihat fase mana yang sedang berjalan
2. Baca **PROGRESS.md** — lihat task mana yang sudah/belum selesai
3. Baca **TASKS.md** — lihat detail task + acceptance criteria
4. Baca **BUSINESS_RULES.md** — kalau ada konflik logika bisnis
5. Baca **DATABASE.md** — kalau ada pertanyaan soal schema
6. Baca **DESIGN.md** — kalau ada pertanyaan soal porting UI dari shadcn-admin

> Urutan fase **wajib berurutan** — jangan lompat ke Fase 3 sebelum Fase 2 selesai.
> Exception: Fase 5 (AI) bisa dikerjakan paralel dengan Fase 4 jika tim dibagi.
