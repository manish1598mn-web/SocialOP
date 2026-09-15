import type { Challenge } from '../../types';
import type { ChallengeQualityMetrics } from './types';

class QualityScoreService {
  /**
   * Computes objective quality, trending velocity, and freshness metrics for a challenge.
   */
  public getChallengeMetrics(challenge: Challenge): ChallengeQualityMetrics {
    const accepted = challenge.acceptedCount || 0;
    const completed = challenge.completedCount || 0;
    const dumped = challenge.dumpedCount || 0;
    const active = challenge.activeCount || 0;

    // Minimum denominator guard
    const totalInteractions = accepted + dumped;
    const impressions = Math.max(1, totalInteractions + active * 2);

    // 1. Acceptance Rate (0.0 to 1.0): of the users who engaged (accepted or
    //    dumped), the share who accepted. Using accepted/(accepted+dumped) avoids
    //    the prior bug where a challenge nobody dumped scored a perfect 1.0 just
    //    for existing (A49). Falls back to a neutral 0.6 with no data.
    const acceptanceRate = totalInteractions > 0
      ? Math.min(1.0, accepted / (accepted + dumped + 1))
      : 0.6;

    // 2. Completion Rate (0.0 to 1.0)
    const completionRate = (completed + dumped) > 0 ? Math.min(1.0, completed / (completed + dumped)) : 0.65;

    // 3. Verification Pass Rate (0.0 to 1.0)
    // NOTE (register B23): this is a placeholder constant, not a measured rate,
    // and it carries 20% of the composite. It is an INTERNAL ranking signal only
    // (never displayed to users), so it is left unchanged here; the composite
    // formula and its inputs are reworked with real data in Phase 6.
    const verificationPassRate = completed > 0 ? 0.92 : 0.8;

    // 4. Share and Remix Rate (0.0 to 1.0)
    // NOTE (register B24): invented proxies — there is no remix feature and real
    // share counts live in shareService (not consulted here). Internal ranking
    // signals only; reworked in Phase 6.
    const shareRate = Math.min(0.85, 0.1 + (completed * 0.04));
    const remixRate = Math.min(0.7, 0.05 + (accepted * 0.02));

    // 5. Freshness Score (1.0 for newly published < 24h, decays gracefully over 14 days)
    const createdAtMs = new Date(challenge.createdAt || Date.now()).getTime();
    const ageInHours = Math.max(0, (Date.now() - createdAtMs) / (1000 * 60 * 60));
    let freshnessScore = 0.2;
    if (ageInHours <= 24) {
      freshnessScore = 1.0;
    } else if (ageInHours <= 72) {
      freshnessScore = 0.8;
    } else if (ageInHours <= 168) { // 7 days
      freshnessScore = 0.55;
    } else if (ageInHours <= 336) { // 14 days
      freshnessScore = 0.35;
    }

    // 6. Growth Velocity (Trending boost)
    // Trending challenges with high active count get high growth velocity
    const isTrending = challenge.isTrending || active > 3;
    const growthVelocity = isTrending ? 0.92 : Math.min(0.85, (active * 0.15) + (accepted * 0.02));

    // 7. Popularity Score (Logarithmic scaling)
    const popularityScore = Math.min(1.0, Math.log10(accepted + completed + 1) / 2.5);

    // 8. Composite Quality Score
    const qualityScore = Math.min(
      1.0,
      0.35 * completionRate +
      0.25 * acceptanceRate +
      0.20 * verificationPassRate +
      0.10 * shareRate +
      0.10 * remixRate
    );

    return {
      challengeId: challenge.id,
      impressionsCount: impressions,
      acceptanceRate,
      completionRate,
      verificationPassRate,
      shareRate,
      remixRate,
      growthVelocity,
      qualityScore,
      freshnessScore,
      popularityScore
    };
  }
}

export const qualityScoreService = new QualityScoreService();
