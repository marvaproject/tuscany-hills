import sql from '@/lib/db'
import { Marketing } from './types'

export async function getMarketingsWithStats(): Promise<Marketing[]> {
  const rows = await sql`
    SELECT 
      m.id,
      m.marketing_code,
      m.nama_marketing,
      m.nomor_telepon,
      m.email,
      m.assignment_order,
      COUNT(c.id)::int AS total_leads,
      COUNT(CASE WHEN c.status_customer = 'Booking' THEN 1 END)::int AS total_booking,
      COUNT(CASE WHEN c.status_customer = 'Closed' THEN 1 END)::int AS total_closed,
      m.created_at::text,
      m.updated_at::text
    FROM marketing m
    LEFT JOIN customer c ON c.marketing_id = m.id
    GROUP BY m.id
    ORDER BY m.assignment_order ASC, m.id ASC;
  `
  return rows as unknown as Marketing[]
}
