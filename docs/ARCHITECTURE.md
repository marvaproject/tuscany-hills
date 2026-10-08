# ARCHITECTURE.md — Tuscany Hills Bandung

## 1. System Overview

Tuscany Hills is a fullstack internal web dashboard built entirely in **Next.js 16 (App Router)**. It runs as a single application on **Vercel**, using **Neon serverless PostgreSQL** as the database. There is no separate backend service — API Routes inside the Next.js app handle all mutations; Server Components handle read-only data fetching directly from the database.

**Key characteristics:**
- Single-repo, single-deploy: all frontend and backend logic lives in one Next.js project
- No ORM: raw SQL via the `postgres` npm package for full control and academic transparency
- Authentication: NextAuth v5 (Credentials provider) with `role` + `marketingId` injected into the JWT session, read via `auth()` from `lib/auth.ts` (never `getServerSession`/`AuthOptions`)
- Role-based access enforced in `middleware.ts` (v5 `auth()` wrapper) at the edge before any page renders
- UI shell and components ported from `docs/shadcn-admin/` (reference, read directly from that path — never mounted into the app; see §5). The data-table toolkit, columns, provider, dialogs, sidebar, etc. are re-wired for routing (React Router → App Router) and data fetching (mock/TanStack Query → Server Components or Route Handlers + SQL), while visuals (className, CSS tokens, JSX structure) are copied byte-identical

---

## 2. C4 Context Diagram

```mermaid
C4Context
    title System Context — Tuscany Hills Bandung

    Person(admin, "Admin", "Full CRUD access to all data")
    Person(marketing, "Marketing Staff", "Manages own customers, follow-ups, bookings")
    Person(executive, "Executive Marketing", "Read-only dashboard and reports")

    System(app, "Tuscany Hills App", "Next.js 16 on Vercel — property marketing & sales dashboard")
    SystemDb(neon, "Neon PostgreSQL", "Serverless PostgreSQL database (Neon cloud)")

    Rel(admin, app, "Uses", "HTTPS")
    Rel(marketing, app, "Uses", "HTTPS")
    Rel(executive, app, "Uses", "HTTPS")
    Rel(app, neon, "Reads/writes SQL", "TLS — postgres wire protocol")
```

---

## 3. C4 Container Diagram

```mermaid
C4Container
    title Container Diagram — Tuscany Hills Bandung

    Person(user, "Browser User", "Admin / Marketing / Executive")

    Container(middleware, "middleware.ts", "Next.js Edge Middleware (auth() wrapper)", "Intercepts every request; reads session via req.auth; redirects to /login or to role-specific /dashboard/* home")
    Container(pages, "App Router Pages", "Next.js Server Components (.tsx)", "Renders UI; fetches read data directly from Neon via lib/db.ts")
    Container(apiroutes, "API Routes", "Next.js Route Handlers (app/api/**)", "Handle POST/PUT/DELETE mutations; call auth() to validate session role; run parameterised SQL")
    Container(libdb, "lib/db.ts", "TypeScript module", "Creates and exports a single `postgres` connection pool using POSTGRES_URL env var")
    ContainerDb(neon, "Neon PostgreSQL", "Serverless PostgreSQL", "Stores users, customer, property_unit, booking, follow_up, marketing (all singular)")

    Rel(user, middleware, "HTTP request", "HTTPS")
    Rel(middleware, pages, "Passes allowed request")
    Rel(pages, libdb, "import sql from lib/db", "In-process")
    Rel(apiroutes, libdb, "import sql from lib/db", "In-process")
    Rel(libdb, neon, "Parameterised SQL", "TLS postgres wire")
    Rel(pages, user, "Returns HTML/RSC payload")
    Rel(apiroutes, user, "Returns JSON response")
```

---

## 4. Tech Stack Decision Table

