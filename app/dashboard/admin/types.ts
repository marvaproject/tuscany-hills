export type DashboardStats = {
  totalLeads: number
  activeBookings: number
  totalUnits: number
  totalRevenuePotential: number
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
