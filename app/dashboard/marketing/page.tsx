import { auth } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { Header } from '@/components/layout/header';
import { Main } from '@/components/layout/main';
import { MarketingDashboardClient } from './marketing-dashboard-client';
import { getMarketingDashboardData } from './queries';

export const instant = false;

export default async function MarketingDashboardPage() {
  const session = await auth();
  if (!session || session.user.role !== 'marketing') redirect('/login');

  const marketingId = session.user.marketingId;
  if (!marketingId) redirect('/login');

  const stats = await getMarketingDashboardData(marketingId);
  return (
    <>
      <Header fixed>
        <div className="flex items-center gap-2">
          <h2 className="text-sm font-semibold tracking-tight">Marketing</h2>
        </div>
      </Header>
      <Main>
        <div className="space-y-4">
          <MarketingDashboardClient stats={stats} />
        </div>
      </Main>
    </>
  );
}
