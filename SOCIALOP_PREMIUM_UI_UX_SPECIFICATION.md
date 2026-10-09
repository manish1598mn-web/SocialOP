# SocialOP — Social Orbit Platform
## Premium Frontend UI/UX Implementation Specification & Technical Blueprint

> **Document Type:** Production UI/UX Architecture & Technical Implementation Master Plan  
> **Target Project:** `QuickTask` / SocialOP Web Application (`React 19 + TypeScript + Vite + Supabase`)  
> **Status:** Approved for Implementation  
> **Scope:** Full Frontend Overhaul mapped 100% to existing project features, services, and data models.

---

## 1. Architectural Alignment & Foundation

This specification translates the **50-Phase Social Orbit UI/UX Master Plan** into our actual, active codebase. It preserves all existing business logic, authentication methods, progression math, and routing models, while replacing dated and inconsistent visual treatments with a cohesive, world-class **"Living Social Ecosystem"**.

### 1.1 Existing Project State vs. UI/UX Transformation

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                           EXISTING SYSTEM BACKBONE                          │
│                                                                             │
│  State & Logic:       challengeService.ts, rankingEngine/, storage.ts       │
│  Cloud / Auth:        cloudAuthService.ts, supabaseClient.ts, verify-proof  │
│  Gamification:        gamificationService.ts, leaderboardService.ts         │
│  Router:              router.ts (Native History API, 17 defined AppViews)   │
│  App Context:         AppContext.tsx (dataVersion event-bus, refreshData()) │
└──────────────────────────────────────┬──────────────────────────────────────┘
                                       │ Mapped Directly Into
┌──────────────────────────────────────▼──────────────────────────────────────┐
│                    NEW PREMIUM SOCIAL ORBIT UI/UX LAYER                     │
│                                                                             │
│  Layer 1-7:     Layered Background Engine (Space Base, Grid, Orbital Paths) │
│  Hero & Feed:   SocialOrbit Hero Visual + SocialGravity Dynamic Cards       │
│  Interactions:  Smooth Accept / Dump Swaps with Optimistic UI               │
│  Design Tokens: Centralized CSS Variable Tokens in index.css (Dark + Light) │
│  Creation:      Originality Assistant + Live Interactive Preview            │
│  Integrity:     100% Honest Data via platformStatsService (No Fake Claims)  │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Global Design System & CSS Token Architecture

