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
import { CustomerRow } from '../customers-client'
import { deleteMarketingCustomer } from '../actions'

interface CustomerDeleteDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  customer: CustomerRow | null
  marketingId: number
}

export function CustomerDeleteDialog({
  open,
  onOpenChange,
  customer,
  marketingId,
}: CustomerDeleteDialogProps) {
  const [isPending, startTransition] = useTransition()

  const handleDelete = () => {
    if (!customer) return
    startTransition(async () => {
      await deleteMarketingCustomer(customer.id, marketingId)
      onOpenChange(false)
    })
  }

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent className='sm:max-w-sm'>
        <AlertDialogHeader className='text-start'>
          <AlertDialogTitle>Hapus Customer</AlertDialogTitle>
          <AlertDialogDescription>
            Apakah Anda yakin ingin menghapus data customer{' '}
            <span className='font-semibold text-foreground'>
              {customer?.nama_customer}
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
            Hapus
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
