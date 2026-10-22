export const CUSTOMER_STATUSES = [
  'New',
  'Interested',
  'Follow Up',
  'Booking',
  'Closed',
  'Lost',
] as const

export const BOOKING_STATUSES = ['Active', 'Completed', 'Cancelled'] as const

export const UNIT_STATUSES = ['available', 'reserved', 'sold'] as const

export const FOLLOW_UP_METHODS = ['WhatsApp', 'Phone', 'Meeting'] as const

export const FOLLOW_UP_INTEREST = [
  'Interested',
  'Considering',
  'Not Interested',
] as const

export const SOURCE_LEADS = [
  'WhatsApp',
  'Instagram',
  'Referral',
  'Walk-in',
  'Website',
] as const

export function cleanText(value: unknown, maxLength: number): string {
  if (typeof value !== 'string') return ''
  return value.trim().slice(0, maxLength)
}

export function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
}

export function isValidDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const d = new Date(value + 'T00:00:00Z')
  if (isNaN(d.getTime())) return false
  // V8 normalizes out-of-range ISO days (2024-02-30 -> Mar 1), so also
  // round-trip the UTC components to reject impossible calendar dates.
  const [y, m, day] = value.split('-').map(Number)
  return d.getUTCFullYear() === y && d.getUTCMonth() + 1 === m && d.getUTCDate() === day
}

export function inList<T extends string>(
  value: string,
  list: readonly T[]
): boolean {
  return (list as readonly string[]).includes(value)
}

export function isNonNegativeNumber(value: unknown): boolean {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0
}

export function isPositiveNumber(value: unknown): boolean {
  return typeof value === 'number' && Number.isFinite(value) && value > 0
}

export function isId(value: unknown): boolean {
  return typeof value === 'number' && Number.isInteger(value) && value > 0;
}
