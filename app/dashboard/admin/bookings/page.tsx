import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { getBookings, getBookingFormOptions } from './queries'
import { BookingsClient } from './bookings-client'

import type { Metadata } from "next"

export const instant = false

export const metadata: Metadata = {
  title: "Booking",
}

export default async function BookingsPage() {
  const [bookings, { customers, units }] = await Promise.all([
    getBookings(),
    getBookingFormOptions(),
  ])

  return (
    <>
      <Header fixed>
        <div className='flex items-center gap-2'>
          <h2 className='text-sm font-semibold tracking-tight'>Booking</h2>
        </div>
      </Header>
      <Main>
        <div className='space-y-4'>
          <div>
            <h1 className='text-2xl font-bold tracking-tight'>Daftar Booking Unit</h1>
            <p className='text-sm text-muted-foreground'>
              Kelola pesanan unit, konfirmasi pembayaran/akad selesai, dan pembatalan transaksi booking.
            </p>
          </div>
          <BookingsClient
            initialBookings={bookings}
            customers={customers}
            units={units}
          />
        </div>
      </Main>
    </>
  )
}
