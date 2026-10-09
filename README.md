# SocialOP

SocialOP is a social-challenge network built as an installable Progressive Web App. Users discover short social-media challenges, accept one, complete it on the relevant platform, submit a public proof link for verification, and earn XP that drives levels, streaks, daily quests, trophies, and a leaderboard. Creators can publish their own challenges and track how they perform.

The app is **local-first**: it runs fully offline against `localStorage` and in-memory seed data with no configuration. Supplying Supabase credentials upgrades it to a real backend with authenticated accounts and server-authoritative verification.

## Tech stack

- **React 19** + **TypeScript** (strict mode)
- **Vite 8** for dev server and production builds
- **oxlint** for linting, **Vitest** + Testing Library (jsdom) for tests
- **Supabase** (optional) for auth, a `profiles` table, and an Edge Function that verifies proof links server-side
- **lucide-react** icons; `canvas-confetti` and `qrcode` loaded on demand
- No CSS framework — a hand-authored design-token system in `src/styles`

## Getting started

Requires Node `>=20.19.0`.

```bash
npm install
npm run dev
```

The app runs immediately in local/offline mode. To connect a real backend, copy `.env.example` to `.env` and fill in your Supabase project URL and anon key:

```bash
cp .env.example .env
```

```
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

If these are absent, authentication, verification, and progression all fall back to the local demo implementation.

## Scripts

| Script | What it does |
| --- | --- |
| `npm run dev` | Start the Vite dev server |
| `npm run build` | Type-check the project (`tsc -b`) then build for production |
| `npm run preview` | Serve the production build locally |
| `npm run typecheck` | Type-check only, no emit |
| `npm run lint` | Run oxlint |
| `npm run test` | Run Vitest in watch mode |
| `npm run test:run` | Run the test suite once |
| `npm run test:coverage` | Run tests with a V8 coverage report |
| `npm run db:push` | Apply Supabase migrations (requires the Supabase CLI, linked project) |
| `npm run db:types` | Generate TypeScript types from the linked Supabase schema |
| `npm run fn:deploy` | Deploy the `verify-proof` Edge Function |

## Project structure

```
public/            Static assets served as-is (PWA manifest, service worker,
                   icons, persona avatar SVGs)
src/
  App.tsx          Root component + view router (lazy-loaded views under Suspense)
  main.tsx         Entry point
  components/      Reusable UI, grouped by domain (challenge, creator, common,
                   gamification, layout, showcase, safety, notifications, ...)
  views/           Top-level screens (Home, Discovery, Verification, Profile, ...)
  context/         React context providers (AppContext, ToastContext)
  services/        State + business logic singletons (challengeService,
                   leaderboardService, cloud*, verification, ranking engine, ...)
  hooks/           Custom hooks
  utils/           Framework-agnostic helpers (router, formatTime, confetti,
                   errors, a11y, persona avatars, ...)
  types/           Shared TypeScript types
  styles/          Design tokens, base styles, and animations (CSS)
  test/            Test setup
supabase/          SQL migrations, the verify-proof Edge Function, and DEPLOY.md
```

## Architecture notes

- **State lives in service singletons**, not a global store. Views and components read from services (e.g. `challengeService`) and re-render via context refreshes. Persisted mutations funnel through a single save path so derived data can be cached and invalidated reliably.
- **Routing** uses the native History API (`history.pushState`) driven by a small `utils/router.ts`, kept in sync with an in-app view switch — no router dependency. Deep links and Back/Forward work, and legacy `?challenge=` / `#challenge=` links are preserved.
- **Local-first with a cloud upgrade path.** Without Supabase, auth/verification/progression use local implementations. With Supabase configured, sign-in is real, XP is awarded server-side via an RPC, and proof links are checked by the `verify-proof` Edge Function (reachability / oEmbed, not content scraping).
- **Honesty over vanity.** Metrics, share counts, and verification results reflect only real, tracked data — there are no fabricated baselines or fake confidence scores.
- **PWA.** A manifest and service worker (`public/`) provide install prompts and offline caching. The worker registers in production builds only; dev sessions unregister any leftover worker so live modules are never served through its offline fallback. Bump the service-worker `CACHE_VERSION` on each deploy.

## Accessibility & performance

- A shared, accessible `Modal` primitive (focus trap, `Esc`, scroll lock, ARIA), a visible keyboard focus ring, keyboard-operable controls, and `prefers-reduced-motion` support for JS-driven animation.
- Views are code-split per route; `canvas-confetti` and `qrcode` are dynamically imported; persona artwork is served as static SVG. Hot list items are memoized.

## Backend deployment

Deploying the Supabase backend (migrations, Edge Function, secrets, auth config) is documented step by step in [`supabase/DEPLOY.md`](supabase/DEPLOY.md).

## Testing

```bash
npm run test:run
```

Tests cover the ranking engine, gamification/leveling, verification, comments, storage helpers, time formatting, routing, cloud auth mapping, the AI idea generator, and the challenge data migration. Add tests alongside the code they cover (`*.test.ts`).
