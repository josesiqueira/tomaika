// background.js - Service worker for timer logic

import { Storage, DEFAULT_SESSION } from './js/storage.js';
import { Gamification } from './js/gamification.js';
import { Challenges } from './js/challenges.js';
import { formatMinutes } from './js/utils.js';
import { QUOTES } from './js/quotes.js';
import { VOCABULARY } from './js/vocabulary.js';

// Timer state (in-memory for fast access)
let timerState = {
  state: 'idle',
  timeRemaining: 0,
  timerType: null,
  endTime: null
};

// Whether we've restored state from storage this service worker lifecycle
let stateRestored = false;

// Ensure timer state is restored from storage (handles service worker restarts)
async function ensureStateRestored() {
  if (stateRestored) return;
  stateRestored = true;
  await restoreTimerState();
}

// Initialize on install
chrome.runtime.onInstalled.addListener(async () => {
  await Storage.initializeDefaults();
  await Challenges.getDailyChallenge();
  await Challenges.getWeeklyChallenge();
  stateRestored = true;
  updateBadge();
});

// Initialize on startup
chrome.runtime.onStartup.addListener(async () => {
  await Storage.initializeDefaults();
  await restoreTimerState();
  stateRestored = true;
  updateBadge();
});

// Restore timer state from storage
async function restoreTimerState() {
  const session = await Storage.getSession();

  if (session.state !== 'idle' && session.endTime) {
    const now = Date.now();
    const remaining = Math.max(0, Math.floor((session.endTime - now) / 1000));

    if (remaining > 0 && session.state !== 'paused') {
      timerState = {
        state: session.state,
        timeRemaining: remaining,
        timerType: session.timerType,
        endTime: session.endTime
      };

      // Restart completion alarm
      startCompletionAlarm(remaining);
    } else if (session.state === 'paused') {
      timerState = {
        state: 'paused',
        timeRemaining: session.timeRemaining,
        timerType: session.timerType,
        endTime: null
      };
    } else {
      // Timer expired while closed
      await handleTimerComplete();
    }
  } else if (session.state === 'paused') {
    timerState = {
      state: 'paused',
      timeRemaining: session.timeRemaining,
      timerType: session.timerType,
      endTime: null
    };
  }
}

// Alarm handlers
chrome.alarms.onAlarm.addListener(async (alarm) => {
  await ensureStateRestored();

  if (alarm.name === 'pomodoroComplete') {
    await handleTimerComplete();
  } else if (alarm.name === 'badgeUpdate') {
    await updateBadge();
  }
});

async function handleTimerComplete() {
  const previousState = timerState.state;
  const previousType = timerState.timerType;

  // Clear alarms
  await chrome.alarms.clear('pomodoroComplete');
  await chrome.alarms.clear('badgeUpdate');

  if (previousType === 'focus') {
    await completedPomodoro();
  } else if (previousType === 'short_break') {
    await Storage.updateToday({ shortBreaks: (await Storage.getToday()).shortBreaks + 1 });
  } else if (previousType === 'long_break') {
    await Storage.updateToday({ longBreaks: (await Storage.getToday()).longBreaks + 1 });
  }

  // Transition to next state
  await transitionState(previousType);

  // Show notification and open transition page
  await showNotification(previousType);
  await openTransitionPage();
}

