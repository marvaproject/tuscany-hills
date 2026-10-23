import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { getMarketingsWithStats } from './queries'
import { MarketingsClient } from './marketings-client'

import type { Metadata } from "next"

export const instant = false

export const metadata: Metadata = {
  title: "Marketing",
}

export default async function MarketingsPage() {
  const marketings = await getMarketingsWithStats()

  return (
    <>
      <Header fixed>
        <div className='flex items-center gap-2'>
          <h2 className='text-sm font-semibold tracking-tight'>Marketing</h2>
        </div>
      </Header>
      <Main>
        <div className='space-y-4'>
          <div>
            <h1 className='text-2xl font-bold tracking-tight'>Daftar Sales Marketing</h1>
            <p className='text-sm text-muted-foreground'>
              Kelola tim sales, urutan rotasi leads (round-robin), dan pantau konversi booking/closing.
            </p>
          </div>
          <MarketingsClient initialMarketings={marketings} />
        </div>
      </Main>
    </>
  )
}
