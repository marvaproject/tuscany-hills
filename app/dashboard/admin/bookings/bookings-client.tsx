'use client'

import { useState, useMemo } from 'react'
import {
  ColumnDef,
  flexRender,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  SortingState,
} from '@tanstack/react-table'
import {
  MoreHorizontal,
  Plus,
  Search,
  CheckCircle2,
  XCircle,
  Clock,
  Phone,
  Home,
  Calendar,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Booking, CustomerOption, UnitOption } from './types'
import { BookingDialog } from './components/booking-dialog'
import { BookingCancelDialog } from './components/booking-cancel-dialog'
import { BookingCompleteDialog } from './components/booking-complete-dialog'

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
  switch (status.toLowerCase()) {
    case 'active':
      return (
        <Badge
          variant='secondary'
          className='gap-1 bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300'
        >
          <Clock className='size-3' />
          Active
        </Badge>
      )
    case 'completed':
      return (
        <Badge
          variant='secondary'
          className='gap-1 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300'
        >
          <CheckCircle2 className='size-3' />
          Completed (Akad)
        </Badge>
      )
    case 'cancelled':
      return (
        <Badge
          variant='secondary'
          className='gap-1 bg-rose-50 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300'
        >
          <XCircle className='size-3' />
          Batal
        </Badge>
      )
    default:
      return <Badge variant='outline'>{status}</Badge>
  }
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
        header: 'Kode',
        cell: ({ row }) => (
          <span className='font-mono text-xs font-semibold text-muted-foreground'>
            {row.original.booking_code}
          </span>
        ),
      },
      {
        accessorKey: 'nama_customer',
        header: 'Customer',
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
        header: 'Unit Property',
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
        header: 'Tgl Booking',
        cell: ({ row }) => (
          <div className='flex items-center gap-1 text-xs text-muted-foreground'>
            <Calendar className='size-3' />
            {formatDate(row.original.tanggal_booking)}
          </div>
        ),
      },
      {
        accessorKey: 'nama_marketing',
        header: 'Sales PIC',
        cell: ({ row }) => (
          <span className='text-xs font-medium'>
            {row.original.nama_marketing || '-'}
          </span>
        ),
      },
      {
        accessorKey: 'status_booking',
        header: 'Status',
        cell: ({ row }) => getStatusBadge(row.original.status_booking),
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
      {/* Top action & filters */}
      <div className='flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between'>
        <div className='flex flex-1 flex-wrap items-center gap-2'>
          <div className='relative w-full sm:w-64'>
            <Search className='absolute inset-s-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground' />
            <Input
              placeholder='Cari kode, nama, unit...'
              value={globalFilter}
              onChange={(e) => setGlobalFilter(e.target.value)}
              className='ps-8'
            />
          </div>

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
      </div>

      {/* Table Container */}
      <div className='rounded-xl border bg-card shadow-xs overflow-hidden'>
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <TableHead key={header.id}>
                    {header.isPlaceholder
                      ? null
                      : flexRender(
                          header.column.columnDef.header,
                          header.getContext()
                        )}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows.length > 0 ? (
              table.getRowModel().rows.map((row) => (
                <TableRow key={row.id}>
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext()
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className='h-32 text-center text-muted-foreground'
                >
                  Tidak ada data booking.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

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
