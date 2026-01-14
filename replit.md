# Broker Lead Funnel & Portal

## Overview

A full-stack web application for a Broker Lead Funnel and Broker Portal. The platform allows financial brokers to advertise their expertise through public profile pages, capture leads via contact forms, and manage those leads through a dashboard. The system supports two user roles: brokers who manage their profiles and leads, and admins with broader access.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript, bundled using Vite
- **Routing**: Wouter (lightweight React router)
- **State Management**: TanStack Query for server state and data fetching
- **UI Components**: Shadcn/UI component library built on Radix UI primitives
- **Styling**: Tailwind CSS with custom CSS variables for theming
- **Form Handling**: React Hook Form with Zod validation via @hookform/resolvers

### Backend Architecture
- **Runtime**: Node.js with Express
- **API Design**: RESTful endpoints defined in `shared/routes.ts` with Zod schemas for validation
- **Authentication**: Session-based auth using Passport.js with local strategy, passwords hashed with scrypt
- **Session Storage**: PostgreSQL-backed sessions via connect-pg-simple

### Data Layer
- **Database**: PostgreSQL
- **ORM**: Drizzle ORM with drizzle-zod for schema-to-validation integration
- **Schema Location**: `shared/schema.ts` contains all table definitions
- **Migrations**: Managed via drizzle-kit with `db:push` command

### Key Data Models
- **Users**: Authentication with role-based access (admin/broker)
- **Broker Profiles**: Professional details, specialties, service areas, contact info
- **Leads**: Customer inquiries with status tracking (New, Contacted, In Progress, Converted, Lost)
- **Lead Notes**: Follow-up notes attached to leads
- **Social Posts**: Content calendar for broker social media

### Build System
- **Development**: tsx for running TypeScript directly
- **Production Build**: Custom script using esbuild for server, Vite for client
- **Output**: Server bundles to `dist/index.cjs`, client to `dist/public`

### AI Integrations
- OpenAI integration available via `server/openai.ts`
- Modular integration patterns in `server/replit_integrations/` for chat, image generation, and batch processing

## External Dependencies

### Database
- PostgreSQL via `DATABASE_URL` environment variable
- Session store uses same database connection pool

### Authentication
- `SESSION_SECRET` environment variable for session signing (falls back to default in development)

### AI Services
- OpenAI API configured via `AI_INTEGRATIONS_OPENAI_API_KEY` and `AI_INTEGRATIONS_OPENAI_BASE_URL` environment variables

### Third-Party Libraries
- **Charts**: Recharts for dashboard analytics
- **Icons**: Lucide React
- **Date Handling**: date-fns
- **Animations**: Framer Motion (per requirements)