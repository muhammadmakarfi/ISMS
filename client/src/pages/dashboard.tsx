import { useQuery } from "@tanstack/react-query"
import { MainLayout } from "@/components/layout/main-layout"
import { MetricCard } from "@/components/dashboard/metric-card"
import { RiskChart } from "@/components/dashboard/risk-chart"
import { RecentIncidents } from "@/components/dashboard/recent-incidents"
import { AssetOverview } from "@/components/dashboard/asset-overview"
import { SoAStatus } from "@/components/dashboard/soa-status"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Server, AlertTriangle, Bug, Shield, Plus, Bell, Download } from "lucide-react"
import type { DashboardMetrics } from "@/lib/schema"

export default function Dashboard() {
  const { data: metrics, isLoading } = useQuery<DashboardMetrics>({
    queryKey: ["/api/dashboard/metrics"],
  })

  const { data: assets = [] } = useQuery({
    queryKey: ["/api/assets"],
  })

  if (isLoading) {
    return (
      <MainLayout title="Security Dashboard" subtitle="Overview of your information security posture">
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

  return (
    <MainLayout title="Security Dashboard" subtitle="Overview of your information security posture">
      <div className="space-y-6">
        {/* Key Metrics Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <MetricCard
            title="Total Assets"
            value={metrics?.totalAssets || 0}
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
            value={metrics?.openRisks || 0}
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
            value={metrics?.criticalVulnerabilities || 0}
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
            value={`${metrics?.complianceScore || 0}%`}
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
          <RiskChart riskDistribution={metrics?.riskDistribution || { critical: 0, high: 0, medium: 0, low: 0 }} />
          <RecentIncidents incidents={metrics?.recentIncidents || []} />
        </div>

        {/* Asset Overview and SoA Status */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <AssetOverview assets={assets} />
          <SoAStatus
            soaCompliance={
              metrics?.soaCompliance || { percentage: 0, implemented: 0, partial: 0, planned: 0, notApplicable: 0 }
            }
          />
        </div>

        {/* Quick Actions */}
        <Card data-testid="quick-actions">
          <CardContent className="p-6">
            <h3 className="text-lg font-semibold text-foreground mb-4">Quick Actions</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <Button
                variant="outline"
                className="flex items-center space-x-3 p-4 h-auto text-left justify-start bg-transparent"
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
