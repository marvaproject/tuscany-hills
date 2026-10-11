'use client'

import { useEffect, useState } from 'react'
import {
  Users,
  CalendarCheck,
  Building2,
  DollarSign,
  ArrowRight,
} from 'lucide-react'
import Link from 'next/link'
import {
  Pie,
  PieChart,
  Bar,
  BarChart,
  XAxis,
  YAxis,
  Cell,
} from 'recharts'
import { Badge } from '@/components/ui/badge'
import { NumberCounter } from '@/components/ui/number-counter'
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from '@/components/ui/chart'
import { DashboardStats } from './types'

function formatDate(dateStr: string) {
  if (!dateStr) return '-'
  return new Date(dateStr).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

const unitChartConfig = {
  count: { label: 'Unit' },
  available: { label: 'Available', color: '#10b981' },
  reserved: { label: 'Reserved', color: '#f59e0b' },
  sold: { label: 'Sold', color: '#f43f5e' },
} satisfies ChartConfig

const marketingChartConfig = {
  total_leads: { label: 'Total Leads', color: '#3b82f6' },
  bookings: { label: 'Bookings', color: '#f59e0b' },
  closings: { label: 'Closings', color: '#10b981' },
} satisfies ChartConfig

interface DashboardClientProps {
  stats: DashboardStats
}

export function DashboardClient({ stats }: DashboardClientProps) {
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    // Trigger progress animation on mount
    const id = requestAnimationFrame(() => setMounted(true))
    return () => cancelAnimationFrame(id)
  }, [])
  return (
    <div className='space-y-4'>
      {/* 4 KPI Summary Cards - Ratio 3:3:3:5 (14-Col System) */}
      <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-14 gap-4'>
        {/* Metric 1 - Total Leads (col-span-3) */}
        <div className='rounded-xl border bg-card p-4 shadow-xs flex flex-col justify-between gap-3 lg:col-span-3 animate-bento-card'>
          <div className='flex items-center justify-between text-xs text-muted-foreground'>
            <span className='font-medium'>Total Leads</span>
            <span className='flex size-6 items-center justify-center rounded-md bg-blue-50 text-blue-600 dark:bg-blue-950/50 dark:text-blue-400'>
              <Users className='size-3.5' />
            </span>
          </div>
          <div>
            <div className='text-2xl sm:text-3xl font-extrabold tracking-tight tabular-nums text-foreground leading-none'>
              <NumberCounter value={stats.totalLeads} duration={500} />
            </div>
            <p className='text-xs text-muted-foreground mt-1.5 truncate'>
              Prospek aktif di pipeline
            </p>
          </div>
        </div>

        {/* Metric 2 - Booking Aktif (col-span-3) */}
        <div className='rounded-xl border bg-card p-4 shadow-xs flex flex-col justify-between gap-3 lg:col-span-3 animate-bento-card'>
          <div className='flex items-center justify-between text-xs text-muted-foreground'>
            <span className='font-medium'>Booking Aktif</span>
            <span className='flex size-6 items-center justify-center rounded-md bg-amber-50 text-amber-600 dark:bg-amber-950/50 dark:text-amber-400'>
              <CalendarCheck className='size-3.5' />
            </span>
          </div>
          <div>
            <div className='text-2xl sm:text-3xl font-extrabold tracking-tight tabular-nums text-amber-600 dark:text-amber-400 leading-none'>
              <NumberCounter value={stats.activeBookings} duration={500} />
            </div>
            <p className='text-xs text-muted-foreground mt-1.5 truncate'>
              Menunggu berkas & akad
            </p>
          </div>
        </div>

        {/* Metric 3 - Inventaris Unit (col-span-3) */}
        <div className='rounded-xl border bg-card p-4 shadow-xs flex flex-col justify-between gap-3 lg:col-span-3 animate-bento-card'>
          <div className='flex items-center justify-between text-xs text-muted-foreground'>
            <span className='font-medium'>Inventaris Unit</span>
            <span className='flex size-6 items-center justify-center rounded-md bg-emerald-50 text-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-400'>
              <Building2 className='size-3.5' />
            </span>
          </div>
          <div>
            <div className='text-2xl sm:text-3xl font-extrabold tracking-tight tabular-nums text-foreground leading-none'>
              <NumberCounter value={stats.totalUnits} duration={500} />
            </div>
            <p className='text-xs text-muted-foreground mt-1.5 truncate'>
              Total kavling terdaftar
            </p>
          </div>
        </div>

        {/* Metric 4 - Estimasi Nilai Properti (col-span-5) */}
        <div className='rounded-xl border bg-card p-4 shadow-xs flex flex-col justify-between gap-3 lg:col-span-5 sm:col-span-2 animate-bento-card'>
          <div className='flex items-center justify-between text-xs text-muted-foreground'>
            <span className='font-medium'>Estimasi Nilai Properti</span>
            <span className='flex size-6 items-center justify-center rounded-md bg-purple-50 text-purple-600 dark:bg-purple-950/50 dark:text-purple-400'>
              <DollarSign className='size-3.5' />
            </span>
          </div>
          <div>
            <div className='text-2xl sm:text-3xl font-extrabold tracking-tight tabular-nums text-foreground leading-none'>
              <NumberCounter
                value={stats.totalRevenuePotential}
                prefix='Rp '
                formatFn={(n) => n.toLocaleString('id-ID')}
                duration={500}
              />
            </div>
            <p className='text-xs text-muted-foreground mt-1.5 truncate'>
              Valuasi seluruh kavling terdaftar
            </p>
          </div>
        </div>
      </div>

      {/* 2 Charts Section - 12-Col System */}
      <div className='grid gap-4 lg:grid-cols-12'>
        {/* Unit Status Donut Chart (5 cols) */}
        <div className='rounded-xl border bg-card p-5 shadow-xs lg:col-span-5 flex flex-col justify-between animate-bento-card animate-bento-card-row-2'>
          <div>
            <h3 className='text-base font-semibold leading-none tracking-tight text-foreground'>
              Distribusi Ketersediaan Unit
            </h3>
            <p className='text-xs text-muted-foreground mt-1.5'>
              Status okupansi unit properti Tuscany Hills saat ini
            </p>
          </div>
          <div className='flex flex-col items-center justify-center my-auto pt-2'>
            <ChartContainer config={unitChartConfig} className='mx-auto aspect-square max-h-[220px] w-full'>
              <PieChart>
                <ChartTooltip
                  cursor={false}
                  content={<ChartTooltipContent hideLabel />}
                />
                <Pie
                  data={stats.unitAvailability}
                  dataKey='count'
                  nameKey='status'
                  innerRadius={55}
                  outerRadius={80}
                  strokeWidth={4}
                  stroke='var(--color-card)'
                  isAnimationActive={true}
                  animationBegin={0}
                  animationDuration={500}
                  animationEasing='ease-out'
                >
                  {stats.unitAvailability.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Pie>
              </PieChart>
            </ChartContainer>

            <div className='flex flex-wrap justify-center gap-4 mt-3 text-xs'>
              {stats.unitAvailability.map((u) => (
                <div key={u.status} className='flex items-center gap-1.5'>
                  <span
                    className='size-2.5 rounded-full'
                    style={{ backgroundColor: u.fill }}
                  />
                  <span className='font-medium text-foreground'>{u.status}</span>
                  <span className='text-muted-foreground'>({u.count})</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Marketing Performance Horizontal Bar Chart (7 cols) */}
        <div className='rounded-xl border bg-card p-5 shadow-xs lg:col-span-7 flex flex-col justify-between animate-bento-card animate-bento-card-row-2'>
          <div>
            <h3 className='text-base font-semibold leading-none tracking-tight text-foreground'>
              Performa Sales Marketing
            </h3>
            <p className='text-xs text-muted-foreground mt-1.5'>
              Perbandingan total leads, booking aktif, dan closing akad per marketing
            </p>
          </div>
          <div className='pt-2 my-auto'>
            {/* Scrollable container with top/bottom fade indicators */}
            <div className='relative'>
              <div className='max-h-[260px] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-muted-foreground/20 hover:scrollbar-thumb-muted-foreground/40'>
                <ChartContainer
                  config={marketingChartConfig}
                  className='w-full'
                  style={{ height: `${Math.max(200, stats.marketingPerformance.length * 48)}px` }}
                >
                  <BarChart
                    layout='vertical'
                    data={stats.marketingPerformance}
                    margin={{ top: 8, right: 20, left: 10, bottom: 8 }}
                    barGap={4}
                    barCategoryGap='20%'
                  >
                    <XAxis
                      type='number'
                      tickLine={false}
                      axisLine={false}
                      fontSize={12}
                      allowDecimals={false}
                    />
                    <YAxis
                      type='category'
                      dataKey='nama_marketing'
                      tickLine={false}
                      axisLine={false}
                      fontSize={12}
                      width={95}
                    />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Bar
                      dataKey='total_leads'
                      fill='#3b82f6'
                      radius={[0, 4, 4, 0]}
                      barSize={9}
                      isAnimationActive={true}
                      animationBegin={0}
                      animationDuration={500}
                      animationEasing='ease-out'
                    />
                    <Bar
                      dataKey='bookings'
                      fill='#f59e0b'
                      radius={[0, 4, 4, 0]}
                      barSize={9}
                      isAnimationActive={true}
                      animationBegin={0}
                      animationDuration={500}
                      animationEasing='ease-out'
                    />
                    <Bar
                      dataKey='closings'
                      fill='#10b981'
                      radius={[0, 4, 4, 0]}
                      barSize={9}
                      isAnimationActive={true}
                      animationBegin={0}
                      animationDuration={500}
                      animationEasing='ease-out'
                    />
                  </BarChart>
                </ChartContainer>
              </div>
              {/* Subtle top & bottom shadow indicator */}
              <div className='pointer-events-none absolute inset-x-0 bottom-0 h-6 bg-gradient-to-t from-card to-transparent' />
            </div>

            <div className='flex justify-center gap-5 mt-3 text-xs'>
              <div className='flex items-center gap-1.5'>
                <span className='size-2.5 rounded-sm bg-blue-500' />
                <span className='text-muted-foreground'>Total Leads</span>
              </div>
              <div className='flex items-center gap-1.5'>
                <span className='size-2.5 rounded-sm bg-amber-500' />
                <span className='text-muted-foreground'>Booking</span>
              </div>
              <div className='flex items-center gap-1.5'>
                <span className='size-2.5 rounded-sm bg-emerald-500' />
                <span className='text-muted-foreground'>Closing Akad</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Grid: Funnel Status + Recent Bookings - 12-Col System */}
      <div className='grid gap-4 lg:grid-cols-12'>
        {/* Status Pipeline Customer (5 cols) */}
        <div className='rounded-xl border bg-card p-5 shadow-xs lg:col-span-5 flex flex-col justify-between animate-bento-card animate-bento-card-row-3'>
          <div>
            <h3 className='text-base font-semibold leading-none tracking-tight text-foreground'>
              Tahapan Funnel Leads
            </h3>
            <p className='text-xs text-muted-foreground mt-1.5'>
              Distribusi progres customer menuju konversi
            </p>
          </div>
          <div className='space-y-3.5 pt-4 my-auto'>
            {stats.leadsByStatus.map((item) => {
              const percent = stats.totalLeads > 0 ? (item.count / stats.totalLeads) * 100 : 0
              return (
                <div key={item.status} className='space-y-1.5'>
                  <div className='flex items-center justify-between text-xs'>
                    <span className='font-medium text-foreground'>{item.status}</span>
                    <span className='text-muted-foreground'>
                      {item.count} leads ({percent.toFixed(0)}%)
                    </span>
                  </div>
                  <div className='h-2 w-full rounded-full bg-muted overflow-hidden'>
                    <div
                      className='h-full rounded-full'
                      style={{
                        width: mounted ? `${percent}%` : '0%',
                        backgroundColor: item.fill,
                        transition: 'width 500ms cubic-bezier(0.23, 1, 0.32, 1)',
                      }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Aktivitas Booking Terbaru (7 cols) */}
        <div className='rounded-xl border bg-card p-5 shadow-xs lg:col-span-7 flex flex-col justify-start animate-bento-card animate-bento-card-row-3'>
          <div className='flex items-center justify-between'>
            <div>
              <h3 className='text-base font-semibold leading-none tracking-tight text-foreground'>
                Booking Terkini
              </h3>
              <p className='text-xs text-muted-foreground mt-1.5'>
                Daftar transaksi booking unit properti terbaru
              </p>
            </div>
            <Link
              href='/dashboard/admin/bookings'
              className='inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground transition-colors'
            >
              Lihat Semua
              <ArrowRight className='size-3.5' />
            </Link>
          </div>
          <div className='pt-3'>
            {stats.recentBookings.length > 0 ? (
              <div className='space-y-2.5'>
                {stats.recentBookings.map((b, idx) => (
                  <div
                    key={b.id}
                    className='flex items-start justify-between rounded-lg border bg-muted/20 p-2.5 text-sm hover:bg-muted/40 transition-colors animate-booking-item'
                    style={{ animationDelay: `${1050 + idx * 60}ms` }}
                  >
                    <div className='flex items-start gap-3'>
                      <div className='flex size-8 shrink-0 items-center justify-center rounded-md bg-muted font-mono font-bold text-xs mt-0.5'>
                        {b.nomor_unit}
                      </div>
                      <div className='text-left'>
                        <p className='font-medium text-foreground text-xs sm:text-sm leading-tight'>{b.nama_customer}</p>
                        <p className='text-[11px] text-muted-foreground mt-0.5'>
                          {b.code} • {formatDate(b.tanggal)}
                        </p>
                      </div>
                    </div>
                    <div className='text-right shrink-0'>
                      <Badge variant='secondary' className='bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300'>
                        {b.status}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className='text-center py-8 text-sm text-muted-foreground'>
                Belum ada aktivitas booking tercatat.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
