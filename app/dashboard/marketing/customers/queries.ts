import sql from '@/lib/db';

export interface CustomerRow {
  id: number;
  customer_code: string;
  nama_customer: string;
  nomor_telepon: string;
  email: string | null;
  status_customer: string;
  sumber_lead: string | null;
  alamat: string | null;
  marketing_name: string | null;
  tanggal_lead_masuk: string | null;
  last_follow_up: string | null;
  total_follow_up: number;
}

export async function getMarketingCustomers(marketingId: number, q?: string, status?: string, page?: number) {
  const PAGE_SIZE = 10;
  const offset = ((page || 1) - 1) * PAGE_SIZE;
  const searchQ = (q && q.trim() !== '') ? `%${q.trim()}%` : '%';
  const statusFilter = (status && status.trim() !== '' && status !== 'ALL') ? status.trim() : '';

  const rows = await sql`
    SELECT c.id, c.customer_code, c.nama_customer, c.nomor_telepon,
           c.email, c.status_customer, c.sumber_lead, c.alamat,
           m.nama_marketing AS marketing_name,
           c.tanggal_lead_masuk,
           MAX(f.tanggal_follow_up) AS last_follow_up,
           COUNT(f.id)::int AS total_follow_up
    FROM customer c
    LEFT JOIN marketing m ON m.id = c.marketing_id
    LEFT JOIN follow_up f ON f.customer_id = c.id
    WHERE c.marketing_id = ${marketingId}
      AND (${!q || q.trim() === ''} OR c.nama_customer ILIKE ${searchQ}
           OR c.nomor_telepon ILIKE ${searchQ}
           OR c.customer_code ILIKE ${searchQ})
      AND (${!statusFilter || statusFilter === ''} OR c.status_customer = ${statusFilter || ''})
    GROUP BY c.id, c.customer_code, c.nama_customer, c.nomor_telepon,
             c.email, c.status_customer, c.sumber_lead, c.alamat,
             m.nama_marketing, c.tanggal_lead_masuk
    ORDER BY c.created_at DESC
    LIMIT ${PAGE_SIZE} OFFSET ${offset}
  `;

  const countRows = await sql`
    SELECT COUNT(*)::int AS count FROM customer c
    WHERE c.marketing_id = ${marketingId}
      AND (${!q || q.trim() === ''} OR c.nama_customer ILIKE ${searchQ}
           OR c.nomor_telepon ILIKE ${searchQ}
           OR c.customer_code ILIKE ${searchQ})
      AND (${!statusFilter || statusFilter === ''} OR c.status_customer = ${statusFilter || ''})
  `;

  const total = (countRows[0] as { count: number })?.count || 0;
  return { rows: rows as unknown as CustomerRow[], total };
}
