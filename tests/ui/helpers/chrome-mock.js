// chrome-mock.js - Comprehensive Chrome API mocks for Playwright UI tests

/**
 * Returns the default full state object that chrome.runtime.sendMessage
 * returns when called with { action: 'getFullState' }.
 */
function getDefaultFullState() {
  return {
    timerState: {
      state: 'idle',
      timerType: 'focus',
      timeRemaining: 1500,
      endTime: null,
      pomodorosCompleted: 0,
    },
    session: {
      state: 'idle',
      currentPomodoro: 0,
      completedType: null,
    },
    settings: {
      focusDuration: 1500,
      shortBreakDuration: 300,
      longBreakDuration: 900,
      longBreakInterval: 4,
      autoStartBreaks: true,
      autoStartFocus: false,
      notificationSound: 'bell',
      desktopNotifications: true,
      badgeDisplay: 'minutes',
      selectedPath: 'owl',
    },
    game: {
      totalXP: 0,
      currentLevel: 1,
      streak: { current: 0, best: 0, lastActiveDate: null },
      personalBest: { pomodoros: 0, date: null },
      prestigeCount: 0,
      chestsOpened: 0,
      unlockedPath: 'owl',
    },
    today: {
      date: '2026-03-19',
      pomodoros: 0,
      shortBreaks: 0,
      longBreaks: 0,
      focusMinutes: 0,
      xpEarned: 0,
    },
    dailyChallenge: {
      name: 'Complete 4 pomodoros',
      progress: 0,
      target: 4,
      completed: false,
    },
    pendingChest: {
      available: false,
      tier: 1,
      chestsEarnedToday: 0,
    },
  };
}

/**
 * Returns the default storage data used by pages that access chrome.storage.local directly
 * (history, collection, settings pages).
 */
function getDefaultStorageData() {
  return {
    settings: {
      focusDuration: 25,
      shortBreakDuration: 5,
      longBreakDuration: 15,
      longBreakInterval: 4,
      autoStartBreaks: true,
      autoStartFocus: false,
      notificationSound: 'bell',
      desktopNotifications: true,
      badgeDisplay: 'minutes',
      selectedPath: 'owl',
    },
    game: {
      totalXP: 0,
      currentLevel: 1,
      streak: { current: 0, best: 0, lastActiveDate: null },
      personalBest: { pomodoros: 0, date: null },
      chestsOpened: 0,
      prestigeCount: 0,
      unlockedPath: 'owl',
    },
    today: {
      date: '2026-03-19',
      pomodoros: 0,
      shortBreaks: 0,
      longBreaks: 0,
      focusMinutes: 0,
      xpEarned: 0,
    },
    history: [],
    collectedQuotes: [],
    collectedVocabulary: [],
    dailyChallenge: {
      id: 'warm_up',
      name: 'Warm Up',
      description: 'Complete 4 pomodoros today',
      target: 4,
      xpReward: 50,
      progressKey: 'pomodoros',
      date: '2026-03-19',
      progress: 0,
      completed: false,
    },
    weeklyChallenge: {
      id: 'weekly_thirty',
      name: 'Weekly Thirty',
      description: '30 total pomodoros this week',
      target: 30,
      xpReward: 200,
      progressType: 'weeklyPomodoros',
      weekStart: '2026-03-16',
      progress: 0,
      completed: false,
    },
    pendingChest: {
      available: false,
      tier: 1,
      earnedAt: null,
      chestsEarnedToday: 0,
    },
  };
}

/**
 * Returns the Chrome API mock init script string to be injected via page.addInitScript().
 * This sets up window.chrome before any page scripts run.
 *
 * @param {object} storageOverrides - overrides merged into getDefaultStorageData()
 * @param {object} fullStateOverrides - overrides deep-merged into getDefaultFullState()
 */
