-- ==============================================================================
-- PHASE 5c: SERVER-AUTHORITATIVE PROGRESSION (H1)
-- XP/level/streak/credits are mutated ONLY here, on the server, and only against
-- a verification the server itself recorded. The client can display progression
-- but can never set it (editing localStorage or calling an RPC directly cannot
-- forge a verified proof, because proof_verifications has no client-write policy).
-- Safe to run repeatedly (CREATE OR REPLACE).
-- ==============================================================================

-- Level curve mirrored from the client gamificationService.calculateLevel:
--   requirement starts at 100 and grows floor(requirement*1.15 + 50) each level.
CREATE OR REPLACE FUNCTION public.level_for_xp(p_xp INTEGER)
RETURNS INTEGER AS $$
DECLARE
  lvl INTEGER := 1;
  accumulated INTEGER := 0;
  requirement INTEGER := 100;
BEGIN
  WHILE p_xp >= accumulated + requirement LOOP
    accumulated := accumulated + requirement;
    lvl := lvl + 1;
    requirement := floor(requirement * 1.15 + 50);
  END LOOP;
  RETURN lvl;
END;
$$ LANGUAGE plpgsql IMMUTABLE;

-- Streak multiplier mirrored from challengeService.getStreakMultiplier.
CREATE OR REPLACE FUNCTION public.streak_multiplier(p_streak INTEGER)
RETURNS NUMERIC AS $$
BEGIN
  IF p_streak >= 14 THEN RETURN 2.0;
  ELSIF p_streak >= 7 THEN RETURN 1.5;
  ELSIF p_streak >= 3 THEN RETURN 1.25;
  ELSE RETURN 1.0;
  END IF;
END;
$$ LANGUAGE plpgsql IMMUTABLE;

-- Award completion XP for a challenge the CALLER (auth.uid()) has a verified
-- proof for. Idempotent per (user, challenge): a second call after the
-- user_challenge is already 'completed' is a no-op that returns current state.
CREATE OR REPLACE FUNCTION public.award_completion(
  p_challenge_id TEXT,
  p_submitted_url TEXT
)
RETURNS JSONB AS $$
DECLARE
  v_user_id UUID := auth.uid();
  v_profile public.profiles%ROWTYPE;
  v_base_xp INTEGER := 100;
  v_multiplier NUMERIC;
  v_xp_earned INTEGER;
  v_new_xp INTEGER;
  v_new_streak INTEGER;
  v_already_completed BOOLEAN;
BEGIN
  IF v_user_id IS NULL THEN
    RETURN jsonb_build_object('success', false, 'message', 'Not authenticated');
  END IF;

  -- The proof must have been verified by the server (Edge Function) first.
  IF NOT EXISTS (
    SELECT 1 FROM public.proof_verifications
    WHERE user_id = v_user_id
      AND challenge_id = p_challenge_id
      AND submitted_url = p_submitted_url
      AND status = 'verified'
  ) THEN
    RETURN jsonb_build_object('success', false, 'message', 'No verified proof for this submission');
  END IF;

  -- Idempotency: if a completed user_challenge already exists, do not re-award.
  SELECT EXISTS (
    SELECT 1 FROM public.user_challenges
    WHERE user_id = v_user_id AND challenge_id = p_challenge_id AND status = 'completed'
  ) INTO v_already_completed;

  SELECT * INTO v_profile FROM public.profiles WHERE id = v_user_id FOR UPDATE;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('success', false, 'message', 'Profile not found');
  END IF;

  IF v_already_completed THEN
    RETURN jsonb_build_object(
      'success', true, 'alreadyAwarded', true,
      'xp', v_profile.xp, 'level', v_profile.level, 'streak', v_profile.streak
    );
  END IF;

  -- Streak: increment if the last completion was before today, else keep.
  IF v_profile.last_completed_date IS DISTINCT FROM CURRENT_DATE THEN
    v_new_streak := COALESCE(v_profile.streak, 0) + 1;
  ELSE
    v_new_streak := v_profile.streak;
  END IF;

  v_multiplier := public.streak_multiplier(v_new_streak);
  v_xp_earned := round(v_base_xp * v_multiplier);
  v_new_xp := COALESCE(v_profile.xp, 0) + v_xp_earned;

  UPDATE public.profiles SET
    xp = v_new_xp,
    level = public.level_for_xp(v_new_xp),
    streak = v_new_streak,
    last_completed_date = CURRENT_DATE,
    creator_credits = creator_credits + 1,
    creator_unlocked = TRUE,
    completed_challenges_count = completed_challenges_count + 1,
    updated_at = NOW()
  WHERE id = v_user_id;

  -- Mark the mission completed (challenge counters updated by trigger/other RPC).
  UPDATE public.user_challenges
    SET status = 'completed', completed_at = NOW()
    WHERE user_id = v_user_id AND challenge_id = p_challenge_id AND status = 'active';

  RETURN jsonb_build_object(
    'success', true,
    'xpEarned', v_xp_earned,
    'multiplier', v_multiplier,
    'xp', v_new_xp,
    'level', public.level_for_xp(v_new_xp),
    'streak', v_new_streak
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ==============================================================================
-- END 20260917_award_xp.sql
-- ==============================================================================
