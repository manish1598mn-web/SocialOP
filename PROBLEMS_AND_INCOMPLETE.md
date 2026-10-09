# SocialOP — Complete Problem & Incomplete-Feature Register

**Date:** 2026-09-22
**Scope:** Existing features only. No new features proposed. Every item is something already in the codebase that is broken, half-built, unreachable, or contradicts what it tells the user.
**Method:** Full read of all 118 source files + config + SQL + Edge Function.

## How to read this

| Marker | Meaning |
|---|---|
| 🔴 | **Broken** — reachable, and does the wrong thing or is unsafe |
| 🟠 | **Incomplete** — UI is shipped, the backing logic is not |
| 🔵 | **Dead** — nothing can reach it, or it does nothing |
| 🟣 | **Contradiction** — the codebase documents one behaviour and ships another |

---

## ⚠️ 0. Two discoveries that change the priority of everything else

### 0.1 Your `.env` holds live Supabase credentials — the security hole is live

`.env` contains a real `https://<ref>.supabase.co` URL and a non-empty anon key. So the app is running in **cloud mode**, not demo mode. That makes §20.1 (the `profiles` UPDATE policy) a **live** vulnerability, not a theoretical one: any signed-in user can currently set their own `xp`, `level`, `role`, and `creator_credits` with one HTTP request.

### 0.2 Despite the cloud backend, the app is effectively single-player

Across the entire `src/` tree there are **exactly three `.from()` calls — all in `cloudAuthService.ts`, all on `profiles`.** Nothing in the client ever reads or writes `challenges`, `user_challenges`, `proofs`, or `proof_verifications`. All of it lives in `localStorage`.

The practical consequences:

| Feature | Reality today |
|---|---|
| Leaderboard | Always exactly one row — yourself. `MOCK_CHALLENGERS`/`MOCK_CREATORS`/`MOCK_STREAKS` are all `[]` (`leaderboardService.ts:19-23`), and the ranking path never queries `profiles`. |
| Showcase | Shows only proofs created on your own device. |
| Comments | A comment you post is invisible to every other user. |
| Creator analytics | Computed from your local data only. No other participant exists. |
| Challenge counts | Every seed challenge is `acceptedCount: 0` and never increments globally. |

The database schema is properly multi-user. The client is not wired to it. **This is the single largest gap between what the product appears to be and what it does.**

---

## 1. Authentication & Accounts

| | Problem | Where | User-visible effect |
|---|---|---|---|
| 🟠 | "Add Login Method" stores any provider + identifier you type and instantly renders **`Active ✓`**. Nothing is verified, linked, or checked. | `ProfileView.tsx:758-824` | User believes they linked an account. |
| 🟣 | Subtitle "**Link handles for automatic challenge verification**" and per-row "**Connected for verification**" — the modal only stores the typed string (`onConnect(platform, handle.trim())`). | `ConnectedAccountsCard.tsx` | Promises a verification pipeline that does not exist. |
| 🟣 | Claims connecting a handle lets the platform "**verify that the submitted post belongs to you**". | `ProfileView.tsx:742` | Same. |
| 🔵 | `ALL_PLATFORMS` includes `{ platform: 'tiktok', note: 'Where legal' }` — `note` is never rendered anywhere. | `ConnectedAccountsCard.tsx` | Dead field. |
| 🟠 | Privacy Policy / Terms / Community Guidelines are styled as links but are non-interactive `<span>`s. | `AuthView.tsx` | Not legal pages — decoration. |
| 🟠 | **Local `login()` is still called when cloud mode is active.** | `AuthView.tsx` | Two auth systems can both be "logged in" at once. |
| 🟣 | Error path returns raw `err.message`, which for Supabase can carry table names, constraint names, and SQL fragments. The sanitized `safeAuthError` exists in `cloudAuthService` but is not used here. | `errors.ts`, tested by `errors.test.ts` | Internal schema detail can surface in the UI. |
| 🟣 | Password-reset / email-change flow is absent but Settings and Profile imply account management. | `SettingsView`, `ProfileView` | No recovery path. |
| 🟣 | "Delete Account — **irrevocably erase** … stored credentials" — the client cannot delete a Supabase auth user. | `SettingsView` | Data is not erased; the local record is cleared. |
| 🟣 | `"© 2026 SocialOP, Inc."` — a legal entity that does not exist. | `AuthView.tsx:758`, `Footer.tsx` | — |

---

## 2. Onboarding

| | Problem | Where | Effect |
|---|---|---|---|
| 🔴 | **Under-13 users are silently admitted.** `Math.max(13, Number(age) \|\| 18)` bumps any age below 13 up to 13. | `OnboardingView.tsx` | A 9-year-old typing "9" is treated as 13+. Compliance risk. |
| 🟣 | Age gate renders "**18+ Verified**" / "**13+ Verified**" the instant a number is typed. No verification of any kind occurs. | `OnboardingView.tsx` | The word "Verified" is false. |
| 🟣 | "**ENCRYPTED SOCIAL PASSPORT**" — nothing is encrypted anywhere in the app. | `OnboardingView.tsx:411` | False security claim. |
| 🟣 | Handle availability check shows a green "**✓ Available**" based purely on `length >= 2`. No uniqueness lookup. | `OnboardingView.tsx:866` | Two users can be told the same handle is free. |
| 🟣 | Claims "**+100 XP**" on completion and "**Streak Shield — Active 🛡️**". Neither mechanic exists. | `OnboardingView.tsx` | Two phantom rewards. |
| 🔴 | `INTEREST_CHIPS` labels are not valid `ChallengeCategory` values, so selected interests do not map onto the ranking engine's category matching. | `OnboardingView.tsx` | Personalization silently does nothing. |
| 🟣 | "Genesis Mode" is described in onboarding/terms as conditional on 0 challenges existing — it is actually implemented as a live check, and is currently almost certainly active, which means the creator gate is open to everyone. | `challengeService.ts:1207` | The documented gate is not gating. |

