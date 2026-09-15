import { createClient, SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

/**
 * Returns true if real Supabase credentials have been provided in .env
 */
export const isCloudConfigured = (): boolean => {
  if (!supabaseUrl || !supabaseAnonKey) return false;
  // Reject the obvious .env.example placeholder values. This is a light guard,
  // not a substring heuristic on real project values (E8): a valid Supabase URL
  // must be an https origin and the anon key a JWT-shaped token.
  if (supabaseUrl.includes('your-project') || supabaseAnonKey.includes('your-anon-key')) {
    return false;
  }
  const looksLikeUrl = /^https:\/\/.+\.supabase\.(co|in|net)/i.test(supabaseUrl);
  const looksLikeJwt = supabaseAnonKey.split('.').length === 3;
  return looksLikeUrl && looksLikeJwt;
};

/**
 * Initialize Supabase client if configured, otherwise null.
 */
let clientInstance: SupabaseClient | null = null;

if (isCloudConfigured()) {
  try {
    clientInstance = createClient(supabaseUrl!, supabaseAnonKey!, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true
      }
    });
    // Do not log the project URL (H9).
    console.info('[Supabase] Cloud backend connected.');
  } catch (err) {
    console.warn('[Supabase] Failed to initialize client; falling back to local mode.', err);
    clientInstance = null;
  }
} else {
  console.info('[Supabase] Local offline mode (demo storage). Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to connect.');
}

export const supabase = clientInstance;
