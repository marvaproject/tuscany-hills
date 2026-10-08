export type PropertyUnit = {
  id: number
  unit_code: string
  nomor_unit: string
  tipe_unit: string
  alamat_unit: string | null
  luas_tanah: number
  luas_bangunan: number
  harga_unit: number
  status_unit: 'available' | 'reserved' | 'sold' | string
  deskripsi: string | null
  created_at?: string
  updated_at?: string
}
