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
import { Booking } from '../types'
import { completeBooking } from '../actions'

interface BookingCompleteDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  booking: Booking | null
}

export function BookingCompleteDialog({
  open,
  onOpenChange,
  booking,
}: BookingCompleteDialogProps) {
  const [isPending, startTransition] = useTransition()

  const handleComplete = () => {
    if (!booking) return
    startTransition(async () => {
      await completeBooking(booking.id, booking.unit_id, booking.customer_id)
      onOpenChange(false)
    })
  }

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent className='sm:max-w-md'>
        <AlertDialogHeader className='text-start'>
          <AlertDialogTitle>Konfirmasi Closing / Akad Selesai</AlertDialogTitle>
          <AlertDialogDescription>
            Selesaikan transaksi booking{' '}
            <span className='font-semibold text-foreground'>
              {booking?.booking_code} (Unit {booking?.nomor_unit})
            </span>
            . Unit akan ditandai <span className='font-semibold text-rose-600'>Sold</span> dan nasabah menjadi{' '}
            <span className='font-semibold text-foreground'>Closed</span>.
          </AlertDialogDescription>
        </AlertDialogHeader>

        <AlertDialogFooter>
          <AlertDialogCancel disabled={isPending}>Batal</AlertDialogCancel>
          <Button
            type='button'
            className='bg-emerald-600 hover:bg-emerald-700 text-white'
            disabled={isPending}
            onClick={handleComplete}
          >
            {isPending ? 'Memproses...' : 'Selesaikan Transaksi (Closing)'}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
