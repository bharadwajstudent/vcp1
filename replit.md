# Vitacure Partner

## Overview

Vitacure Partner is a responsive healthcare management web application designed for two primary user roles: Caretakers and Doctors/Hospitals. The platform facilitates real-time patient care request management and medical referral workflows. Built with a modern React frontend and Express backend, the application emphasizes clean medical aesthetics, professional functionality, and seamless user experiences for healthcare professionals.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript using Vite as the build tool
- **Routing**: Wouter for client-side routing with role-based page access
- **UI Framework**: Tailwind CSS with shadcn/ui component library for consistent design
- **State Management**: TanStack React Query for server state and caching with optimistic updates
- **Form Handling**: React Hook Form with Zod validation for type-safe form management
- **Styling**: CSS custom properties for theming with a medical-focused color palette (primary green #28a745)

### Backend Architecture
- **Framework**: Express.js with TypeScript running on Node.js
- **API Design**: RESTful endpoints with role-based access control
- **Database Layer**: Drizzle ORM for type-safe database operations
- **Session Management**: Express sessions with PostgreSQL session store
- **Error Handling**: Centralized error middleware with structured error responses
- **Development Tools**: Hot module replacement via Vite integration

### Database Design
- **ORM**: Drizzle with PostgreSQL as the primary database
- **Schema**: Type-safe schema definitions with enum constraints for status fields
- **Tables**: Users, caretaker/doctor profiles, requests, referrals, payments, notifications, and marketing assets
- **Relationships**: Foreign key relationships between users and their respective profile types
- **Session Storage**: Dedicated sessions table for authentication state persistence

### Authentication System
- **Provider**: Replit's OpenID Connect (OIDC) authentication
- **Authorization**: Role-based access control (caretaker, doctor roles)
- **Session Management**: Server-side sessions with secure cookie handling
- **Security**: CSRF protection and secure session configuration

### Real-time Features
- **Data Refresh**: Automatic polling intervals for live updates (30-second intervals for requests)
- **Optimistic Updates**: Immediate UI feedback before server confirmation
- **Activity Feeds**: Real-time notification system for user actions
- **State Synchronization**: Query invalidation patterns for consistent data across components

### Component Architecture
- **Layout System**: Responsive navbar and role-specific sidebar navigation
- **Dashboard Components**: Modular KPI cards, activity feeds, and data streams
- **Forms**: Reusable form components with validation and error handling
- **Notifications**: Toast notifications and in-app notification panels
- **Modal System**: Dialog-based workflows for creating referrals and managing requests

## External Dependencies

### Core Infrastructure
- **Database**: PostgreSQL via Neon Database serverless connections
- **Authentication**: Replit OIDC service for user authentication and session management
- **Hosting**: Replit deployment environment with integrated development tools

### UI and Styling
- **Component Library**: Radix UI primitives via shadcn/ui for accessible components
- **Icons**: Lucide React for consistent iconography
- **Fonts**: Google Fonts integration (DM Sans, Geist Mono, Architects Daughter)
- **CSS Processing**: PostCSS with Tailwind CSS and Autoprefixer

### Development Tools
- **Build System**: Vite with React plugin and TypeScript support
- **Code Quality**: ESBuild for production bundling
- **Development**: Replit-specific plugins for cartographer and error overlay
- **Database Management**: Drizzle Kit for schema migrations and database operations

### Form and Data Handling
- **Validation**: Zod for runtime type validation and schema definition
- **HTTP Client**: Fetch API with custom request wrapper for API communication
- **Date Handling**: date-fns for date manipulation and formatting
- **Query Management**: TanStack React Query for server state management and caching