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
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Booking } from '../types'
import { cancelMarketingBooking } from '../actions'

interface BookingCancelDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  booking: Booking | null
}

export function BookingCancelDialog({
  open,
  onOpenChange,
  booking,
}: BookingCancelDialogProps) {
  const [isPending, startTransition] = useTransition()
  const [alasan, setAlasan] = useState('')
  const [formError, setFormError] = useState<string | null>(null)

  const handleCancel = () => {
    if (!booking) return
    startTransition(async () => {
      setFormError(null)
      const res = (await cancelMarketingBooking(booking.id, alasan || 'Pembatalan oleh customer')) as { success?: boolean; message?: string }
      if (!res?.success) {
        setFormError(res?.message ?? 'Terjadi kesalahan, coba lagi')
        return
      }
      onOpenChange(false)
    })
  }

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent className='sm:max-w-md'>
        <AlertDialogHeader className='text-start'>
          <AlertDialogTitle>Batalkan Booking Unit</AlertDialogTitle>
          <AlertDialogDescription>
            Apakah Anda yakin ingin membatalkan booking{' '}
            <span className='font-semibold text-foreground'>
              {booking?.booking_code} (Unit {booking?.nomor_unit})
            </span>
            ? Status unit akan dikembalikan menjadi Available.
          </AlertDialogDescription>
        </AlertDialogHeader>

        <div className='grid gap-1.5 py-2'>
          <Label htmlFor='alasan_batal'>Alasan Pembatalan</Label>
          <Input
            id='alasan_batal'
            value={alasan}
            onChange={(e) => setAlasan(e.target.value)}
            placeholder='Contoh: Berkas KPR ditolak bank / batal sepihak'
          />
        </div>

        {formError && (
          <p role='alert' className='text-sm text-destructive'>{formError}</p>
        )}

        <AlertDialogFooter>
          <AlertDialogCancel disabled={isPending}>Kembali</AlertDialogCancel>
          <Button
            type='button'
            variant='destructive'
            disabled={isPending}
            onClick={handleCancel}
          >
            {isPending ? 'Memproses...' : 'Ya, Batalkan Booking'}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
