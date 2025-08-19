# Philo Space - Philosophical Inquiry App

## Overview

Philo Space is a Progressive Web Application (PWA) designed for philosophical inquiry and mindful exploration through AI-powered conversations with historical philosophers and thinkers. The app provides an immersive cosmic-themed interface that guides users through structured philosophical dialogues across four main inquiry modes: "Why" (existential questioning), "What" (foundational concepts), "How" (critical thinking), and "Dot" (connecting insights). Built as a cross-platform solution, it works seamlessly on web browsers, mobile devices, and can be deployed as native Android/iOS apps.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
The application uses React 18 with TypeScript for type safety and component-based architecture. The UI is built with Tailwind CSS and shadcn/ui components to achieve a cosmic/space aesthetic. The routing system uses Wouter for lightweight client-side navigation. The app follows a mobile-first design approach with responsive layouts optimized for philosophical contemplation. State management is handled through React hooks and React Query for server state synchronization. The app implements PWA capabilities with service worker support for offline functionality.

### Backend Architecture
The backend follows a minimal Express.js API pattern with TypeScript. The server implements security middleware including CORS, rate limiting, input sanitization, and request validation. The architecture supports both development and production environments with comprehensive logging, health checks, and performance monitoring. The system is designed to handle high concurrency with request queuing and caching mechanisms.

### Data Storage Solutions
PostgreSQL database with Drizzle ORM provides type-safe database operations and migrations. The schema supports user management (optional authentication), dialogue session persistence, journal entries, and "dot entries" for reflection exercises. The system implements privacy-first data handling with configurable retention policies (local-only, session-only, or none). Browser storage is used for temporary data and offline capabilities.

### Authentication and Authorization
The system supports optional user authentication with a simple username/password schema. The app is designed to work primarily in anonymous mode, allowing immediate access to philosophical dialogues without requiring registration. This approach removes barriers to philosophical exploration while still supporting personalized features for users who choose to create accounts.

### AI Integration Architecture
Multi-provider AI system with Together AI as the primary provider (Llama 3.3 70B Instruct Turbo), with fallback capabilities to OpenAI GPT-4, Anthropic Claude, and Groq. The system includes sophisticated persona management with historically accurate philosopher personalities, rate limiting, request queuing, response caching, and conversation validation. Each philosopher has customized temperature settings and conversation parameters to maintain authentic dialogue styles.

### Cross-Platform Support
Capacitor framework enables native mobile app deployment for Android and iOS from the same codebase. The configuration includes platform-specific optimizations for status bar styling, keyboard handling, hardware back button management, and app state handling. The build system supports web deployment alongside mobile app generation.

## External Dependencies

### Core AI Providers
- **Together AI**: Primary AI provider using Llama 3.3 70B Instruct Turbo model for philosophical dialogues with free tier access
- **OpenAI**: Secondary provider with GPT-4 for enhanced conversation quality and fallback support
- **Anthropic Claude**: Tertiary provider for dialogue diversity and specialized philosophical reasoning
- **Groq**: Backup provider for fast inference when primary providers are unavailable

### Database and Storage
- **Neon PostgreSQL**: Serverless PostgreSQL database for persistent data storage with automatic scaling
- **Drizzle ORM**: Type-safe database operations, schema management, and migration system
- **Browser Storage**: Local storage and session storage for client-side data persistence and offline functionality

### Development and Deployment
- **Vite**: Modern build tool and development server with hot module replacement
- **Capacitor**: Cross-platform mobile app framework for iOS and Android deployment
- **shadcn/ui**: Component library built on Radix UI primitives for accessible UI components
- **Framer Motion**: Animation library for smooth, contemplative user interactions

### Security and Privacy
- **Zod**: Runtime type validation and schema validation for API requests
- **Privacy Manager**: Custom privacy management system for GDPR compliance and user data control
- **Rate Limiting**: In-memory rate limiting for API protection and fair usage enforcement