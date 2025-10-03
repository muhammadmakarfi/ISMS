import { type NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import type { Incident } from "@/lib/types"

const incidentSchema = z.object({
  title: z.string().min(1, "Incident title is required"),
  description: z.string().min(1, "Incident description is required"),
  severity: z.enum(["critical", "high", "medium", "low"]),
  category: z.string().min(1, "Incident category is required"),
  status: z.enum(["reported", "investigating", "resolved", "closed"]).default("reported"),
  reportedBy: z.string().min(1, "Reporter is required"),
  assignedTo: z.string().optional(),
  affectedAssets: z.array(z.string()).optional(),
  relatedRisks: z.array(z.string()).optional(),
  resolutionNotes: z.string().optional(),
})

// Mock incidents data
const mockIncidents: Incident[] = [
  {
    id: "inc-1",
    title: "Suspicious Login Attempt",
    description: "Multiple failed login attempts detected from IP 192.168.1.100",
    severity: "high",
    category: "Security",
    status: "investigating",
    reportedBy: "System",
    assignedTo: "Security Team",
    affectedAssets: ["asset-1"],
    relatedRisks: ["risk-1"],
    reportedAt: "2024-01-15T10:30:00Z",
    createdAt: "2024-01-15T10:30:00Z",
    updatedAt: "2024-01-15T11:00:00Z",
  },
  {
    id: "inc-2",
    title: "Server Downtime",
    description: "Web server experienced unexpected downtime for 15 minutes",
    severity: "medium",
    category: "Availability",
    status: "resolved",
    reportedBy: "Admin",
    assignedTo: "IT Operations",
    affectedAssets: ["asset-1"],
    resolutionNotes: "Server restarted, root cause identified as memory leak",
    reportedAt: "2024-01-14T15:45:00Z",
    resolvedAt: "2024-01-14T16:00:00Z",
    createdAt: "2024-01-14T15:45:00Z",
    updatedAt: "2024-01-14T16:00:00Z",
  },
]

export async function GET(request: NextRequest) {
  try {
    return NextResponse.json(mockIncidents)
  } catch (error) {
    return NextResponse.json({ message: "Internal server error" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const incidentData = incidentSchema.parse(body)

    const newIncident: Incident = {
      id: `inc-${Date.now()}`,
      ...incidentData,
      reportedAt: new Date().toISOString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }

    mockIncidents.push(newIncident)

    return NextResponse.json(newIncident, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ message: "Invalid input", errors: error.errors }, { status: 400 })
    }
    return NextResponse.json({ message: "Internal server error" }, { status: 500 })
  }
}
