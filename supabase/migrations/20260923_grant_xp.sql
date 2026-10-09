-- ==============================================================================
-- SERVER-AUTHORITATIVE XP LEDGER (H11)
--
-- 20260917_award_xp.sql states that XP "is mutated ONLY here, on the server".
-- That was true for completion XP but not for the rest of it: three grants were
-- local-only and never reached the database.
--
--   accept  +10   challengeService.acceptChallenge
--   quest   35-60 leaderboardService.claimQuestReward
--   trophy  100-1200  AppContext.completeChallenge
--
-- That gap was survivable while nothing read profiles.xp. It stops being
-- survivable now that two things are true at once:
--
--   - 20260922 revoked client UPDATE on profiles.xp, so the client can no longer
--     push those amounts even accidentally;
--   - the leaderboard ranks every user by profiles.xp.
--
-- Left alone, every user's rank would under-count by however many accepts,
-- quests and trophies they had earned. This file closes the gap by making the
-- server the only issuer of XP for all four reasons.
--
-- Design: one ledger table + one idempotent RPC. The client sends a REASON and a
-- REFERENCE, never an amount — the server owns every number. That is what makes
-- a generic grant endpoint safe to expose; a client-supplied amount would be a
-- straight escalation path.
--
-- Two further grants live here rather than in the client:
--
--   welcome   100    the "+100 Welcome XP" the signup screen has always promised,
--                    issued by a trigger on profiles INSERT (section 3) so it
--                    cannot be missed by any signup path;
--   bootstrap       the one-shot lift of pre-cloud localStorage XP, which is the
--                    only client-supplied number in this file and is fenced
--                    accordingly (section 4).
--
-- Additive and idempotent: safe to run repeatedly.
-- Depends on 20260917_award_xp.sql (level_for_xp) and 20260922 (the xp lockdown
-- that stops a user from simply PATCHing xp back to 0 to replay claim_local_xp).
-- ==============================================================================


-- 1. The ledger -----------------------------------------------------------------
-- One row per (user, reason, ref) forever. That uniqueness is the whole
-- idempotency story: a re-accept, a re-claimed quest or a re-evaluated trophy
-- collides and becomes a no-op instead of a second payout.

CREATE TABLE IF NOT EXISTS public.xp_grants (
  id         UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id    UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  reason     TEXT NOT NULL,
  ref        TEXT NOT NULL,
  amount     INTEGER NOT NULL CHECK (amount > 0),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (user_id, reason, ref)
);

CREATE INDEX IF NOT EXISTS xp_grants_user_idx ON public.xp_grants (user_id);

-- The reason whitelist is a NAMED constraint added separately so that adding a
-- reason later is a one-line change that actually applies to an existing table.
-- An inline CHECK would be frozen at whatever the table was first created with,
-- which is precisely how the 'welcome' and 'bootstrap' reasons would have been
-- silently rejected on any database that had already run an earlier revision.
ALTER TABLE public.xp_grants DROP CONSTRAINT IF EXISTS xp_grants_reason_check;
ALTER TABLE public.xp_grants ADD CONSTRAINT xp_grants_reason_check
  CHECK (reason IN ('accept', 'quest', 'trophy', 'welcome', 'bootstrap'));

ALTER TABLE public.xp_grants ENABLE ROW LEVEL SECURITY;

-- Users may audit their own grant history. No client INSERT/UPDATE policy: the
-- RPC below is the only writer, mirroring proof_verifications (20260916:59-60).
DROP POLICY IF EXISTS "Users can view their own xp grants" ON public.xp_grants;
CREATE POLICY "Users can view their own xp grants"
  ON public.xp_grants FOR SELECT USING (auth.uid() = user_id);


-- 2. grant_xp: the only way accept/quest/trophy/welcome XP is ever issued ---------
-- Amounts mirror the client's own tables so the displayed and persisted numbers
-- agree exactly:
--   accept  -> challengeService.acceptChallenge: 10 x streak multiplier
--   welcome -> the signup screen's "+100 Welcome XP"; challengeService.signup: 100
--   quest   -> INITIAL_QUESTS in leaderboardService.ts (60/45/35, flat)
--   trophy  -> INITIAL_TROPHIES in trophyService.ts (10 trophies, 100-1200, flat)
-- If any of those client constants change, this CASE must change with them.

CREATE OR REPLACE FUNCTION public.grant_xp(
  p_reason TEXT,
  p_ref    TEXT
)
RETURNS JSONB AS $$
DECLARE
  v_user_id  UUID := auth.uid();
  v_streak   INTEGER;
  v_amount   INTEGER;
  v_ref      TEXT;
  v_rows     INTEGER;
  v_new_xp   INTEGER;
  v_new_level INTEGER;
