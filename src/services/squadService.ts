import type { OrbitSquad, SquadMember, SquadActivity, User } from '../types';

// DEAD PENDING PHASE 6 (complete-or-cut): zero importers since SquadsHubView
// and CreateSquadModal were deleted in Phase 2. Kept as the squad data model /
// logic reference for the Phase 6 decision. Tree-shaken while unused.
const STORAGE_KEY_SQUADS = 'socialop_squads_v2';
const STORAGE_KEY_USER_SQUAD = 'socialop_user_squad_v2';

const INITIAL_SQUADS: OrbitSquad[] = [];

class SquadService {
  private squads: OrbitSquad[] = [];
  private userSquadId: string | null = null;

  constructor() {
    this.init();
  }

  private init() {
    try {
      localStorage.removeItem('socialop_squads_v1');
      localStorage.removeItem('socialop_user_squad_v1');
      const savedSquads = localStorage.getItem(STORAGE_KEY_SQUADS);
      if (savedSquads) {
        this.squads = JSON.parse(savedSquads);
        this.squads.forEach(s => {
          if (s.members) {
            s.members = s.members.filter(m => !m.displayName?.toLowerCase().includes('jordan') && !m.username?.toLowerCase().includes('jordan'));
          }
        });
      } else {
        this.squads = INITIAL_SQUADS;
        this.saveSquads();
      }

      const savedUserSquad = localStorage.getItem(STORAGE_KEY_USER_SQUAD);
      if (savedUserSquad) {
        this.userSquadId = savedUserSquad;
      } else {
        this.userSquadId = null;
      }
    } catch {
      this.squads = INITIAL_SQUADS;
      this.userSquadId = null;
    }
  }

  private saveSquads() {
    try {
      localStorage.setItem(STORAGE_KEY_SQUADS, JSON.stringify(this.squads));
    } catch {}
  }

  public getAllSquads(): OrbitSquad[] {
    return [...this.squads];
  }

  public getSquadById(id: string): OrbitSquad | undefined {
    return this.squads.find(s => s.id === id);
  }

  public getSquadByJoinCode(code: string): OrbitSquad | undefined {
    const clean = code.trim().toUpperCase();
    return this.squads.find(s => s.joinCode === clean || s.tag === clean);
  }

  public getUserSquadId(): string | null {
    return this.userSquadId;
  }

  public getUserSquad(): OrbitSquad | null {
    if (!this.userSquadId) return null;
    return this.getSquadById(this.userSquadId) || null;
  }

  public createSquad(
    data: {
      name: string;
      tag: string;
      motto: string;
      badgeIcon: string;
      bannerGradient: string;
    },
    user: User
  ): OrbitSquad {
    const cleanTag = data.tag.replace(/[^a-zA-Z0-9]/g, '').slice(0, 4).toUpperCase();
    const newSquadId = `squad_${Date.now()}`;

    const leaderMember: SquadMember = {
      userId: user.id,
      username: user.username,
      displayName: user.displayName,
      avatar: user.avatar,
      role: 'leader',
      joinedAt: new Date().toISOString(),
      contributedXp: 100,
      weeklyContributedXp: 100
    };

    const initialActivity: SquadActivity = {
      id: `act_${Date.now()}`,
      squadId: newSquadId,
      userId: user.id,
      userName: user.displayName,
      userAvatar: user.avatar,
      type: 'member_joined',
      description: `Founded [${cleanTag}] ${data.name}!`,
      xpGained: 100,
      timestamp: 'Just now'
    };

    const newSquad: OrbitSquad = {
      id: newSquadId,
      name: data.name.trim(),
      tag: cleanTag,
      motto: data.motto.trim() || 'Cruising through the social cosmos.',
      badgeIcon: data.badgeIcon || '🚀',
      bannerGradient: data.bannerGradient || 'linear-gradient(135deg, #6D3DF5 0%, #00FFA3 100%)',
      leaderId: user.id,
      leaderName: user.displayName,
      membersCount: 1,
      maxMembers: 15,
      totalXp: 100,
      weeklyXp: 100,
      weeklyGoalXp: 5000,
      weeklyRank: this.squads.length + 1,
      isPublic: true,
      joinCode: `SQUAD-${cleanTag}`,
      createdAt: new Date().toISOString(),
      members: [leaderMember],
      recentActivities: [initialActivity]
    };

    // Remove user from previous squad if in one
    if (this.userSquadId) {
      this.leaveSquad(user.id);
    }

    this.squads.unshift(newSquad);
    this.userSquadId = newSquad.id;
    localStorage.setItem(STORAGE_KEY_USER_SQUAD, newSquad.id);
    this.saveSquads();

    return newSquad;
  }

