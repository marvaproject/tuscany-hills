import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import sql from '@/lib/db'
import { HistoryClient, type HistoryRow } from './history-client'

import type { Metadata } from "next"

export const instant = false

export const metadata: Metadata = {
  title: "History",
}

export default async function AdminHistoryPage() {
  const [rows, marketings] = await Promise.all([
    sql`
      SELECT f.id, f.follow_up_code, f.tanggal_follow_up::text,
             f.metode_follow_up, f.status_minat, f.catatan_follow_up,
             c.nama_customer AS customer_name, m.nama_marketing AS marketing_name
      FROM follow_up f
      JOIN customer c ON c.id = f.customer_id
      JOIN marketing m ON m.id = f.marketing_id
      ORDER BY f.tanggal_follow_up DESC
    `,
    sql`SELECT id, nama_marketing FROM marketing ORDER BY nama_marketing`,
  ])

  return (
    <>
      <Header fixed>
        <div className='flex items-center gap-2'>
          <h2 className='text-sm font-semibold tracking-tight'>History</h2>
        </div>
      </Header>
      <Main>
        <div className='space-y-4'>
          <div>
            <h1 className='text-2xl font-bold tracking-tight'>History Follow-up</h1>
            <p className='text-sm text-muted-foreground'>
              Riwayat follow-up terbaru dari seluruh marketing.
            </p>
          </div>
          <HistoryClient
            initialFollowUps={rows as unknown as HistoryRow[]}
            marketings={
              marketings as unknown as Array<{
                id: number
                nama_marketing: string
              }>
            }
          />
        </div>
      </Main>
    </>
  )
}
