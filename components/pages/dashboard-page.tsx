"use client"

import { useQuery } from "@tanstack/react-query"
import { MainLayout } from "@/components/layout/main-layout"
import { MetricCard } from "@/components/dashboard/metric-card"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Server, AlertTriangle, Bug, Shield, Plus, Bell, Download } from "lucide-react"
import type { DashboardMetrics } from "@/lib/types"
import { api } from "@/lib/api-client"

interface DashboardPageProps {
  onNavigate: (page: string) => void
}

export function DashboardPage({ onNavigate }: DashboardPageProps) {
  const { data: metrics, isLoading } = useQuery<DashboardMetrics>({
    queryKey: ["dashboard-metrics"],
    queryFn: () => api.get("/api/dashboard/metrics"),
    staleTime: 5 * 60 * 1000, // 5 minutes
  })

  if (isLoading) {
    return (
      <MainLayout
        title="Security Dashboard"
        subtitle="Overview of your information security posture"
        currentPage="dashboard"
        onNavigate={onNavigate}
      >
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-32 bg-muted animate-pulse rounded-lg" />
            ))}
          </div>
        </div>
      </MainLayout>
    )
  }

  if (!metrics) {
    return (
      <MainLayout
        title="Security Dashboard"
        subtitle="Overview of your information security posture"
        currentPage="dashboard"
        onNavigate={onNavigate}
      >
        <div className="text-center py-8">
          <p className="text-muted-foreground">Failed to load dashboard metrics</p>
        </div>
      </MainLayout>
    )
  }

  return (
    <MainLayout
      title="Security Dashboard"
      subtitle="Overview of your information security posture"
      currentPage="dashboard"
      onNavigate={onNavigate}
    >
      <div className="space-y-6">
        {/* Key Metrics Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <MetricCard
            title="Total Assets"
            value={metrics.totalAssets}
            change={{
              value: "+12%",
              direction: "up",
              label: "from last month",
            }}
            icon={Server}
            variant="primary"
          />

          <MetricCard
            title="Open Risks"
            value={metrics.openRisks}
            change={{
              value: "-8%",
              direction: "down",
              label: "from last month",
            }}
            icon={AlertTriangle}
            variant="warning"
          />

          <MetricCard
            title="Critical Vulnerabilities"
            value={metrics.criticalVulnerabilities}
            change={{
              value: "+2",
              direction: "up",
              label: "from last week",
            }}
            icon={Bug}
            variant="danger"
          />

          <MetricCard
            title="Compliance Score"
            value={`${metrics.complianceScore}%`}
            change={{
              value: "+5%",
              direction: "up",
              label: "improvement",
            }}
            icon={Shield}
            variant="success"
          />
        </div>

        {/* Charts and Tables Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardContent className="p-6">
              <h3 className="text-lg font-semibold mb-4">Risk Distribution</h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Critical</span>
                  <span className="text-sm font-medium text-destructive">{metrics.riskDistribution.critical}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">High</span>
                  <span className="text-sm font-medium text-chart-1">{metrics.riskDistribution.high}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Medium</span>
                  <span className="text-sm font-medium text-chart-3">{metrics.riskDistribution.medium}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Low</span>
                  <span className="text-sm font-medium text-chart-2">{metrics.riskDistribution.low}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <h3 className="text-lg font-semibold mb-4">Recent Incidents</h3>
              <div className="space-y-3">
                {metrics.recentIncidents.map((incident) => (
                  <div key={incident.id} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                    <div>
                      <p className="text-sm font-medium">{incident.title}</p>
                      <p className="text-xs text-muted-foreground">{incident.category}</p>
                    </div>
                    <div className="text-right">
                      <span
                        className={`text-xs px-2 py-1 rounded-full ${
                          incident.severity === "critical"
                            ? "bg-destructive/10 text-destructive"
                            : incident.severity === "high"
                              ? "bg-chart-1/10 text-chart-1"
                              : "bg-chart-3/10 text-chart-3"
                        }`}
                      >
                        {incident.severity}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <Card data-testid="quick-actions">
          <CardContent className="p-6">
            <h3 className="text-lg font-semibold text-foreground mb-4">Quick Actions</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <Button
                variant="outline"
                className="flex items-center space-x-3 p-4 h-auto text-left justify-start bg-transparent"
                onClick={() => onNavigate("assets")}
                data-testid="action-add-asset"
              >
                <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                  <Plus className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-sm font-medium text-foreground">Add New Asset</p>
                  <p className="text-xs text-muted-foreground">Register IT asset</p>
                </div>
              </Button>

              <Button
                variant="outline"
                className="flex items-center space-x-3 p-4 h-auto text-left justify-start bg-transparent"
                onClick={() => onNavigate("risks")}
                data-testid="action-report-risk"
              >
                <div className="w-10 h-10 bg-chart-1/10 rounded-lg flex items-center justify-center">
                  <AlertTriangle className="h-5 w-5 text-chart-1" />
                </div>
                <div>
                  <p className="text-sm font-medium text-foreground">Report Risk</p>
                  <p className="text-xs text-muted-foreground">Create risk entry</p>
                </div>
              </Button>

              <Button
                variant="outline"
                className="flex items-center space-x-3 p-4 h-auto text-left justify-start bg-transparent"
                onClick={() => onNavigate("incidents")}
                data-testid="action-report-incident"
              >
                <div className="w-10 h-10 bg-destructive/10 rounded-lg flex items-center justify-center">
                  <Bell className="h-5 w-5 text-destructive" />
                </div>
                <div>
                  <p className="text-sm font-medium text-foreground">Report Incident</p>
                  <p className="text-xs text-muted-foreground">Log security event</p>
                </div>
              </Button>

              <Button
                variant="outline"
                className="flex items-center space-x-3 p-4 h-auto text-left justify-start bg-transparent"
                onClick={() => onNavigate("audit-logs")}
                data-testid="action-export-logs"
              >
                <div className="w-10 h-10 bg-chart-2/10 rounded-lg flex items-center justify-center">
                  <Download className="h-5 w-5 text-chart-2" />
                </div>
                <div>
                  <p className="text-sm font-medium text-foreground">Export Logs</p>
                  <p className="text-xs text-muted-foreground">Download audit trail</p>
                </div>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  )
}