  public joinSquad(
    squadIdOrCode: string,
    user: User
  ): { success: boolean; message: string; squad?: OrbitSquad } {
    const target = this.getSquadById(squadIdOrCode) || this.getSquadByJoinCode(squadIdOrCode);
    if (!target) {
      return { success: false, message: 'Squad not found. Verify the ID or invite code.' };
    }

    if (this.userSquadId === target.id) {
      return { success: false, message: 'You are already an active orbiter in this squad!' };
    }

    if (target.membersCount >= target.maxMembers) {
      return { success: false, message: 'This squad has reached maximum member capacity (15/15).' };
    }

    // Leave existing squad
    if (this.userSquadId) {
      this.leaveSquad(user.id);
    }

    const newMember: SquadMember = {
      userId: user.id,
      username: user.username,
      displayName: user.displayName,
      avatar: user.avatar,
      role: 'orbiter',
      joinedAt: new Date().toISOString(),
      contributedXp: 50,
      weeklyContributedXp: 50
    };

    const joinActivity: SquadActivity = {
      id: `act_${Date.now()}`,
      squadId: target.id,
      userId: user.id,
      userName: user.displayName,
      userAvatar: user.avatar,
      type: 'member_joined',
      description: `Joined the ${target.name} orbit!`,
      xpGained: 50,
      timestamp: 'Just now'
    };

    target.members.push(newMember);
    target.membersCount = target.members.length;
    target.totalXp += 50;
    target.weeklyXp += 50;
    target.recentActivities.unshift(joinActivity);

    this.userSquadId = target.id;
    localStorage.setItem(STORAGE_KEY_USER_SQUAD, target.id);
    this.saveSquads();

    return { success: true, message: `Welcome to [${target.tag}] ${target.name}!`, squad: target };
  }

  public leaveSquad(userId: string): boolean {
    if (!this.userSquadId) return false;
    const squad = this.getSquadById(this.userSquadId);
    if (!squad) {
      this.userSquadId = null;
      localStorage.removeItem(STORAGE_KEY_USER_SQUAD);
      return false;
    }

    squad.members = squad.members.filter(m => m.userId !== userId);
    squad.membersCount = squad.members.length;

    this.userSquadId = null;
    localStorage.removeItem(STORAGE_KEY_USER_SQUAD);
    this.saveSquads();
    return true;
  }

  public contributeXp(amount: number, user: User, actionTitle: string): OrbitSquad | null {
    if (!this.userSquadId) return null;
    const squad = this.getSquadById(this.userSquadId);
    if (!squad) return null;

    squad.totalXp += amount;
    squad.weeklyXp += amount;

    // Update user member stats
    const member = squad.members.find(m => m.userId === user.id);
    if (member) {
      member.contributedXp += amount;
      member.weeklyContributedXp += amount;
    }

    // Add activity
    const activity: SquadActivity = {
      id: `act_${Date.now()}`,
      squadId: squad.id,
      userId: user.id,
      userName: user.displayName,
      userAvatar: user.avatar,
      type: 'challenge_completed',
      description: `Contributed +${amount} XP (${actionTitle})`,
      xpGained: amount,
      timestamp: 'Just now'
    };
    squad.recentActivities.unshift(activity);
    if (squad.recentActivities.length > 20) {
      squad.recentActivities.pop();
    }

    this.saveSquads();
    return squad;
  }

  public getSquadLeaderboard(): OrbitSquad[] {
    return [...this.squads].sort((a, b) => b.weeklyXp - a.weeklyXp);
  }
}

export const squadService = new SquadService();
