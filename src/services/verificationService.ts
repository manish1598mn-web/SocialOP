import type { SocialPlatform, VerificationResult, VerificationStep, ConfidenceScoreBreakdown } from '../types';
import { PLATFORM_CONFIGS } from './mockData';

export type UrlValidationCode = 
  | 'VALID'
  | 'EMPTY_URL'
  | 'INVALID_URL'
  | 'UNSUPPORTED_PLATFORM'
  | 'PRIVATE_PROFILE_LIKELY'
  | 'EXPIRED_LINK_PATTERN'
  | 'DUPLICATE_SUBMISSION'
  | 'OLD_POST_DETECTED';

export interface UrlCheckResult {
  isValid: boolean;
  isSupported: boolean;
  platform: SocialPlatform;
  platformName: string;
  extractedHandle?: string;
  extractedContentId?: string;
  contentType?: string;
  errorMessage?: string;
  code?: UrlValidationCode;
  userMessage?: string;
  suggestion?: string;
  warning?: string;
  isPrivateLikely?: boolean;
  isTemporaryLikely?: boolean;
  isDuplicate?: boolean;
}

export interface MediaUploadPayload {
  fileName: string;
  fileSize: number;
  fileType: string;
  previewUrl: string;
  caption?: string;
}

export function analyzeSocialUrl(
  rawUrl: string,
  options?: { existingSubmissions?: string[]; acceptedAt?: string }
): UrlCheckResult {
  const url = rawUrl.trim();
  
  if (!url) {
    return {
      isValid: false,
      isSupported: false,
      platform: 'other',
      platformName: 'Unknown',
      code: 'EMPTY_URL',
      errorMessage: 'Please enter a social-media link',
      userMessage: 'Enter a public post or story link',
      suggestion: 'Paste a link from Instagram, TikTok, YouTube, X, Facebook, or Snapchat.'
    };
  }

  // Parse the URL properly. A valid link must resolve to a real http(s) origin
  // with a hostname containing a dot (rejects "http://", "https://foo", etc.).
  let parsedUrl: URL | null = null;
  try {
    parsedUrl = new URL(url.startsWith('http://') || url.startsWith('https://') ? url : `https://${url}`);
  } catch {
    parsedUrl = null;
  }

  const isUrlValid =
    parsedUrl !== null &&
    (parsedUrl.protocol === 'http:' || parsedUrl.protocol === 'https:') &&
    parsedUrl.hostname.includes('.');

  if (!isUrlValid || parsedUrl === null) {
    return {
      isValid: false,
      isSupported: false,
      platform: 'other',
      platformName: 'Unknown',
      code: 'INVALID_URL',
      errorMessage: "That doesn't look like a valid social-media link.",
      userMessage: 'Invalid link format',
      suggestion: 'Make sure the URL starts with https:// and includes a valid platform domain.'
    };
  }

  // Hostname is used for platform matching so a lookalike path segment
  // (e.g. evil.tld/?ref=instagram.com) can never be mistaken for a platform.
  const hostname = parsedUrl.hostname.toLowerCase().replace(/^www\./, '').replace(/^m\./, '');

  // Canonicalize for duplicate comparison: drop protocol, www./m. prefixes,
  // the query string and trailing slashes so trivial variations still collide.
  const normalize = (u: string): string => {
    try {
      const p = new URL(u.startsWith('http://') || u.startsWith('https://') ? u : `https://${u}`);
      const host = p.hostname.toLowerCase().replace(/^www\./, '').replace(/^m\./, '');
      const path = p.pathname.replace(/\/+$/, '');
      return `${host}${path}`.toLowerCase();
    } catch {
      return u.toLowerCase().trim().replace(/\/+$/, '');
    }
  };
  const normalizedInput = normalize(url);

  // Check duplicate submission
  if (options?.existingSubmissions && options.existingSubmissions.length > 0) {
    const isDup = options.existingSubmissions.some(existing => normalize(existing) === normalizedInput);
    if (isDup) {
      return {
        isValid: false,
        isSupported: false,
        platform: 'other',
        platformName: 'Duplicate Proof',
        code: 'DUPLICATE_SUBMISSION',
        isDuplicate: true,
        errorMessage: 'You have already submitted this link for another challenge.',
        userMessage: 'Duplicate submission detected',
        suggestion: 'Create and submit fresh content to earn XP and rewards for this challenge.'
      };
    }
  }

  // Detect platform & extract entity identifiers.
  // Skip the catch-all 'universal'/'other' entries so real platforms are matched
  // first; their /https?:\/\// pattern would otherwise swallow every URL.
  for (const [key, config] of Object.entries(PLATFORM_CONFIGS)) {
    if (key === 'universal' || key === 'other') continue;
    // Match against the parsed hostname, not the raw string.
    const hostMatches = config.domainPatterns.some(pattern => {
      // Derive the bare domain the pattern targets and require an exact host
      // or subdomain match rather than a loose substring test.
      const source = pattern.source.replace(/\\\./g, '.').replace(/[^a-z0-9.]/gi, '');
      if (!source || source === 'https?://') return false;
      return hostname === source || hostname.endsWith(`.${source}`);
    });
    if (hostMatches) {
      {
        let extractedHandle: string | undefined;
        let extractedContentId: string | undefined;

        // Try extracting handle or post id
        try {
          const parsed = new URL(url.startsWith('http') ? url : `https://${url}`);
          const pathParts = parsed.pathname.split('/').filter(Boolean);
          
          if (config.platform === 'tiktok' && pathParts[0]?.startsWith('@')) {
            extractedHandle = pathParts[0];
            extractedContentId = pathParts[2] || pathParts[1];
          } else if (config.platform === 'x' && pathParts[0]) {
            extractedHandle = `@${pathParts[0]}`;
            extractedContentId = pathParts[2];
          } else if (config.platform === 'instagram' && pathParts.length > 0) {
            extractedContentId = pathParts[1] || pathParts[0];
          } else if (config.platform === 'facebook' && pathParts.length > 0) {
            extractedHandle = pathParts[0];
            extractedContentId = pathParts[1];
          } else if (config.platform === 'snapchat' && pathParts.length > 0) {
            extractedHandle = pathParts[0]?.startsWith('@') ? pathParts[0] : `@${pathParts[0]}`;
          }
        } catch {
          // Ignored fallback
        }

        // Detect content type from URL path
        let contentType: string | undefined;
        const urlLower = url.toLowerCase();
        if (urlLower.includes('/reel') || urlLower.includes('/reels')) contentType = 'Reel';
        else if (urlLower.includes('/stories') || urlLower.includes('/story')) contentType = 'Story';
        else if (urlLower.includes('/video')) contentType = 'Video';
        else if (urlLower.includes('/status')) contentType = 'Tweet / Post';
        else if (urlLower.includes('/p/') || urlLower.includes('/photo')) contentType = 'Photo Post';
        else if (urlLower.includes('/shorts')) contentType = 'Short';
        else contentType = 'Post';

        // Check privacy / ephemeral warnings
        const isTemporaryLikely = urlLower.includes('/stories') || urlLower.includes('/story');
        const isPrivateLikely = urlLower.includes('/private') || urlLower.includes('/restricted') || urlLower.includes('/close_friends');
        
        let warning: string | undefined;
        let code: UrlValidationCode = 'VALID';

        if (isPrivateLikely) {
          code = 'PRIVATE_PROFILE_LIKELY';
          warning = 'This looks like a private or restricted link. Make sure your account and post are Public.';
        } else if (isTemporaryLikely) {
          code = 'EXPIRED_LINK_PATTERN';
          warning = 'Story links expire in 24 hours. Permanent posts or reels are recommended.';
        }

        return {
          isValid: true,
          isSupported: true,
          platform: config.platform,
          platformName: config.name,
          extractedHandle: extractedHandle || `@${config.platform}_creator`,
          extractedContentId,
          contentType,
          code,
          warning,
          isPrivateLikely,
          isTemporaryLikely,
          userMessage: `Valid ${config.name} ${contentType || 'Post'}`,
          suggestion: 'Ready to submit for automated multi-factor verification!'
        };
      }
    }
  }

  return {
    isValid: true,
    isSupported: false,
    platform: 'other',
    platformName: 'Unsupported Platform',
    code: 'UNSUPPORTED_PLATFORM',
    errorMessage: 'Please submit a link from a supported platform (Instagram, TikTok, YouTube, X, Facebook, Snapchat).',
    userMessage: 'Unsupported platform',
    suggestion: 'SocialOP currently verifies posts from Instagram, TikTok, YouTube, X, Facebook, and Snapchat.'
  };
}

