# SocialOP (`QuickTask`) — Deep Code Analysis Report

**Date:** 2026-09-22
**Scope:** Every file in `src/`, `public/`, `supabase/`, and all root config — 118 source files, 4 SQL migrations, 1 Edge Function, 13 test files.
**Method:** Manual full read of each file. No code was modified.

---

## 1. Executive Summary

This is a **well-architected application with a presentation layer that frequently lies about what the software does.**

Three findings dominate:

1. **A real privilege-escalation hole in the database.** The `profiles` UPDATE policy in `supabase/migrations/20260907_init.sql:139-141` has no column restriction and no `WITH CHECK`. Any authenticated user can `PATCH /profiles?id=eq.<self>` and set their own `xp`, `level`, `role`, and `creator_credits`. This defeats the entire server-authoritative-XP design that the rest of the backend is carefully built around — including the `award_completion` RPC and the service-role-only `proof_verifications` table. **Fix this first.**

2. **~40 user-facing claims the data cannot support.** The codebase explicitly documents an "honesty over vanity" principle and honors it in the service layer (`platformStatsService` says *"never a hardcoded fake number"*; `CosmicBadgeCard.tsx:310` says *"no fabricated global percentile"*; `ConfidenceBreakdownCard` says *"Demo mode — links are not fetched or inspected"*). Then dozens of components contradict it: `VERIFIED (0%)` badges on never-verified proofs, a hardcoded `99.9%` uptime in the footer, fabricated `45% / 35% / 20%` "why challengers skipped" analytics, a made-up *"38% higher completion rate"* statistic, `100% Policy-Safe` with no policy engine, `18+ Verified` for a self-typed age, and a user-facing **"Simulate Live Push Notification"** button. The correct abstraction exists and is documented — it is simply bypassed.

3. **The client can farm XP without limit.** `acceptChallenge` and `completeChallenge` have no duplicate/already-complete guards, so +10 XP and +100 XP (or +1 creator credit) are repeatable by clicking the same button twice.

Everything else — the ranking engine, the storage migration layer, the router, the a11y helpers, the Edge Function's honesty about its own limits — is genuinely good work. The problems are concentrated, not diffuse.

---

## 2. Architecture — How It Actually Works

### State model
There is **no global store**. Domain state lives in module-singleton services (`challengeService`, `leaderboardService`, `trophyService`, …) that read/write `localStorage` through a validating `storage.ts`. Views read services during render and re-render via `AppContext.refreshData()`, which bumps a `dataVersion` counter that invalidates memoized derived data.

This is coherent and works. Its cost is that **no component subscribes to anything** — every mutation must remember to call `refreshData()`. Several components instead snapshot service reads into `useState` at mount and never re-sync, which is the single most common bug class in the codebase (§5.2).

### Routing
`src/utils/router.ts` — native History API, zero dependencies. Real paths with `vercel.json` SPA fallback, plus preserved legacy `?challenge=` / `#challenge=` deep links. `parseLocation` correctly maps cold-hit transient views (`/verify`, `/complete`, `/welcome`, `/active`) back to `home` because they need session state. Tested (`router.test.ts`). This is clean.

### Local-first with cloud upgrade
`isCloudConfigured()` decides at module load whether Supabase is live. Without credentials everything (auth, verification, progression) runs against localStorage demo implementations. With credentials: real auth, server-side XP via `award_completion`, real reachability checking via the `verify-proof` Edge Function.

**The seam is well-placed.** `supabaseClient.ts:9-26` correctly rejects `.env.example` placeholders and accepts both legacy JWT anon keys and modern `sb_publishable_` keys (commit `be7013c`). It does not log the project URL (`H9`).

### The ranking engine (genuinely impressive)
`src/services/rankingEngine/` is an 8-stage pipeline: safety/eligibility filters → quality metrics → personal match → scoring weights → 70/20/10 personalized/adjacent/exploration buckets → diversity re-ranking with a max-2-same-category-per-5-window cooldown. `preferenceProfileService` learns from interaction events with a decaying learning rate over `SIGNAL_WEIGHTS`.

