# Coding Standards — Tuscany Hills Bandung

Stack: Next.js 16 (App Router) · TypeScript · React 19 · PostgreSQL (Neon) · Tailwind CSS v4 · shadcn/ui (ported from docs/shadcn-admin/)

---

## TypeScript

- `strict: true` always. No exceptions.
- No `any`. Use `unknown` and narrow, or define a type/interface.
- Explicit return types on all exported functions.
- Prefer `type` over `interface` for plain shapes; use `interface` only when extension is intentional.
- Enums → use `as const` objects instead (tree-shakeable, no runtime overhead):
  ```typescript
  export const CustomerStatus = {
    NEW: 'new',
    IN_PROGRESS: 'in_progress',
    BOOKED: 'booked',
    CANCELLED: 'cancelled',
    CLOSED: 'closed',
  } as const;
  export type CustomerStatus = (typeof CustomerStatus)[keyof typeof CustomerStatus];
  ```

---

## Next.js App Router

- **Server Components by default.** Add `'use client'` only when the component needs browser APIs, state (`useState`), or event handlers.
- No `async/await` in Client Components for data fetching — fetch in Server Components or via API routes.
- Page files (`page.tsx`) are always Server Components. Never add `'use client'` to a page.
- Layout files (`layout.tsx`) are Server Components unless they wrap providers that require client context.
- Loading and error boundaries (`loading.tsx`, `error.tsx`) follow Next.js conventions.
- Never call DB or `lib/db.ts` from a Client Component — always go through an API route.

---

## File Naming

- Files: `kebab-case.ts` / `kebab-case.tsx`.
- React components (exported): `PascalCase` function name, file name `kebab-case.tsx`.
- API routes: `app/api/[resource]/route.ts` for collection, `app/api/[resource]/[id]/route.ts` for single item.
- Query files: `lib/queries/customers.ts`, `lib/queries/units.ts`, etc. (one file per entity).
- Types: `lib/types/` — one file per domain (`customer.ts`, `booking.ts`, etc.).

---

## API Routes

Every route handler must follow this exact order:

1. **Auth check** — `auth()` dari `lib/auth.ts` (NextAuth v5). Return `401` if no session.
2. **Role check** — verify `session.user.role`. Return `403` if wrong role.
3. **Input validation** — parse request body with Zod schema. Return `422` with `{ errors }` if invalid.
4. **Ownership check** (for Marketing role) — verify the resource belongs to the session user. Return `403` if not.
5. **Business rule check** — verify pre-conditions (status, constraints). Return `422` with `{ error }` if violated.
6. **Query** — call the appropriate function from `lib/queries/`.
7. **Response** — return `NextResponse.json(data, { status: 200 | 201 })`.

Never leak DB errors to the client. Catch query errors server-side, log them, return a generic `500` with `{ error: 'Internal server error' }`.

HTTP status codes must be accurate:
- `200` — successful GET or update
- `201` — successful create
- `400` — malformed request
- `401` — not authenticated
- `403` — authenticated but not authorised
- `404` — resource not found
- `422` — validation or business rule failure
- `429` — rate limited
- `500` — unexpected server error

---

## SQL Conventions

- **Parameterized queries only.** Use the `postgres` tagged template literal:
  ```typescript
  import { sql } from '@/lib/db';
  const rows = await sql`SELECT * FROM customers WHERE id = ${id}`;
  ```
- **Never** concatenate user input into a SQL string. Ever.
- Multi-step operations (booking create, booking cancel, booking close) must use transactions:
  ```typescript
  await sql.begin(async (sql) => {
    await sql`UPDATE units SET status = 'reserved' WHERE id = ${unitId}`;
    await sql`UPDATE customers SET status = 'booked' WHERE id = ${customerId}`;
    await sql`INSERT INTO bookings (...) VALUES (...)`;
  });
  ```
- All queries live in `lib/queries/*.ts`. No inline SQL in route handlers or components.
- No ORM. No Prisma. No Drizzle. Raw SQL only.

---

## Tailwind CSS

- Utility-first. Compose classes directly in JSX.
- No custom CSS files unless a style is genuinely impossible with Tailwind utilities.
- No `@apply` in CSS files except for base resets in `globals.css`.
- Use shadcn/ui components as the component base; extend via `className` props, not custom wrappers.
- Responsive variants use Tailwind breakpoints (`sm:`, `md:`, `lg:`). No custom breakpoints.
- Component base di-port dari `docs/shadcn-admin/` — lihat `docs/DESIGN.md` untuk porting rule, jangan tambah custom className di luar yang sudah ada di template asli.

---

## Error Handling

- Never expose database error messages to the client response.
- Server-side: `console.error(error)` (or structured logger if added later). Then return a safe message.
- Client-side: display the `error` field from the API response. Never show raw JS error objects to the user.
- Use TypeScript's type system to make impossible states unrepresentable — prefer narrow union types over nullable fields where semantics allow.

---

## Comments

- Comment **why**, not what.
- No comments explaining what the code obviously does (`// increment counter`).
- Use comments for: non-obvious business rules, workarounds, intentional simplifications.
- Mark intentional simplifications:
  ```typescript
  // ponytail: no pagination here — marketing staff count expected < 50; add if that changes
  ```

---

## Anti-Slop

- No unused imports, variables, or functions. Delete them.
- No premature abstraction. One implementation → no interface. One call site → no factory.
- No `TODO` comments left in committed code unless they have a ticket reference.
- No console.log left in committed code (use `console.error` for actual errors only).
- No over-engineering. The shortest diff that correctly implements the requirement wins.
- No `any` escape hatches. If the type is hard to express, that is a signal to reconsider the design.
