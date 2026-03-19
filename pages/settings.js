// settings.js - Settings page logic

import { Storage, DEFAULT_SETTINGS, STORAGE_KEYS } from '../js/storage.js';

// DOM Elements
const elements = {
  focusDuration: document.getElementById('focusDuration'),
  shortBreakDuration: document.getElementById('shortBreakDuration'),
  longBreakDuration: document.getElementById('longBreakDuration'),
  longBreakInterval: document.getElementById('longBreakInterval'),
  autoStartBreaks: document.getElementById('autoStartBreaks'),
  autoStartFocus: document.getElementById('autoStartFocus'),
  notificationSound: document.getElementById('notificationSound'),
  desktopNotifications: document.getElementById('desktopNotifications'),
  badgeDisplay: document.getElementById('badgeDisplay'),
  selectedPath: document.getElementById('selectedPath'),
  pathNote: document.getElementById('pathNote'),
  exportBtn: document.getElementById('exportBtn'),
  importBtn: document.getElementById('importBtn'),
  importFile: document.getElementById('importFile'),
  resetBtn: document.getElementById('resetBtn'),
  resetModal: document.getElementById('resetModal'),
  cancelResetBtn: document.getElementById('cancelResetBtn'),
  confirmResetBtn: document.getElementById('confirmResetBtn')
};

// Initialize
async function init() {
  await loadSettings();
  await checkCorvidUnlock();
  setupEventListeners();
}

// Load settings from storage
async function loadSettings() {
  const settings = await Storage.getSettings();

  elements.focusDuration.value = settings.focusDuration;
  elements.shortBreakDuration.value = settings.shortBreakDuration;
  elements.longBreakDuration.value = settings.longBreakDuration;
  elements.longBreakInterval.value = settings.longBreakInterval;
  elements.autoStartBreaks.checked = settings.autoStartBreaks;
  elements.autoStartFocus.checked = settings.autoStartFocus;
  elements.notificationSound.value = settings.notificationSound;
  elements.desktopNotifications.checked = settings.desktopNotifications;
  elements.badgeDisplay.value = settings.badgeDisplay;
  elements.selectedPath.value = settings.selectedPath;
}

// Check if corvid path is unlocked
async function checkCorvidUnlock() {
  const game = await Storage.getGame();

  if (game.unlockedPath === 'both' || game.prestigeCount > 0) {
    // Unlock corvid option
    const corvidOption = elements.selectedPath.querySelector('option[value="corvid"]');
    corvidOption.disabled = false;
    corvidOption.textContent = '🐦‍⬛ Corvid Path';
    elements.pathNote.textContent = 'You have unlocked the Corvid Path through prestige!';
    elements.pathNote.style.color = 'var(--color-success)';
  }
}

// Setup event listeners
function setupEventListeners() {
  // Auto-save on change
  const settingInputs = [
    elements.focusDuration,
    elements.shortBreakDuration,
    elements.longBreakDuration,
    elements.longBreakInterval,
    elements.autoStartBreaks,
    elements.autoStartFocus,
    elements.notificationSound,
    elements.desktopNotifications,
    elements.badgeDisplay,
    elements.selectedPath
  ];

  settingInputs.forEach(input => {
    input.addEventListener('change', saveSettings);
  });

  // Export/Import/Reset
  elements.exportBtn.addEventListener('click', exportData);
  elements.importBtn.addEventListener('click', () => elements.importFile.click());
  elements.importFile.addEventListener('change', importData);
  elements.resetBtn.addEventListener('click', showResetModal);
  elements.cancelResetBtn.addEventListener('click', hideResetModal);
  elements.confirmResetBtn.addEventListener('click', resetAllData);
}

