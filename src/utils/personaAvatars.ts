/**
 * SocialOP Modern Challenger Persona Avatars
 * High-definition vector personas tailored to modern social media content types & creator trends:
 * - TikTok & Reels Viral Creators
 * - Twitch & Kick Live Streamers
 * - Meme Lords & X Shitposters
 * - GymTok & Fitness Athletes
 * - Podcast & Hot Takes Hosts
 * - Drip & Streetwear Stylists
 * - AI & Tech Builders
 * - Cinematic Vlog Storytellers
 * - Sound & Beat Alchemists
 * - Esports & Speedrun Titans
 */

export interface AvatarPreset {
  id: string;
  label: string;
  name?: string;
  url: string;
  color: string;
  tagline: string;
  contentType: string;
  badge: string;
  category: 'viral' | 'live' | 'lifestyle' | 'audio' | 'tech';
  description: string;
  suggestedCatchphrase: string;
}

// Runtime export to satisfy bundler/browser cache compatibility
export const AvatarPreset = {} as any;

const svgToUri = (svg: string) => `data:image/svg+xml;utf8,${encodeURIComponent(svg.trim())}`;

// 1. REELS PRODIGY (TikTok, Reels & Shorts Viral Star)
const REELS_PRODIGY_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
  <defs>
    <linearGradient id="bg_reels" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#0F172A"/>
      <stop offset="60%" stop-color="#1E0B36"/>
      <stop offset="100%" stop-color="#00182E"/>
    </linearGradient>
    <linearGradient id="neon_reels" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#00F0FF"/>
      <stop offset="50%" stop-color="#FF007A"/>
      <stop offset="100%" stop-color="#7000FF"/>
    </linearGradient>
    <linearGradient id="vis_reels" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#00F0FF"/>
      <stop offset="100%" stop-color="#FF007A"/>
    </linearGradient>
  </defs>
  <rect width="120" height="120" rx="28" fill="url(#bg_reels)"/>
  <circle cx="60" cy="58" r="46" fill="none" stroke="url(#neon_reels)" stroke-width="2.5" opacity="0.85"/>
  <path d="M22 112 C22 92 36 84 48 82 L72 82 C84 84 98 92 98 112 Z" fill="#111827"/>
  <path d="M48 82 L42 112" stroke="#00F0FF" stroke-width="2.5" stroke-linecap="round"/>
  <path d="M72 82 L78 112" stroke="#FF007A" stroke-width="2.5" stroke-linecap="round"/>
  <path d="M60 82 L60 112" stroke="#374151" stroke-width="3" stroke-linecap="round"/>
  <rect x="52" y="70" width="16" height="18" rx="4" fill="#FBCFE8"/>
  <rect x="38" y="36" width="44" height="42" rx="21" fill="#FBD5BD"/>
  <path d="M36 44 C34 26 48 18 64 20 C78 22 86 32 84 46 C80 34 70 30 58 30 C46 30 38 36 36 44 Z" fill="#18181B"/>
  <path d="M64 20 C72 21 82 28 80 40 C76 30 70 26 64 24 Z" fill="#FF007A"/>
  <path d="M44 26 C48 20 54 22 52 28 Z" fill="#00F0FF"/>
  <rect x="38" y="46" width="44" height="18" rx="8" fill="#090A0F" stroke="url(#vis_reels)" stroke-width="2"/>
  <line x1="44" y1="55" x2="44" y2="55" stroke="#00F0FF" stroke-width="2.5" stroke-linecap="round"/>
  <line x1="48" y1="52" x2="48" y2="58" stroke="#00F0FF" stroke-width="2.5" stroke-linecap="round"/>
  <line x1="52" y1="49" x2="52" y2="61" stroke="#00F0FF" stroke-width="2.5" stroke-linecap="round"/>
  <line x1="56" y1="53" x2="56" y2="57" stroke="#FF007A" stroke-width="2.5" stroke-linecap="round"/>
  <line x1="60" y1="50" x2="60" y2="60" stroke="#FF007A" stroke-width="2.5" stroke-linecap="round"/>
  <line x1="64" y1="52" x2="64" y2="58" stroke="#FF007A" stroke-width="2.5" stroke-linecap="round"/>
  <line x1="68" y1="49" x2="68" y2="61" stroke="#00F0FF" stroke-width="2.5" stroke-linecap="round"/>
  <line x1="72" y1="53" x2="72" y2="57" stroke="#00F0FF" stroke-width="2.5" stroke-linecap="round"/>
  <line x1="76" y1="55" x2="76" y2="55" stroke="#00F0FF" stroke-width="2.5" stroke-linecap="round"/>
  <path d="M53 69 Q60 74 67 69" stroke="#9A3412" stroke-width="2.5" stroke-linecap="round" fill="none"/>
  <circle cx="37" cy="58" r="3.5" fill="#FFFFFF"/>
  <path d="M37 60 Q34 68 38 78" stroke="#FFFFFF" stroke-width="1.5" fill="none"/>
  <circle cx="83" cy="58" r="3.5" fill="#FFFFFF"/>
  <path d="M83 60 Q86 68 82 78" stroke="#FFFFFF" stroke-width="1.5" fill="none"/>
  <circle cx="20" cy="24" r="2" fill="#00F0FF"/>
  <circle cx="100" cy="22" r="2.5" fill="#FF007A"/>
  <path d="M96 74 L98 70 L100 74 L104 76 L100 78 L98 82 L96 78 L92 76 Z" fill="#FFD700"/>
