import {
  LayoutDashboard,
  Users,
  UserCheck,
  Home,
  BookmarkCheck,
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
          url: '/dashboard/admin',
          icon: LayoutDashboard,
        },
        {
          title: 'Customer',
          url: '/dashboard/admin/customers',
          icon: Users,
        },
        {
          title: 'Marketing',
          url: '/dashboard/admin/marketings',
          icon: UserCheck,
        },
        {
          title: 'Unit Property',
          url: '/dashboard/admin/units',
          icon: Home,
        },
        {
          title: 'Booking',
          url: '/dashboard/admin/bookings',
          icon: BookmarkCheck,
        },
      ],
    },
  ],
}
