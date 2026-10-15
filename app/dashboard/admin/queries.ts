import sql from '@/lib/db'
import { DashboardStats } from './types'
import { unitStatusColors, customerStatusColors } from '@/lib/colors'

export async function getDashboardStats(): Promise<DashboardStats> {
  const [
    totalLeadsRes,
    totalBookingsRes,
    unitsSummaryRes,
    unitAvailabilityRes,
    leadsByStatusRes,
    marketingPerfRes,
    recentBookingsRes,
    totalRevenueRes,
  ] = await Promise.all([
    sql`SELECT COUNT(*)::int AS count FROM customer;`,
    sql`SELECT COUNT(*)::int AS count FROM booking WHERE status_booking = 'Active';`,
    sql`SELECT COUNT(*)::int AS count, COALESCE(SUM(harga_unit), 0)::float AS total_value FROM property_unit;`,
    sql`
      SELECT 
        u.status_unit, 
        COALESCE(c.cnt, 0)::int AS count
      FROM (
        SELECT 'available'::text AS status_unit UNION ALL
        SELECT 'reserved' UNION ALL
        SELECT 'sold'
      ) u
      LEFT JOIN (
        SELECT status_unit, COUNT(*)::int AS cnt FROM property_unit GROUP BY status_unit
      ) c ON u.status_unit = c.status_unit
      ORDER BY 
        CASE u.status_unit 
          WHEN 'available' THEN 1 
          WHEN 'reserved' THEN 2 
          WHEN 'sold' THEN 3 
        END
    `,
    sql`
      WITH statuses AS (
        SELECT 'New'::text AS status_customer UNION ALL
        SELECT 'Interested' UNION ALL
        SELECT 'Follow Up' UNION ALL
        SELECT 'Booking' UNION ALL
        SELECT 'Closed' UNION ALL
        SELECT 'Lost'
      )
      SELECT 
        s.status_customer, 
        COALESCE(c.cnt, 0)::int AS count
      FROM statuses s
      LEFT JOIN (
        SELECT status_customer, COUNT(*)::int AS cnt FROM customer GROUP BY status_customer
      ) c ON s.status_customer = c.status_customer
      ORDER BY 
        CASE s.status_customer 
          WHEN 'New' THEN 1 
          WHEN 'Interested' THEN 2 
          WHEN 'Follow Up' THEN 3 
          WHEN 'Booking' THEN 4 
          WHEN 'Closed' THEN 5 
          WHEN 'Lost' THEN 6 
        END
    `,
    sql`
      SELECT
        m.nama_marketing,
        COUNT(DISTINCT c.id)::int AS total_leads,
        COUNT(DISTINCT f.id)::int AS total_follow_up,
        COUNT(DISTINCT CASE WHEN c.status_customer = 'Booking' THEN c.id END)::int AS bookings,
        COUNT(DISTINCT CASE WHEN c.status_customer = 'Closed' THEN c.id END)::int AS closings
      FROM marketing m
      LEFT JOIN customer c ON c.marketing_id = m.id
      LEFT JOIN follow_up f ON f.customer_id = c.id
      GROUP BY m.id
      ORDER BY total_leads DESC, m.id ASC;
    `,
    sql`
      SELECT
        b.id,
        b.booking_code AS code,
        c.nama_customer,
        p.nomor_unit,
        b.status_booking AS status,
        b.tanggal_booking::text AS tanggal
      FROM booking b
      LEFT JOIN customer c ON b.customer_id = c.id
      LEFT JOIN property_unit p ON b.unit_id = p.id
      ORDER BY b.id DESC
      LIMIT 4;
    `,
    sql`
      SELECT COALESCE(SUM(pu.harga_unit), 0)::float AS total_revenue
      FROM (
        SELECT DISTINCT ON (b.unit_id) b.unit_id, pu.harga_unit
        FROM booking b
        JOIN property_unit pu ON b.unit_id = pu.id
        WHERE b.status_booking = 'Completed'
      ) pu;
    `,
  ])

  const unitAvailability = ((unitAvailabilityRes as unknown) as { status_unit: string; count: number }[]).map((row) => ({
    status: row.status_unit.charAt(0).toUpperCase() + row.status_unit.slice(1),
    count: row.count,
    fill: unitStatusColors[row.status_unit.toLowerCase()] || '#6b7280',
  }))

  const leadsByStatus = ((leadsByStatusRes as unknown) as { status_customer: string; count: number }[]).map((row) => ({
    status: row.status_customer,
    count: row.count,
    fill: customerStatusColors[row.status_customer] || '#9ca3af',
  }))

  return {
    totalLeads: totalLeadsRes[0]?.count || 0,
    activeBookings: totalBookingsRes[0]?.count || 0,
    totalUnits: unitsSummaryRes[0]?.count || 0,
    totalRevenuePotential: unitsSummaryRes[0]?.total_value || 0,
    totalRevenue: totalRevenueRes[0]?.total_revenue || 0,
    unitAvailability,
    leadsByStatus,
    marketingPerformance: marketingPerfRes as unknown as DashboardStats['marketingPerformance'],
    recentBookings: recentBookingsRes as unknown as DashboardStats['recentBookings'],
  }
}
