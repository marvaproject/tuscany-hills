import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { getPropertyUnits } from './queries'
import { UnitsClient } from './units-client'

import type { Metadata } from "next"

export const instant = false

export const metadata: Metadata = {
  title: "Unit Property",
}

export default async function UnitsPage() {
  const units = await getPropertyUnits()

  return (
    <>
      <Header fixed>
        <div className='flex items-center gap-2'>
          <h2 className='text-sm font-semibold tracking-tight'>Unit Property</h2>
        </div>
      </Header>
      <Main>
        <div className='space-y-4'>
          <div>
            <h1 className='text-2xl font-bold tracking-tight'>Inventaris Unit Property</h1>
            <p className='text-sm text-muted-foreground'>
              Kelola ketersediaan unit kavling/rumah, harga, spesifikasi LT/LB, dan status pemesanan.
            </p>
          </div>
          <UnitsClient initialUnits={units} />
        </div>
      </Main>
    </>
  )
}
