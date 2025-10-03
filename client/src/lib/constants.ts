export const USER_ROLES = {
  ADMIN: 'admin',
  SECURITY_OFFICER: 'security_officer',
  STAFF: 'staff',
  AUDITOR: 'auditor',
} as const;

export const ROLE_LABELS = {
  [USER_ROLES.ADMIN]: 'Administrator',
  [USER_ROLES.SECURITY_OFFICER]: 'Security Officer',
  [USER_ROLES.STAFF]: 'Staff',
  [USER_ROLES.AUDITOR]: 'Auditor',
} as const;

export const ASSET_CLASSIFICATIONS = {
  PUBLIC: 'public',
  INTERNAL: 'internal',
  CONFIDENTIAL: 'confidential',
  RESTRICTED: 'restricted',
} as const;

export const CLASSIFICATION_LABELS = {
  [ASSET_CLASSIFICATIONS.PUBLIC]: 'Public',
  [ASSET_CLASSIFICATIONS.INTERNAL]: 'Internal',
  [ASSET_CLASSIFICATIONS.CONFIDENTIAL]: 'Confidential',
  [ASSET_CLASSIFICATIONS.RESTRICTED]: 'Restricted',
} as const;

export const RISK_STATUSES = {
  OPEN: 'open',
  MITIGATED: 'mitigated',
  ACCEPTED: 'accepted',
  TRANSFERRED: 'transferred',
  CLOSED: 'closed',
} as const;

export const SOA_STATUSES = {
  IMPLEMENTED: 'implemented',
  PARTIAL: 'partial',
  PLANNED: 'planned',
  NOT_APPLICABLE: 'not_applicable',
} as const;

export const INCIDENT_SEVERITIES = {
  CRITICAL: 'critical',
  HIGH: 'high',
  MEDIUM: 'medium',
  LOW: 'low',
} as const;

export const INCIDENT_STATUSES = {
  REPORTED: 'reported',
  INVESTIGATING: 'investigating',
  RESOLVED: 'resolved',
  CLOSED: 'closed',
} as const;

export const CIA_IMPACT_LEVELS = [
  { value: 1, label: 'Very Low' },
  { value: 2, label: 'Low' },
  { value: 3, label: 'Medium' },
  { value: 4, label: 'High' },
  { value: 5, label: 'Very High' },
];

export const ROUTES = {
  LOGIN: '/login',
  REGISTER: '/register',
  DASHBOARD: '/',
  ASSETS: '/assets',
  RISKS: '/risks',
  SOA: '/soa',
  INCIDENTS: '/incidents',
  AUDIT_LOGS: '/audit-logs',
  USERS: '/users',
} as const;