---

## 3. Home & Discovery

| | Problem | Where | Effect |
|---|---|---|---|
| 🔴 | **Accept is not guest-gated** on the main feed or the recommendations rail. | `HomeView`, `DiscoveryFeedView.tsx`, `RecommendedForYouSection.tsx` | Guests can accept challenges. |
| 🔴 | `getRankedChallenges` memo depends on the `user` object, which is a **new object on every `refreshData()`** — so the feed re-ranks on every unrelated state change. | `DiscoveryFeedView.tsx:42-53` | Ranking is re-run constantly; ordering can visibly reshuffle. |
| 🟣 | "Personalized **AI** match based on your completed categories & skills" + a **`{n}% Match`** badge. `aiSuggestionService` is a curated keyword picker — its own test file says *"It is a curated-library keyword picker, not an AI model."* | `RecommendedForYouSection.tsx`, `aiSuggestionService.test.ts:6` | The one place the codebase is honest about this is a test comment. |
| 🟣 | Advertises "**150+ challenges**" and "**Realtime AI & Community Moderation**". | `HomeView.tsx` | `realtimeFeedService` is inert (§10, §14) and there are no AI or moderation systems. |
| 🟣 | `activeCount` is rendered with the label **`dailyVelocity`**. | `DiscoveryFeedView.tsx:396` | Wrong metric name shown. |
| 🔵 | `CATEGORY_TABS` is rendered **twice** in the same view. | `DiscoveryFeedView.tsx:177-205` and `356-383` | Duplicate control block. |
| 🔵 | The category list is defined in **4 separate places** (`Sidebar`, `MobileFeaturesDrawer`, `CreateChallengeView`, plus the tabs above). | — | Four lists to keep in sync; already drifting. |
| 🔴 | A pulsing **`LIVE`** indicator with a neon dot, on content that never updates — `pulseEvents` is memoized with `useMemo(..., [])`. | `OrbitPulseTicker.tsx:18-76, 154-168` | Static text presented as a live feed. Its "AI link & media proof validation ready" line is also false in demo paths. |

---

## 4. Challenge Detail

| | Problem | Where | Effect |
|---|---|---|---|
| 🔴 | **A fixed array of 3 stock Unsplash photos of real people is rendered as the avatar stack of participants**, whenever `activeCount > 0`. | `ParticipationStats.tsx:13-17, 46-63` | Invented humans shown as challengers. |
| 🟣 | Every seed challenge is published with `acceptedCount: 0`; the share card renders `"0 Orbiters"`. | `SharePreviewCard.tsx:133`, `seedChallenges.ts` | Honest but visibly empty on every share. |
| 🔵 | `acceptedCount` never increments globally, so "N doing this" can only ever come from a stale local value. | — | The social-proof number is not real. |
| 🟣 | Seed `instructions` claim SocialOP "verifies URL, platform format, **and completion timing relative to acceptance**". No timing check exists anywhere in the Edge Function or client. | `seedChallenges.ts:239` | Documented capability that was never built. |
| 🟣 | Seed `isTrending` / `featured` / `createdAt` are derived from the seed index (`num <= 18`, `num <= 8`, `(120 - num) * 60000`). | `seedChallenges.ts:231-234` | "Trending" and "New" ordering is synthetic. |
| 🟣 | `estimatedTime` is derived purely from difficulty (easy→"5 min", medium→"10 min", hard→"15 min"). | `seedChallenges.ts:221` | Every "easy" challenge claims exactly 5 min. This also makes `DumpReasonsChart`'s "under 5 min" stat internally incoherent (§11). |

---

## 5. Active Challenge & Mission Timer

| | Problem | Where | Effect |
|---|---|---|---|
| 🔴 | **The mission start time is fabricated.** `const acceptedAt = useMemo(() => new Date(Date.now() - 1000 * 60 * 5).toISOString(), [])` — the timer therefore always shows ~5 minutes elapsed. `activeUserChallenge.acceptedAt` exists and is unused. | `ActiveChallengeView.tsx:30` | The countdown is a decoration, not a timer. |
| 🔴 | `handleDump` re-accepts the same challenge and then calls `navigateTo('home')` unconditionally, so the dump/undo flow loses your place. | `ActiveChallengeView.tsx` | Dumping does not cleanly return you to the challenge. |
| 🔵 | `showReport` is never set to `true`, so `<ReportModal isOpen={showReport}>` can never open from this view. | `ActiveChallengeView.tsx` | Reporting is unreachable from the active mission — the screen where abuse would actually be seen. |
| 🟠 | `undoDumpChallenge` does not restore `activeChallengeId`. | `challengeService.ts` | After an undo the user has no active challenge. |
| 🔵 | "Mission Progress Pipeline" nodes are clickable one step ahead, but `progressStage` is never persisted by the pipeline for local challenges. | `ChallengeProgressPipeline.tsx:145-154` | Advancing a stage can be a no-op. |
| 🟣 | Stage copy "**Automated multi-factor checks are evaluating your submission**". | `ChallengeProgressPipeline.tsx:264` | Nothing evaluates anything in demo paths. |

---

## 6. Proof Submission & Verification

