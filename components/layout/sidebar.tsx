"use client"

import { useAuth } from "@/components/auth/auth-provider"
import { USER_ROLES } from "@/lib/constants"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  Shield,
  LayoutDashboard,
  Server,
  AlertTriangle,
  ClipboardCheck,
  Bell,
  History,
  Users,
  Settings,
  LogOut,
} from "lucide-react"

interface SidebarProps {
  isOpen: boolean
  onClose: () => void
  currentPage?: string
  onNavigate?: (page: string) => void
}

export function Sidebar({ isOpen, onClose, currentPage = "dashboard", onNavigate }: SidebarProps) {
  const { user, logout, hasRole } = useAuth()

  const menuItems = [
    {
      path: "dashboard",
      label: "Dashboard",
      icon: LayoutDashboard,
      roles: ["admin", "security_officer", "staff", "auditor"],
    },
    { path: "assets", label: "Asset Inventory", icon: Server, roles: ["admin", "security_officer", "staff"] },
    { path: "risks", label: "Risk Register", icon: AlertTriangle, roles: ["admin", "security_officer", "staff"] },
    {
      path: "soa",
      label: "Statement of Applicability",
      icon: ClipboardCheck,
      roles: ["admin", "security_officer", "auditor"],
    },
    { path: "incidents", label: "Incidents", icon: Bell, roles: ["admin", "security_officer", "staff"] },
    { path: "audit-logs", label: "Audit Logs", icon: History, roles: ["admin", "security_officer", "auditor"] },
    { path: "users", label: "User Management", icon: Users, roles: ["admin", "security_officer"] },
  ]

  const filteredMenuItems = menuItems.filter((item) => hasRole(item.roles))

  const handleNavigation = (page: string) => {
    if (onNavigate) {
      onNavigate(page)
    }
    onClose()
  }

  return (
    <aside
      className={`w-64 bg-card border-r border-border flex-shrink-0 transition-transform duration-300 lg:translate-x-0 ${
        isOpen ? "translate-x-0" : "-translate-x-full"
      } lg:static fixed inset-y-0 left-0 z-50`}
      data-testid="sidebar"
    >
      <div className="flex flex-col h-full">
        {/* Logo and Brand */}
        <div className="flex items-center space-x-3 p-6 border-b border-border">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
            <Shield className="text-primary-foreground text-sm" />
          </div>
          <div>
            <h1 className="text-lg font-semibold text-foreground">SecureCore</h1>
            <p className="text-xs text-muted-foreground">ISMS Platform</p>
          </div>
        </div>

        {/* User Info */}
        <div className="p-4 border-b border-border">
          <div className="flex items-center space-x-3">
            <Avatar>
              <AvatarImage src="/placeholder.svg" alt={user?.username} />
              <AvatarFallback data-testid="user-avatar">{user?.username?.charAt(0).toUpperCase()}</AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-foreground truncate" data-testid="user-name">
                {user?.username}
              </p>
              <p className="text-xs text-muted-foreground" data-testid="user-role">
                {user?.role === USER_ROLES.ADMIN && "Administrator"}
                {user?.role === USER_ROLES.SECURITY_OFFICER && "Security Officer"}
                {user?.role === USER_ROLES.STAFF && "Staff"}
                {user?.role === USER_ROLES.AUDITOR && "Auditor"}
              </p>
            </div>
          </div>
        </div>

        {/* Navigation Menu */}
        <nav className="flex-1 p-4 space-y-1" data-testid="navigation-menu">
          {filteredMenuItems.map((item) => {
            const Icon = item.icon
            const isActive = currentPage === item.path

            return (
              <Button
                key={item.path}
                variant={isActive ? "default" : "ghost"}
                className={`w-full justify-start ${
                  isActive
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:text-foreground hover:bg-accent"
                }`}
                onClick={() => handleNavigation(item.path)}
                data-testid={`nav-${item.path}`}
              >
                <Icon className="w-5 h-5 mr-3" />
                <span>{item.label}</span>
                {item.path === "incidents" && (
                  <Badge variant="destructive" className="ml-auto" data-testid="incident-count">
                    3
                  </Badge>
                )}
              </Button>
            )
          })}
        </nav>

        {/* Footer Actions */}
        <div className="p-4 border-t border-border space-y-2">
          <Button variant="ghost" className="w-full justify-start" data-testid="button-settings">
            <Settings className="w-5 h-5 mr-3" />
            Settings
          </Button>
          <Button
            variant="ghost"
            className="w-full justify-start text-destructive hover:text-destructive"
            onClick={logout}
            data-testid="button-logout"
          >
            <LogOut className="w-5 h-5 mr-3" />
            Logout
          </Button>
        </div>
      </div>
    </aside>
  )
}
