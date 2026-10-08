'use client'

import { useTransition } from 'react'
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { PropertyUnit } from '../types'
import { deletePropertyUnit } from '../actions'

interface UnitDeleteDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  unit: PropertyUnit | null
}

export function UnitDeleteDialog({
  open,
  onOpenChange,
  unit,
}: UnitDeleteDialogProps) {
  const [isPending, startTransition] = useTransition()

  const handleDelete = () => {
    if (!unit) return
    startTransition(async () => {
      await deletePropertyUnit(unit.id)
      onOpenChange(false)
    })
  }

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent className='sm:max-w-sm'>
        <AlertDialogHeader className='text-start'>
          <AlertDialogTitle>Hapus Unit Property</AlertDialogTitle>
          <AlertDialogDescription>
            Apakah Anda yakin ingin menghapus data unit kavling{' '}
            <span className='font-semibold text-foreground'>
              {unit?.nomor_unit} ({unit?.unit_code})
            </span>
            ? Tindakan ini tidak dapat dibatalkan.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isPending}>Batal</AlertDialogCancel>
          <Button
            type='button'
            variant='destructive'
            disabled={isPending}
            onClick={handleDelete}
          >
            {isPending ? 'Menghapus...' : 'Hapus'}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
