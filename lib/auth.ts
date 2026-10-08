import NextAuth from 'next-auth';
import Credentials from 'next-auth/providers/credentials';
import bcrypt from 'bcryptjs';
import sql from '@/lib/db';

if (!process.env.AUTH_SECRET) {
  throw new Error('AUTH_SECRET is not set');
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

        const rows = await sql`
          SELECT u.id, u.email, u.password_hash, u.role, u.marketing_id
          FROM users u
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
            }
          | undefined;
        if (!row) return null;

        const valid = await bcrypt.compare(password, row.password_hash);
        if (!valid) return null;

        return {
          id: String(row.id),
          email: row.email,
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
        token.marketingId = (user as unknown as { marketingId: number | null })
          .marketingId;
      }
      return token;
    },
    async session({ session, token }) {
      session.user.role = token.role as string;
      session.user.marketingId = (token.marketingId ?? null) as number | null;
      return session;
    },
  },
});
