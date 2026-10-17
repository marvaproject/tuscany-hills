'use server'

import { revalidatePath } from 'next/cache'
import sql from '@/lib/db'
import { requireMarketingId } from '@/lib/auth-helpers'
import {
  cleanText,
  isValidDate,
  inList,
  FOLLOW_UP_METHODS,
  FOLLOW_UP_INTEREST,
} from '@/lib/validation'

export async function createFollowUp(formData: {
  customer_id: number
  metode_follow_up: string
  catatan_follow_up?: string
  status_minat?: string
  tanggal_follow_up: string
}) {
  const marketingId = await requireMarketingId()

  // Defense in depth: pastikan customer memang milik marketing yang login
  const ownerRows = await sql`
    SELECT id FROM customer WHERE id = ${formData.customer_id} AND marketing_id = ${marketingId};
  `
  if (ownerRows.length === 0) {
    return { success: false, message: 'Customer tidak ditemukan atau bukan milik Anda' }
  }

  const metode_follow_up = formData.metode_follow_up
  const status_minat = formData.status_minat || ''
  const tanggal_follow_up = cleanText(formData.tanggal_follow_up, 10)
  const catatan_follow_up = cleanText(formData.catatan_follow_up, 1000)
  if (!inList(metode_follow_up, FOLLOW_UP_METHODS)) return { success: false, message: 'Metode follow-up tidak dikenal' }
  if (status_minat && !inList(status_minat, FOLLOW_UP_INTEREST)) return { success: false, message: 'Status minat tidak dikenal' }
  if (!isValidDate(tanggal_follow_up)) return { success: false, message: 'Tanggal tidak valid' }

  const countRes = await sql`SELECT COUNT(*)::int AS cnt FROM follow_up;`
  const nextNum = (countRes[0]?.cnt || 0) + 1
  const follow_up_code = `FUP${String(nextNum).padStart(4, '0')}`

  await sql`
    INSERT INTO follow_up (
      follow_up_code,
      customer_id,
      marketing_id,
      tanggal_follow_up,
      metode_follow_up,
      catatan_follow_up,
      status_minat,
      created_at,
      updated_at
    ) VALUES (
      ${follow_up_code},
      ${formData.customer_id},
      ${marketingId},
      ${tanggal_follow_up},
      ${metode_follow_up},
      ${catatan_follow_up || null},
      ${status_minat || null},
      NOW(),
      NOW()
    );
  `

  revalidatePath('/marketing/follow-ups')
  return { success: true }
}
