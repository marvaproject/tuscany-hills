import {
  LayoutDashboard,
  Users,
  UserCheck,
  Home,
  BookmarkCheck,
  History,
} from 'lucide-react'
import { type SidebarData } from '../types'

export const adminSidebarData: SidebarData = {
  user: {
    name: 'Admin',
    email: 'admin@tuscanyhills.id',
    avatar: '',
  },
  navGroups: [
    {
      title: 'Menu Utama',
      items: [
        {
          title: 'Dashboard',
          url: '/admin',
          icon: LayoutDashboard,
        },
        {
          title: 'Customer',
          url: '/admin/customers',
          icon: Users,
        },
        {
          title: 'Marketing',
          url: '/admin/marketings',
          icon: UserCheck,
        },
        {
          title: 'Unit Property',
          url: '/admin/units',
          icon: Home,
        },
        {
          title: 'Booking',
          url: '/admin/bookings',
          icon: BookmarkCheck,
        },
        {
          title: 'History Follow-up',
          url: '/admin/history',
          icon: History,
        },
      ],
    },
  ],
}
