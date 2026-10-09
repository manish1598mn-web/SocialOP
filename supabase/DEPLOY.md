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

The migrations are idempotent (safe to re-run). They are **not** purely additive:
`20260918_drop_duels.sql` drops two tables, and `20260922` revokes column
privileges. Both are idempotent and both are reflected in the list below.

```bash
npm run db:push
# equivalently: supabase db push
```

This applies, in order:
- `20260907_init.sql` — base tables (profiles, challenges, user_challenges, proofs; duels and duel_votes were created here and dropped later), RLS, `handle_new_user` trigger
- `20260916_progression.sql` — progression columns on profiles, challenges reconciliation, `proof_verifications` audit table
- `20260917_award_xp.sql` — `level_for_xp`, `streak_multiplier`, `award_completion` RPC
- `20260918_drop_duels.sql` — **drops** `duels`, `duel_votes` and `cast_duel_vote`; the feature was cut, so the schema matches the code
- `20260922_lock_profile_progression.sql` — **security fix**. Adds the missing `WITH CHECK` to three UPDATE policies, revokes client write on every progression column of `profiles`, and pins `search_path` on the functions
- `20260923_grant_xp.sql` — `xp_grants` ledger plus the `grant_xp` and `claim_local_xp` RPCs, so accept/quest/trophy XP is server-issued like completion XP. Also adds the `welcome` reason and an `on_profile_created_welcome` trigger that pays the advertised **+100 Welcome XP** on profile creation, and re-gates `claim_local_xp` on the absence of a `bootstrap` ledger row rather than on `xp = 0` (see the note below)

**The `claim_local_xp` gate changed.** It used to require `profiles.xp = 0`, which a
welcome grant would have permanently broken — every new account starts at 100, so the
one-shot upload of pre-cloud XP could never fire for the users it exists for. It now
checks for a `bootstrap` row in `xp_grants` and writes one on the first successful
claim. The anti-replay property is unchanged: RLS on `xp_grants` grants SELECT-own
only, so a client cannot delete the row to claim again.

If you apply SQL by pasting into the dashboard SQL editor instead, run the seven
files in that same order.

Take a `pg_dump` of `profiles` and `xp_grants` before applying, since `20260923`
now writes rows (welcome / bootstrap) rather than only defining functions.

## 2. Set Edge Function secrets

Both Edge Functions need the service role key: `verify-proof` to write verification
rows past RLS, and `delete-account` to call `auth.admin.deleteUser`. `SUPABASE_URL`
and `SUPABASE_ANON_KEY` are injected automatically by the platform, but the service
key must be set explicitly:

```bash
# Find the service_role key in: Dashboard -> Project Settings -> API
supabase secrets set SUPABASE_SERVICE_ROLE_KEY=<YOUR_SERVICE_ROLE_KEY>
```

## 3. Deploy the Edge Functions

```bash
npm run fn:deploy
# equivalently: supabase functions deploy verify-proof && supabase functions deploy delete-account
```

`delete-account` is what makes **Delete Account** in Settings real. Without it
deployed, the client reports the deletion as failed and leaves the user signed in —
deliberately, because the alternative is clearing local state while the account and
its session survive. The function takes **no request body**: it derives the user from
the caller's bearer token, so a caller can only ever delete themselves.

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
- **Redirect URLs**: add `https://<your-origin>/reset-password` to the allowlist.
  Password recovery sends the user there; without it, Supabase refuses the
  `redirectTo` and the reset link lands on the site root instead of the
  set-a-new-password screen.

## 6. Verify end-to-end

1. `npm run dev`, sign up with email.
2. Confirm a row appears in `public.profiles` with `level = 1`, `streak = 1`, and
   **`xp = 100`** — those come from the column defaults plus the welcome grant. The
   client now shows 100, not 0, matching the "+100 Welcome XP" the signup screen
   promises. `public.xp_grants` must have exactly one row with
   `reason = 'welcome'`, and it must not gain a second one on reload.
