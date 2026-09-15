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
 *
 * The avatar artwork lives as static SVG files under `public/personas/` and is
 * referenced by URL (Phase 10). Previously each SVG was inlined as an encoded
 * data-URI string, adding ~28 kB to the main JS bundle; serving them as static
 * assets keeps them out of the bundle and lets the browser cache them.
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

// Resolve against Vite's configured base URL so avatars load correctly when the
// app is served from a sub-path.
const personaUrl = (file: string): string => `${import.meta.env.BASE_URL}personas/${file}`;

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
    url: personaUrl('reels-prodigy.svg')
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
    url: personaUrl('stream-master.svg')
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
    url: personaUrl('meme-alchemist.svg')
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
    url: personaUrl('gymtok-beast.svg')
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
    url: personaUrl('hot-takes-host.svg')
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
    url: personaUrl('drip-stylist.svg')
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
    url: personaUrl('tech-visionary.svg')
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
    url: personaUrl('vlog-director.svg')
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
    url: personaUrl('sound-alchemist.svg')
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
    url: personaUrl('esports-titan.svg')
  }
];

export const DEFAULT_PERSONA_AVATAR = PERSONA_AVATAR_PRESETS[0].url;
