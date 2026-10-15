'use server'

import { revalidatePath } from 'next/cache'
import sql from '@/lib/db'

export async function createFollowUp(formData: {
  customer_id: number
  marketing_id: number
  metode_follow_up: string
  catatan_follow_up?: string
  status_minat?: string
  tanggal_follow_up: string
}) {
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
      ${formData.marketing_id},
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
