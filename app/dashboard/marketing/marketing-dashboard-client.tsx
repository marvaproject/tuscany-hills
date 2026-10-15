'use client';

import Link from 'next/link';
import { cn } from 'cn';
import { Users, Target, Activity, Percent } from 'lucide-react';
import { Pie, PieChart, Cell } from 'recharts';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { Badge } from '@/components/ui/badge';
import { NumberCounter } from '@/components/ui/number-counter';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from '@/components/ui/chart';
import {
  getCustomerBadgeClasses,
  getBookingBadgeClasses,
  getFollowUpStatusBadgeClasses,
  customerStatusColors,
} from '@/lib/colors';
import { DATA_TABLE_HEADER_TEXT_CLASS } from '@/components/ui/data-table-column-header';

export interface MarketingStats {
  totalLeads: number;
  totalClosings: number;
  totalAktif: number;
  akadPercent: number;
  topMarketing: Array<{ marketingId: number; nama: string; leads: number; total: number }>;
  byStatus: Array<{ status_customer: string; total: number }>; // milik sendiri
  pendingFollowUp: Array<{ id: number; customer_code: string; nama_customer: string; nomor_telepon: string; status_customer: string; last_follow_up: string | null }>; // milik sendiri
  recentFollowUp: Array<{ id: number; customer_id: number; tanggal_follow_up: string; metode_follow_up: string; status_minat: string | null; nama_customer: string }>; // milik sendiri
  activeBooking: Array<{ booking_code: string; customer_id: number; tanggal_booking: string; nomor_unit: string; status_booking: string; nama_customer: string }>; // milik sendiri
}

interface MarketingDashboardClientProps {
  stats: MarketingStats;
}

