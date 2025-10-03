import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, timestamp, boolean, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Users table with role-based access
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  role: text("role", { enum: ["admin", "security_officer", "staff", "auditor"] }).notNull().default("staff"),
  mfaEnabled: boolean("mfa_enabled").default(false),
  mfaSecret: text("mfa_secret"),
  isActive: boolean("is_active").default(true),
  lastLogin: timestamp("last_login"),
  createdAt: timestamp("created_at").default(sql`CURRENT_TIMESTAMP`),
});

// Assets table for inventory management
export const assets = pgTable("assets", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  type: text("type").notNull(), // Server, Database, Endpoint, Network, etc.
  owner: text("owner").notNull(),
  ipAddress: text("ip_address"),
  operatingSystem: text("operating_system"),
  classification: text("classification", { enum: ["public", "internal", "confidential", "restricted"] }).notNull(),
  location: text("location"),
  confidentialityImpact: integer("confidentiality_impact").notNull(), // 1-5 scale
  integrityImpact: integer("integrity_impact").notNull(),
  availabilityImpact: integer("availability_impact").notNull(),
  notes: text("notes"),
  createdAt: timestamp("created_at").default(sql`CURRENT_TIMESTAMP`),
  updatedAt: timestamp("updated_at").default(sql`CURRENT_TIMESTAMP`),
});

// Risks table for risk register
export const risks = pgTable("risks", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  description: text("description").notNull(),
  category: text("category").notNull(),
  likelihood: integer("likelihood").notNull(), // 1-5 scale
  impact: integer("impact").notNull(), // 1-5 scale
  riskScore: integer("risk_score").notNull(), // likelihood * impact
  status: text("status", { enum: ["open", "mitigated", "accepted", "transferred", "closed"] }).notNull().default("open"),
  owner: text("owner").notNull(),
  mitigationPlan: text("mitigation_plan"),
  controls: text("controls"),
  reviewDate: timestamp("review_date"),
  affectedAssets: jsonb("affected_assets"), // Array of asset IDs
  createdAt: timestamp("created_at").default(sql`CURRENT_TIMESTAMP`),
  updatedAt: timestamp("updated_at").default(sql`CURRENT_TIMESTAMP`),
});

// Statement of Applicability controls
export const soaControls = pgTable("soa_controls", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  controlId: text("control_id").notNull().unique(), // A.5.1, A.6.1, etc.
  title: text("title").notNull(),
  description: text("description").notNull(),
  category: text("category").notNull(), // A.5, A.6, etc.
  status: text("status", { enum: ["implemented", "partial", "planned", "not_applicable"] }).notNull(),
  implementationNotes: text("implementation_notes"),
  evidence: text("evidence"),
  responsible: text("responsible"),
  reviewDate: timestamp("review_date"),
  createdAt: timestamp("created_at").default(sql`CURRENT_TIMESTAMP`),
  updatedAt: timestamp("updated_at").default(sql`CURRENT_TIMESTAMP`),
});

// Incidents table
export const incidents = pgTable("incidents", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  description: text("description").notNull(),
  severity: text("severity", { enum: ["critical", "high", "medium", "low"] }).notNull(),
  category: text("category").notNull(),
  status: text("status", { enum: ["reported", "investigating", "resolved", "closed"] }).notNull().default("reported"),
  reportedBy: text("reported_by").notNull(),
  assignedTo: text("assigned_to"),
  affectedAssets: jsonb("affected_assets"), // Array of asset IDs
  relatedRisks: jsonb("related_risks"), // Array of risk IDs
  resolutionNotes: text("resolution_notes"),
  reportedAt: timestamp("reported_at").default(sql`CURRENT_TIMESTAMP`),
  resolvedAt: timestamp("resolved_at"),
  createdAt: timestamp("created_at").default(sql`CURRENT_TIMESTAMP`),
  updatedAt: timestamp("updated_at").default(sql`CURRENT_TIMESTAMP`),
});

// Audit logs table
export const auditLogs = pgTable("audit_logs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: text("user_id").notNull(),
  action: text("action").notNull(),
  resource: text("resource").notNull(),
  resourceId: text("resource_id"),
  details: jsonb("details"),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  timestamp: timestamp("timestamp").default(sql`CURRENT_TIMESTAMP`),
});

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  lastLogin: true,
});

export const insertAssetSchema = createInsertSchema(assets).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertRiskSchema = createInsertSchema(risks).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  riskScore: true,
});

export const insertSoaControlSchema = createInsertSchema(soaControls).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertIncidentSchema = createInsertSchema(incidents).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  reportedAt: true,
});

export const insertAuditLogSchema = createInsertSchema(auditLogs).omit({
  id: true,
  timestamp: true,
});

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;

export type Asset = typeof assets.$inferSelect;
export type InsertAsset = z.infer<typeof insertAssetSchema>;

export type Risk = typeof risks.$inferSelect;
export type InsertRisk = z.infer<typeof insertRiskSchema>;

export type SoaControl = typeof soaControls.$inferSelect;
export type InsertSoaControl = z.infer<typeof insertSoaControlSchema>;

export type Incident = typeof incidents.$inferSelect;
export type InsertIncident = z.infer<typeof insertIncidentSchema>;

export type AuditLog = typeof auditLogs.$inferSelect;
export type InsertAuditLog = z.infer<typeof insertAuditLogSchema>;

// Login schema
export const loginSchema = z.object({
  username: z.string().min(1, "Username is required"),
  password: z.string().min(1, "Password is required"),
  mfaCode: z.string().optional(),
});

export type LoginRequest = z.infer<typeof loginSchema>;

// Dashboard metrics type
export interface DashboardMetrics {
  totalAssets: number;
  openRisks: number;
  criticalVulnerabilities: number;
  complianceScore: number;
  riskDistribution: {
    critical: number;
    high: number;
    medium: number;
    low: number;
  };
  recentIncidents: Incident[];
  soaCompliance: {
    percentage: number;
    implemented: number;
    partial: number;
    planned: number;
    notApplicable: number;
  };
}
