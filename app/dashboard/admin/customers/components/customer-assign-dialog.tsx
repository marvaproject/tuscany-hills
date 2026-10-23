'use client'

import { useState, useTransition, useEffect } from 'react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { EntitySelect } from '@/components/ui/entity-select'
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

  // Sync when customer prop changes (dialog reuses same instance)
  useEffect(() => {
    setSelectedMarketingId(customer?.marketing_id ? String(customer.marketing_id) : 'unassigned')
  }, [customer?.marketing_id])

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
          <EntitySelect
            placeholder='Pilih Marketing'
            value={selectedMarketingId}
            onValueChange={(val) => setSelectedMarketingId(val ?? 'unassigned')}
            items={marketings}
            getValue={(m) => String(m.id)}
            getLabel={(m) => m.nama_marketing}
            extraOptions={[{ value: 'unassigned', label: 'Belum Ditugaskan' }]}
          />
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
