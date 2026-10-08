export type Booking = {
  id: number
  booking_code: string
  customer_id: number
  unit_id: number
  tanggal_booking: string
  status_booking: 'Active' | 'Cancelled' | 'Completed' | string
  tanggal_pembatalan: string | null
  alasan_pembatalan: string | null
  nama_customer: string
  telepon_customer: string
  nomor_unit: string
  tipe_unit: string
  harga_unit: number
  nama_marketing: string | null
  created_at?: string
  updated_at?: string
}

export type CustomerOption = {
  id: number
  nama_customer: string
  nomor_telepon: string
}

export type UnitOption = {
  id: number
  nomor_unit: string
  tipe_unit: string
  harga_unit: number
  status_unit: string
}
