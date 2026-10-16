'use server'

import { revalidatePath } from 'next/cache'
import sql from '@/lib/db'
import { requireMarketingId } from '@/lib/auth-helpers'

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
      ${formData.email || null},
      ${formData.alamat || null},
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

  const result = await sql`
    UPDATE customer
    SET
      nama_customer = ${formData.nama_customer},
      nomor_telepon = ${formData.nomor_telepon},
      email = ${formData.email || null},
      alamat = ${formData.alamat || null},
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
