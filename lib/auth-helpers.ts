import { auth } from '@/lib/auth';

/**
 * Mengambil marketing_id dari session server-side.
 * JANGAN pernah menerima marketing_id sebagai parameter dari client ke Server Action
 * - gunakan helper ini di dalam action supaya id tidak bisa dipalsukan.
 */
export async function requireMarketingId(): Promise<number> {
  const session = await auth();
  if (!session || session.user.role !== 'marketing') {
    throw new Error('Unauthorized');
  }
  const marketingId = session.user.marketingId;
  if (!marketingId) throw new Error('Unauthorized');
  return marketingId;
}

export async function requireAdmin() {
  const session = await auth();
  if (!session || session.user.role !== 'admin') {
    throw new Error('Unauthorized');
  }
}