async function completedPomodoro() {
  // Load all needed data once upfront
  const [today, game, settings] = await Promise.all([
    Storage.getToday(),
    Storage.getGame(),
    Storage.getSettings()
  ]);

  // Update today's stats
  const updatedToday = await Storage.updateToday({
    pomodoros: today.pomodoros + 1,
    focusMinutes: today.focusMinutes + settings.focusDuration
  });

  // Calculate and award XP
  const xpEarned = Gamification.calculatePomodoroXP(game.streak.current);
  await Gamification.awardXP(xpEarned, 'pomodoro');

  // Update streak
  await Gamification.updateStreak();

  // Check personal best (uses fresh today from storage which now has incremented count)
  const pbResult = await Gamification.checkPersonalBest();
  if (pbResult.beaten) {
    await Gamification.awardXP(pbResult.xpBonus, 'personal_best');
  }

  // Update challenge progress
  const challengeResults = await Challenges.updateChallengeProgress();
  if (challengeResults.daily?.completed) {
    await Gamification.awardXP(challengeResults.daily.xpReward, 'daily_challenge');
  }
  if (challengeResults.weekly?.completed) {
    await Gamification.awardXP(challengeResults.weekly.xpReward, 'weekly_challenge');
  }

  // Check for chest (use updated today count)
  await Gamification.checkChestEligibility(updatedToday.pomodoros);

  // Update session pomodoro count
  const session = await Storage.getSession();
  await Storage.updateSession({
    currentPomodoro: session.currentPomodoro + 1
  });
}

async function transitionState(previousType) {
  const settings = await Storage.getSettings();
  const session = await Storage.getSession();

  if (previousType === 'focus') {
    // Check if it's time for a long break
    const isLongBreak = session.currentPomodoro % settings.longBreakInterval === 0;
    const nextType = isLongBreak ? 'long_break' : 'short_break';
    const nextDuration = isLongBreak ? settings.longBreakDuration : settings.shortBreakDuration;

    timerState = {
      state: 'idle',
      timeRemaining: nextDuration * 60,
      timerType: nextType,
      endTime: null
    };
    await Storage.updateSession({
      state: 'idle',
      timerType: nextType,
      timeRemaining: nextDuration * 60,
      completedType: previousType
    });
  } else {
    // After break
    timerState = {
      state: 'idle',
      timeRemaining: settings.focusDuration * 60,
      timerType: 'focus',
      endTime: null
    };
    await Storage.updateSession({
      state: 'idle',
      timerType: 'focus',
      timeRemaining: settings.focusDuration * 60,
      completedType: previousType
    });
  }

  await updateBadge();

  // Notify popup
  chrome.runtime.sendMessage({
    type: 'stateChange',
    state: timerState
  }).catch(() => {});
}

async function startTimer(durationMinutes, type) {
  const durationSeconds = durationMinutes * 60;
  const endTime = Date.now() + (durationSeconds * 1000);

  timerState = {
    state: type,
    timeRemaining: durationSeconds,
    timerType: type,
    endTime: endTime
  };

  await Storage.updateSession({
    state: type,
    timerType: type,
    timeRemaining: durationSeconds,
    endTime: endTime,
    startedAt: Date.now(),
    pausedAt: null,
    completedType: null
  });

  startCompletionAlarm(durationSeconds);
  await updateBadge();
}

function startCompletionAlarm(durationSeconds) {
  // Completion alarm — fires when the timer is done
  chrome.alarms.create('pomodoroComplete', {
    delayInMinutes: durationSeconds / 60
  });

  // Badge update alarm — every 30s (Chrome's minimum for MV3)
  chrome.alarms.create('badgeUpdate', {
    periodInMinutes: 0.5
  });
}

async function pauseTimer() {
  if (timerState.state === 'idle' || timerState.state === 'paused') {
    return;
  }

  await chrome.alarms.clear('pomodoroComplete');
  await chrome.alarms.clear('badgeUpdate');

  const now = Date.now();
  const remaining = Math.max(0, Math.floor((timerState.endTime - now) / 1000));

  timerState = {
    state: 'paused',
    timeRemaining: remaining,
    timerType: timerState.timerType,
    endTime: null
  };

  await Storage.updateSession({
    state: 'paused',
    timeRemaining: remaining,
    pausedAt: now,
    endTime: null
  });

  await updateBadge();
}

async function resumeTimer() {
  if (timerState.state !== 'paused') {
    return;
  }

  const endTime = Date.now() + (timerState.timeRemaining * 1000);

  timerState = {
    state: timerState.timerType,
    timeRemaining: timerState.timeRemaining,
    timerType: timerState.timerType,
    endTime: endTime
  };

  await Storage.updateSession({
    state: timerState.timerType,
    endTime: endTime,
    pausedAt: null
  });

  startCompletionAlarm(timerState.timeRemaining);
  await updateBadge();
}

