/**
 * The Creator Score — register §8.1.
 *
 * The score used to be `Math.min(100, Math.max(80, ...))`, a floor it could never pass
 * through, recomputed at exactly one call site (`completeChallenge`) and therefore stale
 * everywhere else. Meanwhile the Creator Terms promised that "high dump rates or safety
 * flags will penalize the creator's Trust Score" — a penalty no code could apply.
 *
 * It is now a pure function of state the app already stores: how much you have done as a
 * participant, what you have published, how your published work fared, and how many
 * reports are on file against your work or your account. Extracted from `challengeService`
 * for the same reason §7 extracted the streak multiplier: one home for the formula, and a
 * surface a test can drive without standing up the service.
 *
 * Not a trust metric in the moderation sense — nothing here inspects content. It measures
 * standing in the creator loop, and it can go down.
 */

/**
 * Only the two counters this function reads. `Challenge` has more, but a creator's score
 * is not a function of their challenge's title, platform or schedule, and narrowing the
 * input keeps that honest at the type level.
 */
export interface ChallengeOutcome {
  completedCount: number;
  dumpedCount: number;
}

export interface CreatorScoreInputs {
  /** Challenges this user has verified as a participant. */
  completedChallengesCount: number;
  streakDays: number;
  /** The user's own published challenges. */
  ownChallenges: ReadonlyArray<ChallengeOutcome>;
  /** Reports filed against any challenge this user created. */
  reportsAgainstMyChallenges: number;
  /** Reports filed against this user directly. */
  reportsAgainstMe: number;
}

/**
 * Weights, collected here so the tuning is one edit rather than a search.
 *
 * The shape of the curve is the substance:
 *  - Participation is capped low. Consuming challenges is the on-ramp, not the career.
 *  - Creation is the largest term, because this is a *creator* score.
 *  - Audience outcome is per-challenge and can be negative, but only for a challenge
 *    that was abandoned more often than it was finished.
 *  - A safety flag is worth 20 points, so five of them are terminal on their own.
 */
const WEIGHTS = {
  perCompletedChallenge: 1,
  maxCompletedChallenges: 25,
  perStreakDay: 1,
  maxStreakDays: 20,
  perOwnChallenge: 4,
  maxOwnChallenges: 10,
  perAudienceCompletion: 2,
  maxAudienceCompletionsPerChallenge: 25,
  /** A dump beyond one per completion. See the loop below. */
  perExcessDump: 3,
  maxAudienceContribution: 50,
  perReport: 20
} as const;

export function computeCreatorScore(inputs: CreatorScoreInputs): number {
  const {
    completedChallengesCount,
    streakDays,
    ownChallenges,
    reportsAgainstMyChallenges,
    reportsAgainstMe
  } = inputs;

  // Participation. Capped deliberately: someone who completes a hundred challenges and
  // publishes nothing is a great participant and a Bronze creator, which is what the
  // Bronze tier's own copy says ("Publish your first social challenge").
  const participation =
    Math.min(Math.max(completedChallengesCount, 0), WEIGHTS.maxCompletedChallenges) * WEIGHTS.perCompletedChallenge +
    Math.min(Math.max(streakDays, 0), WEIGHTS.maxStreakDays) * WEIGHTS.perStreakDay;

  // Creation — the subject of the score.
  const creations = Math.min(Math.max(ownChallenges.length, 0), WEIGHTS.maxOwnChallenges) * WEIGHTS.perOwnChallenge;

  // Audience outcome, per challenge. Completions earn. A dump only costs once it exceeds
  // that challenge's completions: "high dump rates" is the phrase the Creator Terms use,
  // and a busy challenge with a handful of skips has a low one. Subtracting raw dumps
  // would penalise success.
  let audience = 0;
  for (const challenge of ownChallenges) {
    audience += Math.min(Math.max(challenge.completedCount, 0), WEIGHTS.maxAudienceCompletionsPerChallenge) *
      WEIGHTS.perAudienceCompletion;
    audience -= Math.max(0, challenge.dumpedCount - challenge.completedCount) * WEIGHTS.perExcessDump;
  }

  const reports = Math.max(0, reportsAgainstMyChallenges) + Math.max(0, reportsAgainstMe);

  const raw =
    participation +
    creations +
    Math.min(audience, WEIGHTS.maxAudienceContribution) -
    reports * WEIGHTS.perReport;

  // The only clamp left. There is no floor: 0 is a reachable score, and 100 stays the
  // ceiling so the denominator the UI prints is the denominator it means.
  return Math.max(0, Math.min(100, Math.round(raw)));
}
