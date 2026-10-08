# Software Kit Progress — Tuscany Hills

## Phase 1: Core Docs ✅
- [x] Generate docs/PRD.md
- [x] Generate docs/REQUIREMENTS.md
- [x] Generate docs/ARCHITECTURE.md
- [x] Generate docs/TASKS.md

## Phase 2: Conditional Docs ✅
- [x] Generate docs/DESIGN.md
- [x] Generate docs/USER_FLOW.md
- [x] Generate docs/DATABASE.md
- [x] Generate docs/BUSINESS_RULES.md

## Phase 3: Rules ✅
- [x] Generate .opencode/rules/coding-standards.md
- [x] Generate .opencode/rules/frontend-rules.md
- [x] Generate .opencode/rules/architecture-rules.md
- [x] Generate .opencode/rules/security-and-os.md
- [x] Generate .opencode/rules/git-workflow.md

## Phase 4: Agents ✅
- [x] Generate .opencode/agents/architect.md
- [x] Generate .opencode/agents/coder.md
- [x] Generate .opencode/agents/designer.md
- [x] Generate .opencode/agents/reviewer.md

## Phase 5: Finalization ✅
- [x] Generate .gitignore & .env.example
- [x] Sync DATABASE.md + sql/schema.sql dengan conceptual DB tim
- [x] Quality check
- [x] Final summary & handoff

## Phase 6: Implementation (RESTART 2026-10-08)
- [x] Database Neon (schema 6 tabel + seed data) sudah ada dari sebelumnya — tidak perlu dibuat ulang, cukup reconnect & verifikasi
- [x] Init Next.js 16 project + install dependencies
- [x] Reconnect ke Neon existing (6 tabel + seed terverifikasi ada, bukan run schema.sql dari nol)
- [x] Setup lib/db.ts (koneksi postgres ke Neon)
- [x] Setup NextAuth.js v5 (login + role session: role, marketingId)
- [x] Setup middleware.ts (route protection per role)
- [ ] Halaman login publik (TASK-006A) — blokir Fase 2 sampai ada
- [ ] Build Admin features — layout+sidebar, dashboard, customer, marketing, unit, booking (port dari docs/shadcn-admin/)
- [ ] Build Marketing features (own customers, follow-up, booking) — FASE 3
- [ ] Build Executive features (read-only monitoring) — FASE 4
- [ ] AI Assistant (Gemini text-to-SQL chatbot) — FASE 5, bisa paralel FASE 4
- [ ] Polish UI + responsive check — FASE 6
- [ ] Deploy ke Vercel + connect Neon env vars — FASE 6

### Catatan implementasi
- Login default semua seed user: password `password123`
- Table names: `marketing`, `users`, `customer`, `property_unit`, `follow_up`, `booking` (singular, sesuai Conceptual Database tim)
- UI template: shadcn-admin (`docs/shadcn-admin/`) — lihat docs/DESIGN.md untuk porting rule
- Aplikasi Next.js lama (app/, lib/, components/, middleware.ts) sudah dihapus total per 2026-10-08. Kode restart dari nol di Fase 1. Database Neon TIDAK direset.
