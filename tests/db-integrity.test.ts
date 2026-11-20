import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import postgres from 'postgres'

// Every test rolls back. Nothing in this file ever COMMITs the live dev DB.
let sql: postgres.Sql
let clientA: postgres.Sql
let clientB: postgres.Sql

beforeAll(() => {
  const url = process.env.POSTGRES_URL
  if (!url) throw new Error('POSTGRES_URL is not set (expected via .env.local)')
  // max:1 => single connection per client, so raw BEGIN/COMMIT/ROLLBACK
  // statements on the same client share one session (default pool clients
  // reject unsafe transaction statements).
  sql = postgres(url, { ssl: 'require' })
  clientA = postgres(url, { ssl: 'require', max: 1 })
  clientB = postgres(url, { ssl: 'require', max: 1 })
})

afterAll(async () => {
  await Promise.all([sql.end(), clientA.end(), clientB.end()])
})

async function runCodeGen(c: postgres.Sql): Promise<string> {
  // Uses nextval() directly — atomic under concurrency, no lock needed.
  const res = await c.unsafe("SELECT nextval('booking_code_seq') AS code_num")
  return `BKG${String(res[0].code_num).padStart(4, '0')}`
}

describe('live DB integrity (all mutations rolled back)', () => {
  it('booking code generation: sequence returns unique codes under concurrency', async () => {
    // 1) Concurrency: two concurrent nextval() calls return DIFFERENT codes.
    const [codeA, codeB] = await Promise.all([
      runCodeGen(clientA),
      runCodeGen(clientB),
    ])
    expect(codeA).toMatch(/^BKG\d{4}$/)
    expect(codeB).toMatch(/^BKG\d{4}$/)
    expect(codeA).not.toBe(codeB) // sequence is atomic, no collisions

    // 2) Gap-proof invariant: nextval() is always strictly ahead of the
    //    highest existing code, so deleted rows never cause collisions.
    const [seqVal] = await sql`SELECT nextval('booking_code_seq') AS code_num`
    const [maxCode] = await sql`
      SELECT MAX(SUBSTRING(booking_code FROM 4)::int) AS max_num
      FROM booking
    `
    const nextSequence = Number(seqVal.code_num)
    const maxExisting = maxCode.max_num ? Number(maxCode.max_num) : 0
    expect(nextSequence).toBeGreaterThan(maxExisting)
  })

  it('multi-write booking transaction rolls back atomically on failure', async () => {
    const [customer] = await sql`SELECT id FROM customer ORDER BY id LIMIT 1`
    const [unit] = await sql`SELECT id, status_unit FROM property_unit ORDER BY id LIMIT 1`
    if (!customer || !unit) throw new Error('test data missing: need a customer and a property_unit')
    const beforeStatus = unit.status_unit

    const testCode = 'BKGTEST' // fits varchar(10); real codes are BKG#### so no collision
    // clientA (max:1) hosts the raw BEGIN/ROLLBACK session; sql (pool) is used
    // only for read-only verification queries outside the transaction.
    await clientA.unsafe('BEGIN')
    try {
      await clientA.unsafe(
        `INSERT INTO booking (booking_code, customer_id, unit_id, tanggal_booking, status_booking, created_at, updated_at)
         VALUES ('${testCode}', ${customer.id}, ${unit.id}, CURRENT_DATE, 'Active', NOW(), NOW())`
      )
      await clientA.unsafe(
        `UPDATE property_unit SET status_unit = 'reserved', updated_at = NOW() WHERE id = ${unit.id}`
      )
      // Deliberate failure inside the same transaction (FK to nonexistent customer).
      await clientA.unsafe(
        `INSERT INTO booking (booking_code, customer_id, unit_id, tanggal_booking, status_booking, created_at, updated_at)
         VALUES ('BKG-DUP', 999999999, 999999999, CURRENT_DATE, 'Active', NOW(), NOW())`
      )
      // Unreachable: the INSERT above must raise an FK violation.
      throw new Error('expected FK violation was not raised')
    } catch (err) {
      await clientA.unsafe('ROLLBACK')
      if (!(err instanceof Error) || !/foreign key/i.test(err.message)) {
        throw new Error(`expected FK violation, got: ${err instanceof Error ? err.message : String(err)}`)
      }
    }

    const [inserted] = await sql`SELECT COUNT(*)::int AS n FROM booking WHERE booking_code = ${testCode}`
    const [afterStatus] = await sql`SELECT status_unit FROM property_unit WHERE id = ${unit.id}`
    expect(inserted.n).toBe(0)
    expect(afterStatus.status_unit).toBe(beforeStatus)
  })
})