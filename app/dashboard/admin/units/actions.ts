'use server'

import { revalidatePath } from 'next/cache'
import sql from '@/lib/db'
import {
  cleanText,
  inList,
  isNonNegativeNumber,
  isPositiveNumber,
  isId,
  UNIT_STATUSES,
} from '@/lib/validation'
import { requireAdmin } from '@/lib/auth-helpers'

// Advisory lock serializing code generation for the property_unit table
const UNIT_CODE_LOCK = 7000000002

export async function createPropertyUnit(formData: {
  nomor_unit: string
  tipe_unit: string
  alamat_unit?: string
  luas_tanah: number
  luas_bangunan: number
  harga_unit: number
  status_unit?: string
  deskripsi?: string
}) {
  await requireAdmin();
  const nomor_unit = cleanText(formData.nomor_unit, 20)
  const tipe_unit = cleanText(formData.tipe_unit, 50)
  const alamat_unit = cleanText(formData.alamat_unit, 255)
  const deskripsi = cleanText(formData.deskripsi, 500)
  const status_unit = formData.status_unit || 'available'
  if (!nomor_unit) return { success: false, message: 'Nomor unit wajib diisi' }
  if (!tipe_unit) return { success: false, message: 'Tipe unit wajib diisi' }
  if (!isNonNegativeNumber(formData.luas_tanah)) return { success: false, message: 'Luas tanah tidak valid' }
  if (!isNonNegativeNumber(formData.luas_bangunan)) return { success: false, message: 'Luas bangunan tidak valid' }
  if (!isPositiveNumber(formData.harga_unit)) return { success: false, message: 'Harga unit harus lebih dari 0' }
  if (!inList(status_unit, UNIT_STATUSES)) return { success: false, message: 'Status unit tidak dikenal' }

  // ponytail: advisory lock serializes code-gen per table; if code collisions must be impossible even under manual DB edits, add a UNIQUE constraint on the code column instead.
  await sql.begin(async (tx) => {
    await tx`SELECT pg_advisory_xact_lock(${UNIT_CODE_LOCK})`
    const countRes = await tx`SELECT COUNT(*)::int AS cnt FROM property_unit;`
    const nextNum = (countRes[0]?.cnt || 0) + 1
    const unit_code = `UNT${String(nextNum).padStart(4, '0')}`

    await tx`
      INSERT INTO property_unit (
        unit_code,
        nomor_unit,
        tipe_unit,
        alamat_unit,
        luas_tanah,
        luas_bangunan,
        harga_unit,
        status_unit,
        deskripsi,
        created_at,
        updated_at
      ) VALUES (
        ${unit_code},
        ${nomor_unit},
        ${tipe_unit},
        ${alamat_unit || 'Cimenyan, Bandung'},
        ${formData.luas_tanah},
        ${formData.luas_bangunan},
        ${formData.harga_unit},
        ${status_unit},
        ${deskripsi || null},
        NOW(),
        NOW()
      );
    `

    return { unit_code }
  })

  revalidatePath('/dashboard/admin/units')
  return { success: true }
}

export async function updatePropertyUnit(
  id: number,
  formData: {
    nomor_unit: string
    tipe_unit: string
    alamat_unit?: string
    luas_tanah: number
    luas_bangunan: number
    harga_unit: number
    status_unit: string
    deskripsi?: string
  }
) {
  await requireAdmin();
  if (!isId(id)) return { success: false, message: 'ID tidak valid' }
  const nomor_unit = cleanText(formData.nomor_unit, 20)
  const tipe_unit = cleanText(formData.tipe_unit, 50)
  const alamat_unit = cleanText(formData.alamat_unit, 255)
  const deskripsi = cleanText(formData.deskripsi, 500)
  const status_unit = formData.status_unit
  if (!nomor_unit) return { success: false, message: 'Nomor unit wajib diisi' }
  if (!tipe_unit) return { success: false, message: 'Tipe unit wajib diisi' }
  if (!isNonNegativeNumber(formData.luas_tanah)) return { success: false, message: 'Luas tanah tidak valid' }
  if (!isNonNegativeNumber(formData.luas_bangunan)) return { success: false, message: 'Luas bangunan tidak valid' }
  if (!isPositiveNumber(formData.harga_unit)) return { success: false, message: 'Harga unit harus lebih dari 0' }
  if (!inList(status_unit, UNIT_STATUSES)) return { success: false, message: 'Status unit tidak dikenal' }

  await sql`
    UPDATE property_unit
    SET
      nomor_unit = ${nomor_unit},
      tipe_unit = ${tipe_unit},
      alamat_unit = ${alamat_unit || 'Cimenyan, Bandung'},
      luas_tanah = ${formData.luas_tanah},
      luas_bangunan = ${formData.luas_bangunan},
      harga_unit = ${formData.harga_unit},
      status_unit = ${status_unit},
      deskripsi = ${deskripsi || null},
      updated_at = NOW()
    WHERE id = ${id};
  `

  revalidatePath('/dashboard/admin/units')
  return { success: true }
}

export async function deletePropertyUnit(id: number) {
  await requireAdmin();
  if (!isId(id)) return { success: false, message: 'ID tidak valid' }
  await sql`DELETE FROM property_unit WHERE id = ${id};`
  revalidatePath('/dashboard/admin/units')
  return { success: true }
}
