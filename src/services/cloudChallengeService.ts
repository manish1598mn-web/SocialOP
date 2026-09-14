import { supabase, isCloudConfigured } from './supabaseClient';
import { challengeService } from './challengeService';
import { duelService } from './duelService';
import type { Challenge, CommunityProof, Duel, User } from '../types';

class CloudChallengeService {
  /**
   * Fetches challenges from cloud PostgreSQL database with fallback to local mock data
   */
  public async getChallenges(): Promise<Challenge[]> {
    if (!isCloudConfigured() || !supabase) {
      return challengeService.getAllChallenges();
    }

    try {
      const { data, error } = await supabase
        .from('challenges')
        .select('*')
        .order('created_at', { ascending: false });

      if (error || !data || data.length === 0) {
        // Fallback to rich local catalog if cloud table is empty
        return challengeService.getAllChallenges();
      }

      return data.map(this.mapCloudChallenge);
    } catch (err) {
      console.warn('[CloudChallengeService] Failed to query PostgreSQL challenges, falling back to local:', err);
      return challengeService.getAllChallenges();
    }
  }

  /**
   * Creates a challenge in PostgreSQL cloud table and local store
   */
  public async createChallenge(challenge: Challenge, creator: User): Promise<Challenge> {
    // Always persist to local service first
    challengeService.createChallenge({
      title: challenge.title,
      description: challenge.description,
      platform: 'universal',
      category: challenge.category,
      difficulty: challenge.difficulty,
      estimatedTime: challenge.estimatedTime
    });

    if (isCloudConfigured() && supabase) {
      try {
        await supabase.from('challenges').insert({
          id: challenge.id,
          title: challenge.title,
          description: challenge.description,
          category: challenge.category,
          difficulty: challenge.difficulty,
          estimated_time: challenge.estimatedTime,
          xp_reward: challenge.difficulty === 'hard' ? 250 : challenge.difficulty === 'medium' ? 150 : 100,
          verification_type: 'link',
          is_platform_agnostic: true,
          creator_id: creator.id
        });
      } catch (err) {
        console.warn('[CloudChallengeService] Could not insert challenge to cloud PostgreSQL:', err);
      }
    }

    return challenge;
  }

  /**
   * Fetches community proofs from cloud PostgreSQL or local store
   */
  public async getCommunityProofs(challengeId?: string): Promise<CommunityProof[]> {
    if (!isCloudConfigured() || !supabase) {
      return challengeService.getCommunityProofs(challengeId);
    }

    try {
      let query = supabase.from('proofs').select('*').order('created_at', { ascending: false });
      if (challengeId) {
        query = query.eq('challenge_id', challengeId);
      }

      const { data, error } = await query;
      if (error || !data || data.length === 0) {
        return challengeService.getCommunityProofs(challengeId);
      }

      return data.map(p => ({
        id: p.id,
        challengeId: p.challenge_id,
        challengeTitle: p.challenge_title || 'Universal Mission',
        platform: 'universal',
        contentType: 'post',
        authorName: p.author_name,
        authorHandle: p.author_handle,
        authorAvatar: p.author_avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80',
        submittedUrl: p.proof_url,
        mediaPreviewUrl: p.media_url,
        caption: p.caption,
        timestamp: p.created_at,
        fireCount: p.fire_count || 0,
        likesCount: p.like_count || 0,
        confidenceScore: p.confidence_score || 95,
        isVerified: true
      }));
    } catch {
      return challengeService.getCommunityProofs(challengeId);
    }
  }

  /**
   * Fetches live duels from cloud PostgreSQL or local store
   */
  public async getLiveDuels(): Promise<Duel[]> {
    if (!isCloudConfigured() || !supabase) {
      return duelService.getLiveVotingDuels();
    }

    try {
      const { data, error } = await supabase
        .from('duels')
        .select('*')
        .eq('status', 'voting')
        .order('created_at', { ascending: false });

      if (error || !data || data.length === 0) {
        return duelService.getLiveVotingDuels();
      }

      return data.map(this.mapCloudDuel);
    } catch {
      return duelService.getLiveVotingDuels();
    }
  }

  private mapCloudChallenge(row: any): Challenge {
    return {
      id: row.id,
      title: row.title,
      description: row.description,
      platform: 'universal',
      contentType: 'post',
      category: row.category,
      difficulty: row.difficulty,
      estimatedTime: row.estimated_time || '15m',
      creatorId: row.creator_id || 'sys',
      creatorName: 'Community Creator',
      creatorHandle: '@creator',
      status: 'published',
      acceptedCount: row.active_count || 0,
      activeCount: row.active_count || 0,
      completedCount: row.completion_count || 0,
      dumpedCount: 0,
      createdAt: row.created_at || new Date().toISOString()
    };
  }

  private mapCloudDuel(row: any): Duel {
    return {
      id: row.id,
      challengeId: row.challenge_id,
      challengeTitle: row.challenge_title,
      challengeCategory: row.challenge_category,
      status: row.status,
      inviteCode: row.invite_code,
      createdAt: row.created_at,
      acceptedAt: row.accepted_at,
      submissionDeadline: row.submission_deadline,
      votingDeadline: row.voting_deadline,
      totalVotes: row.total_votes || 0,
      votedUserIds: {},
      xpReward: row.xp_reward || 350,
      winnerId: row.winner_id,
      challenger: {
        userId: row.challenger_id,
        username: 'challenger',
        displayName: 'Challenger',
        avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=80',
        submittedUrl: row.challenger_proof_url,
        mediaPreviewUrl: row.challenger_media_url,
        submittedAt: row.challenger_submitted_at,
        votesCount: row.challenger_votes || 0
      },
      opponent: row.opponent_id ? {
        userId: row.opponent_id,
        username: 'opponent',
        displayName: 'Opponent',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80',
        submittedUrl: row.opponent_proof_url,
        mediaPreviewUrl: row.opponent_media_url,
        submittedAt: row.opponent_submitted_at,
        votesCount: row.opponent_votes || 0
      } : undefined
    };
  }
}

export const cloudChallengeService = new CloudChallengeService();
