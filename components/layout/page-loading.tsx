import { Main } from '@/components/layout/main'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'

function HeaderBarSkeleton() {
  // Mirrors the per-page Header bar (h-16, trigger + separator + title).
  return (
    <div className='z-50 flex h-16 items-center gap-3 border-b border-border bg-card p-4 shadow-xs sm:gap-4'>
      <Skeleton className='size-8 rounded-lg' />
      <Skeleton className='h-6 w-px' />
      <Skeleton className='h-4 w-28' />
    </div>
  )
}

function TitleBlock() {
  return (
    <div className='space-y-2'>
      <Skeleton className='h-8 w-52' />
      <Skeleton className='h-4 w-72 max-w-full' />
    </div>
  )
}

function KpiCard({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        'flex flex-col justify-between gap-3 rounded-xl border bg-card p-4 shadow-xs',
        className
      )}
    >
      <div className='flex items-center justify-between'>
        <Skeleton className='h-3 w-20' />
        <Skeleton className='size-6 rounded-md' />
      </div>
      <div className='space-y-1.5'>
        <Skeleton className='h-7 w-24' />
        <Skeleton className='h-3 w-28' />
      </div>
    </div>
  )
}

function ChartCard({ className }: { className?: string }) {
  return (
    <div
      className={cn('rounded-xl border bg-card p-5 shadow-xs', className)}
    >
      <Skeleton className='h-4 w-40' />
      <Skeleton className='mt-4 h-48 w-full' />
    </div>
  )
}

function ListCard({ rows = 4 }: { rows?: number }) {
  return (
    <div className='rounded-xl border bg-card p-5 shadow-xs'>
      <Skeleton className='h-4 w-40' />
      <div className='mt-4 space-y-2.5'>
        {Array.from({ length: rows }).map((_, i) => (
          <Skeleton key={i} className='h-10 w-full' />
        ))}
      </div>
    </div>
  )
}

const ROW_WIDTHS = ['92%', '84%', '96%', '88%', '91%', '85%', '94%', '87%']

export interface TablePageLoadingProps {
  /** Number of filter Selects in the toolbar (matches the page's actual filters). */
  filters?: number
  /** Whether the toolbar ends with an action button (e.g. "Tambah"). */
  hasButton?: boolean
  /** 2/4 summary stat cards above the table (units page). */
  statsCards?: 0 | 2 | 4
}

/**
 * Loading state for the table-based pages (customers, marketings, units,
 * bookings, history, follow-ups): header, title, [stats], toolbar, table card.
 * Toolbar composition mirrors each page's real controls.
 */
export function TablePageLoading({
  filters = 1,
  hasButton = true,
  statsCards = 0,
}: TablePageLoadingProps) {
  return (
    <>
      <HeaderBarSkeleton />
      <Main>
        <div className='space-y-4'>
          <TitleBlock />

          {/* Top summary cards (units page) */}
          {statsCards > 0 && (
            <div className='grid grid-cols-2 gap-3 sm:grid-cols-4'>
              {Array.from({ length: statsCards }).map((_, i) => (
                <div
                  key={i}
                  className='rounded-xl border bg-card p-3 shadow-xs'
                >
                  <Skeleton className='h-3 w-20' />
                  <Skeleton className='mt-1.5 h-6 w-12' />
                </div>
              ))}
            </div>
          )}

          {/* Toolbar: search input + filters + optional action button */}
          <div className='flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between'>
            <Skeleton className='h-9 w-full rounded-lg sm:w-64' />
            <div className='flex flex-wrap items-center gap-2'>
              {Array.from({ length: filters }).map((_, i) => (
                <Skeleton key={i} className='h-9 w-full rounded-lg sm:w-44' />
              ))}
              {hasButton && <Skeleton className='h-9 w-36 rounded-lg' />}
            </div>
          </div>

          {/* Table card: header row + body rows */}
          <div className='overflow-hidden rounded-xl border bg-card shadow-xs'>
            <div className='border-b bg-card px-4 py-3.5'>
              <Skeleton className='h-3.5 w-full' />
            </div>
            {ROW_WIDTHS.map((width, i) => (
              <div key={i} className='border-b px-4 py-3.5 last:border-b-0'>
                <Skeleton className='h-4 rounded' style={{ width }} />
              </div>
            ))}
          </div>
        </div>
      </Main>
    </>
  )
}

/**
 * Bento content grid (KPI row + charts + list(s)) without header/title —
 * used as the inline <Suspense> fallback inside each dashboard index page.
 */
export function BentoContentSkeleton({
  variant,
}: {
  variant: 'admin' | 'marketing'
}) {
  const kpiSpans =
    variant === 'admin'
      ? ['lg:col-span-3', 'lg:col-span-3', 'lg:col-span-3', 'lg:col-span-5', 'lg:col-span-14']
      : ['lg:col-span-4', 'lg:col-span-3', 'lg:col-span-3', 'lg:col-span-2']
  const kpiGrid =
    variant === 'admin' ? 'lg:grid-cols-14' : 'lg:grid-cols-12'

  return (
    <div className='space-y-4'>
      <div className={cn('grid grid-cols-1 gap-4 sm:grid-cols-2', kpiGrid)}>
        {kpiSpans.map((span, i) => (
          <KpiCard key={i} className={span} />
        ))}
      </div>

      <div className='grid gap-4 lg:grid-cols-12'>
        <ChartCard className='lg:col-span-5' />
        <ChartCard className='lg:col-span-7' />
      </div>

      {variant === 'admin' ? (
        <ListCard />
      ) : (
        <div className='space-y-4'>
          <ListCard />
          <ListCard />
          <ListCard />
        </div>
      )}
    </div>
  )
}
