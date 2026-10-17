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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { CustomerRow } from '../customers-client'
import { createMarketingCustomer, updateMarketingCustomer } from '../actions'

interface CustomerDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  customer?: CustomerRow | null
}

export function CustomerDialog({
  open,
  onOpenChange,
  customer,
}: CustomerDialogProps) {
  const [isPending, startTransition] = useTransition()

  const isEdit = !!customer

  const [sumberLead, setSumberLead] = useState<string>(
    customer?.sumber_lead || 'WhatsApp'
  )
  const [statusCustomer, setStatusCustomer] = useState<string>(
    customer?.status_customer || 'New'
  )
  const [formError, setFormError] = useState<string | null>(null)

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = new FormData(e.currentTarget)

    const payload = {
      nama_customer: form.get('nama_customer') as string,
      nomor_telepon: form.get('nomor_telepon') as string,
      email: (form.get('email') as string) || undefined,
      alamat: (form.get('alamat') as string) || undefined,
      sumber_lead: sumberLead,
      status_customer: statusCustomer,
    }

    startTransition(async () => {
      setFormError(null)
      const res = (isEdit && customer
        ? await updateMarketingCustomer(customer.id, payload)
        : await createMarketingCustomer(payload)) as { success?: boolean; message?: string }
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
            <DialogTitle>{isEdit ? 'Edit Customer' : 'Tambah Customer Baru'}</DialogTitle>
            <DialogDescription>
              {isEdit
                ? 'Perbarui data customer di bawah ini.'
                : 'Isi data customer baru. Customer akan otomatis ditugaskan ke Anda.'}
            </DialogDescription>
          </DialogHeader>

          <div className='grid gap-4 py-4 text-sm'>
            <div className='grid gap-1.5'>
              <Label htmlFor='nama_customer'>Nama Lengkap</Label>
              <Input
                id='nama_customer'
                name='nama_customer'
                defaultValue={customer?.nama_customer || ''}
                required
                placeholder='Contoh: Budi Santoso'
              />
            </div>

            <div className='grid grid-cols-2 gap-3'>
              <div className='grid gap-1.5'>
                <Label htmlFor='nomor_telepon'>Nomor Telepon</Label>
                <Input
                  id='nomor_telepon'
                  name='nomor_telepon'
                  type='tel'
                  inputMode='numeric'
                  pattern='[0-9]*'
                  onInput={(e: React.FormEvent<HTMLInputElement>) => {
                    const target = e.target as HTMLInputElement;
                    target.value = target.value.replace(/\D/g, '');
                  }}
                  defaultValue={customer?.nomor_telepon || ''}
                  required
                  placeholder='0812xxxxxxx'
                />
              </div>

              <div className='grid gap-1.5'>
                <Label htmlFor='email'>Email (Opsional)</Label>
                <Input
                  id='email'
                  name='email'
                  type='email'
                  defaultValue={customer?.email || ''}
                  placeholder='budi@email.com'
                />
              </div>
            </div>

            <div className='grid grid-cols-2 gap-3'>
              <div className='grid gap-1.5'>
                <Label htmlFor='sumber_lead'>Sumber Lead</Label>
                <Select value={sumberLead} onValueChange={(value) => setSumberLead(value || 'WhatsApp')}>
                  <SelectTrigger id='sumber_lead'>
                    <SelectValue placeholder='Pilih sumber' />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value='WhatsApp'>WhatsApp</SelectItem>
                    <SelectItem value='Instagram'>Instagram</SelectItem>
                    <SelectItem value='Referral'>Referral</SelectItem>
                    <SelectItem value='Walk-in'>Walk-in</SelectItem>
                    <SelectItem value='Website'>Website</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className='grid gap-1.5'>
                <Label htmlFor='status_customer'>Status</Label>
                <Select value={statusCustomer} onValueChange={(value) => setStatusCustomer(value || 'New')}>
                  <SelectTrigger id='status_customer'>
                    <SelectValue placeholder='Pilih status' />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value='New'>New</SelectItem>
                    <SelectItem value='Interested'>Interested</SelectItem>
                    <SelectItem value='Follow Up'>Follow Up</SelectItem>
                    <SelectItem value='Booking'>Booking</SelectItem>
                    <SelectItem value='Closed'>Closed</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className='grid gap-1.5'>
              <Label htmlFor='alamat'>Alamat (Opsional)</Label>
              <Input
                id='alamat'
                name='alamat'
                defaultValue={customer?.alamat || ''}
                placeholder='Contoh: Jl. Dago No. 12, Bandung'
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
            <Button type='submit' disabled={isPending}>
              {isPending ? 'Menyimpan...' : isEdit ? 'Simpan Perubahan' : 'Tambah Customer'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
