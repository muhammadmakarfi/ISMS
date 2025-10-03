import { type NextRequest, NextResponse } from "next/server"
import type { DashboardMetrics } from "@/lib/types"

export async function GET(request: NextRequest) {
  try {
    // Mock dashboard metrics - replace with actual database queries
    const metrics: DashboardMetrics = {
      totalAssets: 142,
      openRisks: 23,
      criticalVulnerabilities: 5,
      complianceScore: 87,
      riskDistribution: {
        critical: 5,
        high: 12,
        medium: 18,
        low: 8,
      },
      recentIncidents: [
        {
          id: "inc-1",
          title: "Suspicious Login Attempt",
          description: "Multiple failed login attempts detected from IP 192.168.1.100",
          severity: "high",
          category: "Security",
          status: "investigating",
          reportedBy: "System",
          reportedAt: "2024-01-15T10:30:00Z",
        },
        {
          id: "inc-2",
          title: "Server Downtime",
          description: "Web server experienced unexpected downtime for 15 minutes",
          severity: "medium",
          category: "Availability",
          status: "resolved",
          reportedBy: "Admin",
          reportedAt: "2024-01-14T15:45:00Z",
        },
        {
          id: "inc-3",
          title: "Data Backup Failure",
          description: "Automated backup process failed for database server",
          severity: "high",
          category: "Data Integrity",
          status: "reported",
          reportedBy: "System",
          reportedAt: "2024-01-13T08:20:00Z",
        },
      ],
      soaCompliance: {
        percentage: 87,
        implemented: 45,
        partial: 12,
        planned: 8,
        notApplicable: 3,
      },
    }

    return NextResponse.json(metrics)
  } catch (error) {
    return NextResponse.json({ message: "Internal server error" }, { status: 500 })
  }
}