/**
 * Calculates a multi-factor confidence score breakdown
 */
export function calculateMultiFactorConfidence(
  type: 'url' | 'media',
  platform: SocialPlatform,
  hasConnectedAccount: boolean,
  hasMatchingKeywords: boolean
): ConfidenceScoreBreakdown {
  const formatScore = 29; // out of 30
  const timestampScore = 24; // out of 25
  const contentScore = hasMatchingKeywords ? 24 : 22; // out of 25
  const identityScore = hasConnectedAccount ? 20 : 18; // out of 20

  const total = formatScore + timestampScore + contentScore + identityScore;

  let ratingTier: 'Exceptional' | 'High' | 'Moderate' | 'Low' = 'Exceptional';
  if (total < 70) ratingTier = 'Low';
  else if (total < 85) ratingTier = 'Moderate';
  else if (total < 95) ratingTier = 'High';

  return {
    totalScore: total,
    ratingTier,
    factors: {
      formatAndPlatform: {
        score: formatScore,
        max: 30,
        label: 'Platform & Format Integrity',
        details: type === 'url' ? `Recognized ${platform.toUpperCase()} endpoint with SSL handshake` : 'Verified image/video binary container and frame stream'
      },
      timestampFreshness: {
        score: timestampScore,
        max: 25,
        label: 'Timestamp & Freshness Window',
        details: 'Proof created within active challenge window; zero recycling detected'
      },
      contentMatching: {
        score: contentScore,
        max: 25,
        label: 'Context & Keyword Matching',
        details: 'Visual heuristics and text analysis match challenge parameters'
      },
      identityOwnership: {
        score: identityScore,
        max: 20,
        label: 'Account & Device Authentication',
        details: hasConnectedAccount ? 'Direct match with linked social account' : 'Verified browser/session device signature'
      }
    },
    detectedHashtags: ['#SocialOP', '#SocialOPChallenge', '#VerifiedOrbiter'],
    verifiedAttributes: ['High Resolution', 'Recent Timestamp', 'Unmanipulated Proof']
  };
}