</svg>
`;

// 2. STREAM MASTER (Twitch & Kick Live Broadcaster)
const STREAM_MASTER_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
  <defs>
    <linearGradient id="bg_stream" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#1E0B36"/>
      <stop offset="50%" stop-color="#2A0845"/>
      <stop offset="100%" stop-color="#0F051D"/>
    </linearGradient>
    <linearGradient id="rgb_headset" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#9146FF"/>
      <stop offset="50%" stop-color="#00FFA3"/>
      <stop offset="100%" stop-color="#00D2FF"/>
    </linearGradient>
  </defs>
  <rect width="120" height="120" rx="28" fill="url(#bg_stream)"/>
  <circle cx="20" cy="20" r="30" fill="#9146FF" opacity="0.25"/>
  <circle cx="100" cy="100" r="35" fill="#00FFA3" opacity="0.15"/>
  <rect x="76" y="14" width="32" height="12" rx="6" fill="#DC2626"/>
  <circle cx="83" cy="20" r="2.5" fill="#FFFFFF"/>
  <text x="89" y="23" fill="#FFFFFF" font-size="6.5" font-family="sans-serif" font-weight="900" letter-spacing="0.5">LIVE</text>
  <path d="M26 56 C26 30 40 22 60 22 C80 22 94 30 94 56" fill="none" stroke="#374151" stroke-width="8" stroke-linecap="round"/>
  <path d="M26 56 C26 30 40 22 60 22 C80 22 94 30 94 56" fill="none" stroke="url(#rgb_headset)" stroke-width="3.5" stroke-linecap="round"/>
  <path d="M20 114 C20 94 34 86 48 84 L72 84 C86 86 100 94 100 114 Z" fill="#18181B"/>
  <path d="M48 84 C52 92 56 98 60 98 C64 98 68 92 72 84" fill="#27272A"/>
  <rect x="52" y="72" width="16" height="16" rx="4" fill="#E2A782"/>
  <rect x="38" y="38" width="44" height="42" rx="20" fill="#F6C39B"/>
  <path d="M34 44 C34 26 46 22 60 22 C74 22 86 26 86 44 C76 34 72 32 60 36 C50 32 42 36 34 44 Z" fill="#1E1B4B"/>
  <path d="M42 36 L48 46 L46 36 Z" fill="#1E1B4B"/>
  <path d="M58 35 L62 48 L64 36 Z" fill="#1E1B4B"/>
  <rect x="40" y="48" width="17" height="13" rx="3" fill="#0A0F1D" stroke="#9146FF" stroke-width="2"/>
  <rect x="63" y="48" width="17" height="13" rx="3" fill="#0A0F1D" stroke="#9146FF" stroke-width="2"/>
  <line x1="57" y1="54" x2="63" y2="54" stroke="#9146FF" stroke-width="2"/>
  <rect x="42" y="50" width="13" height="4" rx="1" fill="#00FFA3" opacity="0.8"/>
  <rect x="42" y="56" width="8" height="2" rx="0.5" fill="#9146FF" opacity="0.8"/>
  <rect x="65" y="50" width="13" height="4" rx="1" fill="#00D2FF" opacity="0.8"/>
  <rect x="65" y="56" width="9" height="2" rx="0.5" fill="#00FFA3" opacity="0.8"/>
  <path d="M53 70 Q60 75 67 70" stroke="#7C2D12" stroke-width="2.5" stroke-linecap="round" fill="none"/>
  <rect x="18" y="46" width="16" height="26" rx="8" fill="#1F2937" stroke="#9146FF" stroke-width="2"/>
  <circle cx="26" cy="59" r="5" fill="#9146FF" opacity="0.8"/>
  <rect x="86" y="46" width="16" height="26" rx="8" fill="#1F2937" stroke="#00FFA3" stroke-width="2"/>
  <circle cx="94" cy="59" r="5" fill="#00FFA3" opacity="0.8"/>
  <path d="M26 68 Q28 82 48 80" fill="none" stroke="#4B5563" stroke-width="3" stroke-linecap="round"/>
  <rect x="46" y="76" width="10" height="7" rx="3.5" fill="#111827" stroke="#00FFA3" stroke-width="1.5"/>
</svg>
`;

