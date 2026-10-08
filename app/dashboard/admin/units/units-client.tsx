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
  Home,
  CheckCircle2,
  Clock,
  Ban,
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
import { PropertyUnit } from './types'
import { UnitDialog } from './components/unit-dialog'
import { UnitDeleteDialog } from './components/unit-delete-dialog'

function formatRupiah(amount: number) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount)
}

function getStatusBadge(status: string) {
  switch (status.toLowerCase()) {
    case 'available':
      return (
        <Badge
          variant='secondary'
          className='gap-1 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300'
        >
          <CheckCircle2 className='size-3' />
          Available
        </Badge>
      )
    case 'reserved':
      return (
        <Badge
          variant='secondary'
          className='gap-1 bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300'
        >
          <Clock className='size-3' />
          Reserved
        </Badge>
      )
    case 'sold':
      return (
        <Badge
          variant='secondary'
          className='gap-1 bg-rose-50 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300'
        >
          <Ban className='size-3' />
          Sold
        </Badge>
      )
    default:
      return <Badge variant='outline'>{status}</Badge>
  }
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
        header: 'Kode',
        cell: ({ row }) => (
          <span className='font-mono text-xs font-semibold text-muted-foreground'>
            {row.original.unit_code}
          </span>
        ),
      },
      {
        accessorKey: 'nomor_unit',
        header: 'No. Unit',
        cell: ({ row }) => (
          <div className='flex items-center gap-2'>
            <div className='flex size-7 items-center justify-center rounded-md bg-muted text-foreground font-semibold text-xs'>
              {row.original.nomor_unit}
            </div>
            <div className='flex flex-col'>
              <span className='text-xs font-medium text-muted-foreground'>
                {row.original.tipe_unit}
              </span>
            </div>
          </div>
        ),
      },
      {
        accessorKey: 'luas_tanah',
        header: 'LT / LB',
        cell: ({ row }) => (
          <span className='text-xs font-medium'>
            {row.original.luas_tanah} m² / {row.original.luas_bangunan} m²
          </span>
        ),
      },
      {
        accessorKey: 'harga_unit',
        header: 'Harga',
        cell: ({ row }) => (
          <span className='text-sm font-semibold text-foreground'>
            {formatRupiah(row.original.harga_unit)}
          </span>
        ),
      },
      {
        accessorKey: 'status_unit',
        header: 'Status',
        cell: ({ row }) => getStatusBadge(row.original.status_unit),
      },
      {
        accessorKey: 'deskripsi',
        header: 'Keterangan',
        cell: ({ row }) => (
          <span className='text-xs text-muted-foreground line-clamp-1 max-w-44'>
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

      {/* Top action & filters */}
      <div className='flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between'>
        <div className='flex flex-1 flex-wrap items-center gap-2'>
          <div className='relative w-full sm:w-64'>
            <Search className='absolute inset-s-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground' />
            <Input
              placeholder='Cari nomor unit, tipe...'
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
                <SelectItem value='available'>Available</SelectItem>
                <SelectItem value='reserved'>Reserved</SelectItem>
                <SelectItem value='sold'>Sold</SelectItem>
              </SelectContent>
            </Select>
          </div>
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
                  Tidak ada data unit yang sesuai.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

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