3. **Confirm the progression columns are locked** (this is the `20260922` fix). With
   a live session, from the browser console:

   ```js
   const { error } = await supabase.from('profiles').update({ xp: 999999 }).eq('id', user.id);
   // expect: permission denied for column xp
   ```

   Repeat for `role` and `creator_credits`. All must fail. Then confirm the
   *legitimate* path still works — step 6 below proves `award_completion` is
   unaffected by the revokes.
4. Accept a challenge, submit a **real public** post link (e.g. a public YouTube
   video). The verify step calls the Edge Function; check the function logs
   (`supabase functions logs verify-proof`) show a real fetch.
5. Confirm a `public.proof_verifications` row was written with `status = 'verified'`.
6. Confirm XP increased on the profile row and the client shows the server value.
7. Confirm `public.xp_grants` gained one row with `reason = 'accept'` for that
   challenge. Accepting the same challenge again must **not** add a second row.
8. Submit a private/404 link and confirm it is rejected (status `failed`, no XP).
9. Open the Leaderboard. It should list real users read from `profiles`, ordered by
   XP, with your own row highlighted — not a single row containing only you.
10. **Password reset.** Sign out, use "Forgot password?", and open the emailed link.
    It must land on `/reset-password`, **not** the home feed. Set a new password and
    sign in with it. Re-open the same link — it must report that it is no longer
    valid, not silently sign you in.
11. **Account deletion.** Create a throwaway account with some XP, then delete it from
    Settings (type `DELETE`). Confirm its row is gone from `auth.users` **and**
    `public.profiles`, that `public.xp_grants` lost its rows by cascade, and that a
    reload does not sign you back in. Then undeploy the function
    (`supabase functions delete delete-account`) and confirm a delete attempt reports
    failure and leaves you signed in.
12. **Handles persist.** Connect a social handle on your profile, reload, and confirm
    it is still shown. It must not disappear on sign-in or reload.

## What is and isn't verified (by design)

The Edge Function checks the link is **reachable and on a supported platform**
(via oEmbed where available) — a real server-side fetch the client cannot fake.
It does **not** prove the post's *content* satisfies the challenge; that needs
official platform APIs or human review and is out of scope.

Confidence is **floored at 60 and capped at 90**: any link that resolves at all on
a supported platform scores 60, oEmbed metadata adds 25, and nothing exceeds 90.
The floor is worth knowing. For platforms with no oEmbed endpoint a `403` counts
as reachable (`res.ok || res.status === 403`), because many block bots while the
post exists — which means a bot-block page and a live post are indistinguishable
there, and both score 60.

## Rollback

`20260918_drop_duels.sql` **does** drop tables, so a rollback is not a no-op. To
undo `20260922`, `GRANT` the progression columns back to `authenticated` and
`anon` and restore the original single-clause policies. To remove an Edge
Function: `supabase functions delete verify-proof` (and
`supabase functions delete delete-account`).

The `welcome` / `bootstrap` rows `20260923` writes are inert if the migration is
reverted: nothing reads them except `claim_local_xp`, which is itself defined by
that file. Deleting the `on_profile_created_welcome` trigger stops future grants
without touching existing XP — which is the honest option, since the XP was
genuinely issued and the ledger says why.

---

## PWA / Service Worker notes (Phase 7)

**Bump the cache version on every deploy.** `public/sw.js` has:

```js
const CACHE_VERSION = 'socialop-2026-09-18';
```

Change this string whenever you ship a new build so the service worker's
`activate` step evicts the old cache and users don't get a stale app shell. (A
build step could inject the content hash automatically; until then it is manual.)

**The worker is production-only.** `src/main.tsx` registers it behind
`import.meta.env.PROD`; in dev it instead unregisters any worker and clears
caches on the origin, and `sw.js` never intercepts Vite's dev module URLs
(`/src/…`, `/@…`, `/node_modules/…`). Without those guards a leftover worker
answers live modules with its fabricated offline `504` while the dev server
restarts.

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
