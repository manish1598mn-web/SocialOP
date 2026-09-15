# Phase 5 (Path B) — Backend Deployment Runbook

Everything in `src/` and `supabase/` is written, typechecked, and committed. The
steps below are the ones that must run against **your live Supabase project** —
I cannot run them from here. Do them once, in order.

## 0. Prerequisites (one-time)

```bash
# Install the Supabase CLI if you don't have it
npm install -g supabase        # or: brew install supabase/tap/supabase

# Log in and link this repo to your project (project ref is in your Supabase
# dashboard URL: https://supabase.com/dashboard/project/<REF>)
supabase login
supabase link --project-ref <YOUR_PROJECT_REF>
```

Your `.env` already holds `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`
(client-side, safe to ship). The steps below also need the **service role key**
for the Edge Function — never put that in `.env` or client code.

## 1. Apply the database migrations

The migrations are additive and idempotent (safe to re-run).

```bash
npm run db:push
# equivalently: supabase db push
```

This applies, in order:
- `20260907_init.sql` — base tables (profiles, challenges, user_challenges, proofs, duels, duel_votes), RLS, handle_new_user trigger, cast_duel_vote RPC
- `20260916_progression.sql` — progression columns on profiles, challenges reconciliation, `proof_verifications` audit table
- `20260917_award_xp.sql` — `level_for_xp`, `streak_multiplier`, `award_completion` RPC

If you apply SQL by pasting into the dashboard SQL editor instead, run the three
files in that same order.

## 2. Set Edge Function secrets

The `verify-proof` function needs the service role key (to write verification
rows past RLS). `SUPABASE_URL` and `SUPABASE_ANON_KEY` are injected automatically
by the platform, but the service key must be set explicitly:

```bash
# Find the service_role key in: Dashboard -> Project Settings -> API
supabase secrets set SUPABASE_SERVICE_ROLE_KEY=<YOUR_SERVICE_ROLE_KEY>
```

## 3. Deploy the Edge Function

```bash
npm run fn:deploy
# equivalently: supabase functions deploy verify-proof
```

## 4. Generate typed database types (optional but recommended)

```bash
npm run db:types
# writes src/types/supabase.ts from the live schema
```

You can then type the Supabase client with these generated types to replace the
remaining `any`-typed row reads. (Not required for the app to run.)

## 5. Configure Auth providers

In **Dashboard -> Authentication**:
- **Email**: to allow instant email sign-up without a confirmation step (matches
  the AuthView flow), turn **Confirm email** OFF under Providers -> Email. Leave
  it ON if you want email confirmation (AuthView already handles that message).
- **Google**: enable the Google provider and add your OAuth client ID/secret.
  Add your site origin to the **Redirect URLs** allowlist (the client uses
  `window.location.origin`).

## 6. Verify end-to-end

1. `npm run dev`, sign up with email.
2. Confirm a row appears in `public.profiles` with `xp = 0` (NOT creator_score 85).
3. Accept a challenge, submit a **real public** post link (e.g. a public YouTube
   video). The verify step calls the Edge Function; check the function logs
   (`supabase functions logs verify-proof`) show a real fetch.
4. Confirm a `public.proof_verifications` row was written with `status = 'verified'`.
5. Confirm XP increased on the profile row and the client shows the server value.
6. Submit a private/404 link and confirm it is rejected (status `failed`, no XP).

## What is and isn't verified (by design)

The Edge Function checks the link is **reachable and on a supported platform**
(via oEmbed where available) — a real server-side fetch the client cannot fake.
It does **not** prove the post's *content* satisfies the challenge; that needs
official platform APIs or human review and is out of scope. Confidence is capped
at 90 to reflect this honestly.

## Rollback

Migrations are additive (no destructive drops). To remove the function:
`supabase functions delete verify-proof`.

---

## PWA / Service Worker notes (Phase 7)

**Bump the cache version on every deploy.** `public/sw.js` has:

```js
const CACHE_VERSION = 'socialop-2026-09-18';
```

Change this string whenever you ship a new build so the service worker's
`activate` step evicts the old cache and users don't get a stale app shell. (A
build step could inject the content hash automatically; until then it is manual.)

**Icons.** The manifest uses SVG icons (`/favicon.svg` + `/icon-maskable.svg`),
which current Chrome/Edge/Android accept for install. For best coverage on older
iOS/Android you may additionally provide raster PNGs and add them to
`manifest.json`:

```json
{ "src": "/icon-192.png", "sizes": "192x192", "type": "image/png", "purpose": "any" },
{ "src": "/icon-512.png", "sizes": "512x512", "type": "image/png", "purpose": "any" }
```

Generate them from `public/icon-maskable.svg` with any SVG→PNG tool (e.g.
`npx @resvg/resvg-js` or an online converter) and drop them in `public/`.

**Client routing.** The app now uses real paths (`/discover`, `/challenge/<id>`,
etc.) via `history.pushState`. Deep links / hard refreshes work because
`vercel.json` rewrites all paths to `/index.html`, which boots the app and
resolves the URL. If you deploy somewhere other than Vercel, configure the same
SPA fallback (all routes → `index.html`).
