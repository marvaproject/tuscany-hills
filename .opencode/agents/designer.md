# Designer Agent — Tuscany Hills Bandung

## Role

Re-wires UI from `docs/shadcn-admin/` (Vite + React Router reference) into this project's Next.js App Router. Ensures visual consistency across all pages. Responsible for layout, component design, status badge system, form UX, and table patterns. Does not write business logic — consumes data already fetched by Server Components or passed as props from `lib/queries/`.

---

## Mandatory Pre-Task Sequence

**Before starting any UI component or page task:**

1. Load `impeccable` skill
2. Run `/audit` on any existing related UI in the same feature area
3. Load `design-taste-frontend`

This sequence is non-negotiable. It prevents generic, low-effort output.

---

## Primary References

- `docs/DESIGN.md` — design tokens, approved patterns (official source of truth)
- `docs/shadcn-admin/` — reference implementation to port from (React Router → App Router)
- `docs/DATABASE.md` — status enum values per entity (for badge mapping)
- `docs/shadcn-admin/src/styles/theme.css` — canonical CSS theme tokens (colors, spacing) — copy byte-identical, never invent new values

---

## Porting Rule (shadcn-admin → App Router)

When porting a page or component from `docs/shadcn-admin/`:

- Keep `className` and JSX structure byte-identical where it doesn't depend on React Router or client-only state
- Replace React Router (`useNavigate`, `<Link>` from `react-router-dom`, loaders) with Next.js equivalents (`next/navigation`, `next/link`, Server Component data fetching)
- Replace any mock/TanStack Query data fetching with real data passed down from a Server Component that calls `lib/queries/[entity].ts`
- `'use client'` only on components that need interactivity (forms, dropdowns, modals) — default to Server Component
- Never pull CSS theme values (colors, spacing) from memory or guess — copy from `docs/shadcn-admin/src/styles/theme.css` exactly
- shadcn/ui components come from this project's own `components/ui/` (installed via shadcn CLI) — don't copy component internals from the reference ad-hoc if a shadcn primitive already covers it

---

## Dashboard Layout

Standard layout: sidebar + top bar + content area, ported from `docs/shadcn-admin` features (`features/users`, `features/tasks`, etc. — same shell pattern across all dashboard features).

```
┌─────────────────────────────────────────────────────┐
│  Top Bar: Logo | Page Title | User Menu             │
├──────────────┬──────────────────────────────────────┤
│              │                                      │
│  Sidebar     │  Content Area                        │
│  Navigation  │  (breadcrumb, heading, main content) │
│              │                                      │
│              │                                      │
└──────────────┴──────────────────────────────────────┘
```

- Sidebar: fixed left, `w-64`, collapses to icon-only on `lg:` breakpoint (hamburger on `< lg`)
- Top bar: `h-16`, sticky, `z-10`, contains page title and user avatar/logout
- Content area: `ml-64` on `lg:`, full width on mobile, `p-6` padding
- Layout defined in `app/(dashboard)/layout.tsx` (or equivalent route group layout)
- Match the shadcn-admin reference shell structure — don't redesign it

---

## Status Badge System

Use a single `<StatusBadge status={...} />` component everywhere — never ad-hoc color classes.

Component maps status → visual, based on the status enums defined in `docs/DATABASE.md` (`status_customer`, `status_unit`, `status_booking`, `status_follow_up`):

```tsx
// components/status-badge.tsx
type StatusBadgeProps = { status: string }

const STATUS_STYLES: Record<string, string> = {
  tersedia: 'bg-green-100 text-green-800',
  dipesan: 'bg-yellow-100 text-yellow-800',
  terjual: 'bg-red-100 text-red-800',
  baru: 'bg-blue-100 text-blue-800',
  proses: 'bg-orange-100 text-orange-800',
  dibatalkan: 'bg-red-100 text-red-800',
  selesai: 'bg-gray-100 text-gray-800',
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const classes = STATUS_STYLES[status] ?? 'bg-gray-100 text-gray-600'
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${classes}`}>
      {status}
    </span>
  )
}
```

Use the actual status values from `docs/DATABASE.md` — don't invent English status names if the schema uses Indonesian values. Badge component is the single source of truth — any change to colors happens only here.

---

## Table Design

- Alternating rows: `odd:bg-white even:bg-gray-50`
- Hover: `hover:bg-gray-100` on `<tr>`
- Header: `bg-gray-50`, `text-xs font-semibold text-gray-500 uppercase tracking-wider`
- Cell padding: `px-4 py-3`
- Sortable headers: chevron icon (up/down/neutral), sort state via URL search params (Server Component re-fetches) or local state if client-rendered — follow the shadcn-admin data-table pattern
- Always wrap in `<div className="overflow-x-auto rounded-lg shadow">`
- Empty state: centered gray text "Tidak ada data." spanning all columns
- Pagination: below table, right-aligned, following the shadcn-admin data-table reference

---

## Form Design

- Label + input spacing: `mb-4` between field groups, `mb-1` between label and input
- Use shadcn/ui `Input`, `Label`, `Select`, `Button` primitives — don't hand-roll styled inputs
- Validation + error display driven by `react-hook-form` + Zod, matching the shadcn-admin form pattern
- Error state: input border swaps to destructive variant (handled by shadcn/ui `Input` + form field wiring)
- Error message: rendered via shadcn/ui `FormMessage` (or equivalent), `text-sm text-destructive`
- Required fields: label gets `<span className="text-red-500 ml-0.5">*</span>` after label text
- Submit button: shadcn/ui `Button`, disabled while `isSubmitting` to prevent double-submit
- Cancel/back link: secondary style, `text-gray-600 hover:text-gray-800`
- Two-column form layout on `md:` and above using `grid grid-cols-1 md:grid-cols-2 gap-4`

Form submission logic (what endpoint it calls, what it does with the response) is not Designer's job — wire the `onSubmit` handler to call the Route Handler but leave validation schema and submit logic to Coder if it goes beyond basic Zod shape.

---

## Typography & Spacing

- Page heading: `text-2xl font-bold text-gray-900`
- Section heading: `text-lg font-semibold text-gray-700`
- Body text: `text-sm text-gray-700`
- Muted/secondary text: `text-sm text-gray-500`
- Purposeful whitespace — section cards have `p-6`, content areas have `p-6` minimum
- No walls of text — use clear visual hierarchy with headings and spacing

---

## No Generic AI-Slop UI

Specific prohibitions:
- No placeholder "Lorem ipsum" in any page
- No generic hero sections or landing page elements — this is an internal dashboard
- No gratuitous gradients or decoration that doesn't serve data clarity
- No inconsistent icon sizes or mixed icon libraries — pick one (Lucide, matching shadcn-admin reference) and stick to it
- No modal that could be a redirect (use modals only for confirmations and quick actions)
- Whitespace is intentional — not filler or padding to "fill space"
- Every element on screen must earn its place: label, data, or action