| Technology | Role | Decision Rationale |
|---|---|---|
| **Next.js 16 (App Router)** | Fullstack framework | Single repo for UI + API; Vercel-native; Server Components eliminate unnecessary client JS |
| **TypeScript** | Language | Type safety across API contracts, DB row shapes, and session data; catches column name mismatches at compile time |
| **Tailwind CSS + shadcn/ui** | UI | Pre-built accessible components ported from shadcn-admin reference (docs/shadcn-admin/); no design-from-scratch work, no custom design tokens |
| **`postgres` npm package** | Database client | Minimal dependency; raw SQL preserved for academic database course requirements; tagged-template literals prevent SQL injection |
| **Neon** | Database hosting | Serverless PostgreSQL; free tier sufficient for academic project; HTTP-compatible connection works on Vercel Edge |
| **NextAuth v5** | Authentication | Credentials provider for email/password; `role` + `marketingId` injected into JWT; session available in Server Components/Routes via `auth()` from `lib/auth.ts` |
| **Vercel** | Deployment | Zero-config deployment for Next.js; automatic preview deployments per branch; native environment variable management |
| **Recharts** | Charting library | Bundled with shadcn-admin reference via components/ui/chart.tsx wrapper; used for dashboard analytics charts |

---

## 5. Directory Structure

```
tuscany-hills-app/
├── app/
│   ├── login/
│   │   └── page.tsx            # Login form (Client Component)
│   ├── dashboard/
│   │   ├── page.tsx            # /dashboard index (role redirect)
│   │   ├── layout.tsx          # Shared dashboard layout
│   │   ├── admin/
│   │   │   ├── layout.tsx      # Admin guard (auth() + role check) + AdminShell
│   │   │   ├── page.tsx        # Admin dashboard — aggregate SQL
│   │   │   ├── customers/      # Customer list, create, edit (pending rebuild)
│   │   │   ├── marketing/      # Marketing account management (pending rebuild)
│   │   │   ├── units/          # Unit CRUD (pending rebuild)
│   │   │   └── bookings/       # All bookings list (pending rebuild)
│   │   ├── marketing/
│   │   │   ├── page.tsx        # Marketing dashboard — own customers
│   │   │   ├── customers/      # Own customer list + follow-up history
│   │   │   ├── follow-ups/     # Create follow-up
│   │   │   └── bookings/       # Create / cancel booking
│   │   └── executive/
│   │       ├── page.tsx        # Executive dashboard — read-only aggregates
│   │       ├── customers/      # All customers (read-only)
│   │       ├── follow-ups/     # All follow-ups (read-only)
│   │       └── bookings/       # All bookings (read-only)
│   └── api/
│       ├── auth/
│       │   └── [...nextauth]/
│       │       └── route.ts    # Thin re-export: export const { GET, POST } = handlers
│       ├── customers/
│       │   ├── route.ts        # GET list, POST create
│       │   └── [id]/
│       │       └── route.ts    # GET one, PUT update, DELETE
│       ├── units/
│       │   ├── route.ts
│       │   └── [id]/route.ts
│       ├── bookings/
│       │   ├── route.ts
│       │   └── [id]/route.ts
│       └── follow-ups/
│           ├── route.ts
│           └── [id]/route.ts
├── lib/
│   ├── db.ts                   # postgres connection singleton
│   └── auth.ts                 # NextAuth v5: NextAuth({...}) → { handlers, auth, signIn, signOut }
├── components/
│   ├── ui/                     # shadcn/ui generated components
│   ├── layout/
│   │   ├── app-sidebar.tsx     # Ported sidebar shell (SidebarProvider + Toaster)
│   │   ├── nav-group.tsx       # Ported sidebar nav group
│   │   ├── nav-user.tsx        # Ported sidebar user menu
│   │   └── header.tsx          # Ported top bar (email prop)
│   ├── data-table/
│   │   ├── column-header.tsx   # Sortable column header
│   │   ├── toolbar.tsx         # Search + filter toolbar
│   │   ├── faceted-filter.tsx  # Multi-select column filter
│   │   ├── pagination.tsx      # Pagination controls
│   │   └── bulk-actions.tsx    # Row selection bulk actions
│   ├── command-menu.tsx        # Cmd+K command palette
│   ├── confirm-dialog.tsx      # Shared confirm/alert dialog
│   └── forms/                  # Customer, booking, follow-up forms
├── sql/ (repo root)
│   ├── schema.sql              # Source-of-truth DDL (singular tables) + dev seed
│   └── seed-data.sql           # Canonical seed: marketing 3, users 5, property_unit 5,
│                               # customer 5, follow_up 4, booking 1
├── middleware.ts               # NextAuth v5 auth() wrapper + role routing
├── next.config.ts
├── tailwind.config.ts
└── tsconfig.json
```

