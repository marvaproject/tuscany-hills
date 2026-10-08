'use server'

import { revalidatePath } from 'next/cache'
import sql from '@/lib/db'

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
  const countRes = await sql`SELECT COUNT(*)::int AS cnt FROM property_unit;`
  const nextNum = (countRes[0]?.cnt || 0) + 1
  const unit_code = `UNT${String(nextNum).padStart(4, '0')}`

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
      ${formData.nomor_unit},
      ${formData.tipe_unit},
      ${formData.alamat_unit || 'Cimenyan, Bandung'},
      ${formData.luas_tanah},
      ${formData.luas_bangunan},
      ${formData.harga_unit},
      ${formData.status_unit || 'available'},
      ${formData.deskripsi || null},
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
  await sql`
    UPDATE property_unit
    SET
      nomor_unit = ${formData.nomor_unit},
      tipe_unit = ${formData.tipe_unit},
      alamat_unit = ${formData.alamat_unit || 'Cimenyan, Bandung'},
      luas_tanah = ${formData.luas_tanah},
      luas_bangunan = ${formData.luas_bangunan},
      harga_unit = ${formData.harga_unit},
      status_unit = ${formData.status_unit},
      deskripsi = ${formData.deskripsi || null},
      updated_at = NOW()
    WHERE id = ${id};
  `

  revalidatePath('/dashboard/admin/units')
  return { success: true }
}

export async function deletePropertyUnit(id: number) {
  await sql`DELETE FROM property_unit WHERE id = ${id};`
  revalidatePath('/dashboard/admin/units')
  return { success: true }
}
