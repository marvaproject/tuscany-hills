'use client'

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
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from '@/components/ui/chart'
import { DashboardStats } from './types'

function formatCompactRupiah(amount: number) {
  if (amount >= 1_000_000_000_000) {
    const val = (amount / 1_000_000_000_000).toFixed(1).replace(/\.0$/, '')
    return { value: val, unit: 'Triliun' }
  }
  if (amount >= 1_000_000_000) {
    const val = (amount / 1_000_000_000).toFixed(1).replace(/\.0$/, '')
    return { value: val, unit: 'Miliar' }
  }
  if (amount >= 1_000_000) {
    const val = (amount / 1_000_000).toFixed(1).replace(/\.0$/, '')
    return { value: val, unit: 'Juta' }
  }
  return {
    value: new Intl.NumberFormat('id-ID').format(amount),
    unit: '',
  }
}

function formatFullRupiah(amount: number) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount)
}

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
  return (
    <div className='space-y-6'>
      {/* 4 KPI Summary Bar - Proportional 12-col Grid (Nilai Properti col-span-4) */}
      <div className='rounded-xl border bg-card shadow-xs grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 divide-y sm:divide-y-0 lg:divide-x divide-border overflow-hidden'>
        {/* Metric 1 - Leads */}
        <div className='p-4 sm:p-5 flex flex-col justify-between gap-2 hover:bg-muted/30 transition-colors lg:col-span-3'>
          <div className='flex items-center justify-between text-xs text-muted-foreground'>
            <span className='font-medium'>Total Leads</span>
            <span className='flex size-6 items-center justify-center rounded-md bg-blue-50 text-blue-600 dark:bg-blue-950/50 dark:text-blue-400'>
              <Users className='size-3.5' />
            </span>
          </div>
          <div>
            <div className='text-3xl font-extrabold tracking-tight tabular-nums text-foreground'>
              {stats.totalLeads}
            </div>
            <p className='text-xs text-muted-foreground mt-0.5'>
              Prospek aktif di pipeline
            </p>
          </div>
        </div>

        {/* Metric 2 - Booking */}
        <div className='p-4 sm:p-5 flex flex-col justify-between gap-2 hover:bg-muted/30 transition-colors lg:col-span-3 sm:border-l lg:border-l-0'>
          <div className='flex items-center justify-between text-xs text-muted-foreground'>
            <span className='font-medium'>Booking Aktif</span>
            <span className='flex size-6 items-center justify-center rounded-md bg-amber-50 text-amber-600 dark:bg-amber-950/50 dark:text-amber-400'>
              <CalendarCheck className='size-3.5' />
            </span>
          </div>
          <div>
            <div className='text-3xl font-extrabold tracking-tight tabular-nums text-amber-600 dark:text-amber-400'>
              {stats.activeBookings}
            </div>
            <p className='text-xs text-muted-foreground mt-0.5'>
              Menunggu akad / berkas
            </p>
          </div>
        </div>

        {/* Metric 3 - Inventaris Unit */}
        <div className='p-4 sm:p-5 flex flex-col justify-between gap-2 hover:bg-muted/30 transition-colors lg:col-span-2 sm:border-t lg:border-t-0'>
          <div className='flex items-center justify-between text-xs text-muted-foreground'>
            <span className='font-medium'>Inventaris Unit</span>
            <span className='flex size-6 items-center justify-center rounded-md bg-emerald-50 text-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-400'>
              <Building2 className='size-3.5' />
            </span>
          </div>
          <div>
            <div className='text-3xl font-extrabold tracking-tight tabular-nums text-foreground'>
              {stats.totalUnits}
            </div>
            <p className='text-xs text-muted-foreground mt-0.5'>
              Total kavling terdaftar
            </p>
          </div>
        </div>

        {/* Metric 4 - Estimasi Nilai Properti (ruang nominal miliaran rupiah) */}
        <div className='p-4 sm:p-5 flex flex-col justify-between gap-2 hover:bg-muted/30 transition-colors lg:col-span-4 sm:border-t sm:border-l lg:border-t-0 lg:border-l-0'>
          <div className='flex items-center justify-between text-xs text-muted-foreground'>
            <span className='font-medium'>Estimasi Nilai Properti</span>
            <span className='flex size-6 items-center justify-center rounded-md bg-purple-50 text-purple-600 dark:bg-purple-950/50 dark:text-purple-400'>
              <DollarSign className='size-3.5' />
            </span>
          </div>
          <div>
            <div className='flex items-baseline gap-1 text-foreground'>
              <span className='text-xs font-semibold text-muted-foreground'>Rp</span>
              <span className='text-3xl font-extrabold tracking-tight tabular-nums'>
                {formatCompactRupiah(stats.totalRevenuePotential).value}
              </span>
              <span className='text-sm font-semibold text-muted-foreground'>
                {formatCompactRupiah(stats.totalRevenuePotential).unit}
              </span>
            </div>
            <p className='text-xs text-muted-foreground mt-0.5 truncate' title={formatFullRupiah(stats.totalRevenuePotential)}>
              {formatFullRupiah(stats.totalRevenuePotential)}
            </p>
          </div>
        </div>
      </div>

      {/* 2 Charts Section */}
      <div className='grid gap-4 lg:grid-cols-7'>
        {/* Unit Status Donut Chart */}
        <Card className='border shadow-xs lg:col-span-3'>
          <CardHeader>
            <CardTitle className='text-base'>Distribusi Ketersediaan Unit</CardTitle>
            <CardDescription>
              Status okupansi unit properti Tuscany Hills saat ini
            </CardDescription>
          </CardHeader>
          <CardContent className='flex flex-col items-center justify-center'>
            <ChartContainer config={unitChartConfig} className='mx-auto aspect-square max-h-[240px] w-full'>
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
                >
                  {stats.unitAvailability.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Pie>
              </PieChart>
            </ChartContainer>

            <div className='flex flex-wrap justify-center gap-4 mt-2 text-xs'>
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
          </CardContent>
        </Card>

        {/* Marketing Performance Bar Chart */}
        <Card className='border shadow-xs lg:col-span-4'>
          <CardHeader>
            <CardTitle className='text-base'>Performa Sales Marketing</CardTitle>
            <CardDescription>
              Perbandingan total leads, booking aktif, dan closing akad per marketing
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={marketingChartConfig} className='aspect-auto h-[240px] w-full'>
              <BarChart
                data={stats.marketingPerformance}
                margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
              >
                <XAxis
                  dataKey='nama_marketing'
                  tickLine={false}
                  axisLine={false}
                  fontSize={12}
                />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  fontSize={12}
                  allowDecimals={false}
                />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Bar dataKey='total_leads' fill='#3b82f6' radius={[4, 4, 0, 0]} />
                <Bar dataKey='bookings' fill='#f59e0b' radius={[4, 4, 0, 0]} />
                <Bar dataKey='closings' fill='#10b981' radius={[4, 4, 0, 0]} />
              </BarChart>
            </ChartContainer>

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
          </CardContent>
        </Card>
      </div>

      {/* Bottom Grid: Funnel Status + Recent Bookings */}
      <div className='grid gap-4 lg:grid-cols-7'>
        {/* Status Pipeline Customer */}
        <Card className='border shadow-xs lg:col-span-3'>
          <CardHeader>
            <CardTitle className='text-base'>Tahapan Funnel Leads</CardTitle>
            <CardDescription>
              Distribusi progres customer menuju konversi
            </CardDescription>
          </CardHeader>
          <CardContent className='space-y-3'>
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
                      className='h-full rounded-full transition-all'
                      style={{
                        width: `${percent}%`,
                        backgroundColor: item.fill,
                      }}
                    />
                  </div>
                </div>
              )
            })}
          </CardContent>
        </Card>

        {/* Aktivitas Booking Terbaru */}
        <Card className='border shadow-xs lg:col-span-4'>
          <CardHeader className='flex flex-row items-center justify-between'>
            <div>
              <CardTitle className='text-base'>Booking Terkini</CardTitle>
              <CardDescription>
                Daftar transaksi booking unit properti terbaru
              </CardDescription>
            </div>
            <Link
              href='/dashboard/admin/bookings'
              className='inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground transition-colors'
            >
              Lihat Semua
              <ArrowRight className='size-3.5' />
            </Link>
          </CardHeader>
          <CardContent>
            {stats.recentBookings.length > 0 ? (
              <div className='space-y-3'>
                {stats.recentBookings.map((b) => (
                  <div
                    key={b.id}
                    className='flex items-center justify-between rounded-lg border p-3 text-sm'
                  >
                    <div className='flex items-center gap-3'>
                      <div className='flex size-9 items-center justify-center rounded-md bg-muted font-mono font-semibold text-xs'>
                        {b.nomor_unit}
                      </div>
                      <div>
                        <p className='font-medium text-foreground'>{b.nama_customer}</p>
                        <p className='text-xs text-muted-foreground'>
                          {b.code} • {formatDate(b.tanggal)}
                        </p>
                      </div>
                    </div>
                    <Badge variant='secondary' className='bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300'>
                      {b.status}
                    </Badge>
                  </div>
                ))}
              </div>
            ) : (
              <p className='text-center py-8 text-sm text-muted-foreground'>
                Belum ada aktivitas booking tercatat.
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