| | Problem | Where | Effect |
|---|---|---|---|
| 🔴 | **`confidenceScore` has three different scales.** `cloudVerificationService.ts:8` documents `0-100`; `verificationService.ts:387` sets `totalScore / 100` (a **0–1** value); `challengeService.ts:870` sets **`0`**. | 3 files | The same field means three things. |
| 🔴 | **`VERIFIED ({confidenceScore}%)` is rendered unconditionally** whenever media exists — it never checks `proof.isVerified`. Locally created proofs are `isVerified: false, confidenceScore: 0`, so this renders literally **`VERIFIED (0%)`**; the `verificationService` path renders **`VERIFIED (0.68%)`** (should be 68%). | `ProofCard.tsx:131` | The most visible lie in the product. |
| 🟣 | "Verified Orbit Proof" label rendered unconditionally. | `ProofStoryModal.tsx:280` | Same class. |
| 🟣 | Four-tier `ratingTier` where **two tiers are mathematically unreachable**. Max achievable in self-attested mode is 68; `High` needs ≥70 and `Exceptional` needs ≥85. Both test cases assert `'Moderate'`. | `verificationService.ts:238-241`, `verificationService.test.ts:118-121` | The test title claims tiers are "now reachable across the range" — they are not. |
| 🟣 | Progress copy "**Executing automated safety and freshness checks...**". | `VerificationProgress.tsx:226` | Nothing is fetched in the local path. |
| 🟣 | Claims "**Visual & Text OCR Heuristics**", "**Challenge Hashtag Verification**", "**Public Post Freshness Window**". None of these exist. | `VerificationView.tsx:502-512` | Three invented capabilities listed as checks. |
| 🔴 | **Cloud-path fallthrough:** when `awardCompletion` returns `success: false`, execution falls through to `completeChallenge(...)`, granting local XP anyway. | `VerificationView.tsx:119-124` | The server-authoritative design is bypassed by the client in the one place it matters. |
| 🔴 | Passes the **challenge record's** `createdAt` as the user's acceptance time. | `VerificationView.tsx:60-63` | Wrong timestamp used for any age/freshness logic. |
| 🟠 | `ProofCard` `handleFire` only calls `onReact` — it never calls `challengeService.toggleProofReaction`. `ProofStoryModal.handleSendReaction` **does** call it. | `ProofCard.tsx:25-35` vs `ProofStoryModal.tsx` | Reactions are persisted in one surface and lost in the other. Also not guest-gated. |
| 🔵 | `useState(proof.hasFired)` / `useState(proof.fireCount)` with no effect syncing from props. | `ProofCard.tsx:22-23` | Stale counts on re-render. |
| 🔵 | Every proof without media falls back to a **hardcoded Unsplash photo**. | `ProofStoryModal.tsx:317` | Unrelated stock imagery shown as someone's proof. |

---

## 7. Completion, XP & Rewards

| | Problem | Where | Effect |
|---|---|---|---|
| 🔴 | **`acceptChallenge` has no "already accepted" guard** → repeatable **+10 XP** and duplicate `user_challenges` rows. | `challengeService.ts` | Trivially farmable. |
| 🔴 | **`completeChallenge` has no "already completed" guard** → repeatable **+100 XP** *and* **+1 creator credit**. | `challengeService.ts:818-825` | Trivially farmable; credits gate Creator Lab. |
| 🟠 | `CompletionView` fabricates fallbacks: `xpEarned \|\| 100`, `creditsEarned \|\| 1`, `unlockedCreator ?? true`. | `CompletionView.tsx:16-19` | Shows rewards that were not granted. |
| 🟣 | "**Your proof for "{title}" was verified!**" — unconditional. | `CompletionCelebration.tsx:194` | Says verified when it was not. |
| 🟣 | "**Verified Achievement Certificate**", "**Officially Verified**", "**PASSED ✓**" — all unconditional. The certificate renders `CHL-{id}` and the word CERTIFICATE but **never the participant's name**. | `CompletionCelebration.tsx:370, 409, 472` | A certificate asserting verification that can't even name its holder. |
| 🟣 | Streak badge shows **`1.5× / 2× / 3× XP MULTIPLIER`**, but `RightPanel` computes the same multiplier as `2.0` at 14 days while this shows `3×` at 14 days. | `CompletionCelebration.tsx:248-280` vs `RightPanel.tsx` | **Two different multiplier tables shipped at once.** |
| 🔵 | Uses `prefersReducedMotion()` from `utils/confetti`, which never reads `socialop_reduced_motion`. | `CompletionCelebration.tsx`, `confetti.ts:35-41` | The Settings "Reduced Motion" toggle is provably inert. |
| 🟠 | `calculateLevel(user.xp - xpEarned)` is used for the before/after comparison without clamping. | `CompletionCelebration.tsx:40` | Can compute a negative pre-XP on edge cases. |
| 🟣 | `MyChallengesView` renders `+{item.earnedXp \|\| 10} XP earned` — injects **10 XP** for records that have none. | `MyChallengesView.tsx:378` | Invented reward figure. |
| 🟣 | "All Daily Quests Conquered! You earned **maximum bonus XP** today 🔥" — `claimQuestReward` grants per-quest XP only. There is no bonus mechanic. | `DailyQuestsCard.tsx:118` | Claims a reward that is never paid. |
| 🔵 | Daily quests are snapshotted with `useState(() => leaderboardService.getDailyQuests())` and re-sync only after a claim. | `DailyQuestsCard.tsx:17` | Quest progress appears frozen. |

---

## 8. Creator Lab

### 8.1 Creator Score / Trust Score — a penalty system that cannot penalize

