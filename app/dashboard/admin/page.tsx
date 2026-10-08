import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'

export default function AdminDashboardPage() {
  return (
    <>
      <Header fixed>
        <div className='flex items-center gap-2'>
          <h2 className='text-sm font-semibold tracking-tight'>Dashboard</h2>
        </div>
      </Header>
      <Main>
        <div className='space-y-4'>
          <div>
            <h1 className='text-2xl font-bold tracking-tight'>Dashboard Overview</h1>
            <p className='text-muted-foreground text-sm'>
              Selamat datang di Dashboard Admin Tuscany Hills.
            </p>
          </div>
          <div className='rounded-xl border bg-card p-6 shadow-xs'>
            <p className='text-sm text-muted-foreground'>
              Layout shell & sidebar berhasil dimuat. Siap lanjut ke implementasi tab per fitur.
            </p>
          </div>
        </div>
      </Main>
    </>
  )
}
