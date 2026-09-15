-- ==============================================================================
-- PHASE 6: CUT DUELS
-- The duels feature was removed (UI deleted in Phase 2, service cut in Phase 6).
-- Drop its tables and RPC so the deployed schema matches the code. Idempotent.
-- Squads and Orbit Pass never had tables, so nothing to drop for those.
-- ==============================================================================

DROP FUNCTION IF EXISTS public.cast_duel_vote(TEXT, UUID, UUID);
DROP TABLE IF EXISTS public.duel_votes;
DROP TABLE IF EXISTS public.duels;

-- ==============================================================================
-- END 20260918_drop_duels.sql
-- ==============================================================================