Two honest caveats the code itself records (`B23`/`B24`): `qualityScoreService` computes `verificationPassRate`, `shareRate`, and `remixRate` from **invented constants**, and those carry ~30% of the composite score. The comment acknowledges this. Since the platform has no real traffic, there is no honest alternative — but the weights should be zeroed until real data exists, not left at 30%.

---

## 3. What Is Genuinely Well-Built

Worth stating plainly, because the rest of this report is critical:

| Area | Why it's good |
|---|---|
| `storage.ts` + `challengeService.migration.test.ts` | Validated reads with per-key type guards, warn-and-fall-back on corrupt JSON, and real legacy-key migration (`_v1`/`_v4` → `_v5`, `chally_*` → `socialop_*`) with tests proving recovery from corrupt user records and non-array proofs. |
| `rankingEngine` determinism | `A43` — same inputs yield identical order. Tested. A personalization engine that is deterministic is unusual and correct. |
| `verificationService.analyzeSocialUrl` | Host-matching is done right: `instagram.com.attacker.tld` does **not** match Instagram (`H3`), and `https://evil.tld/?ref=instagram.com` is rejected. Duplicate detection is case-, trailing-slash-, query-string-, and `www.`-insensitive (`A90`). All tested. |
| `safeAuthError` / `safeAvatarUrl` | `cloudAuthService` never leaks raw backend messages (no user enumeration) and rejects `javascript:`/`data:` avatar URLs. Tested. |
| `verify-proof` Edge Function | Authenticates the caller, performs a **real** server-side fetch the client cannot fake, and its own header comment states its limits: *"It does NOT attempt to prove the post's CONTENT satisfies the challenge."* Confidence capped at 90 with the comment `// never claim certainty we don't have`. |
| `ConfidenceBreakdownCard` | Title reads "Self-Attested Confidence Estimate", subtitle "Demo mode — links are not fetched or inspected". |
| `NotificationDrawer` time-grouping (156-187) | Correctly handles unparseable legacy timestamps with an explanatory comment. |
| `TrophyRoomModal` | Syncs via `trophyService.syncWithUserStats(user)` in an `isOpen` effect, computes rarity from real trophy data, locks body scroll. |
| `a11y.ts` / `animations.css` | `:focus-visible` ring with `:focus:not(:focus-visible){outline:none}`; `activateOnKey` used consistently on `role="button"` divs; a proper `@media (prefers-reduced-motion: reduce)` block. |
| `router.test.ts` | Tests the *hard* cases: legacy fragment links, encoded ids, cold transient views. |

---

## 4. Security Findings

### S1 — CRITICAL: Unrestricted `profiles` UPDATE policy (privilege escalation)

`supabase/migrations/20260907_init.sql:139-141`

```sql
create policy "profiles: own update" on public.profiles
  for update using (auth.uid() = id);
```

No `WITH CHECK`, no column restriction. An authenticated user can set their own `xp`, `level`, `role`, `creator_credits`, and `creator_score` with a single PostgREST call. If `role` gates any server-side logic (admin moderation), this is full self-escalation.

**Why this matters disproportionately:** the backend is otherwise carefully designed to make XP unforgeable — `proof_verifications` has *no* client INSERT/UPDATE policy and is written only by the service-role Edge Function, and `award_completion` is the designated XP path. This one policy makes all of that moot.

**Fix:** add a `WITH CHECK` that pins the immutable columns, and either drop UPDATE entirely or move progression writes behind a `SECURITY DEFINER` RPC that reads only client-supplied non-authoritative fields:

```sql
create policy "profiles: own update" on public.profiles
  for update using (auth.uid() = id)
  with check (
    auth.uid() = id
    and xp                = (select xp                from public.profiles where id = auth.uid())
    and level             = (select level             from public.profiles where id = auth.uid())
    and role              = (select role              from public.profiles where id = auth.uid())
    and creator_credits   = (select creator_credits   from public.profiles where id = auth.uid())
    and creator_score     = (select creator_score     from public.profiles where id = auth.uid())
  );
```