**Folder explanations:**

| Path | Purpose |
|---|---|
| `app/login/` | Public login page (no dashboard layout, no sidebar) |
| `app/dashboard/` | All protected pages; per-role subfolders each with their own guard layout |
| `app/api/` | Server-only Route Handlers; never bundled into client JS |
| `lib/auth.ts` | NextAuth v5 setup; exports `handlers` (used by the auth route), `auth` (used by pages, routes, middleware), `signIn`/`signOut` |
| `lib/db.ts` | Single file exporting the `postgres` tagged-template function |
| `components/layout/`, `components/data-table/` | Ported shadcn-admin shell + table toolkit (re-wired for App Router/data fetching, live) |
| `components/ui/` | shadcn/ui primitives (Button, Card, Table, Dialog, etc.) |
| `docs/shadcn-admin/` | Vendored reference only (NOT part of app bundle, NOT mounted/imported); source for component porting — JSX structure, className, CSS tokens copied byte-identical; only routing/data-fetching re-wired to App Router |
| `sql/schema.sql` + `sql/seed-data.sql` | Source-of-truth DDL + canonical seed; also checked into version control |
| `middleware.ts` | Runs at the edge on every request before any page handler |

> **History note (2026-10-08):** Project restarted in full from zero (old app deleted
> entirely). New decision: shadcn-admin (`docs/shadcn-admin/`) is the main UI template,
> replacing the previously planned Tailwind Admin Template. Porting restarts from Phase 2
> per the Template Porting Rule (DESIGN.md).

---

## 6. Request Data Flow

A complete lifecycle for a **marketing staff** viewing their customer list:

```
1. Browser → GET /dashboard/marketing/customers
      │
2. middleware.ts (Edge)
      │  auth() wrapper → reads session from req.auth
      │  If no session → redirect /login
      │  If role !== 'marketing' → redirect /dashboard
      │
3. app/dashboard/marketing/customers/page.tsx (Server Component)
      │  import sql from '@/lib/db'
      │  import { auth } from '@/lib/auth'
      │  const session = await auth()
      │  const rows = await sql`
      │    SELECT c.id, c.nama_customer, c.nomor_telepon, c.status_customer,
      │           m.nama_marketing as marketing_name
      │    FROM customer c
      │    JOIN marketing m ON c.marketing_id = m.id
      │    WHERE c.marketing_id = ${session.user.marketingId}
      │    ORDER BY c.created_at DESC
      │    LIMIT ${limit} OFFSET ${offset}
      │  `
      │
4. lib/db.ts
      │  postgres tagged template → parameterised query
      │  Sends SQL over TLS to Neon PostgreSQL
      │
5. Neon PostgreSQL
      │  Executes query → returns rows as JSON
      │
6. Server Component
      │  Maps rows → JSX table
      │  Returns RSC payload (no raw data in client bundle)
      │
7. Browser renders HTML
```

For **mutations** (create/edit/delete), the flow goes through an API Route:

```
1. Browser → POST /api/customers  (JSON body)
2. app/api/customers/route.ts
      │  auth() → verify role
      │  zod.parse(body) → validate input
      │  sql`INSERT INTO customer (...) VALUES (${...}) RETURNING *`
      │  Return NextResponse.json(row, { status: 201 })
3. Client form receives JSON → revalidatePath() or router.refresh()
```

---

## 7. Role-Based Access Control

