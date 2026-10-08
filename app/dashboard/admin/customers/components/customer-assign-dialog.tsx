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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Customer, MarketingOption } from '../types'
import { assignMarketing } from '../actions'

interface CustomerAssignDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  customer: Customer | null
  marketings: MarketingOption[]
}

export function CustomerAssignDialog({
  open,
  onOpenChange,
  customer,
  marketings,
}: CustomerAssignDialogProps) {
  const [isPending, startTransition] = useTransition()
  const [selectedMarketingId, setSelectedMarketingId] = useState<string>(
    customer?.marketing_id ? String(customer.marketing_id) : 'unassigned'
  )

  const handleAssign = () => {
    if (!customer) return
    startTransition(async () => {
      const targetId =
        selectedMarketingId === 'unassigned' ? null : Number(selectedMarketingId)
      await assignMarketing(customer.id, targetId)
      onOpenChange(false)
    })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='sm:max-w-md'>
        <DialogHeader>
          <DialogTitle>Tugaskan Marketing</DialogTitle>
          <DialogDescription>
            Pilih sales marketing yang akan menangani follow-up untuk nasabah{' '}
            <span className='font-semibold text-foreground'>
              {customer?.nama_customer}
            </span>
            .
          </DialogDescription>
        </DialogHeader>

        <div className='py-4'>
          <Select
            value={selectedMarketingId}
            onValueChange={(val) => setSelectedMarketingId(val ?? 'unassigned')}
          >
            <SelectTrigger>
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

        <DialogFooter>
          <Button
            type='button'
            variant='outline'
            onClick={() => onOpenChange(false)}
            disabled={isPending}
          >
            Batal
          </Button>
          <Button type='button' disabled={isPending} onClick={handleAssign}>
            {isPending ? 'Menyimpan...' : 'Simpan Penugasan'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