Better: a `BEFORE UPDATE` trigger that restores those columns unconditionally. Column-level `GRANT UPDATE (display_name, avatar_url, bio)` is the cleanest option if the client only ever edits profile fields.

### S2 — HIGH: `SECURITY DEFINER` functions without a pinned `search_path`

`award_completion` (`20260917_award_xp.sql`) and `handle_new_user` (`20260907_init.sql`) are `SECURITY DEFINER` but do not `SET search_path`. A caller who can create objects in a schema earlier on the search path can shadow a referenced table or function and execute it with definer privileges.

**Fix:** add `SET search_path = public, pg_temp` to both.

### S3 — MEDIUM: `verify-proof` is an unauthenticated-cost SSRF-ish fetcher

`supabase/functions/verify-proof/index.ts`

- `Access-Control-Allow-Origin: '*'` (line 21).
- **No rate limiting**, and every call performs an outbound `fetch` to a caller-supplied URL. Any authenticated user can use your Edge Function as a request amplifier / fetch proxy at your cost.
- `redirect: 'follow'` (line 50) with **no re-validation of the final host**. Platform detection (line 104) runs on the *original* hostname only. A TikTok URL that 302s to an internal address is followed. The supported-host allowlist bounds this, but the redirect target is not checked.
- Host allowlist itself is sound (`host === h || host.endsWith('.' + h)` — no substring bug).

**Fix:** `redirect: 'manual'` and re-validate each hop against the allowlist (or cap to one redirect and re-check); add a per-user token bucket; consider dropping the wildcard CORS since this is called from your own origin.

### S4 — MEDIUM: `reachable = res.ok || res.status === 403` (line 127)

For non-oEmbed platforms (X, Facebook, Snapchat, Instagram), *any* 403 counts as reachable. Combined with the 60-point confidence floor for any reachable link, a proof link pointing at a platform's generic 403 page scores 60 and is recorded `status: 'verified'`. The confidence cap of 90 is honest; the **floor of 60 is not**. A 403 from bot-blocking and a 403 from a deleted post are indistinguishable here.

`DEPLOY.md:95` states *"Confidence is capped at 90"* — it does not mention the floor, so the doc is accurate but incomplete.

### S5 — LOW: `getErrorMessage` returns raw `err.message`

`src/utils/errors.ts` — Supabase errors carry table names, constraint names, and occasionally SQL fragments. `errors.test.ts` locks in this pass-through. `cloudAuthService` has the sanitized `safeAuthError` variant; `errors.ts` does not.

### S6 — LOW: `index.html:6` blocks pinch-zoom

`maximum-scale=1.0, user-scalable=no` is a WCAG 1.4.4 (Resize Text) failure. Remove both directives.

---

## 5. Correctness & Logic Defects

### 5.1 Repeatable reward exploits

| Location | Defect |
|---|---|
| `challengeService.acceptChallenge` | No "already accepted" guard. Repeated calls award +10 XP each and create duplicate `user_challenges` rows. |
| `challengeService.completeChallenge` | No "already completed" guard. Repeatable +100 XP / +1 creator credit. |
| `undoDumpChallenge` | Does not restore `activeChallengeId`, leaving the user with no active challenge after an undo. |
| `challengeService.resetDatabase()` vs `resetAllData()` | Near-duplicate functions with different scopes — a maintenance trap. |
| `challengeService.deleteAccount()` | Misses the preference-profile, interaction-event, and draft keys. `resetDatabase` clears them; `deleteAccount` does not. |
| `isUserBlocked` | Compares a stored `@handle` against a `userId` argument — the comparison can never match. |

### 5.2 Stale-prop / no-resync class

Components that `useState(prop)` at mount and never re-sync. Because nothing subscribes to services, these silently show stale data until unmount:

- `ProofCard.tsx:22-23` — `useState(proof.hasFired)` / `useState(proof.fireCount)`, no sync effect.
- `CreatorStatsCard.tsx:19` — `useState(challenge.status === 'paused')`.
- `ChallengeCommentsSection` — seeds `comments` via `useState` with no effect on `targetId`, so reusing the component shows the previous target's comments.
- `DailyQuestsCard.tsx:17` — `useState(() => leaderboardService.getDailyQuests())` re-syncs only after a claim.
- `Header.tsx:42`, `MobileFeaturesDrawer.tsx:67` — `getUnreadNotificationCount()` read during render, so the bell badge cannot update without an unrelated re-render.

### 5.3 Division by zero / fabricated floors

- `TrendChart.tsx:25` — `getX(idx) = padLeft + (idx / (data.length - 1)) * chartW` → **NaN when `data.length === 1`**. Same risk at line 282 for the tooltip position. Since `creatorAnalyticsService.getWeeklyTrend()` always returns zeros (§5.4), this is reachable.
- `TrendChart.tsx:13` — y-axis floored at 400 via `Math.max(..., 400)`, so the always-zero series renders as a permanently flat line pinned to the axis.
- `CreatorTierCard.tsx:135` — `Math.max(8, tierInfo.progressPercent)` fabricates ≥8% progress.
- `SettingsView.tsx:174` — `kb: Math.max(1, Math.round(totalBytes / 1024))` fabricates ≥1 KB, **directly contradicting the comment at 178-181** that says zero should display as zero.

### 5.4 Services that produce no data

- `creatorAnalyticsService.getWeeklyTrend()` — always returns zeros. The creator trend chart is permanently flat.
- `realtimeFeedService` — all pools empty; `toggleSimulation()` can never emit. `RightPanel` subscribes to a stream that never fires, and falls back to `activities`.
- `leaderboardService.getLeaderboard()` — ignores its `_timeframe` parameter (weekly ≡ all-time) and all three mock pools are empty, so the leaderboard returns exactly **one** row.
- `ActivityView`'s `SIMULATED_POOL = []` — the "Simulate Action" button always toasts *"No demo community activity available yet"*.

**Consequence:** `LeaderboardPodium` returns `null` when `entries.length < 3` (line 12), so the podium never renders. `LeaderboardView`'s This Week / All-Time toggle changes nothing, and all three category tabs resolve to the same single-entry list. `LeaderboardTable.tsx:219` then unconditionally prints **`▲ +2 spots this week`** to that one user.

### 5.5 Unreachable / dead paths

- `ActiveChallengeView` — `showReport` / `<ReportModal isOpen={showReport}>` is never set true.
- `router.ts` `VIEW_TO_PATH` has no `'trending'` entry, yet `Sidebar.tsx:62` and `MobileFeaturesDrawer.tsx:144` both test `currentView !== 'trending'`. Dead branch.
- `shareService.PlatformShareConfig.shareUrlTemplate` is dead — `ShareModal` hardcodes the URLs.
- `ProofCard.tsx:25-35` — `handleFire` only calls `onReact`; it never calls `challengeService.toggleProofReaction`, so if `onReact` is undefined the count toggles locally and is never persisted. `ProofStoryModal` *does* call the service — the two are inconsistent.
- `MyChallengesView.tsx:378` — `+{item.earnedXp || 10} XP earned` fabricates 10 XP for records with no `earnedXp`.

### 5.6 Cloud-path fallthrough

`VerificationView.tsx:119-124` — on the cloud path, when `awardCompletion` returns `success: false`, execution **falls through to `completeChallenge(...)`**, granting local XP anyway. This silently defeats the server-authoritative design in the one place it matters most.

Related: `VerificationView.tsx:60-63` passes the *challenge record's* `createdAt` as the user's acceptance time.

### 5.7 Fabricated mission clock

`ActiveChallengeView.tsx:30`:

```ts
const acceptedAt = useMemo(() => new Date(Date.now() - 1000 * 60 * 5).toISOString(), []);
```