// 3. MEME ALCHEMIST (Viral Memes & X Shitposter)
const MEME_ALCHEMIST_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
  <defs>
    <linearGradient id="bg_meme" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#0D1F12"/>
      <stop offset="50%" stop-color="#141E28"/>
      <stop offset="100%" stop-color="#1A0D2E"/>
    </linearGradient>
    <linearGradient id="gold_chain" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#FFE600"/>
      <stop offset="50%" stop-color="#FFAA00"/>
      <stop offset="100%" stop-color="#FFD700"/>
    </linearGradient>
  </defs>
  <rect width="120" height="120" rx="28" fill="url(#bg_meme)"/>
  <circle cx="18" cy="28" r="3" fill="#FFE600"/>
  <circle cx="102" cy="36" r="2.5" fill="#00FFA3"/>
  <path d="M96 22 C96 17 99 15 101 13 C101 17 104 18 105 20 C106 23 104 26 101 26 C98 26 96 24 96 22 Z" fill="#FF4D4D"/>
  <path d="M98 23 C98 20 100 19 101 18 C102 21 100 24 99 24 Z" fill="#FFD700"/>
  <path d="M22 112 C22 92 34 84 48 82 L72 82 C86 84 98 92 98 112 Z" fill="#0F172A"/>
  <path d="M44 86 Q60 104 76 86" fill="none" stroke="url(#gold_chain)" stroke-width="5" stroke-linecap="round"/>
  <circle cx="60" cy="98" r="6.5" fill="url(#gold_chain)"/>
  <text x="57" y="101" fill="#78350F" font-size="7" font-family="monospace" font-weight="900">Ð</text>
  <rect x="52" y="70" width="16" height="16" rx="4" fill="#E8B58D"/>
  <rect x="38" y="36" width="44" height="42" rx="20" fill="#F8C9A3"/>
  <path d="M34 40 L38 24 L48 30 L56 18 L66 28 L78 20 L82 34 L88 42 C82 32 72 28 60 28 C48 28 38 34 34 40 Z" fill="#1E293B"/>
  <rect x="34" y="46" width="23" height="15" fill="#000000"/>
  <rect x="63" y="46" width="23" height="15" fill="#000000"/>
  <rect x="57" y="49" width="6" height="4" fill="#000000"/>
  <rect x="36" y="48" width="4" height="3" fill="#FFFFFF"/>
  <rect x="40" y="51" width="4" height="3" fill="#FFFFFF"/>
  <rect x="44" y="54" width="4" height="3" fill="#FFFFFF"/>
  <rect x="65" y="48" width="4" height="3" fill="#FFFFFF"/>
  <rect x="69" y="51" width="4" height="3" fill="#FFFFFF"/>
  <rect x="73" y="54" width="4" height="3" fill="#FFFFFF"/>
  <path d="M52 70 Q62 76 71 68" stroke="#9A3412" stroke-width="3" stroke-linecap="round" fill="none"/>
  <circle cx="72" cy="67" r="1.5" fill="#9A3412"/>
</svg>
`;

// 4. GYMTOK BEAST (Fitness & Workout Creator)
const GYMTOK_BEAST_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
  <defs>
    <linearGradient id="bg_gym" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#3B0707"/>
      <stop offset="60%" stop-color="#1F0404"/>
      <stop offset="100%" stop-color="#0A0202"/>
    </linearGradient>
    <linearGradient id="fire_gym" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FF3838"/>
      <stop offset="100%" stop-color="#FF9F1A"/>
    </linearGradient>
  </defs>
  <rect width="120" height="120" rx="28" fill="url(#bg_gym)"/>
  <path d="M16 28 L24 22 L20 34 L28 26" fill="none" stroke="#FF9F1A" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M96 26 L104 20 L100 32 L108 24" fill="none" stroke="#FF3838" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M18 114 C18 90 32 82 46 80 L74 80 C88 82 102 90 102 114 Z" fill="#18181B"/>
  <path d="M38 80 L44 114" stroke="#FF3838" stroke-width="2.5"/>
  <path d="M82 80 L76 114" stroke="#FF3838" stroke-width="2.5"/>
  <rect x="48" y="68" width="24" height="18" rx="4" fill="#D97706"/>
  <rect x="38" y="38" width="44" height="40" rx="18" fill="#F59E0B"/>
  <path d="M32 40 C32 24 44 18 60 18 C76 18 88 24 88 40 Z" fill="#1E293B"/>
  <path d="M32 40 C22 42 20 46 16 50 C24 50 30 46 34 42 Z" fill="#0F172A"/>
  <rect x="46" y="36" width="28" height="6" rx="3" fill="#334155"/>
  <circle cx="50" cy="39" r="1" fill="#64748B"/>
  <circle cx="55" cy="39" r="1" fill="#64748B"/>
  <circle cx="60" cy="39" r="1" fill="#64748B"/>
  <circle cx="65" cy="39" r="1" fill="#64748B"/>
  <circle cx="70" cy="39" r="1" fill="#64748B"/>
  <path d="M42 46 L53 50" stroke="#1E293B" stroke-width="3" stroke-linecap="round"/>
  <path d="M78 46 L67 50" stroke="#1E293B" stroke-width="3" stroke-linecap="round"/>
  <circle cx="48" cy="54" r="4.5" fill="#1E293B"/>
  <circle cx="72" cy="54" r="4.5" fill="#1E293B"/>
  <circle cx="49" cy="53" r="1.5" fill="#FF9F1A"/>
  <circle cx="73" cy="53" r="1.5" fill="#FF9F1A"/>
  <circle cx="36" cy="54" r="4" fill="#FF3838"/>
  <circle cx="84" cy="54" r="4" fill="#FF3838"/>
  <path d="M36 57 Q34 74 52 74" fill="none" stroke="#FF3838" stroke-width="2"/>
  <path d="M84 57 Q86 74 68 74" fill="none" stroke="#FF3838" stroke-width="2"/>
  <path d="M42 62 Q43 66 42 68" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" opacity="0.6"/>
  <path d="M52 68 Q60 70 68 68" stroke="#78350F" stroke-width="3" stroke-linecap="round" fill="none"/>
</svg>
`;

