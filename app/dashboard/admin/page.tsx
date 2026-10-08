import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { getDashboardStats } from './queries'
import { DashboardClient } from './dashboard-client'

export const instant = false

export default async function AdminDashboardPage() {
  const stats = await getDashboardStats()

  return (
    <>
      <Header fixed>
        <div className='flex items-center gap-2'>
          <h2 className='text-sm font-semibold tracking-tight'>Dashboard Overview</h2>
        </div>
      </Header>
      <Main>
        <div className='space-y-4'>
          <div>
            <h1 className='text-2xl font-bold tracking-tight'>Ringkasan Eksekutif</h1>
            <p className='text-sm text-muted-foreground'>
              Pantau performa penjualan, ketersediaan unit properti, dan metrik operasional secara real-time.
            </p>
          </div>
          <DashboardClient stats={stats} />
        </div>
      </Main>
    </>
  )
}