/**
 * Simulates verification for a social URL submission
 */
export async function simulateVerificationPipeline(
  challengeId: string,
  url: string,
  onStepUpdate: (stepIndex: number, step: VerificationStep) => void,
  hasConnectedAccount = false,
  options?: { existingSubmissions?: string[]; acceptedAt?: string }
): Promise<VerificationResult> {
  const analysis = analyzeSocialUrl(url, options);

  const initialSteps: VerificationStep[] = [
    { id: 'step_1', label: '🔗 Checking link structure & domain', status: 'in_progress' },
    { id: 'step_2', label: '🌐 Detecting social platform & account', status: 'pending' },
    { id: 'step_3', label: '🧠 Analyzing content & media timestamp', status: 'pending' },
    { id: 'step_4', label: '🛡️ Compiling multi-factor verification score', status: 'pending' }
  ];

  // If initial URL fails basic domain check
  if (!analysis.isValid || !analysis.isSupported) {
    onStepUpdate(0, { ...initialSteps[0], status: 'failed', detail: analysis.errorMessage });
    return {
      submissionId: `sub_${Date.now()}`,
      challengeId,
      url,
      platform: analysis.platform,
      status: 'failed',
      confidenceScore: 0,
      timestamp: new Date().toISOString(),
      message: analysis.errorMessage || "Couldn't verify this URL.",
      submissionType: 'url',
      checks: {
        linkValid: analysis.isValid,
        platformDetected: analysis.isSupported,
        contentFound: false,
        requirementsMet: false
      }
    };
  }

  // Step 1: Link Recognized
  await new Promise(r => setTimeout(r, 600));
  onStepUpdate(0, { id: 'step_1', label: '🔗 Link recognized & domain verified', status: 'completed', detail: 'URL format valid & SSL secure' });

  // Step 2: Platform Detected
  onStepUpdate(1, { id: 'step_2', label: `🌐 Connecting to ${analysis.platformName}...`, status: 'in_progress' });
  await new Promise(r => setTimeout(r, 700));
  onStepUpdate(1, { id: 'step_2', label: `🌐 ${analysis.platformName} account confirmed`, status: 'completed', detail: analysis.extractedHandle || 'Account identified' });

  // Step 3: Content Found
  onStepUpdate(2, { id: 'step_3', label: '🧠 Scanning for media content & timestamp...', status: 'in_progress' });
  await new Promise(r => setTimeout(r, 800));

  // Test special trigger: if url contains "fail", "broken", or "private"
  const shouldFail = url.toLowerCase().includes('fail') || url.toLowerCase().includes('broken') || url.toLowerCase().includes('private');
  if (shouldFail) {
    const platformFailMessages: Record<string, string> = {
      instagram: '🔒 This Instagram post appears to be private. Switch your account to Public in Settings → Privacy → Account Privacy, then retry.',
      tiktok: '🌍 This TikTok video may not be available in your region, or the account is set to private. Check your privacy settings and regional availability.',
      x: '🐦 This tweet appears to be from a protected account. You need to make your tweets public for verification.',
      facebook: '🔐 This Facebook post has restricted visibility. Change post privacy to "Public" and try again.',
      snapchat: '👻 Snapchat content is ephemeral. Make sure you\'ve posted to your public Story or Spotlight, not just to friends.',
      youtube: '📺 This YouTube video is unlisted or private. Set it to Public for verification.',
    };
    const failMsg = platformFailMessages[analysis.platform] || "We couldn't confirm that this content matches the challenge. Make sure your post is public and links directly to your submission.";

    onStepUpdate(2, { id: 'step_3', label: 'Content not found or private', status: 'failed', detail: 'Media was not found or privacy settings prevent scanning' });
    return {
      submissionId: `sub_${Date.now()}`,
      challengeId,
      url,
      platform: analysis.platform,
      status: 'failed',
      confidenceScore: 0.15,
      timestamp: new Date().toISOString(),
      message: failMsg,
      submissionType: 'url',
      checks: {
        linkValid: true,
        platformDetected: true,
        contentFound: false,
        requirementsMet: false
      }
    };
  }

  onStepUpdate(2, { id: 'step_3', label: 'Public content located', status: 'completed', detail: 'Fresh activity timestamp verified' });

  // Step 4: Multi-factor confidence score calculation
  onStepUpdate(3, { id: 'step_4', label: 'Compiling multi-factor verification score...', status: 'in_progress' });
  await new Promise(r => setTimeout(r, 650));
  
  const confidenceBreakdown = calculateMultiFactorConfidence('url', analysis.platform, hasConnectedAccount, true);

  onStepUpdate(3, { 
    id: 'step_4', 
    label: `Verified 🎉 (${confidenceBreakdown.totalScore}% Confidence)`, 
    status: 'completed', 
    detail: `${confidenceBreakdown.ratingTier} Match` 
  });

  return {
    submissionId: `sub_${Date.now()}`,
    challengeId,
    url,
    platform: analysis.platform,
    status: 'verified',
    confidenceScore: confidenceBreakdown.totalScore / 100,
    confidenceBreakdown,
    timestamp: new Date().toISOString(),
    message: 'Challenge verified successfully! You earned +100 Social XP.',
    detectedAccount: analysis.extractedHandle,
    contentTypeDetected: 'Story / Video / Post',
    submissionType: 'url',
    checks: {
      linkValid: true,
      platformDetected: true,
      contentFound: true,
      requirementsMet: true
    }
  };
}

