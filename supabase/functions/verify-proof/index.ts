// Supabase Edge Function: verify-proof
// -----------------------------------------------------------------------------
// Server-side proof verification (Phase 5d, H2/B1). This is the anti-cheat core:
// it performs a REAL network fetch of the submitted URL — something the client /
// localStorage can never fake — and records a proof_verifications row using the
// service role. XP is later awarded by the award_completion RPC only against a
// row this function wrote.
//
// SCOPE (agreed default): reachability + platform/oEmbed check + honest
// confidence. It does NOT attempt to prove the post's CONTENT satisfies the
// challenge (that needs official platform APIs or human review).
//
// Deploy: supabase functions deploy verify-proof
// Requires secrets: SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY (set via
//   supabase secrets set ...). SUPABASE_ANON_KEY is provided by the platform.
// -----------------------------------------------------------------------------

import { createClient } from 'jsr:@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

// Recognized platforms -> exact host (or subdomain) match + optional oEmbed.
const PLATFORMS: Array<{ platform: string; hosts: string[]; oembed?: (u: string) => string }> = [
  { platform: 'instagram', hosts: ['instagram.com', 'instagr.am'] },
  { platform: 'tiktok', hosts: ['tiktok.com', 'vm.tiktok.com'], oembed: (u) => `https://www.tiktok.com/oembed?url=${encodeURIComponent(u)}` },
  { platform: 'youtube', hosts: ['youtube.com', 'youtu.be'], oembed: (u) => `https://www.youtube.com/oembed?url=${encodeURIComponent(u)}&format=json` },
  { platform: 'x', hosts: ['x.com', 'twitter.com'] },
  { platform: 'facebook', hosts: ['facebook.com', 'fb.watch', 'fb.com'] },
  { platform: 'snapchat', hosts: ['snapchat.com'] },
];

function detectPlatform(hostname: string): string | null {
  const host = hostname.toLowerCase().replace(/^www\./, '').replace(/^m\./, '');
  for (const p of PLATFORMS) {
    if (p.hosts.some((h) => host === h || host.endsWith(`.${h}`))) return p.platform;
  }
  return null;
}

async function fetchWithTimeout(url: string, ms: number): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  try {
    return await fetch(url, {
      method: 'GET',
      redirect: 'follow',
      signal: controller.signal,
      headers: { 'User-Agent': 'SocialOP-Verifier/1.0' },
    });
  } finally {
    clearTimeout(timer);
  }
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }
  if (req.method !== 'POST') {
    return json({ success: false, message: 'Method not allowed' }, 405);
  }

  // --- Authenticate the caller from the Authorization bearer token ----------
  const authHeader = req.headers.get('Authorization') ?? '';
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

  // --- Parse and validate input ---------------------------------------------
  let body: { challengeId?: string; url?: string };
  try {
    body = await req.json();
  } catch {
    return json({ success: false, message: 'Invalid JSON body' }, 400);
  }
  const challengeId = (body.challengeId ?? '').trim();
  const rawUrl = (body.url ?? '').trim();
  if (!challengeId || !rawUrl) {
    return json({ success: false, message: 'challengeId and url are required' }, 400);
  }

  let parsed: URL;
  try {
    parsed = new URL(rawUrl.startsWith('http') ? rawUrl : `https://${rawUrl}`);
  } catch {
    return json({ success: false, status: 'failed', message: 'That is not a valid link.' }, 200);
  }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    return json({ success: false, status: 'failed', message: 'Link must be http(s).' }, 200);
  }

  const platform = detectPlatform(parsed.hostname);
  if (!platform) {
    return await recordAndRespond({
      supabaseUrl, serviceKey, userId: user.id, challengeId, url: rawUrl,
      platform: 'other', status: 'failed', confidence: 0,
      detail: 'Unsupported platform',
      message: 'Please submit a link from a supported platform (Instagram, TikTok, YouTube, X, Facebook, Snapchat).',
    });
  }

  // --- Real reachability / oEmbed check -------------------------------------
  let reachable = false;
  let oembedOk = false;
  let detail = '';
  try {
    const cfg = PLATFORMS.find((p) => p.platform === platform)!;
    if (cfg.oembed) {
      const res = await fetchWithTimeout(cfg.oembed(rawUrl), 7000);
      oembedOk = res.ok;
      reachable = res.ok;
      detail = oembedOk ? 'oEmbed metadata resolved' : `oEmbed returned ${res.status}`;
    } else {
      const res = await fetchWithTimeout(rawUrl, 7000);
      reachable = res.ok || res.status === 403; // some platforms 403 bots but the post exists
      detail = `Fetch status ${res.status}`;
    }
  } catch (e) {
    detail = `Fetch failed: ${(e as Error).message}`;
  }

  if (!reachable) {
    return await recordAndRespond({
      supabaseUrl, serviceKey, userId: user.id, challengeId, url: rawUrl,
      platform, status: 'failed', confidence: 0, detail,
      message: 'We could not reach a public post at that link. Make sure it is public and correct.',
    });
  }

  // --- Honest confidence from the signals we actually have ------------------
  // Base for a reachable link on the right platform; oEmbed metadata adds more.
  let confidence = 60;
  if (oembedOk) confidence += 25;
  confidence = Math.min(confidence, 90); // never claim certainty we don't have

  return await recordAndRespond({
    supabaseUrl, serviceKey, userId: user.id, challengeId, url: rawUrl,
    platform, status: 'verified', confidence, detail: detail || 'Reachable public link',
    message: 'Proof accepted. (Reachability + platform verified; content is not inspected.)',
  });
});

// Write the verification row with the service role (bypasses RLS) and respond.
async function recordAndRespond(args: {
  supabaseUrl: string; serviceKey: string; userId: string;
  challengeId: string; url: string; platform: string;
  status: 'verified' | 'failed'; confidence: number; detail: string; message: string;
}): Promise<Response> {
  const admin = createClient(args.supabaseUrl, args.serviceKey);
  const { error } = await admin.from('proof_verifications').upsert(
    {
      user_id: args.userId,
      challenge_id: args.challengeId,
      submitted_url: args.url,
      platform: args.platform,
      status: args.status,
      confidence_score: args.confidence,
      detail: args.detail,
    },
    { onConflict: 'user_id,challenge_id,submitted_url' },
  );
  if (error) {
    return json({ success: false, message: `Could not record verification: ${error.message}` }, 500);
  }
  return json({
    success: args.status === 'verified',
    status: args.status,
    platform: args.platform,
    confidenceScore: args.confidence,
    message: args.message,
  }, 200);
}

function json(body: unknown, status: number): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}
