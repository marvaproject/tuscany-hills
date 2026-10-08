# Architecture Rules — Tuscany Hills Bandung

Stack: Next.js 16 (App Router) · TypeScript · React 19 · PostgreSQL (Neon serverless) · NextAuth v5 · Vercel

---

## Layering

```
Browser (React Client Component)
  ↓ fetch()
app/api/[resource]/route.ts          ← API Route Handler
  ↓ imports
lib/queries/[entity].ts              ← SQL query functions
  ↓ imports
lib/db.ts                            ← single sql connection (Neon)
  ↓
PostgreSQL on Neon
```

**Rules:**
- Data flows **down** only. No layer may import from a layer above it.
- Server Components may call `lib/queries/` directly (they are server-side). They must **not** call API routes.
- Client Components may **never** import from `lib/queries/` or `lib/db.ts`. They always go through API routes.
- API route handlers may **not** contain business logic SQL inline — they call functions from `lib/queries/`.

---

## Server Components

- Pages (`page.tsx`) are Server Components. Fetch data directly from `lib/queries/` and pass as props.
- No business logic in Server Components — only data fetch + render.
- If a page needs interactivity, extract the interactive part into a separate Client Component file.

Example:
```
app/dashboard/customers/page.tsx          ← Server Component: fetches, passes data
app/dashboard/customers/customer-table.tsx ← 'use client': handles sort/filter state
```

---

## Client Components

- Marked with `'use client'` at the top of the file.
- Must **not** import `lib/db.ts`, `lib/queries/`, or any module that uses the `postgres` package.
- All data mutations go through `fetch('/api/...')`.
- Keep Client Components as leaf nodes in the tree — hoist data fetching to the nearest Server Component ancestor.

---

## API Route Handlers

Each route handler is responsible for exactly these steps (in order):

1. `auth()` dari `lib/auth.ts` — authenticate
2. Role check on `session.user.role` — authorise
3. Zod parse of request body or query params — validate input
4. Ownership check if role is `marketing`
5. Call a function from `lib/queries/[entity].ts` — query
6. Return `NextResponse.json(...)` with correct status code

Handlers must not contain raw SQL. Handlers must not contain business logic beyond the checks above.

---

## lib/db.ts

```typescript
// lib/db.ts
import postgres from 'postgres';

if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL is not set');
}

export const sql = postgres(process.env.DATABASE_URL, { ssl: 'require' });
```

- This is the **only** place a `postgres()` connection is created.
- All other files import `sql` from `@/lib/db`.
- Never create a second connection anywhere else in the codebase.
- This file must remain server-only (it is never imported into Client Components).

---

## lib/queries/ — Required Files

One file per entity. Each file exports typed async functions. No business logic — only SQL.

| File | Responsibility |
|---|---|
| `lib/queries/customers.ts` | CRUD for customers, status updates, assignment queries |
| `lib/queries/units.ts` | CRUD for units, status updates, availability queries |
| `lib/queries/bookings.ts` | Create, cancel, close bookings; transactional multi-table updates |
| `lib/queries/follow-ups.ts` | Create, read, update, soft-delete follow-ups |
| `lib/queries/users.ts` | User auth lookup, password update, marketing profile queries |

Function naming convention:
- `getCustomers(filters)` — list
- `getCustomerById(id)` — single
- `createCustomer(data)` — insert
- `updateCustomer(id, data)` — update
- `deleteCustomer(id)` — delete
- `createBookingWithTransaction(data)` — multi-table transactional operation

---

## middleware.ts

`middleware.ts` at the project root handles **route protection only**:

```typescript
// middleware.ts
import { auth } from '@/lib/auth'

export default auth((req) => {
  const session = req.auth
  const { pathname } = req.nextUrl
  if (!session && pathname.startsWith('/dashboard')) return redirect('/login')
  // role-specific redirects — lihat docs/ARCHITECTURE.md §7 untuk full logic
})

export const config = { matcher: ['/dashboard/:path*', '/login'] }
```

- No business logic in middleware.
- No DB calls in middleware.
- Role-based page routing (which dashboard to show) is handled inside the page itself, not in middleware.

---

## Directory Structure

```
app/
  login/page.tsx          ← public login page, no dashboard layout/sidebar
  dashboard/
    page.tsx               ← /dashboard index (role redirect)
    layout.tsx             ← shared dashboard layout
    admin/
      layout.tsx            ← guard (auth() + role check) + AdminShell
      page.tsx
      customers/
        page.tsx
        [id]/page.tsx
      units/
      bookings/
      marketing/
    marketing/
      page.tsx
      customers/
      follow-ups/
      bookings/
    executive/
      page.tsx
      customers/
      follow-ups/
      bookings/
  api/
    auth/[...nextauth]/route.ts   ← thin re-export: export const { GET, POST } = handlers
    customers/
      route.ts            ← GET list, POST create
      [id]/
        route.ts          ← GET one, PUT/PATCH, DELETE
    units/route.ts
    bookings/
      route.ts
      [id]/
        route.ts
        cancel/route.ts
        close/route.ts
    follow-ups/route.ts
    users/route.ts
lib/
  db.ts
  queries/
    customers.ts
    units.ts
    bookings.ts
    follow-ups.ts
    users.ts
  types/
    customer.ts
    unit.ts
    booking.ts
    follow-up.ts
    user.ts
  auth.ts                 ← NextAuth v5: NextAuth({...}) → { handlers, auth, signIn, signOut }
components/
  ui/                     ← shadcn/ui components (do not edit)
  [feature-name].tsx      ← app-specific components
middleware.ts
```

No `(auth)`/`(dashboard)` route groups — `app/login/page.tsx` and `app/dashboard/` are both top-level. See `docs/ARCHITECTURE.md` §5 for the authoritative structure.

---

## No-Fly Zones

- `lib/db.ts` imported in a Client Component → **forbidden**
- SQL string concatenation → **forbidden**
- `auth()` skipped in a mutating API route → **forbidden**
- Business logic SQL inside a route handler (not in `lib/queries/`) → **forbidden**
- Second `postgres()` connection anywhere → **forbidden**
- `process.env.DATABASE_URL` referenced outside `lib/db.ts` → **forbidden**
