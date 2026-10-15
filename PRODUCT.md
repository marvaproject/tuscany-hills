# PRODUCT.md — Tuscany Hills

Property marketing portal for Bandung real estate. Fullstack Next.js 16.4.0 + Tailwind v4 + PostgreSQL Neon. Role-based: admin, marketing.

Key surfaces: `/dashboard/admin/*` (full CRUD + global oversight: all customers/bookings/follow-ups, marketing accounts, unit property, dashboard with per-marketing performance ranking and global follow-up history), `/marketing/*` (scoped to own `marketing_id`: own leads, follow-ups, bookings, personal performance dashboard).

Visual authority: `docs/DESIGN.md` (shadcn-admin reference, `lib/colors.ts`, `docs/shadcn-admin/src/styles/theme.css` tokens copied byte-identical). No extra colors or fonts.
