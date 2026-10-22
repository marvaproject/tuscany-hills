'use server'

import { revalidatePath } from 'next/cache'
import sql from '@/lib/db'
import { requireMarketingId } from '@/lib/auth-helpers'
import {
  cleanText,
  isValidEmail,
  inList,
  CUSTOMER_STATUSES,
  SOURCE_LEADS,
} from '@/lib/validation'

export interface MarketingCustomerFormData {
  nama_customer: string
  nomor_telepon: string
  email?: string
  alamat?: string
  sumber_lead?: string
  status_customer?: string
}

export async function createMarketingCustomer(
  formData: MarketingCustomerFormData
) {
  const marketingId = await requireMarketingId()

  const nama_customer = cleanText(formData.nama_customer, 100)
  const nomor_telepon = cleanText(formData.nomor_telepon, 20)
  const email = cleanText(formData.email, 100)
  const alamat = cleanText(formData.alamat, 255)
  const sumber_lead = formData.sumber_lead || 'WhatsApp'
  const status_customer = formData.status_customer || 'New'
  if (!nama_customer) return { success: false, message: 'Nama customer wajib diisi' }
  if (!nomor_telepon) return { success: false, message: 'Nomor telepon wajib diisi' }
  if (email && !isValidEmail(email)) return { success: false, message: 'Email tidak valid' }
  if (!inList(sumber_lead, SOURCE_LEADS)) return { success: false, message: 'Sumber lead tidak dikenal' }
  if (!inList(status_customer, CUSTOMER_STATUSES)) return { success: false, message: 'Status customer tidak dikenal' }

  const countRes = await sql`SELECT COUNT(*)::int AS cnt FROM customer;`
  const nextNum = (countRes[0]?.cnt || 0) + 1
  const customer_code = `CUS${String(nextNum).padStart(4, '0')}`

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
      ${formData.nama_customer},
      ${formData.nomor_telepon},
      ${email || null},
      ${alamat || null},
      ${formData.sumber_lead || 'WhatsApp'},
      CURRENT_DATE,
      ${formData.status_customer || 'New'},
      ${marketingId},
      NOW(),
      NOW()
    );
  `

  revalidatePath('/marketing/customers')
  return { success: true }
}

export async function updateMarketingCustomer(
  id: number,
  formData: MarketingCustomerFormData
) {
  const marketingId = await requireMarketingId()

  const nama_customer = cleanText(formData.nama_customer, 100)
  const nomor_telepon = cleanText(formData.nomor_telepon, 20)
  const email = cleanText(formData.email, 100)
  const alamat = cleanText(formData.alamat, 255)
  const sumber_lead = formData.sumber_lead || 'WhatsApp'
  const status_customer = formData.status_customer || 'New'
  if (!nama_customer) return { success: false, message: 'Nama customer wajib diisi' }
  if (!nomor_telepon) return { success: false, message: 'Nomor telepon wajib diisi' }
  if (email && !isValidEmail(email)) return { success: false, message: 'Email tidak valid' }
  if (!inList(sumber_lead, SOURCE_LEADS)) return { success: false, message: 'Sumber lead tidak dikenal' }
  if (!inList(status_customer, CUSTOMER_STATUSES)) return { success: false, message: 'Status customer tidak dikenal' }

  const result = await sql`
    UPDATE customer
    SET
      nama_customer = ${formData.nama_customer},
      nomor_telepon = ${formData.nomor_telepon},
      email = ${email || null},
      alamat = ${alamat || null},
      sumber_lead = ${formData.sumber_lead || 'WhatsApp'},
      status_customer = ${formData.status_customer || 'New'},
      updated_at = NOW()
    WHERE id = ${id} AND marketing_id = ${marketingId};
  `

  if (result.count === 0) {
    return { success: false, message: 'Customer tidak ditemukan atau bukan milik Anda' }
  }

  revalidatePath('/marketing/customers')
  return { success: true }
}

export async function deleteMarketingCustomer(id: number) {
  const marketingId = await requireMarketingId()

  const result = await sql`
    DELETE FROM customer
    WHERE id = ${id} AND marketing_id = ${marketingId};
  `

  if (result.count === 0) {
    return { success: false, message: 'Customer tidak ditemukan atau bukan milik Anda' }
  }

  revalidatePath('/marketing/customers')
  return { success: true }
}