| | Problem | Where |
|---|---|---|
| 🔴 | `creatorScore` is initialised to **80** and recomputed as `Math.min(100, Math.max(80, ...))` — **it can never fall below 80.** | `challengeService.ts:359, 824` |
| 🟣 | Yet the UI promises: "High dump rates or safety flags **will penalize the creator's Trust Score**… Creators falling below trust thresholds **will lose creation privileges**." | `CreatorTermsModal.tsx` Pillar 6, `CREATOR_TERMS_AND_CONDITIONS.md` §6 |
| 🔴 | `reportChallenge` / `reportUser` never touch `creatorScore`. | `challengeService.ts:1043, 1067` |
| 🔴 | **Cloud/local mismatch:** the SQL default is `creator_score … DEFAULT 0` (`20260916_progression.sql:13`) while the client sets **80**. | Two files | The same user shows a different trust score depending on which path created the row. |

### 8.2 Analytics

| | Problem | Where | Effect |
|---|---|---|---|
| 🟣 | **"Why Challengers Skipped": `45%` / `35%` / `20%` are hardcoded**, presented as aggregated participant feedback — and the component takes **no dump-reasons prop at all**. (`DumpReasonsChart` does.) | `ChallengeAnalyticsModal.tsx:114-141` | Fully invented analytics. |
| 🟣 | **"Challenges under 5 min with 3 or fewer steps have a 38% higher completion rate."** No source; no such analysis exists. | `DumpReasonsChart.tsx:120` | Invented statistic. |
| 🔴 | `creatorAnalyticsService.getWeeklyTrend()` always returns zeros, so `TrendChart` renders a permanently flat line. | `creatorAnalyticsService.ts` | The chart is decorative. |
| 🔴 | `TrendChart` **y-axis is floored at 400** (`Math.max(..., 400)`), pinning the always-zero series to the axis bottom. | `TrendChart.tsx:13` | Chart can never show real low-volume data. |
| 🔴 | `TrendChart` divides by `data.length - 1` → **NaN / division-by-zero when `data.length === 1`**, in `getX()` and again in the tooltip position. | `TrendChart.tsx:25, 282` | Broken SVG path / misplaced tooltip. |
| 🟣 | "**↑ 100% active • Zero flagged**" — hardcoded string. | `PerformanceSummaryGrid.tsx:60` | Invented metric. |
| 🟣 | "`{n}` **verified proofs**" — proofs are created `isVerified: false`. | `PerformanceSummaryGrid.tsx:146` | Wrong label. |
| 🟣 | "`{n}` **active right now**" — `realtimeFeedService` emits nothing. | `PerformanceSummaryGrid.tsx:106` | Claims a live presence metric. |
| 🟣 | "Creator since **Aug 2026**" — hardcoded date. | `CreatorDashboardHeader.tsx:135` | Fabricated account history. |
| 🔵 | Fallback avatar is a hardcoded Unsplash photo. | `CreatorDashboardHeader.tsx:67` | — |

### 8.3 Create Challenge

| | Problem | Where | Effect |
|---|---|---|---|
| 🟣 | "**Screened for community safety.**" — screening only ever runs inside the AI generator, never on manually written challenges. | `CreateChallengeView.tsx:751` | False assurance on the manual path. |
| 🔴 | The Creator Terms checkbox is **pre-checked** via `useState(true)`. | `CreateChallengeView.tsx:29` | Consent is opt-out, not opt-in. |
| 🟣 | "**Synthesizing viral hooks and safety clearance...**" / "Cooking up high-engagement challenge concepts..." — implies an LLM. Contradicts the honest subtitle at 111-113: *"Suggests ideas from a curated library based on your prompt."* | `AiChallengeGenerator.tsx:111-113 vs 283-288` | Two contradictory claims in one component. |
| 🔵 | Hardcoded `v2.4` badge. | `AiChallengeGenerator.tsx:274` | Version drift (see §19). |
| 🔵 | `CreatorStatsCard` reads `useState(challenge.status === 'paused')` with no re-sync, and its status pill is `isPaused ? '⏸ PAUSED' : challenge.isTrending ? '🔥 TRENDING' : '🟢 LIVE'` — ignoring every other status. | `CreatorStatsCard.tsx:19, 74` | Wrong status shown. |
| 🔵 | `onToggleStatus` is optional, so pausing can be local-only while the toast reports success. | `CreatorStatsCard.tsx` | Pause can silently fail. |
| 🟣 | `CreatorTierCard` `width: ${Math.max(8, progressPercent)}%` fabricates ≥8% progress. | `CreatorTierCard.tsx:135` | Same class as §9.1. |
| 🔵 | `ChallengePreviewCard` **accepts 6 props** (`platform`, `category`, `difficulty`, `estimatedTime`, `creatorHandle`, …) and uses only 3; it always renders "🎯 Spontaneous Challenge". | `ChallengePreviewCard.tsx:15-20, 91` | Preview ignores the selected platform/difficulty entirely. |
| 🔵 | `CreatorDashboardView`'s header Share button always shares `myChallenges[0]` regardless of context. | `CreatorDashboardView.tsx:132` | Wrong challenge shared. |

---

## 9. Settings

