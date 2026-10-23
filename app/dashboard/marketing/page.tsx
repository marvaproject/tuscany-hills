import { Suspense } from 'react';
import { auth } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { Header } from '@/components/layout/header';
import { Main } from '@/components/layout/main';
import { BentoContentSkeleton } from '@/components/layout/page-loading';
import { MarketingDashboardClient } from './marketing-dashboard-client';
import { getMarketingDashboardData } from './queries';

import type { Metadata } from "next"

export const instant = false;

// Session + stats fetched in a child so the page shell (header/title) streams
// immediately and only the content grid falls back to the bento skeleton.
async function MarketingDashboardContent() {
  const session = await auth();
  const marketingId = session?.user.marketingId;
  if (!marketingId) redirect('/login');

  const stats = await getMarketingDashboardData(marketingId);
  return <MarketingDashboardClient stats={stats} />;
}

export default function MarketingDashboardPage() {
  return (
    <>
      <Header fixed>
        <div className="flex items-center gap-2">
          <h2 className="text-sm font-semibold tracking-tight">Marketing</h2>
        </div>
      </Header>
      <Main>
        <div className="space-y-4">
          <Suspense fallback={<BentoContentSkeleton variant="marketing" />}>
            <MarketingDashboardContent />
          </Suspense>
        </div>
      </Main>
    </>
  );
}
