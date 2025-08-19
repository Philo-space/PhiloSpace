# 🌌 Philo Space - Philosophical Inquiry App

Philo Space is a Progressive Web Application (PWA) designed for philosophical inquiry and mindful exploration. The app provides an interactive cosmic visualization interface that guides users through Socratic dialogues with AI-powered philosophers.

![Philo Space](https://img.shields.io/badge/License-MIT-blue.svg)
![React](https://img.shields.io/badge/React-18.3.1-blue)
![TypeScript](https://img.shields.io/badge/TypeScript-5.6.3-blue)
![Express](https://img.shields.io/badge/Express-4.21.2-green)

## ✨ Features

- **AI-Powered Philosophical Dialogues**: Engage with historical philosophers like Socrates, Descartes, Buddha, and Bodhidharma
- **Cosmic Interactive Interface**: Immersive space-themed visualization for contemplative exploration
- **Cross-Platform Support**: Web, PWA, Android, and iOS applications from a single codebase
- **Progressive Web App**: Offline functionality with service worker implementation
- **Mobile-First Design**: Optimized for both mobile and desktop philosophical journeys
- **Dark Theme Support**: Cosmic aesthetic with accessibility-focused design
- **Journal Integration**: Persistent note-taking for philosophical insights

## 🚀 Quick Start

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- PostgreSQL database (or use the built-in Neon database)

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/your-username/philo-space.git
   cd philo-space
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   ```
   Edit `.env` with your API keys (see [Environment Variables](#environment-variables))

4. **Set up the database**
   ```bash
   npm run db:push
   ```

5. **Start the development server**
   ```bash
   npm run dev
   ```

6. **Open your browser**
   Navigate to `http://localhost:5000`

## 🌍 Environment Variables

Create a `.env` file in the root directory with the following variables:

```bash
# Database (Required)
DATABASE_URL=your_postgresql_connection_string

# AI Provider API Keys (At least one required)
OPENAI_API_KEY=your_openai_api_key_here
ANTHROPIC_API_KEY=your_anthropic_api_key_here
TOGETHER_API_KEY_PAID=your_together_paid_api_key_here
GROQ_API_KEY=your_groq_api_key_here

# Optional: Google Cloud Storage (for file uploads)
GOOGLE_APPLICATION_CREDENTIALS=path_to_service_account.json
```

### Getting API Keys

- **OpenAI**: Visit [OpenAI API](https://platform.openai.com/api-keys)
- **Anthropic**: Visit [Anthropic Console](https://console.anthropic.com/)
- **Together AI**: Visit [Together AI](https://api.together.xyz/)
- **Groq**: Visit [Groq Console](https://console.groq.com/)

## 📱 Mobile App Development

### Android

1. **Build the web app**
   ```bash
   npm run build
   ```

2. **Sync with Capacitor**
   ```bash
   npx cap sync android
   ```

3. **Open in Android Studio**
   ```bash
   npx cap open android
   ```

### iOS

1. **Build the web app**
   ```bash
   npm run build
   ```

2. **Sync with Capacitor**
   ```bash
   npx cap sync ios
   ```

3. **Open in Xcode**
   ```bash
   npx cap open ios
   ```

## 🏗️ Project Structure

```
philo-space/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── pages/          # Page components
│   │   ├── hooks/          # Custom React hooks
│   │   └── lib/            # Utilities and services
├── server/                 # Express.js backend
│   ├── routes.ts          # API routes
│   ├── storage.ts         # Database interface
│   └── db.ts              # Database connection
├── shared/                # Shared types and schemas
├── android/               # Android Capacitor project
├── ios/                   # iOS Capacitor project
├── public/                # Static assets
└── config/                # Configuration files
```

## 🛠️ Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run check` - Type check with TypeScript
- `npm run db:push` - Push database schema changes

## 🎯 Technology Stack

### Frontend
- **React** - UI framework
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **shadcn/ui** - Component library
- **Framer Motion** - Animations
- **Wouter** - Routing
- **React Query** - State management

### Backend
- **Express.js** - Web server
- **PostgreSQL** - Database
- **Drizzle ORM** - Database toolkit
- **Zod** - Schema validation

### Mobile
- **Capacitor** - Native app deployment
- **PWA** - Progressive web app features

## 🤝 Contributing

We welcome contributions! Please see our [Contributing Guide](CONTRIBUTING.md) for details.

### Development Workflow

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Make your changes
4. Run tests and linting
5. Commit your changes (`git commit -m 'Add amazing feature'`)
6. Push to the branch (`git push origin feature/amazing-feature`)
7. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🌟 Features Roadmap

- [ ] Enhanced AI dialogue memory
- [ ] Voice interactions
- [ ] AR/VR support
- [ ] Multiplayer philosophical discussions
- [ ] Advanced journal features
- [ ] Multilingual support

## 📞 Support

- 📫 Issues: [GitHub Issues](https://github.com/your-username/philo-space/issues)
- 💬 Discussions: [GitHub Discussions](https://github.com/your-username/philo-space/discussions)

## 🙏 Acknowledgments

- Created by **Orgilbold Ochirbat**
- Built with modern web technologies and AI services
- Inspired by Socratic dialogue and contemplative practices
- Thanks to the open-source community for the amazing tools and libraries

---

*Embark on a journey of philosophical discovery through the cosmos of human thought.* 🌌✨