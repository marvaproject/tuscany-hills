import sql from '@/lib/db';

export interface MarketingStats {
  totalLeads: number;
  totalClosings: number;
  totalAktif: number;
  akadPercent: number;
  topMarketing: Array<{ marketingId: number; nama: string; leads: number; total: number }>;
  byStatus: Array<{ status_customer: string; total: number }>; // milik sendiri
  pendingFollowUp: Array<{ id: number; customer_code: string; nama_customer: string; nomor_telepon: string; status_customer: string; last_follow_up: string | null }>; // milik sendiri
  recentFollowUp: Array<{ id: number; customer_id: number; tanggal_follow_up: string; metode_follow_up: string; status_minat: string | null; nama_customer: string }>; // milik sendiri
  activeBooking: Array<{ booking_code: string; customer_id: number; tanggal_booking: string; nomor_unit: string; status_booking: string; nama_customer: string }>; // milik sendiri
}

export async function getMarketingDashboardData(marketingId: number): Promise<MarketingStats> {
  // Hitung statistik untuk marketing tertentu
  const statsRow = await sql`
    SELECT
      COUNT(*)::int AS total_leads,
      COUNT(CASE WHEN c.status_customer = 'Closed' THEN 1 END)::int AS total_closings
    FROM customer c
    WHERE c.marketing_id = ${marketingId}
  `;
  const row = statsRow[0] as { total_leads: number; total_closings: number } | undefined;
  const totalLeads = row?.total_leads || 0;
  const totalClosings = row?.total_closings || 0;
  const totalAktif = totalLeads - totalClosings;
  const akadPercent = totalLeads > 0 ? Math.round((totalClosings / totalLeads) * 10000) / 100 : 0;

  // Ranking semua marketing berdasarkan jumlah closing
  const topMarketingRows = await sql`
    SELECT
      m.id AS marketing_id,
      m.nama_marketing AS nama,
      COUNT(c.id)::int AS leads,
      COUNT(CASE WHEN c.status_customer = 'Closed' THEN 1 END)::int AS total
    FROM marketing m
    LEFT JOIN customer c ON c.marketing_id = m.id
    GROUP BY m.id, m.nama_marketing
    ORDER BY total DESC, m.id ASC
  `;
  const topMarketing = (topMarketingRows as unknown as Array<{ marketing_id: number; nama: string; leads: number; total: number }>).map((r) => ({
    marketingId: r.marketing_id,
    nama: r.nama,
    leads: r.leads,
    total: r.total,
  }));

  // Customer milik sendiri per status
  const byStatusRows = await sql`
    SELECT c.status_customer, COUNT(*)::int AS total
    FROM customer c
    WHERE c.marketing_id = ${marketingId}
    GROUP BY c.status_customer
  `;
  const byStatus = (byStatusRows as unknown as Array<{ status_customer: string; total: number }>).map((r) => ({
    status_customer: r.status_customer,
    total: r.total,
  }));

  // Follow-up tertunda: milik sendiri tanpa follow-up 7 hari terakhir (atau belum pernah)
  const pendingRows = await sql`
    SELECT c.id, c.customer_code, c.nama_customer, c.nomor_telepon,
           c.status_customer, MAX(f.tanggal_follow_up) AS last_follow_up
    FROM customer c
    LEFT JOIN follow_up f ON f.customer_id = c.id
    WHERE c.marketing_id = ${marketingId}
      AND c.status_customer NOT IN ('Closed', 'Lost', 'Booking')
    GROUP BY c.id
    HAVING MAX(f.tanggal_follow_up) IS NULL
        OR MAX(f.tanggal_follow_up) < CURRENT_DATE - INTERVAL '7 days'
    ORDER BY MAX(f.tanggal_follow_up) ASC NULLS FIRST, c.created_at DESC
    LIMIT 5
  `;
  const pendingFollowUp = (pendingRows as unknown as Array<{ id: number; customer_code: string; nama_customer: string; nomor_telepon: string; status_customer: string; last_follow_up: string | null }>);

  // 5 follow-up terakhir milik sendiri
  const recentFollowUpRows = await sql`
    SELECT f.id, f.customer_id, f.tanggal_follow_up,
           f.metode_follow_up, f.status_minat, c.nama_customer
    FROM follow_up f
    JOIN customer c ON c.id = f.customer_id
    WHERE f.marketing_id = ${marketingId}
    ORDER BY f.tanggal_follow_up DESC, f.created_at DESC
    LIMIT 5
  `;
  const recentFollowUp = (recentFollowUpRows as unknown as Array<{ id: number; customer_id: number; tanggal_follow_up: string; metode_follow_up: string; status_minat: string | null; nama_customer: string }>);

  // Active booking milik sendiri (5 item)
  const activeBookingRows = await sql`
    SELECT b.booking_code, b.customer_id, b.tanggal_booking,
           b.status_booking, c.nama_customer, p.nomor_unit
    FROM booking b
    JOIN customer c ON c.id = b.customer_id
    LEFT JOIN property_unit p ON p.id = b.unit_id
    WHERE c.marketing_id = ${marketingId} AND b.status_booking = 'Active'
    ORDER BY b.tanggal_booking DESC, b.created_at DESC
    LIMIT 5
  `;
  const activeBooking = (activeBookingRows as unknown as Array<{ booking_code: string; customer_id: number; tanggal_booking: string; nomor_unit: string | null; status_booking: string; nama_customer: string }>).map((r) => ({
    booking_code: r.booking_code,
    customer_id: r.customer_id,
    tanggal_booking: r.tanggal_booking,
    nomor_unit: r.nomor_unit ?? '-',
    status_booking: r.status_booking,
    nama_customer: r.nama_customer,
  }));

  return {
    totalLeads,
    totalClosings,
    totalAktif,
    akadPercent,
    topMarketing,
    byStatus,
    pendingFollowUp,
    recentFollowUp,
    activeBooking,
  };
}
