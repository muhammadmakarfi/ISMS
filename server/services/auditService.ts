import { storage } from "../storage"
import type { InsertAuditLog } from "../../lib/schema"

class AuditService {
  async log(auditData: InsertAuditLog): Promise<void> {
    try {
      await storage.createAuditLog(auditData)
    } catch (error) {
      // Don't throw errors for audit logging to prevent breaking main functionality
      console.error("Failed to create audit log:", error)
    }
  }

  async logUserAction(
    userId: string,
    action: string,
    resource: string,
    resourceId?: string,
    details?: any,
    req?: any,
  ): Promise<void> {
    await this.log({
      userId,
      action,
      resource,
      resourceId,
      details,
      ipAddress: req?.ip || req?.connection?.remoteAddress,
      userAgent: req?.get?.("User-Agent"),
    })
  }

  async logSecurityEvent(action: string, details: any, req?: any, userId?: string): Promise<void> {
    await this.log({
      userId: userId || "system",
      action,
      resource: "security",
      details,
      ipAddress: req?.ip || req?.connection?.remoteAddress,
      userAgent: req?.get?.("User-Agent"),
    })
  }

  async getLogs(limit?: number): Promise<any[]> {
    const logs = await storage.getAuditLogs()
    return limit ? logs.slice(0, limit) : logs
  }

  async getLogsByUser(userId: string, limit?: number): Promise<any[]> {
    const logs = await storage.getAuditLogs()
    const userLogs = logs.filter((log) => log.userId === userId)
    return limit ? userLogs.slice(0, limit) : userLogs
  }

  async getLogsByAction(action: string, limit?: number): Promise<any[]> {
    const logs = await storage.getAuditLogs()
    const actionLogs = logs.filter((log) => log.action === action)
    return limit ? actionLogs.slice(0, limit) : actionLogs
  }
}

export const auditService = new AuditService()
