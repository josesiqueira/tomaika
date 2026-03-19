// storage.js - Chrome storage abstraction

import { getTodayDate, getWeekStart } from './utils.js';

export const STORAGE_KEYS = {
  SETTINGS: 'settings',
  SESSION: 'session',
  TODAY: 'today',
  GAME: 'game',
  DAILY_CHALLENGE: 'dailyChallenge',
  WEEKLY_CHALLENGE: 'weeklyChallenge',
  HISTORY: 'history',
  COLLECTED_QUOTES: 'collectedQuotes',
  COLLECTED_VOCABULARY: 'collectedVocabulary',
  PENDING_CHEST: 'pendingChest'
};

export const DEFAULT_SETTINGS = {
  focusDuration: 25,
  shortBreakDuration: 5,
  longBreakDuration: 15,
  longBreakInterval: 4,
  autoStartBreaks: true,
  autoStartFocus: false,
  notificationSound: 'bell',
  badgeDisplay: 'minutes',
  selectedPath: 'owl',
  desktopNotifications: true
};

export const DEFAULT_SESSION = {
  state: 'idle',
  timeRemaining: 0,
  currentPomodoro: 0,
  startedAt: null,
  pausedAt: null,
  timerType: null
};

export const DEFAULT_GAME = {
  totalXP: 0,
  currentLevel: 1,
  streak: {
    current: 0,
    lastActiveDate: null,
    best: 0
  },
  personalBest: {
    pomodoros: 0,
    date: null
  },
  chestsOpened: 0,
  prestigeCount: 0,
  unlockedPath: 'owl'
};

