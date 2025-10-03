# Security Policy

## Supported Versions

We actively support security updates for the following versions:

| Version | Supported          |
| ------- | ------------------ |
| 1.0.x   | ✅ Yes             |
| < 1.0   | ❌ No              |

## Security Features

### Authentication & Authorization
- **JWT-based Authentication**: Secure token-based authentication with configurable expiration
- **Role-Based Access Control (RBAC)**: Four distinct roles with granular permissions
  - `admin`: Full system access
  - `security_officer`: Security operations and user management
  - `staff`: Asset and risk management
  - `auditor`: Read-only access to logs and compliance data
- **Secure Password Hashing**: bcrypt with 12 salt rounds
- **Multi-Factor Authentication**: TOTP simulation for enhanced security demonstration

### Input Validation & Data Protection
- **Server-side Validation**: Comprehensive input validation using Zod schemas
- **SQL Injection Prevention**: Parameterized queries throughout the application
- **XSS Protection**: React's built-in escaping + Content Security Policy
- **Input Sanitization**: Custom middleware for cleaning user inputs
- **CSRF Protection**: SameSite cookies and proper CORS configuration

### Network Security
- **Security Headers**: Helmet.js middleware for security headers
- **Rate Limiting**: 
  - General API: 100 requests per 15 minutes
  - Authentication: 5 attempts per 15 minutes per IP
- **CORS Configuration**: Restricted to specified origins
- **Content Security Policy**: Prevents XSS and code injection attacks

### Audit & Monitoring
- **Comprehensive Audit Logging**: All security-relevant actions logged
- **Failed Authentication Tracking**: Login attempts and failures recorded
- **Data Access Logging**: Asset, risk, and incident access tracked
- **IP Address Logging**: All actions include source IP for forensics

## Known Security Limitations

### Development/Demo Context
⚠️ **IMPORTANT**: This application is designed as a demonstration of ISMS concepts and should not be used in production environments without a comprehensive security review.

### Current Limitations
1. **Database Security**: SQLite is not suitable for high-security production environments
2. **Session Management**: In-memory storage loses sessions on restart
3. **Encryption at Rest**: Limited encryption for stored data
4. **Network Security**: No built-in TLS/SSL termination
5. **Backup Security**: No encrypted backup mechanisms
6. **Log Rotation**: Manual log management required
7. **Vulnerability Scanning**: No automated security scanning

### Replit-Specific Considerations
- Environment variables may be visible to Repl collaborators
- Public Repls expose source code
- Limited control over infrastructure security
- Shared hosting environment considerations

## Security Best Practices for Deployment

### Environment Configuration
\`\`\`env
# Use strong, unique secrets
JWT_SECRET=cryptographically-secure-random-string-min-256-bits
SESSION_SECRET=another-unique-secret-for-sessions

# Production settings
NODE_ENV=production
DEBUG_MODE=false
VERBOSE_LOGGING=false

# Secure database
DATABASE_URL=postgresql://user:pass@host:port/db  # Prefer PostgreSQL for production
