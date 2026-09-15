-- ==============================================================================
-- PHASE 5b: PROGRESSION COLUMNS + SERVER-AUTHORITATIVE XP
-- Additive migration. Safe to run repeatedly (IF NOT EXISTS / OR REPLACE).
-- Depends on 20260907_init.sql (profiles, challenges, user_challenges, proofs).
-- ==============================================================================

-- 1. Progression columns on profiles ------------------------------------------
-- These back the client User fields that were previously hardcoded in the auth
-- mapper (creatorScore/creatorCredits/counts). New users start at zero — NOT at
-- Gold tier. XP/level/streak already exist from the init migration.
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS creator_credits            INTEGER NOT NULL DEFAULT 0 CHECK (creator_credits >= 0),
  ADD COLUMN IF NOT EXISTS creator_score              INTEGER NOT NULL DEFAULT 0 CHECK (creator_score >= 0),
  ADD COLUMN IF NOT EXISTS creator_unlocked           BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS completed_challenges_count INTEGER NOT NULL DEFAULT 0 CHECK (completed_challenges_count >= 0),
  ADD COLUMN IF NOT EXISTS created_challenges_count   INTEGER NOT NULL DEFAULT 0 CHECK (created_challenges_count >= 0),
  ADD COLUMN IF NOT EXISTS total_participants_sum     INTEGER NOT NULL DEFAULT 0 CHECK (total_participants_sum >= 0),
  ADD COLUMN IF NOT EXISTS last_completed_date        DATE;

-- 2. Reconcile challenges with the client Challenge type (C11) -----------------
-- The init migration already covers most fields. Add the ones the client uses
-- but the schema lacked, so cloud challenges round-trip without invented data.
ALTER TABLE public.challenges
  ADD COLUMN IF NOT EXISTS content_type   TEXT NOT NULL DEFAULT 'post',
  ADD COLUMN IF NOT EXISTS instructions   JSONB NOT NULL DEFAULT '[]'::JSONB,
  ADD COLUMN IF NOT EXISTS is_ai_generated BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS is_trending    BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS featured       BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS dumped_count   INTEGER NOT NULL DEFAULT 0 CHECK (dumped_count >= 0),
  ADD COLUMN IF NOT EXISTS creator_name   TEXT,
  ADD COLUMN IF NOT EXISTS creator_handle TEXT,
  ADD COLUMN IF NOT EXISTS creator_avatar TEXT;

-- 3. Verified-proof audit table ------------------------------------------------
-- Records each server-side verification decision (from the Edge Function), so a
-- completion cannot be claimed without a corresponding verified row. This is the
-- anti-cheat backbone: XP is only awarded off a verification the server made.
CREATE TABLE IF NOT EXISTS public.proof_verifications (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  challenge_id TEXT REFERENCES public.challenges(id) ON DELETE CASCADE NOT NULL,
  submitted_url TEXT NOT NULL,
  platform TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('verified', 'failed')),
  confidence_score INTEGER NOT NULL DEFAULT 0 CHECK (confidence_score BETWEEN 0 AND 100),
  detail TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  -- One verified row per (user, challenge, url): prevents replaying the same
  -- proof for repeated XP.
  UNIQUE (user_id, challenge_id, submitted_url)
);

ALTER TABLE public.proof_verifications ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view their own verifications" ON public.proof_verifications;
CREATE POLICY "Users can view their own verifications"
  ON public.proof_verifications FOR SELECT USING (auth.uid() = user_id);

-- No client INSERT/UPDATE policy: only the Edge Function (service role, which
-- bypasses RLS) writes verification rows. The client can never self-verify.

-- ==============================================================================
-- END 20260916_progression.sql
-- ==============================================================================
