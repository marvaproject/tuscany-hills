import NextAuth from 'next-auth';
import Credentials from 'next-auth/providers/credentials';
import bcrypt from 'bcryptjs';
import sql from '@/lib/db';

if (!process.env.AUTH_SECRET) {
  throw new Error('AUTH_SECRET is not set');
}

// Rate limiting: DB-backed login attempt tracking.
// Threshold: 5 failed attempts per email within a 15-minute window.
const MAX_FAILURES = 5;
const WINDOW_MS = 15 * 60 * 1000;
let attemptsTableReady = false;

// ponytail: module-level flag assumes single server instance (same process runs
// authorize). For multi-instance, always run CREATE IF NOT EXISTS (cheap) instead
// of guarding on the flag. Rows are never evicted; add a scheduled DELETE of
// records older than the window when table growth matters.

async function ensureAttemptsTable() {
  if (attemptsTableReady) return;
  await sql`
    CREATE TABLE IF NOT EXISTS login_attempt (
      id serial PRIMARY KEY,
      email varchar(255) NOT NULL,
      created_at timestamp NOT NULL DEFAULT NOW()
    )
  `;
  attemptsTableReady = true;
}

async function countRecentFailures(email: string): Promise<number> {
  const res = await sql`
    SELECT COUNT(*)::int AS cnt
    FROM login_attempt
    WHERE email = ${email}
      AND created_at > NOW() - (${WINDOW_MS}::double precision / 1000) * INTERVAL '1 second'
  `;
  return res[0]?.cnt ?? 0;
}

async function recordFailure(email: string) {
  await sql`
    INSERT INTO login_attempt (email)
    VALUES (${email})
  `;
}

async function clearFailures(email: string) {
  await sql`
    DELETE FROM login_attempt
    WHERE email = ${email}
  `;
}

async function isBlocked(email: string): Promise<boolean> {
  const recent = await countRecentFailures(email);
  return recent >= MAX_FAILURES;
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  session: { strategy: 'jwt', maxAge: 8 * 60 * 60 },
  pages: { signIn: '/login' },
  providers: [
    Credentials({
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        const email =
          typeof credentials?.email === 'string' ? credentials.email : '';
        const password =
          typeof credentials?.password === 'string' ? credentials.password : '';
        if (!email || !password) return null;

        await ensureAttemptsTable();
        if (await isBlocked(email)) return null;

        const rows = await sql`
          SELECT u.id, u.email, u.password_hash, u.role, u.marketing_id, m.nama_marketing
          FROM users u
          LEFT JOIN marketing m ON m.id = u.marketing_id
          WHERE u.email = ${email}
          LIMIT 1
        `;
        const row = rows[0] as
          | {
              id: number;
              email: string;
              password_hash: string;
              role: string;
              marketing_id: number | null;
              nama_marketing: string | null;
            }
          | undefined;
        if (!row) {
          await recordFailure(email);
          return null;
        }

        const valid = await bcrypt.compare(password, row.password_hash);
        if (!valid) {
          await recordFailure(email);
          return null;
        }

        await clearFailures(email);

        return {
          id: String(row.id),
          email: row.email,
          name: row.nama_marketing,
          role: row.role,
          marketingId: row.marketing_id,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = (user as unknown as { role: string }).role;
        token.name = (user as unknown as { name?: string | null }).name ?? token.name;
        token.marketingId = (user as unknown as { marketingId: number | null })
          .marketingId;
      }
      return token;
    },
    async session({ session, token }) {
      session.user.role = token.role as string;
      session.user.name = token.name as string | null;
      session.user.marketingId = (token.marketingId ?? null) as number | null;
      return session;
    },
  },
});
