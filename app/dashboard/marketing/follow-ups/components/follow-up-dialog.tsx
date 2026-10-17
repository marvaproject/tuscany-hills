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
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { EntitySelect } from '@/components/ui/entity-select'
import { createFollowUp } from '../actions'

interface CustomerOption {
  id: number
  customer_code: string
  nama_customer: string
}

interface FollowUpDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  customers: CustomerOption[]
  defaultCustomerId?: number | null
}

const metodeOptions = [
  { value: 'WhatsApp', label: 'WhatsApp' },
  { value: 'Phone', label: 'Telepon' },
  { value: 'Meeting', label: 'Kunjungan Langsung' },
]
const statusMinatOptions = ['Interested', 'Considering', 'Not Interested']

export function FollowUpDialog({
  open,
  onOpenChange,
  customers,
  defaultCustomerId,
}: FollowUpDialogProps) {
  const [isPending, startTransition] = useTransition()
  const [formError, setFormError] = useState<string | null>(null)

  const todayStr = new Date().toISOString().split('T')[0]

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = new FormData(e.currentTarget)

    const payload = {
      customer_id: Number(form.get('customer_id')),
      metode_follow_up: form.get('metode_follow_up') as string,
      catatan_follow_up: (form.get('catatan_follow_up') as string) || undefined,
      status_minat: (form.get('status_minat') as string) || undefined,
      tanggal_follow_up: form.get('tanggal_follow_up') as string,
    }

    startTransition(async () => {
      setFormError(null)
      const res = (await createFollowUp(payload)) as { success?: boolean; message?: string }
      if (!res?.success) {
        setFormError(res?.message ?? 'Terjadi kesalahan, coba lagi')
        return
      }
      onOpenChange(false)
    })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='sm:max-w-md'>
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Tambah Follow-up</DialogTitle>
            <DialogDescription>
              Catat follow-up yang dilakukan ke customer.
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
                getLabel={(c) => `${c.nama_customer} (${c.customer_code})`}
              />
              {customers.length === 0 && (
                <p className='text-xs text-rose-500'>
                  Belum ada customer yang terdaftar untuk Anda.
                </p>
              )}
            </div>

            <div className='grid gap-1.5'>
              <Label htmlFor='metode_follow_up'>Metode Follow-up</Label>
              <Select name='metode_follow_up' required>
                <SelectTrigger id='metode_follow_up'>
                  <SelectValue placeholder='Pilih Metode' />
                </SelectTrigger>
                <SelectContent>
                  {metodeOptions.map((m) => (
                    <SelectItem key={m.value} value={m.value}>
                      {m.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className='grid gap-1.5'>
              <Label htmlFor='status_minat'>Status Minat</Label>
              <Select name='status_minat'>
                <SelectTrigger id='status_minat'>
                  <SelectValue placeholder='Pilih Status Minat' />
                </SelectTrigger>
                <SelectContent>
                  {statusMinatOptions.map((s) => (
                    <SelectItem key={s} value={s}>
                      {s}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className='grid gap-1.5'>
              <Label htmlFor='tanggal_follow_up'>Tanggal Follow-up</Label>
              <Input
                id='tanggal_follow_up'
                name='tanggal_follow_up'
                type='date'
                defaultValue={todayStr}
                required
              />
            </div>

            <div className='grid gap-1.5'>
              <Label htmlFor='catatan_follow_up'>Catatan</Label>
              <Textarea
                id='catatan_follow_up'
                name='catatan_follow_up'
                placeholder='Catatan hasil follow-up (opsional)'
                rows={3}
                className='max-h-32 resize-none overflow-y-auto'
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
            <Button type='submit' disabled={isPending || customers.length === 0}>
              {isPending ? 'Menyimpan...' : 'Simpan'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
