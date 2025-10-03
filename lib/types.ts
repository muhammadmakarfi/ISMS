// Shared types for the InfoSec Manager application
export interface User {
  id: string
  username: string
  email: string
  role: "admin" | "security_officer" | "staff" | "auditor"
  mfaEnabled?: boolean
  isActive?: boolean
  lastLogin?: string
  createdAt?: string
}

export interface Asset {
  id: string
  name: string
  type: string
  owner: string
  ipAddress?: string
  operatingSystem?: string
  classification: "public" | "internal" | "confidential" | "restricted"
  location?: string
  confidentialityImpact: number
  integrityImpact: number
  availabilityImpact: number
  notes?: string
  createdAt?: string
  updatedAt?: string
}

export interface Risk {
  id: string
  title: string
  description: string
  category: string
  likelihood: number
  impact: number
  riskScore: number
  status: "open" | "mitigated" | "accepted" | "transferred" | "closed"
  owner: string
  mitigationPlan?: string
  controls?: string
  reviewDate?: string
  affectedAssets?: string[]
  createdAt?: string
  updatedAt?: string
}

export interface SoaControl {
  id: string
  controlId: string
  title: string
  description: string
  category: string
  status: "implemented" | "partial" | "planned" | "not_applicable"
  implementationNotes?: string
  evidence?: string
  responsible?: string
  reviewDate?: string
  createdAt?: string
  updatedAt?: string
}

export interface Incident {
  id: string
  title: string
  description: string
  severity: "critical" | "high" | "medium" | "low"
  category: string
  status: "reported" | "investigating" | "resolved" | "closed"
  reportedBy: string
  assignedTo?: string
  affectedAssets?: string[]
  relatedRisks?: string[]
  resolutionNotes?: string
  reportedAt?: string
  resolvedAt?: string
  createdAt?: string
  updatedAt?: string
}

export interface AuditLog {
  id: string
  userId: string
  action: string
  resource: string
  resourceId?: string
  details?: any
  ipAddress?: string
  userAgent?: string
  timestamp?: string
}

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

export interface LoginRequest {
  username: string
  password: string
  mfaCode?: string
}
