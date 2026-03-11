# Contributing to Philo Space

We love your input! We want to make contributing to Philo Space as easy and transparent as possible, whether it's:

- Reporting a bug
- Discussing the current state of the code
- Submitting a fix
- Proposing new features
- Becoming a maintainer

## Development Process

We use GitHub to host code, to track issues and feature requests, as well as accept pull requests.

### Pull Requests

1. Fork the repo and create your branch from `main`.
2. If you've added code that should be tested, add tests.
3. If you've changed APIs, update the documentation.
4. Ensure the test suite passes.
5. Make sure your code lints.
6. Issue that pull request!

## Setting Up Your Development Environment

1. **Clone your fork**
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
   # Edit .env with your API keys
   ```

4. **Set up the database**
   ```bash
   npm run db:push
   ```

5. **Start development server**
   ```bash
   npm run dev
   ```

## Code Style

We use TypeScript and follow these conventions:

### Frontend (React)
- Use functional components with hooks
- Prefer TypeScript interfaces over types for object definitions
- Use shadcn/ui components when possible
- Follow the existing file structure in `client/src/`
- Add data-testid attributes for interactive elements

### Backend (Express)
- Keep API routes thin - business logic goes in storage layer
- Use Zod schemas for request validation
- Maintain type safety with shared schemas
- Follow RESTful API conventions

### Database
- Use Drizzle ORM for all database operations
- Never write raw SQL migrations
- Use `npm run db:push` for schema changes
- Keep schemas in `shared/schema.ts`

## Commit Messages

We follow the [Conventional Commits](https://www.conventionalcommits.org/) specification:

- `feat:` - A new feature
- `fix:` - A bug fix
- `docs:` - Documentation only changes
- `style:` - Changes that do not affect the meaning of the code
- `refactor:` - A code change that neither fixes a bug nor adds a feature
- `test:` - Adding missing tests or correcting existing tests
- `chore:` - Changes to the build process or auxiliary tools

Example:
```
feat: add voice interaction support for philosophical dialogues
fix: resolve cosmic visualization performance on mobile devices
docs: update API documentation for dialogue endpoints
```

## Issues

We use GitHub issues to track public bugs. Report a bug by [opening a new issue](https://github.com/your-username/philo-space/issues/new).

### Bug Reports

Great bug reports tend to have:

- A quick summary and/or background
- Steps to reproduce
  - Be specific!
  - Give sample code if you can
- What you expected would happen
- What actually happens
- Notes (possibly including why you think this might be happening, or stuff you tried that didn't work)

## Feature Requests

We welcome feature requests! Please:

1. Check if the feature has already been requested
2. Explain the problem you're trying to solve
3. Describe the solution you'd like
4. Consider alternative solutions
5. Provide additional context

## Philosophical Content Contributions

### AI Philosopher Personas
When contributing to philosopher personalities:

- Research historical accuracy
- Maintain authentic dialogue style
- Test conversations for educational value
- Ensure diverse philosophical traditions are represented

### Dialogue Content
- Focus on Socratic questioning methods
- Encourage critical thinking
- Maintain respectful discourse
- Test on different user types

## Mobile App Contributions

### Android Development
- Test on multiple Android versions (API 21+)
- Follow Material Design guidelines
- Ensure proper Capacitor plugin usage
- Test offline functionality

### iOS Development
- Test on multiple iOS versions (iOS 13+)
- Follow Human Interface Guidelines
- Ensure proper App Store compliance
- Test accessibility features

## Documentation

- Keep documentation up to date with code changes
- Use clear, simple language
- Include code examples where helpful
- Test documentation steps on a fresh environment

## Code Reviews

All submissions, including submissions by project members, require review. We use GitHub pull requests for this purpose.

### Review Guidelines
- Be respectful and constructive
- Focus on code quality and maintainability
- Check for security vulnerabilities
- Ensure accessibility standards are met
- Verify mobile compatibility

## Community Guidelines

### Our Pledge
We pledge to make participation in our project a harassment-free experience for everyone, regardless of age, body size, disability, ethnicity, gender identity and expression, level of experience, nationality, personal appearance, race, religion, or sexual identity and orientation.

### Our Standards
- Using welcoming and inclusive language
- Being respectful of differing viewpoints and experiences
- Gracefully accepting constructive criticism
- Focusing on what is best for the community
- Showing empathy towards other community members

## Recognition

Contributors will be recognized in:
- README.md contributors section
- Release notes for significant contributions
- Special recognition for long-term contributors

## Questions?

Don't hesitate to ask questions in:
- GitHub Discussions for general questions
- GitHub Issues for bugs and feature requests
- Pull Request comments for code-specific questions

Thank you for contributing to Philo Space! 🌌