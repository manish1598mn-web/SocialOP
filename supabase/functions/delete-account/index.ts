// Supabase Edge Function: delete-account
// -----------------------------------------------------------------------------
// Real account deletion (§1 A1). Until this existed, "Delete Account" only
// cleared localStorage: the auth user, its profiles row and the live session all
// survived, so the account came back on the next reload via getCurrentSessionUser
// -> ensureProfile.
//
// WHO IS DELETED comes from the caller's bearer token only. No request body is
// read at all, so there is nothing to tamper with — a caller can only ever delete
// themselves.
//
// profiles.id is `REFERENCES auth.users(id) ON DELETE CASCADE`, and every table
// that hangs off profiles (xp_grants, user_challenges, proofs, ...) cascades from
// it, so one admin.deleteUser call removes the account and all server-side
// progression. Verified in the migrations, not assumed.
//
// Deploy: supabase functions deploy delete-account
// Requires secrets: SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY (already set for
//   verify-proof). SUPABASE_ANON_KEY is provided by the platform.
// -----------------------------------------------------------------------------

import { createClient } from 'jsr:@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }
  if (req.method !== 'POST') {
    return json({ success: false, message: 'Method not allowed' }, 405);
  }

  // --- Authenticate the caller from the Authorization bearer token ----------
  const authHeader = req.headers.get('Authorization') ?? '';
  if (!authHeader) {
    return json({ success: false, message: 'Not authenticated' }, 401);
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
  const anonKey = Deno.env.get('SUPABASE_ANON_KEY')!;
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

  const userClient = createClient(supabaseUrl, anonKey, {
    global: { headers: { Authorization: authHeader } },
  });
  const { data: { user }, error: authErr } = await userClient.auth.getUser();
  if (authErr || !user) {
    return json({ success: false, message: 'Not authenticated' }, 401);
  }

  // --- Delete that user, and only that user --------------------------------
  const admin = createClient(supabaseUrl, serviceKey);
  const { error: delErr } = await admin.auth.admin.deleteUser(user.id);
  if (delErr) {
    return json({ success: false, message: `Could not delete account: ${delErr.message}` }, 500);
  }

  // Report what actually happened rather than a bare ok — the client says
  // something irreversible to the user on the strength of this response.
  return json({ success: true, message: 'Account deleted.' }, 200);
});

function json(body: unknown, status: number): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}
