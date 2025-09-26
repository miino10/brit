"use client"

import {  Home, User, BookOpen, Calendar, UserCheck, LucideIcon } from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useUserRole, useUserSession } from "@/hooks/use-session"
import { Skeleton } from "@/components/ui/skeleton"

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
 
  SidebarRail,
} from "@/components/ui/sidebar"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"

interface NavSubItem {
  title: string;
  url: string;
}

interface NavItem {
  title: string;
  url: string;
  icon: LucideIcon;
  isDirect?: boolean;
  items?: NavSubItem[];
}

interface NavData {
  navMain: NavItem[];
}

const getNavData = (role: string = 'student'): NavData => {
  // Memoize the navigation data to prevent recalculation on every render
  const roleData = {
    admin: {
      hasAccess: true,
      navItems: [
        {
          title: "Students",
          url: "#",
          icon: User,
          items: [
            { title: "All Students", url: "/dashboard/students" },
        
          ],
        },
        {
          title: "Courses",
          url: "#",
          icon: BookOpen,
          items: [{ title: "All Courses", url: "/dashboard/courses" }],
        },
        {
          title: "Instructors",
          url: "#",
          icon: User,
          items: [{ title: "All Instructors", url: "/dashboard/instructors" }],
        },
        { title: "Timetable", url: "/dashboard/timetable", icon: Calendar },
      ]
    },
    instructor: {
      hasAccess: true,
      navItems: [
        { title: "Timetable", url: "/dashboard/timetable", icon: Calendar },
        { title: "Courses I Teach", url: "/dashboard/instructors/courses", icon: BookOpen },
        { title: "My Students", url: "/dashboard/instructors/students", icon: User },
      ]
    },
    student: {
      hasAccess: true,
      navItems: [
        { title: "Available Courses", url: "/dashboard/courses/available", icon: BookOpen },
        { title: "My Courses", url: "/dashboard/courses/enrolled", icon: UserCheck },
        { title: "Timetable", url: "/dashboard/timetable", icon: Calendar },
      ]
    }
  }

  const baseItems = [
    { title: "Dashboard", url: "/dashboard", icon: Home, isDirect: true },
    { title: "Profile", url: "/dashboard/profile", icon: User }
  ]

  const roleItems = roleData[role as keyof typeof roleData]?.navItems || []

  return {
    navMain: [...baseItems, ...roleItems]
  }
}