### Session Setup (NextAuth v5 — `lib/auth.ts`)

```ts
// lib/auth.ts
import NextAuth from 'next-auth'
import Credentials from 'next-auth/providers/credentials'

export const { handlers, auth, signIn, signOut } = NextAuth({
  session: { strategy: 'jwt' },
  pages: { signIn: '/login' },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = (user as any).role             // injected on sign-in
        token.marketingId = (user as any).marketingId
      }
      return token
    },
    async session({ session, token }) {
      session.user.role = token.role as string
      session.user.marketingId = token.marketingId as number | null
      return session
    }
  },
  providers: [Credentials({ /* email + password, authorize() queries users */ })],
})

// app/api/auth/[...nextauth]/route.ts — thin re-export:
import { handlers } from '@/lib/auth'
export const { GET, POST } = handlers
```

Session shape: `{ user: { email, role, marketingId } }` — read anywhere via
`await auth()`. The `role`/`marketingId` fields come from the `users` row
(`marketing_id` → `marketing.id`, NULL for admin/executive) fetched during `authorize`.

### Route Protection (middleware.ts — v5 `auth()` wrapper)

```ts
// middleware.ts (real — tuscany-hills-app/middleware.ts)
import { auth } from '@/lib/auth'

export default auth((req) => {
  const session = req.auth
  const { pathname } = req.nextUrl
  if (!session && pathname.startsWith('/dashboard')) return redirect('/login')
  if (session && pathname.startsWith('/dashboard/admin') && session.user.role !== 'admin') return redirect('/dashboard')
  if (session && pathname.startsWith('/dashboard/marketing') && session.user.role !== 'marketing') return redirect('/dashboard')
  if (session && pathname.startsWith('/dashboard/executive') && session.user.role !== 'executive') return redirect('/dashboard')
})

export const config = { matcher: ['/dashboard/:path*', '/login'] }
```

### Role Permission Matrix

| Route prefix | admin | executive | marketing |
|---|:---:|:---:|:---:|
| `/dashboard/admin/**` | ✅ | ❌ | ❌ |
| `/dashboard/executive/**` | ❌ | ✅ | ❌ |
| `/dashboard/marketing/**` | ❌ | ❌ | ✅ |
| `GET /api/customers` | ✅ all | ✅ all | ✅ own only |
| `POST /api/customers` | ✅ | ❌ | ❌ |
| `POST /api/follow-ups` | ✅ | ❌ | ✅ own |
| `POST /api/bookings` | ✅ | ❌ | ✅ own |

API Routes enforce role by calling `auth()` and returning `403` if the role check fails, regardless of what the middleware allowed.

---

## 8. Key Patterns

### Server Components for Data Fetching
Pages in `app/dashboard/` are Server Components by default. They call `lib/db.ts` directly — no `useEffect`, no client-side fetch, no API round-trip for reads. This keeps sensitive SQL and credentials server-side.

```ts
// app/dashboard/admin/page.tsx
import sql from '@/lib/db'
import { auth } from '@/lib/auth'

export default async function AdminDashboard() {
  const session = await auth()
  // session.user.role is 'admin' — guaranteed by middleware
  const [{ count }] = await sql`SELECT COUNT(*) FROM customer`
  return <StatCard label="Total Customers" value={count} />
}
```

### API Routes for Mutations
All write operations go through `app/api/` Route Handlers. They:
1. Check session role
2. Parse + validate the request body
3. Run a parameterised SQL statement
4. Return JSON

This keeps mutation logic in one place, testable with `curl`.

### NextAuth Callbacks for Role Injection
The `jwt` callback stamps `role` + `marketingId` onto the token once at sign-in. Every subsequent request reads them from the cookie — no extra DB query per request. The `session` callback exposes them as `session.user.role` / `session.user.marketingId` in both Server Components and Client Components.

---

## 9. AI Assistant Architecture

### 9.1 Request Flow

