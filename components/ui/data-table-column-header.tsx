'use client'

import { Column } from '@tanstack/react-table'
import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react'
import { cn } from 'cn'

interface DataTableColumnHeaderProps<TData, TValue>
  extends React.HTMLAttributes<HTMLButtonElement> {
  column: Column<TData, TValue>
  title: string
}

export const DATA_TABLE_HEADER_TEXT_CLASS =
  'text-xs font-semibold uppercase tracking-wider text-muted-foreground'
const HEADER_TEXT_CLASS = DATA_TABLE_HEADER_TEXT_CLASS

export function DataTableColumnHeader<TData, TValue>({
  column,
  title,
  className,
}: DataTableColumnHeaderProps<TData, TValue>) {
  if (!column.getCanSort()) {
    return <span className={cn(HEADER_TEXT_CLASS, className)}>{title}</span>
  }

  const sorted = column.getIsSorted()

  return (
    <button
      type='button'
      onClick={() => column.toggleSorting(sorted === 'asc')}
      className={cn(
        HEADER_TEXT_CLASS,
        'inline-flex items-center gap-1 text-left hover:text-foreground transition-colors',
        className
      )}
    >
      {title}
      {sorted === 'asc' ? (
        <ArrowUp className='size-3.5' />
      ) : sorted === 'desc' ? (
        <ArrowDown className='size-3.5' />
      ) : (
        <ArrowUpDown className='size-3.5 opacity-40' />
      )}
    </button>
  )
}
