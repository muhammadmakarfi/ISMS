import jwt from "jsonwebtoken"
import bcrypt from "bcrypt"
import type { Request, Response, NextFunction } from "express"
import { storage } from "../storage"
import { auditService } from "../services/auditService"

const JWT_SECRET = process.env.JWT_SECRET
if (!JWT_SECRET) {
  throw new Error("JWT_SECRET environment variable is required for security")
}
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "24h"

export interface AuthenticatedRequest extends Request {
  user?: {
    id: string
    username: string
    email: string
    role: string
  }
}

export const generateToken = (user: { id: string; username: string; email: string; role: string }) => {
  return jwt.sign(user, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN })
}

export const verifyToken = (token: string) => {
  try {
    return jwt.verify(token, JWT_SECRET) as { id: string; username: string; email: string; role: string }
  } catch (error) {
    return null
  }
}

export const hashPassword = async (password: string): Promise<string> => {
  const saltRounds = 12
  return bcrypt.hash(password, saltRounds)
}

export const comparePassword = async (password: string, hash: string): Promise<boolean> => {
  return bcrypt.compare(password, hash)
}

export const authenticate = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers.authorization
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ message: "Access token required" })
    }

    const token = authHeader.substring(7)
    const decoded = verifyToken(token)

    if (!decoded) {
      return res.status(401).json({ message: "Invalid or expired token" })
    }

    const user = await storage.getUser(decoded.id)
    if (!user || !user.isActive) {
      return res.status(401).json({ message: "User not found or inactive" })
    }

    req.user = {
      id: user.id,
      username: user.username,
      email: user.email,
      role: user.role,
    }

    next()
  } catch (error) {
    await auditService.log({
      userId: "unknown",
      action: "AUTH_FAILED",
      resource: "authentication",
      details: { error: error instanceof Error ? error.message : "Unknown error" },
      ipAddress: req.ip,
      userAgent: req.get("User-Agent"),
    })

    res.status(401).json({ message: "Authentication failed" })
  }
}

export const authorize = (roles: string[]) => {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ message: "Authentication required" })
    }

    if (!roles.includes(req.user.role)) {
      auditService.log({
        userId: req.user.id,
        action: "UNAUTHORIZED_ACCESS",
        resource: req.path,
        details: { requiredRoles: roles, userRole: req.user.role },
        ipAddress: req.ip,
        userAgent: req.get("User-Agent"),
      })

      return res.status(403).json({ message: "Insufficient permissions" })
    }

    next()
  }
}
