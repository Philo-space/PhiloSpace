
# Philo Space

> *"The unexamined life is not worth living."* — Socrates

[![License: GPL-3.0](https://img.shields.io/badge/License-GPL--3.0-blue.svg)](LICENSE)
[![Build](https://github.com/Orios119/Philo_space/actions/workflows/security.yml/badge.svg)](https://github.com/Orios119/Philo_space/actions)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](CONTRIBUTING.md)
[![Security](https://img.shields.io/badge/Security-Hardened-green.svg)](SECURITY.md)

---

## 🌌 What is Philo Space?

Philo Space is an **open-source philosophical inquiry app** that guides you through AI-powered dialogues with history's greatest thinkers. It's not a chatbot — it's a structured journey through fundamental questions about existence, knowledge, and meaning.

Unlike typical AI apps, Philo Space:
- **Uses YOUR API keys** (BYOK — Bring Your Own Key) — **encrypted at rest** with AES-GCM via Web Crypto API
- **Stores everything locally** — no accounts, no cloud, no tracking
- **Structures inquiry philosophically** — not just chat, but guided exploration
- **Is 100% open source** under GPL-3.0

---

## 🔮 The Journey: Why/What/How/Dot

Philo Space isn't organized by features — it's organized by **fundamental questions**:

| Section | The Question | What You'll Explore |
|---------|--------------|---------------------|
| **Why** | *Why do I exist? Why do I wonder?* | Existential inquiry, uncertainty, meaning |
| **What** | *What is reality? What is knowledge?* | Foundations, science, nature of truth |
| **How** | *How do I think? How do systems work?* | Critical thinking, systemic design, depth |
| **Dot** | **.** | The irreducible point of curiosity itself |

The **Dot** (.) is the origin — a singularity from which all questions emerge. Like the Big Bang, like Descartes' *cogito*, like Zen's beginner's mind. You click it to begin.

---

## ✨ Key Features

### 🗣️ AI-Powered Philosophical Dialogues
Engage with simulated personas of:
- **Philosophers**: Socrates, Plato, Descartes,Nagarjuna, Buddha, and more
- **Scientists**: Isaac Newton, Leonardo Da Vinci, Albert Einstein, Nikola Tesla, 
- **Critical Thinkers**: Hannah Arendt, Micheal Foucault, Jean Baudrillard and Mark Fisher

### 🔐 Bring Your Own Key (BYOK)
- Use **your own API keys** from Anthropic, OpenAI, Google, Grok, or Together AI
- **No subscription** — pay only for what you use directly to providers
- **No middleman** — your conversations go directly to your chosen AI
- **Budget tracking** — monitor estimated costs and set spending limits

### 📓 Philosophical Journal
- Capture insights and reflections
- Rich text editing with formatting
- Voice notes (with transcription on Android)
- Local storage — your thoughts stay on your device

### 🗺️ DotMap: Influence Network
- Visualize how ideas connect across philosophers
- See conceptual relationships emerge from your dialogues
- Track your philosophical genealogy

### 🌍 Cross-Platform
- **Web** — Works in any modern browser
- **PWA** — Install as an app with offline support
- **Android** — Native app via Capacitor
- **iOS** — Native app via Capacitor

---

## 🔒 Privacy & Data

**Your data stays on your device. Period.**

| What | Where It Goes |
|------|---------------|
| Dialogues & Notes | Local storage only |
| API Keys | Local storage only |
| Usage Statistics | Local storage only |
| Personal Information | We don't collect any |

When you use AI features, your conversation is sent **directly** to your chosen AI provider (Anthropic, OpenAI, etc.) using **your** API key. We never see it. We have no servers. We have no database.

Read our full [Privacy Policy](PRIVACY_POLICY.md).

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- npm or yarn
- An API key from a supported AI provider

### Installation

```bash
# Clone the repository
git clone https://github.com/Orios119/Philo_space.git
cd Philo_space

# Install dependencies
npm install

# Start development server
npm run dev
```

Open `http://localhost:5000` in your browser.

### Setting Up Your AI Provider

1. Open the app and go to **Profile**
2. Find **BYOK (Bring Your Own Key)** section
3. Select your AI provider
4. Enter your API key
5. Choose a model
6. Start exploring!

### Supported AI Providers

| Provider | Models | Get API Key |
|----------|--------|-------------|
| **Anthropic** | Claude 3.5 Sonnet, Claude 3 Haiku, Claude 3 Opus | [console.anthropic.com](https://console.anthropic.com/) |
| **OpenAI** | GPT-4o, GPT-4o-mini, GPT-4 Turbo | [platform.openai.com](https://platform.openai.com/api-keys) |
| **Google** | Gemini 1.5 Pro, Gemini 1.5 Flash | [aistudio.google.com](https://aistudio.google.com/app/apikey) |
| **xAI** | Grok Beta, Grok 2 | [console.x.ai](https://console.x.ai/) |
| **Together AI** | Llama 3.3 70B, Llama 3.2 | [api.together.xyz](https://api.together.xyz/) |
| **Custom** | Any OpenAI-compatible endpoint | Your provider |

---

## 📱 Mobile Development

### Android

```bash
# Build the web app
npm run build

# Sync with Capacitor
npx cap sync android

# Open in Android Studio
npx cap open android
```

### iOS

```bash
# Build the web app
npm run build

# Sync with Capacitor
npx cap sync ios

# Open in Xcode
npx cap open ios
```

---

## 🏗️ Project Structure

```
PhiloSpace/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── pages/          # Page components (Why/What/How/Dot)
│   │   ├── hooks/          # Custom React hooks
│   │   └── lib/            # Utilities, AI integration, BYOK
│   └── public/             # Static assets, PWA manifest
├── android/                # Android Capacitor project
├── ios/                    # iOS Capacitor project
├── TERMS_OF_SERVICE.md     # Terms of Service
├── PRIVACY_POLICY.md       # Privacy Policy
└── LICENSE                 # GPL-3.0 License
```

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|------------|
| **UI Framework** | React 18 |
| **Language** | TypeScript |
| **Styling** | Tailwind CSS |
| **Components** | shadcn/ui |
| **Animations** | Framer Motion |
| **Routing** | Wouter |
| **State** | React Query, Zustand |
| **Mobile** | Capacitor 6 |
| **PWA** | Workbox |

---

## 🤝 Contributing

We welcome contributions! Philo Space is GPL-3.0 licensed, meaning any modifications must also be open source.

### How to Contribute

1. **Fork** the repository
2. **Create** a feature branch (`git checkout -b feature/your-feature`)
3. **Make** your changes
4. **Test** thoroughly
5. **Commit** (`git commit -m 'Add your feature'`)
6. **Push** (`git push origin feature/your-feature`)
7. **Open** a Pull Request

### Areas for Contribution

- 🌍 Translations and i18n
- 🎨 UI/UX improvements
- 🧠 New philosopher personas
- 📱 Mobile-specific features
- 🧪 Testing and QA
- 📖 Documentation

See [CONTRIBUTING.md](CONTRIBUTING.md) for detailed guidelines.

---

## 📋 Roadmap

- [ ] Voice dialogues (speech-to-text, text-to-speech)
- [ ] Multi-language support
- [ ] Extended philosopher library
- [ ] Dialogue export and sharing
- [ ] AR/VR contemplative experiences
- [ ] Meditation timer integration

---

## 📄 License

Philo Space is licensed under the **GNU General Public License v3.0** (GPL-3.0).

This means:
- ✅ You can use, modify, and distribute freely
- ✅ You can use it commercially
- ⚠️ Modifications must also be open source under GPL
- ⚠️ You must include the original license and copyright

See [LICENSE](LICENSE) for the full text.

---

## 📞 Support & Community

- 🐛 **Bug Reports**: [GitHub Issues](https://github.com/Oyut11/PhiloSpace/issues)
- 💬 **Discussions**: [GitHub Discussions](https://github.com/Oyut11/PhiloSpace/discussions)
- 📧 **Contact**: Through GitHub

---

## 🙏 Acknowledgments

Created by **Orgilbold Ochirbat** — a curious mind from Mongolia.

Built with gratitude for:
- The philosophers whose ideas transcend centuries
- The open-source community and its generous spirit
- The AI labs pushing the boundaries of what's possible
- Everyone who believes that examined life is worth living

---

 This app is for users 18 years and older.
Philo Space is not a substitute for professional mental health care, therapy, or medical advice.

