-- ==============================================================================
-- SECURITY FIX (H10): LOCK DOWN PROFILE PROGRESSION COLUMNS
--
-- Closes a live privilege-escalation hole. The init migration created:
--
--   CREATE POLICY "Users can update their own profile" ON public.profiles
--     FOR UPDATE USING (auth.uid() = id);
--
-- Two things are wrong with that, and both matter:
--
--   1. No WITH CHECK. USING chooses which rows may be targeted; it does not
--      constrain what the new row may contain. A row can therefore be handed to
--      another user (or its id rewritten) as long as it started out yours.
--
--   2. No column restriction. Even with a correct WITH CHECK, a user could set
--      their own xp, level, streak, role and creator_credits to anything. That
--      defeats the entire server-authoritative design of 20260917_award_xp.sql,
--      which states XP "is mutated ONLY here, on the server".
--
-- The fix is two independent layers, because RLS and column privileges are
-- separate mechanisms and BOTH apply:
--
--   - Policies get their missing WITH CHECK.
--   - Progression columns lose their UPDATE/INSERT grant for client roles.
--
-- award_completion() is unaffected: it is SECURITY DEFINER and owned by the
-- table owner, which is exempt from RLS and holds every column privilege.
-- See the owner assertion at the end of this file.
--
-- Additive and idempotent: safe to run repeatedly.
-- Depends on 20260907_init.sql and 20260917_award_xp.sql.
-- ==============================================================================


-- 1. Give the UPDATE policies their missing WITH CHECK -------------------------
-- The new row must still belong to the caller, so ownership can never be
-- transferred away or claimed.

DROP POLICY IF EXISTS "Users can update their own profile" ON public.profiles;
CREATE POLICY "Users can update their own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "Challenge creators can update their challenges" ON public.challenges;
CREATE POLICY "Challenge creators can update their challenges"
  ON public.challenges FOR UPDATE
  USING (auth.uid() = creator_id)
  WITH CHECK (auth.uid() = creator_id);

DROP POLICY IF EXISTS "Users can update their own challenge progress" ON public.user_challenges;
CREATE POLICY "Users can update their own challenge progress"
  ON public.user_challenges FOR UPDATE
  USING (auth.uid() = user_id)
  -- The status guard is not optional here; see section 3. Without it the INSERT
  -- restriction there is side-stepped by inserting 'active' and updating to
  -- 'completed'. award_completion() is unaffected — it is SECURITY DEFINER and
  -- owned by the table owner, so RLS does not apply to it at all.
  WITH CHECK (auth.uid() = user_id AND status IN ('active', 'dumped'));


-- 2. Revoke write access to every progression column --------------------------
-- These columns are owned exclusively by SECURITY DEFINER functions
-- (handle_new_user on INSERT, award_completion on UPDATE). No legitimate client
-- path writes them directly, so revoking cannot break a real flow.
--
-- ORDER MATTERS HERE, and getting it wrong fails *silently* at the SQL level.
-- Supabase grants table-level INSERT/UPDATE on every public table to anon and
-- authenticated. A column-level REVOKE cannot subtract from a table-level GRANT:
-- per the Postgres docs, "if a role has been granted privileges on a table, then
-- revoking the same privileges from individual columns will have no effect."
-- So the table-level privilege goes first, and the columns a client legitimately
-- writes are granted back explicitly underneath it. Column-level REVOKEs alone
-- would be no-ops — the self-check in section 5 would abort the migration, since
-- has_column_privilege also succeeds on a table-level grant.
--
-- updated_at is granted back rather than withheld: it is not security-relevant,
-- and it should move when a user edits their own bio.

REVOKE UPDATE, INSERT ON public.profiles FROM authenticated, anon;

-- Granted back: exactly the columns the client writes, and nothing else.
--   UPDATE — cloudAuthService.updateCloudProfile names display_name, avatar_url,
--            bio and username; never a progression column.
--   INSERT — cloudAuthService.ensureProfile's insert branch names id, username,
--            display_name and avatar_url only.
-- A statement naming even one revoked column is rejected as a whole, which would
-- abandon the whole edit, so these lists must stay in step with those functions.
-- `anon` is deliberately granted nothing: with no session it has no auth.uid() to
-- satisfy the row policy, so there is no flow for it to keep working.

GRANT UPDATE (username, display_name, avatar_url, bio, updated_at)
  ON public.profiles TO authenticated;

GRANT INSERT (id, username, display_name, avatar_url)
  ON public.profiles TO authenticated;

-- The INSERT lockdown closes a narrower but real gap: handle_new_user swallows
-- its own exceptions (20260907_init.sql:256-259), so if that trigger ever fails
-- no profile row exists — and the client could then insert its own with
-- xp = 999999. The 20260916_progression.sql defaults supply the correct values.