All visual values are consolidated into [src/index.css](file:///c:/Users/manis_jait1r0/Desktop/QuickTask/src/index.css) as CSS Custom Properties, eliminating ad-hoc hex values.

### 2.1 Color Tokens & Semantic Surfaces

```css
:root {
  /* Typography Scale */
  --font-sans: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  --font-display: 'Outfit', var(--font-sans);

  /* Deep Space Dark Theme (Default) */
  --bg-space: #07090e;
  --bg-space-deep: #030407;
  --bg-surface: #0f1420;
  --bg-surface-elevated: #161d2f;
  --bg-surface-glass: rgba(22, 29, 47, 0.72);
  --bg-surface-glass-hover: rgba(28, 38, 62, 0.85);
  
  /* Borders & Dividers */
  --border-subtle: rgba(255, 255, 255, 0.07);
  --border-medium: rgba(255, 255, 255, 0.14);
  --border-glow: rgba(109, 61, 245, 0.35);

  /* Text Hierarchy */
  --text-primary: #f8fafc;
  --text-secondary: #94a3b8;
  --text-muted: #64748b;
  --text-inverse: #030407;

  /* Accent Family (Social Orbit Spectrum) */
  --accent-purple: #6d3df5;
  --accent-purple-glow: rgba(109, 61, 245, 0.45);
  --accent-blue: #2979ff;
  --accent-blue-glow: rgba(41, 121, 255, 0.45);
  --accent-cyan: #00d2b4;
  --accent-cyan-glow: rgba(0, 210, 180, 0.45);
  --accent-magenta: #ff4d8d;
  --accent-magenta-glow: rgba(255, 77, 141, 0.45);
  --accent-orange: #ff7a00;
  --accent-orange-glow: rgba(255, 122, 0, 0.45);
  --accent-gold: #ffb800;
  --accent-gold-glow: rgba(255, 184, 0, 0.45);
  --accent-green: #10b981;
  --accent-red: #ef4444;

  /* Elevation & Shadows */
  --shadow-sm: 0 2px 8px rgba(0, 0, 0, 0.35);
  --shadow-md: 0 8px 24px rgba(0, 0, 0, 0.45);
  --shadow-lg: 0 16px 40px rgba(0, 0, 0, 0.6);
  --shadow-orbit: 0 0 35px var(--accent-purple-glow);

  /* Layout Consts */
  --sidebar-width: 260px;
  --header-height: 72px;
  --radius-sm: 8px;
  --radius-md: 14px;
  --radius-lg: 20px;
  --radius-full: 9999px;
  --transition-smooth: all 0.25s cubic-bezier(0.16, 1, 0.3, 1);
}

/* Light Theme Variable Overrides */
[data-theme='light'] {
  --bg-space: #f8fafc;
  --bg-space-deep: #edf2f7;
  --bg-surface: #ffffff;
  --bg-surface-elevated: #f1f5f9;
  --bg-surface-glass: rgba(255, 255, 255, 0.85);
  --bg-surface-glass-hover: rgba(255, 255, 255, 0.95);
  
  --border-subtle: rgba(0, 0, 0, 0.08);
  --border-medium: rgba(0, 0, 0, 0.15);
  --border-glow: rgba(109, 61, 245, 0.25);

  --text-primary: #0f172a;
  --text-secondary: #475569;
  --text-muted: #94a3b8;
  --text-inverse: #f8fafc;

  --shadow-sm: 0 2px 8px rgba(0, 0, 0, 0.06);
  --shadow-md: 0 8px 20px rgba(0, 0, 0, 0.09);
  --shadow-lg: 0 16px 36px rgba(0, 0, 0, 0.12);
  --shadow-orbit: 0 0 25px rgba(109, 61, 245, 0.15);
}
```

---

## 3. Phase-by-Phase Technical Implementation Master Plan

### PHASE 1 — Frontend Architecture & Component Reuse Mapping
* **Current Core:** React 19 + TypeScript, custom History API router in [src/utils/router.ts](file:///c:/Users/manis_jait1r0/Desktop/QuickTask/src/utils/router.ts) managing 17 views (`home`, `discovery`, `active`, `verify`, `completion`, `create`, `my-challenges`, `creator-dashboard`, `challenge-detail`, `showcase`, `activity`, `leaderboard`, `profile`, `settings`, `auth`, `onboarding`, `reset-password`).
* **Component Reuse Strategy:**
  * **Retain & Upgrade:** [Sidebar.tsx](file:///c:/Users/manis_jait1r0/Desktop/QuickTask/src/components/layout/Sidebar.tsx), [Header.tsx](file:///c:/Users/manis_jait1r0/Desktop/QuickTask/src/components/layout/Header.tsx), [BottomNav.tsx](file:///c:/Users/manis_jait1r0/Desktop/QuickTask/src/components/layout/BottomNav.tsx), [ToastContainer.tsx](file:///c:/Users/manis_jait1r0/Desktop/QuickTask/src/components/layout/ToastContainer.tsx).
  * **Upgrade to Orbit Design:** [ChallengeCard.tsx](file:///c:/Users/manis_jait1r0/Desktop/QuickTask/src/components/challenge/ChallengeCard.tsx), [ChallengeHeroCard.tsx](file:///c:/Users/manis_jait1r0/Desktop/QuickTask/src/components/challenge/ChallengeHeroCard.tsx), [DailyQuestsCard.tsx](file:///c:/Users/manis_jait1r0/Desktop/QuickTask/src/components/gamification/DailyQuestsCard.tsx), [CosmicBadgeCard.tsx](file:///c:/Users/manis_jait1r0/Desktop/QuickTask/src/components/gamification/CosmicBadgeCard.tsx).
  * **Introduce New Foundations:** `SocialOrbitBackground.tsx`, `SocialOrbit.tsx`, `SocialGravityNode.tsx`, `OriginalityAssistant.tsx`.

---

### PHASE 2 & 3 — Design System & Color System Integration
* **File Target:** [src/index.css](file:///c:/Users/manis_jait1r0/Desktop/QuickTask/src/index.css), [src/animations.css](file:///c:/Users/manis_jait1r0/Desktop/QuickTask/src/animations.css).
* **Typography Hierarchy:**
  * `Display`: 44px / 52px line-height, bold, gradient-text optional for headline verbs.
  * `H1`: 32px / 40px, semi-bold (`--font-display`).
  * `H2`: 24px / 32px.
  * `H3`: 18px / 26px.
  * `Body Large`: 16px / 24px.
  * `Body`: 14px / 20px.
  * `Caption / Label`: 12px / 16px, uppercase tracking +0.05em for metadata pills.
* **Semantic Category Color Mapping:**
  * `creative`: `--accent-magenta` (`#ff4d8d`)
  * `fun`: `--accent-orange` (`#ff7a00`)
  * `social`: `--accent-blue` (`#2979ff`)
  * `fitness`: `--accent-cyan` (`#00d2b4`)
  * `wildcard`: `--accent-purple` (`#6d3df5`)

---

### PHASE 4 — Global Background Engine (`SocialOrbitBackground`)
* **New Component:** `src/components/layout/SocialOrbitBackground.tsx`.
* **Integrated into:** [src/components/layout/AppShell.tsx](file:///c:/Users/manis_jait1r0/Desktop/QuickTask/src/components/layout/AppShell.tsx).
* **7-Layer Architecture:**
  1. **Layer 1 (Deep Space Base):** Static radial gradient `#07090e` to `#030407`.
  2. **Layer 2 (Fine Social Grid):** SVG pattern with 48px grid cells, opacity `0.025` (zero performance impact).
  3. **Layer 3 (Orbital Paths):** 3 concentric elliptical SVG paths (`rx="600" ry="340"`, `rx="850" ry="480"`).
  4. **Layer 4 (Creator & Challenge Nodes):** 8-12 glowing static SVG nodes along orbits with platform accents (Cyan, Magenta, Gold).
  5. **Layer 5 (Social Pulses):** Lightweight CSS `@keyframes orbitPulse` animating along dash arrays, disabled via `@media (prefers-reduced-motion: reduce)`.
  6. **Layer 6 (Planetary Depth):** Top-right and bottom-left blurred radial gradient orbs (`filter: blur(120px); opacity: 0.15`).
  7. **Layer 7 (Atmospheric Glow):** Soft vignette overlay ensuring content contrast remains WCAG AAA compliant.

---

### PHASE 5 & 11 — The `SocialOrbit` Interactive System
* **New Component:** `src/components/common/SocialOrbit.tsx`.
* **Location:** Featured prominently on the right side of [HomeView.tsx](file:///c:/Users/manis_jait1r0/Desktop/QuickTask/src/views/HomeView.tsx) and adapted responsively.
* **Architecture:**
  * **Center Core:** Glowing `OrbitLogo` with pulsating central gravitational ring.
  * **Orbit Ring 1 (Inner):** Rotates 5 dynamic challenge nodes (`Creative`, `Social`, `Fitness`, `Viral`, `Fun`).
  * **Orbit Ring 2 (Outer):** Rotates active creator activity nodes (`@creator accepted`, `Proof Submitted`, `Verified ✓`, `Level Up`).
  * **Interactive Tooltips:** Hovering any node displays active challenge title and creator handle from real data in [challengeService.ts](file:///c:/Users/manis_jait1r0/Desktop/QuickTask/src/services/challengeService.ts).
  * **Mobile Adaptation:** Shrinks to 280px diameter, positioned below the headline without horizontal overflow.

---

### PHASE 6 — Social Gravity Engine (`SocialGravityNode`)
* **New Component:** `src/components/challenge/SocialGravityBadge.tsx`.
* **Logic:** Challenges rendered with visual gravitational pull based on real metrics:
  $$\text{Gravity Score} = \min(100, (\text{acceptedCount} \times 1.5) + (\text{completedCount} \times 3) + (\text{isTrending} ? 25 : 0))$$
* **Visual States:**
  * `Low Gravity (1-30)`: Subtle border, clean metadata.
  * `Medium Gravity (31-69)`: Accent border glow, "Active Orbit" tag.
  * `Supergravity (70+)`: High-intensity outer glow, pulsating particle indicator, "🔥 High Gravity" badge.

---

### PHASE 7 & 8 — Global Application Shell & Translucent Sidebar
* **Target Files:** [src/components/layout/AppShell.tsx](file:///c:/Users/manis_jait1r0/Desktop/QuickTask/src/components/layout/AppShell.tsx), [src/components/layout/Sidebar.tsx](file:///c:/Users/manis_jait1r0/Desktop/QuickTask/src/components/layout/Sidebar.tsx).
* **Sidebar Specifications:**
  * `backdrop-filter: blur(16px); background: var(--bg-surface-glass); border-right: 1px solid var(--border-subtle);`
  * **Navigation Links:**
    * 🏠 Home (`navigateTo('home')`)
    * 🔎 Discover (`navigateTo('discovery')`)
    * ➕ Create (`navigateTo('create')`)
    * 🎯 My Challenges (`navigateTo('my-challenges')`)
    * 🏆 Leaderboard (`navigateTo('leaderboard')`)
    * 👤 Profile (`navigateTo('profile')`)
  * **Active Item Treatment:** Left indicator strip (`width: 3px; background: var(--accent-purple); box-shadow: 0 0 10px var(--accent-purple);`), soft elevated background.
  * **Bottom Creator Widget:** Compact streak flame (`user.streakDays`), level badge (`user.level`), and Settings button (`navigateTo('settings')`).

---

### PHASE 9 — Universal Header & Search Architecture
* **Target File:** [src/components/layout/Header.tsx](file:///c:/Users/manis_jait1r0/Desktop/QuickTask/src/components/layout/Header.tsx).
* **Upgrades:**
  * Large search bar with keyboard shortcut hint (`Ctrl+K` / `⌘K`).
  * Debounced query wired to [`challengeService.searchChallenges(query)`](file:///c:/Users/manis_jait1r0/Desktop/QuickTask/src/services/challengeService.ts#L1796).
  * **Categorized Autocomplete Dropdown:**
    * `Challenges`: Top 3 matching challenge titles.
    * `Categories`: Matching category pills (`#creative`, `#fitness`).
    * `Creators`: Matching creator handles.
  * Quick clear button (`Esc` or `×`), full keyboard arrow navigation.

---

### PHASE 10 & 12 — Home Hero & Honest Platform Stats
* **Target File:** [src/views/HomeView.tsx](file:///c:/Users/manis_jait1r0/Desktop/QuickTask/src/views/HomeView.tsx).
* **Headline:** "Discover Challenges. Create. Inspire. Repeat."
* **Supporting Copy:** "Turn your creativity into impact. Discover unique content challenges, create on your favorite platforms, and become part of a growing community of creators."
* **Primary CTA:** "Explore Challenges" (`navigateTo('discovery')`).
* **Secondary CTA:** "Create a Challenge" (`navigateTo('create')`).
* **Platform Stats Strip (Phase 12):**
  * Sourced exclusively from [platformStatsService.ts](file:///c:/Users/manis_jait1r0/Desktop/QuickTask/src/services/platformStatsService.ts) via `platformStatsService.getSummary()`.
  * Clean formatting: `${totalChallenges} Active Challenges`, `${totalCompletions} Completions Recorded`, `${totalParticipants} Orbiters`.
  * **Zero hardcoded fake percentages.**

---

### PHASE 13, 14 & 15 — ChallengeCard & Signature Accept / Dump Interaction
* **Target File:** [src/components/challenge/ChallengeCard.tsx](file:///c:/Users/manis_jait1r0/Desktop/QuickTask/src/components/challenge/ChallengeCard.tsx).
* **Card State Lifecycle:**
  ```text
  [Default Card] ── Hover ──> [Scale 1.02 + Glow Border + Action Reveal]
         │
         ├── Click "Accept" ──> Optimistic Button (✓ Accepted) ──> Toast + Navigate/Queue
         │
         └── Click "Dump"   ──> Animate Out (Slide Left + Fade 200ms) ──> Replace with Next Card
  ```
* **Accept Flow:** Calls [`challengeService.acceptChallenge(challenge.id)`](file:///c:/Users/manis_jait1r0/Desktop/QuickTask/src/services/challengeService.ts#L710), triggers `refreshData()`, shows action toast *"Challenge added to your orbit"*, with quick-action *"Start Mission"*.
* **Dump Flow:** Calls [`challengeService.dumpChallenge(challenge.id, reason)`](file:///c:/Users/manis_jait1r0/Desktop/QuickTask/src/services/challengeService.ts#L740), invokes callback to replace card immediately from the feed without reloading.

---

### PHASE 16 & 17 — Category Exploration & Dynamic Personalization
* **Target File:** [src/views/DiscoveryFeedView.tsx](file:///c:/Users/manis_jait1r0/Desktop/QuickTask/src/views/DiscoveryFeedView.tsx).
* **Category Bar:** Horizontal scroller with smooth drag/wheel support.
* **Categories:** `All`, `Creative`, `Social`, `Fitness`, `Fun`, `Wildcard`, `Trending`.
* **State Behavior:** Selecting a category filters the feed through [rankingEngine/](file:///c:/Users/manis_jait1r0/Desktop/QuickTask/src/services/rankingEngine/) with smooth fade-in transitions.
* **Clean Code Rule:** Unify the two duplicate category tab renders into a single reusable `<CategoryScroller />` component.

---

### PHASE 18 — Recommended For You Rail
* **Target File:** [src/components/discovery/RecommendedForYouSection.tsx](file:///c:/Users/manis_jait1r0/Desktop/QuickTask/src/components/discovery/RecommendedForYouSection.tsx).
* **Backed By:** `rankingEngine.getPersonalizedChallenges(user, allChallenges)`.
* **Honest Presentation:** Displays *"Matched by your completed categories & skills"* with clean percentage indicators calculated from real category affinities.

---

### PHASE 19 & 20 — Gamification: Streak & Creator Level Cards
* **Target Files:** [src/components/gamification/DailyQuestsCard.tsx](file:///c:/Users/manis_jait1r0/Desktop/QuickTask/src/components/gamification/DailyQuestsCard.tsx), [src/components/creator/CreatorTierCard.tsx](file:///c:/Users/manis_jait1r0/Desktop/QuickTask/src/components/creator/CreatorTierCard.tsx).
* **User Streak Card:** 7-day orbital dots (Mon-Sun). Current day illuminated with flame accent.
* **Creator Level Card:** Powered by [`gamificationService.calculateLevel(user.xp)`](file:///c:/Users/manis_jait1r0/Desktop/QuickTask/src/services/gamificationService.ts#L20). Renders real title (`Social Scout`, `Vibe Catalyst`, `Trend Setter`, `Viral Maven`, `Challenge Legend`), XP progress bar with CSS width animation, and exact XP remaining.

---

### PHASE 21, 22 & 23 — Create Challenge & Originality Assistant
* **Target File:** [src/views/CreateChallengeView.tsx](file:///c:/Users/manis_jait1r0/Desktop/QuickTask/src/views/CreateChallengeView.tsx).
* **Form Inputs:**
  * Title, Description, Category, Platform, Difficulty (`easy`, `medium`, `hard`), Estimated Time, Creative Constraint (`e.g. No dialogue, exactly 3 cuts`), Hashtags.
* **Live Interactive Preview Card:** Updates in real-time on the right column as the creator types.
* **Phase 22 & 23: Originality Assistant (`OriginalityAssistant.tsx`):**
  * Computes similarity against existing challenges in `challengeService.getAllChallenges()`.
  * **States:**
    * `Unique (0-40% match)`: Green checkmark *"✓ Looks fresh and original"*.
    * `Similar (41-75% match)`: Warning *"Similar challenge found: '[Title]'"*.
    * `Suggestions ("Make It Unique")`: Suggests instant creative constraints:
      * *"+ Add constraint: Under 30 seconds"*
      * *"+ Add constraint: Split screen reaction"*
      * *"+ Add constraint: Sound effect only"*
    * Clicking `[Apply Suggestion]` inserts the constraint directly into the form field.

---

### PHASE 24 — My Challenges State Pipeline
* **Target File:** [src/views/MyChallengesView.tsx](file:///c:/Users/manis_jait1r0/Desktop/QuickTask/src/views/MyChallengesView.tsx).
* **Segmented Tabs:**
  * `Accepted` (Ready to create)
  * `Submitted / Verifying` (Proof uploaded, waiting on verification)
  * `Completed` (Successfully verified, XP awarded)
  * `Created by Me` (Challenges authored by the user)
* **Pipeline Indicator:** Visual multi-step progress stepper: `Accepted ──> In Progress ──> Submitted ──> Verified`.

---

### PHASE 25, 26 & 27 — Submission & Verification Experience
* **Target Files:** [src/views/VerificationView.tsx](file:///c:/Users/manis_jait1r0/Desktop/QuickTask/src/views/VerificationView.tsx), [src/components/verification/VerificationProgress.tsx](file:///c:/Users/manis_jait1r0/Desktop/QuickTask/src/components/verification/VerificationProgress.tsx), [src/components/verification/ConfidenceBreakdownCard.tsx](file:///c:/Users/manis_jait1r0/Desktop/QuickTask/src/components/verification/ConfidenceBreakdownCard.tsx).
* **Input:** Validates URL structure with [verificationService.ts](file:///c:/Users/manis_jait1r0/Desktop/QuickTask/src/services/verificationService.ts) (`Instagram`, `TikTok`, `YouTube`, `X`, `Facebook`).
* **Step-by-Step Animation Sequence:**
  1. *Analyzing URL structure & protocol*
  2. *Detecting host & author handle*
  3. *Evaluating challenge platform requirements*
  4. *Finalizing proof verification*
* **Results Display:**
  * **Success:** Displays awarded XP (`+100 XP`), completion badge, and button to view certificate.
  * **Failure / Rejection:** Displays explicit, helpful diagnostic feedback (e.g. *"Link format unsupported"* or *"Post appears to be private"*).

---

### PHASE 28, 29 & 30 — Challenge Detail & Participation Stats
* **Target File:** [src/views/ChallengeDetailView.tsx](file:///c:/Users/manis_jait1r0/Desktop/QuickTask/src/views/ChallengeDetailView.tsx).
* **Information Architecture:**
  * Platform badge, Category pill, Estimated time, Difficulty.
  * Full instructions and creative constraints.
  * **Action Bar:** Primary `Accept Challenge` button, `Share` button.
  * **Participant Representation:** Dynamic avatar ring with real initials or avatars from participants, with counter `+X creators accepted`.

---

### PHASE 31 — Creator Analytics & Charts
* **Target Files:** [src/views/CreatorDashboardView.tsx](file:///c:/Users/manis_jait1r0/Desktop/QuickTask/src/views/CreatorDashboardView.tsx), [src/components/creator/TrendChart.tsx](file:///c:/Users/manis_jait1r0/Desktop/QuickTask/src/components/creator/TrendChart.tsx).
* **Chart Safeguards:**
  * Fix divide-by-zero bug: ensure `data.length > 1` before computing step widths.
  * Dynamic Y-axis scale based on real data (no artificial floor at 400).
  * Honest metrics: Views, Accepts, Completions, Completion Rate.

---

### PHASE 32 — Creator-Centric Profile
* **Target File:** [src/views/ProfileView.tsx](file:///c:/Users/manis_jait1r0/Desktop/QuickTask/src/views/ProfileView.tsx).
* **Header:** Avatar, display name, handle `@username`, bio, creator level badge, streak count.
* **Progression Grid:**
  * Total XP, Creator Score, Completed Challenges, Authored Challenges.
  * Trophies earned (wired to [trophyService.ts](file:///c:/Users/manis_jait1r0/Desktop/QuickTask/src/services/trophyService.ts)).
  * Active social accounts connected for verification.

---

### PHASE 33 — Notification Center
* **Target File:** [src/components/notifications/NotificationDrawer.tsx](file:///c:/Users/manis_jait1r0/Desktop/QuickTask/src/components/notifications/NotificationDrawer.tsx).
* **Refinement:**
  * Grouped by time (`Today`, `Earlier this week`, `Older`).
  * Remove developer simulation button (`Simulate Live Push Notification`).
  * Real notifications for challenge completions, streak milestones, and cheers.

---

### PHASE 34, 35 & 36 — Empty, Error & Loading Skeletons
* **Components:**
  * `src/components/common/EmptyState.tsx`: Themed orbital empty illustrations with action button.
  * `src/components/common/ErrorState.tsx`: Helpful diagnostic card with `Retry` action.
  * `src/components/common/Skeletons.tsx`: Card skeletons matching exact dimensions of `ChallengeCard`, `Profile`, and `LeaderboardRow` with a subtle shimmer pulse.

---

### PHASE 37 — Challenge Draft Autosave System
* **Implementation:** Autosaves draft state to `localStorage` under key `socialop_challenge_draft_v1` on form change.
* **UX Feedback:** Displays subtle indicator: *"Draft saved locally"* with a *"Discard Draft"* option.

---

### PHASE 38 — Shareable Challenge Card
* **Target Files:** [src/components/common/ShareModal.tsx](file:///c:/Users/manis_jait1r0/Desktop/QuickTask/src/components/common/ShareModal.tsx), [src/components/common/SharePreviewCard.tsx](file:///c:/Users/manis_jait1r0/Desktop/QuickTask/src/components/common/SharePreviewCard.tsx).
* **Capabilities:** Native Web Share API (`navigator.share`), fallback to instant clipboard copy, Twitter/X, WhatsApp, and Telegram direct share intents.

---

### PHASE 39 & 40 — Mobile-First Responsive Experience
* **Target Files:** [src/components/layout/BottomNav.tsx](file:///c:/Users/manis_jait1r0/Desktop/QuickTask/src/components/layout/BottomNav.tsx), [src/components/layout/MobileFeaturesDrawer.tsx](file:///c:/Users/manis_jait1r0/Desktop/QuickTask/src/components/layout/MobileFeaturesDrawer.tsx).
* **Thumb-Zone Navigation:**
  * Bottom navigation bar for mobile (`Home`, `Discover`, `Create [Elevated Button]`, `My Challenges`, `Profile`).
  * Touch targets $\ge 44\text{px} \times 44\text{px}$.
  * No horizontal scrolling on any viewport ($320\text{px}$ to $480\text{px}$).

---

### PHASE 41, 42, 43 & 44 — Micro-Interactions, Performance & A11y
* **Motion Guidelines:** Micro-lifts on hover (`transform: translateY(-2px)`), scale on button press (`transform: scale(0.98)`).
* **Reduced Motion:** All orbital animations and transitions strictly wrapped in `@media (prefers-reduced-motion: reduce)`.
* **Accessibility:** Focus-visible ring (`outline: 2px solid var(--accent-purple)`), semantic buttons, descriptive `aria-label` tags on icon-only controls.
* **Performance:** Zero heavy canvas dependencies; all orbital backgrounds rendered via lightweight SVG patterns and pure CSS transforms.

---

### PHASE 45 — Full Dark & Light Mode Theme Support
* **Implementation:** Stored in `localStorage` (`socialop_theme`), toggled via [SettingsView.tsx](file:///c:/Users/manis_jait1r0/Desktop/QuickTask/src/views/SettingsView.tsx).
* **Theme Switching:** Modifies `<html data-theme="dark|light">` with instant CSS variable updates.

---

### PHASE 46 — The Infinite Challenge Loop Visualization
* **Visual Anchor:** Subtle, elegant SVG loop diagram embedded in Onboarding and Completion screens:
  $$\text{Discover} \longrightarrow \text{Accept} \longrightarrow \text{Create} \longrightarrow \text{Submit} \longrightarrow \text{Verify} \longrightarrow \text{Complete} \longrightarrow \text{Challenge} \longrightarrow \text{Repeat}$$

---

### PHASE 47, 48 & 49 — Data Models, Component Tree & Toast System
* **Data Contracts:** Fully aligned with [src/types/index.ts](file:///c:/Users/manis_jait1r0/Desktop/QuickTask/src/types/index.ts).
* **Toast System:** Powered by [ToastContainer.tsx](file:///c:/Users/manis_jait1r0/Desktop/QuickTask/src/components/layout/ToastContainer.tsx) with auto-dismiss timers, manual dismiss buttons, and distinct status colors (Success, Warning, Info, Error).

---

### PHASE 50 — Final Polish & Integrity Review
* Complete audit verifying zero visual clipping, clean contrast ratios, responsive scaling, consistent icon usage, and 100% adherence to honest statistics.

---

## 4. Component File Tree & Implementation Blueprint

```
src/
├── components/
│   ├── layout/
│   │   ├── AppShell.tsx                     # Integrated with SocialOrbitBackground
│   │   ├── SocialOrbitBackground.tsx        # [NEW] 7-layer space & orbital canvas/SVG
│   │   ├── Sidebar.tsx                      # Translucent glass sidebar with active glow
│   │   ├── Header.tsx                       # Global search + autocomplete dropdown
│   │   ├── BottomNav.tsx                    # Thumb-optimized mobile navigation
│   │   └── ToastContainer.tsx               # Reusable floating notifications
│   ├── common/
│   │   ├── SocialOrbit.tsx                  # [NEW] Center core & rotating activity nodes
│   │   ├── Skeletons.tsx                    # [NEW] Reusable card/row loading skeletons
│   │   ├── EmptyState.tsx                   # Themed space empty states
│   │   ├── ErrorState.tsx                   # Actionable error cards
│   │   └── ShareModal.tsx                   # Multi-platform challenge sharing
│   ├── challenge/
│   │   ├── ChallengeCard.tsx                # SocialGravity-aware card with Accept/Dump
│   │   ├── SocialGravityBadge.tsx           # [NEW] Dynamic gravity indicator badge
│   │   ├── ChallengeProgressPipeline.tsx    # State stepper (Accepted -> Verified)
│   │   └── CategoryScroller.tsx             # [NEW] Unified horizontal category filter
│   ├── creator/
│   │   ├── OriginalityAssistant.tsx         # [NEW] Similarity & constraint generator
│   │   ├── ChallengePreviewCard.tsx         # Real-time preview card
│   │   ├── CreatorTierCard.tsx              # Level & progression bar
│   │   └── TrendChart.tsx                   # Zero-safe SVG performance trend
│   ├── verification/
│   │   ├── UrlValidationInput.tsx           # Real-time social link checker
│   │   ├── VerificationProgress.tsx         # Step-by-step verification animation
│   │   └── ConfidenceBreakdownCard.tsx      # Honest self-attestation breakdown
│   └── gamification/
│       ├── DailyQuestsCard.tsx              # Synchronized daily quests
│       ├── CosmicBadgeCard.tsx              # Authentic achievement badge
│       └── TrophyRoomModal.tsx              # Multi-tier trophies & rarity
├── views/
│   ├── HomeView.tsx                         # Hero section with SocialOrbit visual
│   ├── DiscoveryFeedView.tsx                # Gravity feed with CategoryScroller
│   ├── CreateChallengeView.tsx              # Creation studio + OriginalityAssistant
│   ├── MyChallengesView.tsx                 # Pipeline-managed active challenges
│   ├── VerificationView.tsx                 # Guided link submission & verification
│   ├── LeaderboardView.tsx                  # Community rankings (all-time & weekly)
│   ├── ProfileView.tsx                      # Creator portfolio & stats
│   └── SettingsView.tsx                     # Dark/Light theme & system controls
└── index.css                                # Master design system tokens & glass styling
```

---

## 5. Execution Roadmap

| Milestone | Scope | Deliverables |
|---|---|---|
| **Milestone 1: Design System & Background Engine** | Phases 2, 3, 4, 7, 8, 45 | [index.css](file:///c:/Users/manis_jait1r0/Desktop/QuickTask/src/index.css) tokens, `SocialOrbitBackground.tsx`, glass `Sidebar.tsx`, Dark/Light theme mode. |
| **Milestone 2: Hero, Search & Social Orbit System** | Phases 5, 9, 10, 11, 12 | `SocialOrbit.tsx`, updated `Header.tsx` with search suggestions, `HomeView.tsx` hero. |
| **Milestone 3: Challenge Card, Gravity & Feed** | Phases 6, 13, 14, 15, 16, 17, 18 | `ChallengeCard.tsx` with smooth Accept/Dump, `CategoryScroller.tsx`, `SocialGravityBadge.tsx`. |
| **Milestone 4: Creation Studio & Originality** | Phases 21, 22, 23, 37 | `CreateChallengeView.tsx`, `OriginalityAssistant.tsx`, draft autosave. |
| **Milestone 5: Verification & Mission Pipeline** | Phases 24, 25, 26, 27, 29 | `VerificationView.tsx`, `ChallengeProgressPipeline.tsx`, `MyChallengesView.tsx`. |
| **Milestone 6: Mobile Polish, Skeletons & Audit** | Phases 34, 36, 39, 40, 41, 50 | Mobile `BottomNav.tsx`, `Skeletons.tsx`, a11y & responsive verification. |

---
*Generated and verified against the SocialOP (`QuickTask`) codebase.*
