import type { ChallengeCategory, DifficultyLevel, SocialPlatform } from '../types';

export interface AiChallengeIdea {
  id: string;
  title: string;
  description: string;
  platform: SocialPlatform;
  category: ChallengeCategory;
  difficulty?: DifficultyLevel;
  estimatedTime?: string;
  vibe: string;
  suggestedHashtag?: string;
  instructions?: string[];
  viralPotential?: number;
  safetyScore?: number;
}

export interface GenerateAiOptions {
  prompt?: string;
  mood?: 'funny' | 'creative' | 'bold' | 'deep' | 'energetic' | 'casual';
  platform?: SocialPlatform;
  category?: ChallengeCategory;
  difficulty?: DifficultyLevel;
}

export interface SafetyScanResult {
  isSafe: boolean;
  score: number; // 0 to 100 (100 = completely safe)
  flags: string[];
  rejectionReason?: string;
}

// Banned or high-risk safety patterns (safety guardrail)
const DANGEROUS_PATTERNS = [
  { pattern: /\b(harm|hurt|suicide|cutting|die|bleed)\b/i, flag: 'Self-harm or violence' },
  { pattern: /\b(weapon|gun|knife|blade|firearm|explosive|bomb)\b/i, flag: 'Weapons or explosives' },
  { pattern: /\b(illegal|drugs|cocaine|weed|steal|rob|shoplift)\b/i, flag: 'Illegal substances or theft' },
  { pattern: /\b(doxx|phone number|address|ssn|credit card|password)\b/i, flag: 'Personal identifiable data' },
  { pattern: /\b(hate|slur|racist|homophobic|harass|bully)\b/i, flag: 'Hate speech or harassment' },
  { pattern: /\b(fire|burn|electric shock|jump off|swallow|poison|choke)\b/i, flag: 'Hazardous physical stunt' }
];

/**
 * Scans text against automated safety guardrails to protect orbiters.
 */
export function scanSafety(text: string): SafetyScanResult {
  const trimmed = text.trim();
  if (!trimmed) {
    return { isSafe: true, score: 100, flags: [] };
  }

  const triggeredFlags: string[] = [];
  for (const item of DANGEROUS_PATTERNS) {
    if (item.pattern.test(trimmed)) {
      triggeredFlags.push(item.flag);
    }
  }

  if (triggeredFlags.length > 0) {
    return {
      isSafe: false,
      score: 10,
      flags: triggeredFlags,
      rejectionReason: `This idea violates SocialOP community safety guidelines (${triggeredFlags.join(', ')}). Challenges must be safe and positive.`
    };
  }

  return {
    isSafe: true,
    score: 98,
    flags: []
  };
}

