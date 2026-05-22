'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import {
  LayoutDashboard,
  FileText,
  Package,
  User,
  Settings,
  Users,
  BarChart3,
  ClipboardList,
  Send,
  Inbox,
  ChevronLeft,
  ChevronRight,
  LogOut,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { useSidebarCollapsed, useUIActions } from '@/stores'
import { useUser, useLogout } from '@/hooks'
import type { UserRole } from '@/types'

interface NavItem {
  label: string
  href: string
  icon: React.ComponentType<{ className?: string }>
  roles: UserRole[]
}

const navItems: NavItem[] = [
  // Buyer routes
  { label: 'Dashboard', href: '/buyer', icon: LayoutDashboard, roles: ['BUYER'] },
  { label: 'My RFQs', href: '/buyer/rfq', icon: FileText, roles: ['BUYER'] },
  { label: 'Create RFQ', href: '/buyer/rfq/new', icon: Send, roles: ['BUYER'] },
  { label: 'Orders', href: '/buyer/orders', icon: Package, roles: ['BUYER'] },
  { label: 'Profile', href: '/buyer/profile', icon: User, roles: ['BUYER'] },
  
  // Supplier routes
  { label: 'Dashboard', href: '/supplier', icon: LayoutDashboard, roles: ['SUPPLIER'] },
  { label: 'Available RFQs', href: '/supplier/rfq', icon: Inbox, roles: ['SUPPLIER'] },
  { label: 'My Quotes', href: '/supplier/quotes', icon: ClipboardList, roles: ['SUPPLIER'] },
  { label: 'Profile', href: '/supplier/profile', icon: User, roles: ['SUPPLIER'] },
  
  // Admin routes
  { label: 'Dashboard', href: '/admin', icon: LayoutDashboard, roles: ['ADMIN'] },
  { label: 'RFQ Queue', href: '/admin/rfq-queue', icon: ClipboardList, roles: ['ADMIN'] },
  { label: 'Suppliers', href: '/admin/suppliers', icon: Users, roles: ['ADMIN'] },
  { label: 'Analytics', href: '/admin/analytics', icon: BarChart3, roles: ['ADMIN'] },
  { label: 'Settings', href: '/admin/settings', icon: Settings, roles: ['ADMIN'] },
]

export function Sidebar() {
  const pathname = usePathname()
  const user = useUser()
  const logout = useLogout()
  const collapsed = useSidebarCollapsed()
  const { toggleSidebar } = useUIActions()

  const userRole = user?.role || 'BUYER'
  const filteredNavItems = navItems.filter((item) => item.roles.includes(userRole))

  return (
    <TooltipProvider delayDuration={0}>
      <motion.aside
        initial={false}
        animate={{ width: collapsed ? 72 : 256 }}
        transition={{ duration: 0.2, ease: 'easeInOut' }}
        className="fixed left-0 top-0 z-40 h-screen bg-sidebar border-r border-sidebar-border flex flex-col"
      >
        {/* Logo */}
        <div className="h-16 flex items-center justify-between px-4 border-b border-sidebar-border">
          <Link href="/" className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-sidebar-primary flex items-center justify-center flex-shrink-0">
              <span className="text-sidebar-primary-foreground font-bold text-sm">V</span>
            </div>
            <AnimatePresence>
              {!collapsed && (
                <motion.span
                  initial={{ opacity: 0, width: 0 }}
                  animate={{ opacity: 1, width: 'auto' }}
                  exit={{ opacity: 0, width: 0 }}
                  className="font-semibold text-sidebar-foreground overflow-hidden whitespace-nowrap"
                >
                  VendorWoo
                </motion.span>
              )}
            </AnimatePresence>
          </Link>
          
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleSidebar}
            className="h-8 w-8 text-sidebar-foreground hover:bg-sidebar-accent"
          >
            {collapsed ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <ChevronLeft className="h-4 w-4" />
            )}
          </Button>
        </div>

        {/* Navigation */}
        <ScrollArea className="flex-1 py-4">
          <nav className="px-2 space-y-1">
            {filteredNavItems.map((item) => {
              const isActive = pathname === item.href || 
                (item.href !== `/${userRole.toLowerCase()}` && pathname.startsWith(item.href))
              
              const NavLink = (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                      : 'text-sidebar-foreground hover:bg-sidebar-accent/50'
                  )}
                >
                  <item.icon className={cn('h-5 w-5 flex-shrink-0', isActive && 'text-sidebar-primary')} />
                  <AnimatePresence>
                    {!collapsed && (
                      <motion.span
                        initial={{ opacity: 0, width: 0 }}
                        animate={{ opacity: 1, width: 'auto' }}
                        exit={{ opacity: 0, width: 0 }}
                        className="overflow-hidden whitespace-nowrap"
                      >
                        {item.label}
                      </motion.span>
                    )}
                  </AnimatePresence>
                  {isActive && (
                    <motion.div
                      layoutId="activeNav"
                      className="absolute left-0 w-1 h-8 bg-sidebar-primary rounded-r-full"
                      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                    />
                  )}
                </Link>
              )

              if (collapsed) {
                return (
                  <Tooltip key={item.href}>
                    <TooltipTrigger asChild>{NavLink}</TooltipTrigger>
                    <TooltipContent side="right">
                      {item.label}
                    </TooltipContent>
                  </Tooltip>
                )
              }

              return NavLink
            })}
          </nav>
        </ScrollArea>

        {/* User section */}
        <div className="border-t border-sidebar-border p-4">
          {collapsed ? (
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={logout}
                  className="w-full text-sidebar-foreground hover:bg-sidebar-accent"
                >
                  <LogOut className="h-5 w-5" />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="right">Sign out</TooltipContent>
            </Tooltip>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="h-9 w-9 rounded-full bg-sidebar-accent flex items-center justify-center">
                  <span className="text-sm font-medium text-sidebar-accent-foreground">
                    {user?.email?.[0]?.toUpperCase() || 'U'}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-sidebar-foreground truncate">
                    {user?.email || 'User'}
                  </p>
                  <p className="text-xs text-muted-foreground capitalize">
                    {user?.role?.toLowerCase() || 'buyer'}
                  </p>
                </div>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={logout}
                className="w-full justify-start text-sidebar-foreground hover:bg-sidebar-accent"
              >
                <LogOut className="mr-2 h-4 w-4" />
                Sign out
              </Button>
            </div>
          )}
        </div>
      </motion.aside>
    </TooltipProvider>
  )
}