| | Problem | Where | Effect |
|---|---|---|---|
| 🔴 | **Six toggles persist values that nothing reads**: `socialop_haptics`, `_reduced_motion`, `_alert_streak`, `_alert_creator`, `_stealth_mode`, `_public_showcase`. | `SettingsView.tsx` | Every one is a no-op. |
| 🔴 | Concrete proof: `confetti.ts:35-41` `prefersReducedMotion()` never consults `socialop_reduced_motion`. | `confetti.ts` | Reduced Motion toggle is inert. |
| 🔴 | `kb: Math.max(1, Math.round(totalBytes / 1024))` fabricates ≥1 KB — **directly contradicting its own comment 4 lines below** explaining that zero should display as zero. | `SettingsView.tsx:174` vs `178-181` | The comment documents the honest behaviour; the code does the opposite. |
| 🟣 | "**SYSTEMS OPERATIONAL**" — no health check exists. | `SettingsView.tsx:408` | Status asserted, never measured. |
| 🟣 | "Receive a warning **4 hours before** daily midnight reset" — no scheduler exists. | `SettingsView.tsx:742` | Configures a notification that is never sent. |
| 🟣 | Promises creator alerts at 100 / 500 / 1,000 completions — no such trigger. | `SettingsView.tsx:761` | Same. |
| 🟣 | "Stealth mode hides you from the leaderboard" — the leaderboard is not filtered by it. | `SettingsView.tsx:824` | Same. |
| 🟣 | Three different version strings in one app: `v2.5.0-orbit` (Footer), `2.5.0-coldlaunch` (Settings), `v2.4` (AI generator). | 3 files | Release identity is inconsistent. |
| ✅ | (Correct, for contrast) The audio-mute toggle **does** work — `soundEffects` reads `socialop_audio_muted`. | `soundEffects.ts:9` | Good example of the wiring the other six lack. |

---

## 10. Notifications & Activity

| | Problem | Where | Effect |
|---|---|---|---|
| 🔴 | **Ships a user-facing "Simulate Live Push Notification" button** that fabricates notifications asserting events that never occurred: *"❤️ A member cheered your proof … Received a fire reaction on your verified video proof!"*, *"🛡️ … Enhanced decentralized URL verification for TikTok & Instagram"*, *"💎 +1 Creator Credit Unlocked"*. | `NotificationDrawer.tsx:572-588` | A user can fake achievements into their own inbox. |
| 🔴 | A "**Live Feed: Active**" simulation toggle wired to the inert `realtimeFeedService.toggleSimulation()`. | `NotificationDrawer.tsx:78-82` | Toggle does nothing. |
| 🔴 | `ActivityView` ships a **"Simulate Action"** button. `SIMULATED_POOL = []`, so it always toasts *"No demo community activity available yet"*. | `ActivityView.tsx` | Broken dev tool in the shipped UI. |
| 🔴 | `ActivityView` toasts success even when the reaction call returned `null`. | `ActivityView.tsx` | False success feedback. |
| 🔴 | `ActivityView:337` sums `fire + cheer + hype` but **displays it as the 🔥 count**. | `ActivityView.tsx:337` | Wrong number under the wrong icon. |
| 🔵 | `MobileFeaturesDrawer` shows an "Activity Radar" badge of **`LIVE`** when there are 0 unread. | `MobileFeaturesDrawer.tsx:125` | Implies live activity that does not exist. |
| 🔵 | `Header` and `MobileFeaturesDrawer` read `getUnreadNotificationCount()` during render, so the bell badge can't update without an unrelated re-render. | `Header.tsx:42`, `MobileFeaturesDrawer.tsx:67` | Stale badge. |
| 🟣 | "Our safety team will review this report **within 24 hours**." No review process exists. | `ReportModal.tsx:237` | Unkeepable promise. |

---

## 11. Leaderboard

| | Problem | Where | Effect |
|---|---|---|---|
| 🔴 | `LeaderboardPodium` returns `null` when `entries.length < 3`, so with a 1-entry leaderboard **the podium never renders**. | `LeaderboardPodium.tsx:12` | The headline visual is permanently absent. |
| 🔴 | `getLeaderboard` **ignores its `_timeframe` parameter** — weekly and all-time are identical. | `leaderboardService.ts:104` | The toggle cannot work. |
| 🔴 | The This Week / All-Time toggle's value is discarded, and all three category tabs resolve to the same single-entry list. | `LeaderboardView.tsx:132-164` | Three tabs, one (empty) result. |
| 🔴 | **"▲ +2 spots this week" is hardcoded** and shown unconditionally to every user, including whoever is rank #1. | `LeaderboardTable.tsx:219` | Invented ranking movement. |
| 🟣 | "{n} active right now" / live-presence framing with no presence system. | `RightPanel.tsx:202` | `getResetTimeRemaining()` is fine; the "live" framing is not. |
| 🔵 | `getDeltaIndicator` renders "—" whenever `delta` is 0/undefined — which is always, since deltas are never computed. | `LeaderboardTable.tsx:22-29` | The delta column is decoration. |

---

## 12. Gamification (Trophies, Streaks, Badges)

| | Problem | Where | Effect |
|---|---|---|---|
| 🟣 | `CosmicBadgeCard` correctly says *"no fabricated global percentile"* — but the **Streak Shield** mechanic referenced in onboarding and Settings has no implementation. | `CosmicBadgeCard.tsx:310`, `OnboardingView`, `SettingsView` | A mechanic advertised in three places, built nowhere. |
| 🔵 | `RightPanel` subscribes to `realtimeFeedService.subscribe(...)` — a stream that never emits — and silently falls back to `activities`. | `RightPanel.tsx` | Dead subscription. |
| 🔵 | `RightPanel` "ORBIT PULSE" header shows a pulsing `Radio` dot regardless of feed state. | `RightPanel.tsx` | Decorative liveness. |
| 🟣 | `MobileFeaturesDrawer` renders `{user.streakDays \|\| 1}d` — **fabricates a 1-day streak** for a user with 0. | `MobileFeaturesDrawer.tsx:275` | Same `Math.max`/`\|\|` fabrication family as §9.1 and §8.3. |
| 🔵 | `TrophyRoomModal` is 917 lines and is one of the few components that **does** sync properly (`syncWithUserStats` in an `isOpen` effect) — but nothing else calls that sync, so trophies only reconcile when this modal opens. | `TrophyRoomModal.tsx` | Trophy state is stale everywhere else. |
| 🟠 | `Level 1` with 0 XP plus 8 trophies, all unlocked from the same local counters. Because nothing is multi-user, `ach_04` (participants) and `ach_07` (own-challenge completions) can only progress from your own actions. | `gamificationService.ts` | Half the trophy set is unreachable in practice. |

