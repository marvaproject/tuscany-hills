'use client'

import { useState } from 'react'
import { ChevronsUpDown, KeyRound, LogOut } from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from '@/components/ui/sidebar'
import { SignOutDialog } from './sign-out-dialog'
import { ChangePasswordDialog } from './change-password-dialog'
import { type User } from './types'

type NavUserProps = {
  user: User
}

export function NavUser({ user }: NavUserProps) {
  const { isMobile } = useSidebar()
  const [openSignOut, setOpenSignOut] = useState(false)
  const [openChangePassword, setOpenChangePassword] = useState(false)

  return (
    <>
      <SidebarMenu>
        <SidebarMenuItem>
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <SidebarMenuButton
                  size='lg'
                  className='data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground justify-start gap-3 px-2'
                >
                  <div className='flex flex-col items-start'>
                    <span className='font-medium text-foreground truncate'>{user.name}</span>
                    <span className='text-xs text-muted-foreground truncate'>{user.email}</span>
                  </div>
                  <ChevronsUpDown className='size-4 ml-auto' />
                </SidebarMenuButton>
              }
            />
            <DropdownMenuContent align='end' sideOffset={4} className='w-56'>
              <DropdownMenuLabel className='px-2 py-1 font-medium'>
                {user.name}
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuGroup>
                <DropdownMenuItem
                  onClick={() => {
                    setOpenChangePassword(true)
                    setOpenSignOut(false)
                  }}
                >
                  <KeyRound className='size-4 mr-2' />
                  Ganti Password
                </DropdownMenuItem>
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
              <DropdownMenuGroup>
                <DropdownMenuItem
                  variant='destructive'
                  className='text-destructive focus:text-destructive'
                  onClick={() => {
                    setOpenSignOut(true)
                    setOpenChangePassword(false)
                  }}
                >
                  <LogOut className='size-4 mr-2' />
                  Keluar
                </DropdownMenuItem>
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </SidebarMenuItem>
      </SidebarMenu>
      <SignOutDialog open={openSignOut} onOpenChange={setOpenSignOut} />
      <ChangePasswordDialog open={openChangePassword} onOpenChange={setOpenChangePassword} />
    </>
  )
}