// 5. HOT TAKES HOST (Podcast & Debate Spaces Voice)
const HOT_TAKES_HOST_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
  <defs>
    <linearGradient id="bg_pod" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#1A0D00"/>
      <stop offset="50%" stop-color="#2D1805"/>
      <stop offset="100%" stop-color="#080401"/>
    </linearGradient>
  </defs>
  <rect width="120" height="120" rx="28" fill="url(#bg_pod)"/>
  <rect x="18" y="24" width="3" height="16" rx="1.5" fill="#FFB800" opacity="0.4"/>
  <rect x="24" y="18" width="3" height="28" rx="1.5" fill="#FFB800" opacity="0.6"/>
  <rect x="30" y="22" width="3" height="20" rx="1.5" fill="#FFB800" opacity="0.3"/>
  <rect x="88" y="22" width="3" height="20" rx="1.5" fill="#FF5500" opacity="0.3"/>
  <rect x="94" y="16" width="3" height="32" rx="1.5" fill="#FF5500" opacity="0.6"/>
  <rect x="100" y="24" width="3" height="16" rx="1.5" fill="#FF5500" opacity="0.4"/>
  <path d="M26 50 C26 26 40 18 60 18 C80 18 94 26 94 50" fill="none" stroke="#27272A" stroke-width="7" stroke-linecap="round"/>
  <path d="M30 46 C30 28 42 22 60 22 C78 22 90 28 90 46" fill="none" stroke="#FFB800" stroke-width="2" stroke-linecap="round"/>
  <path d="M22 112 C22 92 36 84 50 82 L70 82 C84 84 98 92 98 112 Z" fill="#18181B"/>
  <rect x="52" y="68" width="16" height="18" rx="4" fill="#D97706"/>
  <rect x="38" y="34" width="44" height="42" rx="20" fill="#FBBF24"/>
  <path d="M34 38 C34 22 46 16 60 16 C76 16 86 24 86 38 C78 28 72 26 60 28 C46 28 38 32 34 38 Z" fill="#292524"/>
  <ellipse cx="48" cy="48" rx="4" ry="5" fill="#1C1917"/>
  <ellipse cx="72" cy="48" rx="4" ry="5" fill="#1C1917"/>
  <circle cx="49.5" cy="46.5" r="1.5" fill="#FFFFFF"/>
  <circle cx="73.5" cy="46.5" r="1.5" fill="#FFFFFF"/>
  <ellipse cx="60" cy="64" rx="6" ry="4" fill="#78350F"/>
  <rect x="18" y="42" width="14" height="24" rx="7" fill="#18181B" stroke="#FFB800" stroke-width="1.5"/>
  <rect x="88" y="42" width="14" height="24" rx="7" fill="#18181B" stroke="#FFB800" stroke-width="1.5"/>
  <path d="M46 94 L46 76 L74 76 L74 94" fill="none" stroke="#71717A" stroke-width="3.5" stroke-linejoin="round"/>
  <rect x="50" y="70" width="20" height="32" rx="6" fill="#09090B" stroke="#27272A" stroke-width="1.5"/>
  <line x1="50" y1="78" x2="70" y2="78" stroke="#FFB800" stroke-width="2"/>
  <line x1="50" y1="84" x2="70" y2="84" stroke="#3F3F46" stroke-width="1"/>
  <line x1="50" y1="90" x2="70" y2="90" stroke="#3F3F46" stroke-width="1"/>
  <path d="M60 102 Q60 114 68 120" stroke="#27272A" stroke-width="3" fill="none"/>
