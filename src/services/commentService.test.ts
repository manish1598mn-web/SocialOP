import { describe, it, expect, beforeEach } from 'vitest';
import { commentService } from './commentService';
import type { User } from '../types';

function makeUser(id: string): User {
  return {
    id,
    username: id,
    displayName: id,
    avatar: '',
    bio: '',
    level: 1,
    xp: 0,
    nextLevelXp: 100,
    streakDays: 0,
    creatorCredits: 0,
    creatorScore: 0,
    creatorUnlocked: false,
    completedChallengesCount: 0,
    createdChallengesCount: 0,
    totalParticipantsSum: 0,
    connectedAccounts: [],
    loginMethods: [],
  };
}

beforeEach(() => {
  localStorage.clear();
});

describe('commentService per-user likes (A63)', () => {
  it('addComment assigns a UUID and an ISO timestamp', () => {
    const c = commentService.addComment('t1', makeUser('alice'), 'hello');
    expect(c.id).toMatch(/[0-9a-f-]{36}/);
    expect(Number.isNaN(Date.parse(c.createdAt))).toBe(false);
  });

  it('likes are tracked per user, not as a shared global flag', () => {
    const c = commentService.addComment('t2', makeUser('alice'), 'hi');

    // Alice likes it.
    const afterAlice = commentService.toggleLike(c.id, 'alice');
    expect(afterAlice?.likesCount).toBe(1);
    expect(afterAlice?.hasLiked).toBe(true);

    // Bob viewing sees the like count but hasLiked=false for him.
    const forBob = commentService.getComments('t2', 'bob')[0];
    expect(forBob.likesCount).toBe(1);
    expect(forBob.hasLiked).toBe(false);

    // Bob likes too -> count 2.
    const afterBob = commentService.toggleLike(c.id, 'bob');
    expect(afterBob?.likesCount).toBe(2);

    // Bob unlikes -> back to 1; Alice's like is untouched.
    commentService.toggleLike(c.id, 'bob');
    const forAlice = commentService.getComments('t2', 'alice')[0];
    expect(forAlice.likesCount).toBe(1);
    expect(forAlice.hasLiked).toBe(true);
  });

  it('getComments filters by target', () => {
    commentService.addComment('tA', makeUser('u'), 'a');
    commentService.addComment('tB', makeUser('u'), 'b');
    expect(commentService.getComments('tA').length).toBe(1);
  });
});
