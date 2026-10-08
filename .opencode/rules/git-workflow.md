# Git Workflow — Tuscany Hills Bandung

## Branch Naming

```
feature/<short-description>    # new functionality
fix/<short-description>        # bug fixes
chore/<short-description>      # maintenance, dependency updates, config changes
docs/<short-description>       # documentation only changes
```

Examples:
- `feature/customer-assignment-spin-wheel`
- `feature/booking-status-transitions`
- `fix/unit-status-not-updating-on-cancel`
- `chore/add-tailwind-pagination-preset`
- `docs/update-architecture-diagram`

Rules:
- Branch off `main` (or `develop` if the team adopts a develop branch)
- One feature per branch — no "mega branches" combining multiple features
- Delete branch after merge

---

## Conventional Commits

Format: `<type>(<scope>): <short description>`

| Type       | When to use                                              |
|------------|----------------------------------------------------------|
| `feat`     | New feature or user-facing functionality                 |
| `fix`      | Bug fix                                                  |
| `chore`    | Build, config, dependencies, tooling — no production code|
| `docs`     | Documentation only                                       |
| `style`    | Formatting, whitespace — no logic change                 |
| `refactor` | Code restructure — no behavior change                    |
| `test`     | Adding or fixing tests                                   |

Examples:
```
feat(customers): add spin-wheel assignment logic
fix(bookings): prevent double booking on same unit
chore(deps): update next to 16.x
docs(architecture): add service layer diagram
refactor(CustomerController): extract logic to CustomerService
test(bookings): add feature test for status transition
```

Rules:
- Scope is the module/feature name — lowercase, no spaces
- Description: imperative mood, no period at end — "add" not "added" or "adds"
- Breaking changes: add `!` after type/scope — `feat(auth)!: replace role system`
- Keep commits atomic — one logical change per commit, not "fixed a bunch of stuff"

---

## PR Checklist — Must Pass Before Merge

Reviewer and author both check this before approving:

### Code Quality
- [ ] Raw SQL hanya lewat `lib/queries/*.ts` dengan `postgres` tagged template (parameterized) — no string concatenation
- [ ] No business logic in Route Handlers — delegate to `lib/queries/`
- [ ] Zod schema defined for any new input shape
- [ ] No `dangerouslySetInnerHTML` unless documented safe
- [ ] No hardcoded credentials or `.env` values in code
- [ ] No unused imports, variables, or dead code

### Security & Auth
- [ ] All new Route Handlers call `auth()` from `lib/auth.ts`
- [ ] Role check applied where required
- [ ] New actions check `session.user.role` explicitly per Role Permission Matrix (ARCHITECTURE.md §7)
- [ ] Input validated via Zod schema in Route Handler

### Architecture
- [ ] Route Handler is thin — delegates to `lib/queries/`
- [ ] Status transitions enforced in service layer
- [ ] No circular module dependencies introduced
- [ ] New FK relationships reflected in `docs/DATABASE.md`

### Frontend
- [ ] Status badges use `components/ui/badge.tsx` (shadcn-admin port)
- [ ] Tables wrapped in `overflow-x-auto` for mobile
- [ ] Forms use react-hook-form + zod error messages displayed via `FormMessage`
- [ ] No inline `style=""` attributes

### Testing
- [ ] Feature test written for each new route/action
- [ ] Test runner belum di-setup — lihat `.opencode/agents/coder.md` Testing section

### Documentation
- [ ] `TASKS.md` task marked complete if applicable
- [ ] Migration file included for schema changes
- [ ] Complex logic has WHY comments

---

## Never Commit

Add these to `.gitignore`:

```
.env.local
.env*.local
node_modules/
.next/
.vercel/
*.tsbuildinfo
```

- Never force-push `main`
- Never commit `.env.local` or any `.env*.local` — contains secrets (`DATABASE_URL`, `NEXTAUTH_SECRET`)
- Never commit `node_modules/` — run `npm install` on each environment

---

## Merge Rules

- **At least one team member review** required before merging to `main`
- Author cannot self-merge without a review (except solo hotfix with documented reason)
- Squash merge preferred for feature branches to keep `main` history clean
- Delete source branch after merge
- `main` branch is always deployable — never merge broken code
- Tag releases if the team presents a working version: `v1.0.0`, `v1.1.0`