</svg>
`;

// 6. DRIP STYLIST (Streetwear, Fashion & GRWM)
const DRIP_STYLIST_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
  <defs>
    <linearGradient id="bg_drip" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#3B0764"/>
      <stop offset="50%" stop-color="#701A75"/>
      <stop offset="100%" stop-color="#0284C7"/>
    </linearGradient>
    <linearGradient id="lens_drip" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#F43F5E"/>
      <stop offset="100%" stop-color="#FBBF24"/>
    </linearGradient>
    <linearGradient id="chain_drip" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#E2E8F0"/>
      <stop offset="50%" stop-color="#CBD5E1"/>
      <stop offset="100%" stop-color="#FFFFFF"/>
    </linearGradient>
  </defs>
  <rect width="120" height="120" rx="28" fill="url(#bg_drip)"/>
  <polygon points="22,24 24,18 26,24 32,26 26,28 24,34 22,28 16,26" fill="#F472B6"/>
  <polygon points="98,28 100,22 102,28 108,30 102,32 100,38 98,32 92,30" fill="#38BDF8"/>
  <path d="M18 114 C18 94 30 84 46 80 L74 80 C90 84 102 94 102 114 Z" fill="#0284C7"/>
  <path d="M26 96 Q60 106 94 96" fill="none" stroke="#0369A1" stroke-width="3"/>
  <path d="M32 108 Q60 116 88 108" fill="none" stroke="#0369A1" stroke-width="3"/>
  <path d="M46 84 Q60 98 74 84" fill="none" stroke="url(#chain_drip)" stroke-width="4" stroke-linecap="round"/>
  <polygon points="60,94 62,90 66,90 63,93 64,97 60,95 56,97 57,93 54,90 58,90" fill="#FFFFFF"/>
  <rect x="52" y="70" width="16" height="16" rx="4" fill="#FED7AA"/>
  <rect x="38" y="38" width="44" height="40" rx="20" fill="#FFEDD5"/>
  <ellipse cx="60" cy="38" rx="36" ry="10" fill="#A855F7"/>
  <path d="M34 38 C34 20 44 14 60 14 C76 14 86 20 86 38 Z" fill="#C084FC"/>
  <rect x="54" y="24" width="12" height="7" rx="2" fill="#0F172A"/>
  <circle cx="60" cy="27.5" r="1.5" fill="#00F0FF"/>
  <ellipse cx="48" cy="52" rx="10" ry="7" fill="url(#lens_drip)" stroke="#0F172A" stroke-width="2"/>
  <ellipse cx="72" cy="52" rx="10" ry="7" fill="url(#lens_drip)" stroke="#0F172A" stroke-width="2"/>
  <line x1="58" y1="52" x2="62" y2="52" stroke="#0F172A" stroke-width="2"/>
  <line x1="43" y1="50" x2="49" y2="50" stroke="#FFFFFF" stroke-width="1.5" stroke-linecap="round" opacity="0.75"/>
  <line x1="67" y1="50" x2="73" y2="50" stroke="#FFFFFF" stroke-width="1.5" stroke-linecap="round" opacity="0.75"/>
  <path d="M53 68 Q60 73 67 68" stroke="#E11D48" stroke-width="3" stroke-linecap="round" fill="none"/>
</svg>
`;

// 7. TECH VISIONARY (AI & Code Innovator)
const TECH_VISIONARY_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
  <defs>
    <linearGradient id="bg_tech" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#020B14"/>
      <stop offset="60%" stop-color="#05192D"/>
      <stop offset="100%" stop-color="#01060D"/>
    </linearGradient>
  </defs>
  <rect width="120" height="120" rx="28" fill="url(#bg_tech)"/>
  <text x="14" y="24" fill="#00FFA3" font-size="7" font-family="monospace" opacity="0.4">&lt;dev&gt;</text>
  <text x="14" y="34" fill="#00B4D8" font-size="7" font-family="monospace" opacity="0.3">0101</text>
  <text x="88" y="24" fill="#00FFA3" font-size="7" font-family="monospace" opacity="0.4">AI://</text>
  <text x="86" y="34" fill="#00B4D8" font-size="7" font-family="monospace" opacity="0.3">npm i</text>
  <path d="M22 112 C22 92 36 84 50 82 L70 82 C84 84 98 92 98 112 Z" fill="#0F172A"/>
  <path d="M50 82 L60 98 L70 82" fill="none" stroke="#00FFA3" stroke-width="2" stroke-linecap="round"/>
  <rect x="52" y="70" width="16" height="16" rx="4" fill="#CBD5E1"/>
  <rect x="38" y="36" width="44" height="42" rx="20" fill="#E2E8F0"/>
  <path d="M34 40 C34 22 46 16 60 16 C76 16 86 24 86 40 C76 28 68 26 56 28 C44 28 38 34 34 40 Z" fill="#090D16"/>
  <rect x="36" y="46" width="22" height="15" rx="3" fill="#04121F" stroke="#00FFA3" stroke-width="2"/>
  <rect x="62" y="46" width="22" height="15" rx="3" fill="#04121F" stroke="#00FFA3" stroke-width="2"/>
  <line x1="58" y1="52" x2="62" y2="52" stroke="#00FFA3" stroke-width="2"/>
  <text x="39" y="56" fill="#00FFA3" font-size="5.5" font-family="monospace" font-weight="900">&lt;/&gt;</text>
  <text x="65" y="56" fill="#00B4D8" font-size="5.5" font-family="monospace" font-weight="900">GPT</text>
  <path d="M38 66 L44 66 L46 72" fill="none" stroke="#00FFA3" stroke-width="1.5" stroke-linecap="round" opacity="0.8"/>
  <circle cx="46" cy="72" r="1.5" fill="#00FFA3"/>
  <line x1="54" y1="70" x2="66" y2="70" stroke="#475569" stroke-width="2.5" stroke-linecap="round"/>
