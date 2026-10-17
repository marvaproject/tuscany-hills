'use server'

import bcrypt from 'bcryptjs'
import { auth } from '@/lib/auth'
import sql from '@/lib/db'

export async function changePassword(
  oldPassword: string,
  newPassword: string
) {
  const session = await auth()
  if (!session?.user?.id) {
    return { success: false, message: 'Sesi tidak valid, silakan login kembali' }
  }

  if (newPassword.length < 6) {
    return { success: false, message: 'Password baru minimal 6 karakter' }
  }

  if (newPassword.length > 72) {
    return { success: false, message: 'Password maksimal 72 karakter' }
  }

  const rows = await sql`
    SELECT password_hash FROM users WHERE id = ${session.user.id};
  `
  const row = rows[0] as { password_hash: string } | undefined
  if (!row) {
    return { success: false, message: 'Akun tidak ditemukan' }
  }

  const valid = await bcrypt.compare(oldPassword, row.password_hash)
  if (!valid) {
    return { success: false, message: 'Password lama salah' }
  }

  const newHash = await bcrypt.hash(newPassword, 10)
  await sql`
    UPDATE users SET password_hash = ${newHash}
    WHERE id = ${session.user.id};
  `

  return { success: true }
}
