import type { Challenge, User, Achievement, ActivityEvent, CommunityProof, NotificationItem } from '../types';
import { DEFAULT_PERSONA_AVATAR } from '../utils/personaAvatars';
import { generateSeedChallenges } from './seedChallenges';

/** ISO timestamp for `minutes` in the past, so seed data renders as accurate
 *  relative time and groups by real calendar day (Phase 9). */
const minutesAgoIso = (minutes: number): string =>
  new Date(Date.now() - minutes * 60000).toISOString();

export const INITIAL_USER: User = {
  id: 'usr_guest_01',
  username: 'guest',
  displayName: 'Guest Orbiter',
  avatar: DEFAULT_PERSONA_AVATAR,
  bio: 'New to SocialOP ✨ Ready for social challenges!',
  level: 1,
  xp: 0,
  nextLevelXp: 100,
  streakDays: 0,
  streakFrozen: false,
  streakFreezeCount: 1,
  creatorCredits: 0,
  creatorScore: 0,
  creatorUnlocked: false,
  completedChallengesCount: 0,
  createdChallengesCount: 0,
  totalParticipantsSum: 0,
  age: 18,
  interests: ['fun', 'creative', 'social'],
  isGuest: true,
  authProvider: 'google',
  loginMethods: [],
  connectedAccounts: [
    {
      platform: 'instagram',
      username: '',
      isConnected: false,
      isPublic: false
    },
    {
      platform: 'tiktok',
      username: '',
      isConnected: false,
      isPublic: false
    },
    {
      platform: 'youtube',
      username: '',
      isConnected: false,
      isPublic: false
    },
    {
      platform: 'x',
      username: '',
      isConnected: false,
      isPublic: false
    }
  ]
};

/**
 * A deep-enough copy of the guest user to be safe to mutate.
 *
 * `INITIAL_USER` holds two arrays — `loginMethods` and `connectedAccounts` — so
 * `{ ...INITIAL_USER }` shares them. A handle connected during one guest session
 * was mutating that shared object, which meant it survived into the module
 * constant and reappeared in the *next* guest session. Every reset path (logout,
 * account deletion, database reset, full data reset) goes through here instead.
 */
export const freshGuestUser = (): User => ({
  ...INITIAL_USER,
  loginMethods: [...(INITIAL_USER.loginMethods ?? [])],
  connectedAccounts: (INITIAL_USER.connectedAccounts ?? []).map((account) => ({ ...account })),
});

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'notif_seed_1',
    type: 'milestone',
    category: 'challenge',
    title: 'Welcome to SocialOP! 🚀',
    message: 'Accept your first social mission, post your proof link, and start climbing the global ranks.',
    timestamp: minutesAgoIso(1),
    read: false,
    icon: '✨',
    actionView: 'home',
    actionLabel: 'Explore Missions'
  },
  {
    id: 'notif_seed_2',
    type: 'streak_risk',
    category: 'streak',
    title: 'Streak Multiplier Active 🔥',
    message: 'Your 1-day orbit streak is live! Complete a challenge today to keep your XP multiplier growing.',
    timestamp: minutesAgoIso(120),
    read: false,
    icon: '⚡',
    actionView: 'home',
    actionLabel: 'Keep Streak'
  },
  {
    id: 'notif_seed_3',
    type: 'trending',
    category: 'system',
    title: 'Decentralized Proofs Enabled 🌐',
    message: 'Public verification active for Instagram, TikTok, YouTube, and X.',
    timestamp: minutesAgoIso(60 * 26),
    read: true,
    icon: '🛡️',
    actionView: 'discovery',
    actionLabel: 'Learn More'
  }
];

export const INITIAL_COMMUNITY_PROOFS: CommunityProof[] = [];

export const INITIAL_CHALLENGES: Challenge[] = generateSeedChallenges();

