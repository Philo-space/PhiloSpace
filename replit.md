# Overview

Philo Space is a Progressive Web Application (PWA) designed for philosophical inquiry and mindful exploration. The app provides an interactive cosmic-themed interface that facilitates AI-powered dialogues with historical philosophers and thinkers. Users can engage in Socratic conversations, explore fundamental questions about existence, science, and critical thinking, while maintaining a journal for personal reflections. The application serves as a contemplative space for intellectual exploration with support for both web and mobile platforms.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
The application uses React 18.3.1 with TypeScript for type safety and modern development practices. The UI is built with Tailwind CSS and shadcn/ui components to achieve a cosmic/space aesthetic. Framer Motion provides smooth animations throughout the user experience. The frontend follows a Single Page Application (SPA) pattern with client-side routing using Wouter. The app implements a Progressive Web App (PWA) architecture with service workers for offline functionality and mobile app-like experience.

## Backend Architecture
The backend follows a minimal Express.js API pattern with TypeScript for consistency. The server handles health checks, security middleware, rate limiting, and basic routing. Input sanitization and CORS protection are implemented for security. The architecture supports graceful degradation when AI providers are unavailable and includes performance monitoring utilities for production deployment.

## Mobile and Cross-Platform Support
Capacitor framework enables native mobile app deployment for Android and iOS from the same codebase. The configuration includes status bar styling, keyboard handling, and hardware back button management for native mobile experience. The app can be published to Google Play Store and Apple App Store with proper signing and metadata configuration.

## Data Storage Solutions
PostgreSQL database with Drizzle ORM provides type-safe database operations. The schema supports user management, dialogue session persistence, journal entries, and "dot entries" for reflection exercises. The application includes fallback to in-memory storage for development and graceful operation without database connectivity.

## Authentication and Authorization
The system supports optional user authentication with a simple username/password schema. The app is designed to work primarily in anonymous mode, allowing immediate access to philosophical dialogues without registration barriers. Privacy settings allow users to control data retention policies including local-only, session-only, or no data storage options.

## AI Integration Architecture
Multi-provider AI system with fallback capabilities using Together AI (Llama 3.3 70B), OpenAI GPT-4, Anthropic Claude, and Groq. The system includes rate limiting, request queuing, response caching (10-minute cache), and automatic provider switching for high availability. Commercial configuration supports 5,000+ concurrent users with load balancing across providers. Each philosopher persona has specific prompt engineering with doctrine anchors, canonical sources, and conversation constraints.

## Privacy and Security Architecture
Comprehensive privacy management system with configurable data retention policies. Security features include input sanitization, rate limiting, CORS protection, and secure headers. The application can operate independently without external dependencies for maximum user privacy and data sovereignty.

# External Dependencies

## Core AI Providers
- **Together AI**: Primary AI provider using Llama 3.3 70B Instruct Turbo model for philosophical dialogues with 600 requests/minute capacity
- **OpenAI**: Secondary provider with GPT-4 for enhanced conversation quality (3,000 requests/minute)
- **Anthropic Claude**: Tertiary provider using Claude-3-haiku for dialogue diversity (4,000 requests/minute)
- **Groq**: Backup provider for fast inference using Llama-3.1-70b-versatile (6,000 requests/minute)

## Database and Storage
- **Neon PostgreSQL**: Serverless PostgreSQL database for data persistence with connection pooling
- **Drizzle ORM**: Type-safe database operations and schema migrations
- **Browser Storage**: Local storage and session storage for privacy-conscious temporary data management

## Development and Deployment Infrastructure
- **Vite**: Modern build tool and development server with hot module replacement
- **Capacitor**: Cross-platform mobile app deployment framework for Android and iOS
- **ESBuild**: Fast bundling for production builds
- **TypeScript**: Type safety across frontend, backend, and shared schemas

## UI and User Experience
- **shadcn/ui**: Component library built on Radix UI primitives for accessible design
- **Radix UI**: Headless UI components for accessibility and customization
- **Framer Motion**: Animation library for smooth transitions and cosmic visualizations
- **Tailwind CSS**: Utility-first CSS framework for rapid UI development
- **Lucide React**: Icon library for consistent iconography

## Security and Performance
- **Zod**: Runtime type validation for API endpoints and user inputs
- **React Hook Form**: Form management with validation integration
- **TanStack Query**: Data fetching, caching, and synchronization for optimal performance