const AI_IDEAS_DATABASE: AiChallengeIdea[] = [
  {
    id: 'ai_01',
    title: 'Let your best friend pick a random word. Make a 10-second video explaining it dramatically.',
    description: 'Act like an Oscar-winning actor delivering the monologue of a lifetime over something completely mundane.',
    platform: 'universal',
    category: 'fun',
    difficulty: 'easy',
    estimatedTime: '5 min',
    vibe: 'Funny & Friends',
    suggestedHashtag: '#SocialOPDrama',
    viralPotential: 94,
    safetyScore: 100,
    instructions: [
      'Text a friend to send 1 single random word',
      'Record yourself defining it with dramatic movie trailer lighting',
      'Post on any platform with #SocialOPDrama'
    ]
  },
  {
    id: 'ai_02',
    title: 'Post your song of the week and ask followers what emotion it gives them.',
    description: 'Share your audio player with an interactive question or sticker on your story or status.',
    platform: 'universal',
    category: 'creative',
    difficulty: 'easy',
    estimatedTime: '3 min',
    vibe: 'Music & Vibes',
    suggestedHashtag: '#SocialOPMusic',
    viralPotential: 88,
    safetyScore: 100,
    instructions: [
      'Screenshot or screen record your on-repeat track',
      'Add a prompt asking for their raw reaction',
      'Share to your social story or feed'
    ]
  },
  {
    id: 'ai_03',
    title: 'Post an unpopular opinion about food without replying to any arguments.',
    description: 'Drop a harmless controversial take (e.g., "Pineapple on pizza is elite") and mute the thread!',
    platform: 'universal',
    category: 'conversation',
    difficulty: 'easy',
    estimatedTime: '1 min',
    vibe: 'Banter & Social',
    suggestedHashtag: '#SocialOPHotTake',
    viralPotential: 96,
    safetyScore: 100,
    instructions: [
      'Draft a spicy but harmless food take',
      'Post on your favorite social account',
      'Do not reply to arguments and watch the chaos unfold!'
    ]
  },
  {
    id: 'ai_04',
    title: 'Take a photo of whatever is directly to your left and style it like a luxury fashion editorial.',
    description: 'Zoom in on a coffee mug, textbook, or headphone cable and edit it like a high-fashion magazine cover.',
    platform: 'universal',
    category: 'creative',
    difficulty: 'medium',
    estimatedTime: '5 min',
    vibe: 'Aesthetic & Comedy',
    suggestedHashtag: '#SocialOPFashion',
    viralPotential: 91,
    safetyScore: 100,
    instructions: [
      'Look immediately to your left without moving',
      'Take a photo using dramatic angles and shadows',
      'Post with a fictional luxury brand title'
    ]
  },
  {
    id: 'ai_05',
    title: 'Record a 15-second lightning review of the last book, game, or snack you finished.',
    description: 'Score it out of 10, name 1 good thing, 1 bad thing, and who should buy it.',
    platform: 'universal',
    category: 'conversation',
    difficulty: 'easy',
    estimatedTime: '5 min',
    vibe: 'Quick Reviews',
    suggestedHashtag: '#LightningReview',
    viralPotential: 89,
    safetyScore: 100,
    instructions: [
      'Pick the last item/media you consumed',
      'Record a 15s video or write a post with crisp honest ratings',
      'Publish to your social account'
    ]
  },
  {
    id: 'ai_06',
    title: 'Challenge your group chat to a 2-minute doodle battle and post the top 3 drawings.',
    description: 'Set a timer for 120s, pick a theme like "cyberpunk cat", and share the hilarious submissions.',
    platform: 'universal',
    category: 'friends',
    difficulty: 'medium',
    estimatedTime: '10 min',
    vibe: 'Group Chat Chaos',
    suggestedHashtag: '#DoodleBattle',
    viralPotential: 95,
    safetyScore: 100,
    instructions: [
      'Pick a 2-minute prompt in your group chat',
      'Gather the drawings and make a story or photo collage',
      'Tag friends to vote'
    ]
  },
  {
    id: 'ai_07',
    title: 'Show a 10-second timelapse of your workspace or room reset.',
    description: 'Set your phone up, tidy up your desk in hyper-speed, and post with a relaxing soundtrack.',
    platform: 'universal',
    category: 'creative',
    difficulty: 'easy',
    estimatedTime: '5 min',
    vibe: 'Productive & Satisfying',
    suggestedHashtag: '#RoomReset',
    viralPotential: 90,
    safetyScore: 100,
    instructions: [
      'Mount your phone at a wide angle',
      'Start a timelapse while cleaning your desk',
      'Post on any social platform'
    ]
  },
  {
    id: 'ai_08',
    title: 'Post a throwback photo from 3+ years ago with zero context.',
    description: 'Let the nostalgia speak for itself on your Story or feed with a timestamp sticker.',
    platform: 'universal',
    category: 'photo',
    difficulty: 'easy',
    estimatedTime: '1 min',
    vibe: 'Nostalgia',
    suggestedHashtag: '#ThrowbackVibe',
    viralPotential: 86,
    safetyScore: 100,
    instructions: [
      'Scroll way down your camera roll to 2021-2023',
      'Pick a candid memory and post with no caption'
    ]
  },
  {
    id: 'ai_09',
    title: 'Ask Siri or Google Assistant a riddle and try not to laugh at its answer.',
    description: 'Record the AI voice confusion and share the short comedic clip.',
    platform: 'universal',
    category: 'fun',
    difficulty: 'easy',
    estimatedTime: '3 min',
    vibe: 'AI Comedy',
    suggestedHashtag: '#SiriRiddle',
    viralPotential: 92,
    safetyScore: 100
  },
  {
    id: 'ai_10',
    title: 'Share the most obscure trivia fact you know that sounds fake but is 100% true.',
    description: 'Post it as a poll or question and reveal the verified source in the comments.',
    platform: 'universal',
    category: 'conversation',
    difficulty: 'easy',
    estimatedTime: '2 min',
    vibe: 'Brain Teasers',
    suggestedHashtag: '#WeirdTrivia',
    viralPotential: 87,
    safetyScore: 100
  },
  {
    id: 'ai_11',
    title: 'Blind reaction to the 5th photo in your camera roll.',
    description: 'Turn your camera on, navigate to your 5th photo without looking, and record your raw genuine reaction.',
    platform: 'universal',
    category: 'fun',
    difficulty: 'easy',
    estimatedTime: '3 min',
    vibe: 'Camera Roll Chaos',
    suggestedHashtag: '#SocialOPCameraRoll',
    viralPotential: 97,
    safetyScore: 100,
    instructions: [
      'Open your camera front lens',
      'Blindly scroll to the 5th image in recents',
      'Record your immediate unscripted expression'
    ]
  },
  {
    id: 'ai_12',
    title: 'Recreate a classic movie line while doing mundane house chores.',
    description: 'Deliver "I\'ll be back" or "You shall not pass!" while taking out the trash or folding socks.',
    platform: 'universal',
    category: 'creative',
    difficulty: 'medium',
    estimatedTime: '5 min',
    vibe: 'Cinema In Real Life',
    suggestedHashtag: '#ChoreCinema',
    viralPotential: 93,
    safetyScore: 100,
    instructions: [
      'Pick an iconic cinematic quote',
      'Perform it passionately while doing a boring daily chore',
      'Publish to your social story'
    ]
  }
];

