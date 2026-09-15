import type { Challenge, SocialPlatform } from '../types';
import { leaderboardService } from './leaderboardService';

export interface PlatformShareConfig {
  platform: SocialPlatform | 'whatsapp' | 'generic';
  name: string;
  iconColor: string;
  bgColor: string;
  shareUrlTemplate: (url: string, text: string) => string;
  formatText: (challenge: Challenge, isCreator: boolean) => string;
  isDirectLinkSupported: boolean;
}

const STORAGE_KEY_SHARES = 'socialop_shares_v1';

class ShareService {
  private shareCounts: Record<string, number> = {};

  constructor() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_SHARES) || localStorage.getItem('chally_shares_v1');
      if (saved) {
        this.shareCounts = JSON.parse(saved);
      }
    } catch {
      this.shareCounts = {};
    }
  }

  public getCanonicalUrl(challengeId: string): string {
    const origin = typeof window !== 'undefined' ? window.location.origin : 'https://socialop.app';
    // Encode the id so any special characters can't break the fragment (A77).
    return `${origin}/#challenge=${encodeURIComponent(challengeId)}`;
  }

  public trackShare(challengeId: string, _platform: string): number {
    // Count only real shares from this client; start from zero (no fake baseline).
    this.shareCounts[challengeId] = (this.shareCounts[challengeId] || 0) + 1;
    try {
      localStorage.setItem(STORAGE_KEY_SHARES, JSON.stringify(this.shareCounts));
    } catch { }
    // Progress the "Social Connector" daily quest (quest_02) on any real share.
    leaderboardService.recordQuestSignal('quest_02');
    return this.shareCounts[challengeId];
  }

  public getShareCount(challengeId: string): number {
    // Real tracked count only. No id-hash-derived fake baseline.
    return this.shareCounts[challengeId] ?? 0;
  }

  public generateShareText(challenge: Challenge, platform: SocialPlatform | 'whatsapp' | 'generic', isCreator: boolean = false): string {
    const title = challenge.title;
    const url = this.getCanonicalUrl(challenge.id);

    switch (platform) {
      case 'x':
        return isCreator
          ? `⚡ I just launched a new challenge on @SocialOP:\n"${title}"\n\nCan you beat it? Drop your proof! 👇\n${url} #SocialOPChallenge`
          : `🎯 Taking on this challenge on @SocialOP:\n"${title}"\n\nWho's in with me? 👇\n${url} #SocialOP`;

      case 'instagram':
        return isCreator
          ? `🔥 NEW CHALLENGE LIVE on @socialop: "${title}" ✨ Swipe up or tap link in bio to do it! #SocialOPChallenge #Viral`
          : `✨ Doing the "${title}" challenge on @socialop today! Who dares to try next? 📸 #SocialOPChallenge`;

      case 'snapchat':
        return isCreator
          ? `👻 Launched a new challenge on SocialOP: "${title}"! Tap to try it 💥`
          : `👻 Doing the "${title}" challenge on SocialOP! Can you do it? ⚡`;

      case 'tiktok':
        return isCreator
          ? `Launched this challenge on SocialOP: "${title}"! Duet this or drop your proof link 🔥 #SocialOP #Challenge #Viral`
          : `Taking on the "${title}" challenge on SocialOP! 🕺 Drop your proof #SocialOP`;

      case 'facebook':
        return isCreator
          ? `I just launched a fun new challenge on SocialOP: "${title}"! Join in and see if you can complete it: ${url}`
          : `I'm doing the "${title}" challenge on SocialOP! Who wants to do it with me? Check it out here: ${url}`;

      case 'whatsapp':
        return isCreator
          ? `⚡ Hey! I just launched a new social challenge on SocialOP: "${title}"! Can you complete it? Try it here: ${url}`
          : `🎯 Hey! Check out this fun challenge on SocialOP: "${title}"! Let's do it together: ${url}`;

      default:
        return isCreator
          ? `⚡ Check out my challenge on SocialOP: "${title}"! Complete it and verify your proof: ${url}`
          : `🎯 Found this cool challenge on SocialOP: "${title}"! Check it out: ${url}`;
    }
  }

  public getPlatformConfigs(challenge: Challenge, isCreator: boolean): PlatformShareConfig[] {
    return [
      {
        platform: 'x',
        name: 'X (Twitter)',
        iconColor: '#FFFFFF',
        bgColor: '#000000',
        isDirectLinkSupported: true,
        formatText: () => this.generateShareText(challenge, 'x', isCreator),
        shareUrlTemplate: (_url, text) =>
          `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`
      },
      {
        platform: 'whatsapp',
        name: 'WhatsApp',
        iconColor: '#FFFFFF',
        bgColor: '#25D366',
        isDirectLinkSupported: true,
        formatText: () => this.generateShareText(challenge, 'whatsapp', isCreator),
        shareUrlTemplate: (_url, text) =>
          `https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`
      },
      {
        platform: 'facebook',
        name: 'Facebook',
        iconColor: '#FFFFFF',
        bgColor: '#1877F2',
        isDirectLinkSupported: true,
        formatText: () => this.generateShareText(challenge, 'facebook', isCreator),
        shareUrlTemplate: (url) =>
          `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`
      },
      {
        platform: 'instagram',
        name: 'Instagram',
        iconColor: '#FFFFFF',
        bgColor: 'linear-gradient(45deg, #F58529, #DD2A7B, #8134AF, #515BD4)',
        isDirectLinkSupported: false,
        formatText: () => this.generateShareText(challenge, 'instagram', isCreator),
        shareUrlTemplate: () => 'https://www.instagram.com/'
      },
      {
        platform: 'snapchat',
        name: 'Snapchat',
        iconColor: '#000000',
        bgColor: '#fefefeff',
        isDirectLinkSupported: false,
        formatText: () => this.generateShareText(challenge, 'snapchat', isCreator),
        // Snapchat has no web share-intent; the ShareModal copies the caption and
        // opens the app. (Was a snapchat://creativeKit deep link that is dead on
        // web/desktop — A76.)
        shareUrlTemplate: () => 'https://www.snapchat.com/'
      },
      {
        platform: 'tiktok',
        name: 'TikTok',
        iconColor: '#FFFFFF',
        bgColor: '#000000',
        isDirectLinkSupported: false,
        formatText: () => this.generateShareText(challenge, 'tiktok', isCreator),
        shareUrlTemplate: () => 'https://www.tiktok.com/'
      }
    ];
  }
}

export const shareService = new ShareService();
