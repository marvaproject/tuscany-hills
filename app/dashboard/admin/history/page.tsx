import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import sql from '@/lib/db'

export const instant = false

function getResultBadgeClass(status: string) {
  switch (status) {
    case 'Interested': return 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300'
    case 'Considering': return 'bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300'
    case 'Not Interested': return 'bg-red-50 text-red-700 dark:bg-red-950/50 dark:text-red-300'
    default: return 'bg-blue-50 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300'
  }
}

function formatDate(dateStr: string) {
  if (!dateStr) return '-'
  return new Date(dateStr).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

export default async function AdminHistoryPage() {
  const rows = await sql`
    SELECT f.id, f.follow_up_code, f.tanggal_follow_up::text,
           f.metode_follow_up, f.status_minat, f.catatan_follow_up,
           c.nama_customer AS customer_name, m.nama_marketing AS marketing_name
    FROM follow_up f
    JOIN customer c ON c.id = f.customer_id
    JOIN marketing m ON m.id = f.marketing_id
    ORDER BY f.tanggal_follow_up DESC
    LIMIT 50
  `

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
          <div className='rounded-xl border bg-card shadow-sm p-6'>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Kode</TableHead>
                  <TableHead>Tanggal</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Marketing</TableHead>
                  <TableHead>Metode</TableHead>
                  <TableHead>Status Minat</TableHead>
                  <TableHead>Catatan</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className='text-center text-sm text-muted-foreground py-6'>
                      Belum ada follow-up.
                    </TableCell>
                  </TableRow>
                ) : (
                  rows.map((row: Record<string, unknown>) => (
                    <TableRow key={row.id as number}>
                      <TableCell className='font-mono text-xs'>{row.follow_up_code as string}</TableCell>
                      <TableCell className='text-sm'>{formatDate(row.tanggal_follow_up as string)}</TableCell>
                      <TableCell className='text-sm'>{row.customer_name as string}</TableCell>
                      <TableCell className='text-sm'>{row.marketing_name as string}</TableCell>
                      <TableCell className='text-sm'>{row.metode_follow_up as string}</TableCell>
                      <TableCell>
                        <Badge variant='secondary' className={getResultBadgeClass(row.status_minat as string)}>
                          {row.status_minat as string}
                        </Badge>
                      </TableCell>
                      <TableCell className='text-sm text-muted-foreground max-w-xs truncate'>
                        {(row.catatan_follow_up as string) || '-'}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </div>
      </Main>
    </>
  )
}
