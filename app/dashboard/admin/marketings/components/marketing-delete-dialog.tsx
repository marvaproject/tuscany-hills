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
import { toast } from 'sonner'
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
  const [formError, setFormError] = useState<string | null>(null)

  const handleDelete = () => {
    if (!marketing) return
    startTransition(async () => {
      setFormError(null)
      const res = (await deleteMarketing(marketing.id)) as { success?: boolean; message?: string }
      if (!res?.success) {
        setFormError(res?.message ?? 'Terjadi kesalahan, coba lagi')
        return
      }
      onOpenChange(false)
      toast.success('Marketing berhasil dihapus')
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
            ? Customer yang sebelumnya ditangani marketing ini akan jadi belum ditugaskan.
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