</svg>
`;

// 8. VLOG DIRECTOR (Cinematic Vlogs & Travel Storyteller)
const VLOG_DIRECTOR_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
  <defs>
    <linearGradient id="bg_vlog" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FF5E36"/>
      <stop offset="60%" stop-color="#7E004B"/>
      <stop offset="100%" stop-color="#1F002A"/>
    </linearGradient>
    <linearGradient id="lens_vlog" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FFE600"/>
      <stop offset="100%" stop-color="#FF007A"/>
    </linearGradient>
  </defs>
  <rect width="120" height="120" rx="28" fill="url(#bg_vlog)"/>
  <circle cx="20" cy="20" r="3" fill="#EF4444"/>
  <text x="26" y="22.5" fill="#FFFFFF" font-size="6.5" font-family="sans-serif" font-weight="900">REC</text>
  <rect x="86" y="14" width="22" height="11" rx="3" fill="rgba(0,0,0,0.5)"/>
  <text x="90" y="22" fill="#FFE600" font-size="6" font-family="sans-serif" font-weight="900">4K 60</text>
  <path d="M16 38 L16 32 L22 32" fill="none" stroke="#FFFFFF" stroke-width="1.5" opacity="0.6"/>
  <path d="M104 38 L104 32 L98 32" fill="none" stroke="#FFFFFF" stroke-width="1.5" opacity="0.6"/>
  <path d="M16 92 L16 98 L22 98" fill="none" stroke="#FFFFFF" stroke-width="1.5" opacity="0.6"/>
  <path d="M104 92 L104 98 L98 98" fill="none" stroke="#FFFFFF" stroke-width="1.5" opacity="0.6"/>
  <path d="M20 114 C20 92 34 84 48 82 L72 82 C86 84 100 92 100 114 Z" fill="#292524"/>
  <path d="M26 114 L84 82" stroke="#1C1917" stroke-width="7"/>
  <path d="M26 114 L84 82" stroke="#FFE600" stroke-width="2"/>
  <rect x="52" y="70" width="16" height="16" rx="4" fill="#FBBF24"/>
  <rect x="38" y="36" width="44" height="42" rx="20" fill="#FDE68A"/>
  <ellipse cx="60" cy="36" rx="30" ry="12" fill="#EA580C"/>
  <path d="M34 36 C34 20 44 14 60 14 C76 14 86 20 86 36 Z" fill="#C2410C"/>
  <rect x="32" y="32" width="56" height="7" rx="3.5" fill="#9A3412"/>
  <path d="M38 48 C38 46 44 46 48 46 C52 46 58 46 58 48 C58 58 54 62 48 62 C42 62 38 58 38 48 Z" fill="url(#lens_vlog)" stroke="#451A03" stroke-width="1.5"/>
  <path d="M62 48 C62 46 68 46 72 46 C76 46 82 46 82 48 C82 58 78 62 72 62 C66 62 62 58 62 48 Z" fill="url(#lens_vlog)" stroke="#451A03" stroke-width="1.5"/>
  <line x1="58" y1="48" x2="62" y2="48" stroke="#451A03" stroke-width="2"/>
  <line x1="39" y1="54" x2="57" y2="54" stroke="#FFE600" stroke-width="1"/>
  <line x1="63" y1="54" x2="81" y2="54" stroke="#FFE600" stroke-width="1"/>
  <path d="M53 69 Q60 74 67 69" stroke="#78350F" stroke-width="2.5" stroke-linecap="round" fill="none"/>
</svg>
`;

