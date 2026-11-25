'use server'

import { revalidatePath } from 'next/cache'
import bcrypt from 'bcryptjs'
import sql from '@/lib/db'
import { cleanText, isValidEmail, isId } from '@/lib/validation'
import { requireAdmin } from '@/lib/auth-helpers'

export async function createMarketing(formData: {
  nama_marketing: string
  nomor_telepon: string
  email: string
  password?: string
}) {
  await requireAdmin();
  const nama_marketing = cleanText(formData.nama_marketing, 100)
  const nomor_telepon = cleanText(formData.nomor_telepon, 20)
  const email = cleanText(formData.email, 100)
  if (!nama_marketing) return { success: false, message: 'Nama marketing wajib diisi' }
  if (!nomor_telepon) return { success: false, message: 'Nomor telepon wajib diisi' }
  if (!email) return { success: false, message: 'Email wajib diisi' }
  if (!isValidEmail(email)) return { success: false, message: 'Email tidak valid' }

  const rawPassword = formData.password?.trim() ? formData.password.trim() : 'password123'
  if (rawPassword.length < 6) {
    return { success: false, message: 'Password minimal 6 karakter' }
  }

  const existingUsers = await sql`
    SELECT id FROM users WHERE email = ${email}
  `
  if (existingUsers.length > 0) {
    return { success: false, message: 'Email sudah terdaftar untuk akun user lain' }
  }

  const password_hash = await bcrypt.hash(rawPassword, 10)

  await sql.begin(async (tx) => {
    const seqRes = await tx`SELECT nextval('marketing_code_seq') AS code_num`
    const marketing_code = `MKT${String(seqRes[0].code_num).padStart(4, '0')}`

    const marketingRes = await tx`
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
      RETURNING id
    `
    const marketingId = marketingRes[0].id

    await tx`
      INSERT INTO users (
        email,
        password_hash,
        role,
        marketing_id,
        created_at
      ) VALUES (
        ${email},
        ${password_hash},
        'marketing',
        ${marketingId},
        NOW()
      )
    `
  })

  revalidatePath('/dashboard/admin/marketings')
  return {
    success: true,
    message: 'Marketing dan akun berhasil dibuat',
    credentials: { email, password: rawPassword },
  }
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

  await sql.begin(async (tx) => {
    await tx`
      UPDATE marketing
      SET
        nama_marketing = ${nama_marketing},
        nomor_telepon = ${nomor_telepon},
        email = ${email},
        updated_at = NOW()
      WHERE id = ${id};
    `

    await tx`
      UPDATE users
      SET
        email = ${email},
        updated_at = NOW()
      WHERE marketing_id = ${id};
    `
  })

  revalidatePath('/dashboard/admin/marketings')
  return { success: true, message: 'Data marketing berhasil diperbarui' }
}

export async function deleteMarketing(id: number) {
  await requireAdmin();
  if (!isId(id)) return { success: false, message: 'ID tidak valid' }

  try {
    await sql.begin(async (tx) => {
      // 1. Lepas customer yang ditangani (jadikan Unassigned) agar data customer tetap utuh
      await tx`UPDATE customer SET marketing_id = NULL, updated_at = NOW() WHERE marketing_id = ${id};`

      // 2. Hapus follow_up milik marketing ini terlebih dahulu jika schema DB menetapkan foreign key restrict
      // atau set marketing_id = NULL jika schema mengizinkan NULL
      await tx`
        DO $$
        BEGIN
          UPDATE follow_up SET marketing_id = NULL, updated_at = NOW() WHERE marketing_id = ${id};
        EXCEPTION WHEN not_null_violation THEN
          DELETE FROM follow_up WHERE marketing_id = ${id};
        END $$;
      `

      // 3. Hapus akun login di tabel users
      await tx`DELETE FROM users WHERE marketing_id = ${id};`

      // 4. Hapus marketing
      await tx`DELETE FROM marketing WHERE id = ${id};`
    })

    revalidatePath('/dashboard/admin/marketings')
    revalidatePath('/dashboard/admin/customers')
    return { success: true, message: 'Marketing berhasil dihapus' }
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : 'Terjadi kesalahan saat menghapus marketing'
    return { success: false, message: errorMsg }
  }
}