function getChromeInitScript(storageOverrides = {}, fullStateOverrides = {}) {
  const storageData = getDefaultStorageData();
  // Merge overrides
  for (const [key, value] of Object.entries(storageOverrides)) {
    storageData[key] = value;
  }

  const fullState = getDefaultFullState();
  // Deep-merge full state overrides (one level deep)
  for (const [key, value] of Object.entries(fullStateOverrides)) {
    if (typeof value === 'object' && value !== null && !Array.isArray(value) && fullState[key]) {
      fullState[key] = { ...fullState[key], ...value };
    } else {
      fullState[key] = value;
    }
  }

  return `
    // In-memory storage for chrome.storage.local mock
    window.__chromeMockStorage = ${JSON.stringify(storageData)};
    window.__chromeFullState = ${JSON.stringify(fullState)};

    window.chrome = {
      runtime: {
        sendMessage: function(message, callback) {
          const state = window.__chromeFullState;
          let response = state;

          if (message && message.action === 'getFullState') {
            response = state;
          } else if (message && message.action === 'updateSettings') {
            response = { success: true };
          } else if (message && message.action === 'openChest') {
            response = {
              success: true,
              reward: {
                type: 'quote',
                item: { text: 'Test quote', author: 'Test Author' }
              }
            };
          } else {
            response = { success: true };
          }

          if (typeof callback === 'function') {
            callback(response);
          }
          return Promise.resolve(response);
        },
        onMessage: {
          addListener: function(fn) {
            // Store listener for potential test use
            window.__chromeMessageListeners = window.__chromeMessageListeners || [];
            window.__chromeMessageListeners.push(fn);
          },
          removeListener: function() {},
        },
        getURL: function(path) {
          return path;
        },
        lastError: null,
      },
      storage: {
        local: {
          get: function(keys, callback) {
            const storage = window.__chromeMockStorage;
            let result = {};

            if (keys === null || keys === undefined) {
              result = { ...storage };
            } else if (typeof keys === 'string') {
              if (storage[keys] !== undefined) {
                result[keys] = JSON.parse(JSON.stringify(storage[keys]));
              }
            } else if (Array.isArray(keys)) {
              for (const key of keys) {
                if (storage[key] !== undefined) {
                  result[key] = JSON.parse(JSON.stringify(storage[key]));
                }
              }
            } else if (typeof keys === 'object') {
              for (const [key, defaultVal] of Object.entries(keys)) {
                result[key] = storage[key] !== undefined
                  ? JSON.parse(JSON.stringify(storage[key]))
                  : defaultVal;
              }
            }

            if (typeof callback === 'function') {
              callback(result);
            }
            return Promise.resolve(result);
          },
          set: function(items, callback) {
            const storage = window.__chromeMockStorage;
            for (const [key, value] of Object.entries(items)) {
              storage[key] = JSON.parse(JSON.stringify(value));
            }
            if (typeof callback === 'function') {
              callback();
            }
            return Promise.resolve();
          },
          remove: function(keys, callback) {
            const storage = window.__chromeMockStorage;
            const keyArr = typeof keys === 'string' ? [keys] : keys;
            for (const key of keyArr) {
              delete storage[key];
            }
            if (typeof callback === 'function') {
              callback();
            }
            return Promise.resolve();
          },
          clear: function(callback) {
            window.__chromeMockStorage = {};
            if (typeof callback === 'function') {
              callback();
            }
            return Promise.resolve();
          },
          onChanged: {
            addListener: function() {},
            removeListener: function() {},
          },
        },
      },
      tabs: {
        create: function(options, callback) {
          window.__lastTabCreated = options;
          if (typeof callback === 'function') {
            callback({ id: 1, url: options.url });
          }
          return Promise.resolve({ id: 1, url: options.url });
        },
      },
      i18n: {
        getMessage: function(key) {
          return key;
        },
      },
      alarms: {
        create: function() { return Promise.resolve(); },
        clear: function() { return Promise.resolve(true); },
        get: function(name, callback) {
          if (typeof callback === 'function') callback(null);
          return Promise.resolve(null);
        },
        onAlarm: {
          addListener: function() {},
          removeListener: function() {},
        },
      },
      notifications: {
        create: function() { return Promise.resolve('notification-id'); },
        clear: function() { return Promise.resolve(true); },
        onClicked: {
          addListener: function() {},
          removeListener: function() {},
        },
      },
    };
  `;
}

module.exports = {
  getDefaultFullState,
  getDefaultStorageData,
  getChromeInitScript,
};
