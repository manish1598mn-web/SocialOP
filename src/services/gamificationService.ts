import type { Achievement, User } from '../types';

export interface LevelInfo {
  level: number;
  title: string;
  currentXp: number;
  nextLevelXp: number;
  progressPercent: number;
  tierColor: string;
}

export function getLevelRankTitle(level: number): { title: string; tierColor: string } {
  if (level >= 30) return { title: 'Challenge Legend 👑', tierColor: '#FFB800' };
  if (level >= 20) return { title: 'Viral Maven 🔥', tierColor: '#FF4D8D' };
  if (level >= 10) return { title: 'Trend Setter ⭐', tierColor: '#6C3DF5' };
  if (level >= 5) return { title: 'Vibe Catalyst ✨', tierColor: '#00D2B4' };
  return { title: 'Social Scout ⚡', tierColor: '#2979FF' };
}

export function calculateLevel(xp: number): LevelInfo {
  let lvl = 1;
  let accumulated = 0;
  let requirement = 100;

  while (xp >= accumulated + requirement) {
    accumulated += requirement;
    lvl++;
    requirement = Math.floor(requirement * 1.15 + 50);
  }

  const currentLevelXp = xp - accumulated;
  const progressPercent = Math.min(100, Math.round((currentLevelXp / requirement) * 100));
  const { title, tierColor } = getLevelRankTitle(lvl);

  return {
    level: lvl,
    title,
    currentXp: xp,
    nextLevelXp: accumulated + requirement,
    progressPercent,
    tierColor
  };
}

export function checkAchievements(user: User, achievements: Achievement[]): { updatedAchievements: Achievement[]; newlyUnlocked: Achievement[] } {
  const newlyUnlocked: Achievement[] = [];
  
  const updated = achievements.map(ach => {
    if (ach.isUnlocked) return ach;

    let newProgress = ach.progress;
    let unlocked = false;

    switch (ach.id) {
      case 'ach_01': // First step
        newProgress = user.completedChallengesCount;
        unlocked = newProgress >= ach.maxProgress;
        break;
      case 'ach_02': // 7 Day streak
        newProgress = user.streakDays;
        unlocked = newProgress >= ach.maxProgress;
        break;
      case 'ach_03': // Challenge Maker
        newProgress = user.createdChallengesCount;
        unlocked = newProgress >= ach.maxProgress;
        break;
      case 'ach_04': // 1K participants
        newProgress = user.totalParticipantsSum;
        unlocked = newProgress >= ach.maxProgress;
        break;
      case 'ach_05': // Top creator
        newProgress = user.creatorScore;
        unlocked = newProgress >= ach.maxProgress;
        break;
      case 'ach_07': // Viral sensation (5k completions)
        newProgress = user.totalParticipantsSum || 0;
        unlocked = newProgress >= ach.maxProgress;
        break;
      case 'ach_08': // Streak Titan (14 days)
        newProgress = user.streakDays;
        unlocked = newProgress >= ach.maxProgress;
        break;
      default:
        break;
    }

    if (unlocked && !ach.isUnlocked) {
      const unlockedAch: Achievement = {
        ...ach,
        progress: newProgress,
        isUnlocked: true,
        unlockedAt: new Date().toISOString()
      };
      newlyUnlocked.push(unlockedAch);
      return unlockedAch;
    }

    return { ...ach, progress: newProgress };
  });

  return { updatedAchievements: updated, newlyUnlocked };
}
