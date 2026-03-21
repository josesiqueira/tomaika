// popup.js - Main popup UI logic

import { formatTime, getChestTierName } from '../js/utils.js';
import { Gamification, LEVEL_TITLES } from '../js/gamification.js';

// DOM Elements
const elements = {
  avatarEmoji: document.getElementById('avatarEmoji'),
  levelBadge: document.getElementById('levelBadge'),
  xpBar: document.getElementById('xpBar'),
  xpText: document.getElementById('xpText'),
  timerType: document.getElementById('timerType'),
  timerDisplay: document.getElementById('timerDisplay'),
  startBtn: document.getElementById('startBtn'),
  pauseBtn: document.getElementById('pauseBtn'),
  resumeBtn: document.getElementById('resumeBtn'),
  stopBtn: document.getElementById('stopBtn'),
  skipBtn: document.getElementById('skipBtn'),
  todayPomodoros: document.getElementById('todayPomodoros'),
  streakDays: document.getElementById('streakDays'),
  personalBest: document.getElementById('personalBest'),
  challengeName: document.getElementById('challengeName'),
  challengeProgressBar: document.getElementById('challengeProgressBar'),
  challengeProgressText: document.getElementById('challengeProgressText'),
  chestSection: document.getElementById('chestSection'),
  chestIcon: document.getElementById('chestIcon'),
  chestText: document.getElementById('chestText'),
  openChestBtn: document.getElementById('openChestBtn'),
  historyBtn: document.getElementById('historyBtn'),
  collectionBtn: document.getElementById('collectionBtn'),
  settingsBtn: document.getElementById('settingsBtn'),
  chestModal: document.getElementById('chestModal'),
  modalHeader: document.getElementById('modalHeader'),
  modalIcon: document.getElementById('modalIcon'),
  modalTitle: document.getElementById('modalTitle'),
  modalBody: document.getElementById('modalBody'),
  modalReward: document.getElementById('modalReward'),
  rewardContent: document.getElementById('rewardContent'),
  openChestModalBtn: document.getElementById('openChestModalBtn'),
  closeModalBtn: document.getElementById('closeModalBtn'),
  completeModal: document.getElementById('completeModal'),
  completeIcon: document.getElementById('completeIcon'),
  completeTitle: document.getElementById('completeTitle'),
  completeMessage: document.getElementById('completeMessage'),
  completeActionBtn: document.getElementById('completeActionBtn')
};

// State
let currentState = null;
let updateInterval = null;

// Owl emojis for different levels
const LEVEL_EMOJIS = {
  owl: ['🐣', '🦉', '🦉', '🦅', '🦉', '🦢', '👻', '👑'],
  corvid: ['🐣', '🐦', '🐦‍⬛', '🐦‍⬛', '🪶', '🐦‍⬛', '🔮', '🌌']
};

// Initialize popup
async function init() {
  await loadState();
  setupEventListeners();
  startUpdateLoop();
}

// Load state from background
async function loadState() {
  try {
    const response = await chrome.runtime.sendMessage({ action: 'getFullState' });
    currentState = response;
    updateUI();
  } catch (error) {
    console.error('Failed to load state:', error);
  }
}

// Setup event listeners
function setupEventListeners() {
  elements.startBtn.addEventListener('click', handleStart);
  elements.pauseBtn.addEventListener('click', handlePause);
  elements.resumeBtn.addEventListener('click', handleResume);
  elements.stopBtn.addEventListener('click', handleStop);
  elements.skipBtn.addEventListener('click', handleSkip);
  elements.openChestBtn.addEventListener('click', showChestModal);
  elements.openChestModalBtn.addEventListener('click', handleOpenChest);
  elements.closeModalBtn.addEventListener('click', hideChestModal);
  elements.completeActionBtn.addEventListener('click', handleCompleteAction);

  elements.historyBtn.addEventListener('click', () => {
    chrome.tabs.create({ url: 'pages/history.html' });
  });

  elements.collectionBtn.addEventListener('click', () => {
    chrome.tabs.create({ url: 'pages/collection.html' });
  });

  elements.settingsBtn.addEventListener('click', () => {
    chrome.tabs.create({ url: 'pages/settings.html' });
  });

  // Listen for updates from background
  chrome.runtime.onMessage.addListener((message) => {
    if (message.type === 'timerUpdate' || message.type === 'stateChange') {
      loadState();
    }
  });
}

// Start update loop for timer display — computes time locally from endTime
function startUpdateLoop() {
  updateInterval = setInterval(() => {
    if (currentState && currentState.timerState.endTime && currentState.timerState.state !== 'idle' && currentState.timerState.state !== 'paused') {
      const remaining = Math.max(0, Math.floor((currentState.timerState.endTime - Date.now()) / 1000));
      currentState.timerState.timeRemaining = remaining;
      elements.timerDisplay.textContent = formatTime(remaining);
    }
  }, 1000);
}