`MissionTimer` therefore always renders ~5 minutes elapsed. `activeUserChallenge.acceptedAt` exists and is unused.

---

## 6. The Honesty Gap — Claims vs. Reality

This is the report's central finding. The project has an explicit, documented principle, and a large surface that violates it.

### 6.1 Claims of verification that did not happen

| Claim | Location | Reality |
|---|---|---|
| `VERIFIED ({confidenceScore}%)` | `ProofCard.tsx:131` | Rendered unconditionally when media exists. Never consults `proof.isVerified`. Locally created proofs are `isVerified: false, confidenceScore: 0` → displays **`VERIFIED (0%)`**. |
| "Verified Orbit Proof" | `ProofStoryModal.tsx:280` | Unconditional. |
| "Your proof for *{title}* was verified!" | `CompletionCelebration.tsx:194` | Unconditional. |
| "Verified Achievement Certificate" / "Officially Verified" / "PASSED ✓" | `CompletionCelebration.tsx:370, 409, 472` | Unconditional. The certificate renders `CHL-{id}` but **never the participant's name**. |
| "{n} verified submissions" + pulsing green live dot | `ShowcaseView.tsx:99` | Proofs are created `isVerified: false`. |
| "{n} verified proofs" | `PerformanceSummaryGrid.tsx:146` | Same. |
| "Screened for community safety." | `CreateChallengeView.tsx:751` | Safety screening only runs inside the AI generator, never on manual submissions. |
| "All generated challenges pass strict moderation filters" | `ModerationCenterModal` | No moderation pipeline exists. |
| "SocialOP verifies URL, platform format, **and completion timing relative to acceptance**" | `seedChallenges.ts:239` | The Edge Function checks reachability and platform only. No timing check exists anywhere. |

### 6.2 Fabricated statistics

| Claim | Location |
|---|---|
| "Why Challengers Skipped: **45% / 35% / 20%**" | `ChallengeAnalyticsModal.tsx:131,135,139` — hardcoded, and the component takes **no dump-reasons prop at all**. (Contrast `DumpReasonsChart`, which does.) |
| "Challenges under 5 min with 3 or fewer steps have a **38% higher completion rate**" | `DumpReasonsChart.tsx:120` — no source. Note every "easy" seed is labelled exactly `"5 min"`, so this is not even internally coherent. |
| **`99.9%`** with "Proof Engine Online" and a pulsing green dot | `Footer.tsx:160,163` — no health check anywhere. |
| "**100% Policy-Safe**", "Zero dangerous stunts • Automated AI guardrails active", "Shield Verified" | `ModerationCenterModal.tsx:86,89` |
| "**↑ 100% active • Zero flagged**" | `PerformanceSummaryGrid.tsx:60` |
| "**▲ +2 spots this week**" | `LeaderboardTable.tsx:219` — shown to every user unconditionally, including rank #1. |
| "**18+ Verified**" / "**13+ Verified**" | `OnboardingView` — renders the instant any number is typed; no verification of any kind. |
| "**ENCRYPTED SOCIAL PASSPORT**" | `OnboardingView:411` — nothing is encrypted. |
| "**SYSTEMS OPERATIONAL**" | `SettingsView:408` — no health check. |
| "**Active ✓**" for an unverified login method | `ProfileView:758-824` — stores an arbitrary provider + identifier and immediately renders it as active. |
| "Conquered! You earned **maximum bonus XP** today 🔥" | `DailyQuestsCard.tsx:118` — `claimQuestReward` grants per-quest XP only; no bonus mechanic exists. |
| "**Creator since Aug 2026**" | `CreatorDashboardHeader.tsx:135` — hardcoded. |
| Streak multiplier `1.5× / 2× / 3×` | `CompletionCelebration.tsx:248-280` and `RightPanel` — **and the two disagree**: RightPanel computes `2.0` at 14 days, CompletionCelebration displays `3×` at 14 days. |

### 6.3 Capabilities advertised but absent

