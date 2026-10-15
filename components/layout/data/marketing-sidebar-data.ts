import {
  LayoutDashboard,
  Users,
  UserCheck,
  BookmarkCheck,
} from 'lucide-react';
import { type SidebarData } from '../types';

export const marketingSidebarData: SidebarData = {
  user: {
    name: 'Marketing',
    email: 'marketing@tuscanyhills.id',
    avatar: '',
  },
  navGroups: [
    {
      title: 'Menu Utama',
      items: [
        {
          title: 'Dashboard',
          url: '/marketing',
          icon: LayoutDashboard,
        },
        {
          title: 'Customer',
          url: '/marketing/customers',
          icon: Users,
        },
        {
          title: 'Follow-up',
          url: '/marketing/follow-ups',
          icon: UserCheck,
        },
        {
          title: 'Booking',
          url: '/marketing/bookings',
          icon: BookmarkCheck,
        },
      ],
    },
  ],
};
