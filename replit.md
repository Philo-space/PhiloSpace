# Overview

Philo Space is a Progressive Web Application (PWA) designed for philosophical inquiry and mindful exploration. The app provides an immersive cosmic-themed interface where users can engage in AI-powered dialogues with historical philosophers like Socrates, Descartes, Buddha, and Bodhidharma. The application follows a structured inquiry approach, guiding users through different philosophical perspectives across "Why," "What," and "How" categories, with additional features for journaling and reflection through "dot entries."

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
The application uses React 18.3.1 with TypeScript for type safety, built as a Single Page Application (SPA) using Vite. The UI framework combines Tailwind CSS with shadcn/ui components to create a cosmic/space aesthetic. Framer Motion provides smooth animations and transitions throughout the interface. The routing is handled by Wouter for lightweight client-side navigation. The app follows a mobile-first design approach with responsive layouts optimized for both mobile and desktop experiences.

## Backend Architecture
The backend is built with Express.js using TypeScript, providing a minimal API layer. The server implements security middleware including CORS handling, rate limiting (100 requests per 15 minutes), input sanitization, and XSS protection. Request logging and performance monitoring are included for development and production environments. The architecture supports both development (with Vite middleware) and production (serving static files) deployment modes.

## Data Storage Solutions
PostgreSQL with Drizzle ORM provides type-safe database operations through a schema supporting users, dialogue sessions, journal entries, and dot entries. The database uses Neon serverless PostgreSQL for cloud deployment. Local storage is used for privacy-conscious data retention, session management, and offline functionality. The app is designed to work primarily in anonymous mode while supporting optional user authentication.

## Authentication and Authorization
Simple username/password authentication system with optional user accounts. The app prioritizes anonymous usage for immediate philosophical engagement without barriers. Session management uses both browser storage and optional database persistence based on user privacy preferences.

## AI Integration Architecture
Multi-provider AI system with intelligent fallback capabilities. Primary provider is Together AI using Llama 3.3 70B Instruct Turbo (free tier), with additional providers including OpenAI GPT-4, Anthropic Claude, and Groq for redundancy. The system includes rate limiting awareness, request queuing, response caching (10-minute cache), and load balancing across providers. Commercial configuration supports up to 13,600 requests per minute across all providers for enterprise scale.

## Cross-Platform Support
Capacitor framework enables native mobile app deployment for Android and iOS from the same codebase. PWA functionality includes service workers for offline capability, app manifest for installation, and optimized mobile interactions. Status bar styling, keyboard handling, and hardware back button management are configured for native mobile experience.

## Privacy and Security Architecture
Privacy-first design with configurable data retention policies (local-only, session-only, or none). Security features include input sanitization, rate limiting, CORS protection, and content security policies. The app can operate independently without external tracking or analytics, with all data processing happening locally or through chosen AI providers only.

# External Dependencies

## AI Providers
- **Together AI**: Primary AI provider using Llama 3.3 70B Instruct Turbo model for philosophical dialogues with free tier support
- **OpenAI**: Secondary provider with GPT-4 for enhanced conversation quality and fallback capability
- **Anthropic Claude**: Tertiary provider for dialogue diversity and additional AI model options
- **Groq**: Backup provider for fast inference when primary providers are unavailable

## Database and Infrastructure
- **Neon PostgreSQL**: Serverless PostgreSQL database for persistent data storage
- **Drizzle ORM**: Type-safe database operations, migrations, and schema management
- **WebSocket Support**: For real-time AI streaming responses through ws library

## Development and Build Tools
- **Vite**: Primary build tool and development server with React plugin
- **Capacitor**: Cross-platform mobile app framework for Android and iOS deployment
- **TypeScript**: Type safety across the entire codebase
- **ESBuild**: Production bundling for server-side code

## UI and Design Libraries
- **shadcn/ui**: Comprehensive component library built on Radix UI primitives
- **Tailwind CSS**: Utility-first CSS framework for responsive design
- **Framer Motion**: Animation library for smooth transitions and cosmic-themed effects
- **Lucide React**: Icon library for consistent UI elements

## Privacy and Security
- **Zod**: Runtime type validation for environment variables and user input
- **Input Sanitization**: Custom middleware for XSS protection and data validation
- **Rate Limiting**: In-memory rate limiting for API protection