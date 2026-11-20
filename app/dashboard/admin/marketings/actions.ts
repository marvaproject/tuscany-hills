'use server'

import { revalidatePath } from 'next/cache'
import sql from '@/lib/db'
import { cleanText, isValidEmail, isId } from '@/lib/validation'
import { requireAdmin } from '@/lib/auth-helpers'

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

  const seqRes = await sql`SELECT nextval('marketing_code_seq') AS code_num`
  const marketing_code = `MKT${String(seqRes[0].code_num).padStart(4, '0')}`

  await sql`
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
    )
  `

  revalidatePath('/dashboard/admin/marketings')
  return { success: true, message: 'Marketing berhasil ditambahkan' }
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
  await sql`DELETE FROM marketing WHERE id = ${id};`
  revalidatePath('/dashboard/admin/marketings')
  return { success: true }
}