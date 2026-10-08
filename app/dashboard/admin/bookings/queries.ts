import sql from '@/lib/db'
import { Booking, CustomerOption, UnitOption } from './types'

export async function getBookings(): Promise<Booking[]> {
  const rows = await sql`
    SELECT 
      b.id,
      b.booking_code,
      b.customer_id,
      b.unit_id,
      b.tanggal_booking::text,
      b.status_booking,
      b.tanggal_pembatalan::text,
      b.alasan_pembatalan,
      c.nama_customer,
      c.nomor_telepon AS telepon_customer,
      p.nomor_unit,
      p.tipe_unit,
      p.harga_unit::float,
      m.nama_marketing,
      b.created_at::text,
      b.updated_at::text
    FROM booking b
    LEFT JOIN customer c ON b.customer_id = c.id
    LEFT JOIN property_unit p ON b.unit_id = p.id
    LEFT JOIN marketing m ON c.marketing_id = m.id
    ORDER BY b.id DESC;
  `
  return rows as unknown as Booking[]
}

export async function getBookingFormOptions(): Promise<{
  customers: CustomerOption[]
  units: UnitOption[]
}> {
  const [customers, units] = await Promise.all([
    sql`SELECT id, nama_customer, nomor_telepon FROM customer ORDER BY nama_customer ASC;`,
    sql`SELECT id, nomor_unit, tipe_unit, harga_unit::float, status_unit FROM property_unit ORDER BY nomor_unit ASC;`,
  ])

  return {
    customers: customers as unknown as CustomerOption[],
    units: units as unknown as UnitOption[],
  }
}
