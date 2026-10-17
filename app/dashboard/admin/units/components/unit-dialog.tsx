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
import { PropertyUnit } from '../types'
import { createPropertyUnit, updatePropertyUnit } from '../actions'

interface UnitDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  unit?: PropertyUnit | null
}

export function UnitDialog({ open, onOpenChange, unit }: UnitDialogProps) {
  const [isPending, startTransition] = useTransition()
  const [formError, setFormError] = useState<string | null>(null)
  const isEdit = !!unit

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = new FormData(e.currentTarget)

    const payload = {
      nomor_unit: form.get('nomor_unit') as string,
      tipe_unit: form.get('tipe_unit') as string,
      alamat_unit: (form.get('alamat_unit') as string) || 'Cimenyan, Bandung',
      luas_tanah: Number(form.get('luas_tanah')) || 0,
      luas_bangunan: Number(form.get('luas_bangunan')) || 0,
      harga_unit: Number(form.get('harga_unit')) || 0,
      status_unit: (form.get('status_unit') as string) || 'available',
      deskripsi: (form.get('deskripsi') as string) || undefined,
    }

    startTransition(async () => {
      setFormError(null)
      const res = (isEdit && unit
        ? await updatePropertyUnit(unit.id, payload)
        : await createPropertyUnit(payload)) as { success?: boolean; message?: string }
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
            <DialogTitle>
              {isEdit ? 'Edit Unit Property' : 'Tambah Unit Property Baru'}
            </DialogTitle>
            <DialogDescription>
              {isEdit
                ? 'Perbarui spesifikasi atau status unit kavling/rumah.'
                : 'Daftarkan unit property baru ke master inventaris Tuscany Hills.'}
            </DialogDescription>
          </DialogHeader>

          <div className='grid gap-4 py-4 text-sm'>
            <div className='grid grid-cols-2 gap-3'>
              <div className='grid gap-1.5'>
                <Label htmlFor='nomor_unit'>Nomor Unit</Label>
                <Input
                  id='nomor_unit'
                  name='nomor_unit'
                  defaultValue={unit?.nomor_unit || ''}
                  required
                  placeholder='Contoh: A-04'
                />
              </div>

              <div className='grid gap-1.5'>
                <Label htmlFor='tipe_unit'>Tipe Unit</Label>
                <Input
                  id='tipe_unit'
                  name='tipe_unit'
                  defaultValue={unit?.tipe_unit || 'Type 69/98'}
                  required
                  placeholder='Type 69/98'
                />
              </div>
            </div>

            <div className='grid grid-cols-2 gap-3'>
              <div className='grid gap-1.5'>
                <Label htmlFor='luas_tanah'>Luas Tanah (m²)</Label>
                <Input
                  id='luas_tanah'
                  name='luas_tanah'
                  type='number'
                  step='any'
                  defaultValue={unit?.luas_tanah || 94}
                  required
                />
              </div>

              <div className='grid gap-1.5'>
                <Label htmlFor='luas_bangunan'>Luas Bangunan (m²)</Label>
                <Input
                  id='luas_bangunan'
                  name='luas_bangunan'
                  type='number'
                  step='any'
                  defaultValue={unit?.luas_bangunan || 98}
                  required
                />
              </div>
            </div>

            <div className='grid grid-cols-2 gap-3'>
              <div className='grid gap-1.5'>
                <Label htmlFor='harga_unit'>Harga (Rp)</Label>
                <Input
                  id='harga_unit'
                  name='harga_unit'
                  type='number'
                  step='any'
                  defaultValue={unit?.harga_unit || 1400000000}
                  required
                />
              </div>

              <div className='grid gap-1.5'>
                <Label htmlFor='status_unit'>Status Unit</Label>
                <Select
                  name='status_unit'
                  defaultValue={unit?.status_unit || 'available'}
                >
                  <SelectTrigger id='status_unit'>
                    <SelectValue placeholder='Pilih status' />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value='available'>Available</SelectItem>
                    <SelectItem value='reserved'>Reserved</SelectItem>
                    <SelectItem value='sold'>Sold</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className='grid gap-1.5'>
              <Label htmlFor='alamat_unit'>Lokasi / Alamat</Label>
              <Input
                id='alamat_unit'
                name='alamat_unit'
                defaultValue={unit?.alamat_unit || 'Cimenyan, Bandung'}
                placeholder='Cimenyan, Bandung'
              />
            </div>

            <div className='grid gap-1.5'>
              <Label htmlFor='deskripsi'>Deskripsi / Keunggulan</Label>
              <Input
                id='deskripsi'
                name='deskripsi'
                defaultValue={unit?.deskripsi || ''}
                placeholder='Contoh: View kota, posisi hook, taman samping'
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
              {isPending
                ? 'Menyimpan...'
                : isEdit
                  ? 'Simpan Perubahan'
                  : 'Tambah Unit'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
