import type { Duel, User } from '../types';
/**
 * DEAD PENDING PHASE 6 (complete-or-cut). As of Phase 2 this service has zero
 * importers — its UI (DuelsHubView, DuelShowdownCard, DuelInviteModal) was
 * deleted as unreachable. Kept as the data model / logic reference for the
 * Phase 6 decision on whether to finish or remove the duels feature. It is a
 * module singleton with no side effects until imported, and is tree-shaken out
 * of the bundle while unused.
 */
import { challengeService } from './challengeService';

const DUELS_STORAGE_KEY = 'socialop_duels_v2';

const INITIAL_DEMO_DUELS: Duel[] = [];

class DuelService {
  private duels: Duel[] = [];

  constructor() {
    this.loadFromStorage();
  }

  private loadFromStorage() {
    try {
      localStorage.removeItem('socialop_duels_v1');
      localStorage.removeItem('chally_duels_v1');
      const stored = localStorage.getItem(DUELS_STORAGE_KEY);
      if (stored) {
        this.duels = JSON.parse(stored);
        this.duels = this.duels.filter(d => 
          !d.challenger?.displayName?.toLowerCase().includes('jordan') &&
          !d.opponent?.displayName?.toLowerCase().includes('jordan')
        );
      } else {
        this.duels = [...INITIAL_DEMO_DUELS];
        this.saveToStorage();
      }
    } catch {
      this.duels = [...INITIAL_DEMO_DUELS];
    }
  }

  private saveToStorage() {
    try {
      localStorage.setItem(DUELS_STORAGE_KEY, JSON.stringify(this.duels));
    } catch (e) {
      console.error('Failed to save duels to localStorage:', e);
    }
  }

  public getAllDuels(): Duel[] {
    return this.duels;
  }

  public getDuelById(id: string): Duel | undefined {
    return this.duels.find(d => d.id === id);
  }

  public getDuelByInviteCode(code: string): Duel | undefined {
    const clean = code.trim().toUpperCase();
    return this.duels.find(d => d.inviteCode.toUpperCase() === clean);
  }

  public createDuel(challengeId: string, challenger: User, xpReward = 300): Duel {
    const challenge = challengeService.getChallengeById(challengeId);
    if (!challenge) {
      throw new Error('Challenge not found');
    }

    const inviteCode = `DUEL-${Math.random().toString(36).substring(2, 7).toUpperCase()}`;

    const newDuel: Duel = {
      id: `duel_${Date.now()}`,
      challengeId,
      challengeTitle: challenge.title,
      challengeCategory: challenge.category,
      status: 'waiting',
      inviteCode,
      createdAt: new Date().toISOString(),
      totalVotes: 0,
      votedUserIds: {},
      xpReward,
      challenger: {
        userId: challenger.id,
        username: challenger.username,
        displayName: challenger.displayName,
        avatar: challenger.avatar,
        votesCount: 0
      }
    };

    this.duels.unshift(newDuel);
    this.saveToStorage();
    return newDuel;
  }

  public acceptDuel(duelId: string, opponent: User): Duel {
    const duel = this.getDuelById(duelId);
    if (!duel) throw new Error('Duel not found');
    if (duel.status !== 'waiting') throw new Error('Duel already accepted or closed');
    if (duel.challenger.userId === opponent.id) throw new Error('You cannot duel yourself!');

    duel.opponent = {
      userId: opponent.id,
      username: opponent.username,
      displayName: opponent.displayName,
      avatar: opponent.avatar,
      votesCount: 0
    };
    duel.status = 'active';
    duel.acceptedAt = new Date().toISOString();
    // 24 hours to submit proof
    duel.submissionDeadline = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();

    this.saveToStorage();
    return duel;
  }

  public submitDuelProof(duelId: string, userId: string, proofUrl: string, mediaPreviewUrl?: string): Duel {
    const duel = this.getDuelById(duelId);
    if (!duel) throw new Error('Duel not found');

    const isChallenger = duel.challenger.userId === userId;
    const isOpponent = duel.opponent?.userId === userId;

    if (!isChallenger && !isOpponent) {
      throw new Error('User is not a participant in this duel');
    }

    const now = new Date().toISOString();

    if (isChallenger) {
      duel.challenger.submittedUrl = proofUrl;
      duel.challenger.mediaPreviewUrl = mediaPreviewUrl || 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=600&auto=format&fit=crop&q=80';
      duel.challenger.submittedAt = now;
    } else if (duel.opponent) {
      duel.opponent.submittedUrl = proofUrl;
      duel.opponent.mediaPreviewUrl = mediaPreviewUrl || 'https://images.unsplash.com/photo-1516251193007-45ef944ab0c6?w=600&auto=format&fit=crop&q=80';
      duel.opponent.submittedAt = now;
    }

    // Check if both have submitted proofs
    if (duel.challenger.submittedUrl && duel.opponent?.submittedUrl) {
      duel.status = 'voting';
      // 24 hours community voting period
      duel.votingDeadline = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
    }

    this.saveToStorage();
    return duel;
  }

  public voteOnDuel(duelId: string, voterUserId: string, targetUserId: string): { success: boolean; duel: Duel; message?: string } {
    const duel = this.getDuelById(duelId);
    if (!duel) throw new Error('Duel not found');
    if (duel.status !== 'voting') throw new Error('Voting is not active for this duel');

    // Check if voter already voted
    if (duel.votedUserIds[voterUserId]) {
      return { success: false, duel, message: 'You have already voted on this showdown!' };
    }

    if (duel.challenger.userId === targetUserId) {
      duel.challenger.votesCount += 1;
    } else if (duel.opponent?.userId === targetUserId) {
      duel.opponent.votesCount += 1;
    } else {
      throw new Error('Invalid target user for vote');
    }

    duel.totalVotes += 1;
    duel.votedUserIds[voterUserId] = targetUserId;

    this.saveToStorage();
    return { success: true, duel };
  }

  public getLiveVotingDuels(): Duel[] {
    return this.duels.filter(d => d.status === 'voting');
  }

  public getUserDuels(userId: string): { active: Duel[]; voting: Duel[]; completed: Duel[]; pending: Duel[] } {
    const isParticipant = (d: Duel) => d.challenger.userId === userId || d.opponent?.userId === userId;

    return {
      active: this.duels.filter(d => isParticipant(d) && d.status === 'active'),
      voting: this.duels.filter(d => isParticipant(d) && d.status === 'voting'),
      completed: this.duels.filter(d => isParticipant(d) && d.status === 'completed'),
      pending: this.duels.filter(d => d.challenger.userId === userId && d.status === 'waiting')
    };
  }
}

export const duelService = new DuelService();
