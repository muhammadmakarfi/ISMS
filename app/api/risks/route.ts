import { type NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import type { Risk } from "@/lib/types"

const riskSchema = z.object({
  title: z.string().min(1, "Risk title is required"),
  description: z.string().min(1, "Risk description is required"),
  category: z.string().min(1, "Risk category is required"),
  likelihood: z.number().min(1).max(5),
  impact: z.number().min(1).max(5),
  status: z.enum(["open", "mitigated", "accepted", "transferred", "closed"]).default("open"),
  owner: z.string().min(1, "Risk owner is required"),
  mitigationPlan: z.string().optional(),
  controls: z.string().optional(),
  reviewDate: z.string().optional(),
  affectedAssets: z.array(z.string()).optional(),
})

// Mock risks data
const mockRisks: Risk[] = [
  {
    id: "risk-1",
    title: "Unauthorized Access to Database",
    description: "Risk of unauthorized personnel gaining access to sensitive customer data",
    category: "Data Security",
    likelihood: 3,
    impact: 5,
    riskScore: 15,
    status: "open",
    owner: "Security Team",
    mitigationPlan: "Implement multi-factor authentication and regular access reviews",
    controls: "Access controls, MFA, audit logging",
    reviewDate: "2024-03-01",
    affectedAssets: ["asset-2"],
    createdAt: "2024-01-01T00:00:00Z",
    updatedAt: "2024-01-01T00:00:00Z",
  },
  {
    id: "risk-2",
    title: "DDoS Attack on Web Services",
    description: "Risk of distributed denial of service attacks affecting website availability",
    category: "Availability",
    likelihood: 4,
    impact: 3,
    riskScore: 12,
    status: "mitigated",
    owner: "IT Operations",
    mitigationPlan: "Deploy DDoS protection service and load balancing",
    controls: "DDoS protection, monitoring, incident response",
    reviewDate: "2024-02-15",
    affectedAssets: ["asset-1"],
    createdAt: "2024-01-01T00:00:00Z",
    updatedAt: "2024-01-10T00:00:00Z",
  },
]

export async function GET(request: NextRequest) {
  try {
    return NextResponse.json(mockRisks)
  } catch (error) {
    return NextResponse.json({ message: "Internal server error" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const riskData = riskSchema.parse(body)

    const newRisk: Risk = {
      id: `risk-${Date.now()}`,
      ...riskData,
      riskScore: riskData.likelihood * riskData.impact,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }

    mockRisks.push(newRisk)

    return NextResponse.json(newRisk, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ message: "Invalid input", errors: error.errors }, { status: 400 })
    }
    return NextResponse.json({ message: "Internal server error" }, { status: 500 })
  }
}
