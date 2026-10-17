'use server'

import { revalidatePath } from 'next/cache'
import sql from '@/lib/db'
import { cleanText, isValidEmail } from '@/lib/validation'

// Advisory lock serializing code generation for the marketing table
const MARKETING_CODE_LOCK = 7000000003

export async function createMarketing(formData: {
  nama_marketing: string
  nomor_telepon: string
  email: string
}) {
  const nama_marketing = cleanText(formData.nama_marketing, 255)
  const nomor_telepon = cleanText(formData.nomor_telepon, 30)
  const email = cleanText(formData.email, 255)
  if (!nama_marketing) return { success: false, message: 'Nama marketing wajib diisi' }
  if (!nomor_telepon) return { success: false, message: 'Nomor telepon wajib diisi' }
  if (!email) return { success: false, message: 'Email wajib diisi' }
  if (!isValidEmail(email)) return { success: false, message: 'Email tidak valid' }

  // ponytail: advisory lock serializes code-gen per table; if code collisions must be impossible even under manual DB edits, add a UNIQUE constraint on the code column instead.
  await sql.begin(async (tx) => {
    await tx`SELECT pg_advisory_xact_lock(${MARKETING_CODE_LOCK})`
    const countRes = await tx`SELECT COUNT(*)::int AS cnt FROM marketing;`
    const nextNum = (countRes[0]?.cnt || 0) + 1
    const marketing_code = `MKT${String(nextNum).padStart(4, '0')}`

    await tx`
      INSERT INTO marketing (
        marketing_code,
        nama_marketing,
        nomor_telepon,
        email,
        created_at,
        updated_at
      ) VALUES (
        ${marketing_code},
        ${formData.nama_marketing},
        ${formData.nomor_telepon},
        ${formData.email},
        NOW(),
        NOW()
      );
    `

    return { marketing_code }
  })

  revalidatePath('/dashboard/admin/marketings')
  return { success: true }
}

export async function updateMarketing(
  id: number,
  formData: {
    nama_marketing: string
    nomor_telepon: string
    email: string
  }
) {
  const nama_marketing = cleanText(formData.nama_marketing, 255)
  const nomor_telepon = cleanText(formData.nomor_telepon, 30)
  const email = cleanText(formData.email, 255)
  if (!nama_marketing) return { success: false, message: 'Nama marketing wajib diisi' }
  if (!nomor_telepon) return { success: false, message: 'Nomor telepon wajib diisi' }
  if (!email) return { success: false, message: 'Email wajib diisi' }
  if (!isValidEmail(email)) return { success: false, message: 'Email tidak valid' }

  await sql`
    UPDATE marketing
    SET
      nama_marketing = ${formData.nama_marketing},
      nomor_telepon = ${formData.nomor_telepon},
      email = ${formData.email},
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
