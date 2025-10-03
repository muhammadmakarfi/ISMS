import { z } from "zod"

// User schemas
export const insertUserSchema = z.object({
  username: z.string().min(1, "Username is required"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  role: z.enum(["admin", "manager", "staff"]),
  mfaEnabled: z.boolean().default(false),
  isActive: z.boolean().default(true),
})

export const loginSchema = z.object({
  username: z.string().min(1, "Username is required"),
  password: z.string().min(1, "Password is required"),
  mfaCode: z.string().optional(),
})

// Asset schemas
export const insertAssetSchema = z.object({
  name: z.string().min(1, "Asset name is required"),
  type: z.string().min(1, "Asset type is required"),
  description: z.string().optional(),
  owner: z.string().min(1, "Owner is required"),
  location: z.string().optional(),
  classification: z.enum(["public", "internal", "confidential", "restricted"]),
  confidentialityImpact: z.number().min(1).max(5),
  integrityImpact: z.number().min(1).max(5),
  availabilityImpact: z.number().min(1).max(5),
  value: z.number().optional(),
  purchaseDate: z.string().optional(),
  warrantyExpiry: z.string().optional(),
  maintenanceSchedule: z.string().optional(),
})

// Risk schemas
export const insertRiskSchema = z.object({
  title: z.string().min(1, "Risk title is required"),
  description: z.string().min(1, "Description is required"),
  category: z.string().min(1, "Category is required"),
  likelihood: z.number().min(1).max(5),
  impact: z.number().min(1).max(5),
  status: z.enum(["open", "mitigated", "accepted", "transferred", "closed"]),
  owner: z.string().min(1, "Owner is required"),
  mitigationPlan: z.string().optional(),
  controls: z.string().optional(),
  reviewDate: z.string().optional(),
  affectedAssets: z.array(z.string()).optional(),
})

// Incident schemas
export const insertIncidentSchema = z.object({
  title: z.string().min(1, "Incident title is required"),
  description: z.string().min(1, "Description is required"),
  severity: z.enum(["low", "medium", "high", "critical"]),
  category: z.string().min(1, "Category is required"),
  status: z.enum(["reported", "investigating", "resolved"]),
  assignedTo: z.string().optional(),
  affectedAssets: z.array(z.string()).optional(),
  relatedRisks: z.array(z.string()).optional(),
  resolutionNotes: z.string().optional(),
  resolvedAt: z.string().optional(),
})

// Audit Log schema
export const insertAuditLogSchema = z.object({
  userId: z.string(),
  action: z.string(),
  resource: z.string(),
  resourceId: z.string().optional(),
  details: z.any().optional(),
  ipAddress: z.string().optional(),
  userAgent: z.string().optional(),
})

// SoA Control schema
export const insertSoaControlSchema = z.object({
  controlId: z.string().min(1, "Control ID is required"),
  title: z.string().min(1, "Title is required"),
  description: z.string().optional(),
  category: z.string().min(1, "Category is required"),
  status: z.enum(["implemented", "partial", "planned", "not-applicable"]),
  owner: z.string().optional(),
  evidence: z.string().optional(),
  lastReview: z.string().optional(),
  nextReview: z.string().optional(),
})

// Type exports
export type InsertUser = z.infer<typeof insertUserSchema>
export type LoginRequest = z.infer<typeof loginSchema>
export type InsertAsset = z.infer<typeof insertAssetSchema>
export type InsertRisk = z.infer<typeof insertRiskSchema>
export type InsertIncident = z.infer<typeof insertIncidentSchema>
export type InsertAuditLog = z.infer<typeof insertAuditLogSchema>
export type InsertSoaControl = z.infer<typeof insertSoaControlSchema>

// Entity types (with id and timestamps)
export interface User extends InsertUser {
  id: string
  createdAt: string
  updatedAt: string
  lastLogin?: string
}

export interface Asset extends InsertAsset {
  id: string
  createdAt: string
  updatedAt: string
}

export interface Risk extends InsertRisk {
  id: string
  riskScore: number
  createdAt: string
  updatedAt: string
}

export interface Incident extends InsertIncident {
  id: string
  reportedAt: string
  createdAt: string
  updatedAt: string
}

export interface AuditLog extends InsertAuditLog {
  id: string
  timestamp: string
}

export interface SoaControl extends InsertSoaControl {
  id: string
  createdAt: string
  updatedAt: string
}

// Dashboard metrics type
export interface DashboardMetrics {
  totalAssets: number
  openRisks: number
  criticalVulnerabilities: number
  complianceScore: number
  riskDistribution: {
    critical: number
    high: number
    medium: number
    low: number
  }
  recentIncidents: Incident[]
  soaCompliance: {
    percentage: number
    implemented: number
    partial: number
    planned: number
    notApplicable: number
  }
}
