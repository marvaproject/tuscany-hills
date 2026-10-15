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
  CheckCircle2,
  Clock,
  Ban,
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
import { PropertyUnit } from './types'
import { getUnitBadgeClasses } from '@/lib/colors'
import { UnitDialog } from './components/unit-dialog'
import { UnitDeleteDialog } from './components/unit-delete-dialog'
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

function getStatusBadge(status: string) {
  const key = status.toLowerCase()
  const classes = getUnitBadgeClasses(status)
  const labelMap: Record<string, string> = {
    available: 'Available',
    reserved: 'Reserved',
    sold: 'Sold',
  }
  const iconMap: Record<string, typeof CheckCircle2> = {
    available: CheckCircle2,
    reserved: Clock,
    sold: Ban,
  }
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

interface UnitsClientProps {
  initialUnits: PropertyUnit[]
}

export function UnitsClient({ initialUnits }: UnitsClientProps) {
  const [globalFilter, setGlobalFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('ALL')
  const [sorting, setSorting] = useState<SortingState>([])

  const [isFormOpen, setIsFormOpen] = useState(false)
  const [isDeleteOpen, setIsDeleteOpen] = useState(false)
  const [activeUnit, setActiveUnit] = useState<PropertyUnit | null>(null)

  const filteredData = useMemo(() => {
    let result = initialUnits
    if (statusFilter !== 'ALL') {
      result = result.filter(
        (u) => u.status_unit.toLowerCase() === statusFilter.toLowerCase()
      )
    }
    if (globalFilter.trim()) {
      const q = globalFilter.toLowerCase()
      result = result.filter(
        (u) =>
          u.nomor_unit.toLowerCase().includes(q) ||
          u.unit_code.toLowerCase().includes(q) ||
          u.tipe_unit.toLowerCase().includes(q) ||
          (u.deskripsi && u.deskripsi.toLowerCase().includes(q))
      )
    }
    return result
  }, [initialUnits, statusFilter, globalFilter])

  const columns = useMemo<ColumnDef<PropertyUnit>[]>(
    () => [

      {
        accessorKey: 'unit_code',
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title='Kode' />
        ),
        cell: ({ row }) => (
          <span className='font-mono text-xs font-semibold text-muted-foreground'>
            {row.original.unit_code}
          </span>
        ),
      },
      {
        accessorKey: 'nomor_unit',
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title='No. Unit' />
        ),
        cell: ({ row }) => (
          <div className='flex items-center gap-2'>
            <div className='flex h-7 min-w-[2.5rem] items-center justify-center rounded-md bg-muted px-2 text-foreground font-semibold text-xs'>
              {row.original.nomor_unit}
            </div>
            <div className='flex flex-col'>
              <span className='text-sm text-muted-foreground'>
                {row.original.tipe_unit}
              </span>
            </div>
          </div>
        ),
      },
      {
        accessorKey: 'luas_tanah',
        header: () => (
          <span className={DATA_TABLE_HEADER_TEXT_CLASS}>LT / LB</span>
        ),
        cell: ({ row }) => (
          <span className='text-sm text-foreground'>
            {row.original.luas_tanah} m² / {row.original.luas_bangunan} m²
          </span>
        ),
      },
      {
        accessorKey: 'harga_unit',
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title='Harga' />
        ),
        cell: ({ row }) => (
          <span className='text-sm font-semibold text-foreground'>
            {formatRupiah(row.original.harga_unit)}
          </span>
        ),
      },
      {
        accessorKey: 'status_unit',
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title='Status' />
        ),
        cell: ({ row }) => (
          <div className='flex justify-start'>
            {getStatusBadge(row.original.status_unit)}
          </div>
        ),
      },
      {
        accessorKey: 'deskripsi',
        header: () => (
          <span className={DATA_TABLE_HEADER_TEXT_CLASS}>Keterangan</span>
        ),
        cell: ({ row }) => (
          <span className='text-sm text-muted-foreground line-clamp-1 max-w-44'>
            {row.original.deskripsi || '-'}
          </span>
        ),
      },
      {
        id: 'actions',
        header: '',
        cell: ({ row }) => {
          const unit = row.original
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
                      setActiveUnit(unit)
                      setIsFormOpen(true)
                    }}
                  >
                    <Pencil className='size-4' />
                    Edit Unit
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    variant='destructive'
                    onClick={() => {
                      setActiveUnit(unit)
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

  // Quick stat counters
  const totalAvailable = initialUnits.filter(
    (u) => u.status_unit.toLowerCase() === 'available'
  ).length
  const totalReserved = initialUnits.filter(
    (u) => u.status_unit.toLowerCase() === 'reserved'
  ).length
  const totalSold = initialUnits.filter(
    (u) => u.status_unit.toLowerCase() === 'sold'
  ).length

  return (
    <div className='space-y-4'>
      {/* Top summary cards */}
      <div className='grid grid-cols-2 gap-3 sm:grid-cols-4'>
        <div className='rounded-xl border bg-card p-3 shadow-xs'>
          <p className='text-xs text-muted-foreground'>Total Unit</p>
          <p className='text-xl font-bold tracking-tight mt-0.5'>{initialUnits.length}</p>
        </div>
        <div className='rounded-xl border bg-card p-3 shadow-xs'>
          <p className='text-xs text-emerald-600 font-medium'>Available</p>
          <p className='text-xl font-bold tracking-tight text-emerald-600 mt-0.5'>{totalAvailable}</p>
        </div>
        <div className='rounded-xl border bg-card p-3 shadow-xs'>
          <p className='text-xs text-amber-600 font-medium'>Reserved</p>
          <p className='text-xl font-bold tracking-tight text-amber-600 mt-0.5'>{totalReserved}</p>
        </div>
        <div className='rounded-xl border bg-card p-3 shadow-xs'>
          <p className='text-xs text-rose-600 font-medium'>Sold</p>
          <p className='text-xl font-bold tracking-tight text-rose-600 mt-0.5'>{totalSold}</p>
        </div>
      </div>

      <DataTable
        table={table}
        columns={columns}
        searchValue={globalFilter}
        onSearchChange={setGlobalFilter}
        searchPlaceholder='Cari nomor unit, tipe...'
        emptyMessage='Tidak ada data unit yang sesuai.'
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
                  <SelectItem value='available'>Available</SelectItem>
                  <SelectItem value='reserved'>Reserved</SelectItem>
                  <SelectItem value='sold'>Sold</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button
              onClick={() => {
                setActiveUnit(null)
                setIsFormOpen(true)
              }}
              className='w-full sm:w-auto'
            >
              <Plus className='size-4' />
              Tambah Unit
            </Button>
          </>
        }
      />

      {/* Modals */}
      <UnitDialog
        open={isFormOpen}
        onOpenChange={setIsFormOpen}
        unit={activeUnit}
      />

      <UnitDeleteDialog
        open={isDeleteOpen}
        onOpenChange={setIsDeleteOpen}
        unit={activeUnit}
      />
    </div>
  )
}
