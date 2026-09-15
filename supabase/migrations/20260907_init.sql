-- ==============================================================================
-- CHALLY / QUICKTASK: DATABASE INITIALIZATION MIGRATION
-- PostgreSQL / Supabase Schema with Row-Level Security (RLS)
-- Platform-Agnostic Universal Challenges, Duels, Proofs, and Gamification
-- ==============================================================================

-- 1. PROFILES TABLE (Mirrors Supabase auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  username TEXT UNIQUE NOT NULL,
  display_name TEXT NOT NULL,
  avatar_url TEXT,
  bio TEXT DEFAULT '',
  xp INTEGER DEFAULT 0 CHECK (xp >= 0),
  streak INTEGER DEFAULT 1 CHECK (streak >= 0),
  level INTEGER DEFAULT 1 CHECK (level >= 1),
  role TEXT DEFAULT 'user' CHECK (role IN ('user', 'moderator', 'admin')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. CHALLENGES TABLE (Universal, Platform-Agnostic)
CREATE TABLE IF NOT EXISTS public.challenges (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('fun', 'friends', 'social', 'creative', 'photo', 'video', 'conversation', 'random', 'trending')),
  difficulty TEXT NOT NULL CHECK (difficulty IN ('easy', 'medium', 'hard')),
  estimated_time TEXT NOT NULL DEFAULT '15m',
  xp_reward INTEGER NOT NULL DEFAULT 150,
  verification_type TEXT NOT NULL DEFAULT 'link' CHECK (verification_type IN ('link', 'photo', 'video', 'code', 'honor')),
  is_platform_agnostic BOOLEAN DEFAULT TRUE,
  rules JSONB DEFAULT '[]'::JSONB,
  tags JSONB DEFAULT '[]'::JSONB,
  creator_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  active_count INTEGER DEFAULT 0,
  completion_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. USER CHALLENGES (Accepted, Active, Dumped, Completed Missions)
CREATE TABLE IF NOT EXISTS public.user_challenges (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  challenge_id TEXT REFERENCES public.challenges(id) ON DELETE CASCADE NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('active', 'completed', 'dumped', 'expired')),
  dump_reason TEXT,
  notes TEXT,
  started_at TIMESTAMPTZ DEFAULT NOW(),
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (user_id, challenge_id, started_at)
);

-- 4. COMMUNITY PROOFS (Evidence Showcase)
CREATE TABLE IF NOT EXISTS public.proofs (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  challenge_id TEXT REFERENCES public.challenges(id) ON DELETE CASCADE NOT NULL,
  challenge_title TEXT,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  author_name TEXT NOT NULL,
  author_handle TEXT NOT NULL,
  author_avatar TEXT,
  proof_url TEXT NOT NULL,
  media_type TEXT NOT NULL CHECK (media_type IN ('image', 'video')),
  media_url TEXT NOT NULL,
  caption TEXT,
  fire_count INTEGER DEFAULT 0 CHECK (fire_count >= 0),
  like_count INTEGER DEFAULT 0 CHECK (like_count >= 0),
  confidence_score INTEGER DEFAULT 90 CHECK (confidence_score BETWEEN 0 AND 100),
  verified_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. DUELS TABLE (Head-to-Head Showdowns)
CREATE TABLE IF NOT EXISTS public.duels (
  id TEXT PRIMARY KEY,
  challenge_id TEXT REFERENCES public.challenges(id) ON DELETE CASCADE NOT NULL,
  challenge_title TEXT NOT NULL,
  challenge_category TEXT NOT NULL,
  invite_code TEXT UNIQUE NOT NULL,
  status TEXT NOT NULL DEFAULT 'waiting' CHECK (status IN ('waiting', 'active', 'voting', 'completed', 'expired')),
  xp_reward INTEGER NOT NULL DEFAULT 350,
  total_votes INTEGER DEFAULT 0,
  winner_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  
  -- Challenger participant info
  challenger_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  challenger_proof_url TEXT,
  challenger_media_url TEXT,
  challenger_submitted_at TIMESTAMPTZ,
  challenger_votes INTEGER DEFAULT 0,

  -- Opponent participant info
  opponent_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  opponent_proof_url TEXT,
  opponent_media_url TEXT,
  opponent_submitted_at TIMESTAMPTZ,
  opponent_votes INTEGER DEFAULT 0,

  accepted_at TIMESTAMPTZ,
  submission_deadline TIMESTAMPTZ,
  voting_deadline TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. DUEL VOTES TABLE (Community Votes & Prevent Double Voting)
CREATE TABLE IF NOT EXISTS public.duel_votes (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  duel_id TEXT REFERENCES public.duels(id) ON DELETE CASCADE NOT NULL,
  voter_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  target_user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (duel_id, voter_id)
);

-- ==============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ==============================================================================

-- Enable RLS on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.challenges ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_challenges ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.proofs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.duels ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.duel_votes ENABLE ROW LEVEL SECURITY;

-- 1. Profiles Policies
DROP POLICY IF EXISTS "Public profiles are viewable by everyone" ON public.profiles;
CREATE POLICY "Public profiles are viewable by everyone" 
  ON public.profiles FOR SELECT USING (true);

DROP POLICY IF EXISTS "Users can insert their own profile" ON public.profiles;
CREATE POLICY "Users can insert their own profile" 
  ON public.profiles FOR INSERT WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "Users can update their own profile" ON public.profiles;
CREATE POLICY "Users can update their own profile" 
  ON public.profiles FOR UPDATE USING (auth.uid() = id);

-- 2. Challenges Policies
DROP POLICY IF EXISTS "Challenges are viewable by everyone" ON public.challenges;
CREATE POLICY "Challenges are viewable by everyone" 
  ON public.challenges FOR SELECT USING (true);

DROP POLICY IF EXISTS "Authenticated users can create challenges" ON public.challenges;
CREATE POLICY "Authenticated users can create challenges" 
  ON public.challenges FOR INSERT WITH CHECK (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Challenge creators can update their challenges" ON public.challenges;
CREATE POLICY "Challenge creators can update their challenges" 
  ON public.challenges FOR UPDATE USING (auth.uid() = creator_id);

-- 3. User Challenges Policies
DROP POLICY IF EXISTS "Users can view their own accepted challenges" ON public.user_challenges;
CREATE POLICY "Users can view their own accepted challenges" 
  ON public.user_challenges FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert their own challenge activity" ON public.user_challenges;
CREATE POLICY "Users can insert their own challenge activity" 
  ON public.user_challenges FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update their own challenge progress" ON public.user_challenges;
CREATE POLICY "Users can update their own challenge progress" 
  ON public.user_challenges FOR UPDATE USING (auth.uid() = user_id);

-- 4. Proofs Policies
DROP POLICY IF EXISTS "Proofs are viewable by everyone" ON public.proofs;
CREATE POLICY "Proofs are viewable by everyone" 
  ON public.proofs FOR SELECT USING (true);

DROP POLICY IF EXISTS "Users can submit their own proofs" ON public.proofs;
CREATE POLICY "Users can submit their own proofs" 
  ON public.proofs FOR INSERT WITH CHECK (auth.uid() = user_id);

-- 5. Duels Policies
DROP POLICY IF EXISTS "Duels are viewable by everyone" ON public.duels;
CREATE POLICY "Duels are viewable by everyone" 
  ON public.duels FOR SELECT USING (true);

DROP POLICY IF EXISTS "Authenticated users can create duels" ON public.duels;
CREATE POLICY "Authenticated users can create duels" 
  ON public.duels FOR INSERT WITH CHECK (auth.uid() = challenger_id);

DROP POLICY IF EXISTS "Duel participants can update duel" ON public.duels;
CREATE POLICY "Duel participants can update duel" 
  ON public.duels FOR UPDATE USING (auth.uid() = challenger_id OR auth.uid() = opponent_id);

-- 6. Duel Votes Policies
DROP POLICY IF EXISTS "Duel votes are viewable by everyone" ON public.duel_votes;
CREATE POLICY "Duel votes are viewable by everyone" 
  ON public.duel_votes FOR SELECT USING (true);

DROP POLICY IF EXISTS "Users can cast one vote per duel" ON public.duel_votes;
CREATE POLICY "Users can cast one vote per duel" 
  ON public.duel_votes FOR INSERT WITH CHECK (auth.uid() = voter_id);

-- ==============================================================================
-- DATABASE FUNCTIONS & TRIGGERS
-- ==============================================================================

-- Auto-create profile upon auth signup (Collision-safe & fault-tolerant)
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
  base_username TEXT;
  final_username TEXT;
  counter INT := 0;
BEGIN
  -- Extract base username from metadata or email
  base_username := LOWER(COALESCE(
    NULLIF(new.raw_user_meta_data->>'username', ''),
    NULLIF(split_part(new.email, '@', 1), ''),
    'orbiter'
  ));
  
  -- Clean up to alphanumeric and underscores only
  base_username := regexp_replace(base_username, '[^a-zA-Z0-9_]', '', 'g');
  IF base_username = '' THEN
    base_username := 'orbiter';
  END IF;

  final_username := base_username;

  -- Ensure username uniqueness by checking for existing profiles
  WHILE EXISTS (SELECT 1 FROM public.profiles WHERE username = final_username AND id != new.id) LOOP
    counter := counter + 1;
    final_username := base_username || counter::TEXT;
  END LOOP;

  INSERT INTO public.profiles (id, username, display_name, avatar_url, xp, streak, level)
  VALUES (
    new.id,
    final_username,
    COALESCE(
      NULLIF(new.raw_user_meta_data->>'display_name', ''),
      NULLIF(new.raw_user_meta_data->>'full_name', ''),
      final_username
    ),
    COALESCE(
      NULLIF(new.raw_user_meta_data->>'avatar_url', ''),
      NULLIF(new.raw_user_meta_data->>'picture', ''),
      'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=80'
    ),
    0,
    1,
    1
  )
  ON CONFLICT (id) DO UPDATE SET
    display_name = EXCLUDED.display_name,
    avatar_url = COALESCE(public.profiles.avatar_url, EXCLUDED.avatar_url);

  RETURN NEW;
EXCEPTION WHEN OTHERS THEN
  -- Never block auth signup if profile creation meets an unexpected edge case
  RAISE WARNING 'handle_new_user warning: %', SQLERRM;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

-- Atomic Vote Casting Procedure
CREATE OR REPLACE FUNCTION public.cast_duel_vote(
  p_duel_id TEXT,
  p_voter_id UUID,
  p_target_id UUID
)
RETURNS JSONB AS $$
DECLARE
  v_duel public.duels%ROWTYPE;
BEGIN
  SELECT * INTO v_duel FROM public.duels WHERE id = p_duel_id FOR UPDATE;
  
  IF NOT FOUND THEN
    RETURN jsonb_build_object('success', false, 'message', 'Duel not found');
  END IF;

  IF v_duel.status != 'voting' THEN
    RETURN jsonb_build_object('success', false, 'message', 'Voting is not active for this duel');
  END IF;

  IF EXISTS (SELECT 1 FROM public.duel_votes WHERE duel_id = p_duel_id AND voter_id = p_voter_id) THEN
    RETURN jsonb_build_object('success', false, 'message', 'Already voted');
  END IF;

  -- Record vote
  INSERT INTO public.duel_votes (duel_id, voter_id, target_user_id)
  VALUES (p_duel_id, p_voter_id, p_target_id);

  -- Update vote counts
  IF v_duel.challenger_id = p_target_id THEN
    UPDATE public.duels
    SET challenger_votes = challenger_votes + 1,
        total_votes = total_votes + 1
    WHERE id = p_duel_id;
  ELSIF v_duel.opponent_id = p_target_id THEN
    UPDATE public.duels
    SET opponent_votes = opponent_votes + 1,
        total_votes = total_votes + 1
    WHERE id = p_duel_id;
  END IF;

  -- Award judging XP to voter
  UPDATE public.profiles
  SET xp = xp + 10
  WHERE id = p_voter_id;

  RETURN jsonb_build_object('success', true);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
