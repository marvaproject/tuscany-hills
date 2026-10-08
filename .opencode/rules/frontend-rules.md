# Frontend Rules — Tuscany Hills Bandung

## Skill Trigger Rule

**Before starting any UI component task:**
1. Load `impeccable` skill
2. Run `/audit` on any existing related UI
3. Load `design-taste-frontend`

No UI component is written without this sequence. This prevents generic, low-quality output.

---

## Tailwind CSS v4

- **Utility-first always** — compose from utilities, never write custom CSS for spacing, color, or typography that Tailwind covers
- **No custom CSS unless unavoidable** — only for browser-specific quirks or CSS features Tailwind doesn't expose (e.g., complex `clip-path`); document why in a comment
- **No `@apply`** except base resets in `globals.css`
- **No tokens or colors outside `docs/shadcn-admin/src/styles/theme.css`** — this is the only token source. Do not invent new CSS variables, hex values, or ad-hoc Tailwind color classes. See `docs/DESIGN.md` for the full token list and usage rules — do not duplicate it here.
- **Never inline `style=""`** — Tailwind class or nothing

---

## Client Interactivity

- Server Component is the default for every component. Add `'use client'` only when the component needs state (`useState`), browser APIs, or event handlers.
- Use plain React hooks (`useState`, `useEffect`, `useRef`, etc.) for interactivity — dropdowns, modals, toggles, tab switching.
- No Vue, no jQuery, no Alpine.js — this is a React/Next.js codebase.
- Keep client state small and co-located with the component that owns it. Shared state (e.g., notification count) lifts to the nearest Server Component ancestor via props, or a small context provider if truly cross-cutting.
- Client Components stay leaf nodes — hoist data fetching up to the Server Component ancestor.

---

## shadcn-admin Component Porting

- Components are ported from `docs/shadcn-admin/src/components/` — this is the reference implementation, not inspiration.
- File names: `kebab-case.tsx`, matching the source where possible.
- Props declared via TypeScript `interface` or `type`, not `@props` or runtime prop declarations.
- See `docs/DESIGN.md` for the full porting rule (the 3 things allowed to change: copy/text to Indonesian, field-to-column mapping, data wiring to Neon). Everything else — markup, class names, spacing, structure — stays byte-identical to the source.
- Never duplicate layout markup — reuse the ported shell components (`admin-shell.tsx`, `admin-sidebar.tsx`, `admin-header.tsx`).

---

## Responsive Breakpoints — Mobile-First

- Write base styles for mobile, then layer up:
  - `sm:` — 640px (small tablets)
  - `md:` — 768px (tablets)
  - `lg:` — 1024px (laptops) ← primary breakpoint for this dashboard
  - `xl:` — 1280px (large screens)
- Sidebar collapses to a top nav or hamburger on `< lg`
- Tables scroll horizontally on mobile: wrap in `<div className="overflow-x-auto">`
- Forms stack single-column on mobile, two-column on `md:` and above

---

## Status Badge Color System

Use the `Badge` component from `components/ui/badge.tsx` (shadcn-admin port) for all status display. Never apply ad-hoc status colors inline.

Status → variant mapping must use tokens already defined in `theme.css` (`chart-1` through `chart-5`, or semantic colors like `destructive`/`muted`/`secondary`). **Never** hardcode a new hex value or a Tailwind color class like `bg-green-100` — that directly contradicts the no-custom-token rule above.

```tsx
<Badge variant={statusToVariant(unit.status)} />
```

The status → variant mapping function lives alongside the component, not inline in parent views. If the existing token set doesn't cover a needed status color, that's a signal to revisit the mapping — not to add a new hardcoded class.

---

## Form Validation Patterns

- Use `react-hook-form` + `zod` + the shadcn `Form` component, following the pattern in `docs/shadcn-admin/src/features/users/users-action-dialog.tsx`.
- Server-side validation (Zod schema re-validated in the Route Handler) is always authoritative. Client-side validation is UX only — never trust it as the security boundary.
- Display field errors via `<FormMessage />`, not manual error paragraphs.
- Submit buttons disable during submission using the form's `isSubmitting` state, not manual flags.

---

## Table Patterns

Use the shadcn-admin data-table toolkit (`components/data-table/`): `column-header`, `toolbar`, `faceted-filter`, `pagination`, `bulk-actions` — composed via the provider + columns + table pattern.

Reference implementation: `docs/shadcn-admin/src/features/users/` or `docs/shadcn-admin/src/features/tasks/` for the full column definition + table instance + toolbar wiring.

- Empty state handled by the data-table component itself, not ad-hoc JSX.
- Action columns right-aligned, following the reference pattern.
- No manual `<table>` markup — if the data-table toolkit doesn't cover a case, extend it rather than dropping back to raw HTML tables.
