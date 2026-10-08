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
import { Marketing } from '../types'
import { createMarketing, updateMarketing } from '../actions'

interface MarketingDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  marketing?: Marketing | null
}

export function MarketingDialog({
  open,
  onOpenChange,
  marketing,
}: MarketingDialogProps) {
  const [isPending, startTransition] = useTransition()
  const isEdit = !!marketing

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = new FormData(e.currentTarget)

    const payload = {
      nama_marketing: form.get('nama_marketing') as string,
      nomor_telepon: form.get('nomor_telepon') as string,
      email: form.get('email') as string,
      assignment_order: Number(form.get('assignment_order')) || 1,
    }

    startTransition(async () => {
      if (isEdit && marketing) {
        await updateMarketing(marketing.id, payload)
      } else {
        await createMarketing(payload)
      }
      onOpenChange(false)
    })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='sm:max-w-md'>
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>
              {isEdit ? 'Edit Marketing' : 'Tambah Marketing Baru'}
            </DialogTitle>
            <DialogDescription>
              {isEdit
                ? 'Perbarui informasi sales marketing dan urutan rotasi lead.'
                : 'Daftarkan sales marketing baru ke dalam sistem Tuscany Hills.'}
            </DialogDescription>
          </DialogHeader>

          <div className='grid gap-4 py-4 text-sm'>
            <div className='grid gap-1.5'>
              <Label htmlFor='nama_marketing'>Nama Marketing</Label>
              <Input
                id='nama_marketing'
                name='nama_marketing'
                defaultValue={marketing?.nama_marketing || ''}
                required
                placeholder='Contoh: Roby Kusuma'
              />
            </div>

            <div className='grid grid-cols-2 gap-3'>
              <div className='grid gap-1.5'>
                <Label htmlFor='nomor_telepon'>Nomor Telepon</Label>
                <Input
                  id='nomor_telepon'
                  name='nomor_telepon'
                  defaultValue={marketing?.nomor_telepon || ''}
                  required
                  placeholder='0812xxxxxxx'
                />
              </div>

              <div className='grid gap-1.5'>
                <Label htmlFor='email'>Email</Label>
                <Input
                  id='email'
                  name='email'
                  type='email'
                  defaultValue={marketing?.email || ''}
                  required
                  placeholder='nama@tuscanyhills.id'
                />
              </div>
            </div>

            <div className='grid gap-1.5'>
              <Label htmlFor='assignment_order'>Urutan Rotasi Lead</Label>
              <Input
                id='assignment_order'
                name='assignment_order'
                type='number'
                min='1'
                defaultValue={marketing?.assignment_order || 1}
                required
              />
              <p className='text-xs text-muted-foreground'>
                Urutan penugasan round-robin otomatis saat leads baru masuk.
              </p>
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
              {isPending
                ? 'Menyimpan...'
                : isEdit
                  ? 'Simpan Perubahan'
                  : 'Tambah Marketing'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
