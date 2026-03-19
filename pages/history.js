// history.js - History page logic

import { Storage } from '../js/storage.js';
import { Gamification, LEVEL_TITLES, XP_THRESHOLDS } from '../js/gamification.js';
import { Challenges } from '../js/challenges.js';
import { formatDateDisplay, getDailyTier, getWeekStart } from '../js/utils.js';

// DOM Elements
const elements = {
  prevWeekBtn: document.getElementById('prevWeekBtn'),
  nextWeekBtn: document.getElementById('nextWeekBtn'),
  weekLabel: document.getElementById('weekLabel'),
  avatarImage: document.getElementById('avatarImage'),
  levelNumber: document.getElementById('levelNumber'),
  levelTitle: document.getElementById('levelTitle'),
  xpBar: document.getElementById('xpBar'),
  xpLabel: document.getElementById('xpLabel'),
  currentStreak: document.getElementById('currentStreak'),
  weeklyTotal: document.getElementById('weeklyTotal'),
  personalBest: document.getElementById('personalBest'),
  totalXP: document.getElementById('totalXP'),
  nextLevelInfo: document.getElementById('nextLevelInfo'),
  nextLevelName: document.getElementById('nextLevelName'),
  xpToNext: document.getElementById('xpToNext'),
  dailyChallengeName: document.getElementById('dailyChallengeName'),
  dailyChallengeDesc: document.getElementById('dailyChallengeDesc'),
  dailyChallengeReward: document.getElementById('dailyChallengeReward'),
  dailyProgressBar: document.getElementById('dailyProgressBar'),
  dailyProgressText: document.getElementById('dailyProgressText'),
  weeklyChallengeName: document.getElementById('weeklyChallengeName'),
  weeklyChallengeDesc: document.getElementById('weeklyChallengeDesc'),
  weeklyChallengeReward: document.getElementById('weeklyChallengeReward'),
  weeklyProgressBar: document.getElementById('weeklyProgressBar'),
  weeklyProgressText: document.getElementById('weeklyProgressText'),
  historyTableBody: document.getElementById('historyTableBody'),
  emptyState: document.getElementById('emptyState')
};

// State
let currentWeekOffset = 0;

// Level emojis (both paths)
const LEVEL_EMOJIS = {
  owl: ['🐣', '🦉', '🦉', '🦅', '🦉', '🦢', '👻', '👑'],
  corvid: ['🐣', '🐦', '🐦‍⬛', '🐦‍⬛', '🪶', '🐦‍⬛', '🔮', '🌌']
};

// Initialize
async function init() {
  await loadData();
  setupEventListeners();
}

// Load all data
async function loadData() {
  const [game, settings, today, history, dailyChallenge, weeklyChallenge] = await Promise.all([
    Storage.getGame(),
    Storage.getSettings(),
    Storage.getToday(),
    Storage.getHistory(),
    Challenges.getDailyChallenge(),
    Challenges.getWeeklyChallenge()
  ]);

  updateStatsOverview(game, settings, today);
  updateChallenges(dailyChallenge, weeklyChallenge, today);
  updateHistoryTable(history, today);
}

// Update stats overview section
function updateStatsOverview(game, settings, today) {
  const path = settings.selectedPath || 'owl';
  const levelIndex = Math.min(game.currentLevel - 1, 7);

  // Avatar and level
  elements.avatarImage.textContent = LEVEL_EMOJIS[path][levelIndex];
  elements.levelNumber.textContent = `Level ${game.currentLevel}`;
  elements.levelTitle.textContent = LEVEL_TITLES[path][levelIndex];

  // XP bar
  const progress = Gamification.getLevelProgress(game.totalXP);
  elements.xpBar.style.width = `${progress}%`;
  elements.xpLabel.textContent = `${progress}%`;

  // Stats
  elements.currentStreak.textContent = `${game.streak.current} days`;
  elements.personalBest.textContent = `${game.personalBest.pomodoros} (${game.personalBest.date ? formatDateDisplay(game.personalBest.date) : 'N/A'})`;
  elements.totalXP.textContent = game.totalXP.toLocaleString();

  // Next level info
  if (game.currentLevel >= 8) {
    elements.nextLevelInfo.textContent = 'Max level reached! Prestige available.';
  } else {
    elements.nextLevelName.textContent = LEVEL_TITLES[path][game.currentLevel];
    elements.xpToNext.textContent = Gamification.getXPForNextLevel(game.totalXP).toLocaleString();
  }

  // Calculate weekly total
  calculateWeeklyTotal(today);
}

// Calculate weekly total from history
async function calculateWeeklyTotal(today) {
  const history = await Storage.getHistory();
  const weekStart = getWeekStartForOffset(currentWeekOffset);
  const weekEnd = getWeekEndForOffset(currentWeekOffset);

  let total = 0;

  // Include today if in current week
  if (currentWeekOffset === 0) {
    total = today.pomodoros;
  }

  // Add history entries
  for (const day of history) {
    if (day.date >= weekStart && day.date <= weekEnd) {
      if (day.date !== today.date || currentWeekOffset !== 0) {
        total += day.pomodoros;
      }
    }
  }

  elements.weeklyTotal.textContent = total;
}

