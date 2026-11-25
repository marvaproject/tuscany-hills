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
import { toast } from 'sonner'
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
  const [formError, setFormError] = useState<string | null>(null)
  const isEdit = !!marketing

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = new FormData(e.currentTarget)

    const payload = {
      nama_marketing: form.get('nama_marketing') as string,
      nomor_telepon: form.get('nomor_telepon') as string,
      email: form.get('email') as string,
      password: (form.get('password') as string) || undefined,
    }

    startTransition(async () => {
      setFormError(null)
      const res = (isEdit && marketing
        ? await updateMarketing(marketing.id, payload)
        : await createMarketing(payload)) as {
          success?: boolean
          message?: string
          credentials?: { email: string; password?: string }
        }

      if (!res?.success) {
        setFormError(res?.message ?? 'Terjadi kesalahan, coba lagi')
        return
      }

      onOpenChange(false)
      if (isEdit) {
        toast.success('Data marketing berhasil diperbarui')
      } else {
        toast.success('Akun marketing berhasil dibuat!', {
          description: `Email: ${res.credentials?.email} | Password: ${res.credentials?.password}`,
          duration: 8000,
        })
      }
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
                onInput={(e: React.FormEvent<HTMLInputElement>) => {
                  const target = e.target as HTMLInputElement;
                  const pos = target.selectionStart ?? target.value.length;
                  target.value = target.value
                    .toLowerCase()
                    .replace(/\b\p{L}/gu, (c) => c.toUpperCase());
                  target.setSelectionRange(pos, pos);
                }}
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
                  placeholder='roby@example.com'
                />
              </div>
            </div>

            {!isEdit && (
              <div className='grid gap-1.5'>
                <Label htmlFor='password'>Password Akun</Label>
                <Input
                  id='password'
                  name='password'
                  type='password'
                  placeholder='Default: password123'
                />
                <p className='text-xs text-muted-foreground'>
                  Kosongkan jika ingin menggunakan password default (password123)
                </p>
              </div>
            )}
          </div>

          {formError && (
            <p role='alert' className='text-sm text-destructive mb-3'>{formError}</p>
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
