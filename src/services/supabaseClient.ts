import { createClient, SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

/**
 * Returns true if real Supabase credentials have been provided in .env
 */
export const isCloudConfigured = (): boolean => {
  if (!supabaseUrl || !supabaseAnonKey) return false;
  if (supabaseUrl.includes('your-project.supabase.co') || supabaseAnonKey.includes('your-anon-key')) {
    return false;
  }
  return true;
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
    console.info('[Supabase] Connected to live cloud backend:', supabaseUrl);
  } catch (err) {
    console.warn('[Supabase] Failed to initialize Supabase client, falling back to local mode:', err);
    clientInstance = null;
  }
} else {
  console.info('[Supabase] Running in local offline mode (demo storage active). Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to connect to live PostgreSQL.');
}

export const supabase = clientInstance;
