'use server'

import { revalidatePath } from 'next/cache'
import sql from '@/lib/db'
import {
  cleanText,
  isValidEmail,
  inList,
  isId,
  CUSTOMER_STATUSES,
  SOURCE_LEADS,
} from '@/lib/validation'
import { requireAdmin } from '@/lib/auth-helpers'

export async function createCustomer(formData: {
  nama_customer: string
  nomor_telepon: string
  email?: string
  alamat?: string
  sumber_lead?: string
  status_customer?: string
  marketing_id?: number | null
}) {
  await requireAdmin();
  const nama_customer = cleanText(formData.nama_customer, 100)
  const nomor_telepon = cleanText(formData.nomor_telepon, 20)
  const email = cleanText(formData.email, 100)
  const alamat = cleanText(formData.alamat, 255)
  const sumber_lead = formData.sumber_lead || 'WhatsApp'
  const status_customer = formData.status_customer || 'New'
  const marketing_id = formData.marketing_id ?? null
  if (!nama_customer) return { success: false, message: 'Nama customer wajib diisi' }
  if (!nomor_telepon) return { success: false, message: 'Nomor telepon wajib diisi' }
  if (email && !isValidEmail(email)) return { success: false, message: 'Email tidak valid' }
  if (!inList(sumber_lead, SOURCE_LEADS)) return { success: false, message: 'Sumber lead tidak dikenal' }
  if (!inList(status_customer, CUSTOMER_STATUSES)) return { success: false, message: 'Status customer tidak dikenal' }

  const seqRes = await sql`SELECT nextval('customer_code_seq') AS code_num`
  const customer_code = `CUS${String(seqRes[0].code_num).padStart(4, '0')}`

  await sql`
    INSERT INTO customer (
      customer_code,
      nama_customer,
      nomor_telepon,
      email,
      alamat,
      sumber_lead,
      tanggal_lead_masuk,
      status_customer,
      marketing_id,
      created_at,
      updated_at
    ) VALUES (
      ${customer_code},
      ${nama_customer},
      ${nomor_telepon},
      ${email || null},
      ${alamat || null},
      ${sumber_lead},
      CURRENT_DATE,
      ${status_customer},
      ${marketing_id || null},
      NOW(),
      NOW()
    );
  `

  revalidatePath('/dashboard/admin/customers')
  return { success: true }
}

export async function updateCustomer(
  id: number,
  formData: {
    nama_customer: string
    nomor_telepon: string
    email?: string
    alamat?: string
    sumber_lead?: string
    status_customer?: string
    marketing_id?: number | null
  }
) {
  await requireAdmin();
  if (!isId(id)) return { success: false, message: 'ID tidak valid' }
  const nama_customer = cleanText(formData.nama_customer, 100)
  const nomor_telepon = cleanText(formData.nomor_telepon, 20)
  const email = cleanText(formData.email, 100)
  const alamat = cleanText(formData.alamat, 255)
  const sumber_lead = formData.sumber_lead || 'WhatsApp'
  const status_customer = formData.status_customer || 'New'
  const marketing_id = formData.marketing_id ?? null
  if (!nama_customer) return { success: false, message: 'Nama customer wajib diisi' }
  if (!nomor_telepon) return { success: false, message: 'Nomor telepon wajib diisi' }
  if (email && !isValidEmail(email)) return { success: false, message: 'Email tidak valid' }
  if (!inList(sumber_lead, SOURCE_LEADS)) return { success: false, message: 'Sumber lead tidak dikenal' }
  if (!inList(status_customer, CUSTOMER_STATUSES)) return { success: false, message: 'Status customer tidak dikenal' }

  await sql`
    UPDATE customer
    SET
      nama_customer = ${nama_customer},
      nomor_telepon = ${nomor_telepon},
      email = ${email || null},
      alamat = ${alamat || null},
      sumber_lead = ${sumber_lead},
      status_customer = ${status_customer},
      marketing_id = ${marketing_id || null},
      updated_at = NOW()
    WHERE id = ${id};
  `

  revalidatePath('/dashboard/admin/customers')
  return { success: true }
}

export async function deleteCustomer(id: number) {
  await requireAdmin();
  if (!isId(id)) return { success: false, message: 'ID tidak valid' }

  try {
    const activeBooking = await sql`
      SELECT id FROM booking
      WHERE customer_id = ${id} AND status_booking = 'Active'
      LIMIT 1
    `
    if (activeBooking.length > 0) {
      return { success: false, message: 'Tidak dapat menghapus customer yang memiliki booking aktif. Batalkan booking terlebih dahulu.' }
    }

    await sql.begin(async (tx) => {
      // Hapus follow-up customer
      await tx`DELETE FROM follow_up WHERE customer_id = ${id};`
      // Hapus riwayat booking non-aktif
      await tx`DELETE FROM booking WHERE customer_id = ${id};`
      // Hapus customer
      await tx`DELETE FROM customer WHERE id = ${id};`
    })

    revalidatePath('/dashboard/admin/customers')
    return { success: true }
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : 'Gagal menghapus customer'
    return { success: false, message: errorMsg }
  }
}

export async function assignMarketing(customerId: number, marketingId: number | null) {
  await requireAdmin();
  if (!isId(customerId)) return { success: false, message: 'Customer ID tidak valid' }
  if (marketingId !== null && !isId(marketingId)) return { success: false, message: 'Marketing ID tidak valid' }

  await sql`
    UPDATE customer
    SET marketing_id = ${marketingId}, updated_at = NOW()
    WHERE id = ${customerId};
  `

  revalidatePath('/dashboard/admin/customers')
  return { success: true }
}