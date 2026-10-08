import sql from '@/lib/db'
import { DashboardStats } from './types'

export async function getDashboardStats(): Promise<DashboardStats> {
  const [
    totalLeadsRes,
    totalBookingsRes,
    unitsSummaryRes,
    unitAvailabilityRes,
    leadsByStatusRes,
    marketingPerfRes,
    recentBookingsRes,
  ] = await Promise.all([
    sql`SELECT COUNT(*)::int AS count FROM customer;`,
    sql`SELECT COUNT(*)::int AS count FROM booking WHERE status_booking = 'Active';`,
    sql`SELECT COUNT(*)::int AS count, COALESCE(SUM(harga_unit), 0)::float AS total_value FROM property_unit;`,
    sql`SELECT status_unit, COUNT(*)::int AS count FROM property_unit GROUP BY status_unit;`,
    sql`SELECT status_customer, COUNT(*)::int AS count FROM customer GROUP BY status_customer;`,
    sql`
      SELECT 
        m.nama_marketing,
        COUNT(c.id)::int AS total_leads,
        COUNT(CASE WHEN c.status_customer = 'Booking' THEN 1 END)::int AS bookings,
        COUNT(CASE WHEN c.status_customer = 'Closed' THEN 1 END)::int AS closings
      FROM marketing m
      LEFT JOIN customer c ON c.marketing_id = m.id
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
      LIMIT 5;
    `,
  ])

  // Color mapping for units donut chart
  const unitColors: Record<string, string> = {
    available: '#10b981', // emerald-500
    reserved: '#f59e0b',  // amber-500
    sold: '#f43f5e',      // rose-500
  }

  const unitAvailability = ((unitAvailabilityRes as unknown) as { status_unit: string; count: number }[]).map((row) => ({
    status: row.status_unit.charAt(0).toUpperCase() + row.status_unit.slice(1),
    count: row.count,
    fill: unitColors[row.status_unit.toLowerCase()] || '#6b7280',
  }))

  // Color mapping for customer funnel/status
  const statusColors: Record<string, string> = {
    New: '#3b82f6',        // blue-500
    Interested: '#eab308', // yellow-500
    'Follow Up': '#a855f7',// purple-500
    Booking: '#14b8a6',    // teal-500
    Closed: '#10b981',     // emerald-500
  }

  const leadsByStatus = ((leadsByStatusRes as unknown) as { status_customer: string; count: number }[]).map((row) => ({
    status: row.status_customer,
    count: row.count,
    fill: statusColors[row.status_customer] || '#9ca3af',
  }))

  return {
    totalLeads: totalLeadsRes[0]?.count || 0,
    activeBookings: totalBookingsRes[0]?.count || 0,
    totalUnits: unitsSummaryRes[0]?.count || 0,
    totalRevenuePotential: unitsSummaryRes[0]?.total_value || 0,
    unitAvailability,
    leadsByStatus,
    marketingPerformance: marketingPerfRes as unknown as DashboardStats['marketingPerformance'],
    recentBookings: recentBookingsRes as unknown as DashboardStats['recentBookings'],
  }
}
