"use client"

import { useAuth } from "@/components/auth/auth-provider"
import { LoginPage } from "@/components/pages/login-page"
import { DashboardPage } from "@/components/pages/dashboard-page"
import { AssetsPage } from "@/components/pages/assets-page"
import { RisksPage } from "@/components/pages/risks-page"
import { SoAPage } from "@/components/pages/soa-page"
import { IncidentsPage } from "@/components/pages/incidents-page"
import { AuditLogsPage } from "@/components/pages/audit-logs-page"
import { UsersPage } from "@/components/pages/users-page"
import { RegisterPage } from "@/components/pages/register-page"
import { NotFoundPage } from "@/components/pages/not-found-page"
import { useState, useCallback } from "react"
import { ErrorBoundary } from "@/components/error-boundary"

type Page =
  | "dashboard"
  | "assets"
  | "risks"
  | "soa"
  | "incidents"
  | "audit-logs"
  | "users"
  | "login"
  | "register"
  | "not-found"

export function InfoSecApp() {
  const { isAuthenticated } = useAuth()
  const [currentPage, setCurrentPage] = useState<Page>("dashboard")

  const handleNavigation = useCallback((page: string) => {
    setCurrentPage(page as Page)
  }, [])

  if (!isAuthenticated) {
    return currentPage === "register" ? (
      <RegisterPage onNavigate={handleNavigation} />
    ) : (
      <LoginPage onNavigate={handleNavigation} />
    )
  }

  const renderPage = () => {
    switch (currentPage) {
      case "dashboard":
        return <DashboardPage onNavigate={handleNavigation} />
      case "assets":
        return <AssetsPage onNavigate={handleNavigation} />
      case "risks":
        return <RisksPage onNavigate={handleNavigation} />
      case "soa":
        return <SoAPage onNavigate={handleNavigation} />
      case "incidents":
        return <IncidentsPage onNavigate={handleNavigation} />
      case "audit-logs":
        return <AuditLogsPage onNavigate={handleNavigation} />
      case "users":
        return <UsersPage onNavigate={handleNavigation} />
      case "login":
        return <LoginPage onNavigate={handleNavigation} />
      case "register":
        return <RegisterPage onNavigate={handleNavigation} />
      default:
        return <NotFoundPage onNavigate={handleNavigation} />
    }
  }

  return <ErrorBoundary>{renderPage()}</ErrorBoundary>
}
