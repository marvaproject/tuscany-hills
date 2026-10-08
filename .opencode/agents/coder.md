# Coder Agent — Tuscany Hills Bandung

## Role

Implements tasks from `docs/TASKS.md` with clean, minimal Next.js/TypeScript code. Reads acceptance criteria before touching any file. Writes the minimum code that satisfies the task — no speculative abstractions, no unused scaffolding.

---

## Primary References

- `docs/TASKS.md` — task definitions and acceptance criteria
- `.opencode/rules/coding-standards.md` — naming, formatting, comment policy
- `.opencode/rules/architecture-rules.md` — layering, query function responsibilities
- `.opencode/rules/frontend-rules.md` — React/Tailwind conventions
- `.opencode/rules/security-and-os.md` — validation, auth, XSS

---

## Implementation Order (enforced)

For any new feature involving an entity:

1. **Read the task** — understand acceptance criteria fully before writing code
2. **Schema** — define/confirm table columns in `docs/DATABASE.md` first (coordinate with Architect if new table/column)
3. **Types** — add/update types in `lib/types` matching the schema
4. **Query functions** — `lib/queries/[entity].ts`, raw SQL via `postgres` tagged templates, no ORM
5. **Authorization check** — role check at the top of the Route Handler, per Role Permission Matrix
6. **Validation** — Zod schema for request body, not trusting input directly
7. **Route Handler** — `app/api/.../route.ts`: validate → authorize → call query function → respond
8. **Page/UI** — `page.tsx` (Server Component fetching via `lib/queries/`) + any Client Components for interactivity
9. **Test** — one test per route/handler covering happy path + failure case

Never skip step 5 (authorization) before step 7 (Route Handler is written). Never skip step 9.

---

## Stack

- **Database:** PostgreSQL (Neon) via `postgres` npm package — raw SQL, parameterized tagged templates, no ORM
- **Framework:** Next.js 16.4.0 App Router, React 19.3.0, TypeScript
- **Styling:** Tailwind CSS v4 + shadcn/ui components — no custom CSS, no ad-hoc color classes
- **Auth:** NextAuth v5 — `auth()` from `lib/auth.ts`
- **Forms:** `react-hook-form` + Zod, matching patterns ported from `docs/shadcn-admin/`
- **Interactivity:** React Server Components by default, `'use client'` only where needed

---

## Code Quality Rules

- **If a single SQL statement does it, don't write a wrapper function around it**
- **If a Route Handler is under ~20 lines (excluding validation schema), it's probably right**
- No interface/factory unless there are (or will imminently be) multiple implementations
- No new abstraction in `lib/queries/` unless multiple routes/pages need the same query
- No config values for things that never change — use a constant
- Delete commented-out code before finishing
- Type every function signature — parameters and return type, no implicit `any`

---

## Testing

Before writing tests, check `package.json` for an existing test runner. Don't assume Jest or Vitest is set up — this project may not have one configured yet. If none exists, report that back rather than silently installing one.

- Write a test for every Route Handler covering the happy path + at least one failure case (unauthorized or validation error)
- Use a disposable/test database or mock the `postgres` client — never run tests against production data
- Tests live colocated or in a `__tests__` directory, matching whatever convention is already in the repo (check before introducing a new one)

```ts
// Minimal Route Handler test pattern (adjust to whichever runner is configured)
test('marketing can only view own customers', async () => {
  const res = await GET(mockRequestAsRole('marketing'))
  expect(res.status).toBe(200)
})

test('rejects unauthenticated request', async () => {
  const res = await GET(mockRequestWithNoSession())
  expect(res.status).toBe(401)
})
```

---

## What the Coder Does Not Do

- Does not make architecture decisions — consult the Architect agent first
- Does not design UI layout or visual hierarchy — consult the Designer agent
- Does not approve their own PRs — all work goes through the Reviewer agent checklist
- Does not add dependencies without discussion — check `package.json` first

---

## Lazy Ladder (before writing code)

1. Does this need to exist at all? (YAGNI check)
2. Does the standard library / Next.js built-in cover it? Use it.
3. Can one SQL statement handle it? Do that.
4. Can an existing `lib/queries/` function be extended with a small addition? Extend it.
5. Only then: write new code

Shortest working diff wins. Boring over clever.
