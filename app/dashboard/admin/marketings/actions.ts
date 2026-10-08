'use server'

import { revalidatePath } from 'next/cache'
import sql from '@/lib/db'

export async function createMarketing(formData: {
  nama_marketing: string
  nomor_telepon: string
  email: string
  assignment_order?: number
}) {
  const countRes = await sql`SELECT COUNT(*)::int AS cnt FROM marketing;`
  const nextNum = (countRes[0]?.cnt || 0) + 1
  const marketing_code = `MKT${String(nextNum).padStart(4, '0')}`

  const order = formData.assignment_order ?? nextNum

  await sql`
    INSERT INTO marketing (
      marketing_code,
      nama_marketing,
      nomor_telepon,
      email,
      assignment_order,
      created_at,
      updated_at
    ) VALUES (
      ${marketing_code},
      ${formData.nama_marketing},
      ${formData.nomor_telepon},
      ${formData.email},
      ${order},
      NOW(),
      NOW()
    );
  `

  revalidatePath('/dashboard/admin/marketings')
  return { success: true }
}

export async function updateMarketing(
  id: number,
  formData: {
    nama_marketing: string
    nomor_telepon: string
    email: string
    assignment_order: number
  }
) {
  await sql`
    UPDATE marketing
    SET
      nama_marketing = ${formData.nama_marketing},
      nomor_telepon = ${formData.nomor_telepon},
      email = ${formData.email},
      assignment_order = ${formData.assignment_order},
      updated_at = NOW()
    WHERE id = ${id};
  `

  revalidatePath('/dashboard/admin/marketings')
  return { success: true }
}

export async function deleteMarketing(id: number) {
  // Safe handling: check if marketing has customers assigned
  await sql`
    UPDATE customer
    SET marketing_id = NULL
    WHERE marketing_id = ${id};
  `

  await sql`DELETE FROM marketing WHERE id = ${id};`

  revalidatePath('/dashboard/admin/marketings')
  return { success: true }
}
