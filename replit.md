# Philo Space - Philosophical Inquiry App

## Overview

Philo Space is a Progressive Web Application (PWA) designed for philosophical inquiry and mindful exploration. The app provides an interactive cosmic-themed interface that guides users through AI-powered dialogues with historical philosophers like Socrates, Descartes, Buddha, and Bodhidharma. The application features multiple philosophical exploration paths including foundational questions ("What is the universe?", "What is life?"), scientific inquiry perspectives, and critical thinking exercises. Built as a cross-platform application, it works on web browsers, Android, and iOS devices from a single TypeScript codebase.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
The application uses a React-based Single Page Application (SPA) with TypeScript for type safety. The UI is built with Tailwind CSS and shadcn/ui components to achieve a cosmic/space aesthetic while maintaining accessibility. Wouter provides lightweight client-side routing, while Framer Motion handles animations and transitions. React Query manages server state and caching for AI dialogue interactions. The app implements PWA features including service workers for offline functionality and responsive design optimized for mobile-first experiences.

### Backend Architecture
The backend follows a minimal Express.js API pattern with TypeScript. The server handles health checks, security middleware, and basic routing. Input sanitization and rate limiting protect against common security threats. The architecture is designed to be lightweight since the primary AI functionality is handled through external APIs rather than complex backend processing.

### Data Storage Solutions
PostgreSQL database with Drizzle ORM provides type-safe database operations. The schema supports user management, dialogue session persistence, journal entries, and "dot entries" for reflection exercises. Browser localStorage handles temporary dialogue state and user preferences. Session management is basic, supporting both authenticated users and anonymous usage patterns appropriate for philosophical inquiry.

### Authentication and Authorization
The system supports optional user authentication with a simple username/password schema. The app is designed to work primarily in anonymous mode, allowing immediate access to philosophical dialogues without registration barriers. Privacy-focused design includes local-only data storage options and minimal data collection.

### AI Integration Architecture
Multi-provider AI system with fallback capabilities using Together AI (Llama 3.3 70B), OpenAI GPT-4, Anthropic Claude, and Groq. The system includes rate limiting, request queuing, response caching (10-minute cache), and automatic provider switching for reliability. Philosopher personalities are implemented through structured prompts with persona-specific configurations including temperature, token limits, and model preferences. Commercial scaling configuration supports 5,000+ concurrent users through load balancing and queue management.

### Mobile and Cross-Platform Support
Capacitor framework enables native mobile app deployment for Android and iOS from the same codebase. Status bar styling, keyboard handling, and hardware back button management are configured for native mobile experiences. PWA features include offline functionality, app icons, and native app-like behaviors in mobile browsers.

## External Dependencies

### Core AI Providers
- **Together AI**: Primary AI provider using Llama 3.3 70B Instruct Turbo model for philosophical dialogues
- **OpenAI**: Secondary provider with GPT-4 for enhanced conversation quality
- **Anthropic Claude**: Tertiary provider for dialogue diversity
- **Groq**: Backup provider for fast inference when others are unavailable

### Database and Storage
- **Neon PostgreSQL**: Serverless PostgreSQL database for data persistence
- **Drizzle ORM**: Type-safe database operations and migrations
- **Browser Storage**: Local storage and session storage for temporary data

### Development and Deployment
- **Vite**: Build tool and development server
- **Capacitor**: Cross-platform mobile app deployment
- **Vercel/Railway**: Potential deployment platforms (based on config)

### UI and Animation
- **shadcn/ui**: Component library built on Radix UI primitives
- **Tailwind CSS**: Utility-first CSS framework
- **Framer Motion**: Animation library for cosmic UI effects
- **Lucide React**: Icon library

### Additional Services
- **Google Cloud Storage**: Optional file storage capabilities
- **PWA Service Workers**: Offline functionality and caching
- **Security Headers**: CORS, rate limiting, and input sanitization