| Claim | Location | Reality |
|---|---|---|
| "Verified Public Links ✓" | `Footer.tsx` | No link is verified in local mode. |
| Clipboard/`socialop_haptics`, `_reduced_motion`, `_alert_streak`, `_alert_creator`, `_stealth_mode`, `_public_showcase` toggles | `SettingsView` | All persist values that **nothing reads**. `confetti.ts:35-41` `prefersReducedMotion()` never consults `socialop_reduced_motion` — concrete proof the Reduced Motion toggle is inert. |
| "Stealth mode hides you from the leaderboard" | `SettingsView:824` | The leaderboard is not filtered by it. |
| "Warning 4 hours before daily midnight reset" | `SettingsView:742` | No scheduler exists. |
| Creator alerts at 100/500/1,000 completions | `SettingsView:761` | No such trigger. |
| "Delete Account — irrevocably erase … stored credentials" | `SettingsView` | The client cannot do this in cloud mode. |
| "They cannot see your public profile or activity" | `BlockUserModal` | Client-side only; RLS still exposes the profile in cloud mode. |
| "Our safety team will review this report within 24 hours" | `ReportModal:237` | No review process exists. |
| "Our 5 Community Safety Rules" as green checkmarks | `ModerationCenterModal` | Decorative. The `safeModeEnabled` toggle is local `useState(true)` that changes nothing. |
| "Link handles for automatic challenge verification" / "Connected for verification" | `ConnectedAccountsCard` | The modal stores the typed string. Nothing verifies anything. |
| "Personalized **AI** match based on your completed categories & skills" + "{n}% Match" | `RecommendedForYouSection` | `aiSuggestionService` is a curated template picker — and its own tests say so: *"It is a curated-library keyword picker, not an AI model."* |
| "Synthesizing viral hooks and safety clearance…" | `AiChallengeGenerator:283-288` | Contradicts the component's own honest subtitle at 111-113: *"Suggests ideas from a curated library based on your prompt."* |
| "Executing automated safety and freshness checks…" | `VerificationProgress:226` | In local mode nothing is fetched. |
| "Visual & Text OCR Heuristics", "Challenge Hashtag Verification", "Public Post Freshness Window" | `VerificationView:502-512` | None of these exist. |
| "Proof Engine … **instant** verification" | `Footer`, `OrbitPulseTicker` | A multi-step async flow; in demo mode nothing happens at all. |
| "150+ challenges" + "Realtime AI & Community Moderation" | `HomeView` | `realtimeFeedService` and `getWeeklyTrend` produce no data. |
| "© 2026 SocialOP Technologies, Inc." | `Footer`, `AuthView:758` | A fictional legal entity. |

### 6.4 Shipped developer tooling in the user-facing UI

- **`NotificationDrawer.tsx:572-588` — a "Simulate Live Push Notification" button.** It fabricates notifications whose copy asserts events that never occurred: *"❤️ A member cheered your proof … Received a fire reaction on your verified video proof!"*, *"🛡️ … Enhanced decentralized URL verification for TikTok & Instagram"*, *"💎 +1 Creator Credit Unlocked"*. Also a "Live Feed: Active" simulation toggle (78-82) wired to the inert `realtimeFeedService`.
- `ActivityView` — a "Simulate Action" button.
- `AuthView.tsx:565,587` — placeholders use the **developer's own name**, `"Manish Negi"` / `"manish_negi"`.
- `AiChallengeGenerator:274` — a hardcoded `v2.4` badge.

### 6.5 Placeholder / non-interactive elements

- `AuthView` — Privacy Policy, Terms, and Community Guidelines are styled as links but are non-interactive `<span>`s.
- `Footer` — the TikTok / Instagram / YouTube / X / Discord "COMMUNITY" strip is non-link `<span>`s.
- `ProfileView:627` — hardcoded `'0 / 8 Unlocked'`.
- `CreatorDashboardView:132` — the header Share button always shares `myChallenges[0]`, whatever the user was looking at.
- `CreatorStatsCard.tsx:74` — the status pill ignores real status: `isPaused ? '⏸ PAUSED' : challenge.isTrending ? '🔥 TRENDING' : '🟢 LIVE'`.

