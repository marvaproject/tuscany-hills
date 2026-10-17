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
import { Badge } from '@/components/ui/badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { getFollowUpStatusBadgeClasses } from '@/lib/colors'
import {
  DataTableColumnHeader,
  DATA_TABLE_HEADER_TEXT_CLASS,
} from '@/components/ui/data-table-column-header'
import { DataTable } from '@/components/ui/data-table'

export interface HistoryRow {
  id: number
  follow_up_code: string
  tanggal_follow_up: string
  customer_name: string
  marketing_name: string
  metode_follow_up: string
  status_minat: string | null
  catatan_follow_up: string | null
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

interface HistoryClientProps {
  initialFollowUps: HistoryRow[]
  marketings: Array<{ id: number; nama_marketing: string }>
}

export function HistoryClient({
  initialFollowUps,
  marketings,
}: HistoryClientProps) {
  const [globalFilter, setGlobalFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('ALL')
  const [marketingFilter, setMarketingFilter] = useState('ALL')
  const [sorting, setSorting] = useState<SortingState>([])

  const filteredData = useMemo(() => {
    let result = initialFollowUps
    if (statusFilter !== 'ALL') {
      result = result.filter(
        (f) => f.status_minat?.toLowerCase() === statusFilter.toLowerCase()
      )
    }
    if (marketingFilter !== 'ALL') {
      result = result.filter((f) => f.marketing_name === marketingFilter)
    }
    if (globalFilter.trim()) {
      const q = globalFilter.toLowerCase()
      result = result.filter(
        (f) =>
          f.follow_up_code.toLowerCase().includes(q) ||
          f.customer_name.toLowerCase().includes(q) ||
          f.marketing_name.toLowerCase().includes(q) ||
          f.metode_follow_up.toLowerCase().includes(q) ||
          (f.catatan_follow_up && f.catatan_follow_up.toLowerCase().includes(q))
      )
    }
    return result
  }, [initialFollowUps, statusFilter, marketingFilter, globalFilter])

  const columns = useMemo<ColumnDef<HistoryRow>[]>(
    () => [
      {
        accessorKey: 'follow_up_code',
        header: () => (
          <span className={DATA_TABLE_HEADER_TEXT_CLASS}>Kode</span>
        ),
        cell: ({ row }) => (
          <span className='font-mono text-xs'>{row.original.follow_up_code}</span>
        ),
      },
      {
        accessorKey: 'tanggal_follow_up',
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title='Tanggal' />
        ),
        cell: ({ row }) => (
          <span className='text-sm'>
            {formatDate(row.original.tanggal_follow_up)}
          </span>
        ),
      },
      {
        accessorKey: 'customer_name',
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title='Customer' />
        ),
        cell: ({ row }) => (
          <span className='text-sm'>{row.original.customer_name}</span>
        ),
      },
      {
        accessorKey: 'marketing_name',
        header: () => (
          <span className={DATA_TABLE_HEADER_TEXT_CLASS}>Marketing</span>
        ),
        cell: ({ row }) => (
          <span className='text-sm'>{row.original.marketing_name}</span>
        ),
      },
      {
        accessorKey: 'metode_follow_up',
        header: () => (
          <span className={DATA_TABLE_HEADER_TEXT_CLASS}>Metode</span>
        ),
        cell: ({ row }) => (
          <span className='text-sm'>{row.original.metode_follow_up}</span>
        ),
      },
      {
        accessorKey: 'status_minat',
        header: () => (
          <span className={DATA_TABLE_HEADER_TEXT_CLASS}>Status Minat</span>
        ),
        cell: ({ row }) => (
          <div className='flex justify-start'>
            {row.original.status_minat ? (
              <Badge
                variant='secondary'
                className={getFollowUpStatusBadgeClasses(row.original.status_minat)}
              >
                {row.original.status_minat}
              </Badge>
            ) : (
              <Badge variant='outline'>-</Badge>
            )}
          </div>
        ),
      },
      {
        accessorKey: 'catatan_follow_up',
        header: () => (
          <span className={DATA_TABLE_HEADER_TEXT_CLASS}>Catatan</span>
        ),
        cell: ({ row }) => (
          <span
            className='text-sm text-muted-foreground max-w-xs truncate block'
            title={row.original.catatan_follow_up ?? ''}
          >
            {row.original.catatan_follow_up || '-'}
          </span>
        ),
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
    manualPagination: false,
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
        searchPlaceholder='Cari kode, customer, catatan...'
        emptyMessage='Tidak ada follow-up yang cocok.'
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
                  <SelectItem value='Interested'>Interested</SelectItem>
                  <SelectItem value='Considering'>Considering</SelectItem>
                  <SelectItem value='Not Interested'>Not Interested</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className='w-full sm:w-44'>
              <Select
                value={marketingFilter}
                onValueChange={(val) => setMarketingFilter(val ?? 'ALL')}
              >
                <SelectTrigger>
                  <SelectValue placeholder='Semua Marketing' />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value='ALL'>Semua Marketing</SelectItem>
                  {marketings.map((m) => (
                    <SelectItem key={m.id} value={m.nama_marketing}>
                      {m.nama_marketing}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </>
        }
      />
    </div>
  )
}
