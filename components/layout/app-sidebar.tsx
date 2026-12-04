'use client'

import Image from 'next/image'
import Link from 'next/link'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  useSidebar,
} from '@/components/ui/sidebar'
import { adminSidebarData } from './data/admin-sidebar-data'
import { marketingSidebarData } from './data/marketing-sidebar-data'
import { NavGroup } from './nav-group'
import { NavUser } from './nav-user'
import { type User, type NavGroup as NavGroupType } from './types'

type AppSidebarProps = {
  user?: User
}

export function AppSidebar({ user }: AppSidebarProps) {
  const { setOpenMobile } = useSidebar()
  const sidebarData = user?.role === 'marketing' ? marketingSidebarData : adminSidebarData
  const currentUser: User = user ?? sidebarData.user

  return (
    <Sidebar collapsible='icon' variant='inset'>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              size='lg'
              className='data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground'
              render={
                <Link
                  href={sidebarData.navGroups[0]?.items[0]?.url ?? '/admin'}
                  onClick={() => setOpenMobile(false)}
                  className='flex items-center gap-3 px-2'
                />
              }
            >
              <div className='flex size-8 shrink-0 items-center justify-center rounded-lg bg-background p-1 border shadow-xs'>
                <Image
                  src='/assets/logo_black.png'
                  alt='Tuscany Hills'
                  width={28}
                  height={28}
                  className='h-auto w-full object-contain dark:invert'
                />
              </div>
              <div className='grid flex-1 text-start text-sm leading-tight group-data-[collapsible=icon]:hidden'>
                <span className='truncate font-semibold'>Tuscany Hills</span>
                <span className='truncate text-xs text-muted-foreground'>
                  {user?.role === 'marketing' ? 'Marketing Dashboard' : 'Admin Dashboard'}
                </span>
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        {sidebarData.navGroups.map((group: NavGroupType) => (
          <NavGroup key={group.title} {...group} />
        ))}
      </SidebarContent>

      <SidebarFooter>
        <NavUser user={currentUser} />
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  )
}