### 6.6 Version-string drift

`Footer` says `v2.5.0-orbit`; `SettingsView` says `2.5.0-coldlaunch`; `AiChallengeGenerator` says `v2.4`. Three different versions in one app.

---

## 7. Dead Code, Assets, and Config Drift

### Unreferenced files (verified by grep across `src/`, `index.html`, `sw.js`, `manifest.json`)

| File | Size | Note |
|---|---|---|
| `src/assets/hero.png` | 13 KB | Never imported. |
| `src/assets/react.svg` | 4 KB | Vite template leftover. |
| `src/assets/vite.svg` | 8.7 KB | Vite template leftover. |
| `public/icons.svg` | — | Never referenced. |

~26 KB of dead assets plus the Vite template residue.

### Config & build

- **`vite.config.ts` is 11 lines** — `plugins: [react()]`, a dev port, nothing else. There is **no PWA or service-worker build config at all**; `public/sw.js` is a hand-written static file whose `CACHE_VERSION = 'socialop-2026-09-18'` must be bumped manually every deploy (`A101`, acknowledged in `DEPLOY.md`). A build step injecting the content hash would eliminate this class of stale-shell bug.
- `vitest.config.ts` is deliberately separate "so the app build stays untouched" — reasonable, and documented.
- `.github/workflows/ci.yml` runs typecheck → lint → test → build on Node from `.nvmrc` (`24`). Good.
- `.oxlintrc.json` enables only `react/rules-of-hooks` and `react/only-export-components`. Given the bug classes in §5, consider adding `react-hooks/exhaustive-deps` — several stale-prop bugs would have surfaced.
- `vercel.json` SPA rewrite is correct.
- `.gitignore` does **not** ignore `supabase/.temp/`, which is why it shows as untracked in `git status`. Add it.

### Documentation drift

- `DEPLOY.md:32-35` lists **three** migrations. There are **four** — `20260918_drop_duels.sql` is omitted, and the same section still describes creating `duels` / `duel_votes` and a `cast_duel_vote` RPC that were later dropped.
- `DEPLOY.md:95` says confidence is "capped at 90" but omits the 60-point **floor** (§4.4).
- `DEPLOY.md:81` — *"Confirm a row appears in public.profiles with `xp = 0` (NOT creator_score 85)"* is an artifact of a prior version that seeded a fake `creator_score` of 85.
- `.env.example` is accurate and well-commented.

---

## 8. Test Coverage Analysis

**13 test files, all service/util layer. Zero component or view tests.**

Well covered (and genuinely valuable — several are characterisation tests that lock in *known-buggy* behaviour so a later fix fails loudly rather than silently):
- `storage` — corrupt JSON, validation failure, round-trip.
- `verificationService` — host-spoofing rejection, duplicate detection, honest scoring, and `D1`-fixed assertions that fabricated hashtags are `undefined`.
- `cloudAuthService` — error sanitization, avatar URL scheme allowlist.
- `router` — legacy links, cold transient views.
- `aiSuggestionService` — determinism, safety screen, and an explicit *"no fabricated viral score (D15)"* assertion.
- `challengeRankingEngine` — determinism, no-duplicate emission, exclusion.
- `gamificationService` — level curve thresholds, achievement mapping.
- `shareService` — no fake baseline, quest signal wiring.

**Not covered at all — and this is exactly where the bugs are:**
- Any component rendering a claim from §6. Not one test asserts that `VERIFIED` is not shown for an unverified proof, or that the leaderboard delta is not hardcoded.
- `acceptChallenge` / `completeChallenge` idempotency (§5.1).
- `challengeService` XP arithmetic end-to-end.
- `verify-proof` Edge Function (no Deno tests despite `supabase/functions/deno.json` existing).
- The RLS policies (§4.1). No SQL-level test asserts that a user cannot update their own `xp`.