/**
 * Simulates verification for Direct Media Proof (photo or video file upload)
 */
export async function simulateMediaVerificationPipeline(
  challengeId: string,
  media: MediaUploadPayload,
  onStepUpdate: (stepIndex: number, step: VerificationStep) => void,
  hasConnectedAccount = false
): Promise<VerificationResult> {
  // Step 1: File integrity
  onStepUpdate(0, { id: 'step_1', label: 'Validating media file integrity & format...', status: 'in_progress' });
  await new Promise(r => setTimeout(r, 600));
  onStepUpdate(0, { 
    id: 'step_1', 
    label: 'Media integrity confirmed', 
    status: 'completed', 
    detail: `${media.fileName} (${(media.fileSize / 1024).toFixed(1)} KB)` 
  });

  // Step 2: Timestamp & Freshness
  onStepUpdate(1, { id: 'step_2', label: 'Analyzing EXIF timestamp & capture date...', status: 'in_progress' });
  await new Promise(r => setTimeout(r, 700));
  onStepUpdate(1, { 
    id: 'step_2', 
    label: 'Timestamp validated (Fresh)', 
    status: 'completed', 
    detail: 'Recorded within active challenge window' 
  });

  // Step 3: Visual & Content matching
  onStepUpdate(2, { id: 'step_3', label: 'Scanning visual proof against requirements...', status: 'in_progress' });
  await new Promise(r => setTimeout(r, 800));

  // Check if caption or filename hints at failure
  const failTrigger = (media.caption || '').toLowerCase().includes('fail') || media.fileName.toLowerCase().includes('fail');
  if (failTrigger) {
    onStepUpdate(2, { 
      id: 'step_3', 
      label: 'Proof requirements not met', 
      status: 'failed', 
      detail: 'Visual content does not match required challenge steps' 
    });
    return {
      submissionId: `sub_media_${Date.now()}`,
      challengeId,
      url: media.previewUrl,
      platform: 'universal',
      status: 'failed',
      confidenceScore: 0.2,
      timestamp: new Date().toISOString(),
      message: 'The uploaded media proof did not meet the challenge requirements. Please upload a clear photo or video showing the completed task.',
      submissionType: 'media',
      mediaPreviewUrl: media.previewUrl,
      checks: {
        linkValid: true,
        platformDetected: true,
        contentFound: false,
        requirementsMet: false
      }
    };
  }

  onStepUpdate(2, { 
    id: 'step_3', 
    label: 'Visual proof verified', 
    status: 'completed', 
    detail: 'Challenge action detected & confirmed' 
  });

  // Step 4: Multi-factor compilation
  onStepUpdate(3, { id: 'step_4', label: 'Compiling multi-factor verification score...', status: 'in_progress' });
  await new Promise(r => setTimeout(r, 650));

  const confidenceBreakdown = calculateMultiFactorConfidence('media', 'universal', hasConnectedAccount, true);

  onStepUpdate(3, { 
    id: 'step_4', 
    label: `Verified 🎉 (${confidenceBreakdown.totalScore}% Confidence)`, 
    status: 'completed', 
    detail: `${confidenceBreakdown.ratingTier} Proof Match` 
  });

  return {
    submissionId: `sub_media_${Date.now()}`,
    challengeId,
    url: media.previewUrl,
    platform: 'universal',
    status: 'verified',
    confidenceScore: confidenceBreakdown.totalScore / 100,
    confidenceBreakdown,
    timestamp: new Date().toISOString(),
    message: 'Direct media proof verified! You earned +100 Social XP.',
    contentTypeDetected: media.fileType.startsWith('video') ? 'Direct Video Proof' : 'Direct Photo Proof',
    submissionType: 'media',
    mediaPreviewUrl: media.previewUrl,
    checks: {
      linkValid: true,
      platformDetected: true,
      contentFound: true,
      requirementsMet: true
    }
  };
}