// 9. SOUND ALCHEMIST (Music, Beatdrops & Audio Trends)
const SOUND_ALCHEMIST_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
  <defs>
    <linearGradient id="bg_sound" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#2E0854"/>
      <stop offset="50%" stop-color="#4A0E4E"/>
      <stop offset="100%" stop-color="#0D031A"/>
    </linearGradient>
    <linearGradient id="eq_sound" x1="0%" y1="100%" x2="0%" y2="0%">
      <stop offset="0%" stop-color="#00FFA3"/>
      <stop offset="50%" stop-color="#FF00AA"/>
      <stop offset="100%" stop-color="#00E5FF"/>
    </linearGradient>
  </defs>
  <rect width="120" height="120" rx="28" fill="url(#bg_sound)"/>
  <rect x="16" y="32" width="3" height="18" rx="1.5" fill="url(#eq_sound)"/>
  <rect x="22" y="24" width="3" height="26" rx="1.5" fill="url(#eq_sound)"/>
  <rect x="28" y="16" width="3" height="34" rx="1.5" fill="url(#eq_sound)"/>
  <rect x="90" y="18" width="3" height="32" rx="1.5" fill="url(#eq_sound)"/>
  <rect x="96" y="26" width="3" height="24" rx="1.5" fill="url(#eq_sound)"/>
  <rect x="102" y="34" width="3" height="16" rx="1.5" fill="url(#eq_sound)"/>
  <path d="M26 52 C26 26 40 18 60 18 C80 18 94 26 94 52" fill="none" stroke="#FF00AA" stroke-width="6" stroke-linecap="round"/>
  <path d="M22 112 C22 92 36 84 50 82 L70 82 C84 84 98 92 98 112 Z" fill="#180B2B"/>
  <path d="M50 82 L60 102 L70 82" stroke="#00FFA3" stroke-width="2"/>
  <rect x="52" y="70" width="16" height="16" rx="4" fill="#D8B4FE"/>
  <rect x="38" y="36" width="44" height="42" rx="20" fill="#E9D5FF"/>
  <path d="M34 40 C34 22 46 16 60 16 C76 16 86 24 86 40 C76 28 68 26 56 28 C44 28 38 34 34 40 Z" fill="#3B0764"/>
  <path d="M42 28 C50 20 62 20 70 26 C64 24 52 24 42 28 Z" fill="#FF00AA"/>
  <rect x="36" y="46" width="48" height="16" rx="4" fill="#090314" stroke="#FF00AA" stroke-width="2"/>
  <path d="M38 54 Q44 48 50 54 T62 54 T74 54 T82 54" fill="none" stroke="#00FFA3" stroke-width="2.5" stroke-linecap="round"/>
  <circle cx="24" cy="54" r="11" fill="#180B2B" stroke="#00FFA3" stroke-width="2"/>
  <circle cx="24" cy="54" r="6" fill="#090314"/>
  <circle cx="24" cy="54" r="2" fill="#FF00AA"/>
  <circle cx="96" cy="54" r="11" fill="#180B2B" stroke="#00FFA3" stroke-width="2"/>
  <circle cx="96" cy="54" r="6" fill="#090314"/>
  <circle cx="96" cy="54" r="2" fill="#FF00AA"/>
  <path d="M53 69 Q60 74 67 69" stroke="#581C87" stroke-width="2.5" stroke-linecap="round" fill="none"/>
</svg>
`;

// 10. ESPORTS TITAN (Gaming Speedrunner & Tournament Champ)
const ESPORTS_TITAN_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
  <defs>
    <linearGradient id="bg_esport" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#0B132B"/>
      <stop offset="50%" stop-color="#1C2541"/>
      <stop offset="100%" stop-color="#080C1A"/>
    </linearGradient>
    <linearGradient id="neon_esport" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#FF3366"/>
      <stop offset="100%" stop-color="#00F0FF"/>
    </linearGradient>
  </defs>
  <rect width="120" height="120" rx="28" fill="url(#bg_esport)"/>
  <text x="46" y="24" fill="#FF3366" font-size="10" font-family="sans-serif">♥♥♥</text>
  <polygon points="34,22 42,40 28,36" fill="#FF3366"/>
  <polygon points="86,22 78,40 92,36" fill="#00F0FF"/>
  <path d="M30 52 C30 28 42 20 60 20 C78 20 90 28 90 52" fill="none" stroke="#3A506B" stroke-width="6" stroke-linecap="round"/>
  <path d="M22 112 C22 92 36 84 50 82 L70 82 C84 84 98 92 98 112 Z" fill="#0B132B"/>
  <polygon points="60,82 52,106 68,106" fill="url(#neon_esport)"/>
  <rect x="52" y="70" width="16" height="16" rx="4" fill="#FFE0B2"/>
  <rect x="38" y="36" width="44" height="42" rx="20" fill="#FFF3E0"/>
  <path d="M34 40 C34 22 46 18 60 18 C76 18 86 24 86 40 C76 30 68 28 60 32 C52 28 42 32 34 40 Z" fill="#1C2541"/>
  <rect x="36" y="46" width="48" height="16" rx="4" fill="#0B132B" stroke="url(#neon_esport)" stroke-width="2"/>
  <circle cx="48" cy="54" r="4" fill="none" stroke="#00F0FF" stroke-width="1.5"/>
  <circle cx="48" cy="54" r="1.5" fill="#FF3366"/>
  <circle cx="72" cy="54" r="4" fill="none" stroke="#FF3366" stroke-width="1.5"/>
  <circle cx="72" cy="54" r="1.5" fill="#00F0FF"/>
  <rect x="20" y="44" width="12" height="22" rx="6" fill="#FF3366"/>
  <rect x="88" y="44" width="12" height="22" rx="6" fill="#00F0FF"/>
  <path d="M53 69 Q60 73 67 69" stroke="#B45309" stroke-width="2.5" stroke-linecap="round" fill="none"/>
</svg>
`;