```
User (any dashboard page)
  → clicks floating chat button → chat panel opens (shadcn Sheet/Dialog)
  → types natural language question → submits

Client (POST /api/ai/chat)
  → { question: string }

/api/ai/chat Route Handler
  → auth() — verify authentication; extract role + marketingId
  → Build system prompt:
       - Full database DDL schema (all tables, columns, types)
       - Role context: "You are assisting a [role] user."
       - If role = marketing: "Filter all customer/follow-up/booking queries by marketing_id = [id]"
       - If data/knowledge-base.txt exists: inject as additional context
  → callGemini(systemPrompt + userQuestion)   ← with fallback key rotation
  → Extract SQL from Gemini response
  → Validate: reject non-SELECT SQL (INSERT/UPDATE/DELETE/DROP/DDL blocked)
  → Apply role isolation WHERE clause (server-enforced, cannot be bypassed)
  → Execute SQL on Neon PostgreSQL
  → Format result as { type: 'table' | 'value' | 'text', data: ... }
  → Return NextResponse.json(result)

Client
  → renders result in chat panel (table component / number / plain text)
  → appends to session message history
```

### 9.2 Fallback Key Rotation Pattern

```typescript
// lib/ai.ts
async function callGemini(prompt: string): Promise<string> {
  const keys = [
    process.env.GEMINI_KEY_1,
    process.env.GEMINI_KEY_2,
    process.env.GEMINI_KEY_3,
    process.env.GEMINI_KEY_4,
    process.env.GEMINI_KEY_5,
    process.env.GEMINI_KEY_6,
  ].filter(Boolean) as string[]

  for (const key of keys) {
    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${key}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
        }
      )
      if (response.status === 429) continue  // rate limited — try next key
      if (!response.ok) throw new Error(`Gemini error: ${response.status}`)
      const data = await response.json()
      return data.candidates[0].content.parts[0].text
    } catch (e) {
      if (isRateLimitError(e)) continue
      throw e  // non-rate-limit errors bubble up immediately
    }
  }
  throw new Error('All API keys exhausted')
}

function isRateLimitError(e: unknown): boolean {
  return e instanceof Error && e.message.includes('429')
}
```

### 9.3 System Prompt Structure

```
You are an AI assistant for the Tuscany Hills Bandung property management system.
You help internal staff query the database using natural language.
Generate a single valid PostgreSQL SELECT query based on the user's question.
Return ONLY the SQL query, nothing else, unless a query is not applicable.

LANGUAGE: Detect the language of the user's question. Always respond in the same
language. If the user writes in Bahasa Indonesia, respond in Bahasa Indonesia.
If the user writes in English, respond in English.

DATABASE SCHEMA:
[full DDL of all tables]

ROLE CONTEXT:
- Current user role: [admin | executive | marketing]
- Current user marketing_id: [id or null]
[If marketing]: All queries referencing customer, follow_up, or booking MUST include
  WHERE marketing_id = [id]  -- this is enforced server-side as well

[If knowledge-base.txt exists]:
PROPERTY KNOWLEDGE BASE:
[contents of data/knowledge-base.txt]
```

### 9.4 Role Isolation Enforcement

Role isolation is enforced at **two layers**:

1. **Prompt layer:** The system prompt instructs Gemini to include the `marketing_id` filter.
2. **Server layer (authoritative):** After SQL extraction, the API route inspects the query AST or applies a regex/string check to append `AND marketing_id = $1` to any query against `customer`, `follow_up`, or `booking` when `role = 'marketing'`. The server-side filter cannot be bypassed by prompt injection.

### 9.5 API Route

```
POST /api/ai/chat
Body: { question: string }
Auth: Required (any role)
Response: {
  type: 'table' | 'value' | 'text' | 'error',
  columns?: string[],
  rows?: Record<string, unknown>[],
  value?: string | number,
  text?: string,
  error?: string
}
```

### 9.6 UI Component

