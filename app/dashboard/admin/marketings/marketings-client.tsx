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
  Pencil,
  Trash2,
  Phone,
  Mail,
  User,
  CheckCircle2,
  BookmarkCheck,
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
import { Marketing } from './types'
import { MarketingDialog } from './components/marketing-dialog'
import { MarketingDeleteDialog } from './components/marketing-delete-dialog'

interface MarketingsClientProps {
  initialMarketings: Marketing[]
}

export function MarketingsClient({ initialMarketings }: MarketingsClientProps) {
  const [globalFilter, setGlobalFilter] = useState('')
  const [sorting, setSorting] = useState<SortingState>([])

  const [isFormOpen, setIsFormOpen] = useState(false)
  const [isDeleteOpen, setIsDeleteOpen] = useState(false)
  const [activeMarketing, setActiveMarketing] = useState<Marketing | null>(null)

  const filteredData = useMemo(() => {
    if (!globalFilter.trim()) return initialMarketings
    const q = globalFilter.toLowerCase()
    return initialMarketings.filter(
      (m) =>
        m.nama_marketing.toLowerCase().includes(q) ||
        m.marketing_code.toLowerCase().includes(q) ||
        m.email.toLowerCase().includes(q) ||
        m.nomor_telepon.includes(q)
    )
  }, [initialMarketings, globalFilter])

  const columns = useMemo<ColumnDef<Marketing>[]>(
    () => [
      {
        accessorKey: 'assignment_order',
        header: 'Urutan',
        cell: ({ row }) => (
          <Badge variant='outline' className='font-mono text-xs'>
            #{row.original.assignment_order}
          </Badge>
        ),
      },
      {
        accessorKey: 'marketing_code',
        header: 'Kode',
        cell: ({ row }) => (
          <span className='font-mono text-xs font-semibold text-muted-foreground'>
            {row.original.marketing_code}
          </span>
        ),
      },
      {
        accessorKey: 'nama_marketing',
        header: 'Nama Marketing',
        cell: ({ row }) => {
          const m = row.original
          return (
            <div className='flex flex-col gap-0.5'>
              <span className='font-medium text-foreground'>{m.nama_marketing}</span>
              <div className='flex flex-wrap items-center gap-2 text-xs text-muted-foreground'>
                <span className='flex items-center gap-1'>
                  <Phone className='size-3 text-muted-foreground' />
                  {m.nomor_telepon}
                </span>
                <span className='flex items-center gap-1'>
                  <Mail className='size-3 text-muted-foreground' />
                  {m.email}
                </span>
              </div>
            </div>
          )
        },
      },
      {
        accessorKey: 'total_leads',
        header: 'Total Leads',
        cell: ({ row }) => (
          <div className='flex items-center gap-1.5'>
            <User className='size-3.5 text-muted-foreground' />
            <span className='text-sm font-semibold'>{row.original.total_leads}</span>
          </div>
        ),
      },
      {
        accessorKey: 'total_booking',
        header: 'Booking',
        cell: ({ row }) => (
          <div className='flex items-center gap-1.5'>
            <BookmarkCheck className='size-3.5 text-emerald-600' />
            <span className='text-sm font-semibold text-emerald-700 dark:text-emerald-400'>
              {row.original.total_booking}
            </span>
          </div>
        ),
      },
      {
        accessorKey: 'total_closed',
        header: 'Closing',
        cell: ({ row }) => (
          <div className='flex items-center gap-1.5'>
            <CheckCircle2 className='size-3.5 text-blue-600' />
            <span className='text-sm font-semibold text-blue-700 dark:text-blue-400'>
              {row.original.total_closed}
            </span>
          </div>
        ),
      },
      {
        id: 'actions',
        header: '',
        cell: ({ row }) => {
          const marketing = row.original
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
                <DropdownMenuContent align='end' className='w-40'>
                  <DropdownMenuLabel>Aksi</DropdownMenuLabel>
                  <DropdownMenuItem
                    onClick={() => {
                      setActiveMarketing(marketing)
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
                      setActiveMarketing(marketing)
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
      {/* Top action & search */}
      <div className='flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between'>
        <div className='relative w-full sm:w-72'>
          <Search className='absolute inset-s-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground' />
          <Input
            placeholder='Cari marketing, email, telp...'
            value={globalFilter}
            onChange={(e) => setGlobalFilter(e.target.value)}
            className='ps-8'
          />
        </div>

        <Button
          onClick={() => {
            setActiveMarketing(null)
            setIsFormOpen(true)
          }}
          className='w-full sm:w-auto'
        >
          <Plus className='size-4' />
          Tambah Marketing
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
                  Tidak ada data marketing.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* Modals */}
      <MarketingDialog
        open={isFormOpen}
        onOpenChange={setIsFormOpen}
        marketing={activeMarketing}
      />

      <MarketingDeleteDialog
        open={isDeleteOpen}
        onOpenChange={setIsDeleteOpen}
        marketing={activeMarketing}
      />
    </div>
  )
}