export const INITIAL_ACHIEVEMENTS: Achievement[] = [
  {
    id: 'ach_01',
    title: 'First Step',
    description: 'Completed your very first challenge.',
    icon: '⚡',
    progress: 0,
    maxProgress: 1,
    isUnlocked: false,
    rewardXp: 50
  },
  {
    id: 'ach_02',
    title: '7 Day Streak',
    description: 'Stay active for 7 days in a row.',
    icon: '🔥',
    progress: 0,
    maxProgress: 7,
    isUnlocked: false,
    rewardXp: 150
  },
  {
    id: 'ach_03',
    title: 'Challenge Maker',
    description: 'Created your first community challenge.',
    icon: '🎯',
    progress: 0,
    maxProgress: 1,
    isUnlocked: false,
    rewardXp: 100
  },
  {
    id: 'ach_04',
    title: '1K Participants',
    description: 'Had 1,000+ people accept your created challenges.',
    icon: '🚀',
    progress: 0,
    maxProgress: 1000,
    isUnlocked: false,
    rewardXp: 300
  },
  {
    id: 'ach_05',
    title: 'Top Creator',
    description: 'Reach a Creator Score of 90 or higher.',
    icon: '⭐',
    progress: 0,
    maxProgress: 90,
    isUnlocked: false,
    rewardXp: 500
  },
  {
    id: 'ach_06',
    title: 'Social Butterfly',
    description: 'Complete challenges across 4 different platforms.',
    icon: '🦋',
    progress: 0,
    maxProgress: 4,
    isUnlocked: false,
    rewardXp: 200
  },
  {
    id: 'ach_07',
    title: 'Viral Sensation',
    description: 'Have a created challenge reach 5,000 completions.',
    icon: '🌟',
    progress: 0,
    maxProgress: 5000,
    isUnlocked: false,
    rewardXp: 400
  },
  {
    id: 'ach_08',
    title: 'Streak Titan',
    description: 'Maintain a 14-day daily challenge streak.',
    icon: '🏆',
    progress: 0,
    maxProgress: 14,
    isUnlocked: false,
    rewardXp: 600
  }
];

export const INITIAL_ACTIVITIES: ActivityEvent[] = [];

export const PLATFORM_CONFIGS = {
  universal: {
    name: 'Any Platform',
    platform: 'universal' as const,
    icon: 'Globe',
    color: '#6D3DF5',
    bgColor: 'rgba(109, 61, 245, 0.12)',
    domainPatterns: [/https?:\/\//i],
    placeholderUrl: 'https://...'
  },
  instagram: {
    name: 'Instagram',
    platform: 'instagram' as const,
    icon: 'Instagram',
    color: '#E1306C',
    bgColor: 'rgba(225, 48, 108, 0.12)',
    domainPatterns: [/instagram\.com/i, /instagr\.am/i],
    placeholderUrl: 'https://instagram.com/p/...'
  },
  snapchat: {
    name: 'Snapchat',
    platform: 'snapchat' as const,
    icon: 'Ghost',
    color: '#FFFC00',
    bgColor: 'rgba(255, 252, 0, 0.2)',
    domainPatterns: [/snapchat\.com/i],
    placeholderUrl: 'https://snapchat.com/t/...'
  },
  facebook: {
    name: 'Facebook',
    platform: 'facebook' as const,
    icon: 'Facebook',
    color: '#1877F2',
    bgColor: 'rgba(24, 119, 242, 0.12)',
    domainPatterns: [/facebook\.com/i, /fb\.watch/i, /fb\.com/i, /m\.facebook\.com/i],
    placeholderUrl: 'https://facebook.com/story.php?...'
  },
  x: {
    name: 'X (Twitter)',
    platform: 'x' as const,
    icon: 'Twitter',
    color: '#1DA1F2',
    bgColor: 'rgba(29, 161, 242, 0.15)',
    domainPatterns: [/x\.com/i, /twitter\.com/i],
    placeholderUrl: 'https://x.com/username/status/...'
  },
  tiktok: {
    name: 'TikTok (Where Legal)',
    platform: 'tiktok' as const,
    icon: 'Video',
    color: '#00F2FE',
    bgColor: 'rgba(0, 242, 254, 0.15)',
    domainPatterns: [/tiktok\.com/i, /vm\.tiktok\.com/i],
    placeholderUrl: 'https://tiktok.com/@user/video/...',
    isRestrictedRegion: true,
    legalNotice: 'Available where legally permitted'
  },
  youtube: {
    name: 'YouTube',
    platform: 'youtube' as const,
    icon: 'Youtube',
    color: '#FF0000',
    bgColor: 'rgba(255, 0, 0, 0.12)',
    domainPatterns: [/youtube\.com/i, /youtu\.be/i],
    placeholderUrl: 'https://youtube.com/shorts/...'
  },
  reddit: {
    name: 'Reddit',
    platform: 'reddit' as const,
    icon: 'MessageSquare',
    color: '#FF4500',
    bgColor: 'rgba(255, 69, 0, 0.12)',
    domainPatterns: [/reddit\.com/i],
    placeholderUrl: 'https://reddit.com/r/...'
  },
  threads: {
    name: 'Threads',
    platform: 'threads' as const,
    icon: 'AtSign',
    color: '#F8FAFC',
    bgColor: 'rgba(255, 255, 255, 0.12)',
    domainPatterns: [/threads\.net/i],
    placeholderUrl: 'https://threads.net/@user/post/...'
  },
  other: {
    name: 'Social Media',
    platform: 'other' as const,
    icon: 'Globe',
    color: '#6D3DF5',
    bgColor: 'rgba(109, 61, 245, 0.12)',
    domainPatterns: [/https?:\/\//i],
    placeholderUrl: 'https://...'
  }
};
