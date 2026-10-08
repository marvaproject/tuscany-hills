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
import { Customer, MarketingOption } from '../types'
import { createCustomer, updateCustomer } from '../actions'

interface CustomerDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  customer?: Customer | null
  marketings: MarketingOption[]
}

export function CustomerDialog({
  open,
  onOpenChange,
  customer,
  marketings,
}: CustomerDialogProps) {
  const [isPending, startTransition] = useTransition()

  const isEdit = !!customer

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const marketingVal = form.get('marketing_id') as string

    const payload = {
      nama_customer: form.get('nama_customer') as string,
      nomor_telepon: form.get('nomor_telepon') as string,
      email: (form.get('email') as string) || undefined,
      alamat: (form.get('alamat') as string) || undefined,
      sumber_lead: (form.get('sumber_lead') as string) || 'WhatsApp',
      status_customer: (form.get('status_customer') as string) || 'New',
      marketing_id: marketingVal ? Number(marketingVal) : null,
    }

    startTransition(async () => {
      if (isEdit && customer) {
        await updateCustomer(customer.id, payload)
      } else {
        await createCustomer(payload)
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
                ? 'Perbarui data leads/nasabah yang terdaftar.'
                : 'Masukkan data leads baru ke dalam sistem Tuscany Hills.'}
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
                <Select
                  name='sumber_lead'
                  defaultValue={customer?.sumber_lead || 'WhatsApp'}
                >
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
                <Select
                  name='status_customer'
                  defaultValue={customer?.status_customer || 'New'}
                >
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
              <Label htmlFor='marketing_id'>Assign Marketing</Label>
              <Select
                name='marketing_id'
                defaultValue={customer?.marketing_id ? String(customer.marketing_id) : 'unassigned'}
              >
                <SelectTrigger id='marketing_id'>
                  <SelectValue placeholder='Pilih Marketing' />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value='unassigned'>Belum Ditugaskan</SelectItem>
                  {marketings.map((m) => (
                    <SelectItem key={m.id} value={String(m.id)}>
                      {m.nama_marketing}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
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
