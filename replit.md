# SecureCore ISMS

## Overview

SecureCore ISMS is a comprehensive Information Security Management System (ISMS) web application implementing ISO/IEC 27001 standards. The application provides organizations with tools to manage their security posture through asset inventory management, risk assessment, Statement of Applicability (SoA) tracking, incident management, and comprehensive audit logging. Built with a lightweight architecture suitable for cloud deployment, it features role-based access control, secure authentication, and real-time security metrics dashboards.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
The client-side is built using React 18 with TypeScript, implementing a single-page application (SPA) pattern. The application uses Wouter for lightweight client-side routing instead of React Router to minimize bundle size. State management relies on TanStack Query for server state and React's built-in state management for local component state. The UI is constructed using Tailwind CSS for styling with Shadcn/ui components providing consistent design patterns. Form handling is managed through React Hook Form with Zod for client-side validation, ensuring data integrity before submission.

### Backend Architecture
The server follows a RESTful API design using Express.js as the web framework. The application implements a layered architecture with clear separation between routes, middleware, services, and data access layers. Authentication is handled through JWT tokens with bcrypt for password hashing, supporting role-based access control with four distinct user roles (admin, security_officer, staff, auditor). The audit service provides centralized logging for all security-relevant actions, maintaining compliance with ISO 27001 requirements.

### Data Storage Architecture
The application uses PostgreSQL as the primary database, configured through Drizzle ORM for type-safe database operations. The schema is designed to support core ISMS entities including users, assets, risks, SoA controls, incidents, and audit logs. Database migrations are managed through Drizzle Kit, ensuring consistent schema updates across environments. The storage layer implements an interface pattern allowing for potential database substitution while maintaining API compatibility.

### Security Architecture
Multi-layered security implementation includes Helmet.js for security headers, CORS configuration for cross-origin protection, and express-rate-limit for DDoS protection. Input validation occurs at multiple levels using Zod schemas on both client and server sides. The authentication system supports MFA simulation through TOTP codes and maintains secure session management through JWT tokens. All security-relevant actions are logged to the audit trail for compliance tracking.

### Component Architecture
The frontend follows a component-based architecture with reusable UI components in the `/components/ui` directory. Business logic components are organized by feature areas (dashboard, forms, layout) promoting modularity and maintainability. Custom hooks encapsulate common functionality like authentication state management and mobile device detection. The layout system uses a responsive sidebar design with proper accessibility support and keyboard navigation.

## External Dependencies

### Core Framework Dependencies
- **Node.js with Express.js**: Web server framework providing RESTful API endpoints
- **React 18**: Frontend framework with TypeScript for type safety
- **Drizzle ORM**: Type-safe database operations and schema management
- **TanStack Query**: Server state management and caching for the frontend

### Database and Storage
- **PostgreSQL**: Primary database for persistent data storage (configured via DATABASE_URL environment variable)
- **@neondatabase/serverless**: PostgreSQL driver optimized for serverless environments

### Authentication and Security
- **jsonwebtoken**: JWT token generation and verification for authentication
- **bcrypt**: Secure password hashing with configurable salt rounds
- **helmet**: Security headers middleware for Express.js
- **express-rate-limit**: Rate limiting to prevent brute force attacks
- **cors**: Cross-Origin Resource Sharing configuration

### Validation and Forms
- **zod**: Schema validation for both client and server-side data validation
- **react-hook-form**: Form state management and validation
- **@hookform/resolvers**: Integration between React Hook Form and Zod

### UI and Styling
- **Tailwind CSS**: Utility-first CSS framework for responsive design
- **@radix-ui**: Headless UI components for accessibility and functionality
- **lucide-react**: Icon library for consistent iconography
- **class-variance-authority**: Utility for creating type-safe component variants

### Development and Build Tools
- **Vite**: Frontend build tool and development server
- **TypeScript**: Static type checking for JavaScript
- **ESBuild**: Fast JavaScript bundler for production builds
- **tsx**: TypeScript execution environment for development

### Date and Utility Libraries
- **date-fns**: Date manipulation and formatting utilities
- **nanoid**: Secure URL-friendly unique ID generator
- **clsx**: Utility for constructing className strings conditionally