The test suite's *philosophy* is right — it just stops at the service boundary, one layer below where the contradicting behaviour lives.

---

## 9. Prioritized Remediation Plan

### P0 — Do this week

1. **Fix the `profiles` UPDATE RLS policy** (§4.1). One migration. Until this lands, every other backend protection is decorative.
2. **Add `SET search_path = public, pg_temp`** to `award_completion` and `handle_new_user` (§4.2).
3. **Fix the `VerificationView.tsx:119-124` cloud fallthrough** (§5.6) — the one place the server-authority design is silently bypassed by the client.
4. **Guard `acceptChallenge` / `completeChallenge`** against duplicates (§5.1).

### P1 — Do this month

5. **Make `ProofCard.tsx:131` consult `proof.isVerified`.** If unverified, it must not say `VERIFIED`. This is the most visible lie in the product.
6. **Delete or gate the developer tooling** — the "Simulate Live Push Notification" button, the "Simulate Action" button, the "Live Feed: Active" toggle. Replace the `AuthView` placeholders using your own name.
7. **Remove the fabricated statistics** — the 45/35/20 skip reasons, the 38% stat, `99.9%`, `100% Policy-Safe`, `↑ 100% active`, `▲ +2 spots this week`. Each is either deleted or replaced with real data (via `platformStatsService`, which already exists and is documented as the single source of truth).
8. **Reconcile or delete the inert Settings toggles.** Six persist values nothing reads. Either wire them or remove them; `confetti.ts` proves at least one is provably dead.
9. **Fix the streak-multiplier contradiction** between `RightPanel` and `CompletionCelebration`.
10. **Add `react-hooks/exhaustive-deps` to oxlint** and fix the §5.2 stale-prop class.

### P2 — Backlog

11. Fix `TrendChart` divide-by-zero and the 400 y-axis floor.
12. Align `leaderboardService.getLeaderboard` with its `_timeframe` parameter, or remove the parameter and the UI toggle.
13. Zero the invented weight constants in `qualityScoreService` until real data exists (`B23`/`B24`).
14. Delete the four unreferenced assets; add `supabase/.temp/` to `.gitignore`.
15. Correct `DEPLOY.md` (4 migrations, the 403/confidence floor).
16. Fix `index.html` viewport (`WCAG 1.4.4`).
17. Add a build-time `CACHE_VERSION` injection to kill the manual SW bump.
18. Add render tests for the §6 claims — a test asserting *`VERIFIED` is absent when `isVerified === false`* would have caught the most visible bug in the app.

### Strategic recommendation

The fastest way to close the honesty gap is to **route every displayed number through `platformStatsService`** — it already exists, it is already documented as *"never a hardcoded fake number"*, and the majority of §6 is components bypassing it. That single refactor converts most of this report's findings into compile-visible work.

---

## 10. Closing Assessment

**Engineering quality: high.** The service layer, ranking engine, storage/migration layer, router, a11y helpers, and Edge Function are better than most production codebases at this stage. The commenting convention — a numbered register (`A7`, `H9`, `D15`, `B23`…) that traces each fix — is unusually disciplined and made this audit tractable.

**Product integrity: the weak point.** The codebase contains an explicit "honesty over vanity" principle and honors it where it is hard (honest confidence scoring, "Demo mode" labels, no fabricated viral scores in the AI picker, a keyword screen labelled as "basic"). Then it violates the same principle ~40 times in the presentation layer, and ships a button that fabricates push notifications.

The gap isn't cynicism — it's that the honesty discipline was applied at the service boundary and never carried up into the components. The work to close it is mostly deletion and rewiring to an abstraction that already exists.

**Single highest-leverage action:** the `profiles` RLS policy. It is a ~10-line migration that restores the integrity of a backend that was carefully designed to be trustworthy and currently is not.

---

*Appendix — full inventory: 61 components, 16 views, 28 services, 8 utilities, 3 style sheets, 4 SQL migrations, 1 Edge Function, 13 test files, 118 source files total.*
