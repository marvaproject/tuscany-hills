import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { getCustomers, getMarketings } from './queries'
import { CustomersClient } from './customers-client'
import type { Metadata } from 'next'

export const instant = false

export const metadata: Metadata = {
  title: 'Daftar Customer',
}

export default async function CustomersPage() {
  const [customers, marketings] = await Promise.all([
    getCustomers(),
    getMarketings(),
  ])

  return (
    <>
      <Header fixed>
        <div className='flex items-center gap-2'>
          <h2 className='text-sm font-semibold tracking-tight'>Customer</h2>
        </div>
      </Header>
      <Main>
        <div className='space-y-4'>
          <div>
            <h1 className='text-2xl font-bold tracking-tight'>Daftar Customer</h1>
            <p className='text-sm text-muted-foreground'>
              Kelola data prospek, status penanganan, dan penugasan marketing PIC.
            </p>
          </div>
          <CustomersClient
            initialCustomers={customers}
            marketings={marketings}
          />
        </div>
      </Main>
    </>
  )
}
