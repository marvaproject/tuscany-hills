export type Customer = {
  id: number
  customer_code: string
  nama_customer: string
  nomor_telepon: string
  email: string | null
  alamat: string | null
  sumber_lead: string | null
  tanggal_lead_masuk: string
  status_customer: 'New' | 'Interested' | 'Follow Up' | 'Booking' | 'Closed' | string
  marketing_id: number | null
  nama_marketing: string | null
  created_at?: string
  updated_at?: string
}

export type MarketingOption = {
  id: number
  nama_marketing: string
}
