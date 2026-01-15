// challenges.js - Daily and weekly challenge system

import { Storage } from './storage.js';
import { getTodayDate, getWeekStart, hashString } from './utils.js';

// Daily challenges pool
export const DAILY_CHALLENGES = [
  {
    id: 'early_bird',
    name: 'Early Bird',
    description: 'Complete 3 pomodoros before 10am',
    target: 3,
    xpReward: 50,
    checkFn: (today, session) => {
      // This requires tracking time of completion - simplified for now
      return today.earlyPomodoros >= 3;
    }
  },
  {
    id: 'sprinter',
    name: 'Sprinter',
    description: 'Complete 6 pomodoros today',
    target: 6,
    xpReward: 50,
    checkFn: (today) => today.pomodoros >= 6
  },
  {
    id: 'marathon',
    name: 'Marathon',
    description: 'Complete 12 pomodoros today',
    target: 12,
    xpReward: 50,
    checkFn: (today) => today.pomodoros >= 12
  },
  {
    id: 'night_scholar',
    name: 'Night Scholar',
    description: 'Complete a pomodoro after 9pm',
    target: 1,
    xpReward: 50,
    checkFn: (today) => today.nightPomodoros >= 1
  },
  {
    id: 'quick_start',
    name: 'Quick Start',
    description: 'Start your first pomodoro within 30min of opening browser',
    target: 1,
    xpReward: 50,
    checkFn: (today) => today.quickStart === true
  },
  {
    id: 'zen_mode',
    name: 'Zen Mode',
    description: 'Complete 4 pomodoros without skipping breaks',
    target: 4,
    xpReward: 50,
    checkFn: (today) => today.zenPomodoros >= 4
  },
  {
    id: 'on_fire',
    name: 'On Fire',
    description: 'Complete 3 pomodoros in a row',
    target: 3,
    xpReward: 50,
    checkFn: (today) => today.consecutivePomodoros >= 3
  },
  {
    id: 'half_day',
    name: 'Half Day',
    description: 'Accumulate 3 hours of focus time',
    target: 180,
    xpReward: 50,
    checkFn: (today) => today.focusMinutes >= 180
  },
  {
    id: 'no_skip',
    name: 'No Skip',
    description: 'Complete 5 pomodoros without skipping any',
    target: 5,
    xpReward: 50,
    checkFn: (today) => today.noSkipPomodoros >= 5
  },
  {
    id: 'power_hour',
    name: 'Power Hour',
    description: 'Complete 2 pomodoros within 1 hour',
    target: 2,
    xpReward: 50,
    checkFn: (today) => today.powerHourComplete === true
  }
];

// Weekly challenges pool
export const WEEKLY_CHALLENGES = [
  {
    id: 'consistent',
    name: 'Consistent',
    description: 'At least 4 pomodoros every day this week',
    target: 7,
    xpReward: 200,
    checkFn: (weekData) => weekData.daysWithFourPlus >= 7
  },
  {
    id: 'fifty_club',
    name: 'Fifty Club',
    description: '50 total pomodoros this week',
    target: 50,
    xpReward: 200,
    checkFn: (weekData) => weekData.totalPomodoros >= 50
  },
  {
    id: 'century',
    name: 'Century',
    description: '100 total pomodoros this week',
    target: 100,
    xpReward: 200,
    checkFn: (weekData) => weekData.totalPomodoros >= 100
  },
  {
    id: 'streak_lord',
    name: 'Streak Lord',
    description: 'Maintain a 7-day streak',
    target: 7,
    xpReward: 200,
    checkFn: (weekData, game) => game.streak.current >= 7
  },
  {
    id: 'beat_yourself',
    name: 'Beat Yourself',
    description: 'Beat your previous weekly record',
    target: 0, // Dynamic
    xpReward: 200,
    checkFn: (weekData) => weekData.beatWeeklyRecord === true
  },
  {
    id: 'weekend_warrior',
    name: 'Weekend Warrior',
    description: '10+ pomodoros on Saturday or Sunday',
    target: 10,
    xpReward: 200,
    checkFn: (weekData) => weekData.weekendPomodoros >= 10
  },
  {
    id: 'perfect_week',
    name: 'Perfect Week',
    description: 'Complete all 7 daily challenges',
    target: 7,
    xpReward: 200,
    checkFn: (weekData) => weekData.dailyChallengesCompleted >= 7
  }
];