export function MarketingDashboardClient({ stats }: MarketingDashboardClientProps) {
  const statusChartData = stats.byStatus.map((item) => ({
    status: item.status_customer,
    count: item.total,
    fill: customerStatusColors[item.status_customer] || 'var(--color-muted-foreground)',
  }));
  const statusChartConfig = stats.byStatus.reduce<ChartConfig>((config, item) => {
    config[item.status_customer] = {
      label: item.status_customer,
      color: customerStatusColors[item.status_customer] || 'var(--color-muted-foreground)',
    };
    return config;
  }, { total: { label: 'Customer' } });

  return (
    <TooltipProvider delay={200}>
      <div className='space-y-6'>
        <div>
          <h2 className='text-2xl font-bold tracking-tight'>Marketing Dashboard</h2>
          <p className='text-sm text-muted-foreground'>Ringkasan performa marketing dan ranking tim.</p>
        </div>

        {/* KPI Summary Cards - Ratio 4:3:3:2 (12-Col System), featured card leads */}
        <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-4'>
          {/* Akad % - featured, leftmost (col-span-4) */}
          <div className='rounded-xl border bg-card p-4 shadow-xs flex flex-col justify-between gap-3 lg:col-span-4 animate-bento-card'>
            <div className='flex items-center justify-between text-xs text-muted-foreground'>
              <span className='flex items-center gap-1.5 font-medium'>
                Akad %
                <Tooltip>
                  <TooltipTrigger>
                    <span className='cursor-help text-xs font-medium text-muted-foreground hover:text-foreground'>?</span>
                  </TooltipTrigger>
                  <TooltipContent side='top' className='max-w-xs text-xs leading-relaxed'>
                    <p><strong>Rumus Akad %:</strong></p>
                    <p>Akad % = (Closings / Leads) × 100</p>
                    <p className='mt-1'>Mengukur persentase konversi dari leads menjadi closing.</p>
                  </TooltipContent>
                </Tooltip>
              </span>
              <span className='flex size-6 items-center justify-center rounded-md bg-violet-50 text-violet-600 dark:bg-violet-950/50 dark:text-violet-400'>
                <Percent className='size-3.5' />
              </span>
            </div>
            <div>
              <div className='text-2xl sm:text-3xl font-extrabold tracking-tight tabular-nums text-foreground leading-none'>
                <NumberCounter value={stats.akadPercent} formatFn={(n) => `${n.toFixed(2)}%`} duration={500} />
              </div>
              <p className='text-xs text-muted-foreground mt-1.5 truncate'>
                Konversi leads menjadi closing
              </p>
            </div>
          </div>

          {/* Leads (col-span-3) */}
          <div className='rounded-xl border bg-card p-4 shadow-xs flex flex-col justify-between gap-3 lg:col-span-3 animate-bento-card'>
            <div className='flex items-center justify-between text-xs text-muted-foreground'>
              <span className='font-medium'>Leads</span>
              <span className='flex size-6 items-center justify-center rounded-md bg-blue-50 text-blue-600 dark:bg-blue-950/50 dark:text-blue-400'>
                <Users className='size-3.5' />
              </span>
            </div>
            <div>
              <div className='text-2xl sm:text-3xl font-extrabold tracking-tight tabular-nums text-foreground leading-none'>
                <NumberCounter value={stats.totalLeads} duration={500} />
              </div>
              <p className='text-xs text-muted-foreground mt-1.5 truncate'>
                Prospek milik sendiri
              </p>
            </div>
          </div>

          {/* Closings (col-span-3) */}
          <div className='rounded-xl border bg-card p-4 shadow-xs flex flex-col justify-between gap-3 lg:col-span-3 animate-bento-card'>
            <div className='flex items-center justify-between text-xs text-muted-foreground'>
              <span className='font-medium'>Closings</span>
              <span className='flex size-6 items-center justify-center rounded-md bg-emerald-50 text-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-400'>
                <Target className='size-3.5' />
              </span>
            </div>
            <div>
              <div className='text-2xl sm:text-3xl font-extrabold tracking-tight tabular-nums text-foreground leading-none'>
                <NumberCounter value={stats.totalClosings} duration={500} />
              </div>
              <p className='text-xs text-muted-foreground mt-1.5 truncate'>
                Total booking selesai akad
              </p>
            </div>
          </div>

          {/* Aktif (col-span-2) */}
          <div className='rounded-xl border bg-card p-4 shadow-xs flex flex-col justify-between gap-3 lg:col-span-2 animate-bento-card'>
            <div className='flex items-center justify-between text-xs text-muted-foreground'>
              <span className='font-medium'>Aktif</span>
              <span className='flex size-6 items-center justify-center rounded-md bg-amber-50 text-amber-600 dark:bg-amber-950/50 dark:text-amber-400'>
                <Activity className='size-3.5' />
              </span>
            </div>
            <div>
              <div className='text-2xl sm:text-3xl font-extrabold tracking-tight tabular-nums text-foreground leading-none'>
                <NumberCounter value={stats.totalAktif} duration={500} />
              </div>
              <p className='text-xs text-muted-foreground mt-1.5 truncate'>
                Booking aktif
              </p>
            </div>
          </div>
        </div>

        {/* Customer Status Distribution - Ratio 4:8 (differentiated from admin's 5:7) */}
        <div className='grid gap-4 lg:grid-cols-12'>
          {/* Donut Chart (4 cols) */}
          <div className='rounded-xl border bg-card p-4 shadow-xs lg:col-span-4 flex flex-col justify-between animate-bento-card animate-bento-card-row-2'>
            <div>
              <h3 className='text-base font-semibold leading-none tracking-tight text-foreground'>
                Distribusi Customer per Status
              </h3>
              <p className='text-xs text-muted-foreground mt-1.5'>
                Status customer milik sendiri. Hover donut untuk detail per status
              </p>
            </div>
            {stats.byStatus.length === 0 ? (
              <p className='text-sm text-muted-foreground py-8 text-center'>Belum ada data customer.</p>
            ) : (
              <div className='flex flex-col items-center justify-center my-auto pt-2'>
                <ChartContainer config={statusChartConfig} className='mx-auto aspect-square max-h-[220px] w-full'>
                  <PieChart>
                    <ChartTooltip
                      cursor={false}
                      content={<ChartTooltipContent hideLabel />}
                    />
                    <Pie
                      data={statusChartData}
                      dataKey='count'
                      nameKey='status'
                      innerRadius={55}
                      outerRadius={80}
                      strokeWidth={4}
                      stroke='var(--color-card)'
                    >
                      {statusChartData.map((entry) => (
                        <Cell key={entry.status} fill={entry.fill} />
                      ))}
                    </Pie>
                  </PieChart>
                </ChartContainer>
                <div className='flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-xs mt-2'>
                  {statusChartData.map((item) => (
                    <div key={item.status} className='flex items-center gap-1.5'>
                      <span
                        className='h-2 w-2 rounded-full'
                        style={{ backgroundColor: item.fill }}
                      />
                      <span className='font-medium text-foreground'>{item.status}</span>
                      <span className='text-muted-foreground/80'>({item.count})</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Customer Status Cards (8 cols) */}
          <div className='rounded-xl border bg-card p-5 shadow-xs lg:col-span-8 flex flex-col justify-start animate-bento-card animate-bento-card-row-2'>
            <div>
              <h3 className='text-base font-semibold leading-none tracking-tight text-foreground'>Customer per Status</h3>
              <p className='text-xs text-muted-foreground mt-1.5'>Ringkasan status customer milik sendiri</p>
            </div>
            <div className='pt-3 grid grid-cols-2 sm:grid-cols-3 gap-3'>
              {stats.byStatus.length === 0 ? (
                <p className='col-span-full text-sm text-muted-foreground'>Belum ada data customer.</p>
              ) : (
                stats.byStatus.map((item) => {
                  const cls = getCustomerBadgeClasses(item.status_customer) || 'bg-muted text-muted-foreground';
                  return (
                    <div
                      key={item.status_customer}
                      className='p-4 rounded-xl border bg-card shadow-sm transition-colors hover:bg-muted/50 flex flex-col gap-1'
                    >
                      <Badge variant='secondary' className={cls}>{item.status_customer}</Badge>
                      <p className='text-2xl font-bold'>{item.total}</p>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* Pending Follow-up */}
        <div className='rounded-xl border bg-card p-5 shadow-xs flex flex-col justify-start animate-bento-card'>
          <div className='flex items-center justify-between'>
            <div>
              <h3 className='text-base font-semibold leading-none tracking-tight text-foreground'>Follow-up Tertunda</h3>
              <p className='text-xs text-muted-foreground mt-1.5'>Customer tanpa follow-up 7 hari terakhir</p>
            </div>
            <Link
              href='/marketing/customers'
              className='inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground transition-colors'
            >
              Lihat Semua
            </Link>
          </div>
          <div className='pt-3 overflow-x-auto max-h-[40vh] overflow-y-auto relative'>
            <Table className='min-w-full text-sm'>
              <TableHeader>
                <TableRow className='sticky top-0 z-10 bg-card hover:bg-card'>
                  <TableHead className={DATA_TABLE_HEADER_TEXT_CLASS}>Kode</TableHead>
                  <TableHead className={DATA_TABLE_HEADER_TEXT_CLASS}>Nama</TableHead>
                  <TableHead className={DATA_TABLE_HEADER_TEXT_CLASS}>Telepon</TableHead>
                  <TableHead className={DATA_TABLE_HEADER_TEXT_CLASS}>Status</TableHead>
                  <TableHead className={DATA_TABLE_HEADER_TEXT_CLASS}>Follow-up Terakhir</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {stats.pendingFollowUp.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className='text-center text-sm text-muted-foreground py-6'>Tidak ada follow-up tertunda.</TableCell>
                  </TableRow>
                ) : (
                  stats.pendingFollowUp.map((item) => (
                    <TableRow key={item.id} className='transition-colors duration-200 ease-in-out hover:bg-muted/50'>
                      <TableCell className='font-mono text-xs font-semibold text-muted-foreground'>{item.customer_code}</TableCell>
                      <TableCell className='text-sm font-medium text-foreground'>{item.nama_customer}</TableCell>
                      <TableCell className='text-sm text-muted-foreground'>{item.nomor_telepon}</TableCell>
                      <TableCell>
                        <div className='flex justify-start'>
                          <Badge variant='secondary' className={getCustomerBadgeClasses(item.status_customer) || 'bg-muted text-muted-foreground'}>
                            {item.status_customer}
                          </Badge>
                        </div>
                      </TableCell>
                      <TableCell className='text-sm text-muted-foreground'>{item.last_follow_up ? new Date(item.last_follow_up).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) : '-'}</TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </div>

        {/* Recent Follow-up */}
        <div className='rounded-xl border bg-card p-5 shadow-xs flex flex-col justify-start animate-bento-card'>
          <div>
            <h3 className='text-base font-semibold leading-none tracking-tight text-foreground'>5 Follow-up Terakhir</h3>
            <p className='text-xs text-muted-foreground mt-1.5'>Riwayat follow-up milik sendiri</p>
          </div>
          <div className='pt-3 overflow-x-auto max-h-[40vh] overflow-y-auto relative'>
            <Table className='min-w-full text-sm'>
              <TableHeader>
                <TableRow className='sticky top-0 z-10 bg-card hover:bg-card'>
                  <TableHead className={DATA_TABLE_HEADER_TEXT_CLASS}>Tanggal</TableHead>
                  <TableHead className={DATA_TABLE_HEADER_TEXT_CLASS}>Customer</TableHead>
                  <TableHead className={DATA_TABLE_HEADER_TEXT_CLASS}>Metode</TableHead>
                  <TableHead className={DATA_TABLE_HEADER_TEXT_CLASS}>Status Minat</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {stats.recentFollowUp.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} className='text-center text-sm text-muted-foreground py-6'>Belum ada follow-up.</TableCell>
                  </TableRow>
                ) : (
                  stats.recentFollowUp.map((item) => (
                    <TableRow key={item.id} className='transition-colors duration-200 ease-in-out hover:bg-muted/50'>
                      <TableCell className='text-sm text-muted-foreground'>{new Date(item.tanggal_follow_up).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}</TableCell>
                      <TableCell className='text-sm font-medium text-foreground'>{item.nama_customer}</TableCell>
                      <TableCell className='text-sm text-muted-foreground'>{item.metode_follow_up}</TableCell>
                      <TableCell>
                        <div className='flex justify-start'>
                          {item.status_minat ? (
                            <Badge variant='secondary' className={getFollowUpStatusBadgeClasses(item.status_minat)}>
                              {item.status_minat}
                            </Badge>
                          ) : (
                            <span className='text-sm text-muted-foreground'>—</span>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </div>

        {/* Active Booking */}
        <div className='rounded-xl border bg-card p-5 shadow-xs flex flex-col justify-start animate-bento-card'>
          <div className='flex items-center justify-between'>
            <div>
              <h3 className='text-base font-semibold leading-none tracking-tight text-foreground'>Active Booking Milik Sendiri</h3>
              <p className='text-xs text-muted-foreground mt-1.5'>Booking aktif saat ini</p>
            </div>
            <Link
              href='/marketing/bookings'
              className='inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground transition-colors'
            >
              Lihat Semua
            </Link>
          </div>
          <div className='pt-3 overflow-x-auto max-h-[40vh] overflow-y-auto relative'>
            <Table className='min-w-full text-sm'>
              <TableHeader>
                <TableRow className='sticky top-0 z-10 bg-card hover:bg-card'>
                  <TableHead className={DATA_TABLE_HEADER_TEXT_CLASS}>Kode</TableHead>
                  <TableHead className={DATA_TABLE_HEADER_TEXT_CLASS}>Customer</TableHead>
                  <TableHead className={DATA_TABLE_HEADER_TEXT_CLASS}>Unit</TableHead>
                  <TableHead className={DATA_TABLE_HEADER_TEXT_CLASS}>Tanggal</TableHead>
                  <TableHead className={DATA_TABLE_HEADER_TEXT_CLASS}>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {stats.activeBooking.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className='text-center text-sm text-muted-foreground py-6'>Tidak ada booking aktif.</TableCell>
                  </TableRow>
                ) : (
                  stats.activeBooking.map((item) => (
                    <TableRow key={item.booking_code} className='transition-colors duration-200 ease-in-out hover:bg-muted/50'>
                      <TableCell className='font-mono text-xs font-semibold text-muted-foreground'>{item.booking_code}</TableCell>
                      <TableCell className='text-sm font-medium text-foreground'>{item.nama_customer}</TableCell>
                      <TableCell className='text-sm text-muted-foreground'>{item.nomor_unit}</TableCell>
                      <TableCell className='text-sm text-muted-foreground'>{new Date(item.tanggal_booking).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}</TableCell>
                      <TableCell>
                        <div className='flex justify-start'>
                          <Badge variant='secondary' className={getBookingBadgeClasses('Active')}>Active</Badge>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </div>

        {/* Ranking Table */}
        <div className='rounded-xl border overflow-hidden shadow-sm bg-card'>
          <div className='overflow-x-auto max-h-[60vh] overflow-y-auto relative'>
            <Table className='min-w-full text-sm'>
              <TableHeader>
                <TableRow className='sticky top-0 z-10 bg-card hover:bg-card'>
                  <TableHead className={cn(DATA_TABLE_HEADER_TEXT_CLASS, 'w-16 text-center')}>No.</TableHead>
                  <TableHead className={DATA_TABLE_HEADER_TEXT_CLASS}>Nama</TableHead>
                  <TableHead className={cn(DATA_TABLE_HEADER_TEXT_CLASS, 'text-center')}>Leads</TableHead>
                  <TableHead className={cn(DATA_TABLE_HEADER_TEXT_CLASS, 'text-center')}>Closings</TableHead>
                  <TableHead className={cn(DATA_TABLE_HEADER_TEXT_CLASS, 'text-center')}>Akad %</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {stats.topMarketing.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className='text-center text-sm text-muted-foreground py-8'>
                      Belum ada data ranking marketing.
                    </TableCell>
                  </TableRow>
                ) : (
                  stats.topMarketing.map((item, index) => {
                    const akadPercent = item.leads > 0 ? Math.round((item.total / item.leads) * 10000) / 100 : 0;
                    return (
                      <TableRow
                        key={item.nama + index}
                        className='transition-colors duration-200 ease-in-out hover:bg-muted/50'
                      >
                        <TableCell className='text-center font-medium text-muted-foreground'>{index + 1}</TableCell>
                        <TableCell className='font-medium'>{item.nama}</TableCell>
                        <TableCell className='text-center'>{item.leads}</TableCell>
                        <TableCell className='text-center'>{item.total}</TableCell>
                        <TableCell className='text-center relative inline-block mx-auto w-fit'>
                          <Tooltip>
                            <TooltipTrigger>
                              <span className='cursor-help underline decoration-dotted underline-offset-2'>{akadPercent.toFixed(2)}%</span>
                            </TooltipTrigger>
                            <TooltipContent side='top' className='max-w-xs text-xs leading-relaxed'>
                              <p><strong>Rumus Akad %:</strong></p>
                              <p>Akad % = (Closings / Leads) × 100</p>
                              <p className='mt-1'>Untuk marketing ini: ({item.total} / {item.leads}) × 100</p>
                            </TooltipContent>
                          </Tooltip>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>
        </div>
      </div>
    </TooltipProvider>
  );
}
