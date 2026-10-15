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
import { MoreHorizontal, Plus, Phone, Calendar } from 'lucide-react'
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
import { Booking, CustomerOption, UnitOption } from './types'
import { getBookingBadgeClasses } from '@/lib/colors'
import { BookingDialog } from './components/booking-dialog'
import { BookingCancelDialog } from './components/booking-cancel-dialog'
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

function formatDate(value: string | null) {
  if (!value) return '-'
  return new Date(value).toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

interface BookingsClientProps {
  initialBookings: Booking[]
  customers: CustomerOption[]
  units: UnitOption[]
  defaultCustomerId?: number | null
}

export function BookingsClient({
  initialBookings,
  customers,
  units,
  defaultCustomerId,
}: BookingsClientProps) {
  const [sorting, setSorting] = useState<SortingState>([
    { id: 'tanggal_booking', desc: true },
  ])
  const [globalFilter, setGlobalFilter] = useState('')
  const [createOpen, setCreateOpen] = useState(!!defaultCustomerId)
  const [cancelTarget, setCancelTarget] = useState<Booking | null>(null)

  const filteredData = useMemo(() => {
    if (!globalFilter) return initialBookings
    const q = globalFilter.toLowerCase()
    return initialBookings.filter(
      (b) =>
        b.booking_code.toLowerCase().includes(q) ||
        b.nama_customer?.toLowerCase().includes(q) ||
        b.nomor_unit?.toLowerCase().includes(q)
    )
  }, [initialBookings, globalFilter])

  const columns = useMemo<ColumnDef<Booking>[]>(
    () => [
      {
        accessorKey: 'booking_code',
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title='Kode Booking' />
        ),
        cell: ({ row }) => (
          <span className='font-mono text-xs font-semibold text-muted-foreground'>
            {row.original.booking_code}
          </span>
        ),
      },
      {
        accessorKey: 'nama_customer',
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title='Customer' />
        ),
        cell: ({ row }) => (
          <div className='flex flex-col gap-0.5'>
            <span className='font-medium text-foreground'>{row.original.nama_customer}</span>
            <span className='flex items-center gap-1 text-xs text-muted-foreground'>
              <Phone className='size-3' />
              {row.original.telepon_customer || '-'}
            </span>
          </div>
        ),
      },
      {
        accessorKey: 'nomor_unit',
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title='Unit' />
        ),
        cell: ({ row }) => (
          <div className='flex flex-col gap-0.5'>
            <span className='font-medium text-foreground'>{row.original.nomor_unit}</span>
            <span className='text-xs text-muted-foreground'>
              {row.original.tipe_unit} · {formatRupiah(row.original.harga_unit)}
            </span>
          </div>
        ),
      },
      {
        accessorKey: 'tanggal_booking',
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title='Tanggal Booking' />
        ),
        cell: ({ row }) => (
          <span className='flex items-center gap-1.5 text-sm text-muted-foreground'>
            <Calendar className='size-3.5' />
            {formatDate(row.original.tanggal_booking)}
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
            <Badge
              variant='secondary'
              className={getBookingBadgeClasses(row.original.status_booking)}
            >
              {row.original.status_booking}
            </Badge>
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
                    </Button>
                  }
                />
                <DropdownMenuContent align='end'>
                  <DropdownMenuGroup>
                    <DropdownMenuLabel>Aksi</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    {isActive ? (
                      <DropdownMenuItem
                        onClick={() => setCancelTarget(booking)}
                        variant='destructive'
                      >
                        Batalkan
                      </DropdownMenuItem>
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
    state: { sorting },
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
        searchPlaceholder='Cari kode booking, customer, atau unit...'
        emptyMessage='Belum ada booking.'
        toolbarEnd={
          <Button onClick={() => setCreateOpen(true)} className='w-full sm:w-auto'>
            <Plus className='size-4' />
            Buat Booking
          </Button>
        }
      />

      <BookingDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        customers={customers}
        units={units}
        defaultCustomerId={defaultCustomerId}
      />
      <BookingCancelDialog
        open={!!cancelTarget}
        onOpenChange={(open) => !open && setCancelTarget(null)}
        booking={cancelTarget}
      />
    </div>
  )
}
