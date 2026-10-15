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
  UserCheck,
  Pencil,
  Trash2,
  Phone,
  Mail,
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
import { Customer, MarketingOption } from './types'
import { getCustomerBadgeClasses } from '@/lib/colors'
import { CustomerDialog } from './components/customer-dialog'
import { CustomerDeleteDialog } from './components/customer-delete-dialog'
import { CustomerAssignDialog } from './components/customer-assign-dialog'
import {
  DataTableColumnHeader,
  DATA_TABLE_HEADER_TEXT_CLASS,
} from '@/components/ui/data-table-column-header'
import { DataTable } from '@/components/ui/data-table'

function getStatusBadge(status: string) {
  const classes = getCustomerBadgeClasses(status)
  if (classes) {
    return <Badge variant='secondary' className={classes}>{status}</Badge>
  }
  return <Badge variant='outline'>{status}</Badge>
}

interface CustomersClientProps {
  initialCustomers: Customer[]
  marketings: MarketingOption[]
}

export function CustomersClient({
  initialCustomers,
  marketings,
}: CustomersClientProps) {
  const [globalFilter, setGlobalFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('ALL')
  const [sorting, setSorting] = useState<SortingState>([])

  // Modal dialog states
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [isDeleteOpen, setIsDeleteOpen] = useState(false)
  const [isAssignOpen, setIsAssignOpen] = useState(false)
  const [activeCustomer, setActiveCustomer] = useState<Customer | null>(null)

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
          (c.nama_marketing && c.nama_marketing.toLowerCase().includes(q))
      )
    }
    return result
  }, [initialCustomers, statusFilter, globalFilter])

  const columns = useMemo<ColumnDef<Customer>[]>(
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
        accessorKey: 'sumber_lead',
        header: () => (
          <span className={DATA_TABLE_HEADER_TEXT_CLASS}>Sumber</span>
        ),
        cell: ({ row }) => (
          <span className='text-sm text-muted-foreground'>
            {row.original.sumber_lead || '-'}
          </span>
        ),
      },
      {
        accessorKey: 'status_customer',
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title='Status' />
        ),
        cell: ({ row }) => (
          <div className='flex justify-start'>
            {getStatusBadge(row.original.status_customer)}
          </div>
        ),
      },
      {
        accessorKey: 'nama_marketing',
        header: () => (
          <span className={DATA_TABLE_HEADER_TEXT_CLASS}>Marketing PIC</span>
        ),
        cell: ({ row }) => {
          const pic = row.original.nama_marketing
          return pic ? (
            <span className='text-sm text-foreground'>{pic}</span>
          ) : (
            <span className='text-sm italic text-muted-foreground'>
              Belum ditugaskan
            </span>
          )
        },
      },
      {
        id: 'actions',
        header: '',
        cell: ({ row }) => {
          const customer = row.original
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
                  <DropdownMenuLabel>Aksi</DropdownMenuLabel>
                  <DropdownMenuItem
                    onClick={() => {
                      setActiveCustomer(customer)
                      setIsAssignOpen(true)
                    }}
                  >
                    <UserCheck className='size-4' />
                    Assign PIC
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => {
                      setActiveCustomer(customer)
                      setIsFormOpen(true)
                    }}
                  >
                    <Pencil className='size-4' />
                    Edit Data
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    variant='destructive'
                    onClick={() => {
                      setActiveCustomer(customer)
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
        searchPlaceholder='Cari customer, kode, telp...'
        emptyMessage='Tidak ada data customer yang sesuai.'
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

      {/* Modals */}
      <CustomerDialog
        open={isFormOpen}
        onOpenChange={setIsFormOpen}
        customer={activeCustomer}
        marketings={marketings}
      />

      <CustomerDeleteDialog
        open={isDeleteOpen}
        onOpenChange={setIsDeleteOpen}
        customer={activeCustomer}
      />

      <CustomerAssignDialog
        open={isAssignOpen}
        onOpenChange={setIsAssignOpen}
        customer={activeCustomer}
        marketings={marketings}
      />
    </div>
  )
}
