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

  const seqRes = await sql`SELECT nextval('property_unit_code_seq') AS code_num`
  const unit_code = `UNT${String(seqRes[0].code_num).padStart(4, '0')}`

  await sql`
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

  try {
    const activeBooking = await sql`
      SELECT id FROM booking
      WHERE unit_id = ${id} AND status_booking = 'Active'
      LIMIT 1
    `
    if (activeBooking.length > 0) {
      return { success: false, message: 'Tidak dapat menghapus unit yang sedang dalam status booking aktif' }
    }

    await sql.begin(async (tx) => {
      // Lepas referensi di follow_up jika ada
      await tx`UPDATE follow_up SET unit_id = NULL WHERE unit_id = ${id};`
      // Hapus riwayat booking unit
      await tx`DELETE FROM booking WHERE unit_id = ${id};`
      // Hapus unit
      await tx`DELETE FROM property_unit WHERE id = ${id};`
    })

    revalidatePath('/dashboard/admin/units')
    return { success: true }
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : 'Gagal menghapus unit properti'
    return { success: false, message: errorMsg }
  }
}