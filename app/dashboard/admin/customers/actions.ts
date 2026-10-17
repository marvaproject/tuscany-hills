'use server'

import { revalidatePath } from 'next/cache'
import sql from '@/lib/db'
import {
  cleanText,
  isValidEmail,
  inList,
  CUSTOMER_STATUSES,
  SOURCE_LEADS,
} from '@/lib/validation'

// Advisory lock serializing code generation for the customer table
const CUSTOMER_CODE_LOCK = 7000000001

export async function createCustomer(formData: {
  nama_customer: string
  nomor_telepon: string
  email?: string
  alamat?: string
  sumber_lead?: string
  status_customer?: string
  marketing_id?: number | null
}) {
  const nama_customer = cleanText(formData.nama_customer, 255)
  const nomor_telepon = cleanText(formData.nomor_telepon, 30)
  const email = cleanText(formData.email, 255)
  const alamat = cleanText(formData.alamat, 500)
  const sumber_lead = formData.sumber_lead || 'WhatsApp'
  const status_customer = formData.status_customer || 'New'
  if (!nama_customer) return { success: false, message: 'Nama customer wajib diisi' }
  if (!nomor_telepon) return { success: false, message: 'Nomor telepon wajib diisi' }
  if (email && !isValidEmail(email)) return { success: false, message: 'Email tidak valid' }
  if (!inList(sumber_lead, SOURCE_LEADS)) return { success: false, message: 'Sumber lead tidak dikenal' }
  if (!inList(status_customer, CUSTOMER_STATUSES)) return { success: false, message: 'Status customer tidak dikenal' }

  // ponytail: advisory lock serializes code-gen per table; if code collisions must be impossible even under manual DB edits, add a UNIQUE constraint on the code column instead.
  await sql.begin(async (tx) => {
    await tx`SELECT pg_advisory_xact_lock(${CUSTOMER_CODE_LOCK})`
    const countRes = await tx`SELECT COUNT(*)::int AS cnt FROM customer;`
    const nextNum = (countRes[0]?.cnt || 0) + 1
    const customer_code = `CUS${String(nextNum).padStart(4, '0')}`

    await tx`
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
        ${formData.marketing_id || null},
        NOW(),
        NOW()
      );
    `

    return { customer_code }
  })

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
  const nama_customer = cleanText(formData.nama_customer, 255)
  const nomor_telepon = cleanText(formData.nomor_telepon, 30)
  const email = cleanText(formData.email, 255)
  const alamat = cleanText(formData.alamat, 500)
  const sumber_lead = formData.sumber_lead || 'WhatsApp'
  const status_customer = formData.status_customer || 'New'
  if (!nama_customer) return { success: false, message: 'Nama customer wajib diisi' }
  if (!nomor_telepon) return { success: false, message: 'Nomor telepon wajib diisi' }
  if (email && !isValidEmail(email)) return { success: false, message: 'Email tidak valid' }
  if (!inList(sumber_lead, SOURCE_LEADS)) return { success: false, message: 'Sumber lead tidak dikenal' }
  if (!inList(status_customer, CUSTOMER_STATUSES)) return { success: false, message: 'Status customer tidak dikenal' }

  await sql`
    UPDATE customer
    SET
      nama_customer = ${formData.nama_customer},
      nomor_telepon = ${formData.nomor_telepon},
      email = ${email || null},
      alamat = ${alamat || null},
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
