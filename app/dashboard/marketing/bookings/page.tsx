import { auth } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { Header } from '@/components/layout/header';
import { Main } from '@/components/layout/main';
import { BookingsClient } from './bookings-client';
import { getMarketingBookings, getMarketingBookingFormOptions } from './queries';

import type { Metadata } from "next"

export const instant = false;

interface MarketingBookingsPageProps {
  searchParams: Promise<{ customer?: string }>;
}

export default async function MarketingBookingsPage({ searchParams }: MarketingBookingsPageProps) {
  const session = await auth();
  if (!session || session.user.role !== 'marketing') redirect('/login');
  const marketingId = session.user.marketingId;
  if (!marketingId) redirect('/login');

  const params = await searchParams;
  const defaultCustomerId = params.customer ? Number(params.customer) : null;

  const [bookings, { customers, units }] = await Promise.all([
    getMarketingBookings(marketingId),
    getMarketingBookingFormOptions(marketingId),
  ]);

  return (
    <>
      <Header fixed>
        <div className="flex items-center gap-2">
          <h2 className="text-sm font-semibold tracking-tight">Booking</h2>
        </div>
      </Header>
      <Main>
        <div className='space-y-4'>
          <div>
            <h1 className='text-2xl font-bold tracking-tight'>Booking Unit Saya</h1>
            <p className='text-sm text-muted-foreground'>
              Kelola booking unit untuk customer Anda dan pantau statusnya.
            </p>
          </div>
          <BookingsClient
            initialBookings={bookings}
            customers={customers}
            units={units}
            defaultCustomerId={defaultCustomerId}
          />
        </div>
      </Main>
    </>
  );
}
