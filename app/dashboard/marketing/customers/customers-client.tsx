'use client'

import Link from 'next/link'
import { useState, useMemo } from 'react'
import {
  MoreHorizontal,
  Plus,
  Pencil,
  Trash2,
  Phone,
  Mail,
  PhoneCall,
  CalendarPlus,
} from 'lucide-react'
import {
  ColumnDef,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  SortingState,
} from '@tanstack/react-table'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuGroup,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  DataTableColumnHeader,
  DATA_TABLE_HEADER_TEXT_CLASS,
} from '@/components/ui/data-table-column-header'
import { DataTable } from '@/components/ui/data-table'
import { getCustomerBadgeClasses } from '@/lib/colors'
import { CustomerDialog } from './components/customer-dialog'
import { CustomerDeleteDialog } from './components/customer-delete-dialog'

export interface CustomerRow {
  id: number
  customer_code: string
  nama_customer: string
  nomor_telepon: string
  email: string | null
  status_customer: string
  sumber_lead: string | null
  alamat: string | null
  marketing_name: string | null
  tanggal_lead_masuk: string | null
  last_follow_up: string | null
  total_follow_up: number
}

interface MarketingCustomersClientProps {
  initialCustomers: CustomerRow[]
  total?: number
  page?: number
  marketingId: number
}

function formatDate(value: string | null) {
  if (!value) return '-'
  return new Date(value).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

export function MarketingCustomersClient({
  initialCustomers,
  marketingId,
}: MarketingCustomersClientProps) {
  const [globalFilter, setGlobalFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('ALL')
  const [sorting, setSorting] = useState<SortingState>([])

  const [isFormOpen, setIsFormOpen] = useState(false)
  const [isDeleteOpen, setIsDeleteOpen] = useState(false)
  const [activeCustomer, setActiveCustomer] = useState<CustomerRow | null>(null)

  const filteredData = useMemo(() => {
    let result = initialCustomers
    if (statusFilter !== 'ALL') {
      result = result.filter((c) => c.status_customer === statusFilter)
    }
    if (globalFilter.trim()) {
      const q = globalFilter.toLowerCase()
      result = result.filter(
        (c) =>
          c.nama_customer.toLowerCase().includes(q) ||
          c.customer_code.toLowerCase().includes(q) ||
          c.nomor_telepon.includes(q) ||
          (c.marketing_name && c.marketing_name.toLowerCase().includes(q))
      )
    }
    return result
  }, [initialCustomers, statusFilter, globalFilter])

  const columns = useMemo<ColumnDef<CustomerRow>[]>(
    () => [
      {
        accessorKey: 'customer_code',
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title='Kode' />
        ),
        cell: ({ row }) => (
          <span className='font-mono text-xs font-semibold text-muted-foreground'>
            {row.original.customer_code}
          </span>
        ),
      },
      {
        accessorKey: 'nama_customer',
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title='Customer' />
        ),
        cell: ({ row }) => {
          const c = row.original
          return (
            <div className='flex flex-col gap-0.5'>
              <span className='font-medium text-foreground'>{c.nama_customer}</span>
              <div className='flex flex-wrap items-center gap-2 text-xs text-muted-foreground'>
                <span className='flex items-center gap-1'>
                  <Phone className='size-3 text-muted-foreground' />
                  {c.nomor_telepon}
                </span>
                {c.email && (
                  <span className='flex items-center gap-1'>
                    <Mail className='size-3 text-muted-foreground' />
                    {c.email}
                  </span>
                )}
              </div>
            </div>
          )
        },
      },
      {
        accessorKey: 'status_customer',
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title='Status' />
        ),
        cell: ({ row }) => {
          const classes = getCustomerBadgeClasses(row.original.status_customer)
          return (
            <div className='flex justify-start'>
              <Badge variant='secondary' className={classes}>
                {row.original.status_customer}
              </Badge>
            </div>
          )
        },
      },
      {
        accessorKey: 'sumber_lead',
        header: () => (
          <span className={DATA_TABLE_HEADER_TEXT_CLASS}>Sumber</span>
        ),
        cell: ({ row }) => (
          <span className='text-sm text-muted-foreground'>
            {row.original.sumber_lead || '-'}
          </span>
        ),
        enableSorting: false,
      },
      {
        accessorKey: 'tanggal_lead_masuk',
        header: () => (
          <span className={DATA_TABLE_HEADER_TEXT_CLASS}>Lead Masuk</span>
        ),
        cell: ({ row }) => (
          <span className='text-sm text-muted-foreground'>
            {formatDate(row.original.tanggal_lead_masuk)}
          </span>
        ),
        enableSorting: false,
      },
      {
        accessorKey: 'last_follow_up',
        header: () => (
          <span className={DATA_TABLE_HEADER_TEXT_CLASS}>
            Follow-up Terakhir
          </span>
        ),
        cell: ({ row }) => (
          <span className='text-sm text-muted-foreground'>
            {formatDate(row.original.last_follow_up)}
          </span>
        ),
        enableSorting: false,
      },
      {
        accessorKey: 'total_follow_up',
        header: () => (
          <span className={DATA_TABLE_HEADER_TEXT_CLASS}>Total Follow-up</span>
        ),
        cell: ({ row }) => (
          <span className='text-sm text-foreground'>
            {row.original.total_follow_up}
          </span>
        ),
        enableSorting: false,
      },
      {
        id: 'actions',
        header: '',
        cell: ({ row }) => {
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
                <DropdownMenuContent align='end' className='w-44'>
                  <DropdownMenuGroup>
                    <DropdownMenuLabel>Aksi</DropdownMenuLabel>
                    <DropdownMenuItem
                      render={
                        <Link
                          href={`/marketing/follow-ups?customer=${row.original.id}`}
                        />
                      }
                    >
                      <PhoneCall className='size-4' />
                      Tambah Follow-up
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      render={
                        <Link
                          href={`/marketing/bookings?customer=${row.original.id}`}
                        />
                      }
                    >
                      <CalendarPlus className='size-4' />
                      Buat Booking
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      onClick={() => {
                        setActiveCustomer(row.original)
                        setIsFormOpen(true)
                      }}
                    >
                      <Pencil className='size-4' />
                      Edit
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      variant='destructive'
                      onClick={() => {
                        setActiveCustomer(row.original)
                        setIsDeleteOpen(true)
                      }}
                    >
                      <Trash2 className='size-4' />
                      Hapus
                    </DropdownMenuItem>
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
        searchPlaceholder='Cari nama, kode, telepon...'
        emptyMessage='Tidak ada customer.'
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
                  <SelectItem value='New'>New</SelectItem>
                  <SelectItem value='Interested'>Interested</SelectItem>
                  <SelectItem value='Follow Up'>Follow Up</SelectItem>
                  <SelectItem value='Booking'>Booking</SelectItem>
                  <SelectItem value='Closed'>Closed</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button
              onClick={() => {
                setActiveCustomer(null)
                setIsFormOpen(true)
              }}
              className='w-full sm:w-auto'
            >
              <Plus className='size-4' />
              Tambah Customer
            </Button>
          </>
        }
      />

      <CustomerDialog
        open={isFormOpen}
        onOpenChange={setIsFormOpen}
        customer={activeCustomer}
        marketingId={marketingId}
      />
      <CustomerDeleteDialog
        open={isDeleteOpen}
        onOpenChange={setIsDeleteOpen}
        customer={activeCustomer}
        marketingId={marketingId}
      />
    </div>
  )
}
