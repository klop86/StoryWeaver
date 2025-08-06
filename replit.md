# Ember Spark - Interactive Children's Story Generator

## Overview

Ember Spark is a full-stack web application that creates personalized, interactive children's stories with AI-generated content and narrated videos. The platform features a mobile-first design with a warm, whimsical aesthetic inspired by coding themes. Users are guided through story creation via swipeable prompt cards and a multi-step story builder, with premium features available through tiered subscription plans. Built with React frontend, Express backend, and Stripe payment integration.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **React SPA**: Single-page application using React 18 with TypeScript
- **Routing**: Wouter for client-side routing with pages for Ember Spark homepage, story builder, story output, paywall, and success
- **UI Framework**: Shadcn/ui components built on Radix UI primitives with Tailwind CSS styling
- **Design System**: Mobile-first approach with warm color palette (beige/cream backgrounds, coral accents, electric blue CTAs) inspired by children's book illustrations
- **State Management**: 
  - TanStack Query for server state and API calls
  - Local React hooks for component state
  - localStorage for session persistence
- **Form Handling**: React Hook Form with Zod validation
- **Styling**: Tailwind CSS with CSS variables for theming and custom animations (floating icons, pulse effects)

### Backend Architecture
- **Server Framework**: Express.js with TypeScript
- **API Design**: RESTful endpoints for stories, purchases, and payment processing
- **Request Handling**: JSON body parsing with custom logging middleware
- **Error Handling**: Centralized error handling with status code mapping
- **Development Setup**: Vite integration for hot reloading in development

### Data Storage
- **Database**: PostgreSQL with Drizzle ORM
- **Schema Design**:
  - Users table with Stripe customer integration
  - Stories table with session-based tracking and chapter unlocking
  - Purchases table linking users, stories, and payment status
- **Migration System**: Drizzle Kit for schema migrations
- **Connection**: Neon Database serverless PostgreSQL

### Authentication & Session Management
- **Session Storage**: In-memory storage with fallback to localStorage for guest users
- **User Identification**: Session IDs for anonymous users, user IDs for authenticated users
- **Story Persistence**: Stories tied to both session IDs and user accounts

### Payment Processing
- **Payment Gateway**: Stripe integration for subscription and one-time payments
- **Payment Plans**:
  - Single story ($1.99)
  - Monthly subscription ($4.49)
  - Yearly subscription ($29.99)
- **Payment Flow**: Payment Elements for secure checkout with client-side confirmation
- **Purchase Tracking**: Database records linking payments to stories and users

### Story Generation System
- **Homepage Experience**: Swipeable prompt cards featuring coding-themed story ideas with touch gesture support
- **Multi-step Builder**: Progressive form with validation at each step (6 steps total)
- **Story Structure**: Hero traits, world settings, problems, plans, twists, and endings
- **Prompt System**: Pre-built coding adventure prompts (robot gardener, coding wizard, spaceship adventures, etc.)
- **Chapter System**: Unlockable chapters with premium content behind paywall
- **Content Generation**: Placeholder for AI story generation integration

### Development Workflow
- **Build System**: Vite for frontend bundling, esbuild for backend compilation
- **Type Safety**: Shared TypeScript schemas between frontend and backend
- **Hot Reloading**: Vite dev server with Express middleware integration
- **Path Aliases**: Configured imports for cleaner code organization

## External Dependencies

### Core Framework Dependencies
- **React Ecosystem**: React 18, React DOM, TypeScript
- **Backend**: Express.js, Node.js runtime
- **Build Tools**: Vite, esbuild, PostCSS, Autoprefixer

### Database & ORM
- **Database**: Neon Database (serverless PostgreSQL)
- **ORM**: Drizzle ORM with Drizzle Kit for migrations
- **Validation**: Zod for schema validation and type safety

### UI & Styling
- **Component Library**: Radix UI primitives (@radix-ui/react-*)
- **Styling**: Tailwind CSS with class-variance-authority for variants
- **Utilities**: clsx for conditional classes, date-fns for date handling

### Payment Processing
- **Stripe**: @stripe/stripe-js and @stripe/react-stripe-js for payment processing
- **Session Storage**: connect-pg-simple for PostgreSQL-backed sessions

### Development Tools
- **Replit Integration**: Cartographer plugin and runtime error modal for Replit environment
- **Hot Reloading**: Vite plugins for development experience
- **Code Quality**: TypeScript strict mode, ESLint configuration

### State Management & API
- **Data Fetching**: TanStack React Query for server state management
- **Form Handling**: React Hook Form with Hookform resolvers
- **HTTP Client**: Native fetch API with custom request wrapper

### Utility Libraries
- **Icons**: Lucide React for consistent iconography
- **UUID Generation**: crypto.randomUUID for unique identifiers
- **Command Interface**: cmdk for search and command interfaces