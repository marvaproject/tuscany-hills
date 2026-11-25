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

    const seqRes = await sql`SELECT nextval('booking_code_seq') AS code_num`
    const booking_code = `BKG${String(seqRes[0].code_num).padStart(4, '0')}`

    await sql.begin(async (tx) => {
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

      await tx`
        UPDATE property_unit
        SET status_unit = 'reserved', updated_at = NOW()
        WHERE id = ${formData.unit_id};
      `;

      await tx`
        UPDATE customer
        SET status_customer = 'Booking', updated_at = NOW()
        WHERE id = ${formData.customer_id};
      `;
    });

    revalidatePath('/dashboard/marketing/bookings');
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

      await tx`
        UPDATE property_unit
        SET status_unit = 'available', updated_at = NOW()
        WHERE id = ${unitId};
      `;
    });

    revalidatePath('/dashboard/marketing/bookings');
    revalidatePath('/dashboard/marketing/customers');
    return { success: true };
  } catch (e: unknown) {
    const message = e instanceof Error ? e.message : 'Gagal membatalkan booking';
    return { success: false, message };
  }
}