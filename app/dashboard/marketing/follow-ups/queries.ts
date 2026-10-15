import sql from '@/lib/db'

export interface FollowUpHistoryRow {
  id: number
  follow_up_code: string
  customer_id: number
  marketing_id: number
  unit_id: number | null
  tanggal_follow_up: string
  metode_follow_up: string
  catatan_follow_up: string | null
  status_minat: string | null
  created_at: string | null
  updated_at: string | null
  nama_customer: string
}

export async function getFollowUpHistory(marketingId: number) {
  return await sql`
    SELECT
      f.*, c.nama_customer
    FROM follow_up f
    JOIN customer c ON c.id = f.customer_id
    WHERE f.marketing_id = ${marketingId}
    ORDER BY f.tanggal_follow_up DESC, f.created_at DESC
  `
}
