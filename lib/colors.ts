export const unitStatusColors: Record<string, string> = {
  available: '#10b981',
  reserved: '#f59e0b',
  sold: '#f43f5e',
}

export const customerStatusColors: Record<string, string> = {
  New: '#3b82f6',
  Interested: '#eab308',
  'Follow Up': '#a855f7',
  Booking: '#f59e0b',
  Closed: '#10b981',
  Lost: '#ef4444',
}

export const bookingStatusColors: Record<string, string> = {
  Active: '#f59e0b',
  Completed: '#10b981',
  Cancelled: '#f43f5e',
}

export const marketingMetricColors = {
  bookings: '#f59e0b',
  closings: '#10b981',
}

export const unitStatusBadgeClasses: Record<string, string> = {
  available:
    'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300',
  reserved:
    'bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300',
  sold: 'bg-rose-50 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300',
}

export const customerStatusBadgeClasses: Record<string, string> = {
  New: 'bg-blue-50 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300',
  Interested:
    'bg-yellow-50 text-yellow-700 dark:bg-yellow-950/50 dark:text-yellow-300',
  'Follow Up':
    'bg-purple-50 text-purple-700 dark:bg-purple-950/50 dark:text-purple-300',
  Booking:
    'bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300',
  Closed:
    'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300',
  Lost: 'bg-red-50 text-red-700 dark:bg-red-950/50 dark:text-red-300',
}

export const bookingStatusBadgeClasses: Record<string, string> = {
  Active:
    'bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300',
  Completed:
    'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300',
  Cancelled:
    'bg-rose-50 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300',
}

export function getCustomerBadgeClasses(status: string): string {
  const direct = customerStatusBadgeClasses[status]
  if (direct) return direct
  const key = Object.keys(customerStatusBadgeClasses).find(
    (k) => k.toLowerCase() === status.toLowerCase()
  )
  return key ? customerStatusBadgeClasses[key] : ''
}

export function getBookingBadgeClasses(status: string): string {
  const direct = bookingStatusBadgeClasses[status]
  if (direct) return direct
  const key = Object.keys(bookingStatusBadgeClasses).find(
    (k) => k.toLowerCase() === (status || '').toLowerCase()
  )
  return key ? bookingStatusBadgeClasses[key] : ''
}

export function getUnitBadgeClasses(status: string): string {
  const key = (status || '').toLowerCase()
  return unitStatusBadgeClasses[key] || ''
}

export function getUnitFill(status: string): string {
  return unitStatusColors[(status || '').toLowerCase()] || '#6b7280'
}

export function getCustomerFill(status: string): string {
  return customerStatusColors[status] || '#9ca3af'
}

export const followUpStatusColors: Record<string, string> = {
  'Interested': '#10b981',
  'Considering': '#f59e0b',
  'Not Interested': '#ef4444',
}

export const followUpStatusBadgeClasses: Record<string, string> = {
  'Interested': 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300',
  'Considering': 'bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300',
  'Not Interested': 'bg-red-50 text-red-700 dark:bg-red-950/50 dark:text-red-300',
}

export function getFollowUpStatusBadgeClasses(status: string): string {
  const direct = followUpStatusBadgeClasses[status]
  if (direct) return direct
  const key = Object.keys(followUpStatusBadgeClasses).find(
    (k) => k.toLowerCase() === (status || '').toLowerCase()
  )
  return key ? followUpStatusBadgeClasses[key] : 'bg-gray-50 text-gray-700 dark:bg-gray-950/50 dark:text-gray-300'
}
