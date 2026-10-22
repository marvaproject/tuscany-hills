'use server'

import { revalidatePath } from 'next/cache'
import sql from '@/lib/db'
import { cleanText, isValidEmail, isId } from '@/lib/validation'
import { requireAdmin } from '@/lib/auth-helpers'

// Advisory lock serializing code generation for the marketing table
const MARKETING_CODE_LOCK = 7000000003

export async function createMarketing(formData: {
  nama_marketing: string
  nomor_telepon: string
  email: string
}) {
  await requireAdmin();
  const nama_marketing = cleanText(formData.nama_marketing, 100)
  const nomor_telepon = cleanText(formData.nomor_telepon, 20)
  const email = cleanText(formData.email, 100)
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
        ${nama_marketing},
        ${nomor_telepon},
        ${email},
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
  await requireAdmin();
  if (!isId(id)) return { success: false, message: 'ID tidak valid' }
  const nama_marketing = cleanText(formData.nama_marketing, 100)
  const nomor_telepon = cleanText(formData.nomor_telepon, 20)
  const email = cleanText(formData.email, 100)
  if (!nama_marketing) return { success: false, message: 'Nama marketing wajib diisi' }
  if (!nomor_telepon) return { success: false, message: 'Nomor telepon wajib diisi' }
  if (!email) return { success: false, message: 'Email wajib diisi' }
  if (!isValidEmail(email)) return { success: false, message: 'Email tidak valid' }

  await sql`
    UPDATE marketing
    SET
      nama_marketing = ${nama_marketing},
      nomor_telepon = ${nomor_telepon},
      email = ${email},
      updated_at = NOW()
    WHERE id = ${id};
  `

  revalidatePath('/dashboard/admin/marketings')
  return { success: true }
}

export async function deleteMarketing(id: number) {
  await requireAdmin();
  if (!isId(id)) return { success: false, message: 'ID tidak valid' }
  // Lepas customer dari marketing sebelum hapus, supaya tidak ada customer yatim
  await sql`
    UPDATE customer
    SET marketing_id = NULL
    WHERE marketing_id = ${id};
  `

  await sql`DELETE FROM marketing WHERE id = ${id};`

  revalidatePath('/dashboard/admin/marketings')
  return { success: true }
}
