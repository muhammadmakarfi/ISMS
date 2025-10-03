import { type NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import type { Asset } from "@/lib/types"

const assetSchema = z.object({
  name: z.string().min(1, "Asset name is required"),
  type: z.string().min(1, "Asset type is required"),
  owner: z.string().min(1, "Owner is required"),
  ipAddress: z.string().optional(),
  operatingSystem: z.string().optional(),
  classification: z.enum(["public", "internal", "confidential", "restricted"]),
  location: z.string().optional(),
  confidentialityImpact: z.number().min(1).max(5),
  integrityImpact: z.number().min(1).max(5),
  availabilityImpact: z.number().min(1).max(5),
  notes: z.string().optional(),
})

// Mock assets data
const mockAssets: Asset[] = [
  {
    id: "asset-1",
    name: "Web Server 01",
    type: "Server",
    owner: "IT Department",
    ipAddress: "192.168.1.10",
    operatingSystem: "Ubuntu 22.04 LTS",
    classification: "internal",
    location: "Data Center A",
    confidentialityImpact: 3,
    integrityImpact: 4,
    availabilityImpact: 5,
    notes: "Primary web server hosting company website",
    createdAt: "2024-01-01T00:00:00Z",
    updatedAt: "2024-01-01T00:00:00Z",
  },
  {
    id: "asset-2",
    name: "Database Server",
    type: "Database",
    owner: "IT Department",
    ipAddress: "192.168.1.20",
    operatingSystem: "CentOS 8",
    classification: "confidential",
    location: "Data Center A",
    confidentialityImpact: 5,
    integrityImpact: 5,
    availabilityImpact: 4,
    notes: "Customer data and financial records",
    createdAt: "2024-01-01T00:00:00Z",
    updatedAt: "2024-01-01T00:00:00Z",
  },
]

export async function GET(request: NextRequest) {
  try {
    return NextResponse.json(mockAssets)
  } catch (error) {
    return NextResponse.json({ message: "Internal server error" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const assetData = assetSchema.parse(body)

    const newAsset: Asset = {
      id: `asset-${Date.now()}`,
      ...assetData,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }

    mockAssets.push(newAsset)

    return NextResponse.json(newAsset, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ message: "Invalid input", errors: error.errors }, { status: 400 })
    }
    return NextResponse.json({ message: "Internal server error" }, { status: 500 })
  }
}
