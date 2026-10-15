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
  Pencil,
  Trash2,
  Phone,
  Mail,
  User,
  CheckCircle2,
  BookmarkCheck,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  DataTableColumnHeader,
  DATA_TABLE_HEADER_TEXT_CLASS,
} from '@/components/ui/data-table-column-header'
import { DataTable } from '@/components/ui/data-table'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuGroup,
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
        accessorKey: 'marketing_code',
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title='Kode' />
        ),
        cell: ({ row }) => (
          <span className='font-mono text-xs font-semibold text-muted-foreground'>
            {row.original.marketing_code}
          </span>
        ),
      },
      {
        accessorKey: 'nama_marketing',
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title='Nama Marketing' />
        ),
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
        header: () => (
          <span className={DATA_TABLE_HEADER_TEXT_CLASS}>Total Leads</span>
        ),
        cell: ({ row }) => (
          <div className='flex items-center gap-1.5'>
            <User className='size-3.5 text-muted-foreground' />
            <span className='text-sm font-semibold text-foreground'>{row.original.total_leads}</span>
          </div>
        ),
      },
      {
        accessorKey: 'total_booking',
        header: () => (
          <span className={DATA_TABLE_HEADER_TEXT_CLASS}>Booking</span>
        ),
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
        header: () => (
          <span className={DATA_TABLE_HEADER_TEXT_CLASS}>Closing</span>
        ),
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
                  <DropdownMenuGroup>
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
        searchPlaceholder='Cari marketing, email, telp...'
        emptyMessage='Tidak ada data marketing.'
        toolbarEnd={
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
        }
      />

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
