'use client'

import * as React from 'react'
import { ColumnDef, Table as TanstackTable, flexRender } from '@tanstack/react-table'
import { Search } from 'lucide-react'
import { cn } from 'cn'
import { Input } from '@/components/ui/input'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { DataTablePagination } from '@/components/ui/data-table-pagination'

interface DataTableProps<TData, TValue> {
  table: TanstackTable<TData>
  columns: ColumnDef<TData, TValue>[]
  /** Controlled search input value. Omit to hide the search field entirely. */
  searchValue?: string
  onSearchChange?: (value: string) => void
  searchPlaceholder?: string
  /** Extra toolbar content rendered after the search input (filters, "Tambah" button, etc). */
  toolbarEnd?: React.ReactNode
  /** Message shown when there are no rows to display. */
  emptyMessage?: string
  /** Max height for the scroll area; header stays sticky within it. */
  className?: string
}

export function DataTable<TData, TValue>({
  table,
  columns,
  searchValue,
  onSearchChange,
  searchPlaceholder = 'Cari...',
  toolbarEnd,
  emptyMessage = 'Tidak ada data.',
  className,
}: DataTableProps<TData, TValue>) {
  const hasSearch = searchValue !== undefined && onSearchChange !== undefined
  const rows = table.getRowModel().rows

  const scrollRef = React.useRef<HTMLDivElement>(null)
  const [colWidths, setColWidths] = React.useState<number[]>([])
  const hasMeasured = React.useRef(false)

  // Lock each column's width from its first real render so filtering/search
  // (which changes cell content, not column count) can't reflow the table.
  React.useLayoutEffect(() => {
    if (hasMeasured.current || rows.length === 0) return
    const headerRow = scrollRef.current?.querySelector('thead tr')
    if (!headerRow) return
    const widths = Array.from(headerRow.children).map(
      (cell) => (cell as HTMLElement).getBoundingClientRect().width
    )
    setColWidths(widths)
    hasMeasured.current = true
  }, [rows.length])

  return (
    <div className='space-y-4'>
      {(hasSearch || toolbarEnd) && (
        <div className='flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between'>
          <div className='flex flex-1 flex-wrap items-center gap-2'>
            {hasSearch && (
              <div className='relative w-full sm:w-64'>
                <Search className='absolute inset-s-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground' />
                <Input
                  placeholder={searchPlaceholder}
                  value={searchValue}
                  onChange={(e) => onSearchChange(e.target.value)}
                  className='ps-8'
                />
              </div>
            )}
          </div>
          {toolbarEnd && (
            <div className='flex flex-wrap items-center gap-2'>{toolbarEnd}</div>
          )}
        </div>
      )}

      <div
        className={cn(
          'flex flex-col rounded-xl border bg-card shadow-xs overflow-hidden',
          className
        )}
      >
        <div ref={scrollRef} className='min-h-0 flex-1 max-h-[calc(100svh-20rem)] overflow-auto'>
          <Table>
            <TableHeader className='sticky top-0 z-10'>
              {table.getHeaderGroups().map((headerGroup) => (
                <TableRow key={headerGroup.id} className='bg-card hover:bg-transparent'>
                  {headerGroup.headers.map((header, index) => (
                    <TableHead
                      key={header.id}
                      className='bg-card'
                      style={colWidths[index] ? { minWidth: colWidths[index] } : undefined}
                    >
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
              {rows.length > 0 ? (
                rows.map((row) => (
                  <TableRow key={row.id}>
                    {row.getVisibleCells().map((cell, index) => (
                      <TableCell
                        key={cell.id}
                        style={colWidths[index] ? { minWidth: colWidths[index] } : undefined}
                      >
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              ) : (
                <TableRow className='hover:bg-transparent'>
                  <TableCell
                    colSpan={columns.length}
                    className='h-32 text-center text-sm text-muted-foreground'
                  >
                    {emptyMessage}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
        <DataTablePagination table={table} />
      </div>
    </div>
  )
}
