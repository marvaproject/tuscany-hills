import { readFileSync } from 'node:fs'
import path from 'node:path'

// Vitest 4 does not auto-load .env.local here; parse it into process.env for
// tests that need it (DB tests). Only fills variables not already set.
const envPath = path.resolve(__dirname, '..', '.env.local')
for (const line of readFileSync(envPath, 'utf8').split('\n')) {
  const trimmed = line.trim()
  if (!trimmed || trimmed.startsWith('#')) continue
  const eq = trimmed.indexOf('=')
  if (eq === -1) continue
  const key = trimmed.slice(0, eq)
  let value = trimmed.slice(eq + 1).trim()
  if (/^["'].*["']$/.test(value)) value = value.slice(1, -1)
  if (process.env[key] === undefined) process.env[key] = value
}
