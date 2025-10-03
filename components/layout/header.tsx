"use client"

import { Button } from "@/components/ui/button"
import { Menu, Bell, Moon } from "lucide-react"

interface HeaderProps {
  title: string
  subtitle?: string
  onMenuToggle: () => void
}

export function Header({ title, subtitle, onMenuToggle }: HeaderProps) {
  return (
    <header className="bg-card border-b border-border px-6 py-4" data-testid="header">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Button
            variant="ghost"
            size="sm"
            className="lg:hidden"
            onClick={onMenuToggle}
            data-testid="button-menu-toggle"
          >
            <Menu className="h-4 w-4" />
          </Button>
          <div>
            <h2 className="text-xl font-semibold text-foreground" data-testid="page-title">
              {title}
            </h2>
            {subtitle && (
              <p className="text-sm text-muted-foreground" data-testid="page-subtitle">
                {subtitle}
              </p>
            )}
          </div>
        </div>
        <div className="flex items-center space-x-4">
          <Button variant="ghost" size="sm" className="relative" data-testid="button-notifications">
            <Bell className="h-4 w-4" />
            <span className="absolute -top-1 -right-1 w-3 h-3 bg-destructive rounded-full" />
          </Button>
          <Button variant="ghost" size="sm" data-testid="button-theme-toggle">
            <Moon className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </header>
  )
}
