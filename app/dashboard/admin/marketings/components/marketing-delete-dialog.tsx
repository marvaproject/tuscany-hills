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
import { Marketing } from '../types'
import { deleteMarketing } from '../actions'

interface MarketingDeleteDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  marketing: Marketing | null
}

export function MarketingDeleteDialog({
  open,
  onOpenChange,
  marketing,
}: MarketingDeleteDialogProps) {
  const [isPending, startTransition] = useTransition()

  const handleDelete = () => {
    if (!marketing) return
    startTransition(async () => {
      await deleteMarketing(marketing.id)
      onOpenChange(false)
    })
  }

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent className='sm:max-w-sm'>
        <AlertDialogHeader className='text-start'>
          <AlertDialogTitle>Hapus Marketing</AlertDialogTitle>
          <AlertDialogDescription>
            Apakah Anda yakin ingin menghapus data marketing{' '}
            <span className='font-semibold text-foreground'>
              {marketing?.nama_marketing}
            </span>
            ? Lead yang sebelumnya ditugaskan ke marketing ini akan diubah status PIC-nya menjadi belum ditugaskan.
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