async function stopTimer() {
  await chrome.alarms.clear('pomodoroComplete');
  await chrome.alarms.clear('badgeUpdate');

  const settings = await Storage.getSettings();

  timerState = {
    state: 'idle',
    timeRemaining: settings.focusDuration * 60,
    timerType: 'focus',
    endTime: null
  };

  await Storage.updateSession({
    ...DEFAULT_SESSION,
    timeRemaining: settings.focusDuration * 60,
    timerType: 'focus',
    completedType: null
  });

  await updateBadge();
}

async function skipTimer() {
  // Guard: only skip if timer is actually running (not idle/paused)
  if (timerState.state === 'idle' || timerState.state === 'paused') {
    return;
  }

  await chrome.alarms.clear('pomodoroComplete');
  await chrome.alarms.clear('badgeUpdate');

  // Just transition without awarding XP
  await transitionState(timerState.timerType);
}

async function updateBadge() {
  // Recalculate time remaining from endTime for accuracy
  if (timerState.endTime && timerState.state !== 'paused' && timerState.state !== 'idle') {
    timerState.timeRemaining = Math.max(0, Math.floor((timerState.endTime - Date.now()) / 1000));
  }

  const settings = await Storage.getSettings();
  const today = await Storage.getToday();

  let text = '';
  let color = '#666666';

  if (timerState.state === 'idle' || timerState.state === 'paused') {
    if (settings.badgeDisplay === 'today_count') {
      text = today.pomodoros.toString();
    } else {
      text = formatMinutes(timerState.timeRemaining);
    }
    color = timerState.state === 'paused' ? '#888888' : '#666666';
  } else {
    text = formatMinutes(timerState.timeRemaining);

    if (timerState.timerType === 'focus') {
      color = '#dc3545'; // Red for focus
    } else if (timerState.timerType === 'short_break') {
      color = '#28a745'; // Green for short break
    } else if (timerState.timerType === 'long_break') {
      color = '#007bff'; // Blue for long break
    }
  }

  await chrome.action.setBadgeText({ text });
  await chrome.action.setBadgeBackgroundColor({ color });
}

async function openTransitionPage() {
  const url = chrome.runtime.getURL('pages/transition.html');
  // Close any existing transition tabs first
  const tabs = await chrome.tabs.query({ url });
  for (const tab of tabs) {
    await chrome.tabs.remove(tab.id);
  }
  await chrome.tabs.create({ url, active: true });
}

async function showNotification(timerType) {
  const settings = await Storage.getSettings();

  if (!settings.desktopNotifications) {
    return;
  }

  let title, message, iconUrl;

  if (timerType === 'focus') {
    title = 'Focus Complete!';
    message = 'Great work! Time for a break.';
    iconUrl = 'images/icons/icon128.png';
  } else if (timerType === 'short_break') {
    title = 'Break Over';
    message = 'Ready to focus again?';
    iconUrl = 'images/icons/icon128.png';
  } else if (timerType === 'long_break') {
    title = 'Long Break Over';
    message = 'Refreshed? Let\'s get back to work!';
    iconUrl = 'images/icons/icon128.png';
  }

  chrome.notifications.create({
    type: 'basic',
    iconUrl,
    title,
    message
  });
}

