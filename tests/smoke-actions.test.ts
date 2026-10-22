import { describe, it, expect, vi, beforeAll, afterAll, beforeEach } from 'vitest'
import postgres from 'postgres'

// Mock session with a mutable role: admin-action tests need 'admin', the
// marketing-action test needs 'marketing' (requireAdmin/requireMarketingId).
const mockRole = vi.hoisted(() => ({ value: 'admin' as 'admin' | 'marketing' }))
vi.mock('@/lib/auth', () => ({
  auth: vi.fn(async () => ({
    user: { id: 1, role: mockRole.value, marketingId: 1 },
  })),
}))

import { createCustomer } from '@/app/dashboard/admin/customers/actions'
import { createPropertyUnit } from '@/app/dashboard/admin/units/actions'
import { createBooking, cancelBooking } from '@/app/dashboard/admin/bookings/actions'
import { createMarketingBooking } from '@/app/dashboard/marketing/bookings/actions'

let sql: postgres.Sql

beforeAll(() => {
  const url = process.env.POSTGRES_URL
  if (!url) throw new Error('POSTGRES_URL is not set')
  sql = postgres(url, { ssl: 'require' })
})

afterAll(async () => {
  await sql.end()
})

describe('smoke: real server actions reject invalid input before touching the DB', () => {
  beforeEach(() => {
    mockRole.value = 'admin'
  })

  it('admin createPropertyUnit rejects negative price and bad status', async () => {
    const before = (await sql`SELECT COUNT(*)::int AS n FROM property_unit`)[0].n
    const badPrice = await createPropertyUnit({
      nomor_unit: 'SMK-1',
      tipe_unit: 'Rumah',
      luas_tanah: 100,
      luas_bangunan: 50,
      harga_unit: -5,
    })
    expect(badPrice).toEqual({ success: false, message: 'Harga unit harus lebih dari 0' })
    const badStatus = await createPropertyUnit({
      nomor_unit: 'SMK-1',
      tipe_unit: 'Rumah',
      luas_tanah: 100,
      luas_bangunan: 50,
      harga_unit: 1000000,
      status_unit: 'hacked',
    })
    expect(badStatus).toEqual({ success: false, message: 'Status unit tidak dikenal' })
    const after = (await sql`SELECT COUNT(*)::int AS n FROM property_unit`)[0].n
    expect(after).toBe(before)
  })

  it('admin createCustomer rejects blank name and invalid email', async () => {
    const before = (await sql`SELECT COUNT(*)::int AS n FROM customer`)[0].n
    const blank = await createCustomer({ nama_customer: '   ', nomor_telepon: '0812' })
    expect(blank).toEqual({ success: false, message: 'Nama customer wajib diisi' })
    const badEmail = await createCustomer({
      nama_customer: 'Smoke Test',
      nomor_telepon: '0812',
      email: 'bukan-email',
    })
    expect(badEmail).toEqual({ success: false, message: 'Email tidak valid' })
    const after = (await sql`SELECT COUNT(*)::int AS n FROM customer`)[0].n
    expect(after).toBe(before)
  })

  it('admin booking actions reject invalid date and empty cancel reason', async () => {
    const before = (await sql`SELECT COUNT(*)::int AS n FROM booking`)[0].n
    const badDate = await createBooking({
      customer_id: 1,
      unit_id: 1,
      tanggal_booking: '2024-02-30',
    })
    expect(badDate).toEqual({ success: false, message: 'Tanggal tidak valid' })
    const noReason = await cancelBooking(1, '   ')
    expect(noReason).toEqual({ success: false, message: 'Alasan wajib diisi' })
    const after = (await sql`SELECT COUNT(*)::int AS n FROM booking`)[0].n
    expect(after).toBe(before)
  })

  it('marketing createMarketingBooking: ownership guard and validation, no rows written', async () => {
    mockRole.value = 'marketing'
    const owned = await sql`
      SELECT id FROM customer WHERE marketing_id = 1 ORDER BY id LIMIT 1
    `
    expect(owned.length).toBeGreaterThan(0)
    const before = (await sql`SELECT COUNT(*)::int AS n FROM booking`)[0].n

    const notMine = await createMarketingBooking({
      customer_id: 999999999,
      unit_id: 1,
      tanggal_booking: '2026-10-17',
    })
    expect(notMine).toEqual({
      success: false,
      message: 'Customer tidak ditemukan atau bukan milik Anda',
    })

    const badDate = await createMarketingBooking({
      customer_id: owned[0].id,
      unit_id: 1,
      tanggal_booking: 'not-a-date',
    })
    expect(badDate).toEqual({ success: false, message: 'Tanggal tidak valid' })

    const after = (await sql`SELECT COUNT(*)::int AS n FROM booking`)[0].n
    expect(after).toBe(before)
  })
})
