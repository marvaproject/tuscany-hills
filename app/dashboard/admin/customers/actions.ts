'use server'

import { revalidatePath } from 'next/cache'
import sql from '@/lib/db'

export async function createCustomer(formData: {
  nama_customer: string
  nomor_telepon: string
  email?: string
  alamat?: string
  sumber_lead?: string
  status_customer?: string
  marketing_id?: number | null
}) {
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
      ${formData.marketing_id || null},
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
  await sql`
    UPDATE customer
    SET
      nama_customer = ${formData.nama_customer},
      nomor_telepon = ${formData.nomor_telepon},
      email = ${formData.email || null},
      alamat = ${formData.alamat || null},
      sumber_lead = ${formData.sumber_lead || 'WhatsApp'},
      status_customer = ${formData.status_customer || 'New'},
      marketing_id = ${formData.marketing_id || null},
      updated_at = NOW()
    WHERE id = ${id};
  `

  revalidatePath('/dashboard/admin/customers')
  return { success: true }
}

export async function deleteCustomer(id: number) {
  await sql`DELETE FROM customer WHERE id = ${id};`
  revalidatePath('/dashboard/admin/customers')
  return { success: true }
}

export async function assignMarketing(customerId: number, marketingId: number | null) {
  await sql`
    UPDATE customer
    SET marketing_id = ${marketingId}, updated_at = NOW()
    WHERE id = ${customerId};
  `
  revalidatePath('/dashboard/admin/customers')
  return { success: true }
}
