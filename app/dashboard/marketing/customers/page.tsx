import { auth } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { Header } from '@/components/layout/header';
import { Main } from '@/components/layout/main';
import { MarketingCustomersClient, CustomerRow } from './customers-client';
import { getMarketingCustomers } from './queries';

import type { Metadata } from "next"

export const instant = false;

export default async function MarketingCustomersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string; page?: string }>
}) {
  const session = await auth();
  if (!session || session.user.role !== 'marketing') redirect('/login');
  const marketingId = session.user.marketingId;
  if (!marketingId) redirect('/login');

  const params = await searchParams;
  const q = params.q || '';
  const status = params.status || '';
  const page = params.page ? parseInt(params.page, 10) : 1;

  const result = await getMarketingCustomers(marketingId, q, status, page);
  const customers = result.rows as CustomerRow[];
  const total = result.total;

  return (
    <>
      <Header fixed>
        <div className='flex items-center gap-2'>
          <h2 className='text-sm font-semibold tracking-tight'>Customer Marketing</h2>
        </div>
      </Header>
      <Main>
        <div className='space-y-4'>
          <div>
            <h1 className='text-2xl font-bold tracking-tight'>Daftar Customer</h1>
            <p className='text-sm text-muted-foreground'>Kelola data prospek marketing, status penanganan, dan follow-up.</p>
          </div>
          <MarketingCustomersClient initialCustomers={customers} total={total} page={page} />
        </div>
      </Main>
    </>
  );
}
