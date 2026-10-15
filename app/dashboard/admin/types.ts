export type DashboardStats = {
  totalLeads: number
  activeBookings: number
  totalUnits: number
  totalRevenuePotential: number
  totalRevenue: number
  unitAvailability: {
    status: string
    count: number
    fill: string
  }[]
  leadsByStatus: {
    status: string
    count: number
    fill: string
  }[]
  marketingPerformance: {
    nama_marketing: string
    total_leads: number
    total_follow_up: number
    bookings: number
    closings: number
  }[]
  recentBookings: {
    id: number
    code: string
    nama_customer: string
    nomor_unit: string
    status: string
    tanggal: string
  }[]
}