---

## 13. Profile

| | Problem | Where | Effect |
|---|---|---|---|
| 🟣 | **Hardcoded `'0 / 8 Unlocked'`**. | `ProfileView.tsx:627` | Static string presented as progress. |
| 🟣 | Appends `+` to a real participant count (`"120+"`), implying more than exists. | `ProfileView.tsx:958` | Inflated social proof. |
| 🔵 | Fallback avatar is a hardcoded Unsplash photo. | `ProfileView.tsx` | — |
| 🔴 | "Share" for a profile summary uses the **first challenge in the list**, not the profile. | `CreatorDashboardView.tsx:132` | Shares the wrong thing. |

---

## 14. Services That Produce No Data

These are the root cause of roughly half the items above. Each is fully written and returns nothing.

| Service | State | Consequence |
|---|---|---|
| `realtimeFeedService` | All pools empty; `toggleSimulation()` can never emit | **Every "live" indicator in the app is decorative.** |
| `creatorAnalyticsService.getWeeklyTrend()` | Always returns zeros | Creator trend chart permanently flat. |
| `leaderboardService` MOCK pools | `[]` × 3, and never queries `profiles` | Leaderboard is always 1 row (see §0.2). |
| `ActivityView.SIMULATED_POOL` | `[]` | Simulate button always fails. |
| `platformStatsService` | ✅ **Works correctly** — and is the documented single source of truth for displayed numbers. It is bypassed by nearly every component in this register. | — |

---

## 15. Safety & Moderation

| | Problem | Where | Effect |
|---|---|---|---|
| 🟣 | **"100% Policy-Safe"** hardcoded. | `ModerationCenterModal.tsx:86` | No policy engine exists. |
| 🟣 | "**Automated AI guardrails active**" / "Shield Verified" badge. | `ModerationCenterModal.tsx:89` | No guardrail system exists. |
| 🔵 | The `safeModeEnabled` toggle is pure local `useState(true)` and changes nothing. | `ModerationCenterModal.tsx:15, 161-174` | Inert control in a safety surface. |
| 🔵 | "Our 5 Community Safety Rules" rendered as green checkmarks. | `ModerationCenterModal.tsx` | Decoration presented as enforcement. |
| 🔴 | `BlockUserModal` calls `challengeService.blockUser(userId, username, displayName, avatar)` — but `AppContext.blockUser` is declared `(userId, reason?)`. | `BlockUserModal.tsx` vs `AppContext.tsx` | **Signature mismatch — the call cannot behave as intended.** |
| 🔴 | `isUserBlocked` compares a stored `@handle` against a `userId` argument. | `challengeService.ts` | The check can never match, so blocking does not block. |
| 🟣 | "They cannot see your public profile or activity" — client-side only; RLS still exposes the row in cloud mode. | `BlockUserModal.tsx` | False privacy guarantee. |
| 🟣 | "**Zero dangerous stunts**" and "permanent bans" / "quarantine" powers described in terms and modal. | `ModerationCenterModal`, `CreatorTermsModal`, `CREATOR_TERMS…md` | No enforcement machinery behind any of it. |

---

## 16. Sharing, QR & Deep Links

| | Problem | Where | Effect |
|---|---|---|---|
| 🔵 | `PlatformShareConfig.shareUrlTemplate` is dead code — `ShareModal` hardcodes the platform URLs. | `shareService.ts` | Duplicated source of truth. |
| 🔵 | "Shared N times" counter is read at render and never updates live. | `ShareModal.tsx` | Stale counter. |
| 🔵 | `SharePreviewCard` footer claims `socialop.app • Tap to enter orbit` — that domain is not configured anywhere in the repo. | `SharePreviewCard.tsx:151` | Unverified branding claim. |
| 🔵 | `SharePreviewCard` accepts `platform`, `difficulty`, `estimatedTime` props and ignores all three. | `SharePreviewCard.tsx:5-20` | Share card shows no platform context. |
| ✅ | Canonical URL building, id encoding (`A77`), per-challenge share counts, and the `quest_02` signal wiring are all correct and tested. | `shareService.ts`, `shareService.test.ts` | Genuinely solid. |

---

## 17. Comments & Reactions

| | Problem | Where | Effect |
|---|---|---|---|
| 🔵 | `ChallengeCommentsSection` seeds `comments` via `useState` with **no effect keyed on `targetId`** — reusing the component shows the previous target's comments. | `ChallengeCommentsSection.tsx` | Wrong comments under wrong content. |
| 🔴 | The like handler is **not guest-gated**. | `ChallengeCommentsSection.tsx` | Guests can like. |
| 🟠 | Comments are localStorage-only (§0.2), so a posted comment is invisible to every other user. | `commentService.ts` | The feature cannot function as a social feature. |
| ✅ | Per-user like tracking (`A63`) is correct and tested — likes are per-user, not a shared global flag. | `commentService.test.ts` | Genuinely solid. |

---

## 18. PWA & Offline