- **Trigger:** Floating button (bottom-right corner) on all `dashboard` layout pages — rendered in `app/dashboard/layout.tsx`.
- **Panel:** shadcn/ui `Sheet` (side drawer) or `Dialog` — contains message history and input field.
- **Message history:** Stored in `localStorage` under the key `tuscany_ai_chat_{userId}`, loaded when the chat panel opens, and cleared on logout. Not written to the database.
- **Bilingual:** The system prompt instructs Gemini to detect the language of the user's question and respond in that same language (Bahasa Indonesia or English).
- **Loading state:** Spinner/skeleton shown in the chat panel while awaiting API response.
- **Result rendering:** Tables use the existing `components/data-table/` toolkit; numbers and text render as styled chat bubbles.

---

## 10. Scraping Architecture (Phase 2)

> This section describes the Phase 2 landing page data pipeline. It is not implemented in MVP.

### 10.1 Overview

```
scripts/scrape-tuscany.ts   (Playwright Node.js script)
  → navigates to official Tuscany Hills website (URL TBD)
  → handles dynamic JS-rendered content
  → extracts: unit types, prices, specs, facilities, location info

Output files:
  data/scraped-units.json     ← structured unit data for DB seed
  data/knowledge-base.txt     ← free-text property info for AI context
```

### 10.2 Scraper Script

- **Tool:** Playwright (`@playwright/test` or `playwright` package, Node.js)
- **Location:** `scripts/scrape-tuscany.ts`
- **Run command:** `npx ts-node scripts/scrape-tuscany.ts`
- **Output:** Two files written to `data/` directory.

Scraped unit data format (`data/scraped-units.json` — real `property_unit` columns):
```json
[
  {
    "nomor_unit": "A-01",
    "tipe_unit": "Type 69/98",
    "harga_unit": 1400000000,
    "deskripsi": "Unit hook blok A, view kota Bandung"
  }
]
```

### 10.3 AI Knowledge Base Integration

`data/knowledge-base.txt` is injected into the AI system prompt as additional context for both:
1. The dashboard AI assistant (for product questions from internal staff).
2. The landing page AI assistant (primary source — no DB access on the public page).

The knowledge base is read from disk at API request time (not bundled at build time) so it can be updated without a redeploy.

### 10.4 Updated Directory Structure (Phase 2 additions)

```
tuscany-hills-app/
├── app/
│   ├── page.tsx                  ← Public landing page (Phase 2)
│   ├── login/
│   ├── dashboard/
│   │   ├── layout.tsx            ← Floating AI chat button added here
│   │   ├── admin/ marketing/ executive/
│   └── api/
│       └── ai/
│           └── chat/
│               └── route.ts      ← POST /api/ai/chat
├── lib/
│   ├── db.ts                     # postgres connection singleton
│   ├── auth.ts                   # NextAuth v5 (handlers, auth, signIn, signOut)
│   ├── ai.ts                     ← Gemini client with 6-key fallback
│   └── text-to-sql.ts            ← system prompt builder + SQL extractor
├── components/
│   ├── ui/
│   ├── layout/
│   │   ├── app-sidebar.tsx       ← Ported sidebar shell (live)
│   │   ├── nav-group.tsx         ← Ported sidebar nav group (live)
│   │   ├── nav-user.tsx          ← Ported sidebar user menu (live)
│   │   └── header.tsx            ← Ported header (live)
│   ├── ai-chat/
│   │   ├── chat-button.tsx       ← Floating trigger button
│   │   ├── chat-panel.tsx        ← Sheet/Dialog with message list + input
│   │   └── message-item.tsx      ← Individual message bubble
│   ├── data-table/
│   └── forms/
├── scripts/
│   └── scrape-tuscany.ts         ← Playwright scraper (Phase 2)
├── data/
│   ├── scraped-units.json        ← Unit data for DB seed (Phase 2)
│   └── knowledge-base.txt        ← AI context about Tuscany Hills (Phase 2)
├── sql/
│   ├── schema.sql
│   └── seed-data.sql
├── middleware.ts                 ← v5 auth() wrapper
├── next.config.ts
├── tailwind.config.ts
└── tsconfig.json
```
