'use client'

import { useState, useMemo } from 'react'
import {
  ColumnDef,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  SortingState,
} from '@tanstack/react-table'
import {
  MoreHorizontal,
  Plus,
  Search,
  UserCheck,
  Pencil,
  Trash2,
  Phone,
  Mail,
  MapPin,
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
import { Customer, MarketingOption } from './types'
import { CustomerDialog } from './components/customer-dialog'
import { CustomerDeleteDialog } from './components/customer-delete-dialog'
import { CustomerAssignDialog } from './components/customer-assign-dialog'

function getStatusBadge(status: string) {
  switch (status) {
    case 'New':
      return <Badge variant='secondary' className='bg-blue-50 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300'>New</Badge>
    case 'Interested':
      return <Badge variant='secondary' className='bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300'>Interested</Badge>
    case 'Follow Up':
      return <Badge variant='secondary' className='bg-purple-50 text-purple-700 dark:bg-purple-950/50 dark:text-purple-300'>Follow Up</Badge>
    case 'Booking':
      return <Badge variant='secondary' className='bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300'>Booking</Badge>
    case 'Closed':
      return <Badge variant='outline' className='text-muted-foreground'>Closed</Badge>
    default:
      return <Badge variant='outline'>{status}</Badge>
  }
}

interface CustomersClientProps {
  initialCustomers: Customer[]
  marketings: MarketingOption[]
}

export function CustomersClient({
  initialCustomers,
  marketings,
}: CustomersClientProps) {
  const [data] = useState<Customer[]>(initialCustomers)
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
        header: 'Kode',
        cell: ({ row }) => (
          <span className='font-mono text-xs font-semibold text-muted-foreground'>
            {row.original.customer_code}
          </span>
        ),
      },
      {
        accessorKey: 'nama_customer',
        header: 'Customer',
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
        header: 'Sumber',
        cell: ({ row }) => (
          <span className='text-xs text-muted-foreground'>
            {row.original.sumber_lead || '-'}
          </span>
        ),
      },
      {
        accessorKey: 'status_customer',
        header: 'Status',
        cell: ({ row }) => getStatusBadge(row.original.status_customer),
      },
      {
        accessorKey: 'nama_marketing',
        header: 'Marketing PIC',
        cell: ({ row }) => {
          const pic = row.original.nama_marketing
          return pic ? (
            <span className='text-sm font-medium text-foreground'>{pic}</span>
          ) : (
            <span className='text-xs italic text-muted-foreground'>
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
              placeholder='Cari customer, kode, telp...'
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
                <SelectItem value='New'>New</SelectItem>
                <SelectItem value='Interested'>Interested</SelectItem>
                <SelectItem value='Follow Up'>Follow Up</SelectItem>
                <SelectItem value='Booking'>Booking</SelectItem>
                <SelectItem value='Closed'>Closed</SelectItem>
              </SelectContent>
            </Select>
          </div>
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
                  Tidak ada data customer yang sesuai.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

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