// Save settings
async function saveSettings() {
  const settings = {
    focusDuration: parseInt(elements.focusDuration.value) || DEFAULT_SETTINGS.focusDuration,
    shortBreakDuration: parseInt(elements.shortBreakDuration.value) || DEFAULT_SETTINGS.shortBreakDuration,
    longBreakDuration: parseInt(elements.longBreakDuration.value) || DEFAULT_SETTINGS.longBreakDuration,
    longBreakInterval: parseInt(elements.longBreakInterval.value) || DEFAULT_SETTINGS.longBreakInterval,
    autoStartBreaks: elements.autoStartBreaks.checked,
    autoStartFocus: elements.autoStartFocus.checked,
    notificationSound: elements.notificationSound.value,
    desktopNotifications: elements.desktopNotifications.checked,
    badgeDisplay: elements.badgeDisplay.value,
    selectedPath: elements.selectedPath.value
  };

  await Storage.updateSettings(settings);

  // Notify background script
  chrome.runtime.sendMessage({ action: 'updateSettings', settings });

  showSaveNotification();
}

// Show save notification
function showSaveNotification() {
  // Create or update notification element
  let notification = document.querySelector('.save-notification');
  if (!notification) {
    notification = document.createElement('div');
    notification.className = 'save-notification';
    document.body.appendChild(notification);
  }

  notification.textContent = '✓ Settings saved';
  notification.classList.add('show');

  setTimeout(() => {
    notification.classList.remove('show');
  }, 2000);
}

// Export data
async function exportData() {
  const allData = await Storage.getAll();

  const blob = new Blob([JSON.stringify(allData, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);

  const a = document.createElement('a');
  a.href = url;
  a.download = `tomaika-backup-${new Date().toISOString().split('T')[0]}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// Validate and clamp imported settings
function sanitizeSettings(settings) {
  const s = { ...DEFAULT_SETTINGS };
  if (settings && typeof settings === 'object') {
    if (typeof settings.focusDuration === 'number') s.focusDuration = Math.max(1, Math.min(120, settings.focusDuration));
    if (typeof settings.shortBreakDuration === 'number') s.shortBreakDuration = Math.max(1, Math.min(60, settings.shortBreakDuration));
    if (typeof settings.longBreakDuration === 'number') s.longBreakDuration = Math.max(1, Math.min(60, settings.longBreakDuration));
    if (typeof settings.longBreakInterval === 'number') s.longBreakInterval = Math.max(1, Math.min(10, settings.longBreakInterval));
    if (typeof settings.autoStartBreaks === 'boolean') s.autoStartBreaks = settings.autoStartBreaks;
    if (typeof settings.autoStartFocus === 'boolean') s.autoStartFocus = settings.autoStartFocus;
    if (['none', 'bell', 'chime', 'ding'].includes(settings.notificationSound)) s.notificationSound = settings.notificationSound;
    if (['minutes', 'today_count'].includes(settings.badgeDisplay)) s.badgeDisplay = settings.badgeDisplay;
    if (['owl', 'corvid'].includes(settings.selectedPath)) s.selectedPath = settings.selectedPath;
    if (typeof settings.desktopNotifications === 'boolean') s.desktopNotifications = settings.desktopNotifications;
  }
  return s;
}

// Import data
async function importData(event) {
  const file = event.target.files[0];
  if (!file) return;

  try {
    const text = await file.text();
    const data = JSON.parse(text);

    // Validate data structure
    if (!data.settings || !data.game) {
      throw new Error('Invalid backup file');
    }

    // Only import known storage keys
    const allowedKeys = new Set(Object.values(STORAGE_KEYS));
    for (const [key, value] of Object.entries(data)) {
      if (!allowedKeys.has(key)) continue;

      // Sanitize settings specifically
      if (key === 'settings') {
        await Storage.set(key, sanitizeSettings(value));
      } else {
        await Storage.set(key, value);
      }
    }

    alert('Data imported successfully! Refreshing...');
    location.reload();
  } catch (error) {
    alert('Failed to import data: ' + error.message);
  }

  // Reset file input
  event.target.value = '';
}

// Show reset modal
function showResetModal() {
  elements.resetModal.classList.remove('hidden');
}

// Hide reset modal
function hideResetModal() {
  elements.resetModal.classList.add('hidden');
}

// Reset all data
async function resetAllData() {
  await Storage.reset();
  alert('All data has been reset.');
  location.reload();
}

// Initialize on DOM load
document.addEventListener('DOMContentLoaded', init);
