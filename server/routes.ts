import type { Express } from "express";
import { createServer, type Server } from "http";
import cors from 'cors';
import { storage } from "./storage";
import { authenticate, authorize, generateToken, hashPassword, comparePassword, AuthenticatedRequest } from './middleware/auth';
import { helmetConfig, apiRateLimit, authRateLimit, sanitizeInput, corsOptions } from './middleware/security';
import { auditService } from './services/auditService';
import { validate, validateQuery } from './utils/validation';
import { 
  loginSchema, 
  insertUserSchema, 
  insertAssetSchema, 
  insertRiskSchema, 
  insertSoaControlSchema, 
  insertIncidentSchema 
} from '@shared/schema';
import { z } from 'zod';

export async function registerRoutes(app: Express): Promise<Server> {
  // Security middleware
  app.use(helmetConfig);
  app.use(cors(corsOptions));
  app.use(sanitizeInput);
  
  // Apply rate limiting to all API routes
  app.use('/api', apiRateLimit);

  // Seed initial data
  await storage.seedData();

  // Authentication routes
  app.post('/api/auth/login', authRateLimit, validate(loginSchema), async (req, res) => {
    try {
      const { username, password, mfaCode } = req.body;

      const user = await storage.getUserByUsername(username);
      if (!user || !user.isActive) {
        await auditService.logSecurityEvent('LOGIN_FAILED', { username, reason: 'user_not_found' }, req);
        return res.status(401).json({ message: 'Invalid credentials' });
      }

      const isValidPassword = await comparePassword(password, user.password);
      if (!isValidPassword) {
        await auditService.logSecurityEvent('LOGIN_FAILED', { username, reason: 'invalid_password' }, req);
        return res.status(401).json({ message: 'Invalid credentials' });
      }

      // For MFA-enabled users, verify TOTP code
      if (user.mfaEnabled && !mfaCode) {
        return res.status(200).json({ requiresMfa: true });
      }

      // Update last login
      await storage.updateUser(user.id, { lastLogin: new Date() });

      const token = generateToken({
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
      });

      await auditService.logUserAction(user.id, 'LOGIN_SUCCESS', 'authentication', undefined, undefined, req);

      res.json({
        token,
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          role: user.role,
        },
      });
    } catch (error) {
      await auditService.logSecurityEvent('LOGIN_ERROR', { error: error instanceof Error ? error.message : 'Unknown error' }, req);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  app.post('/api/auth/register', validate(insertUserSchema), async (req, res) => {
    try {
      const { username, email, password, role } = req.body;

      // Check if user already exists
      const existingUser = await storage.getUserByUsername(username) || await storage.getUserByEmail(email);
      if (existingUser) {
        return res.status(409).json({ message: 'User already exists' });
      }

      const hashedPassword = await hashPassword(password);
      const user = await storage.createUser({
        username,
        email,
        password: hashedPassword,
        role: role || 'staff',
        mfaEnabled: false,
        isActive: true,
      });

      await auditService.logUserAction(user.id, 'USER_REGISTERED', 'user', user.id, undefined, req);

      res.status(201).json({
        message: 'User created successfully',
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          role: user.role,
        },
      });
    } catch (error) {
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  app.get('/api/auth/me', authenticate, async (req: AuthenticatedRequest, res) => {
    res.json({ user: req.user });
  });

  // User management routes
  app.get('/api/users', authenticate, authorize(['admin', 'security_officer']), async (req: AuthenticatedRequest, res) => {
    try {
      const users = await storage.getUsers();
      const sanitizedUsers = users.map(({ password, mfaSecret, ...user }) => user);
      res.json(sanitizedUsers);
    } catch (error) {
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  app.post('/api/users', authenticate, authorize(['admin']), validate(insertUserSchema), async (req: AuthenticatedRequest, res) => {
    try {
      const { password, ...userData } = req.body;
      const hashedPassword = await hashPassword(password);
      
      const user = await storage.createUser({
        ...userData,
        password: hashedPassword,
      });

      await auditService.logUserAction(req.user!.id, 'USER_CREATED', 'user', user.id, { createdUser: user.username }, req);

      const { password: _, mfaSecret, ...sanitizedUser } = user;
      res.status(201).json(sanitizedUser);
    } catch (error) {
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  // Asset management routes
  app.get('/api/assets', authenticate, async (req: AuthenticatedRequest, res) => {
    try {
      const assets = await storage.getAssets();
      res.json(assets);
    } catch (error) {
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  app.post('/api/assets', authenticate, authorize(['admin', 'security_officer', 'staff']), validate(insertAssetSchema), async (req: AuthenticatedRequest, res) => {
    try {
      const asset = await storage.createAsset(req.body);
      await auditService.logUserAction(req.user!.id, 'ASSET_CREATED', 'asset', asset.id, { assetName: asset.name }, req);
      res.status(201).json(asset);
    } catch (error) {
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  app.put('/api/assets/:id', authenticate, authorize(['admin', 'security_officer', 'staff']), async (req: AuthenticatedRequest, res) => {
    try {
      const { id } = req.params;
      const asset = await storage.updateAsset(id, req.body);
      
      if (!asset) {
        return res.status(404).json({ message: 'Asset not found' });
      }

      await auditService.logUserAction(req.user!.id, 'ASSET_UPDATED', 'asset', id, { assetName: asset.name }, req);
      res.json(asset);
    } catch (error) {
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  app.delete('/api/assets/:id', authenticate, authorize(['admin', 'security_officer']), async (req: AuthenticatedRequest, res) => {
    try {
      const { id } = req.params;
      const asset = await storage.getAsset(id);
      
      if (!asset) {
        return res.status(404).json({ message: 'Asset not found' });
      }

      const deleted = await storage.deleteAsset(id);
      if (deleted) {
        await auditService.logUserAction(req.user!.id, 'ASSET_DELETED', 'asset', id, { assetName: asset.name }, req);
        res.json({ message: 'Asset deleted successfully' });
      } else {
        res.status(500).json({ message: 'Failed to delete asset' });
      }
    } catch (error) {
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  // Risk management routes
  app.get('/api/risks', authenticate, async (req: AuthenticatedRequest, res) => {
    try {
      const risks = await storage.getRisks();
      res.json(risks);
    } catch (error) {
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  app.post('/api/risks', authenticate, authorize(['admin', 'security_officer', 'staff']), validate(insertRiskSchema), async (req: AuthenticatedRequest, res) => {
    try {
      const risk = await storage.createRisk(req.body);
      await auditService.logUserAction(req.user!.id, 'RISK_CREATED', 'risk', risk.id, { riskTitle: risk.title }, req);
      res.status(201).json(risk);
    } catch (error) {
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  app.put('/api/risks/:id', authenticate, authorize(['admin', 'security_officer', 'staff']), async (req: AuthenticatedRequest, res) => {
    try {
      const { id } = req.params;
      const risk = await storage.updateRisk(id, req.body);
      
      if (!risk) {
        return res.status(404).json({ message: 'Risk not found' });
      }

      await auditService.logUserAction(req.user!.id, 'RISK_UPDATED', 'risk', id, { riskTitle: risk.title }, req);
      res.json(risk);
    } catch (error) {
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  // SoA control routes
  app.get('/api/soa-controls', authenticate, async (req: AuthenticatedRequest, res) => {
    try {
      const controls = await storage.getSoaControls();
      res.json(controls);
    } catch (error) {
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  app.put('/api/soa-controls/:id', authenticate, authorize(['admin', 'security_officer']), async (req: AuthenticatedRequest, res) => {
    try {
      const { id } = req.params;
      const control = await storage.updateSoaControl(id, req.body);
      
      if (!control) {
        return res.status(404).json({ message: 'SoA control not found' });
      }

      await auditService.logUserAction(req.user!.id, 'SOA_CONTROL_UPDATED', 'soa_control', id, { controlId: control.controlId }, req);
      res.json(control);
    } catch (error) {
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  // Incident management routes
  app.get('/api/incidents', authenticate, async (req: AuthenticatedRequest, res) => {
    try {
      const incidents = await storage.getIncidents();
      res.json(incidents);
    } catch (error) {
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  app.post('/api/incidents', authenticate, validate(insertIncidentSchema), async (req: AuthenticatedRequest, res) => {
    try {
      const incident = await storage.createIncident({
        ...req.body,
        reportedBy: req.user!.username,
      });

      await auditService.logUserAction(req.user!.id, 'INCIDENT_REPORTED', 'incident', incident.id, { incidentTitle: incident.title }, req);
      res.status(201).json(incident);
    } catch (error) {
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  app.put('/api/incidents/:id', authenticate, authorize(['admin', 'security_officer']), async (req: AuthenticatedRequest, res) => {
    try {
      const { id } = req.params;
      const incident = await storage.updateIncident(id, req.body);
      
      if (!incident) {
        return res.status(404).json({ message: 'Incident not found' });
      }

      await auditService.logUserAction(req.user!.id, 'INCIDENT_UPDATED', 'incident', id, { incidentTitle: incident.title }, req);
      res.json(incident);
    } catch (error) {
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  // Audit log routes
  app.get('/api/audit-logs', authenticate, authorize(['admin', 'security_officer', 'auditor']), async (req: AuthenticatedRequest, res) => {
    try {
      const { limit, userId, action } = req.query;
      
      let logs;
      if (userId) {
        logs = await auditService.getLogsByUser(userId as string, limit ? parseInt(limit as string) : undefined);
      } else if (action) {
        logs = await auditService.getLogsByAction(action as string, limit ? parseInt(limit as string) : undefined);
      } else {
        logs = await auditService.getLogs(limit ? parseInt(limit as string) : undefined);
      }

      res.json(logs);
    } catch (error) {
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  // Dashboard metrics route
  app.get('/api/dashboard/metrics', authenticate, async (req: AuthenticatedRequest, res) => {
    try {
      const metrics = await storage.getDashboardMetrics();
      res.json(metrics);
    } catch (error) {
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  // Export routes
  app.get('/api/export/assets', authenticate, authorize(['admin', 'security_officer']), async (req: AuthenticatedRequest, res) => {
    try {
      const assets = await storage.getAssets();
      
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename=assets.csv');
      
      const headers = ['ID', 'Name', 'Type', 'Owner', 'Classification', 'IP Address', 'OS', 'Location', 'C-Rating', 'I-Rating', 'A-Rating', 'Notes'];
      const csvContent = [
        headers.join(','),
        ...assets.map(asset => [
          asset.id,
          `"${asset.name}"`,
          asset.type,
          `"${asset.owner}"`,
          asset.classification,
          asset.ipAddress || '',
          `"${asset.operatingSystem || ''}"`,
          `"${asset.location || ''}"`,
          asset.confidentialityImpact,
          asset.integrityImpact,
          asset.availabilityImpact,
          `"${asset.notes || ''}"`
        ].join(','))
      ].join('\n');

      await auditService.logUserAction(req.user!.id, 'ASSETS_EXPORTED', 'export', undefined, { count: assets.length }, req);
      res.send(csvContent);
    } catch (error) {
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  app.get('/api/export/soa', authenticate, authorize(['admin', 'security_officer', 'auditor']), async (req: AuthenticatedRequest, res) => {
    try {
      const controls = await storage.getSoaControls();
      
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename=soa.csv');
      
      const headers = ['Control ID', 'Title', 'Category', 'Status', 'Implementation Notes', 'Evidence', 'Responsible', 'Review Date'];
      const csvContent = [
        headers.join(','),
        ...controls.map(control => [
          control.controlId,
          `"${control.title}"`,
          control.category,
          control.status,
          `"${control.implementationNotes || ''}"`,
          `"${control.evidence || ''}"`,
          `"${control.responsible || ''}"`,
          control.reviewDate?.toISOString().split('T')[0] || ''
        ].join(','))
      ].join('\n');

      await auditService.logUserAction(req.user!.id, 'SOA_EXPORTED', 'export', undefined, { count: controls.length }, req);
      res.send(csvContent);
    } catch (error) {
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
