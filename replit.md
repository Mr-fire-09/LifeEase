# LifeEase - Smart Daily Task & Wellness Manager

## Overview

LifeEase is a full-stack web application designed to help users manage their daily tasks, track habits, monitor wellness, and gain insights through analytics. The application combines productivity management with personal wellness tracking, featuring AI-powered suggestions and beautiful data visualization. It's built as a modern single-page application with real-time features and a comprehensive dashboard interface.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
The frontend is built using React with TypeScript, leveraging modern development practices:

- **Framework**: React with Vite as the build tool for fast development and hot module replacement
- **UI Library**: shadcn/ui components built on Radix UI primitives for accessible, customizable components
- **Styling**: Tailwind CSS with CSS variables for theming and responsive design
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack Query (React Query) for server state management and caching
- **Forms**: React Hook Form with Zod for type-safe form validation
- **File Structure**: Organized into pages, components, hooks, and utilities with clear separation of concerns

### Backend Architecture
The backend follows a RESTful API design pattern:

- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript for type safety across the entire stack
- **Database ORM**: Drizzle ORM for type-safe database operations
- **API Design**: RESTful endpoints with proper HTTP methods and status codes
- **Middleware**: Custom logging, error handling, and request processing
- **File Structure**: Separation between routes, storage layer, and database configuration

### Authentication System
Authentication is handled through Replit's OIDC (OpenID Connect) integration:

- **Provider**: Replit OAuth for seamless integration in the Replit environment
- **Session Management**: Express sessions with PostgreSQL storage using connect-pg-simple
- **Security**: HTTP-only cookies with secure flags for production environments
- **User Management**: Automatic user creation and profile management

### Database Design
The application uses PostgreSQL with a well-structured schema:

- **Users Table**: Stores user profiles with OAuth integration
- **Tasks Table**: Manages todo items with categories, priorities, and due dates
- **Habits Table**: Tracks recurring activities and habit formation
- **Habit Logs**: Records daily habit completion data
- **Wellness Logs**: Stores health and wellness metrics
- **Activity Logs**: Maintains audit trail of user actions
- **Sessions Table**: Manages user authentication sessions

### Development Environment
The project is configured for modern development workflows:

- **Build System**: Vite for frontend, esbuild for backend bundling
- **Development Server**: Hot reload for both frontend and backend
- **Type Checking**: Comprehensive TypeScript configuration with strict mode
- **Database Migrations**: Drizzle Kit for schema management and migrations
- **Environment Configuration**: Separate development and production builds

### API Structure
The REST API follows a consistent pattern:

- **Authentication Routes**: `/api/auth/*` for user management
- **Task Management**: `/api/tasks/*` for CRUD operations on tasks
- **Habit Tracking**: `/api/habits/*` for habit management and logging
- **Wellness Monitoring**: `/api/wellness/*` for health metrics
- **Analytics**: `/api/activity/*` for user activity and insights
- **Error Handling**: Consistent error responses with proper HTTP status codes

### Security Considerations
Security is implemented at multiple layers:

- **Authentication**: OIDC integration with secure session management
- **Authorization**: Route-level protection with user context validation
- **Data Validation**: Zod schemas for input validation and type safety
- **Session Security**: Secure cookies with appropriate expiration times
- **Database Security**: Parameterized queries through Drizzle ORM

## External Dependencies

### Core Framework Dependencies
- **@neondatabase/serverless**: PostgreSQL database connectivity optimized for serverless environments
- **drizzle-orm**: Type-safe ORM for database operations and query building
- **express**: Web application framework for the backend API server
- **react**: Frontend library for building the user interface
- **@tanstack/react-query**: Server state management and data fetching

### UI and Design Dependencies
- **@radix-ui/***: Collection of low-level UI primitives for building the component system
- **tailwindcss**: Utility-first CSS framework for styling
- **class-variance-authority**: Utility for creating variant-based component APIs
- **lucide-react**: Icon library providing consistent iconography

### Authentication Dependencies
- **openid-client**: OIDC client implementation for Replit authentication
- **passport**: Authentication middleware for Node.js
- **express-session**: Session management middleware
- **connect-pg-simple**: PostgreSQL session store for persistent sessions

### Development Dependencies
- **vite**: Fast build tool and development server
- **typescript**: Type system for JavaScript providing compile-time type checking
- **@vitejs/plugin-react**: Vite plugin for React support
- **drizzle-kit**: Database migration and introspection tools

### Validation and Forms
- **zod**: TypeScript-first schema validation library
- **react-hook-form**: Performant forms library with minimal re-renders
- **@hookform/resolvers**: Resolver library connecting React Hook Form with Zod

### Utility Dependencies
- **date-fns**: Modern JavaScript date utility library
- **clsx**: Utility for constructing className strings conditionally
- **wouter**: Minimalist routing library for React applications