// Update all UI elements
function updateUI() {
  if (!currentState) return;

  const { timerState, settings, game, today, dailyChallenge, pendingChest } = currentState;

  // Update avatar and level
  updateAvatarSection(game, settings);

  // Update timer display
  updateTimerSection(timerState, settings);

  // Update stats
  updateStatsSection(today, game);

  // Update challenge
  updateChallengeSection(dailyChallenge, today);

  // Update chest
  updateChestSection(pendingChest);

  // Show completion modal if an interval just finished
  if (currentState.session.completedType) {
    showCompleteModal(currentState.session.completedType, timerState.timerType);
  }
}

function updateAvatarSection(game, settings) {
  const path = settings.selectedPath || 'owl';
  const levelIndex = Math.min(game.currentLevel - 1, 7);

  elements.avatarEmoji.textContent = LEVEL_EMOJIS[path][levelIndex];
  elements.levelBadge.textContent = `Lv.${game.currentLevel} ${LEVEL_TITLES[path][levelIndex]}`;

  const progress = Gamification.getLevelProgress(game.totalXP);
  elements.xpBar.style.width = `${progress}%`;
  elements.xpText.textContent = `${progress}%`;
}

function updateTimerSection(timerState, settings) {
  // Update timer display
  elements.timerDisplay.textContent = formatTime(timerState.timeRemaining);

  // Update timer type label
  const typeLabels = {
    focus: 'Focus',
    short_break: 'Short Break',
    long_break: 'Long Break'
  };
  elements.timerType.textContent = typeLabels[timerState.timerType] || 'Focus';

  // Update timer display color
  document.body.classList.remove('state-focus', 'state-short-break', 'state-long-break', 'state-paused');
  if (timerState.state !== 'idle') {
    if (timerState.state === 'paused') {
      document.body.classList.add('state-paused');
    } else if (timerState.timerType === 'focus') {
      document.body.classList.add('state-focus');
    } else if (timerState.timerType === 'short_break') {
      document.body.classList.add('state-short-break');
    } else if (timerState.timerType === 'long_break') {
      document.body.classList.add('state-long-break');
    }
  }

  // Update buttons
  updateButtons(timerState, settings);
}

function updateButtons(timerState, settings) {
  // Hide all buttons first
  elements.startBtn.classList.add('hidden');
  elements.pauseBtn.classList.add('hidden');
  elements.resumeBtn.classList.add('hidden');
  elements.stopBtn.classList.add('hidden');
  elements.skipBtn.classList.add('hidden');

  if (timerState.state === 'idle') {
    elements.startBtn.classList.remove('hidden');
    const nextType = timerState.timerType || 'focus';
    if (nextType === 'focus') {
      elements.startBtn.textContent = 'Start Focus';
      elements.startBtn.className = 'btn btn-primary';
    } else if (nextType === 'short_break') {
      elements.startBtn.textContent = 'Start Break';
      elements.startBtn.className = 'btn btn-success';
    } else if (nextType === 'long_break') {
      elements.startBtn.textContent = 'Start Long Break';
      elements.startBtn.className = 'btn btn-info';
    }
  } else if (timerState.state === 'paused') {
    elements.resumeBtn.classList.remove('hidden');
    elements.stopBtn.classList.remove('hidden');
  } else {
    // Timer is running
    elements.pauseBtn.classList.remove('hidden');
    elements.stopBtn.classList.remove('hidden');
    if (timerState.timerType !== 'focus') {
      elements.skipBtn.classList.remove('hidden');
    }
  }
}

function updateStatsSection(today, game) {
  elements.todayPomodoros.textContent = today.pomodoros;
  elements.streakDays.textContent = game.streak.current;
  elements.personalBest.textContent = game.personalBest.pomodoros;
}

function updateChallengeSection(challenge, today) {
  if (!challenge) {
    elements.challengeName.textContent = 'No challenge';
    elements.challengeProgressBar.style.width = '0%';
    elements.challengeProgressText.textContent = '0/0';
    return;
  }

  elements.challengeName.textContent = challenge.name;

  const progress = Math.min(challenge.progress, challenge.target);
  const percent = Math.round((progress / challenge.target) * 100);

  elements.challengeProgressBar.style.width = `${percent}%`;
  elements.challengeProgressText.textContent = `${progress}/${challenge.target}`;

  if (challenge.completed) {
    elements.challengeProgressBar.classList.add('completed');
  } else {
    elements.challengeProgressBar.classList.remove('completed');
  }
}