// Update challenges section
function updateChallenges(daily, weekly, today) {
  if (daily) {
    elements.dailyChallengeName.textContent = daily.name;
    elements.dailyChallengeDesc.textContent = daily.description;
    elements.dailyChallengeReward.textContent = `[${daily.xpReward} XP]`;

    const dailyProgress = Math.min(daily.progress, daily.target);
    const dailyPercent = Math.round((dailyProgress / daily.target) * 100);
    elements.dailyProgressBar.style.width = `${dailyPercent}%`;
    elements.dailyProgressText.textContent = `${dailyProgress}/${daily.target}`;

    if (daily.completed) {
      elements.dailyProgressBar.classList.add('completed');
    }
  }

  if (weekly) {
    elements.weeklyChallengeName.textContent = weekly.name;
    elements.weeklyChallengeDesc.textContent = weekly.description;
    elements.weeklyChallengeReward.textContent = `[${weekly.xpReward} XP]`;

    const weeklyProgress = Math.min(weekly.progress, weekly.target);
    const weeklyPercent = Math.round((weeklyProgress / weekly.target) * 100);
    elements.weeklyProgressBar.style.width = `${weeklyPercent}%`;
    elements.weeklyProgressText.textContent = `${weeklyProgress}/${weekly.target}`;

    if (weekly.completed) {
      elements.weeklyProgressBar.classList.add('completed');
    }
  }
}

// Update history table
function updateHistoryTable(history, today) {
  const weekStart = getWeekStartForOffset(currentWeekOffset);
  const weekEnd = getWeekEndForOffset(currentWeekOffset);

  // Filter history for current week
  const weekHistory = history.filter(day =>
    day.date >= weekStart && day.date <= weekEnd
  );

  // Include today if current week
  if (currentWeekOffset === 0 && today.pomodoros > 0) {
    const todayEntry = { ...today, xpEarned: today.xpEarned || 0 };
    if (!weekHistory.some(d => d.date === today.date)) {
      weekHistory.push(todayEntry);
    }
  }

  // Sort by date descending
  weekHistory.sort((a, b) => b.date.localeCompare(a.date));

  // Update week label
  updateWeekLabel(weekStart);

  // Clear table
  elements.historyTableBody.innerHTML = '';

  if (weekHistory.length === 0) {
    elements.emptyState.classList.remove('hidden');
    return;
  }

  elements.emptyState.classList.add('hidden');

  // Populate table
  for (const day of weekHistory) {
    const tier = getDailyTier(day.pomodoros);
    const row = document.createElement('tr');

    const cells = [
      formatDateDisplay(day.date),
      null, // tier icon handled separately
      day.pomodoros,
      day.shortBreaks || 0,
      day.longBreaks || 0,
      `+${day.xpEarned || 0}`
    ];

    for (let i = 0; i < cells.length; i++) {
      const td = document.createElement('td');
      if (i === 1) {
        const span = document.createElement('span');
        span.className = 'tier-icon';
        span.title = tier.name;
        span.textContent = tier.icon;
        td.appendChild(span);
      } else {
        td.textContent = cells[i];
      }
      row.appendChild(td);
    }

    elements.historyTableBody.appendChild(row);
  }
}

// Get week start for offset
function getWeekStartForOffset(offset) {
  const date = new Date();
  date.setDate(date.getDate() + (offset * 7));
  return getWeekStart(date);
}

// Get week end for offset
function getWeekEndForOffset(offset) {
  const start = new Date(getWeekStartForOffset(offset));
  start.setDate(start.getDate() + 6);
  return start.toISOString().split('T')[0];
}

// Update week label
function updateWeekLabel(weekStart) {
  const start = new Date(weekStart);
  const end = new Date(start);
  end.setDate(end.getDate() + 6);

  if (currentWeekOffset === 0) {
    elements.weekLabel.textContent = 'This Week';
  } else if (currentWeekOffset === -1) {
    elements.weekLabel.textContent = 'Last Week';
  } else {
    elements.weekLabel.textContent = `${formatDateDisplay(weekStart)} - ${formatDateDisplay(end.toISOString().split('T')[0])}`;
  }

  // Disable next button if at current week
  elements.nextWeekBtn.disabled = currentWeekOffset >= 0;
}

// Setup event listeners
function setupEventListeners() {
  elements.prevWeekBtn.addEventListener('click', () => {
    currentWeekOffset--;
    loadData();
  });

  elements.nextWeekBtn.addEventListener('click', () => {
    if (currentWeekOffset < 0) {
      currentWeekOffset++;
      loadData();
    }
  });
}

// Initialize on DOM load
document.addEventListener('DOMContentLoaded', init);
