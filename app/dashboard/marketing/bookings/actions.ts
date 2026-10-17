'use server';

import { revalidatePath } from 'next/cache';
import sql from '@/lib/db';
import { requireMarketingId } from '@/lib/auth-helpers';
import {
  cleanText,
  isValidDate,
  inList,
  BOOKING_STATUSES,
} from '@/lib/validation';

// Advisory lock serializing code generation for the booking table
const BOOKING_CODE_LOCK = 7000000004;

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

    const tanggal_booking = cleanText(formData.tanggal_booking, 10);
    const status_booking = formData.status_booking || 'Active';
    if (!isValidDate(tanggal_booking)) {
      return { success: false, message: 'Tanggal tidak valid' };
    }
    if (!inList(status_booking, BOOKING_STATUSES)) {
      return { success: false, message: 'Status booking tidak dikenal' };
    }

    // ponytail: advisory lock serializes code-gen per table; if code collisions must be impossible even under manual DB edits, add a UNIQUE constraint on the code column instead.
    const { booking_code } = await sql.begin(async (tx) => {
      await tx`SELECT pg_advisory_xact_lock(${BOOKING_CODE_LOCK})`;
      const countRes = await tx`SELECT COUNT(*)::int AS cnt FROM booking;`;
      const nextNum = (countRes[0]?.cnt || 0) + 1;
      const booking_code = `BKG${String(nextNum).padStart(4, '0')}`;

      await tx`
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
          ${tanggal_booking},
          ${status_booking},
          NOW(),
          NOW()
        );
      `;

      // Mark property unit as reserved
      await tx`
        UPDATE property_unit
        SET status_unit = 'reserved', updated_at = NOW()
        WHERE id = ${formData.unit_id};
      `;

      // Update customer status to Booking
      await tx`
        UPDATE customer
        SET status_customer = 'Booking', updated_at = NOW()
        WHERE id = ${formData.customer_id};
      `;

      return { booking_code };
    });

    revalidatePath('/marketing/bookings');
    return { success: true, booking_code };
  } catch (e: unknown) {
    const message = e instanceof Error ? e.message : 'Gagal membuat booking';
    return { success: false, message };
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
    const alasan_pembatalan = cleanText(alasan, 500);
    if (!alasan_pembatalan) {
      return { success: false, message: 'Alasan wajib diisi' };
    }

    await sql.begin(async (tx) => {
      await tx`
        UPDATE booking
        SET
          status_booking = 'Cancelled',
          tanggal_pembatalan = CURRENT_DATE,
          alasan_pembatalan = ${alasan_pembatalan},
          updated_at = NOW()
        WHERE id = ${id};
      `;

      // Return unit back to available
      await tx`
        UPDATE property_unit
        SET status_unit = 'available', updated_at = NOW()
        WHERE id = ${unitId};
      `;
    });

    revalidatePath('/marketing/bookings');
    revalidatePath('/marketing/customers');
    return { success: true };
  } catch (e: unknown) {
    const message = e instanceof Error ? e.message : 'Gagal membatalkan booking';
    return { success: false, message };
  }
}
