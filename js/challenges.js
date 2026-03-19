// challenges.js - Daily and weekly challenge system

import { Storage } from './storage.js';
import { getTodayDate, getWeekStart, hashString } from './utils.js';

// Daily challenges pool — only uses fields that are actually tracked:
// today.pomodoros, today.focusMinutes, today.shortBreaks, today.longBreaks
export const DAILY_CHALLENGES = [
  {
    id: 'sprinter',
    name: 'Sprinter',
    description: 'Complete 6 pomodoros today',
    target: 6,
    xpReward: 50,
    progressKey: 'pomodoros'
  },
  {
    id: 'marathon',
    name: 'Marathon',
    description: 'Complete 12 pomodoros today',
    target: 12,
    xpReward: 50,
    progressKey: 'pomodoros'
  },
  {
    id: 'half_day',
    name: 'Half Day',
    description: 'Accumulate 3 hours of focus time',
    target: 180,
    xpReward: 50,
    progressKey: 'focusMinutes'
  },
  {
    id: 'warm_up',
    name: 'Warm Up',
    description: 'Complete 4 pomodoros today',
    target: 4,
    xpReward: 50,
    progressKey: 'pomodoros'
  },
  {
    id: 'deep_work',
    name: 'Deep Work',
    description: 'Accumulate 2 hours of focus time',
    target: 120,
    xpReward: 50,
    progressKey: 'focusMinutes'
  },
  {
    id: 'eight_ball',
    name: 'Eight Ball',
    description: 'Complete 8 pomodoros today',
    target: 8,
    xpReward: 50,
    progressKey: 'pomodoros'
  },
  {
    id: 'full_day',
    name: 'Full Day',
    description: 'Accumulate 5 hours of focus time',
    target: 300,
    xpReward: 50,
    progressKey: 'focusMinutes'
  },
  {
    id: 'solid_five',
    name: 'Solid Five',
    description: 'Complete 5 pomodoros today',
    target: 5,
    xpReward: 50,
    progressKey: 'pomodoros'
  },
  {
    id: 'ten_strong',
    name: 'Ten Strong',
    description: 'Complete 10 pomodoros today',
    target: 10,
    xpReward: 50,
    progressKey: 'pomodoros'
  },
  {
    id: 'focus_hour',
    name: 'Focus Hour',
    description: 'Accumulate 1 hour of focus time',
    target: 60,
    xpReward: 50,
    progressKey: 'focusMinutes'
  }
];

// Weekly challenges pool — uses data derivable from history + today
export const WEEKLY_CHALLENGES = [
  {
    id: 'consistent',
    name: 'Consistent',
    description: 'Complete at least 4 pomodoros on 5 different days',
    target: 5,
    xpReward: 200,
    progressType: 'daysWithFourPlus'
  },
  {
    id: 'fifty_club',
    name: 'Fifty Club',
    description: '50 total pomodoros this week',
    target: 50,
    xpReward: 200,
    progressType: 'weeklyPomodoros'
  },
  {
    id: 'century',
    name: 'Century',
    description: '100 total pomodoros this week',
    target: 100,
    xpReward: 200,
    progressType: 'weeklyPomodoros'
  },
  {
    id: 'streak_lord',
    name: 'Streak Lord',
    description: 'Maintain a 7-day streak',
    target: 7,
    xpReward: 200,
    progressType: 'streak'
  },
  {
    id: 'weekly_thirty',
    name: 'Weekly Thirty',
    description: '30 total pomodoros this week',
    target: 30,
    xpReward: 200,
    progressType: 'weeklyPomodoros'
  },
  {
    id: 'focus_marathon',
    name: 'Focus Marathon',
    description: 'Accumulate 20 hours of focus time this week',
    target: 1200,
    xpReward: 200,
    progressType: 'weeklyFocusMinutes'
  },
  {
    id: 'three_day_streak',
    name: 'Three Day Streak',
    description: 'Complete at least 4 pomodoros on 3 different days',
    target: 3,
    xpReward: 200,
    progressType: 'daysWithFourPlus'
  }
];

export const Challenges = {
  /**
   * Select daily challenge based on date
   */
  selectDailyChallenge(date = getTodayDate()) {
    const seed = hashString(date);
    const index = seed % DAILY_CHALLENGES.length;
    return DAILY_CHALLENGES[index];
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
      const progress = today[dailyChallenge.progressKey] || 0;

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
      const progress = await this.getWeeklyProgress(weeklyChallenge);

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
   * Get progress for a weekly challenge based on its type
   */
  async getWeeklyProgress(challenge) {
    switch (challenge.progressType) {
      case 'weeklyPomodoros':
        return await this.getWeeklyPomodoroCount();

      case 'weeklyFocusMinutes':
        return await this.getWeeklyFocusMinutes();

      case 'daysWithFourPlus':
        return await this.getDaysWithFourPlus();

      case 'streak': {
        const game = await Storage.getGame();
        return game.streak.current;
      }

      default:
        return await this.getWeeklyPomodoroCount();
    }
  },

  /**
   * Get total pomodoros for current week
   */
  async getWeeklyPomodoroCount() {
    const history = await Storage.getHistory();
    const today = await Storage.getToday();
    const weekStart = getWeekStart();

    let total = today.pomodoros;

    for (const day of history) {
      if (day.date >= weekStart && day.date !== today.date) {
        total += day.pomodoros;
      }
    }

    return total;
  },

  /**
   * Get total focus minutes for current week
   */
  async getWeeklyFocusMinutes() {
    const history = await Storage.getHistory();
    const today = await Storage.getToday();
    const weekStart = getWeekStart();

    let total = today.focusMinutes || 0;

    for (const day of history) {
      if (day.date >= weekStart && day.date !== today.date) {
        total += day.focusMinutes || 0;
      }
    }

    return total;
  },

  /**
   * Get number of days this week with 4+ pomodoros
   */
  async getDaysWithFourPlus() {
    const history = await Storage.getHistory();
    const today = await Storage.getToday();
    const weekStart = getWeekStart();

    let count = 0;

    if (today.pomodoros >= 4) {
      count++;
    }

    for (const day of history) {
      if (day.date >= weekStart && day.date !== today.date && day.pomodoros >= 4) {
        count++;
      }
    }

    return count;
  },

  /**
   * Get challenge display info
   */
  getChallengeDisplayInfo(challenge) {
    if (!challenge) return null;

    const target = challenge.target || 1; // Prevent division by zero
    const progressPercent = Math.min(100, Math.round((challenge.progress / target) * 100));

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