BEGIN
  IF v_user_id IS NULL THEN
    RETURN jsonb_build_object('success', false, 'message', 'Not authenticated');
  END IF;

  -- 'welcome' is issued by the profiles-INSERT trigger (section 3), not by the
  -- client. If a client nevertheless calls grant_xp('welcome', ...) it must not be
  -- able to pick a fresh ref and mint a second 100 XP, so the ref is forced to a
  -- constant here. Every other reason uses a naturally bounded ref (a challenge,
  -- quest or trophy id), so the client's value is safe to trust as a namespace.
  v_ref := CASE WHEN p_reason = 'welcome' THEN 'welcome' ELSE p_ref END;

  -- 'accept' carries the streak multiplier, so it needs the current streak. The
  -- curve in streak_multiplier() matches challengeService.getStreakMultiplier()
  -- exactly (14 -> 2.0, 7 -> 1.5, 3 -> 1.25, else 1.0), so the server prices the
  -- award identically to the client.
  SELECT streak INTO v_streak FROM public.profiles WHERE id = v_user_id;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('success', false, 'message', 'Profile not found');
  END IF;

  -- The server owns every amount. The client never supplies a number.
  v_amount := CASE
    WHEN p_reason = 'accept'
      THEN GREATEST(1, round(10 * public.streak_multiplier(COALESCE(v_streak, 1)))::INTEGER)

    -- Mirrors the "Starter Pack Included — +100 Welcome XP" banner on the signup
    -- screen. challengeService.signup() grants the same 100 on the local path.
    WHEN p_reason = 'welcome' THEN 100

    WHEN p_reason = 'quest' AND p_ref = 'quest_01' THEN 60
    WHEN p_reason = 'quest' AND p_ref = 'quest_02' THEN 45
    WHEN p_reason = 'quest' AND p_ref = 'quest_03' THEN 35

    WHEN p_reason = 'trophy' AND p_ref = 'trophy_first_contact'     THEN 100
    WHEN p_reason = 'trophy' AND p_ref = 'trophy_streak_7'          THEN 250
    WHEN p_reason = 'trophy' AND p_ref = 'trophy_velocity_orbiter'  THEN 300
    WHEN p_reason = 'trophy' AND p_ref = 'trophy_solar_pioneer'     THEN 500
    WHEN p_reason = 'trophy' AND p_ref = 'trophy_viral_architect'   THEN 600
    WHEN p_reason = 'trophy' AND p_ref = 'trophy_multiverse_creator' THEN 550
    WHEN p_reason = 'trophy' AND p_ref = 'trophy_cosmic_sovereign'  THEN 1000
    WHEN p_reason = 'trophy' AND p_ref = 'trophy_flawless_signal'   THEN 1200
    WHEN p_reason = 'trophy' AND p_ref = 'trophy_podium_champion'   THEN 500
    WHEN p_reason = 'trophy' AND p_ref = 'trophy_community_star'    THEN 500

    ELSE NULL
  END;

  -- Unknown reason/ref: refuse rather than guess an amount.
  IF v_amount IS NULL THEN
    RETURN jsonb_build_object('success', false, 'message', 'Unknown grant');
  END IF;

  -- Idempotency. A repeat collides with the unique constraint and writes nothing.
  INSERT INTO public.xp_grants (user_id, reason, ref, amount)
  VALUES (v_user_id, p_reason, v_ref, v_amount)
  ON CONFLICT (user_id, reason, ref) DO NOTHING;

  GET DIAGNOSTICS v_rows = ROW_COUNT;

  IF v_rows = 0 THEN
    SELECT xp, level INTO v_new_xp, v_new_level
      FROM public.profiles WHERE id = v_user_id;
    RETURN jsonb_build_object(
      'success', true, 'alreadyGranted', true,
      'xp', COALESCE(v_new_xp, 0), 'level', v_new_level
    );
  END IF;

  -- SET expressions are evaluated against the OLD row, so both columns below read
  -- the pre-update xp and land on the same consistent value.
  UPDATE public.profiles
    SET xp    = COALESCE(xp, 0) + v_amount,
        level = public.level_for_xp(COALESCE(xp, 0) + v_amount),
        updated_at = NOW()
    WHERE id = v_user_id
  RETURNING xp, level INTO v_new_xp, v_new_level;

  IF NOT FOUND THEN
    -- The ledger row is written but the profile is gone. Undo so the grant is not
    -- silently burned if the profile reappears.
    DELETE FROM public.xp_grants
      WHERE user_id = v_user_id AND reason = p_reason AND ref = v_ref;
    RETURN jsonb_build_object('success', false, 'message', 'Profile not found');
  END IF;

  RETURN jsonb_build_object(
    'success', true, 'alreadyGranted', false,
    'amount', v_amount, 'xp', v_new_xp, 'level', v_new_level
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp;


-- 3. Welcome XP, issued by the database on profile creation ----------------------
-- The signup screen has always advertised "+100 Welcome XP". Only the LOCAL path
-- honoured it (challengeService.signup sets xp: 100); a cloud signup got a profile
-- at the column default of 0, so the banner was false in exactly the mode the app
-- actually runs in.
--
-- A trigger on profiles INSERT rather than a call from the client, for three
-- reasons:
--   - handle_new_user already creates the row during signup, so ensureProfile's
--     insert branch is the exception path and cannot be relied on to detect a new
--     account;
--   - it cannot be skipped, whatever creates the profile (email, Google, a
--     repaired trigger, an admin insert);
--   - no wasted round trip on every page load, which is what calling an idempotent
--     RPC from the session-restore path would have cost forever.
--
-- Deliberately NOT granted to profiles that already exist: retroactively adding
-- 100 XP to every established account would silently rewrite balances the
-- leaderboard has already ranked.
--
-- search_path is pinned explicitly. It is also pinned by 20260922, but a
-- CREATE OR REPLACE in a later migration drops a SET clause it does not restate —
-- do not remove it from this definition.

CREATE OR REPLACE FUNCTION public.grant_welcome_xp()
RETURNS TRIGGER AS $$
BEGIN
  -- ON CONFLICT makes this idempotent even if the trigger is ever re-created or a
  -- profile is deleted and reinserted for the same id.
  INSERT INTO public.xp_grants (user_id, reason, ref, amount)
  VALUES (NEW.id, 'welcome', 'welcome', 100)
  ON CONFLICT (user_id, reason, ref) DO NOTHING;

  -- FOUND is set by the INSERT: true only when a row was actually written.
  IF FOUND THEN
    UPDATE public.profiles
      SET xp    = COALESCE(xp, 0) + 100,
          level = public.level_for_xp(COALESCE(xp, 0) + 100),
          updated_at = NOW()
      WHERE id = NEW.id;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp;

DROP TRIGGER IF EXISTS on_profile_created_welcome ON public.profiles;
CREATE TRIGGER on_profile_created_welcome
  AFTER INSERT ON public.profiles
  FOR EACH ROW EXECUTE PROCEDURE public.grant_welcome_xp();


-- 4. claim_local_xp: one-shot bootstrap of pre-cloud XP ---------------------------
-- Users who earned XP before the cloud backend existed have it only in
-- localStorage. This lifts that total into the database exactly once.
--
-- This is the ONLY place a client-supplied number reaches profiles.xp, so it is
-- deliberately narrow:
--
--   - the value is clamped to 50000 so a tampered localStorage cannot mint an
--     arbitrary total;
--   - it cannot be replayed, because the one-shot gate is a 'bootstrap' row in
--     xp_grants, and RLS on that table grants SELECT-own only — the client cannot
--     delete the row to reopen the door.
--
-- The gate used to be "profiles.xp is still exactly 0". That was correct until
-- section 3 existed, and is now impossible: a new profile starts at 100 from the
-- welcome grant, so an xp-based gate would refuse every bootstrap and silently
-- discard the local XP this function exists to preserve. The ledger row is the
-- gate instead, which is the same property stated in terms that survive other
-- grants changing the starting balance.
--
-- The worst a hostile client can do is claim a starting balance it did not earn,
-- once, capped. That is the deliberate trade for not discarding real user data.

CREATE OR REPLACE FUNCTION public.claim_local_xp(
  p_local_xp INTEGER
)
RETURNS JSONB AS $$
DECLARE
  v_user_id  UUID := auth.uid();
  v_current  INTEGER;
  v_bootstrapped BOOLEAN;
  v_granted  INTEGER;
  v_new_xp   INTEGER;
BEGIN
  IF v_user_id IS NULL THEN
    RETURN jsonb_build_object('success', false, 'message', 'Not authenticated');
  END IF;

  IF p_local_xp IS NULL OR p_local_xp <= 0 THEN
    RETURN jsonb_build_object('success', false, 'message', 'Nothing to claim');
  END IF;

  -- FOR UPDATE serialises two concurrent claims from the same user.
  SELECT xp INTO v_current FROM public.profiles WHERE id = v_user_id FOR UPDATE;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('success', false, 'message', 'Profile not found');
  END IF;

  -- The one-shot gate.
  SELECT EXISTS (
    SELECT 1 FROM public.xp_grants
     WHERE user_id = v_user_id AND reason = 'bootstrap'
  ) INTO v_bootstrapped;

  IF v_bootstrapped THEN
    RETURN jsonb_build_object(
      'success', false, 'message', 'Already claimed', 'xp', v_current
    );
  END IF;

  v_granted := LEAST(p_local_xp, 50000);

  -- Written before the UPDATE so a failure below leaves no half-state: the row
  -- and the total land together or not at all, inside the same transaction.
  INSERT INTO public.xp_grants (user_id, reason, ref, amount)
  VALUES (v_user_id, 'bootstrap', 'local', v_granted);

  -- SET, not add: the local total already includes whatever the user earned
  -- offline in every category, so adding it to a server balance would double-count.
  UPDATE public.profiles
    SET xp    = v_granted,
        level = public.level_for_xp(v_granted),
        updated_at = NOW()
    WHERE id = v_user_id
  RETURNING xp INTO v_new_xp;

  RETURN jsonb_build_object(
    'success', true, 'xp', v_new_xp,
    'level', public.level_for_xp(v_new_xp), 'granted', v_granted
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp;

-- ==============================================================================
-- END 20260923_grant_xp.sql
-- ==============================================================================
