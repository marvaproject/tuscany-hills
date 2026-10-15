import { auth } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { Header } from '@/components/layout/header';
import { Main } from '@/components/layout/main';
import { FollowUpsClient, FollowUpRow } from './follow-ups-client';
import { getFollowUpHistory } from './queries';
import sql from '@/lib/db';

export const instant = false;

interface MarketingFollowUpsPageProps {
  searchParams: Promise<{ customer?: string }>;
}

export default async function MarketingFollowUpsPage({ searchParams }: MarketingFollowUpsPageProps) {
  const session = await auth();
  if (!session || session.user.role !== 'marketing') redirect('/login');
  const marketingId = session.user.marketingId;
  if (!marketingId) redirect('/login');

  const params = await searchParams;
  const defaultCustomerId = params.customer ? Number(params.customer) : null;

  let customers: Array<{ id: number; customer_code: string; nama_customer: string }> = [];
  try {
    const rows = await sql`
      SELECT id, customer_code, nama_customer
      FROM customer
      WHERE marketing_id = ${marketingId}
      ORDER BY nama_customer ASC
    `;
    customers = (rows || []) as unknown as typeof customers;
  } catch {
    customers = [];
  }

  let followUps: FollowUpRow[] = [];
  try {
    const rows = await getFollowUpHistory(marketingId);
    followUps = (rows || []) as unknown as FollowUpRow[];
  } catch {
    followUps = [];
  }

  return (
    <>
      <Header fixed>
        <div className="flex items-center gap-2">
          <h2 className="text-sm font-semibold tracking-tight">Follow-up</h2>
        </div>
      </Header>
      <Main>
        <div className="space-y-4">
          <div className="space-y-1">
            <h1 className="text-2xl font-semibold tracking-tight">Follow-up</h1>
            <p className="text-sm text-muted-foreground">Riwayat follow-up dan tambah follow-up baru untuk customer Anda</p>
          </div>
          <FollowUpsClient
            initialFollowUps={followUps}
            marketingId={marketingId}
            customers={customers}
            defaultCustomerId={defaultCustomerId}
          />
        </div>
      </Main>
    </>
  );
}