| | Problem | Where | Effect |
|---|---|---|---|
| 🟠 | `CACHE_VERSION = 'socialop-2026-09-18'` must be **manually** bumped every deploy; `vite.config.ts` has no service-worker build step at all (11 lines total). | `public/sw.js`, `vite.config.ts` | Miss a bump → users get a stale app shell. Acknowledged as `A101` in `DEPLOY.md`. |
| 🟠 | Manifest uses **SVG icons only**. `DEPLOY.md:118-124` concedes raster PNGs are needed for older iOS/Android and tells you to generate them — never done. | `public/manifest.json`, `DEPLOY.md` | Install quality degrades on older devices. |
| 🔴 | `index.html:6` sets `maximum-scale=1.0, user-scalable=no` → **pinch-zoom is blocked**. WCAG 1.4.4 failure. | `index.html:6` | Accessibility defect. |
| 🔵 | `"orientation": "portrait-primary"` forced in the manifest. | `public/manifest.json` | Landscape unusable on install. |
| ✅ | `InstallPromptBanner` is clean; iOS Safari detection, dismiss key with legacy fallback, 3s delay. | `InstallPromptBanner.tsx` | Good. |

---

## 19. Dead Code, Assets & Build Config

| | Item | Where |
|---|---|---|
| 🔵 | `src/assets/hero.png` (13 KB) — **never imported** | verified by grep across `src/`, `index.html`, `sw.js`, `manifest.json` |
| 🔵 | `src/assets/react.svg` (4 KB) — Vite template leftover, never imported | same |
| 🔵 | `src/assets/vite.svg` (8.7 KB) — Vite template leftover, never imported | same |
| 🔵 | `public/icons.svg` — never referenced | same |
| 🔵 | `supabase/.temp/` is not in `.gitignore`, which is why it shows as untracked in `git status` | `.gitignore` |
| 🔵 | `VIEW_TO_PATH` has no `'trending'` entry, yet **two** components test `currentView !== 'trending'` | `router.ts`, `Sidebar.tsx:62`, `MobileFeaturesDrawer.tsx:144` |
| 🟠 | `src/types/supabase.ts` **does not exist** — `DEPLOY.md` step 4 (`npm run db:types`) was never run, so all Supabase row reads remain `any`-typed | `DEPLOY.md:60-66`, `package.json:18` |
| 🟠 | `npm run db:push` / `fn:deploy` reference a Supabase CLI not in `devDependencies` | `package.json` |
| 🔵 | `.oxlintrc.json` enables only 2 rules. `react-hooks/exhaustive-deps` is off — it would have flagged the entire stale-prop class (§21) | `.oxlintrc.json` |
| 🟠 | `resetDatabase()` and `resetAllData()` are near-duplicates with different scopes | `challengeService.ts` |
| 🟠 | `deleteAccount()` misses preference-profile, interaction-event, and draft keys that `resetDatabase` clears | `challengeService.ts` |
| 🟠 | `analyticsService.trackEvent` re-serializes the whole 150-event array on every event (acknowledged `A80`) | `analyticsService.ts` |
| 🟠 | `qualityScoreService`: the comment says `accepted/(accepted+dumped)` but the code adds `+1`; `verificationPassRate` / `shareRate` / `remixRate` are **invented constants carrying ~30% of the composite score** (`B23`/`B24`) | `qualityScoreService.ts` | Ranking is 30% driven by made-up numbers |

### Documentation drift

| | Item |
|---|---|
| 🟠 | `DEPLOY.md:32-38` lists **three** migrations. There are **four** — `20260918_drop_duels.sql` is omitted. |
| 🟠 | `DEPLOY.md` still describes creating `duels` / `duel_votes` and a `cast_duel_vote` RPC that were subsequently dropped. |
| 🟠 | `DEPLOY.md:99` claims *"Migrations are additive (no destructive drops)"* — `20260918_drop_duels.sql` **drops tables**. The rollback section is incorrect. |
| 🟠 | `DEPLOY.md:95` says confidence is "capped at 90" but omits the **60-point floor** for any reachable link (`verify-proof/index.ts:144-146`). |
| 🟠 | `DEPLOY.md:81` says to confirm `xp = 0` "(NOT creator_score 85)" — an artifact of a previous version that seeded a fake score. The client now seeds **80** (§8.1). |

---

## 20. Backend Security

### 20.1 🔴 CRITICAL — unrestricted `profiles` UPDATE = privilege escalation

`supabase/migrations/20260907_init.sql:139-141`:

```sql
create policy "profiles: own update" on public.profiles
  for update using (auth.uid() = id);
```

No `WITH CHECK`, no column restriction. **And cloud mode is live** (§0.1). Any authenticated user can `PATCH` their own `xp`, `level`, `role`, and `creator_credits`. If `role` gates anything, this is full self-escalation to admin.

This makes the carefully-built server-authoritative XP design (`proof_verifications` has no client write policy; `award_completion` is the designated path) decorative.

### 20.2 🔴 HIGH — `SECURITY DEFINER` without pinned `search_path`

`award_completion` (`20260917_award_xp.sql`) and `handle_new_user` (`20260907_init.sql`) are `SECURITY DEFINER` with no `SET search_path`. Add `SET search_path = public, pg_temp` to both.

### 20.3 🟠 MEDIUM — `verify-proof` is an unthrottled outbound fetcher

| | Issue |
|---|---|
| CORS `'*'` | Any origin can call it |
| No rate limit | Every authenticated user can use your Edge Function as a fetch proxy / request amplifier at your cost |
| `redirect: 'follow'` with **no re-validation of the final host** | Platform detection runs on the *original* hostname only; a redirect to a non-allowlisted host is followed |
| `reachable = res.ok \|\| res.status === 403` | For non-oEmbed platforms, **any 403 counts as reachable** — a bot-block page and a deleted post are indistinguishable |
| Confidence **floored at 60** for any reachable link | A generic 403 scores 60 and is recorded `'verified'` |
| Never checks the user accepted the challenge | A user can submit a proof for a challenge they never took |

The 90-point **cap** is honest and documented. The 60-point **floor** is not, and is not documented.

---

## 21. Cross-Cutting: The Stale-Prop Class

Because nothing subscribes to services, these components snapshot a value at mount and never re-sync. One lint rule would have caught all of them:

| Component | Snapshot |
|---|---|
| `ProofCard.tsx:22-23` | `useState(proof.hasFired)` / `useState(proof.fireCount)` |
| `CreatorStatsCard.tsx:19` | `useState(challenge.status === 'paused')` |
| `ChallengeCommentsSection` | `useState(comments)` with no effect on `targetId` |
| `DailyQuestsCard.tsx:17` | `useState(() => leaderboardService.getDailyQuests())` |
| `Header.tsx:42` | `getUnreadNotificationCount()` read at render |
| `MobileFeaturesDrawer.tsx:67` | same |
| `OrbitPulseTicker.tsx:18` | `useMemo(..., [])` — never updates at all |

✅ `PersonaSelectorModal.tsx:33-40` is the correct pattern — it re-syncs `selectedPersona` in an `isOpen` effect. Worth copying.

---

## 22. Test Coverage — what is and isn't protected

**13 test files, all service/util layer. Zero component or view tests.**

✅ **Well covered** (and several are characterisation tests that deliberately lock in *known-buggy* behaviour so a future fix fails loudly instead of silently — a mature instinct):
`storage` · `verificationService` (host spoofing, duplicate detection, honest scoring, no fabricated hashtags) · `cloudAuthService` (error sanitization, avatar scheme allowlist) · `router` (legacy links, cold transient views) · `aiSuggestionService` (determinism, no fabricated viral score) · `challengeRankingEngine` (determinism, no duplicate emission) · `gamificationService` · `shareService` · `commentService` · `leaderboardService` (quest idempotency) · `challengeService.migration` (corrupt-record recovery)

🔴 **Not covered — precisely where the bugs are:**
- Any component that renders a claim from this register. A single test asserting *"`VERIFIED` is absent when `isVerified === false`"* would have caught the most visible defect in the app.
- `acceptChallenge` / `completeChallenge` idempotency (§7).
- `challengeService` XP arithmetic end-to-end.
- `profiles` RLS (§20.1) — no SQL-level test asserts a user cannot update their own `xp`.
- `verify-proof` — no Deno tests, despite `supabase/functions/deno.json` existing.
- `TrendChart` with `data.length === 1` (§8.2).
- `leaderboardService.getLeaderboard` timeframe behaviour (§11).

---

## 23. Suggested Order of Attack

**Do first (unsafe today, credentials are live):**
1. §20.1 — `profiles` UPDATE RLS policy. ~10 lines.
2. §20.2 — pin `search_path` on both `SECURITY DEFINER` functions.
3. §6 — `VerificationView:119-124` cloud fallthrough granting local XP.
4. §2 — the under-13 age coercion.
5. §7 — duplicate guards on `acceptChallenge` / `completeChallenge`.

**Then (highest-credibility damage):**
6. §6 — `ProofCard:131` must consult `proof.isVerified`. Fix the three-way `confidenceScore` scale.
7. §8.1 — the Trust Score that cannot go below 80.
8. Delete the developer tooling: §10's three simulate buttons/toggles, §1's dev-name placeholders.
9. Remove the fabricated statistics: §8.2 (45/35/20, 38%), §11 (`▲ +2 spots`), §9 (`99.9%`, `100% Policy-Safe`).

**Then (structural — this is the big one):**
10. §0.2 — decide whether the client should read `challenges`/`proofs`/`profiles` from Supabase. Until it does, the leaderboard, showcase, and comments are single-player and every "live" indicator in the app is false by construction. Most of §10, §11, §12, and §17 collapse into this one decision.

**Then (cheap, high signal):**
11. §21 — enable `react-hooks/exhaustive-deps` and fix the seven stale-prop components.
12. §19 — delete the four unreferenced assets, add `supabase/.temp/` to `.gitignore`, correct `DEPLOY.md`.
13. §18 — fix the viewport meta.
14. §22 — add render tests for the §6/§11 claims.

---

## 24. What Is Actually Solid (so you don't touch it)

Stated plainly, because everything above is critical:

- **`rankingEngine/`** — 8-stage pipeline, 70/20/10 bucketing, diversity cooldown, deterministic (`A43`), tested.
- **`storage.ts` + migration tests** — validated reads, warn-and-fall-back on corrupt JSON, real legacy-key recovery.
- **`analyzeSocialUrl`** — correctly rejects `instagram.com.attacker.tld` and `evil.tld/?ref=instagram.com`; duplicate detection is case/query/`www.`/trailing-slash insensitive. Tested.
- **`safeAuthError` / `safeAvatarUrl`** — no user enumeration, `javascript:`/`data:` rejected. Tested.
- **`router.ts`** — dependency-free, real paths, legacy links preserved, hard cases tested.
- **`platformStatsService`** — the correct abstraction already exists and is documented as the single source of truth for displayed numbers. The fastest path to fixing most of this register is routing every displayed number through it.
- **`verify-proof`** — authenticates the caller, does a real server-side fetch, and its own header states it does *not* prove post content. The 90-point cap is honest.
- **`ConfidenceBreakdownCard`** — "Self-Attested Confidence Estimate" / "Demo mode — links are not fetched or inspected".
- **`a11y.ts` + `animations.css`** — focus-visible handling, `activateOnKey` used consistently, real `prefers-reduced-motion` block.
- **`personaAvatars.ts`** — static SVGs moved out of the bundle (Phase 10), documented.
- **`PasswordPolicy`: `claimQuestReward` idempotency, per-user comment likes, `shareService` counts** — all correct and tested.

Your commenting convention — the numbered register (`A7`, `H9`, `D15`, `B23`, `A101`…) tracing each fix — is unusually disciplined work and made this audit tractable.