-- 3. Protect the XP backbone: user_challenges cannot be born 'completed' -------
-- award_completion grants XP only when no status = 'completed' row already
-- exists (20260917_award_xp.sql:74-77). Because the client could insert its own
-- activity row with any status, a user could pre-insert 'completed' and
-- permanently block their own award — and, more importantly, the integrity of
-- that idempotency check rested on data the client controlled.
--
-- 'completed' may now only be set by the RPC. Nothing in the client writes this
-- table today, so this cannot break an existing path.

DROP POLICY IF EXISTS "Users can insert their own challenge activity" ON public.user_challenges;
CREATE POLICY "Users can insert their own challenge activity"
  ON public.user_challenges FOR INSERT
  WITH CHECK (auth.uid() = user_id AND status IN ('active', 'dumped'));

-- This restriction only holds together with the matching status guard on the
-- UPDATE policy in section 1. On its own it is trivially side-stepped: insert with
-- status 'active', then update the same row to 'completed'. The two are a pair —
-- changing one without the other reopens the hole.
--
-- Nothing in the client writes this table (no `.from('user_challenges')` anywhere
-- in src/), so there is no client flow for this to break; it is reachable only
-- through the REST API directly, which is exactly the path being closed.


-- 4. Pin search_path on every function on the resolution path ------------------
-- Without a pinned search_path, name resolution inside these functions depends
-- on the caller's session search_path, so a schema that resolves earlier can
-- shadow public objects. This is the standard Supabase "function_search_path_
-- mutable" finding.
--
-- level_for_xp and streak_multiplier are IMMUTABLE rather than SECURITY DEFINER,
-- but award_completion calls them, so they are part of the path.

ALTER FUNCTION public.handle_new_user()            SET search_path = public, pg_temp;
ALTER FUNCTION public.award_completion(TEXT, TEXT) SET search_path = public, pg_temp;
ALTER FUNCTION public.level_for_xp(INTEGER)        SET search_path = public, pg_temp;
ALTER FUNCTION public.streak_multiplier(INTEGER)   SET search_path = public, pg_temp;


-- 5. Self-check -----------------------------------------------------------------
-- Fail the migration loudly rather than leaving a half-applied fix behind. The
-- REVOKEs above are the load-bearing part, so assert they actually took effect.

DO $$
DECLARE
  v_owner TEXT;
  v_col   TEXT;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'authenticated') THEN
    RAISE NOTICE 'H10: role "authenticated" absent (non-Supabase database); skipping assertions.';
    RETURN;
  END IF;

  -- Every guarded column must now be unwritable by a client role.
  FOREACH v_col IN ARRAY ARRAY[
    'xp', 'level', 'streak', 'role',
    'creator_score', 'creator_credits', 'creator_unlocked',
    'completed_challenges_count', 'created_challenges_count',
    'total_participants_sum', 'last_completed_date'
  ] LOOP
    IF has_column_privilege('authenticated', 'public.profiles', v_col, 'UPDATE') THEN
      RAISE EXCEPTION 'H10 FAILED: authenticated still holds UPDATE on profiles.%', v_col;
    END IF;
    IF has_column_privilege('authenticated', 'public.profiles', v_col, 'INSERT') THEN
      RAISE EXCEPTION 'H10 FAILED: authenticated still holds INSERT on profiles.%', v_col;
    END IF;
  END LOOP;

  -- The complement, and the reason section 2 revokes at table level and grants
  -- columns back: the columns a client legitimately writes must still be writable.
  -- Without this assertion an over-broad revoke passes the loop above and only
  -- shows up at runtime, as a profile edit that silently fails to save.
  FOREACH v_col IN ARRAY ARRAY['username', 'display_name', 'avatar_url', 'bio'] LOOP
    IF NOT has_column_privilege('authenticated', 'public.profiles', v_col, 'UPDATE') THEN
      RAISE EXCEPTION 'H10 FAILED: authenticated lost UPDATE on profiles.% — profile editing will break', v_col;
    END IF;
  END LOOP;

  -- award_completion must still be able to write those columns. It only can if
  -- it runs as the table owner, so check that explicitly.
  SELECT proowner::regrole::TEXT INTO v_owner
    FROM pg_proc WHERE proname = 'award_completion' LIMIT 1;
  IF v_owner IS NOT NULL AND v_owner <> 'postgres' THEN
    RAISE WARNING 'H10: award_completion is owned by "%", not postgres. If completion XP stops being granted, run: ALTER FUNCTION public.award_completion(TEXT, TEXT) OWNER TO postgres;', v_owner;
  END IF;

  RAISE NOTICE 'H10 OK: profiles progression columns locked to SECURITY DEFINER writers only.';
END $$;

-- ==============================================================================
-- END 20260922_lock_profile_progression.sql
-- ==============================================================================
