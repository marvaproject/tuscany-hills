'use server'

import { revalidatePath } from 'next/cache'
import sql from '@/lib/db'
import { requireMarketingId } from '@/lib/auth-helpers'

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
      ${formData.tanggal_follow_up},
      ${formData.metode_follow_up},
      ${formData.catatan_follow_up || null},
      ${formData.status_minat || null},
      NOW(),
      NOW()
    );
  `

  revalidatePath('/marketing/follow-ups')
  return { success: true }
}
