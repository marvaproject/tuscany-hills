import { Suspense } from 'react'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { BentoContentSkeleton } from '@/components/layout/page-loading'
import { getDashboardStats } from './queries'
import { DashboardClient } from './dashboard-client'

import type { Metadata } from "next"

export const instant = false

export const metadata: Metadata = {
  title: "Dashboard Admin",
}

// Fetched in a child so the page title streams in immediately and only the
// content grid falls back to the bento skeleton.
async function AdminDashboardContent() {
  const stats = await getDashboardStats()
  return <DashboardClient stats={stats} />
}

export default function AdminDashboardPage() {
  return (
    <>
      <Header fixed>
        <div className='flex items-center gap-2'>
          <h2 className='text-sm font-semibold tracking-tight'>
            Dashboard Overview
          </h2>
        </div>
      </Header>
      <Main>
        <div className='space-y-4'>
          <div>
            <h1 className='text-2xl font-bold tracking-tight'>
              Ringkasan Eksekutif
            </h1>
            <p className='text-sm text-muted-foreground'>
              Pantau performa penjualan, ketersediaan unit properti, dan metrik
              operasional secara real-time.
            </p>
          </div>
          <Suspense fallback={<BentoContentSkeleton variant='admin' />}>
            <AdminDashboardContent />
          </Suspense>
        </div>
      </Main>
    </>
  )
}
