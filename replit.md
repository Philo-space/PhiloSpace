# Philo Space - Philosophical Inquiry App

## Overview

Philo Space is a Progressive Web Application (PWA) designed for philosophical inquiry and mindful exploration. The app provides an interactive cosmic-themed interface that guides users through AI-powered dialogues with historical philosophers like Socrates, Descartes, Buddha, and Bodhidharma. The application features a "Choose Your Own Adventure" style navigation system with three main inquiry paths: Why (foundational questions), What (exploration of concepts), and How (practical applications). The app includes cosmic visualizations, journal functionality, and supports both web and mobile platforms through Capacitor.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
The application uses a React-based Single Page Application (SPA) with TypeScript for type safety. The UI is built with Tailwind CSS and shadcn/ui components to achieve a cosmic/space aesthetic while maintaining accessibility. Framer Motion provides smooth animations and transitions throughout the user experience. The routing system uses Wouter for lightweight client-side navigation. The app implements a Progressive Web App (PWA) architecture with service workers for offline functionality and app-like experience on mobile devices.

### Backend Architecture
The backend follows a minimal Express.js API pattern with TypeScript. The server handles health checks, security middleware, and basic routing. Input sanitization and rate limiting protect against common attacks. The architecture prioritizes simplicity and includes comprehensive error handling and logging utilities for production monitoring. Performance monitoring tracks response times and system health for commercial scaling.

### Data Storage Solutions
PostgreSQL database with Drizzle ORM provides type-safe database operations. The schema supports user management, dialogue session persistence, journal entries, and "dot entries" for reflection exercises. The system includes fallback to in-memory storage when database is unavailable. Data retention policies allow users to control how long their conversations and journal entries are stored locally or in the database.

### Authentication and Authorization
The system supports optional user authentication with a simple username/password schema. The app is designed to work primarily in anonymous mode, allowing immediate access to philosophical dialogues without registration. Privacy-first approach with local storage options and comprehensive privacy settings management.

### AI Integration Architecture
Multi-provider AI system with fallback capabilities using Together AI (Llama 3.3 70B), OpenAI GPT-4, Anthropic Claude, and Groq. The system includes rate limiting, request queuing, response caching (10-minute cache), and sophisticated prompt engineering with persona-specific configurations. Commercial scaling support for 5,000+ concurrent users with load balancing and queue management. Persona validation ensures historically accurate and philosophically authentic responses.

### Mobile and Cross-Platform Support
Capacitor framework enables native mobile app deployment for Android and iOS from the same codebase. Status bar styling, keyboard handling, and hardware back button management are configured for native app experience. PWA features provide app-like functionality in web browsers with offline capability and home screen installation.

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
- **Framer Motion**: Animation library for smooth transitions
- **Tailwind CSS**: Utility-first CSS framework with cosmic theme customization
- **Lucide React**: Icon library for consistent iconography

### Mobile Platform Integration
- **Capacitor Plugins**: App, StatusBar, Keyboard, and Haptics for native mobile features
- **PWA Service Worker**: Offline functionality and caching strategy