'use client'

import { useTransition } from 'react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { CustomerOption, UnitOption } from '../types'
import { createBooking } from '../actions'

interface BookingDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  customers: CustomerOption[]
  units: UnitOption[]
}

export function BookingDialog({
  open,
  onOpenChange,
  customers,
  units,
}: BookingDialogProps) {
  const [isPending, startTransition] = useTransition()

  // Only available units (or keep all with note)
  const availableUnits = units.filter(
    (u) => u.status_unit.toLowerCase() === 'available'
  )

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = new FormData(e.currentTarget)

    const payload = {
      customer_id: Number(form.get('customer_id')),
      unit_id: Number(form.get('unit_id')),
      tanggal_booking: form.get('tanggal_booking') as string,
    }

    startTransition(async () => {
      await createBooking(payload)
      onOpenChange(false)
    })
  }

  const todayStr = new Date().toISOString().split('T')[0]

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='sm:max-w-md'>
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Buat Booking Unit Baru</DialogTitle>
            <DialogDescription>
              Catat booking kavling/rumah untuk customer. Status unit otomatis berubah menjadi Reserved.
            </DialogDescription>
          </DialogHeader>

          <div className='grid gap-4 py-4 text-sm'>
            <div className='grid gap-1.5'>
              <Label htmlFor='customer_id'>Pilih Customer</Label>
              <Select name='customer_id' required>
                <SelectTrigger id='customer_id'>
                  <SelectValue placeholder='Pilih Customer' />
                </SelectTrigger>
                <SelectContent>
                  {customers.map((c) => (
                    <SelectItem key={c.id} value={String(c.id)}>
                      {c.nama_customer} ({c.nomor_telepon})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className='grid gap-1.5'>
              <Label htmlFor='unit_id'>Pilih Unit Property (Available)</Label>
              <Select name='unit_id' required>
                <SelectTrigger id='unit_id'>
                  <SelectValue placeholder='Pilih Unit' />
                </SelectTrigger>
                <SelectContent>
                  {availableUnits.map((u) => (
                    <SelectItem key={u.id} value={String(u.id)}>
                      Unit {u.nomor_unit} - {u.tipe_unit} (Rp{' '}
                      {u.harga_unit.toLocaleString('id-ID')})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {availableUnits.length === 0 && (
                <p className='text-xs text-rose-500'>
                  Tidak ada unit berstatus available saat ini.
                </p>
              )}
            </div>

            <div className='grid gap-1.5'>
              <Label htmlFor='tanggal_booking'>Tanggal Booking</Label>
              <Input
                id='tanggal_booking'
                name='tanggal_booking'
                type='date'
                defaultValue={todayStr}
                required
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              type='button'
              variant='outline'
              onClick={() => onOpenChange(false)}
              disabled={isPending}
            >
              Batal
            </Button>
            <Button
              type='submit'
              disabled={isPending || availableUnits.length === 0}
            >
              {isPending ? 'Menyimpan...' : 'Simpan Booking'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