export const Storage = {
  async get(key) {
    const result = await chrome.storage.local.get(key);
    return result[key];
  },

  async set(key, value) {
    await chrome.storage.local.set({ [key]: value });
  },

  async update(key, updateFn) {
    const current = await this.get(key);
    const updated = updateFn(current);
    await this.set(key, updated);
    return updated;
  },

  async getAll() {
    return await chrome.storage.local.get(null);
  },

  async reset() {
    await chrome.storage.local.clear();
    await this.initializeDefaults();
  },

  async initializeDefaults() {
    const today = getTodayDate();
    const weekStart = getWeekStart();

    const defaults = {
      [STORAGE_KEYS.SETTINGS]: DEFAULT_SETTINGS,
      [STORAGE_KEYS.SESSION]: DEFAULT_SESSION,
      [STORAGE_KEYS.TODAY]: {
        date: today,
        pomodoros: 0,
        shortBreaks: 0,
        longBreaks: 0,
        focusMinutes: 0
      },
      [STORAGE_KEYS.GAME]: DEFAULT_GAME,
      [STORAGE_KEYS.DAILY_CHALLENGE]: null,
      [STORAGE_KEYS.WEEKLY_CHALLENGE]: null,
      [STORAGE_KEYS.HISTORY]: [],
      [STORAGE_KEYS.COLLECTED_QUOTES]: [],
      [STORAGE_KEYS.COLLECTED_VOCABULARY]: [],
      [STORAGE_KEYS.PENDING_CHEST]: {
        available: false,
        tier: 1,
        earnedAt: null,
        chestsEarnedToday: 0
      }
    };

    for (const [key, value] of Object.entries(defaults)) {
      const existing = await this.get(key);
      if (existing === undefined) {
        await this.set(key, value);
      }
    }
  },

  async getSettings() {
    const settings = await this.get(STORAGE_KEYS.SETTINGS);
    return { ...DEFAULT_SETTINGS, ...settings };
  },

  async updateSettings(newSettings) {
    const current = await this.getSettings();
    const updated = { ...current, ...newSettings };
    await this.set(STORAGE_KEYS.SETTINGS, updated);
    return updated;
  },

  async getSession() {
    const session = await this.get(STORAGE_KEYS.SESSION);
    return { ...DEFAULT_SESSION, ...session };
  },

  async updateSession(newSession) {
    const current = await this.getSession();
    const updated = { ...current, ...newSession };
    await this.set(STORAGE_KEYS.SESSION, updated);
    return updated;
  },

  async getToday() {
    const today = await this.get(STORAGE_KEYS.TODAY);
    const currentDate = getTodayDate();

    // Check if we need to roll over to a new day
    if (!today || today.date !== currentDate) {
      // Save old day to history if it exists
      if (today && today.date && today.pomodoros > 0) {
        await this.addToHistory(today);
      }

      // Create new day
      const newToday = {
        date: currentDate,
        pomodoros: 0,
        shortBreaks: 0,
        longBreaks: 0,
        focusMinutes: 0
      };
      await this.set(STORAGE_KEYS.TODAY, newToday);

      // Reset daily chest counter
      const pendingChest = await this.getPendingChest();
      await this.setPendingChest({ ...pendingChest, chestsEarnedToday: 0 });

      return newToday;
    }

    return today;
  },

  async updateToday(updates) {
    const today = await this.getToday();
    const updated = { ...today, ...updates };
    await this.set(STORAGE_KEYS.TODAY, updated);
    return updated;
  },

  async getGame() {
    const game = await this.get(STORAGE_KEYS.GAME);
    return { ...DEFAULT_GAME, ...game };
  },

  async updateGame(updates) {
    const game = await this.getGame();
    const updated = { ...game, ...updates };
    await this.set(STORAGE_KEYS.GAME, updated);
    return updated;
  },

  async addToHistory(dayData) {
    const history = await this.get(STORAGE_KEYS.HISTORY) || [];

    // Don't add duplicate entries
    const exists = history.some(h => h.date === dayData.date);
    if (!exists) {
      history.push({
        ...dayData,
        xpEarned: dayData.xpEarned || 0
      });

      // Keep only last 120 days (4 months)
      if (history.length > 120) {
        history.shift();
      }

      await this.set(STORAGE_KEYS.HISTORY, history);
    }
  },

  async getHistory() {
    return await this.get(STORAGE_KEYS.HISTORY) || [];
  },

  async getPendingChest() {
    return await this.get(STORAGE_KEYS.PENDING_CHEST) || {
      available: false,
      tier: 1,
      earnedAt: null,
      chestsEarnedToday: 0
    };
  },

  async setPendingChest(chest) {
    await this.set(STORAGE_KEYS.PENDING_CHEST, chest);
  },

  async getCollectedQuotes() {
    return await this.get(STORAGE_KEYS.COLLECTED_QUOTES) || [];
  },

  async addCollectedQuote(quote) {
    const quotes = await this.getCollectedQuotes();
    quotes.push({
      ...quote,
      collectedAt: new Date().toISOString()
    });
    await this.set(STORAGE_KEYS.COLLECTED_QUOTES, quotes);
  },

  async getCollectedVocabulary() {
    return await this.get(STORAGE_KEYS.COLLECTED_VOCABULARY) || [];
  },

  async addCollectedVocabulary(vocab) {
    const vocabulary = await this.getCollectedVocabulary();
    vocabulary.push({
      ...vocab,
      collectedAt: new Date().toISOString()
    });
    await this.set(STORAGE_KEYS.COLLECTED_VOCABULARY, vocabulary);
  },

  async getDailyChallenge() {
    return await this.get(STORAGE_KEYS.DAILY_CHALLENGE);
  },

  async setDailyChallenge(challenge) {
    await this.set(STORAGE_KEYS.DAILY_CHALLENGE, challenge);
  },

  async getWeeklyChallenge() {
    return await this.get(STORAGE_KEYS.WEEKLY_CHALLENGE);
  },

  async setWeeklyChallenge(challenge) {
    await this.set(STORAGE_KEYS.WEEKLY_CHALLENGE, challenge);
  }
};

export default Storage;
