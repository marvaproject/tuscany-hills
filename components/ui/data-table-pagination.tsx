'use client'

import { Table } from '@tanstack/react-table'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface DataTablePaginationProps<TData> {
  table: Table<TData>
}

export function DataTablePagination<TData>({
  table,
}: DataTablePaginationProps<TData>) {
  const pageIndex = table.getState().pagination.pageIndex
  const pageCount = table.getPageCount()
  const totalRows = table.getFilteredRowModel().rows.length

  if (totalRows === 0) return null

  return (
    <div className='flex items-center justify-between gap-4 border-t px-2 py-3'>
      <p className='text-xs text-muted-foreground'>
        Halaman {pageIndex + 1} dari {Math.max(1, pageCount)} · {totalRows} baris
      </p>
      <div className='flex items-center gap-2'>
        <Button
          variant='outline'
          size='sm'
          className='h-8 gap-1 px-2.5 text-xs'
          onClick={() => table.previousPage()}
          disabled={!table.getCanPreviousPage()}
        >
          <ChevronLeft className='size-3.5' />
          Sebelumnya
        </Button>
        <Button
          variant='outline'
          size='sm'
          className='h-8 gap-1 px-2.5 text-xs'
          onClick={() => table.nextPage()}
          disabled={!table.getCanNextPage()}
        >
          Selanjutnya
          <ChevronRight className='size-3.5' />
        </Button>
      </div>
    </div>
  )
}
