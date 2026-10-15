'use client'

import { useState, useMemo } from 'react'
import {
  ColumnDef,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  SortingState,
} from '@tanstack/react-table'
import {
  MoreHorizontal,
  Plus,
  CheckCircle2,
  XCircle,
  Clock,
  Phone,
  Calendar,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuGroup,
} from '@/components/ui/dropdown-menu'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Booking, CustomerOption, UnitOption } from './types'
import { getBookingBadgeClasses } from '@/lib/colors'
import { BookingDialog } from './components/booking-dialog'
import { BookingCancelDialog } from './components/booking-cancel-dialog'
import { BookingCompleteDialog } from './components/booking-complete-dialog'
import {
  DataTableColumnHeader,
  DATA_TABLE_HEADER_TEXT_CLASS,
} from '@/components/ui/data-table-column-header'
import { DataTable } from '@/components/ui/data-table'

function formatRupiah(amount: number) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount)
}

function formatDate(dateStr: string) {
  if (!dateStr) return '-'
  const d = new Date(dateStr)
  return d.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

function getStatusBadge(status: string) {
  const key = status.toLowerCase()
  const labelMap: Record<string, string> = {
    active: 'Active',
    completed: 'Completed',
    cancelled: 'Batal',
  }
  const iconMap: Record<string, typeof Clock> = {
    active: Clock,
    completed: CheckCircle2,
    cancelled: XCircle,
  }
  const classes = getBookingBadgeClasses(status)
  if (classes && labelMap[key]) {
    const Icon = iconMap[key]
    return (
      <Badge variant='secondary' className={`gap-1 ${classes}`}>
        <Icon className='size-3' />
        {labelMap[key]}
      </Badge>
    )
  }
  return <Badge variant='outline'>{status}</Badge>
}

interface BookingsClientProps {
  initialBookings: Booking[]
  customers: CustomerOption[]
  units: UnitOption[]
}

export function BookingsClient({
  initialBookings,
  customers,
  units,
}: BookingsClientProps) {
  const [globalFilter, setGlobalFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('ALL')
  const [sorting, setSorting] = useState<SortingState>([])

  const [isFormOpen, setIsFormOpen] = useState(false)
  const [isCancelOpen, setIsCancelOpen] = useState(false)
  const [isCompleteOpen, setIsCompleteOpen] = useState(false)
  const [activeBooking, setActiveBooking] = useState<Booking | null>(null)

  const filteredData = useMemo(() => {
    let result = initialBookings
    if (statusFilter !== 'ALL') {
      result = result.filter(
        (b) => b.status_booking.toLowerCase() === statusFilter.toLowerCase()
      )
    }
    if (globalFilter.trim()) {
      const q = globalFilter.toLowerCase()
      result = result.filter(
        (b) =>
          b.booking_code.toLowerCase().includes(q) ||
          b.nama_customer.toLowerCase().includes(q) ||
          b.nomor_unit.toLowerCase().includes(q) ||
          (b.nama_marketing && b.nama_marketing.toLowerCase().includes(q))
      )
    }
    return result
  }, [initialBookings, statusFilter, globalFilter])

  const columns = useMemo<ColumnDef<Booking>[]>(
    () => [

      {
        accessorKey: 'booking_code',
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title='Kode' />
        ),
        cell: ({ row }) => (
          <span className='font-mono text-xs font-semibold text-muted-foreground'>
            {row.original.booking_code}
          </span>
        ),
      },
      {
        accessorKey: 'nama_customer',
        header: () => (
          <span className={DATA_TABLE_HEADER_TEXT_CLASS}>Customer</span>
        ),
        cell: ({ row }) => {
          const b = row.original
          return (
            <div className='flex flex-col gap-0.5'>
              <span className='font-medium text-foreground'>{b.nama_customer}</span>
              <span className='flex items-center gap-1 text-xs text-muted-foreground'>
                <Phone className='size-3' />
                {b.telepon_customer}
              </span>
            </div>
          )
        },
      },
      {
        accessorKey: 'nomor_unit',
        header: () => (
          <span className={DATA_TABLE_HEADER_TEXT_CLASS}>Unit Property</span>
        ),
        cell: ({ row }) => {
          const b = row.original
          return (
            <div className='flex flex-col gap-0.5'>
              <div className='flex items-center gap-1.5'>
                <span className='font-semibold text-sm'>Unit {b.nomor_unit}</span>
                <span className='text-xs text-muted-foreground'>({b.tipe_unit})</span>
              </div>
              <span className='text-xs text-muted-foreground'>
                {formatRupiah(b.harga_unit)}
              </span>
            </div>
          )
        },
      },
      {
        accessorKey: 'tanggal_booking',
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title='Tgl Booking' />
        ),
        cell: ({ row }) => (
          <div className='flex items-center gap-1 text-xs text-muted-foreground'>
            <Calendar className='size-3' />
            {formatDate(row.original.tanggal_booking)}
          </div>
        ),
      },
      {
        accessorKey: 'nama_marketing',
        header: () => (
          <span className={DATA_TABLE_HEADER_TEXT_CLASS}>Sales PIC</span>
        ),
        cell: ({ row }) => (
          <span className='text-sm text-foreground'>
            {row.original.nama_marketing || '-'}
          </span>
        ),
      },
      {
        accessorKey: 'status_booking',
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title='Status' />
        ),
        cell: ({ row }) => (
          <div className='flex justify-start'>
            {getStatusBadge(row.original.status_booking)}
          </div>
        ),
      },
      {
        id: 'actions',
        header: '',
        cell: ({ row }) => {
          const booking = row.original
          const isActive = booking.status_booking.toLowerCase() === 'active'

          return (
            <div className='flex justify-end'>
              <DropdownMenu>
                <DropdownMenuTrigger
                  render={
                    <Button variant='ghost' size='icon-xs'>
                      <MoreHorizontal className='size-4' />
                      <span className='sr-only'>Menu aksi</span>
                    </Button>
                  }
                />
                <DropdownMenuContent align='end' className='w-44'>
                  <DropdownMenuGroup>
                  <DropdownMenuLabel>Aksi Booking</DropdownMenuLabel>
                  {isActive ? (
                    <>
                      <DropdownMenuItem
                        onClick={() => {
                          setActiveBooking(booking)
                          setIsCompleteOpen(true)
                        }}
                      >
                        <CheckCircle2 className='size-4 text-emerald-600' />
                        Akad Selesai (Closing)
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        variant='destructive'
                        onClick={() => {
                          setActiveBooking(booking)
                          setIsCancelOpen(true)
                        }}
                      >
                        <XCircle className='size-4' />
                        Batalkan Booking
                      </DropdownMenuItem>
                    </>
                  ) : (
                    <DropdownMenuItem disabled>
                      Transaksi sudah final
                    </DropdownMenuItem>
                  )}
                  </DropdownMenuGroup>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          )
        },
      },
    ],
    []
  )

  const table = useReactTable({
    data: filteredData,
    columns,
    state: {
      sorting,
    },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  })

  return (
    <div className='space-y-4'>
      <DataTable
        table={table}
        columns={columns}
        searchValue={globalFilter}
        onSearchChange={setGlobalFilter}
        searchPlaceholder='Cari kode, nama, unit...'
        emptyMessage='Tidak ada data booking.'
        toolbarEnd={
          <>
            <div className='w-full sm:w-44'>
              <Select
                value={statusFilter}
                onValueChange={(val) => setStatusFilter(val ?? 'ALL')}
              >
                <SelectTrigger>
                  <SelectValue placeholder='Semua Status' />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value='ALL'>Semua Status</SelectItem>
                  <SelectItem value='Active'>Active</SelectItem>
                  <SelectItem value='Completed'>Completed</SelectItem>
                  <SelectItem value='Cancelled'>Cancelled</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button
              onClick={() => {
                setActiveBooking(null)
                setIsFormOpen(true)
              }}
              className='w-full sm:w-auto'
            >
              <Plus className='size-4' />
              Buat Booking
            </Button>
          </>
        }
      />

      {/* Modals */}
      <BookingDialog
        open={isFormOpen}
        onOpenChange={setIsFormOpen}
        customers={customers}
        units={units}
      />

      <BookingCancelDialog
        open={isCancelOpen}
        onOpenChange={setIsCancelOpen}
        booking={activeBooking}
      />

      <BookingCompleteDialog
        open={isCompleteOpen}
        onOpenChange={setIsCompleteOpen}
        booking={activeBooking}
      />
    </div>
  )
}