export const PERSONA_AVATAR_PRESETS: AvatarPreset[] = [
  {
    id: 'av_reels',
    label: 'Reels Prodigy',
    tagline: 'Hook • 9:16 Frame • Trending Audio',
    color: '#00F0FF',
    contentType: 'Reels & TikTok Viral',
    badge: '⚡ Viral Creator',
    category: 'viral',
    description: 'Always chasing the next 10M-view viral hook with neon ring light aesthetic & dynamic transitions.',
    suggestedCatchphrase: 'Hooked in 3 seconds or your view back ⚡',
    url: svgToUri(REELS_PRODIGY_SVG)
  },
  {
    id: 'av_stream',
    label: 'Stream Master',
    tagline: 'RGB Studio • 60 FPS • Chat Hype',
    color: '#9146FF',
    contentType: 'Twitch & Kick Live',
    badge: '🟣 Live Streamer',
    category: 'live',
    description: 'High-octane live entertainer broadcasting daily grinds with custom RGB rigs and interactive chat raids.',
    suggestedCatchphrase: 'Chat is this real?! POG in the chat 🔥',
    url: svgToUri(STREAM_MASTER_SVG)
  },
  {
    id: 'av_meme',
    label: 'Meme Alchemist',
    tagline: 'Shitposts • Ratio • Pixel Shades',
    color: '#FFD700',
    contentType: 'Viral Memes & X Posts',
    badge: '🔥 Meme Lord',
    category: 'viral',
    description: 'Master of viral irony, surreal cultural shitposts, and 8-bit shades that ratio the internet.',
    suggestedCatchphrase: 'I don’t make the memes, the memes make me 🕶️',
    url: svgToUri(MEME_ALCHEMIST_SVG)
  },
  {
    id: 'av_gymtok',
    label: 'GymTok Beast',
    tagline: 'PR Day • High Energy • Discipline',
    color: '#FF3838',
    contentType: 'Fitness & Physical Feats',
    badge: '💪 GymTok Icon',
    category: 'lifestyle',
    description: 'Relentless fitness influencer inspiring the orbit with brutal workout challenges, PRs, and discipline.',
    suggestedCatchphrase: 'Light weight baby! One more rep! 💥',
    url: svgToUri(GYMTOK_BEAST_SVG)
  },
  {
    id: 'av_podcast',
    label: 'Hot Takes Host',
    tagline: 'Broadcast Mic • Deep Talk • Unfiltered',
    color: '#FFB800',
    contentType: 'Podcasts & Spaces',
    badge: '🎙️ Podcast Voice',
    category: 'audio',
    description: 'Charismatic long-form debater with a broadcast condenser mic delivering hot takes and deep dives.',
    suggestedCatchphrase: 'Let me cook... this take might get me cancelled 🎙️',
    url: svgToUri(HOT_TAKES_HOST_SVG)
  },
  {
    id: 'av_drip',
    label: 'Drip Stylist',
    tagline: 'GRWM • Hypebeast • Aesthetic OOTD',
    color: '#F472B6',
    contentType: 'Fashion & GRWM Trends',
    badge: '✨ Drip Trendsetter',
    category: 'lifestyle',
    description: 'Streetwear curator setting aesthetics with vintage sunglasses, puffer drip, and hyperpop colorways.',
    suggestedCatchphrase: 'Fit check passed. Aesthetic on point 💅',
    url: svgToUri(DRIP_STYLIST_SVG)
  },
  {
    id: 'av_ai',
    label: 'AI Visionary',
    tagline: 'Prompt Engineering • Future Tech • Coder',
    color: '#00FFA3',
    contentType: 'Tech, AI & Code Demos',
    badge: '🤖 Tech Visionary',
    category: 'tech',
    description: 'Pioneering technologist building in public, experimenting with generative AI and futuristic cyber stacks.',
    suggestedCatchphrase: 'Shipping code faster than AI can hallucinate 🚀',
    url: svgToUri(TECH_VISIONARY_SVG)
  },
  {
    id: 'av_vlog',
    label: 'Vlog Director',
    tagline: '4K Cinematic • Golden Hour • Story',
    color: '#FF5E36',
    contentType: 'Cinematic Vlogs & Travel',
    badge: '🎬 Storyteller',
    category: 'viral',
    description: 'Visual storyteller with camera viewfinder eyes, capturing golden hour aesthetics and daily adventures.',
    suggestedCatchphrase: 'Every day is a movie, just gotta frame it 🎥',
    url: svgToUri(VLOG_DIRECTOR_SVG)
  },
  {
    id: 'av_sound',
    label: 'Sound Alchemist',
    tagline: '808 Bass • Viral Sounds • Audio Drops',
    color: '#FF00AA',
    contentType: 'Music, Beats & Lip Sync',
    badge: '🎵 Beat Creator',
    category: 'audio',
    description: 'Audio wizard crafting original viral soundbites, bass drops, and earworms for trending creators.',
    suggestedCatchphrase: 'Use this sound before it blows up 🎶',
    url: svgToUri(SOUND_ALCHEMIST_SVG)
  },
  {
    id: 'av_speedrun',
    label: 'Esports Titan',
    tagline: 'Speedruns • Ranked Grind • World Record',
    color: '#00F0FF',
    contentType: 'Competitive Esports & Gaming',
    badge: '🎮 Pro Gamer',
    category: 'live',
    description: 'Competitive speedrunner and tournament champion breaking world records on max difficulty.',
    suggestedCatchphrase: 'GG ez. World Record run incoming 🏆',
    url: svgToUri(ESPORTS_TITAN_SVG)
  }
];

export const DEFAULT_PERSONA_AVATAR = PERSONA_AVATAR_PRESETS[0].url;
