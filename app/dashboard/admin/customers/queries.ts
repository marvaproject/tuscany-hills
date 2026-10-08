import sql from '@/lib/db'
import { Customer, MarketingOption } from './types'

export async function getCustomers(): Promise<Customer[]> {
  const rows = await sql`
    SELECT 
      c.id,
      c.customer_code,
      c.nama_customer,
      c.nomor_telepon,
      c.email,
      c.alamat,
      c.sumber_lead,
      c.tanggal_lead_masuk::text,
      c.status_customer,
      c.marketing_id,
      m.nama_marketing,
      c.created_at::text,
      c.updated_at::text
    FROM customer c
    LEFT JOIN marketing m ON c.marketing_id = m.id
    ORDER BY c.id DESC;
  `
  return rows as unknown as Customer[]
}

export async function getMarketings(): Promise<MarketingOption[]> {
  const rows = await sql`
    SELECT id, nama_marketing
    FROM marketing
    ORDER BY id ASC;
  `
  return rows as unknown as MarketingOption[]
}