export const AppSidebar = () => {
  const pathname = usePathname()
  const { user, isLoading, error } = useUserSession()
  const userRole = useUserRole()
  const navData = getNavData(userRole)

  // Show loading skeleton while session is being fetched
  if (isLoading) {
    return (
      <Sidebar variant="inset">
        <SidebarHeader>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton size="lg" asChild>
                <Link href="/" className="flex items-center gap-2">
                  <div className="flex aspect-square size-12 items-center justify-center rounded-lg">
                    <Skeleton className="h-full w-full" />
                  </div>
                  <div className="grid flex-1 text-left text-sm leading-tight">
                    <Skeleton className="h-4 w-20" />
                    <Skeleton className="h-3 w-24 mt-1" />
                  </div>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Platform</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {[...Array(4)].map((_, i) => (
                  <SidebarMenuItem key={i}>
                    <SidebarMenuButton asChild>
                      <div className="flex items-center gap-2">
                        <Skeleton className="h-4 w-4" />
                        <Skeleton className="h-4 flex-1" />
                      </div>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton size="lg" asChild>
                <Link href="/" className="flex items-center gap-2">
                  <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
                    <span className="text-sm font-bold">←</span>
                  </div>
                  <div className="grid flex-1 text-left text-sm leading-tight">
                    <Skeleton className="h-4 w-16" />
                  </div>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
      </Sidebar>
    )
  }

  // Show error message if session fetch failed
  if (error) {
    return (
      <Sidebar variant="inset">
        <SidebarHeader>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton size="lg" asChild>
                <Link href="/" prefetch={false} className="flex items-center gap-2">
                  <div className="flex aspect-square size-12 items-center justify-center rounded-lg">
                    <img
                      src="/bri.webp"
                      alt="Britanica Logo"
                      className="h-full w-full object-contain"
                    />
                  </div>
                  <div className="grid flex-1 text-left text-sm leading-tight">
                    <span className="truncate font-semibold">Britanica</span>
                    <span className="truncate text-xs">English Institute</span>
                  </div>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Authentication Error</SidebarGroupLabel>
            <SidebarGroupContent>
              <div className="p-4 text-sm text-red-600">
                <p>{error}</p>
                <Link href="/login" className="text-blue-600 hover:underline mt-2 inline-block">
                  Go to Login
                </Link>
              </div>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton size="lg" asChild>
                <Link href="/" prefetch={false}>
                  <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
                    <span className="text-sm font-bold">←</span>
                  </div>
                  <div className="grid flex-1 text-left text-sm leading-tight">
                    <span className="truncate font-semibold">Back to Home</span>
                  </div>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
      </Sidebar>
    )
  }

  // Show login prompt if no user is authenticated
  if (!user) {
    return (
      <Sidebar variant="inset">
        <SidebarHeader>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton size="lg" asChild>
                <Link href="/" prefetch={false} className="flex items-center gap-2">
                  <div className="flex aspect-square size-12 items-center justify-center rounded-lg">
                    <img
                      src="/bri.webp"
                      alt="Britanica Logo"
                      className="h-full w-full object-contain"
                    />
                  </div>
                  <div className="grid flex-1 text-left text-sm leading-tight">
                    <span className="truncate font-semibold">Britanica</span>
                    <span className="truncate text-xs">English Institute</span>
                  </div>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Authentication Required</SidebarGroupLabel>
            <SidebarGroupContent>
              <div className="p-4 text-sm">
                <p className="mb-2">Please log in to access the dashboard.</p>
                <Link href="/login" className="text-blue-600 hover:underline">
                  Go to Login
                </Link>
              </div>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton size="lg" asChild>
                <Link href="/" prefetch={false} className="flex items-center gap-2">
                  <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
                    <span className="text-sm font-bold">←</span>
                  </div>
                  <div className="grid flex-1 text-left text-sm leading-tight">
                    <span className="truncate font-semibold">Back to Home</span>
                  </div>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
      </Sidebar>
    )
  }

  // User is authenticated, show normal sidebar with role-based navigation
  return (
    <Sidebar variant="inset">
        <SidebarHeader>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton size="lg" asChild>
                <Link href="/" prefetch={false} className="flex items-center gap-2">
                  <div className="flex aspect-square size-12 items-center justify-center rounded-lg">
                    <img
                      src="/bri.webp"
                      alt="Britanica Logo"
                      className="h-full w-full object-contain"
                    />
                  </div>
                  <div className="grid flex-1 text-left text-sm leading-tight">
                    <span className="truncate font-semibold">Britanica</span>
                    <span className="truncate text-xs">English Institute</span>
                  </div>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Platform</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navData.navMain.map((item: NavItem) => {
                const isActive = pathname === item.url
                const hasActiveChild = item.items?.some((subItem: NavSubItem) => pathname === subItem.url)

                // Handle direct links (like Dashboard) vs collapsible items
                if (item.isDirect || !item.items || item.items.length === 0) {
                  return (
                    <SidebarMenuItem key={item.title}>
                      <SidebarMenuButton asChild tooltip={item.title} isActive={isActive}>
                        <Link href={item.url} prefetch={true}>
                          {item.icon && <item.icon />}
                          <span>{item.title}</span>
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  )
                }

                // Handle collapsible items (like Students, Courses, etc.)
                return (
                  <Collapsible
                    key={item.title}
                    asChild
                    defaultOpen={isActive || hasActiveChild}
                    className="group/collapsible"
                  >
                    <SidebarMenuItem>
                      <CollapsibleTrigger asChild>
                        <SidebarMenuButton tooltip={item.title} isActive={isActive}>
                          {item.icon && <item.icon />}
                          <span>{item.title}</span>
                        </SidebarMenuButton>
                      </CollapsibleTrigger>
                      <CollapsibleContent>
                        <SidebarMenuSub>
                          {item.items?.map((subItem: NavSubItem) => (
                            <SidebarMenuSubItem key={subItem.title}>
                              <SidebarMenuSubButton asChild isActive={pathname === subItem.url}>
                                <Link href={subItem.url} prefetch={true}>
                                  <span>{subItem.title}</span>
                                </Link>
                              </SidebarMenuSubButton>
                            </SidebarMenuSubItem>
                          ))}
                        </SidebarMenuSub>
                      </CollapsibleContent>
                    </SidebarMenuItem>
                  </Collapsible>
                )
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" asChild>
              <Link href="/" prefetch={false} className="flex items-center gap-2">
                <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
                  <span className="text-sm font-bold">←</span>
                </div>
                <div className="grid flex-1 text-left text-sm leading-tight">
                  <span className="truncate font-semibold">Back to Home</span>
                </div>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}


