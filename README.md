# 🚀 SocialOP

> Turn social media engagement into real-world challenges, progression, and competition.

SocialOP is a **social challenge platform** built as an installable **Progressive Web App (PWA)** where users discover social-media challenges, complete them on external platforms, submit proof links for verification, and earn XP, levels, streaks, trophies, and leaderboard rankings.

The application is **local-first by default**, working entirely offline using local storage and seeded data. When Supabase credentials are provided, SocialOP automatically upgrades to a cloud-powered experience with authentication, server-side verification, and persistent progression.

---

## ✨ Features

### 🎯 Social Challenges
- Browse community-created challenges
- Accept and complete challenges on external platforms
- Submit public proof links for verification
- Earn XP and progression rewards

### 🏆 Gamification System
- XP and leveling
- Daily quests
- Achievement trophies
- Activity streaks
- Global leaderboard

### 👨‍🎨 Creator Tools
- Create and publish challenges
- Monitor challenge performance
- View engagement metrics
- Track completion statistics

### 📱 Progressive Web App
- Installable on desktop and mobile
- Offline support
- Fast loading experience
- Service-worker powered caching

### ☁️ Cloud Upgrade Path
- Supabase Authentication
- Persistent user profiles
- Server-authoritative XP
- Proof verification via Edge Functions

---

# 🛠 Tech Stack

| Category | Technologies |
|-----------|-------------|
| Frontend | React 19, TypeScript |
| Build Tool | Vite 8 |
| Testing | Vitest, Testing Library |
| Linting | Oxlint |
| Backend (Optional) | Supabase |
| Icons | Lucide React |
| Dynamic Libraries | canvas-confetti, qrcode |
| Styling | Custom Design Token System |

---

# 📦 Getting Started

## Prerequisites

- Node.js **20.19.0+**

## Installation

```bash
npm install
npm run dev
```

The app launches immediately in **offline/local mode** with no setup required.

---

# ☁️ Connect Supabase (Optional)

Create a `.env` file from the example template:

```bash
cp .env.example .env
```

Add your Supabase credentials:

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

When environment variables are supplied, SocialOP automatically enables:

- User Authentication
- Persistent Profiles
- Server-Side Verification
- Cloud Progression
- Server Awarded XP

Without these variables, all functionality falls back to the local demo implementation.

---

# 📜 Available Scripts

| Command | Description |
|----------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Type check and production build |
| `npm run preview` | Preview production build |
| `npm run typecheck` | Run TypeScript checks |
| `npm run lint` | Run oxlint |
| `npm run test` | Start Vitest watch mode |
| `npm run test:run` | Run tests once |
| `npm run test:coverage` | Generate coverage report |
| `npm run db:push` | Apply Supabase migrations |
| `npm run db:types` | Generate Supabase TypeScript types |
| `npm run fn:deploy` | Deploy verification Edge Function |

---

# 📂 Project Structure

```text
public/
├── manifest.json
├── service-worker.js
├── icons/
└── avatars/

src/
├── components/
├── views/
├── context/
├── hooks/
├── services/
├── styles/
├── test/
├── types/
├── utils/
├── App.tsx
└── main.tsx

supabase/
├── migrations/
├── functions/
└── DEPLOY.md
```

---

# 🏛 Architecture

## Service-Driven State Management

Instead of relying on a global state library, SocialOP uses service singletons:

- `challengeService`
- `leaderboardService`
- `verificationService`
- Cloud service providers

This approach keeps business logic centralized while allowing React views to stay lightweight and declarative.

---

## Lightweight Routing

SocialOP uses a custom routing solution built on top of the native:

```js
history.pushState()
```

Benefits:

- No routing dependency
- Supports deep linking
- Supports browser navigation
- Preserves legacy challenge URLs

---

## Local-First Design

The application works completely offline:

- localStorage persistence
- Demo authentication
- Local progression
- Local verification

When Supabase is configured, cloud functionality is automatically enabled.

---

## Honest Metrics

SocialOP avoids artificial engagement numbers.

✅ Real challenge completions  
✅ Real verification results  
✅ Real leaderboard rankings  

❌ Fake activity metrics  
❌ Fabricated confidence scores  
❌ Artificial popularity indicators  

---

# ⚡ Performance

Performance optimizations include:

- Route-level code splitting
- Lazy-loaded views
- Dynamic imports
- Memoized hot-path components
- Static SVG assets
- Offline caching

Libraries such as `canvas-confetti` and `qrcode` are loaded only when required.

---

# ♿ Accessibility

SocialOP is designed with accessibility in mind:

- Keyboard navigation support
- Visible focus indicators
- Accessible modal system
- Focus trapping
- ARIA support
- Escape-key dismissal
- Scroll locking
- Reduced motion support

---

# 📱 Progressive Web App

The application includes:

- Web App Manifest
- Install Prompts
- Service Worker
- Offline Asset Cache

> Remember to increment the service worker `CACHE_VERSION` on every production deployment.

---

# 🚀 Backend Deployment

Supabase deployment instructions are available in:

```text
supabase/DEPLOY.md
```

This includes:

- Database migrations
- Authentication setup
- Edge Function deployment
- Environment configuration
- Secret management

---

# ✅ Testing

Run all tests:

```bash
npm run test:run
```

Current test coverage includes:

- Ranking engine
- Gamification and leveling
- Verification workflows
- Comments system
- Storage utilities
- Time formatting helpers
- Routing layer
- Cloud authentication mapping
- AI challenge generation
- Data migrations

Add new tests alongside the code they validate:

```text
*.test.ts
```

---

# 🤝 Contributing

Contributions are welcome.

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Submit a pull request

Please ensure:

- All tests pass
- Type checks succeed
- Linting passes
- New features include tests

---

# 📄 License

Add your preferred license here.

---

## 🌟 Why SocialOP?

Most social platforms measure vanity metrics.

SocialOP transforms engagement into a structured progression system where users complete real actions, prove their work, earn progression rewards, and compete on merit rather than passive consumption.
