import sql from '@/lib/db'
import { PropertyUnit } from './types'

export async function getPropertyUnits(): Promise<PropertyUnit[]> {
  const rows = await sql`
    SELECT 
      id,
      unit_code,
      nomor_unit,
      tipe_unit,
      alamat_unit,
      luas_tanah::float,
      luas_bangunan::float,
      harga_unit::float,
      status_unit,
      deskripsi,
      created_at::text,
      updated_at::text
    FROM property_unit
    ORDER BY nomor_unit ASC, id ASC;
  `
  return rows as unknown as PropertyUnit[]
}
