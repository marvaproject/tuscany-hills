import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import postgres from 'postgres'

const BOOKING_CODE_LOCK = 7000000004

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
  // ponytail: BEGIN/advisory-lock/count/ROLLBACK mirrors
  // app/dashboard/admin/bookings/actions.ts; raw BEGIN/ROLLBACK (never COMMIT)
  // keeps the test read-only. Under Postgres MVCC, a rolled-back tx cannot see
  // another uncommitted tx, so identical read-only snapshots return identical
  // codes — that is the repro of the pre-fix race.
  await c.unsafe('BEGIN')
  try {
    await c.unsafe('SELECT pg_advisory_xact_lock(7000000004)')
    const res = await c.unsafe('SELECT COUNT(*)::int AS cnt FROM booking')
    const nextNum = (res[0]?.cnt || 0) + 1
    return `BKG${String(nextNum).padStart(4, '0')}`
  } finally {
    await c.unsafe('ROLLBACK')
  }
}

describe('live DB integrity (all mutations rolled back)', () => {
  it('booking code generation: unserialized generation collides, advisory lock serializes', async () => {
    // 1) Race repro: two concurrent unserialized readers read the same
    //    committed snapshot and would generate the SAME code.
    const [codeA, codeB] = await Promise.all([
      runCodeGen(clientA),
      runCodeGen(clientB),
    ])
    expect(codeA).toMatch(/^BKG\d{4}$/)
    expect(codeB).toBe(codeA) // both read the same committed count -> collision

    // 2) Advisory-lock mutual exclusion: while one session holds the xact
    //    lock, a second session's lock call blocks until the first releases.
    const start = Date.now()
    const holdAndRelease = (async () => {
      await clientA.unsafe('BEGIN')
      await clientA.unsafe(`SELECT pg_advisory_xact_lock(${BOOKING_CODE_LOCK})`)
      const heldAt = Date.now() - start
      await new Promise((r) => setTimeout(r, 500))
      await clientA.unsafe('ROLLBACK')
      return heldAt
    })()
    const wait = (async () => {
      await new Promise((r) => setTimeout(r, 100)) // let A acquire the lock first
      await clientB.unsafe('BEGIN')
      await clientB.unsafe(`SELECT pg_advisory_xact_lock(${BOOKING_CODE_LOCK})`)
      const acquiredAt = Date.now() - start
      await clientB.unsafe('ROLLBACK')
      return acquiredAt
    })()
    const [aHeldAt, bAcquiredAt] = await Promise.all([holdAndRelease, wait])
    // Session B could not acquire the lock while A held it.
    expect(bAcquiredAt).toBeGreaterThanOrEqual(aHeldAt + 300)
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
