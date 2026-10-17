'use client'

import { useState, useTransition } from 'react'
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
  const [formError, setFormError] = useState<string | null>(null)

  const handleDelete = () => {
    if (!unit) return
    startTransition(async () => {
      setFormError(null)
      const res = (await deletePropertyUnit(unit.id)) as { success?: boolean; message?: string }
      if (!res?.success) {
        setFormError(res?.message ?? 'Terjadi kesalahan, coba lagi')
        return
      }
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
        {formError && (
          <p role='alert' className='text-sm text-destructive'>{formError}</p>
        )}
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
