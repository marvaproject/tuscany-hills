# Security Rules — Tuscany Hills Bandung

Stack: Next.js 16 (App Router) · TypeScript · React 19 · PostgreSQL (Neon) · NextAuth v5 · Vercel

---

## Environment Variables

- `DATABASE_URL` — must never be exposed to the browser. It is used only inside `lib/db.ts` (server-side module). Next.js will not bundle server-only modules into the client bundle as long as they are never imported by Client Components.
- `NEXTAUTH_SECRET` — must be set in `.env.local` (local) and Vercel environment variables (production). Never hardcode it in source code. Minimum 32 random bytes.
- `NEXTAUTH_URL` — set to the canonical deployment URL on Vercel. Required for NextAuth redirects.
- Never commit `.env.local` to version control. `.gitignore` must include it.
- Required env vars check at startup (in `lib/db.ts` and `lib/auth.ts`):
  ```typescript
  if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is not set');
  if (!process.env.NEXTAUTH_SECRET) throw new Error('NEXTAUTH_SECRET is not set');
  ```

---

## Authentication

- Auth handled by NextAuth.js credentials provider (NextAuth v5).
- Session stored as JWT; role and marketingId included in the token at sign-in. This callback block lives inside the `NextAuth({...})` call exported from `lib/auth.ts` (v5 pattern) — there is no separate `[...nextauth].ts` config file like in v4:
  ```typescript
  // lib/auth.ts
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = user.role;
        token.marketingId = user.marketingId ?? null;
      }
      return token;
    },
    async session({ session, token }) {
      session.user.role = token.role;
      session.user.marketingId = token.marketingId;
      return session;
    },
  }
  ```
- Session max age: 8 hours (configured in NextAuth `session.maxAge`).
- After logout, JWT is invalidated client-side. Back-button navigation returns to `/login`.

---

## Authorisation Pattern (Every Mutating API Route)

```typescript
import { auth } from '@/lib/auth';
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  // 1. Auth — NextAuth v5 auth() reads the session directly, no authOptions param
  const session = await auth();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  // 2. Role
  if (session.user.role !== 'admin') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  // 3. Input validation (Zod)
  const body = await request.json();
  const parsed = MySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ errors: parsed.error.flatten() }, { status: 422 });
  }

  // 4. Query + response
  // ...
}
```

Never skip steps 1 and 2 in any route that reads or writes data.

---

## Role Check Patterns

```typescript
// Admin only
if (session.user.role !== 'admin') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

// Admin or Executive (read-only access)
if (!['admin', 'executive'].includes(session.user.role)) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

// Marketing ownership check
if (session.user.role === 'marketing' && customer.assigned_to !== session.user.marketingId) {
  return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
}
```

---

## SQL Injection Prevention

- **Only** parameterized queries via the `postgres` tagged template literal.
  ```typescript
  // CORRECT
  const rows = await sql`SELECT * FROM customers WHERE id = ${id}`;

  // FORBIDDEN — never do this
  const rows = await sql.unsafe(`SELECT * FROM customers WHERE id = '${id}'`);
  ```
- Never use `sql.unsafe()`. If you think you need it, you don't.
- Never concatenate request data into a query string.
- Input validated by Zod before it reaches any query function.

---

## XSS Prevention

- React escapes all JSX output by default. This covers the vast majority of user-entered content.
- `dangerouslySetInnerHTML` is **forbidden** in this codebase.
- If rich text rendering is ever needed (post-MVP), use DOMPurify to sanitise before rendering.
- No `eval()`, no `Function()` constructor, no dynamic `<script>` injection.

---

## CSRF

- Next.js API routes + NextAuth handle CSRF for auth flows.
- For state-changing API routes called from the client (`fetch('/api/...')`), the same-origin policy and the `Content-Type: application/json` header requirement provide adequate protection for this internal app.
- If a third-party form POST is ever added, add explicit CSRF token validation at that point.

---

## Password Security

- Passwords hashed with `bcryptjs`, cost factor 12.
- Never store plaintext passwords. Never log passwords.
- Password comparison:
  ```typescript
  import bcrypt from 'bcryptjs';
  const valid = await bcrypt.compare(plainPassword, storedHash);
  ```
- Admin password reset sets a new hash; the old hash is discarded immediately.

---

## Rate Limiting

- Login endpoint (`POST /api/auth/callback/credentials`) must be rate-limited.
- Use Vercel's Edge middleware or an in-memory rate limiter (`lru-cache` + token bucket) on the NextAuth `authorize` function.
- Limit: 5 failed attempts per IP per 60 seconds → return `429`.

---

## Data Exposure Rules

- API routes must never return `password_hash` or any credential field in response JSON. Explicitly exclude them in SQL SELECT:
  ```typescript
  // CORRECT
  await sql`SELECT id, name, email, role FROM users WHERE id = ${id}`;
  // FORBIDDEN
  await sql`SELECT * FROM users WHERE id = ${id}`;
  ```
- DB error messages (Postgres error strings) must never be returned to the client. Catch at the route level, log server-side, return a generic message.
- Stack traces must never appear in production API responses.

---

## OS & Deployment Compatibility

- Dev: macOS or Linux. No Windows-specific path separators (`\`) or commands in any script.
- Prod: Linux (Vercel serverless runtime).
- File paths in code: always use `/` or Node's `path.join()`. Never hardcode `\`.
- Environment: all config via environment variables. No hardcoded hostnames, ports, or credentials.
- Node version: match Vercel's Node runtime (currently Node 20). Pin in `.nvmrc` and `package.json` `engines` field.
