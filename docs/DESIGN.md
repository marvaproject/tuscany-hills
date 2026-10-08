# Design — Tuscany Hills

> Dokumen ini TIDAK membahas style, warna, spacing, tipografi, atau komponen visual apapun.
> Satu-satunya sumber kebenaran visual adalah `docs/shadcn-admin/` (vendored reference,
> Vite + React Router + TanStack Query/Table SPA — dibaca langsung dari situ, TIDAK
> dimount atau diimpor ke app).

## Token

Satu-satunya token sah: `docs/shadcn-admin/src/styles/theme.css` + `index.css`
(CSS variables OKLCH — `--background`, `--primary`, `--radius: 0.625rem`, `--chart-1..5`, dst).
Dicopy byte-identical ke `app/globals.css`. Tidak ada token warna/font/radius/shadow
tambahan apapun di luar itu.

Font: Inter + Manrope. Di shadcn-admin asli dimuat via Google Fonts `<link>` tag di
`index.html`; di Next.js diadaptasi pakai `next/font/google` — mekanisme beda, font
family dan value tetap sama, bukan perubahan token.

Chart: Recharts, lewat wrapper `components/ui/chart.tsx` (ikut bundling shadcn-admin).

## Aturan Porting

Komponen shadcn-admin dipakai **mentah** — className, spacing, radius, shadow, color
token, dan struktur JSX tidak diubah.

Yang boleh diganti hanya 3 hal:

1. **Copy teks** — label dan placeholder berbahasa Indonesia, sesuai domain
   (customer / unit properti / booking / marketing, bukan "users" / "tasks" generik template).
2. **Field yang ditampilkan** — sesuai kolom real di `sql/schema.sql`
   (contoh: `nama_customer`, `nomor_telepon`, `status_unit`), bukan field dummy template.
3. **Wiring data** — mock/TanStack Query template diganti query SQL asli ke Neon.
   Nama tabel, kolom, dan enum status mengacu ke `docs/DATABASE.md`.

Yang TIDAK boleh: menambah warna baru, mengubah className/spacing/struktur JSX,
me-re-style komponen template, atau mengarang data trend/metrik yang tidak ada
sumbernya (contoh: baris "+12% from last month" di stat card dibuang, bukan diisi
angka palsu).

## Pengecualian Teknis: Re-wire Routing & Data-Fetching

shadcn-admin adalah Vite + React Router SPA; project ini Next.js App Router. Dua hal
ini WAJIB di-re-wire saat porting:

- **Routing** — konfigurasi route React Router → file-based routing App Router.
- **Data-fetching** — mock fetch/TanStack Query → fetch langsung di Server Component
  dari `lib/db.ts`, atau Route Handler untuk mutasi.

Ini pengecualian infrastruktur, BUKAN pengecualian visual — JSX, className, dan token
tetap byte-identical dengan aslinya.

## Elemen Tidak Relevan

Audit saat porting: hapus (bukan direstyle) elemen demo yang tidak relevan dengan
domain Tuscany Hills (contoh: fitur app marketplace, chat demo, dst dari shadcn-admin
yang bukan kebutuhan MVP). Dibuang sepenuhnya, bukan di-restyle.

Kalau pola yang dibutuhkan tidak ada di shadcn-admin: cari padanan terdekat di
`docs/shadcn-admin/src/features/*` atau `components/`. Jangan bikin pola visual baru
di luar reference.

## Referensi Terkait

- Struktur folder dan strategi porting: `docs/ARCHITECTURE.md`
- Schema, kolom, dan enum status: `docs/DATABASE.md`
- Alur per role: `docs/USER_FLOW.md`
