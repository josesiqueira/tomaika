// gamification.js - XP, levels, challenges logic

import { Storage } from './storage.js';
import { getTodayDate, isYesterday, isSameDay } from './utils.js';

// XP thresholds for each level (cumulative)
export const XP_THRESHOLDS = [0, 400, 1200, 3000, 6000, 10000, 15000, 21000];

// Level titles for each path
export const LEVEL_TITLES = {
  owl: [
    'Hatchling',
    'Apprentice',
    'Night Scholar',
    'Day Hunter',
    'Sage',
    'Arctic Watcher',
    'Phantom',
    'Pöllökuningas'
  ],
  corvid: [
    'Pesäpoika',
    'Tiedustelija',
    'Selviytyjä',
    'Keppostellija',
    'Varjo',
    'Kulkija',
    'Oraakkeli',
    'Kaarne'
  ]
};

// Finnish owl names for each level
export const OWL_NAMES = {
  owl: [
    'Varpuspöllö',
    'Helmipöllö',
    'Lehtopöllö',
    'Hiiripöllö',
    'Viirupöllö',
    'Tunturipöllö',
    'Lapinpöllö',
    'Huuhkaja'
  ],
  corvid: [
    'Naakka (poikanen)',
    'Naakka',
    'Varis (nuori)',
    'Varis',
    'Nokivaris',
    'Korppi (nuori)',
    'Korppi',
    'Korppi (vanha)'
  ]
};

// English names
export const ENGLISH_NAMES = {
  owl: [
    'Eurasian Pygmy Owl',
    'Boreal Owl',
    'Tawny Owl',
    'Northern Hawk Owl',
    'Ural Owl',
    'Snowy Owl',
    'Great Grey Owl',
    'Eurasian Eagle Owl'
  ],
  corvid: [
    'Jackdaw (chick)',
    'Jackdaw',
    'Hooded Crow (young)',
    'Hooded Crow',
    'Carrion Crow',
    'Raven (young)',
    'Raven',
    'Raven (elder)'
  ]
};

