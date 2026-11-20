'use server'

import { revalidatePath } from 'next/cache'
import sql from '@/lib/db'
import {
  cleanText,
  isValidDate,
  inList,
  isId,
  BOOKING_STATUSES,
} from '@/lib/validation'
import { requireAdmin } from '@/lib/auth-helpers'

export async function createBooking(formData: {
  customer_id: number
  unit_id: number
  tanggal_booking: string
  status_booking?: string
}) {
  await requireAdmin();
  const tanggal_booking = cleanText(formData.tanggal_booking, 10)
  const status_booking = formData.status_booking || 'Active'
  if (!isValidDate(tanggal_booking)) return { success: false, message: 'Tanggal tidak valid' }
  if (!inList(status_booking, BOOKING_STATUSES)) return { success: false, message: 'Status booking tidak dikenal' }

  const seqRes = await sql`SELECT nextval('booking_code_seq') AS code_num`
  const booking_code = `BKG${String(seqRes[0].code_num).padStart(4, '0')}`

  await sql.begin(async (tx) => {
    await tx`
      INSERT INTO booking (
        booking_code,
        customer_id,
        unit_id,
        tanggal_booking,
        status_booking,
        created_at,
        updated_at
      ) VALUES (
        ${booking_code},
        ${formData.customer_id},
        ${formData.unit_id},
        ${tanggal_booking},
        ${status_booking},
        NOW(),
        NOW()
      );
    `

    await tx`
      UPDATE property_unit
      SET status_unit = 'reserved', updated_at = NOW()
      WHERE id = ${formData.unit_id};
    `

    await tx`
      UPDATE customer
      SET status_customer = 'Booking', updated_at = NOW()
      WHERE id = ${formData.customer_id};
    `
  })

  revalidatePath('/dashboard/admin/bookings')
  revalidatePath('/dashboard/admin/units')
  revalidatePath('/dashboard/admin/customers')
  return { success: true }
}

export async function cancelBooking(id: number, alasan: string) {
  await requireAdmin();
  if (!isId(id)) return { success: false, message: 'ID tidak valid' }
  const alasan_pembatalan = cleanText(alasan, 500)
  if (!alasan_pembatalan) return { success: false, message: 'Alasan wajib diisi' }

  const rows = await sql`SELECT unit_id FROM booking WHERE id = ${id} LIMIT 1`
  const unitId = (rows[0] as { unit_id: number } | undefined)?.unit_id
  if (unitId === undefined) return { success: false, message: 'Booking tidak ditemukan' }

  await sql.begin(async (tx) => {
    await tx`
      UPDATE booking
      SET
        status_booking = 'Cancelled',
        tanggal_pembatalan = CURRENT_DATE,
        alasan_pembatalan = ${alasan_pembatalan},
        updated_at = NOW()
      WHERE id = ${id};
    `
    await tx`
      UPDATE property_unit
      SET status_unit = 'available', updated_at = NOW()
      WHERE id = ${unitId};
    `
  })

  revalidatePath('/dashboard/admin/bookings')
  revalidatePath('/dashboard/admin/units')
  return { success: true }
}

export async function completeBooking(id: number) {
  await requireAdmin();
  if (!isId(id)) return { success: false, message: 'ID tidak valid' }

  const rows = await sql`SELECT unit_id, customer_id FROM booking WHERE id = ${id} LIMIT 1`
  const row = rows[0] as { unit_id: number; customer_id: number } | undefined
  if (!row) return { success: false, message: 'Booking tidak ditemukan' }

  await sql.begin(async (tx) => {
    await tx`
      UPDATE booking
      SET
        status_booking = 'Completed',
        updated_at = NOW()
      WHERE id = ${id};
    `
    await tx`
      UPDATE property_unit
      SET status_unit = 'sold', updated_at = NOW()
      WHERE id = ${row.unit_id};
    `
    await tx`
      UPDATE customer
      SET status_customer = 'Closed', updated_at = NOW()
      WHERE id = ${row.customer_id};
    `
  })

  revalidatePath('/dashboard/admin/bookings')
  revalidatePath('/dashboard/admin/units')
  revalidatePath('/dashboard/admin/customers')
  return { success: true }
}