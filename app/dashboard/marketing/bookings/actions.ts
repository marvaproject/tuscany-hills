'use server';

import { auth } from '@/lib/auth';
import { revalidatePath } from 'next/cache';
import sql from '@/lib/db';

async function requireMarketingId(): Promise<number> {
  const session = await auth();
  if (!session || session.user.role !== 'marketing') {
    throw new Error('Unauthorized');
  }
  const marketingId = session.user.marketingId;
  if (!marketingId) throw new Error('Unauthorized');
  return marketingId;
}

export async function createMarketingBooking(formData: {
  customer_id: number;
  unit_id: number;
  tanggal_booking: string;
  status_booking?: string;
}) {
  try {
    const marketingId = await requireMarketingId();

    // Defense in depth: pastikan customer memang milik marketing yang login
    const ownerRows = await sql`
      SELECT id FROM customer WHERE id = ${formData.customer_id} AND marketing_id = ${marketingId};
    `;
    if (ownerRows.length === 0) {
      return { success: false, message: 'Customer tidak ditemukan atau bukan milik Anda' };
    }

    const countRes = await sql`SELECT COUNT(*)::int AS cnt FROM booking;`;
    const nextNum = (countRes[0]?.cnt || 0) + 1;
    const booking_code = `BKG${String(nextNum).padStart(4, '0')}`;

    await sql`
      INSERT INTO booking (
        booking_code,
        customer_id,
        unit_id,
        tanggal_booking,
        status_booking,
        created_at,
        updated_at
      ) VALUES (
        ${booking_code},
        ${formData.customer_id},
        ${formData.unit_id},
        ${formData.tanggal_booking},
        ${formData.status_booking || 'Active'},
        NOW(),
        NOW()
      );
    `;

    // Mark property unit as reserved
    await sql`
      UPDATE property_unit
      SET status_unit = 'reserved', updated_at = NOW()
      WHERE id = ${formData.unit_id};
    `;

    // Update customer status to Booking
    await sql`
      UPDATE customer
      SET status_customer = 'Booking', updated_at = NOW()
      WHERE id = ${formData.customer_id};
    `;

    revalidatePath('/marketing/bookings');
    return { success: true, booking_code };
  } catch (e: any) {
    return { success: false, message: e?.message || 'Gagal membuat booking' };
  }
}

export async function cancelMarketingBooking(id: number, alasan: string) {
  try {
    const marketingId = await requireMarketingId();

    // Defense in depth: pastikan booking ini milik customer dari marketing yang login
    const bookingRows = await sql`
      SELECT b.id, b.unit_id
      FROM booking b
      JOIN customer c ON b.customer_id = c.id
      WHERE b.id = ${id} AND c.marketing_id = ${marketingId};
    `;
    if (bookingRows.length === 0) {
      return { success: false, message: 'Booking tidak ditemukan atau bukan milik Anda' };
    }
    const unitId = bookingRows[0].unit_id;

    await sql`
      UPDATE booking
      SET
        status_booking = 'Cancelled',
        tanggal_pembatalan = CURRENT_DATE,
        alasan_pembatalan = ${alasan},
        updated_at = NOW()
      WHERE id = ${id};
    `;

    // Return unit back to available
    await sql`
      UPDATE property_unit
      SET status_unit = 'available', updated_at = NOW()
      WHERE id = ${unitId};
    `;

    revalidatePath('/marketing/bookings');
    revalidatePath('/marketing/customers');
    return { success: true };
  } catch (e: any) {
    return { success: false, message: e?.message || 'Gagal membatalkan booking' };
  }
}
