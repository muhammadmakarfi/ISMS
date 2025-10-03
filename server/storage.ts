import { type User, type InsertUser, type Asset, type InsertAsset, type Risk, type InsertRisk, type SoaControl, type InsertSoaControl, type Incident, type InsertIncident, type AuditLog, type InsertAuditLog, type DashboardMetrics } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // User management
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, user: Partial<User>): Promise<User | undefined>;
  getUsers(): Promise<User[]>;
  deleteUser(id: string): Promise<boolean>;

  // Asset management
  getAssets(): Promise<Asset[]>;
  getAsset(id: string): Promise<Asset | undefined>;
  createAsset(asset: InsertAsset): Promise<Asset>;
  updateAsset(id: string, asset: Partial<Asset>): Promise<Asset | undefined>;
  deleteAsset(id: string): Promise<boolean>;

  // Risk management
  getRisks(): Promise<Risk[]>;
  getRisk(id: string): Promise<Risk | undefined>;
  createRisk(risk: InsertRisk): Promise<Risk>;
  updateRisk(id: string, risk: Partial<Risk>): Promise<Risk | undefined>;
  deleteRisk(id: string): Promise<boolean>;

  // SoA controls
  getSoaControls(): Promise<SoaControl[]>;
  getSoaControl(id: string): Promise<SoaControl | undefined>;
  createSoaControl(control: InsertSoaControl): Promise<SoaControl>;
  updateSoaControl(id: string, control: Partial<SoaControl>): Promise<SoaControl | undefined>;
  deleteSoaControl(id: string): Promise<boolean>;

  // Incident management
  getIncidents(): Promise<Incident[]>;
  getIncident(id: string): Promise<Incident | undefined>;
  createIncident(incident: InsertIncident): Promise<Incident>;
  updateIncident(id: string, incident: Partial<Incident>): Promise<Incident | undefined>;
  deleteIncident(id: string): Promise<boolean>;

  // Audit logs
  getAuditLogs(): Promise<AuditLog[]>;
  createAuditLog(auditLog: InsertAuditLog): Promise<AuditLog>;

  // Dashboard metrics
  getDashboardMetrics(): Promise<DashboardMetrics>;

  // Seed data
  seedData(): Promise<void>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private assets: Map<string, Asset>;
  private risks: Map<string, Risk>;
  private soaControls: Map<string, SoaControl>;
  private incidents: Map<string, Incident>;
  private auditLogs: Map<string, AuditLog>;

  constructor() {
    this.users = new Map();
    this.assets = new Map();
    this.risks = new Map();
    this.soaControls = new Map();
    this.incidents = new Map();
    this.auditLogs = new Map();
  }

  // User methods
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.username === username);
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.email === email);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { 
      ...insertUser, 
      id,
      createdAt: new Date(),
      lastLogin: null,
    };
    this.users.set(id, user);
    return user;
  }

  async updateUser(id: string, updateData: Partial<User>): Promise<User | undefined> {
    const user = this.users.get(id);
    if (!user) return undefined;
    
    const updatedUser = { ...user, ...updateData };
    this.users.set(id, updatedUser);
    return updatedUser;
  }

  async getUsers(): Promise<User[]> {
    return Array.from(this.users.values());
  }

  async deleteUser(id: string): Promise<boolean> {
    return this.users.delete(id);
  }

  // Asset methods
  async getAssets(): Promise<Asset[]> {
    return Array.from(this.assets.values());
  }

  async getAsset(id: string): Promise<Asset | undefined> {
    return this.assets.get(id);
  }

  async createAsset(insertAsset: InsertAsset): Promise<Asset> {
    const id = randomUUID();
    const asset: Asset = {
      ...insertAsset,
      id,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.assets.set(id, asset);
    return asset;
  }

  async updateAsset(id: string, updateData: Partial<Asset>): Promise<Asset | undefined> {
    const asset = this.assets.get(id);
    if (!asset) return undefined;
    
    const updatedAsset = { ...asset, ...updateData, updatedAt: new Date() };
    this.assets.set(id, updatedAsset);
    return updatedAsset;
  }

  async deleteAsset(id: string): Promise<boolean> {
    return this.assets.delete(id);
  }

  // Risk methods
  async getRisks(): Promise<Risk[]> {
    return Array.from(this.risks.values());
  }

  async getRisk(id: string): Promise<Risk | undefined> {
    return this.risks.get(id);
  }

  async createRisk(insertRisk: InsertRisk): Promise<Risk> {
    const id = randomUUID();
    const riskScore = insertRisk.likelihood * insertRisk.impact;
    const risk: Risk = {
      ...insertRisk,
      id,
      riskScore,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.risks.set(id, risk);
    return risk;
  }

  async updateRisk(id: string, updateData: Partial<Risk>): Promise<Risk | undefined> {
    const risk = this.risks.get(id);
    if (!risk) return undefined;
    
    const updatedRisk = { 
      ...risk, 
      ...updateData, 
      updatedAt: new Date(),
      riskScore: (updateData.likelihood ?? risk.likelihood) * (updateData.impact ?? risk.impact)
    };
    this.risks.set(id, updatedRisk);
    return updatedRisk;
  }

  async deleteRisk(id: string): Promise<boolean> {
    return this.risks.delete(id);
  }

  // SoA Control methods
  async getSoaControls(): Promise<SoaControl[]> {
    return Array.from(this.soaControls.values());
  }

  async getSoaControl(id: string): Promise<SoaControl | undefined> {
    return this.soaControls.get(id);
  }

  async createSoaControl(insertControl: InsertSoaControl): Promise<SoaControl> {
    const id = randomUUID();
    const control: SoaControl = {
      ...insertControl,
      id,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.soaControls.set(id, control);
    return control;
  }

  async updateSoaControl(id: string, updateData: Partial<SoaControl>): Promise<SoaControl | undefined> {
    const control = this.soaControls.get(id);
    if (!control) return undefined;
    
    const updatedControl = { ...control, ...updateData, updatedAt: new Date() };
    this.soaControls.set(id, updatedControl);
    return updatedControl;
  }

  async deleteSoaControl(id: string): Promise<boolean> {
    return this.soaControls.delete(id);
  }

  // Incident methods
  async getIncidents(): Promise<Incident[]> {
    return Array.from(this.incidents.values());
  }

  async getIncident(id: string): Promise<Incident | undefined> {
    return this.incidents.get(id);
  }

  async createIncident(insertIncident: InsertIncident): Promise<Incident> {
    const id = randomUUID();
    const incident: Incident = {
      ...insertIncident,
      id,
      reportedAt: new Date(),
      resolvedAt: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.incidents.set(id, incident);
    return incident;
  }

  async updateIncident(id: string, updateData: Partial<Incident>): Promise<Incident | undefined> {
    const incident = this.incidents.get(id);
    if (!incident) return undefined;
    
    const updatedIncident = { ...incident, ...updateData, updatedAt: new Date() };
    this.incidents.set(id, updatedIncident);
    return updatedIncident;
  }

  async deleteIncident(id: string): Promise<boolean> {
    return this.incidents.delete(id);
  }

  // Audit log methods
  async getAuditLogs(): Promise<AuditLog[]> {
    return Array.from(this.auditLogs.values()).sort((a, b) => 
      new Date(b.timestamp!).getTime() - new Date(a.timestamp!).getTime()
    );
  }

  async createAuditLog(insertAuditLog: InsertAuditLog): Promise<AuditLog> {
    const id = randomUUID();
    const auditLog: AuditLog = {
      ...insertAuditLog,
      id,
      timestamp: new Date(),
    };
    this.auditLogs.set(id, auditLog);
    return auditLog;
  }

  // Dashboard metrics
  async getDashboardMetrics(): Promise<DashboardMetrics> {
    const assets = await this.getAssets();
    const risks = await this.getRisks();
    const incidents = await this.getIncidents();
    const soaControls = await this.getSoaControls();

    const openRisks = risks.filter(r => r.status === 'open');
    const criticalVulnerabilities = risks.filter(r => r.riskScore >= 15 && r.status === 'open');
    
    const riskDistribution = {
      critical: risks.filter(r => r.riskScore >= 15).length,
      high: risks.filter(r => r.riskScore >= 10 && r.riskScore < 15).length,
      medium: risks.filter(r => r.riskScore >= 5 && r.riskScore < 10).length,
      low: risks.filter(r => r.riskScore < 5).length,
    };

    const recentIncidents = incidents
      .sort((a, b) => new Date(b.reportedAt!).getTime() - new Date(a.reportedAt!).getTime())
      .slice(0, 5);

    const implemented = soaControls.filter(c => c.status === 'implemented').length;
    const partial = soaControls.filter(c => c.status === 'partial').length;
    const planned = soaControls.filter(c => c.status === 'planned').length;
    const notApplicable = soaControls.filter(c => c.status === 'not_applicable').length;
    
    const totalApplicable = implemented + partial + planned;
    const complianceScore = totalApplicable > 0 ? Math.round(((implemented + partial * 0.5) / totalApplicable) * 100) : 0;

    return {
      totalAssets: assets.length,
      openRisks: openRisks.length,
      criticalVulnerabilities: criticalVulnerabilities.length,
      complianceScore,
      riskDistribution,
      recentIncidents,
      soaCompliance: {
        percentage: complianceScore,
        implemented,
        partial,
        planned,
        notApplicable,
      },
    };
  }

  // Seed initial data
  async seedData(): Promise<void> {
    // Create default admin user with properly hashed password
    const { hashPassword } = await import('./middleware/auth');
    const hashedPassword = await hashPassword("admin123");
    
    await this.createUser({
      username: "admin",
      email: "admin@securecore.com",
      password: hashedPassword,
      role: "admin",
      mfaEnabled: false,
      isActive: true,
    });

    // Seed SoA controls from ISO 27001 Annex A
    const annexAControls = [
      { controlId: "A.5.1", title: "Information Security Policy", category: "A.5", description: "A set of policies for information security" },
      { controlId: "A.6.1", title: "Information Security Roles and Responsibilities", category: "A.6", description: "All information security responsibilities" },
      { controlId: "A.6.2", title: "Segregation of Duties", category: "A.6", description: "Conflicting duties and areas of responsibility" },
      { controlId: "A.8.1", title: "Inventory of Assets", category: "A.8", description: "Assets associated with information" },
      { controlId: "A.8.2", title: "Ownership of Assets", category: "A.8", description: "Assets maintained in the inventory" },
      { controlId: "A.9.1", title: "Access Control Policy", category: "A.9", description: "Access control policy" },
      { controlId: "A.9.2", title: "Access to Networks and Network Services", category: "A.9", description: "Access to networks and network services" },
      { controlId: "A.12.1", title: "Operational Procedures and Responsibilities", category: "A.12", description: "Operational procedures" },
      { controlId: "A.12.6", title: "Management of Technical Vulnerabilities", category: "A.12", description: "Information about technical vulnerabilities" },
      { controlId: "A.16.1", title: "Management of Information Security Incidents", category: "A.16", description: "Information security incidents" },
    ];

    for (const control of annexAControls) {
      await this.createSoaControl({
        ...control,
        status: "planned",
        implementationNotes: "",
        evidence: "",
        responsible: "Security Team",
        reviewDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000), // 90 days from now
      });
    }
  }
}

export const storage = new MemStorage();