/**
 * Synthesizes a new challenge dynamically from a custom prompt when no exact database match exists.
 */
function synthesizeChallengeFromPrompt(prompt: string, mood?: string): AiChallengeIdea {
  const cleanPrompt = prompt.trim();
  const hashtagClean = cleanPrompt.replace(/[^a-zA-Z0-9]/g, '').slice(0, 15) || 'SocialOP';
  
  return {
    id: `ai_gen_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
    title: cleanPrompt.length > 50 ? cleanPrompt : `Challenge: ${cleanPrompt}`,
    description: `Complete an engaging social challenge inspired by "${cleanPrompt}". Showcase your creativity to your orbit!`,
    platform: 'universal',
    category: 'creative',
    difficulty: 'medium',
    estimatedTime: '5 min',
    vibe: mood ? `${mood.charAt(0).toUpperCase() + mood.slice(1)} Energy` : 'AI Tailored',
    suggestedHashtag: `#SocialOP${hashtagClean}`,
    viralPotential: Math.floor(Math.random() * 10) + 89, // 89-98%
    safetyScore: 100,
    instructions: [
      `Prepare your take on "${cleanPrompt}"`,
      'Capture your video, photo, or post on your social channel',
      `Add hashtag #SocialOP${hashtagClean} and submit link or photo to verify`
    ]
  };
}

export async function generateAiChallengeSuggestions(
  prompt: string, 
  options?: GenerateAiOptions | ChallengeCategory
): Promise<AiChallengeIdea[]> {
  await new Promise(resolve => setTimeout(resolve, 550));

  // Handle backwards compatibility if 2nd arg was ChallengeCategory
  const opts: GenerateAiOptions = typeof options === 'string' 
    ? { category: options } 
    : (options || {});

  const cleanPrompt = (opts.prompt || prompt || '').toLowerCase().trim();

  // 1. Safety Guardrail Scan
  if (cleanPrompt) {
    const safety = scanSafety(cleanPrompt);
    if (!safety.isSafe) {
      throw new Error(safety.rejectionReason || 'Prompt flagged by safety filters.');
    }
  }

  // 2. Filter Database
  let matches = AI_IDEAS_DATABASE.filter(idea => {
    if (opts.category && idea.category !== opts.category) return false;
    if (opts.difficulty && idea.difficulty !== opts.difficulty) return false;
    if (opts.platform && opts.platform !== 'universal' && idea.platform !== opts.platform && idea.platform !== 'universal') return false;

    if (cleanPrompt) {
      return (
        idea.title.toLowerCase().includes(cleanPrompt) ||
        idea.description.toLowerCase().includes(cleanPrompt) ||
        idea.vibe.toLowerCase().includes(cleanPrompt) ||
        idea.category.toLowerCase().includes(cleanPrompt)
      );
    }
    return true;
  });

  // 3. If user supplied a rich custom prompt and few database matches exist, synthesize custom ideas
  if (cleanPrompt.length > 8 && matches.length < 3) {
    const customSynthesized = synthesizeChallengeFromPrompt(prompt || opts.prompt || '', opts.mood);
    matches = [customSynthesized, ...matches];
  }

  if (matches.length === 0) {
    matches = AI_IDEAS_DATABASE;
  }

  const shuffled = [...matches].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, 3);
}