function updateChestSection(pendingChest) {
  if (pendingChest && pendingChest.available) {
    elements.chestSection.classList.remove('hidden');
    const tierName = getChestTierName(pendingChest.tier);
    elements.chestText.textContent = `${tierName} Chest ready!`;

    const chestIcons = ['🎁', '🎁', '✨', '💎'];
    elements.chestIcon.textContent = chestIcons[pendingChest.tier - 1];
  } else {
    elements.chestSection.classList.add('hidden');
  }
}

// Completion modal
function showCompleteModal(completedType, nextType) {
  const config = {
    focus: {
      icon: '🎉',
      title: 'Focus Complete!',
      message: 'Great work! You earned a break.'
    },
    short_break: {
      icon: '⏰',
      title: 'Break Over!',
      message: 'Ready to focus again?'
    },
    long_break: {
      icon: '🔋',
      title: 'Long Break Over!',
      message: 'Fully recharged! Let\'s go!'
    }
  };

  const nextLabels = {
    focus: { text: 'Start Focus', className: 'btn btn-primary btn-large' },
    short_break: { text: 'Start Break', className: 'btn btn-success btn-large' },
    long_break: { text: 'Start Long Break', className: 'btn btn-info btn-large' }
  };

  const c = config[completedType] || config.focus;
  const n = nextLabels[nextType] || nextLabels.focus;

  elements.completeIcon.textContent = c.icon;
  elements.completeTitle.textContent = c.title;
  elements.completeMessage.textContent = c.message;
  elements.completeActionBtn.textContent = n.text;
  elements.completeActionBtn.className = n.className;
  elements.completeModal.classList.remove('hidden');
}

async function handleCompleteAction() {
  elements.completeModal.classList.add('hidden');
  await chrome.runtime.sendMessage({ action: 'dismissComplete' });
  await handleStart();
}

// Event handlers
async function handleStart() {
  const timerType = currentState.timerState.timerType || 'focus';
  const settings = currentState.settings;

  let duration;
  if (timerType === 'focus') {
    duration = settings.focusDuration;
  } else if (timerType === 'short_break') {
    duration = settings.shortBreakDuration;
  } else if (timerType === 'long_break') {
    duration = settings.longBreakDuration;
  }

  await chrome.runtime.sendMessage({
    action: 'start',
    duration,
    type: timerType
  });

  await loadState();
}

async function handlePause() {
  await chrome.runtime.sendMessage({ action: 'pause' });
  await loadState();
}

async function handleResume() {
  await chrome.runtime.sendMessage({ action: 'resume' });
  await loadState();
}

async function handleStop() {
  await chrome.runtime.sendMessage({ action: 'stop' });
  await loadState();
}

async function handleSkip() {
  await chrome.runtime.sendMessage({ action: 'skip' });
  await loadState();
}

function showChestModal() {
  const pendingChest = currentState.pendingChest;
  const tierName = getChestTierName(pendingChest.tier);

  elements.modalTitle.textContent = `${tierName.toUpperCase()} CHEST UNLOCKED!`;
  elements.modalBody.classList.remove('hidden');
  elements.modalReward.classList.add('hidden');
  elements.chestModal.classList.remove('hidden');
}

async function handleOpenChest() {
  const response = await chrome.runtime.sendMessage({ action: 'openChest' });

  if (!response || !response.success) {
    console.error('openChest failed:', response);
    return;
  }

  if (response.success) {
    elements.modalBody.classList.add('hidden');
    elements.modalReward.classList.remove('hidden');

    elements.rewardContent.textContent = '';

    if (response.reward.type === 'quote') {
      const bq = document.createElement('blockquote');
      bq.className = 'reward-quote';
      bq.textContent = `"${response.reward.item.text}"`;
      const cite = document.createElement('cite');
      cite.className = 'reward-author';
      cite.textContent = `— ${response.reward.item.author}`;
      elements.rewardContent.append(bq, cite);
    } else {
      const div = document.createElement('div');
      div.className = 'reward-vocab';
      const h4 = document.createElement('h4');
      h4.className = 'vocab-word';
      h4.textContent = response.reward.item.word.toUpperCase();
      const pos = document.createElement('p');
      pos.className = 'vocab-pos';
      pos.textContent = response.reward.item.partOfSpeech;
      const def = document.createElement('p');
      def.className = 'vocab-def';
      def.textContent = response.reward.item.definition;
      const ex = document.createElement('p');
      ex.className = 'vocab-example';
      ex.textContent = `"${response.reward.item.examples[0]}"`;
      div.append(h4, pos, def, ex);
      elements.rewardContent.appendChild(div);
    }
  }
}

function hideChestModal() {
  elements.chestModal.classList.add('hidden');
  loadState();
}

// Initialize on DOM load
document.addEventListener('DOMContentLoaded', init);