export const Gamification = {
  /**
   * Calculate level from XP
   */
  calculateLevel(xp) {
    for (let i = XP_THRESHOLDS.length - 1; i >= 0; i--) {
      if (xp >= XP_THRESHOLDS[i]) {
        return i + 1;
      }
    }
    return 1;
  },

  /**
   * Get XP needed for next level
   */
  getXPForNextLevel(currentXP) {
    const level = this.calculateLevel(currentXP);
    if (level >= 8) return 0;
    return XP_THRESHOLDS[level] - currentXP;
  },

  /**
   * Get progress percentage to next level
   */
  getLevelProgress(currentXP) {
    const level = this.calculateLevel(currentXP);
    if (level >= 8) return 100;

    const currentThreshold = XP_THRESHOLDS[level - 1];
    const nextThreshold = XP_THRESHOLDS[level];
    const progress = (currentXP - currentThreshold) / (nextThreshold - currentThreshold);

    return Math.round(progress * 100);
  },

  /**
   * Get level info for display
   */
  getLevelInfo(xp, path = 'owl') {
    const level = this.calculateLevel(xp);
    return {
      level,
      title: LEVEL_TITLES[path][level - 1],
      finnishName: OWL_NAMES[path][level - 1],
      englishName: ENGLISH_NAMES[path][level - 1],
      progress: this.getLevelProgress(xp),
      xpToNext: this.getXPForNextLevel(xp),
      isMaxLevel: level >= 8
    };
  },

  /**
   * Calculate XP for completing a pomodoro
   */
  calculatePomodoroXP(streakDays) {
    const baseXP = 10;
    const streakBonus = streakDays * 2;
    return baseXP + streakBonus;
  },

  /**
   * Award XP and update game state
   */
  async awardXP(amount, source) {
    const game = await Storage.getGame();
    const oldLevel = this.calculateLevel(game.totalXP);

    game.totalXP += amount;
    game.currentLevel = this.calculateLevel(game.totalXP);

    await Storage.updateGame(game);

    const leveledUp = game.currentLevel > oldLevel;
    const reachedMax = game.currentLevel === 8 && oldLevel < 8;

    return {
      newXP: game.totalXP,
      newLevel: game.currentLevel,
      leveledUp,
      reachedMax,
      xpAwarded: amount
    };
  },

  /**
   * Update streak based on today's pomodoros
   */
  async updateStreak() {
    const today = await Storage.getToday();
    const game = await Storage.getGame();
    const currentDate = getTodayDate();
    const MIN_POMODOROS = 4;

    // Not enough pomodoros today
    if (today.pomodoros < MIN_POMODOROS) {
      return game.streak;
    }

    // Already updated today
    if (game.streak.lastActiveDate === currentDate) {
      return game.streak;
    }

    const streak = { ...game.streak };

    if (isYesterday(streak.lastActiveDate)) {
      // Continued streak
      streak.current += 1;
      streak.best = Math.max(streak.best, streak.current);
    } else if (!isSameDay(streak.lastActiveDate, currentDate)) {
      // Streak broken (or first day)
      streak.current = 1;
    }

    streak.lastActiveDate = currentDate;
    await Storage.updateGame({ streak });

    return streak;
  },

  /**
   * Check and update personal best
   * Only awards bonus XP once per new record (when count first exceeds previous PB)
   */
  async checkPersonalBest() {
    const today = await Storage.getToday();
    const game = await Storage.getGame();

    if (today.pomodoros > game.personalBest.pomodoros) {
      // Only award XP if this is the first pomodoro past the old record
      const justBeaten = today.pomodoros === game.personalBest.pomodoros + 1;

      const personalBest = {
        pomodoros: today.pomodoros,
        date: today.date
      };
      await Storage.updateGame({ personalBest });

      return { beaten: justBeaten, xpBonus: justBeaten ? 100 : 0 };
    }

    return { beaten: false, xpBonus: 0 };
  },

  /**
   * Get chest tier based on total XP
   */
  getChestTier(totalXP) {
    if (totalXP >= 15000) return 4; // Obsidian
    if (totalXP >= 10000) return 3; // Gold
    if (totalXP >= 2000) return 2;  // Silver
    return 1; // Bronze
  },

  /**
   * Check if user earned a chest
   * @param {number} pomodoroCount - current pomodoro count for today (passed in to avoid extra storage read)
   */
  async checkChestEligibility(pomodoroCount) {
    const pending = await Storage.getPendingChest();

    // Award a chest every 4 pomodoros, using count-based check
    // chestsEarnedToday tracks how many chests have been earned, so we never miss one
    const chestsDeserved = Math.floor(pomodoroCount / 4);
    const chestsEarnedToday = pending.chestsEarnedToday || 0;

    if (chestsDeserved > chestsEarnedToday) {
      const game = await Storage.getGame();
      const tier = this.getChestTier(game.totalXP);

      await Storage.setPendingChest({
        available: true,
        tier: tier,
        earnedAt: new Date().toISOString(),
        chestsEarnedToday: chestsDeserved
      });

      return { earned: true, tier };
    }

    return { earned: false, tier: null };
  },

  /**
   * Handle prestige (reaching max level)
   */
  async handlePrestige() {
    const game = await Storage.getGame();

    if (game.currentLevel < 8) {
      return { success: false, message: 'Must reach level 8 to prestige' };
    }

    const prestigeCount = game.prestigeCount + 1;
    const unlockedPath = prestigeCount >= 1 ? 'both' : 'owl';

    await Storage.updateGame({
      totalXP: 0,
      currentLevel: 1,
      prestigeCount,
      unlockedPath
    });

    return {
      success: true,
      prestigeCount,
      corvidUnlocked: prestigeCount === 1
    };
  }
};

export default Gamification;
