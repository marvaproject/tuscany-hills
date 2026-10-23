import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { auth } from '@/lib/auth'
import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar'
import { AppSidebar } from '@/components/layout/app-sidebar'
import { TooltipProvider } from '@/components/ui/tooltip'
import { cn } from '@/lib/utils'
import type { Metadata } from 'next'

export const instant = false

export const metadata: Metadata = {
  title: {
    template: '%s | Tuscany Hills Marketing',
    default: 'Dashboard Marketing',
  },
  description: 'Panel marketing Tuscany Hills',
}

export default async function MarketingDashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await auth()

  if (!session || session.user.role !== 'marketing') {
    redirect('/login')
  }

  const cookieStore = await cookies()
  const defaultOpen = cookieStore.get('sidebar_state')?.value !== 'false'

  const user = {
    name: session.user.name || 'Marketing',
    email: session.user.email || 'marketing@tuscanyhills.id',
    avatar: '',
    role: session.user.role,
  }

  return (
    <TooltipProvider>
      <SidebarProvider defaultOpen={defaultOpen}>
        <AppSidebar user={user} />
        <SidebarInset
          className={cn(
            '@container/content',
            'peer-data-[variant=inset]:min-h-[calc(100svh-1rem)]'
          )}
        >
          {children}
        </SidebarInset>
      </SidebarProvider>
    </TooltipProvider>
  )
}
