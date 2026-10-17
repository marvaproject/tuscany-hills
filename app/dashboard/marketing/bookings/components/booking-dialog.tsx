'use client'

import { useState, useTransition } from 'react'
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
import { EntitySelect } from '@/components/ui/entity-select'
import { CustomerOption, UnitOption } from '../types'
import { createMarketingBooking } from '../actions'

interface BookingDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  customers: CustomerOption[]
  units: UnitOption[]
  defaultCustomerId?: number | null
}

export function BookingDialog({
  open,
  onOpenChange,
  customers,
  units,
  defaultCustomerId,
}: BookingDialogProps) {
  const [isPending, startTransition] = useTransition()
  const [formError, setFormError] = useState<string | null>(null)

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
      setFormError(null)
      const res = (await createMarketingBooking(payload)) as { success?: boolean; message?: string }
      if (!res?.success) {
        setFormError(res?.message ?? 'Terjadi kesalahan, coba lagi')
        return
      }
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
              Catat booking kavling/rumah untuk customer Anda. Status unit otomatis berubah menjadi Reserved.
            </DialogDescription>
          </DialogHeader>

          <div className='grid gap-4 py-4 text-sm'>
            <div className='grid gap-1.5'>
              <Label htmlFor='customer_id'>Pilih Customer</Label>
              <EntitySelect
                id='customer_id'
                name='customer_id'
                required
                defaultValue={defaultCustomerId ? String(defaultCustomerId) : undefined}
                placeholder='Pilih Customer'
                items={customers}
                getValue={(c) => String(c.id)}
                getLabel={(c) => `${c.nama_customer} (${c.nomor_telepon})`}
              />
              {customers.length === 0 && (
                <p className='text-xs text-rose-500'>
                  Anda belum memiliki customer. Tambahkan customer terlebih dahulu.
                </p>
              )}
            </div>

            <div className='grid gap-1.5'>
              <Label htmlFor='unit_id'>Pilih Unit Property (Available)</Label>
              <EntitySelect
                id='unit_id'
                name='unit_id'
                required
                placeholder='Pilih Unit'
                items={availableUnits}
                getValue={(u) => String(u.id)}
                getLabel={(u) =>
                  `Unit ${u.nomor_unit} - ${u.tipe_unit} (Rp ${u.harga_unit.toLocaleString('id-ID')})`
                }
              />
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

          {formError && (
            <p role='alert' className='text-sm text-destructive'>{formError}</p>
          )}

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
              disabled={
                isPending || availableUnits.length === 0 || customers.length === 0
              }
            >
              {isPending ? 'Menyimpan...' : 'Simpan Booking'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