// Message handling from popup
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  (async () => {
    // Ensure state is restored on every message (handles service worker restart)
    await ensureStateRestored();

    switch (message.action) {
      case 'start':
        await startTimer(message.duration, message.type);
        sendResponse({ success: true, state: timerState });
        break;

      case 'pause':
        await pauseTimer();
        sendResponse({ success: true, state: timerState });
        break;

      case 'resume':
        await resumeTimer();
        sendResponse({ success: true, state: timerState });
        break;

      case 'stop':
        await stopTimer();
        sendResponse({ success: true, state: timerState });
        break;

      case 'skip':
        await skipTimer();
        sendResponse({ success: true, state: timerState });
        break;

      case 'getState':
        // Recalculate time remaining for accuracy
        if (timerState.endTime && timerState.state !== 'paused') {
          timerState.timeRemaining = Math.max(0, Math.floor((timerState.endTime - Date.now()) / 1000));
        }
        sendResponse({ state: timerState });
        break;

      case 'getFullState': {
        const [session, settings, game, today, dailyChallenge, weeklyChallenge, pendingChest] = await Promise.all([
          Storage.getSession(),
          Storage.getSettings(),
          Storage.getGame(),
          Storage.getToday(),
          Challenges.getDailyChallenge(),
          Challenges.getWeeklyChallenge(),
          Storage.getPendingChest()
        ]);

        if (timerState.endTime && timerState.state !== 'paused') {
          timerState.timeRemaining = Math.max(0, Math.floor((timerState.endTime - Date.now()) / 1000));
        }

        sendResponse({
          timerState,
          session,
          settings,
          game,
          today,
          dailyChallenge,
          weeklyChallenge,
          pendingChest
        });
        break;
      }

      case 'openChest':
        try {
          await handleOpenChest(sendResponse);
        } catch (err) {
          console.error('openChest error:', err);
          sendResponse({ success: false, error: err.message });
        }
        break;

      case 'dismissComplete':
        await Storage.updateSession({ completedType: null });
        sendResponse({ success: true });
        break;

      case 'updateSettings':
        await Storage.updateSettings(message.settings);
        sendResponse({ success: true });
        break;

      default:
        sendResponse({ error: 'Unknown action' });
    }
  })();

  return true; // Keep channel open for async response
});

async function handleOpenChest(sendResponse) {
  const pending = await Storage.getPendingChest();

  if (!pending.available) {
    sendResponse({ success: false, error: 'No chest available' });
    return;
  }

  // Decide content type (70% quote, 30% vocabulary)
  const isQuote = Math.random() < 0.7;

  let reward;

  if (isQuote) {
    const collected = await Storage.getCollectedQuotes();
    const collectedIds = new Set(collected.map(q => q.id));

    // Filter by tier based on chest tier
    const availableQuotes = QUOTES.filter(q =>
      q.tier <= pending.tier && !collectedIds.has(q.id)
    );

    if (availableQuotes.length > 0) {
      const quote = availableQuotes[Math.floor(Math.random() * availableQuotes.length)];
      await Storage.addCollectedQuote(quote);
      reward = { type: 'quote', item: quote };
    } else {
      // All quotes collected, give random one
      const quote = QUOTES[Math.floor(Math.random() * QUOTES.length)];
      reward = { type: 'quote', item: quote, duplicate: true };
    }
  } else {
    const collected = await Storage.getCollectedVocabulary();
    const collectedIds = new Set(collected.map(v => v.id));

    const availableVocab = VOCABULARY.filter(v =>
      v.tier <= pending.tier && !collectedIds.has(v.id)
    );

    if (availableVocab.length > 0) {
      const vocab = availableVocab[Math.floor(Math.random() * availableVocab.length)];
      await Storage.addCollectedVocabulary(vocab);
      reward = { type: 'vocabulary', item: vocab };
    } else {
      const vocab = VOCABULARY[Math.floor(Math.random() * VOCABULARY.length)];
      reward = { type: 'vocabulary', item: vocab, duplicate: true };
    }
  }

  // Mark chest as opened
  const game = await Storage.getGame();
  await Storage.updateGame({ chestsOpened: game.chestsOpened + 1 });
  await Storage.setPendingChest({
    available: false,
    tier: 1,
    earnedAt: null,
    chestsEarnedToday: pending.chestsEarnedToday || 0
  });

  sendResponse({ success: true, reward, chestTier: pending.tier });
}
