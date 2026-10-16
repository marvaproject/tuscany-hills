'use client'

import { useMemo, useState } from 'react'
import {
  ColumnDef,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  SortingState,
} from '@tanstack/react-table'
import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  DataTableColumnHeader,
  DATA_TABLE_HEADER_TEXT_CLASS,
} from '@/components/ui/data-table-column-header'
import { DataTable } from '@/components/ui/data-table'
import { getFollowUpStatusBadgeClasses } from '@/lib/colors'
import { FollowUpDialog } from './components/follow-up-dialog'

export interface FollowUpRow {
  id: number
  follow_up_code: string
  nama_customer: string
  tanggal_follow_up: string
  metode_follow_up: string
  catatan_follow_up: string | null
  status_minat: string | null
}

interface CustomerOption {
  id: number
  customer_code: string
  nama_customer: string
}

interface FollowUpsClientProps {
  initialFollowUps: FollowUpRow[]
  marketingId: number
  customers: CustomerOption[]
  defaultCustomerId?: number | null
}

function formatDate(dateStr: string) {
  if (!dateStr) return '-'
  return new Date(dateStr).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

export function FollowUpsClient({
  initialFollowUps,
  marketingId,
  customers,
  defaultCustomerId,
}: FollowUpsClientProps) {
  const [globalFilter, setGlobalFilter] = useState('')
  const [sorting, setSorting] = useState<SortingState>([
    { id: 'tanggal_follow_up', desc: true },
  ])
  const [isFormOpen, setIsFormOpen] = useState(!!defaultCustomerId)

  const filteredData = useMemo(() => {
    if (!globalFilter.trim()) return initialFollowUps
    const q = globalFilter.toLowerCase()
    return initialFollowUps.filter(
      (f) =>
        f.nama_customer.toLowerCase().includes(q) ||
        f.follow_up_code.toLowerCase().includes(q) ||
        f.metode_follow_up.toLowerCase().includes(q) ||
        (f.catatan_follow_up?.toLowerCase().includes(q) ?? false)
    )
  }, [initialFollowUps, globalFilter])

  const columns = useMemo<ColumnDef<FollowUpRow>[]>(
    () => [
      {
        accessorKey: 'tanggal_follow_up',
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title='Tanggal' />
        ),
        cell: ({ row }) => (
          <span className='text-sm text-muted-foreground'>
            {formatDate(row.original.tanggal_follow_up)}
          </span>
        ),
      },
      {
        accessorKey: 'nama_customer',
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title='Customer' />
        ),
        cell: ({ row }) => (
          <span className='font-medium text-foreground'>{row.original.nama_customer}</span>
        ),
      },
      {
        accessorKey: 'metode_follow_up',
        header: () => (
          <span className={DATA_TABLE_HEADER_TEXT_CLASS}>Metode</span>
        ),
        cell: ({ row }) => (
          <span className='text-sm text-muted-foreground'>{row.original.metode_follow_up}</span>
        ),
      },
      {
        accessorKey: 'catatan_follow_up',
        header: () => (
          <span className={DATA_TABLE_HEADER_TEXT_CLASS}>Catatan</span>
        ),
        cell: ({ row }) => (
          <span
            className='block max-w-[220px] truncate text-sm text-muted-foreground'
            title={row.original.catatan_follow_up || undefined}
          >
            {row.original.catatan_follow_up || '-'}
          </span>
        ),
      },
      {
        accessorKey: 'status_minat',
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title='Status Minat' />
        ),
        cell: ({ row }) => {
          const status = row.original.status_minat
          return (
            <div className='flex justify-start'>
              {status ? (
                <Badge variant='secondary' className={getFollowUpStatusBadgeClasses(status)}>
                  {status}
                </Badge>
              ) : (
                <span className='text-sm text-muted-foreground'>-</span>
              )}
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
    initialState: { pagination: { pageSize: 10 } },
  })

  return (
    <div className='space-y-4'>
      <DataTable
        table={table}
        columns={columns}
        searchValue={globalFilter}
        onSearchChange={setGlobalFilter}
        searchPlaceholder='Cari customer, metode, atau catatan...'
        emptyMessage='Belum ada riwayat follow-up.'
        toolbarEnd={
          <Button onClick={() => setIsFormOpen(true)} className='w-full sm:w-auto'>
            <Plus className='size-4' />
            Tambah Follow-up
          </Button>
        }
      />

      <FollowUpDialog
        open={isFormOpen}
        onOpenChange={setIsFormOpen}
        marketingId={marketingId}
        customers={customers}
        defaultCustomerId={defaultCustomerId}
      />
    </div>
  )
}