export const Challenges = {
  /**
   * Select daily challenge based on date
   */
  selectDailyChallenge(date = getTodayDate()) {
    const seed = hashString(date);
    // Use simpler challenges more often at the start
    const availableChallenges = DAILY_CHALLENGES;
    const index = seed % availableChallenges.length;
    return availableChallenges[index];
  },

  /**
   * Select weekly challenge based on week start
   */
  selectWeeklyChallenge(weekStart = getWeekStart()) {
    const seed = hashString(weekStart);
    const index = seed % WEEKLY_CHALLENGES.length;
    return WEEKLY_CHALLENGES[index];
  },

  /**
   * Initialize or get today's challenge
   */
  async getDailyChallenge() {
    const today = getTodayDate();
    let challenge = await Storage.getDailyChallenge();

    // Check if we need a new challenge
    if (!challenge || challenge.date !== today) {
      const selected = this.selectDailyChallenge(today);
      challenge = {
        ...selected,
        date: today,
        progress: 0,
        completed: false
      };
      await Storage.setDailyChallenge(challenge);
    }

    return challenge;
  },

  /**
   * Initialize or get this week's challenge
   */
  async getWeeklyChallenge() {
    const weekStart = getWeekStart();
    let challenge = await Storage.getWeeklyChallenge();

    // Check if we need a new challenge
    if (!challenge || challenge.weekStart !== weekStart) {
      const selected = this.selectWeeklyChallenge(weekStart);
      challenge = {
        ...selected,
        weekStart: weekStart,
        progress: 0,
        completed: false
      };
      await Storage.setWeeklyChallenge(challenge);
    }

    return challenge;
  },

  /**
   * Update challenge progress after completing a pomodoro
   */
  async updateChallengeProgress() {
    const today = await Storage.getToday();
    const dailyChallenge = await this.getDailyChallenge();
    const weeklyChallenge = await this.getWeeklyChallenge();
    const results = { daily: null, weekly: null };

    // Update daily challenge progress
    if (dailyChallenge && !dailyChallenge.completed) {
      let progress = 0;

      // Calculate progress based on challenge type
      switch (dailyChallenge.id) {
        case 'sprinter':
          progress = today.pomodoros;
          break;
        case 'marathon':
          progress = today.pomodoros;
          break;
        case 'half_day':
          progress = today.focusMinutes;
          break;
        case 'no_skip':
          progress = today.pomodoros; // Simplified
          break;
        default:
          progress = today.pomodoros;
      }

      const completed = progress >= dailyChallenge.target;
      await Storage.setDailyChallenge({
        ...dailyChallenge,
        progress,
        completed
      });

      if (completed && !dailyChallenge.completed) {
        results.daily = { completed: true, xpReward: dailyChallenge.xpReward };
      }
    }

    // Update weekly challenge progress
    if (weeklyChallenge && !weeklyChallenge.completed) {
      let progress = 0;

      switch (weeklyChallenge.id) {
        case 'fifty_club':
        case 'century':
          // Need to sum up the week's pomodoros
          progress = await this.getWeeklyPomodoroCount();
          break;
        default:
          progress = await this.getWeeklyPomodoroCount();
      }

      const completed = progress >= weeklyChallenge.target;
      await Storage.setWeeklyChallenge({
        ...weeklyChallenge,
        progress,
        completed
      });

      if (completed && !weeklyChallenge.completed) {
        results.weekly = { completed: true, xpReward: weeklyChallenge.xpReward };
      }
    }

    return results;
  },

  /**
   * Get total pomodoros for current week
   */
  async getWeeklyPomodoroCount() {
    const history = await Storage.getHistory();
    const today = await Storage.getToday();
    const weekStart = getWeekStart();

    let total = today.pomodoros;

    // Add history entries from this week
    for (const day of history) {
      if (day.date >= weekStart && day.date !== today.date) {
        total += day.pomodoros;
      }
    }

    return total;
  },

  /**
   * Get challenge display info
   */
  getChallengeDisplayInfo(challenge) {
    if (!challenge) return null;

    const progressPercent = Math.min(100, Math.round((challenge.progress / challenge.target) * 100));

    return {
      name: challenge.name,
      description: challenge.description,
      progress: challenge.progress,
      target: challenge.target,
      progressPercent,
      completed: challenge.completed,
      xpReward: challenge.xpReward
    };
  }
};

export default Challenges;
